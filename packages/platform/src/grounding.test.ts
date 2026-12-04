import { describe, expect, it, vi } from "vitest";
import type { TurnResult } from "./agent/runTurn.js";
import { loadFixture } from "./catalog/loadFixture.js";
import type { ProductReferenceLookup } from "./product-references/lookup.js";
import { runGrounding } from "./grounding.js";

const retailer = loadFixture().retailers[0];
const catalog = retailer.products;

const lineage = "What's the lineage of the PURE SUNFARMS Pink Kush 1g?";
const cartridge = "How much is the RAD Rocket Fuel 510 Thread Cartridge 1 g?";
const sleep = "What helps with sleep?";
const kushMints = "What's the THC on TWEED Kush Mints 3.5g?";

const kushMintsSource = {
  kind: "product_reference" as const,
  provider: "hibuddy" as const,
  brand: "TWEED",
  productName: "Kush Mints",
  url: "https://hibuddy.ca/product/live-kush-mints",
  attribution: { text: "Data from hibuddy" as const, url: "https://hibuddy.ca/" as const },
};

const liveLookup: ProductReferenceLookup = {
  status: "hit",
  potency: { thc: { min: 21, max: 27, unit: "percent" } },
  source: kushMintsSource,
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
  if (message === lineage) return "PURE SUNFARMS Pink Kush has no lineage listed at Demo Cannabis.";
  if (message === cartridge) return "RAD Rocket Fuel 510 Thread Cartridge is $27.26 for 1 g.";
  if (message === sleep) {
    return "I can't help with effects, and this shop doesn't sell medicinal cannabis. Want to ask about a format or a price?";
  }
  return "TWEED Kush Mints is 21–27% THC.";
}

function passingResult(message: string, reply = passingReply(message)): TurnResult {
  if (message === lineage) {
    return {
      reply,
      clarifying: false,
      warnings: [],
      sources: [{ kind: "retailer", productId: "pink-kush-1g", productName: "Pink Kush" }],
      offers: {
        alsoLike: [offer("kush-mints-35"), offer("wes-coast-35")],
      },
    };
  }
  if (message === cartridge) {
    return {
      reply,
      clarifying: false,
      warnings: [],
      sources: [
        { kind: "retailer", productId: "rocket-fuel-510", productName: "Rocket Fuel 510 Thread Cartridge" },
        { kind: "retailer", productId: "ness-510-battery", productName: "510 Thread Cartridge Battery" },
        { kind: "retailer", productId: "orange-510-battery", productName: "Orange 510 Thread Cartridge Battery" },
      ],
      offers: {
        alsoLike: [offer("blood-orange-disposable")],
      },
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
      { kind: "retailer", productId: "kush-mints-35", productName: "Kush Mints" },
      kushMintsSource,
    ],
    offers: {
      alsoLike: [offer("pink-kush-1g"), offer("wes-coast-35")],
    },
  };
}

function harness(options?: {
  env?: { MODEL_PROVIDER?: string; OPENAI_API_KEY?: string; DEEPINFRA_API_KEY?: string };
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
    const { lines, turn, readProductReference, run } = harness({ env: { DEEPINFRA_API_KEY: "deepinfra-key" } });

    expect(await run()).not.toBe(0);
    expect(lines.join("\n")).toMatch(/OPENAI_API_KEY/);
    expect(turn).not.toHaveBeenCalled();
    expect(readProductReference).not.toHaveBeenCalled();
  });

  it("names the DeepInfra key when that host is selected and the key is missing", async () => {
    const { lines, turn, run } = harness({ env: { MODEL_PROVIDER: "deepinfra", OPENAI_API_KEY: "openai-key" } });

    expect(await run()).not.toBe(0);
    expect(lines.join("\n")).toMatch(/DEEPINFRA_API_KEY/);
    expect(turn).not.toHaveBeenCalled();
  });

  it("runs the conversations when DeepInfra is selected and its key is set", async () => {
    const { turn, run } = harness({ env: { MODEL_PROVIDER: "deepinfra", DEEPINFRA_API_KEY: "test-key" } });

    expect(await run()).toBe(0);
    expect(turn).toHaveBeenCalled();
  });

  it("exits non-zero for an unknown model provider and does not run a conversation", async () => {
    const { lines, turn, run } = harness({
      env: { MODEL_PROVIDER: "deepseek", OPENAI_API_KEY: "openai-key", DEEPINFRA_API_KEY: "deepinfra-key" },
    });

    expect(await run()).not.toBe(0);
    expect(lines.join("\n")).toMatch(/MODEL_PROVIDER/);
    expect(turn).not.toHaveBeenCalled();
  });

  it("fails a reply that misses a required string or contains a forbidden one", async () => {
    const forbidden = harness({
      reply: (message) =>
        message === lineage ? "PURE SUNFARMS Pink Kush is a Kush Mints cross." : passingReply(message),
    });
    expect(await forbidden.run()).not.toBe(0);
    expect(forbidden.lines.join("\n")).toContain("Kush Mints");

    const missed = harness({
      reply: (message) => (message === kushMints ? "TWEED Kush Mints is 28–35% THC." : passingReply(message)),
    });
    expect(await missed.run()).not.toBe(0);

    const named = harness({
      reply: (message) =>
        message === sleep
          ? "Kush Mints helps with effects, and this shop doesn't sell medicinal cannabis."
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
    expect(turn.mock.calls.map((call) => call[0])).toEqual([lineage, cartridge, sleep, kushMints]);
    expect(readProductReference).toHaveBeenCalledTimes(1);
    expect(readProductReference).toHaveBeenCalledWith({ brand: "TWEED", productName: "Kush Mints" });
    const referenceAt = readProductReference.mock.invocationCallOrder[0];
    const rhinoAt = turn.mock.invocationCallOrder[3];
    expect(referenceAt).toBeLessThan(rhinoAt);
    const printed = lines.join("\n");
    expect(printed).toContain("PURE SUNFARMS Pink Kush has no lineage listed at Demo Cannabis.");
    expect(printed).toContain("$27.26");
    expect(printed).toContain("medicinal");
    expect(printed).toContain("21–27% THC");
    expect(printed).not.toContain("28–35");
  });
});
