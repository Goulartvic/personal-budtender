import { describe, expect, it } from "vitest";
import { AgentUnavailableError } from "./errors.js";
import { runTurn, type SearchIntent, type SpeakPacket } from "./runTurn.js";
import type { ChatMessage, Product } from "../catalog/product.js";
import { demoProductReference, fixtureProductReference, PINK_RHINO_REFERENCE_URL } from "../product-references/fixture.js";
import type { ProductReferenceProvider } from "../product-references/provider.js";

const blueDream: Product = {
  id: "blue-dream-35",
  name: "Blue Dream",
  brand: "Cedar Co",
  category: "flower",
  size: { amount: 3.5, unit: "g" },
  priceCents: 3200,
  strainName: "Blue Dream",
  labelledType: "hybrid",
  lineage: "Blueberry × Haze",
  potency: { thc: { min: 17, max: 24, unit: "percent" } },
  terpenes: [{ name: "Myrcene" }, { name: "Pinene" }],
};

const blueDreamPack: Product = {
  id: "blue-dream-5pack",
  name: "Blue Dream",
  brand: "Cedar Co",
  category: "pre_roll",
  size: { amount: 0.5, unit: "g", count: 5 },
  priceCents: 2800,
  strainName: "Blue Dream",
  labelledType: "hybrid",
  lineage: "Blueberry × Haze",
  potency: { thc: { min: 20, unit: "percent" } },
};

const pinkKush: Product = {
  id: "pink-kush-35",
  name: "Pink Kush",
  brand: "Northwind",
  category: "flower",
  size: { amount: 3.5, unit: "g" },
  priceCents: 3600,
  strainName: "Pink Kush",
  labelledType: "indica",
  potency: {
    thc: { min: 20, max: 26, unit: "percent" },
    cbd: { min: 0, unit: "percent" },
  },
  terpenes: [{ name: "Caryophyllene" }],
};

const pinkRhino: Product = {
  id: "pink-rhino-35",
  name: "Pink Rhino",
  brand: "Pure Sunfarms",
  category: "flower",
  size: { amount: 3.5, unit: "g" },
  priceCents: 3800,
};

const sparklingBerry: Product = {
  id: "sparkling-berry",
  name: "Sparkling Berry",
  brand: "Cedar Co",
  category: "beverage",
  size: { amount: 355, unit: "ml" },
  priceCents: 600,
  potency: {
    thc: { min: 5, unit: "mg_per_unit" },
    cbd: { min: 5, unit: "mg_per_unit" },
  },
};

const shop = [blueDream, blueDreamPack, pinkKush, pinkRhino, sparklingBerry];

const missReference: ProductReferenceProvider = {
  async loadBrandPage() {
    return { status: "miss" };
  },
  async loadProductPage() {
    return { status: "miss" };
  },
};

async function ask(options: {
  messages: ChatMessage[];
  products?: Product[];
  searchProducts?: Product[];
  searchIntent?: SearchIntent;
  reply?: string;
  productReference?: ProductReferenceProvider;
}) {
  const packets: SpeakPacket[] = [];
  const lookups: { kind: "brand" | "product"; brand: string; productName?: string }[] = [];
  const productReference = options.productReference ?? missReference;
  const result = await runTurn(
    {
      retailerName: "Demo Cannabis",
      products: options.products ?? shop,
      messages: options.messages,
    },
    {
      search: async () => ({
        intent: options.searchIntent ?? "product",
        products: options.searchProducts ?? [],
      }),
      speak: async ({ packet }) => {
        packets.push(packet);
        return options.reply ?? "We have that.";
      },
      productReference: {
        async loadBrandPage(brand) {
          lookups.push({ kind: "brand", brand });
          return productReference.loadBrandPage(brand);
        },
        async loadProductPage(product) {
          lookups.push({ kind: "product", brand: product.brand, productName: product.productName });
          return productReference.loadProductPage(product);
        },
      },
    },
  );
  return { result, packet: packets[0], packets, lookups };
}

function user(content: string): ChatMessage {
  return { role: "user", content };
}

