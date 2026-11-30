import { describe, expect, it } from "vitest";
import { cacheStrainReferenceProvider } from "./cache.js";
import type { StrainDetail, StrainLookup, StrainReferenceProvider, StrainSearchHit } from "./provider.js";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const BLUE_DREAM_URL = "https://www.strainapi.com/blue-dream/";

const blueDream: StrainDetail = {
  slug: "blue-dream",
  name: "Blue Dream",
  url: BLUE_DREAM_URL,
  thc: { min: 17, max: 24 },
  evidence: { thc: "supported" },
};

function manualClock(start = 0) {
  let now = start;
  return {
    clock: { now: () => now },
    advance(ms: number) {
      now += ms;
    },
  };
}

function provider(handlers: {
  search?: (query: string) => Promise<StrainLookup<StrainSearchHit[]>>;
  load?: (slug: string) => Promise<StrainLookup<StrainDetail>>;
}) {
  const searches: string[] = [];
  const loads: string[] = [];
  const inner: StrainReferenceProvider = {
    async searchStrains(query) {
      searches.push(query);
      return handlers.search ? handlers.search(query) : { status: "miss" };
    },
    async loadStrain(slug) {
      loads.push(slug);
      return handlers.load ? handlers.load(slug) : { status: "miss" };
    },
  };
  return { inner, searches, loads };
}

describe("cacheStrainReferenceProvider", () => {
  it("remembers a detail record for 24 hours by slug", async () => {
    const { clock, advance } = manualClock(1_000);
    const { inner, loads } = provider({
      load: async (slug) => (slug.trim() === "blue-dream" ? { status: "hit", value: blueDream } : { status: "miss" }),
    });
    const cached = cacheStrainReferenceProvider(inner, clock);

    const first = await cached.loadStrain(" blue-dream ");
    advance(DAY_MS - 1);
    const again = await cached.loadStrain("blue-dream");
    const other = await cached.loadStrain("pink-kush");
    advance(1);
    const expired = await cached.loadStrain("blue-dream");

    expect(first).toEqual({ status: "hit", value: blueDream });
    expect(again).toEqual(first);
    expect(other).toEqual({ status: "miss" });
    expect(expired).toEqual(first);
    expect(loads).toEqual([" blue-dream ", "pink-kush", "blue-dream"]);
  });

  it("remembers a search, hit or miss, for 1 hour by the normalized strain name", async () => {
    const { clock, advance } = manualClock(5_000);
    let searches = 0;
    const { inner, searches: queries } = provider({
      search: async (query) => {
        searches += 1;
        if (query.trim().toLowerCase() === "pink kush") return { status: "miss" };
        return {
          status: "hit",
          value: [{ slug: "gg4", name: "GG4", url: "https://www.strainapi.com/gg4/" }],
        };
      },
    });
    const cached = cacheStrainReferenceProvider(inner, clock);

    const hit = await cached.searchStrains("  GG#4 ");
    const repeated = await cached.searchStrains("gg4");
    const missed = await cached.searchStrains("Pink Kush");
    const missedAgain = await cached.searchStrains(" pink   kush ");
    advance(HOUR_MS);
    await cached.searchStrains("GG4");

    expect(hit).toEqual({
      status: "hit",
      value: [{ slug: "gg4", name: "GG4", url: "https://www.strainapi.com/gg4/" }],
    });
    expect(repeated).toEqual(hit);
    expect(missed).toEqual({ status: "miss" });
    expect(missedAgain).toEqual({ status: "miss" });
    expect(searches).toBe(3);
    expect(queries).toEqual(["  GG#4 ", "Pink Kush", "GG4"]);
  });

  it("remembers an unknown slug for 1 hour", async () => {
    const { clock, advance } = manualClock();
    let calls = 0;
    const { inner } = provider({
      load: async () => {
        calls += 1;
        return calls === 1 ? { status: "miss" } : { status: "hit", value: blueDream };
      },
    });
    const cached = cacheStrainReferenceProvider(inner, clock);

    expect(await cached.loadStrain("missing-slug")).toEqual({ status: "miss" });
    advance(HOUR_MS - 1);
    expect(await cached.loadStrain("missing-slug")).toEqual({ status: "miss" });
    advance(1);
    expect(await cached.loadStrain("missing-slug")).toEqual({ status: "hit", value: blueDream });
    expect(calls).toBe(2);
  });

  it("does not remember a thrown lookup or a bad-input result", async () => {
    const { clock } = manualClock();
    let searches = 0;
    let loads = 0;
    const { inner } = provider({
      search: async () => {
        searches += 1;
        if (searches === 1) return { status: "bad_input" };
        return { status: "miss" };
      },
      load: async () => {
        loads += 1;
        if (loads === 1) throw new Error("strain reference lookup failed");
        return { status: "miss" };
      },
    });
    const cached = cacheStrainReferenceProvider(inner, clock);

    expect(await cached.searchStrains("a")).toEqual({ status: "bad_input" });
    expect(await cached.searchStrains("a")).toEqual({ status: "miss" });
    expect(searches).toBe(2);

    await expect(cached.loadStrain("blue-dream")).rejects.toThrow("strain reference lookup failed");
    expect(await cached.loadStrain("blue-dream")).toEqual({ status: "miss" });
    expect(loads).toBe(2);
  });

  it("lets two turns in flight for the same key both reach the provider", async () => {
    const { clock } = manualClock();
    let calls = 0;
    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const { inner } = provider({
      search: async () => {
        calls += 1;
        await gate;
        return { status: "miss" };
      },
    });
    const cached = cacheStrainReferenceProvider(inner, clock);

    const pending = Promise.all([cached.searchStrains("GG#4"), cached.searchStrains("gg4")]);
    await Promise.resolve();
    expect(calls).toBe(2);
    release();
    await expect(pending).resolves.toEqual([{ status: "miss" }, { status: "miss" }]);
  });
});
