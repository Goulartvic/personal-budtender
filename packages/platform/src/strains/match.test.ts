import { describe, expect, it } from "vitest";
import { fixtureStrainReference, type FixtureStrain } from "./fixture.js";
import { matchStrain } from "./match.js";
import type { StrainReferenceProvider } from "./provider.js";

const GG4_URL = "https://www.strainapi.com/gg4/";
const BLUE_DREAM_URL = "https://www.strainapi.com/blue-dream/";
const MUHA_URL = "https://www.strainapi.com/blue-dream-muha/";

const named: FixtureStrain[] = [
  {
    slug: "gg4",
    name: "GG4",
    url: GG4_URL,
    thc: { min: 25, max: 30 },
    evidence: { thc: "supported" },
  },
  { slug: "blue-dream-muha", name: "Blue Dream Muha", url: MUHA_URL },
  {
    slug: "blue-dream",
    name: "Blue Dream",
    url: BLUE_DREAM_URL,
    lineage: "Blueberry × Haze",
    evidence: { lineage: "supported" },
  },
];

function recording(provider: StrainReferenceProvider) {
  const searches: string[] = [];
  const loads: string[] = [];
  const wrapped: StrainReferenceProvider = {
    async searchStrains(query) {
      searches.push(query);
      return provider.searchStrains(query);
    },
    async loadStrain(slug) {
      loads.push(slug);
      return provider.loadStrain(slug);
    },
  };
  return { provider: wrapped, searches, loads };
}