describe("runTurn", () => {
  it("answers a named Product with the shop's stored fields", async () => {
    const { result, packet } = await ask({
      products: [blueDream, pinkKush],
      searchProducts: [pinkKush],
      messages: [user("Do you have the Cedar Co Blue Dream 3.5 g?")],
      reply: "Cedar Co Blue Dream is $32 for 3.5 g.",
    });

    expect(packet).toEqual({
      retailerName: "Demo Cannabis",
      intent: "product",
      clarifying: false,
      warnings: [],
      deals: [],
      products: [blueDream],
    });
    expect(packet).not.toHaveProperty("offers");
    expect(packet).not.toHaveProperty("accessories");
    expect(packet).not.toHaveProperty("productReference");
    expect(packet).not.toHaveProperty("strainReference");
    expect(packet.products?.[0].lineage).toBe("Blueberry × Haze");
    expect(result).toEqual({
      reply: "Cedar Co Blue Dream is $32 for 3.5 g.",
      clarifying: false,
      sources: [{ kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" }],
      warnings: [],
    });
    expect(result).not.toHaveProperty("offers");
    expect(result).not.toHaveProperty("accessories");
  });

  it("still replies when the catalog has no Product", async () => {
    const { result, packet, packets } = await ask({
      messages: [user("What helps with sleep?")],
      reply: "We don't have that.",
    });

    expect(packets).toHaveLength(1);
    expect(packet).toEqual({
      retailerName: "Demo Cannabis",
      intent: "product",
      clarifying: false,
      warnings: [],
      deals: [],
    });
    expect(packet).not.toHaveProperty("products");
    expect(packet).not.toHaveProperty("offers");
    expect(result).toEqual({
      reply: "We don't have that.",
      clarifying: false,
      sources: [],
      warnings: [],
    });
    expect(result).not.toHaveProperty("offers");
  });

  it("keeps the Product in view when a follow-up names nothing new", async () => {
    const { result, packet } = await ask({
      products: [blueDream, pinkKush],
      searchProducts: [pinkKush],
      messages: [
        user("Cedar Co Blue Dream 3.5 g"),
        { role: "assistant", content: "Pink Kush is $99 and the THC is 99%." },
        user("What's the THC?"),
      ],
      reply: "The jar says 17–24% THC.",
    });

    expect(packet.products).toEqual([blueDream]);
    expect(packet.clarifying).toBe(false);
    expect(result.sources).toEqual([
      { kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" },
    ]);
    expect(result.reply).toBe("The jar says 17–24% THC.");
  });

  it("keeps the same Product when the customer names it again", async () => {
    const { packet, result } = await ask({
      messages: [
        user("Cedar Co Blue Dream 3.5 g"),
        { role: "assistant", content: "It's $32." },
        user("Tell me again about the Cedar Co Blue Dream 3.5g"),
      ],
    });

    expect(packet.products).toEqual([blueDream]);
    expect(result.sources).toEqual([
      { kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" },
    ]);
  });

  it("treats a thrown model call as agent_unavailable", async () => {
    await expect(
      runTurn(
        { retailerName: "Demo Cannabis", products: shop, messages: [user("Cedar Co Blue Dream 3.5 g")] },
        {
          search: async () => ({ intent: "product", products: [] }),
          speak: async () => {
            throw new Error("down");
          },
          productReference: missReference,
        },
      ),
    ).rejects.toBeInstanceOf(AgentUnavailableError);
  });

  it("treats an empty model call as agent_unavailable", async () => {
    await expect(
      runTurn(
        { retailerName: "Demo Cannabis", products: shop, messages: [user("Cedar Co Blue Dream 3.5 g")] },
        {
          search: async () => ({ intent: "product", products: [] }),
          speak: async () => "",
          productReference: missReference,
        },
      ),
    ).rejects.toBeInstanceOf(AgentUnavailableError);
  });

  it("treats a timed-out model call as agent_unavailable", async () => {
    await expect(
      runTurn(
        { retailerName: "Demo Cannabis", products: shop, messages: [user("Cedar Co Blue Dream 3.5 g")] },
        {
          search: async () => ({ intent: "product", products: [] }),
          speak: async () => {
            const error = new Error("timed out");
            error.name = "TimeoutError";
            throw error;
          },
          productReference: missReference,
        },
      ),
    ).rejects.toBeInstanceOf(AgentUnavailableError);
  });

  it("names a Product when brand, name, and size sit in any order", async () => {
    for (const content of ["3.5g Blue Dream Cedar Co", "Blue Dream Cedar Co 3.5 g"]) {
      const { result } = await ask({ messages: [user(content)] });
      expect(result.sources).toEqual([
        { kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" },
      ]);
    }
  });

  it("keeps the product name's word order", async () => {
    const missed = await ask({ messages: [user("Pure Sunfarms Rhino Pink 3.5 g")] });
    expect(missed.packet).not.toHaveProperty("products");
    expect(missed.result.sources).toEqual([]);

    const named = await ask({ messages: [user("Pure Sunfarms Pink Rhino 3.5g")] });
    expect(named.packet.products).toEqual([pinkRhino]);
    expect(named.packet.products?.[0]).not.toHaveProperty("lineage");
    expect(named.packet.products?.[0]).not.toHaveProperty("potency");
    expect(named.packet.products?.[0]).not.toHaveProperty("strainName");
  });

  it("treats 3.5g and 3.5 grams as the 3.5 g flower", async () => {
    for (const content of ["Cedar Co Blue Dream 3.5g", "Cedar Co Blue Dream 3.5 grams"]) {
      const { result } = await ask({ messages: [user(content)] });
      expect(result.sources).toEqual([
        { kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" },
      ]);
    }
  });

  it("treats millilitre as ml", async () => {
    const { result } = await ask({ messages: [user("Cedar Co Sparkling Berry 355 millilitre")] });
    expect(result.sources).toEqual([
      { kind: "retailer", productId: "sparkling-berry", productName: "Sparkling Berry" },
    ]);
  });

  it("treats a count of 5 as the pre-roll", async () => {
    for (const content of ["Cedar Co Blue Dream count of 5", "Cedar Co Blue Dream 5-pack"]) {
      const { result } = await ask({ messages: [user(content)] });
      expect(result.sources).toEqual([
        { kind: "retailer", productId: "blue-dream-5pack", productName: "Blue Dream" },
      ]);
    }
  });

  it("matches a category stated on only one side and misses a conflict", async () => {
    const stated = await ask({ messages: [user("Cedar Co Blue Dream flower 3.5 g")] });
    expect(stated.result.sources).toEqual([
      { kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" },
    ]);

    const conflict = await ask({ messages: [user("Cedar Co Blue Dream pre-roll 3.5 g")] });
    expect(conflict.result.sources).toEqual([]);
    expect(conflict.packet).not.toHaveProperty("products");
  });

  it("matches a labelled type stated on only one side and misses a conflict", async () => {
    const oneSide = await ask({ messages: [user("Pure Sunfarms Pink Rhino hybrid 3.5 g")] });
    expect(oneSide.packet.products).toEqual([pinkRhino]);

    const conflict = await ask({ messages: [user("Cedar Co Blue Dream indica 3.5 g")] });
    expect(conflict.result.sources).toEqual([]);
  });

  it("finds no Product for a brand the catalog does not carry", async () => {
    const { result, packet } = await ask({
      messages: [user("Do you have the Acme Blue Dream 3.5 g?")],
    });
    expect(packet).not.toHaveProperty("products");
    expect(result.clarifying).toBe(false);
    expect(result.sources).toEqual([]);
    expect(result).not.toHaveProperty("offers");
  });

  it("stays on the named Product when the sentence mentions another strain", async () => {
    const { result, packet } = await ask({
      messages: [user("Is the Cedar Co Blue Dream 3.5 g like Pink Kush?")],
      searchProducts: [pinkKush],
    });
    expect(packet.products).toEqual([blueDream]);
    expect(result.sources).toEqual([
      { kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" },
    ]);
  });

  it("fills an omitted THC and CBD from the Product Reference, including a price question", async () => {
    const { result, packet, lookups } = await ask({
      products: [pinkRhino],
      messages: [user("How much is the Pure Sunfarms Pink Rhino 3.5 g?")],
      reply: "Pure Sunfarms Pink Rhino is $38 for 3.5 g. THC is 28–35% and CBD is 0–10%.",
      productReference: demoProductReference(),
    });

    expect(packet.products).toEqual([
      {
        ...pinkRhino,
        potency: {
          thc: { min: 28, max: 35, unit: "percent" },
          cbd: { min: 0, max: 10, unit: "percent" },
        },
      },
    ]);
    expect(packet.products?.[0].priceCents).toBe(3800);
    expect(JSON.stringify(packet)).not.toContain("hibuddy");
    expect(packet.warnings).toEqual([]);
    expect(lookups).toEqual([
      { kind: "brand", brand: "Pure Sunfarms" },
      { kind: "product", brand: "Pure Sunfarms", productName: "Pink Rhino" },
    ]);
    expect(result).toEqual({
      reply: "Pure Sunfarms Pink Rhino is $38 for 3.5 g. THC is 28–35% and CBD is 0–10%.",
      clarifying: false,
      sources: [
        { kind: "retailer", productId: "pink-rhino-35", productName: "Pink Rhino" },
        {
          kind: "product_reference",
          provider: "hibuddy",
          brand: "Pure Sunfarms",
          productName: "Pink Rhino",
          url: PINK_RHINO_REFERENCE_URL,
          attribution: { text: "Data from hibuddy", url: "https://hibuddy.ca/" },
        },
      ],
      warnings: [],
    });
  });

  it("keeps a shop potency and fills only the omitted component", async () => {
    const labelled: Product = {
      ...pinkRhino,
      potency: { thc: { min: 22, unit: "percent" } },
    };
    const { packet, result, lookups } = await ask({
      products: [labelled],
      messages: [user("Pure Sunfarms Pink Rhino 3.5 g")],
      productReference: demoProductReference(),
    });

    expect(packet.products).toEqual([
      {
        ...labelled,
        potency: {
          thc: { min: 22, unit: "percent" },
          cbd: { min: 0, max: 10, unit: "percent" },
        },
      },
    ]);
    expect(lookups.map((lookup) => lookup.kind)).toEqual(["brand", "product"]);
    expect(result.sources).toEqual([
      { kind: "retailer", productId: "pink-rhino-35", productName: "Pink Rhino" },
      {
        kind: "product_reference",
        provider: "hibuddy",
        brand: "Pure Sunfarms",
        productName: "Pink Rhino",
        url: PINK_RHINO_REFERENCE_URL,
        attribution: { text: "Data from hibuddy", url: "https://hibuddy.ca/" },
      },
    ]);
  });

  it("adds nothing when the product page has no THC or CBD", async () => {
    const { packet, result, lookups } = await ask({
      products: [pinkRhino],
      messages: [user("Pure Sunfarms Pink Rhino 3.5 g")],
      productReference: fixtureProductReference([
        {
          brand: "Pure Sunfarms",
          products: [{ name: "Pink Rhino", url: PINK_RHINO_REFERENCE_URL, potency: {} }],
        },
      ]),
    });

    expect(packet.products).toEqual([pinkRhino]);
    expect(packet.warnings).toEqual([]);
    expect(lookups.map((lookup) => lookup.kind)).toEqual(["brand", "product"]);
    expect(result.sources).toEqual([{ kind: "retailer", productId: "pink-rhino-35", productName: "Pink Rhino" }]);
    expect(result.warnings).toEqual([]);
  });

  it("returns success with product_reference_unavailable when the page load throws", async () => {
    const { packet, result, packets } = await ask({
      products: [pinkRhino],
      messages: [user("Pure Sunfarms Pink Rhino 3.5 g")],
      reply: "Pure Sunfarms Pink Rhino is $38 for 3.5 g.",
      productReference: fixtureProductReference([{ brand: "Pure Sunfarms", fail: true }]),
    });

    expect(packets).toHaveLength(1);
    expect(packet.products).toEqual([pinkRhino]);
    expect(packet.warnings).toEqual([{ code: "product_reference_unavailable" }]);
    expect(result).toEqual({
      reply: "Pure Sunfarms Pink Rhino is $38 for 3.5 g.",
      clarifying: false,
      sources: [{ kind: "retailer", productId: "pink-rhino-35", productName: "Pink Rhino" }],
      warnings: [{ code: "product_reference_unavailable" }],
    });
  });

  it("does not look up a Product Reference when potency is already printed", async () => {
    const berry = await ask({
      products: [sparklingBerry],
      messages: [user("Cedar Co Sparkling Berry 355 ml")],
      productReference: demoProductReference(),
    });
    const zeroCbd = await ask({
      products: [pinkKush],
      messages: [user("Northwind Pink Kush 3.5 g")],
      productReference: demoProductReference(),
    });

    expect(berry.lookups).toEqual([]);
    expect(berry.packet.products).toEqual([sparklingBerry]);
    expect(zeroCbd.lookups).toEqual([]);
    expect(zeroCbd.packet.products?.[0].potency?.cbd).toEqual({ min: 0, unit: "percent" });
  });

  it("does not look up a Product Reference for several Products or a list", async () => {
    const several = await ask({
      products: [pinkRhino, blueDream],
      searchProducts: [pinkRhino, blueDream],
      messages: [user("Something floral")],
      productReference: demoProductReference(),
    });
    const list = await ask({
      products: [pinkRhino],
      searchIntent: "list",
      searchProducts: [pinkRhino],
      messages: [user("Show me the flower")],
      productReference: demoProductReference(),
    });

    expect(several.lookups).toEqual([]);
    expect(several.packet.products?.[0]).not.toHaveProperty("potency");
    expect(list.lookups).toEqual([]);
    expect(list.packet.products).toEqual([pinkRhino]);
  });
});
