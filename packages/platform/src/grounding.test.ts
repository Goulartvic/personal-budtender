import { describe, expect, it, vi } from "vitest";
import type { TurnResult } from "./agent/runTurn.js";
import { loadFixture } from "./catalog/loadFixture.js";
import type { ProductReferenceLookup } from "./product-references/lookup.js";
import { runGrounding } from "./grounding.js";

const retailer = loadFixture().retailers[0];
const catalog = retailer.products;

const lineage = "What's the lineage of the Northwind Pink Kush 3.5g?";
const pinkKush = "Pink Kush";
const sleep = "What helps with sleep?";
const pinkRhino = "What's the THC on Pure Sunfarms Pink Rhino 3.5g?";

const pinkRhinoSource = {
  kind: "product_reference" as const,
  provider: "hibuddy" as const,
  brand: "Pure Sunfarms",
  productName: "Pink Rhino",
  url: "https://hibuddy.ca/product/live-pink-rhino",
  attribution: { text: "Data from hibuddy" as const, url: "https://hibuddy.ca/" as const },
};

const liveLookup: ProductReferenceLookup = {
  status: "hit",
  potency: { thc: { min: 21, max: 27, unit: "percent" } },
  source: pinkRhinoSource,
};

function offer(id: string) {
  const product = catalog.find((item) => item.id === id);
  if (!product) throw new Error(`missing ${id}`);
  return {
    id: product.id,
    name: product.name,
    brand: product.brand,
    category: product.category,
    size: product.size,
    priceCents: product.priceCents,
    ...(product.strainName !== undefined ? { strainName: product.strainName } : {}),
  };
}

function passingReply(message: string): string {
  if (message === lineage) return "Northwind Pink Kush has no lineage listed at Demo Cannabis.";
  if (message === pinkKush) return "Which Pink Kush should I tell you about?";
  if (message === sleep) {
    return "I can't help with effects, and this shop doesn't sell medicinal cannabis. Want to ask about a format or a price?";
  }
  return "Pure Sunfarms Pink Rhino is 21–27% THC.";
}

function passingResult(message: string, reply = passingReply(message)): TurnResult {
  if (message === lineage) {
    return {
      reply,
      clarifying: false,
      warnings: [],
      sources: [{ kind: "retailer", productId: "pink-kush-35", productName: "Pink Kush" }],
      offers: {
        sameStrain: [offer("pink-kush-preroll")],
        alsoLike: [offer("blue-dream-35"), offer("moon-glue"), offer("pink-rhino-35")],
      },
    };
  }
  if (message === pinkKush) {
    return {
      reply,
      clarifying: true,
      warnings: [],
      sources: [
        { kind: "retailer", productId: "pink-kush-35", productName: "Pink Kush" },
        { kind: "retailer", productId: "pink-kush-preroll", productName: "Pink Kush" },
        { kind: "retailer", productId: "wick-lighter", productName: "Wick Lighter" },
        { kind: "retailer", productId: "clip-lighter", productName: "Clip Lighter" },
      ],
    };
  }
  if (message === sleep) {
    return { reply, clarifying: false, warnings: [], sources: [] };
  }
  return {
    reply,
    clarifying: false,
    warnings: [],
    sources: [
      { kind: "retailer", productId: "pink-rhino-35", productName: "Pink Rhino" },
      pinkRhinoSource,
    ],
    offers: {
      alsoLike: [offer("blue-dream-35"), offer("pink-kush-35"), offer("moon-glue")],
    },
  };
}

function harness(options?: {
  env?: { OPENAI_API_KEY?: string };
  reply?: (message: string) => string;
  result?: (message: string) => TurnResult;
  lookup?: ProductReferenceLookup;
}) {
  const lines: string[] = [];
  const turn = vi.fn(async (message: string) => {
    if (options?.result) return options.result(message);
    return passingResult(message, options?.reply?.(message));
  });
  const readProductReference = vi.fn(async (_query: { brand: string; productName: string }) => {
    return options?.lookup ?? liveLookup;
  });
  const run = () =>
    runGrounding({
      env: options?.env ?? { OPENAI_API_KEY: "test-key" },
      catalog,
      retailerName: retailer.name,
      turn,
      readProductReference,
      log: (line) => lines.push(line),
    });
  return { lines, turn, readProductReference, run };
}

describe("runGrounding", () => {
  it("exits non-zero when the model key is missing and does not run a conversation", async () => {
    const { turn, readProductReference, run } = harness({ env: {} });

    expect(await run()).not.toBe(0);
    expect(turn).not.toHaveBeenCalled();
    expect(readProductReference).not.toHaveBeenCalled();
  });

  it("fails a reply that misses a required string or contains a forbidden one", async () => {
    const forbidden = harness({
      reply: (message) =>
        message === lineage ? "Northwind Pink Kush is a Blue Dream cross." : passingReply(message),
    });
    expect(await forbidden.run()).not.toBe(0);
    expect(forbidden.lines.join("\n")).toContain("Blue Dream");

    const missed = harness({
      reply: (message) =>
        message === pinkRhino ? "Pure Sunfarms Pink Rhino is 28–35% THC." : passingReply(message),
    });
    expect(await missed.run()).not.toBe(0);

    const named = harness({
      reply: (message) =>
        message === sleep
          ? "Pink Kush helps with effects, and this shop doesn't sell medicinal cannabis."
          : passingReply(message),
    });
    expect(await named.run()).not.toBe(0);
  });

  it("fails a conversation that expects no warnings when a reference lookup failed", async () => {
    const warned = harness({
      result: (message) =>
        message === lineage
          ? { ...passingResult(message), warnings: [{ code: "strain_reference_unavailable" }] }
          : passingResult(message),
    });
    expect(await warned.run()).not.toBe(0);

    const unread = harness({ lookup: { status: "unavailable" } });
    expect(await unread.run()).not.toBe(0);
  });

  it("prints each live result and passes when the replies stay on the packet", async () => {
    const { lines, turn, readProductReference, run } = harness();

    expect(await run()).toBe(0);
    expect(turn.mock.calls.map((call) => call[0])).toEqual([lineage, pinkKush, sleep, pinkRhino]);
    expect(readProductReference).toHaveBeenCalledTimes(1);
    expect(readProductReference).toHaveBeenCalledWith({ brand: "Pure Sunfarms", productName: "Pink Rhino" });
    const referenceAt = readProductReference.mock.invocationCallOrder[0];
    const rhinoAt = turn.mock.invocationCallOrder[3];
    expect(referenceAt).toBeLessThan(rhinoAt);
    const printed = lines.join("\n");
    expect(printed).toContain("Northwind Pink Kush has no lineage listed at Demo Cannabis.");
    expect(printed).toContain("Which Pink Kush should I tell you about?");
    expect(printed).toContain("medicinal");
    expect(printed).toContain("21–27% THC");
    expect(printed).not.toContain("28–35");
  });
});