describe("matchStrain", () => {
  it("confirms the one record with the same name after case, whitespace, and punctuation are normalized", async () => {
    const { provider, loads } = recording(fixtureStrainReference(named));

    const gg4 = await matchStrain("GG#4", provider);
    const spaced = await matchStrain("  blue   dream ", provider);
    const muha = await matchStrain("Blue Dream Muha", provider);
    const dream = await matchStrain("Blue Dream", provider);

    expect(gg4).toEqual({
      status: "confirmed",
      record: {
        slug: "gg4",
        strainName: "GG4",
        url: GG4_URL,
        thc: { min: 25, max: 30, evidence: "supported" },
      },
    });
    expect(spaced).toMatchObject({ status: "confirmed", record: { slug: "blue-dream", strainName: "Blue Dream" } });
    expect(muha).toMatchObject({ status: "confirmed", record: { slug: "blue-dream-muha", strainName: "Blue Dream Muha" } });
    expect(dream).toMatchObject({ status: "confirmed", record: { slug: "blue-dream" } });
    expect(dream).not.toMatchObject({ record: { slug: "blue-dream-muha" } });
    expect(loads).toEqual(["gg4", "blue-dream", "blue-dream-muha", "blue-dream"]);

    const tied = fixtureStrainReference([
      { slug: "blue-dream-buds", name: "Blue Dream", url: "https://www.strainapi.com/blue-dream-buds/" },
      { slug: "blue-dream", name: "Blue Dream", url: BLUE_DREAM_URL },
    ]);
    expect(await matchStrain("blue dream", tied)).toEqual({
      status: "possible",
      records: [
        { slug: "blue-dream", strainName: "Blue Dream", url: BLUE_DREAM_URL },
        { slug: "blue-dream-buds", strainName: "Blue Dream", url: "https://www.strainapi.com/blue-dream-buds/" },
      ],
    });
  });

  it("returns none when the completed lookup does not have that name", async () => {
    const { provider, loads } = recording(fixtureStrainReference(named));

    expect(await matchStrain("Pink Kush", provider)).toEqual({ status: "none" });
    expect(await matchStrain("Blu Dream", provider)).toEqual({ status: "none" });
    expect(await matchStrain("Dream", provider)).toEqual({ status: "none" });
    expect(await matchStrain("Wedding Cake", fixtureStrainReference([]))).toEqual({ status: "none" });
    expect(loads).toEqual([]);
  });

  it("confirms the one tied record a later message points at by ordinal, slug, or url", async () => {
    const tied = [
      {
        slug: "blue-dream-buds",
        name: "Blue Dream",
        url: "https://www.strainapi.com/blue-dream-buds/",
        thc: { min: 30 },
        lineage: "Secret parent",
        evidence: { thc: "supported" as const, lineage: "supported" as const },
      },
      {
        slug: "blue-dream",
        name: "Blue Dream",
        url: BLUE_DREAM_URL,
        terpenes: ["Myrcene"],
        aroma: "Sweet blueberry",
        evidence: { terpenes: "supported" as const, aroma: "reported" as const },
      },
    ];
    const { provider, loads } = recording(fixtureStrainReference(tied));

    const first = await matchStrain("Blue Dream", provider, ["the first one"]);
    const byNumber = await matchStrain("Blue Dream", provider, ["2"]);
    const byUrl = await matchStrain("Blue Dream", provider, ["See https://www.strainapi.com/blue-dream"]);

    expect(first).toEqual({
      status: "confirmed",
      record: {
        slug: "blue-dream",
        strainName: "Blue Dream",
        url: BLUE_DREAM_URL,
        terpenes: { names: ["Myrcene"], evidence: "supported" },
        aroma: { text: "Sweet blueberry", evidence: "reported" },
      },
    });
    expect(byNumber).toMatchObject({
      status: "confirmed",
      record: { slug: "blue-dream-buds", thc: { min: 30, evidence: "supported" } },
    });
    expect(byUrl).toMatchObject({ status: "confirmed", record: { slug: "blue-dream" } });
    expect(loads).toEqual(["blue-dream", "blue-dream-buds", "blue-dream"]);

    const three = fixtureStrainReference([
      ...tied,
      {
        slug: "blue-dream-2",
        name: "Blue Dream",
        url: "https://www.strainapi.com/blue-dream-2",
        lineage: "Listed cross",
        evidence: { lineage: "supported" },
      },
    ]);
    const bySlug = await matchStrain("Blue Dream", three, ["Blue-Dream-2"]);
    expect(bySlug).toMatchObject({
      status: "confirmed",
      record: { slug: "blue-dream-2", lineage: { text: "Listed cross", evidence: "supported" } },
    });
    expect(bySlug).not.toMatchObject({ record: { slug: "blue-dream" } });
    expect(await matchStrain("Blue Dream", three, ["the second one's THC"])).toMatchObject({
      status: "confirmed",
      record: { slug: "blue-dream-2" },
    });
  });

  it("keeps a confirmed record when a later message has no pointer, and stays possible when the latest pointer misses", async () => {
    const tied = fixtureStrainReference([
      {
        slug: "blue-dream-buds",
        name: "Blue Dream",
        url: "https://www.strainapi.com/blue-dream-buds/",
        lineage: "Secret parent",
        evidence: { lineage: "supported" },
      },
      {
        slug: "blue-dream",
        name: "Blue Dream",
        url: BLUE_DREAM_URL,
        aroma: "Sweet blueberry",
        evidence: { aroma: "reported" },
      },
      {
        slug: "blue-dream-2",
        name: "Blue Dream",
        url: "https://www.strainapi.com/blue-dream-2",
        terpenes: ["Ocimene"],
        evidence: { terpenes: "supported" },
      },
    ]);
    const { provider, loads } = recording(tied);

    const kept = await matchStrain("Blue Dream", provider, ["the first one", "And the terpenes?"]);
    const switched = await matchStrain("Blue Dream", provider, ["the first one", "the second one"]);
    const skipped = await matchStrain("Blue Dream", provider, [
      "the first one",
      "3.5",
      "first",
      "1st",
      "#1",
      "Blue Dream",
    ]);

    expect(kept).toMatchObject({ status: "confirmed", record: { slug: "blue-dream", aroma: { text: "Sweet blueberry" } } });
    expect(switched).toMatchObject({ status: "confirmed", record: { slug: "blue-dream-2" } });
    expect(skipped).toMatchObject({ status: "confirmed", record: { slug: "blue-dream" } });
    expect(JSON.stringify(kept)).not.toContain("Secret parent");

    const ambiguous = await matchStrain("Blue Dream", tied, ["1 blue-dream"]);
    const sameRecordTwice = await matchStrain("Blue Dream", tied, [
      "the first one https://www.strainapi.com/blue-dream/",
    ]);
    const pastEnd = await matchStrain("Blue Dream", tied, ["the first one", "the fourth one"]);
    const slugMiss = await matchStrain("Blue Dream", tied, ["blue-dream-nope"]);
    const urlMiss = await matchStrain("Blue Dream", tied, ["https://www.strainapi.com/not-a-record"]);
    const open = await matchStrain("Blue Dream", tied, ["And the terpenes?"]);

    for (const result of [ambiguous, sameRecordTwice, pastEnd, slugMiss, urlMiss, open]) {
      expect(result.status).toBe("possible");
      expect(JSON.stringify(result)).not.toContain("Sweet blueberry");
      expect(JSON.stringify(result)).not.toContain("Secret parent");
      expect(JSON.stringify(result)).not.toContain("Ocimene");
    }
    expect(loads).toEqual(["blue-dream", "blue-dream-2", "blue-dream"]);

    const shorter = await matchStrain("Blue Dream", tied, ["blue-dream"]);
    expect(shorter).toMatchObject({ status: "confirmed", record: { slug: "blue-dream" } });
    expect(shorter).not.toMatchObject({ record: { slug: "blue-dream-2" } });
    expect(await matchStrain("Blue Dream", tied, ["https://www.strainapi.com/blue-dream-2/"])).toMatchObject({
      status: "confirmed",
      record: { slug: "blue-dream-2", terpenes: { names: ["Ocimene"], evidence: "supported" } },
    });

    const shifted = fixtureStrainReference([
      { slug: "blue-dream-muha", name: "Blue Dream", url: MUHA_URL },
      { slug: "blue-dream-buds", name: "Blue Dream", url: "https://www.strainapi.com/blue-dream-buds/" },
    ]);
    expect(await matchStrain("Blue Dream", shifted, ["blue-dream"])).toMatchObject({ status: "possible" });

    const { provider: single, loads: singleLoads } = recording(fixtureStrainReference(named));
    expect(await matchStrain("Blue Dream", single, ["the second one", "blue-dream-buds"])).toMatchObject({
      status: "confirmed",
      record: { slug: "blue-dream" },
    });
    expect(singleLoads).toEqual(["blue-dream"]);

    const detailFails = fixtureStrainReference(
      [
        { slug: "blue-dream-buds", name: "Blue Dream", url: "https://www.strainapi.com/blue-dream-buds/" },
        { slug: "blue-dream", name: "Blue Dream", url: BLUE_DREAM_URL, aroma: "Sweet blueberry", evidence: { aroma: "reported" } },
      ],
      { failDetail: true },
    );
    expect(await matchStrain("Blue Dream", detailFails, ["the first one"])).toEqual({ status: "unavailable" });

    const far = Array.from({ length: 21 }, (_, offset) => {
      const number = offset + 1;
      return {
        slug: `blue-dream-${String(number).padStart(2, "0")}`,
        name: "Blue Dream",
        url: null,
        ...(number === 21
          ? { aroma: "Far berry", evidence: { aroma: "reported" as const } }
          : {}),
      };
    });
    expect(await matchStrain("Blue Dream", fixtureStrainReference(far), ["the twenty-first one's aroma"])).toMatchObject({
      status: "confirmed",
      record: { slug: "blue-dream-21", aroma: { text: "Far berry", evidence: "reported" } },
    });

    const hundred = Array.from({ length: 100 }, (_, offset) => {
      const number = offset + 1;
      return {
        slug: `blue-dream-${String(number).padStart(3, "0")}`,
        name: "Blue Dream",
        url: null,
        ...(number === 100
          ? { aroma: "Hundredth berry", evidence: { aroma: "reported" as const } }
          : {}),
      };
    });
    expect(await matchStrain("Blue Dream", fixtureStrainReference(hundred), ["the hundredth one"])).toMatchObject({
      status: "confirmed",
      record: { slug: "blue-dream-100", aroma: { text: "Hundredth berry", evidence: "reported" } },
    });
  });

  it("keeps a confirmed record when the next message is an ordinary hyphen, a size, or a loose number", async () => {
    const tied = fixtureStrainReference([
      {
        slug: "blue-dream",
        name: "Blue Dream",
        url: BLUE_DREAM_URL,
        aroma: "Sweet blueberry",
        evidence: { aroma: "reported" },
      },
      {
        slug: "blue-dream-2",
        name: "Blue Dream",
        url: "https://www.strainapi.com/blue-dream-2",
        terpenes: ["Ocimene"],
        evidence: { terpenes: "supported" },
      },
      {
        slug: "blue-dream-buds",
        name: "Blue Dream",
        url: "https://www.strainapi.com/blue-dream-buds/",
      },
    ]);

    for (const later of [
      "And the terpenes?",
      "the pre-roll",
      "5-pack",
      "USB-C",
      "1 g",
      "THC 20",
      "3.5",
      "first",
      "1st",
      "#1",
      "blue-dream-nope",
      "not-blue-dream",
    ]) {
      const kept = await matchStrain("Blue Dream", tied, ["the second one", later]);
      expect(kept, later).toMatchObject({ status: "confirmed", record: { slug: "blue-dream-2" } });
    }

    for (const text of ["3.5", "first", "1st", "#1", "1 g", "THC 20"]) {
      expect(await matchStrain("Blue Dream", tied, [text]), text).toMatchObject({ status: "possible" });
    }

    expect(await matchStrain("Blue Dream", tied, ["2"])).toMatchObject({
      status: "confirmed",
      record: { slug: "blue-dream-2" },
    });
    expect(await matchStrain("Blue Dream", tied, ["BLUE-DREAM"])).toMatchObject({
      status: "confirmed",
      record: { slug: "blue-dream" },
    });
    expect(await matchStrain("Blue Dream", tied, ["Blue-Dream-2"])).toMatchObject({
      status: "confirmed",
      record: { slug: "blue-dream-2" },
    });
    expect(await matchStrain("Blue Dream", tied, ["https://www.strainapi.com/blue-dream-2/"])).toMatchObject({
      status: "confirmed",
      record: { slug: "blue-dream-2" },
    });
    expect(await matchStrain("Blue Dream", tied, ["the second one", "9"])).toMatchObject({ status: "possible" });
    expect(await matchStrain("Blue Dream", tied, ["the second one", "the ninth one"])).toMatchObject({
      status: "possible",
    });
  });

  it("returns unavailable and does not confirm when the provider throws", async () => {
    const searchFails = fixtureStrainReference(named, { failSearch: true });
    const detailFails = fixtureStrainReference(named, { failDetail: true });

    expect(await matchStrain("Blue Dream", searchFails)).toEqual({ status: "unavailable" });
    expect(await matchStrain("GG#4", detailFails)).toEqual({ status: "unavailable" });
  });
});
