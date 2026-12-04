import { describe, expect, it } from "vitest";
import { AgentUnavailableError } from "./errors.js";
import { runTurn, type SearchIntent, type SearchResult, type SpeakPacket } from "./runTurn.js";
import { loadFixture } from "../catalog/loadFixture.js";
import type { ChatMessage, Product } from "../catalog/product.js";
import { demoProductReference, fixtureProductReference, PINK_RHINO_REFERENCE_URL } from "../product-references/fixture.js";
import type { ProductReferenceProvider } from "../product-references/provider.js";
import { fixtureStrainReference } from "../strains/fixture.js";
import type { StrainReferenceProvider } from "../strains/provider.js";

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

const pinkKushPreroll: Product = {
  id: "pink-kush-preroll",
  name: "Pink Kush",
  brand: "Harbour",
  category: "pre_roll",
  size: { amount: 1, unit: "g" },
  priceCents: 1400,
  strainName: "Pink Kush",
  labelledType: "indica",
  potency: { thc: { min: 18, unit: "percent" } },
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

const shop = [blueDream, blueDreamPack, pinkKush, pinkKushPreroll, pinkRhino, sparklingBerry];

const missReference: ProductReferenceProvider = {
  async loadBrandPage() {
    return { status: "miss" };
  },
  async loadProductPage() {
    return { status: "miss" };
  },
};

const missStrain: StrainReferenceProvider = {
  async searchStrains() {
    return { status: "miss" };
  },
  async loadStrain() {
    return { status: "miss" };
  },
};

async function ask(options: {
  messages: ChatMessage[];
  products?: Product[];
  searchProducts?: Product[];
  intent?: SearchIntent;
  landing?: SearchResult;
  reply?: string;
  productReference?: ProductReferenceProvider;
  strainReference?: StrainReferenceProvider;
}) {
  const packets: SpeakPacket[] = [];
  const lookups: { kind: "brand" | "product"; brand: string; productName?: string }[] = [];
  const strainCalls: { kind: "search" | "load"; value: string }[] = [];
  const productReference = options.productReference ?? missReference;
  const strainReference = options.strainReference ?? missStrain;
  const result = await runTurn(
    {
      retailerName: "Demo Cannabis",
      products: options.products ?? shop,
      messages: options.messages,
    },
    {
      search: async () =>
        options.landing ?? { intent: options.intent ?? "product", products: options.searchProducts ?? [] },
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
      strainReference: {
        async searchStrains(query) {
          strainCalls.push({ kind: "search", value: query });
          return strainReference.searchStrains(query);
        },
        async loadStrain(slug) {
          strainCalls.push({ kind: "load", value: slug });
          return strainReference.loadStrain(slug);
        },
      },
    },
  );
  return { result, packet: packets[0], packets, lookups, strainCalls };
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
      strainReference: { match: "none" },
    });
    expect(packet).not.toHaveProperty("offers");
    expect(packet).not.toHaveProperty("accessories");
    expect(packet).not.toHaveProperty("productReference");
    expect(result).toEqual({
      reply: "Cedar Co Blue Dream is $32 for 3.5 g.",
      clarifying: false,
      sources: [{ kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" }],
      warnings: [],
      offers: {
        alsoLike: [
          {
            id: "pink-kush-35",
            name: "Pink Kush",
            brand: "Northwind",
            category: "flower",
            size: { amount: 3.5, unit: "g" },
            priceCents: 3600,
            strainName: "Pink Kush",
          },
        ],
      },
    });
    expect(result).not.toHaveProperty("accessories");
  });

  it("adds offers for one Product when the reply is not a question and another Product qualifies", async () => {
    const products = loadFixture().retailers[0].products;
    const pink = products.find((product) => product.id === "pink-kush-1g");
    const { result, packet } = await ask({
      products,
      messages: [user("What's the price of the PURE SUNFARMS Pink Kush 1 g?")],
      reply: "PURE SUNFARMS Pink Kush is $6 for 1 g.",
    });

    expect(packet).not.toHaveProperty("offers");
    expect(packet.products).toEqual([pink]);
    expect(result.clarifying).toBe(false);
    expect(result.sources).toEqual([{ kind: "retailer", productId: "pink-kush-1g", productName: "Pink Kush" }]);
    expect(result.offers).toEqual({
      alsoLike: [
        {
          id: "kush-mints-35",
          name: "Kush Mints",
          brand: "TWEED",
          category: "flower",
          size: { amount: 3.5, unit: "g" },
          priceCents: 1999,
          strainName: "Kush Mints",
        },
        {
          id: "wes-coast-35",
          name: "Wes' Coast Kush",
          brand: "MTL CANNABIS",
          category: "flower",
          size: { amount: 3.5, unit: "g" },
          priceCents: 2294,
          strainName: "Wes' Coast Kush",
        },
      ],
    });
    expect(result).not.toHaveProperty("accessories");
  });

  it("omits offers when the one Product shares neither a strain nor a category", async () => {
    const { result, packet } = await ask({
      messages: [user("Cedar Co Sparkling Berry 355 ml")],
      reply: "Sparkling Berry is $6.",
    });

    expect(packet.clarifying).toBe(false);
    expect(packet.products).toEqual([sparklingBerry]);
    expect(packet).not.toHaveProperty("offers");
    expect(result.sources).toEqual([
      { kind: "retailer", productId: "sparkling-berry", productName: "Sparkling Berry" },
    ]);
    expect(result).not.toHaveProperty("offers");
  });

  it("omits offers for a list, including a list of one Product", async () => {
    const { result, packet } = await ask({
      intent: "list",
      products: loadFixture().retailers[0].products,
      searchProducts: [blueDream],
      messages: [user("What flower do you have?")],
      reply: "Cedar Co Blue Dream is 3.5 g.",
    });

    expect(packet.intent).toBe("list");
    expect(packet.clarifying).toBe(false);
    expect(packet).not.toHaveProperty("offers");
    expect(result.sources).toEqual([
      { kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" },
    ]);
    expect(result).not.toHaveProperty("offers");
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

  it("answers a later indica flower request from the catalog, not the Product already in view", async () => {
    const { result, packet } = await ask({
      intent: "list",
      searchProducts: [pinkKush],
      messages: [
        user("How much is the Cedar Co Blue Dream 3.5g?"),
        { role: "assistant", content: "Cedar Co Blue Dream flower, 3.5 g, is $32 at Demo Cannabis." },
        user("Actually I'm looking for some indica flower"),
      ],
      reply: "Northwind Pink Kush flower, 3.5 g, is $36.",
    });

    expect(packet.intent).toBe("list");
    expect(packet.products).toEqual([pinkKush]);
    expect(packet).not.toHaveProperty("strainReference");
    expect(result.sources).toEqual([
      { kind: "retailer", productId: "pink-kush-35", productName: "Pink Kush" },
    ]);
    expect(result).not.toHaveProperty("offers");
  });

  it("explains indica and sativa without the Product or strain from the previous turn", async () => {
    const { result, packet } = await ask({
      searchProducts: [blueDream],
      messages: [
        user("How much is the Cedar Co Blue Dream 3.5g?"),
        { role: "assistant", content: "Cedar Co Blue Dream flower, 3.5 g, is $32 at Demo Cannabis." },
        user("what is the difference between indica and sativa?"),
      ],
      reply: "Indica and sativa are general categories, not a promise about a product.",
    });

    expect(packet.intent).toBe("education");
    expect(packet).not.toHaveProperty("products");
    expect(packet).not.toHaveProperty("strainReference");
    expect(result.sources).toEqual([]);
    expect(result).not.toHaveProperty("offers");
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
          strainReference: missStrain,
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
          strainReference: missStrain,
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
          strainReference: missStrain,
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

  it("treats 3.5g, 3.5 gram, and 3.5 grams as the 3.5 g flower", async () => {
    for (const content of ["Cedar Co Blue Dream 3.5g", "Cedar Co Blue Dream 3.5 gram", "Cedar Co Blue Dream 3.5 grams"]) {
      const { result } = await ask({ messages: [user(content)] });
      expect(result.sources).toEqual([
        { kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" },
      ]);
    }
  });

  it("treats ml and millilitre as the same size", async () => {
    for (const content of ["Cedar Co Sparkling Berry 355 ml", "Cedar Co Sparkling Berry 355 millilitre"]) {
      const { result } = await ask({ messages: [user(content)] });
      expect(result.sources).toEqual([
        { kind: "retailer", productId: "sparkling-berry", productName: "Sparkling Berry" },
      ]);
    }
  });

  it("does not treat milliliter as ml", async () => {
    for (const content of ["Cedar Co Blue Dream 3.5 milliliter", "Cedar Co Blue Dream 3.5 milliliters"]) {
      const { result } = await ask({ messages: [user(content)] });
      expect(result.sources).toEqual([
        { kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" },
        { kind: "retailer", productId: "blue-dream-5pack", productName: "Blue Dream" },
      ]);
    }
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

  it("asks which Product and keeps only identity fields when a phrase states no size", async () => {
    const { result, packet } = await ask({
      searchProducts: [pinkKush],
      messages: [user("Do you have Cedar Co Blue Dream?")],
      reply: "Which Blue Dream do you want?",
    });

    expect(packet).toEqual({
      retailerName: "Demo Cannabis",
      intent: "product",
      clarifying: true,
      warnings: [],
      deals: [],
      products: [
        {
          brand: "Cedar Co",
          name: "Blue Dream",
          category: "flower",
          size: { amount: 3.5, unit: "g" },
          labelledType: "hybrid",
          strainName: "Blue Dream",
        },
        {
          brand: "Cedar Co",
          name: "Blue Dream",
          category: "pre_roll",
          size: { amount: 0.5, unit: "g", count: 5 },
          labelledType: "hybrid",
          strainName: "Blue Dream",
        },
      ],
    });
    expect(packet).not.toHaveProperty("offers");
    expect(packet).not.toHaveProperty("accessories");
    expect(packet).not.toHaveProperty("productReference");
    expect(packet).not.toHaveProperty("strainReference");
    expect(result).toEqual({
      reply: "Which Blue Dream do you want?",
      clarifying: true,
      sources: [
        { kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" },
        { kind: "retailer", productId: "blue-dream-5pack", productName: "Blue Dream" },
      ],
      warnings: [],
    });
    expect(result).not.toHaveProperty("offers");
    expect(result).not.toHaveProperty("accessories");
  });

  it("returns a list of stored Products and does not ask which one", async () => {
    const { result, packet } = await ask({
      intent: "list",
      searchProducts: [pinkRhino, blueDream],
      messages: [user("What flower do you have?")],
      reply: "Pure Sunfarms Pink Rhino is 3.5 g. Cedar Co Blue Dream is 3.5 g.",
    });

    expect(packet).toEqual({
      retailerName: "Demo Cannabis",
      intent: "list",
      clarifying: false,
      warnings: [],
      deals: [],
      products: [pinkRhino, blueDream],
    });
    expect(packet.products?.[0]).not.toHaveProperty("potency");
    expect(packet.products?.[0]).not.toHaveProperty("strainName");
    expect(packet).not.toHaveProperty("offers");
    expect(packet).not.toHaveProperty("accessories");
    expect(packet).not.toHaveProperty("productReference");
    expect(packet).not.toHaveProperty("strainReference");
    expect(result).toEqual({
      reply: "Pure Sunfarms Pink Rhino is 3.5 g. Cedar Co Blue Dream is 3.5 g.",
      clarifying: false,
      sources: [
        { kind: "retailer", productId: "pink-rhino-35", productName: "Pink Rhino" },
        { kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" },
      ],
      warnings: [],
    });
    expect(result.sources.every((source) => source.kind === "retailer")).toBe(true);
    expect(result).not.toHaveProperty("offers");
    expect(result).not.toHaveProperty("accessories");
  });

  it("asks which Product when the message is only a strain name the shop sells", async () => {
    const { result, packet } = await ask({
      products: [pinkKush, pinkKushPreroll, blueDream],
      searchProducts: [pinkKush, pinkKushPreroll],
      messages: [user("Pink Kush")],
      reply: "Which Pink Kush do you want?",
    });

    expect(packet).toEqual({
      retailerName: "Demo Cannabis",
      intent: "product",
      clarifying: true,
      warnings: [],
      deals: [],
      products: [
        {
          brand: "Northwind",
          name: "Pink Kush",
          category: "flower",
          size: { amount: 3.5, unit: "g" },
          labelledType: "indica",
          strainName: "Pink Kush",
        },
        {
          brand: "Harbour",
          name: "Pink Kush",
          category: "pre_roll",
          size: { amount: 1, unit: "g" },
          labelledType: "indica",
          strainName: "Pink Kush",
        },
      ],
    });
    expect(packet).not.toHaveProperty("productReference");
    expect(packet).not.toHaveProperty("strainReference");
    expect(result).toEqual({
      reply: "Which Pink Kush do you want?",
      clarifying: true,
      sources: [
        { kind: "retailer", productId: "pink-kush-35", productName: "Pink Kush" },
        { kind: "retailer", productId: "pink-kush-preroll", productName: "Pink Kush" },
      ],
      warnings: [],
    });
  });

  it("lands search Products in first-seen order when the walk finds nothing", async () => {
    const { result, packet } = await ask({
      messages: [user("Pink Kush")],
      searchProducts: [pinkKushPreroll, pinkKush, pinkKushPreroll],
      reply: "Which Pink Kush do you want?",
    });

    expect(result.sources).toEqual([
      { kind: "retailer", productId: "pink-kush-preroll", productName: "Pink Kush" },
      { kind: "retailer", productId: "pink-kush-35", productName: "Pink Kush" },
    ]);
    expect(packet.products).toEqual([
      {
        brand: "Harbour",
        name: "Pink Kush",
        category: "pre_roll",
        size: { amount: 1, unit: "g" },
        labelledType: "indica",
        strainName: "Pink Kush",
      },
      {
        brand: "Northwind",
        name: "Pink Kush",
        category: "flower",
        size: { amount: 3.5, unit: "g" },
        labelledType: "indica",
        strainName: "Pink Kush",
      },
    ]);
  });

  it("picks the 3.5 g Product already in view", async () => {
    const { result, packet } = await ask({
      searchProducts: [pinkKush],
      messages: [
        user("Cedar Co Blue Dream"),
        { role: "assistant", content: "Which Blue Dream?" },
        user("the 3.5 g one"),
      ],
      reply: "Cedar Co Blue Dream is $32 for 3.5 g.",
    });

    expect(packet.clarifying).toBe(false);
    expect(packet.intent).toBe("product");
    expect(packet.products).toEqual([blueDream]);
    expect(result.sources).toEqual([
      { kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" },
    ]);
  });

  it("picks the cheaper Product already in view", async () => {
    const { result, packet } = await ask({
      searchProducts: [pinkKush],
      messages: [
        user("Cedar Co Blue Dream"),
        { role: "assistant", content: "Which Blue Dream?" },
        user("the cheaper one"),
      ],
      reply: "Cedar Co Blue Dream 5-pack is $28.",
    });

    expect(packet.clarifying).toBe(false);
    expect(packet.products).toEqual([blueDreamPack]);
    expect(result.sources).toEqual([
      { kind: "retailer", productId: "blue-dream-5pack", productName: "Blue Dream" },
    ]);
  });

  it("starts a new Product when the customer names a different one", async () => {
    const { result, packet } = await ask({
      searchProducts: [blueDream, blueDreamPack],
      messages: [
        user("Cedar Co Blue Dream"),
        { role: "assistant", content: "Which Blue Dream?" },
        user("the 3.5 g one"),
        { role: "assistant", content: "It's $32." },
        user("What about the Northwind Pink Kush 3.5 g?"),
      ],
      reply: "Northwind Pink Kush is $36 for 3.5 g.",
    });

    expect(packet.clarifying).toBe(false);
    expect(packet.products).toEqual([pinkKush]);
    expect(result.sources).toEqual([
      { kind: "retailer", productId: "pink-kush-35", productName: "Pink Kush" },
    ]);
  });

  it("leaves several Products in view when a later message names neither", async () => {
    const { result, packet } = await ask({
      searchProducts: [pinkKush],
      messages: [
        user("Cedar Co Blue Dream"),
        { role: "assistant", content: "Which Blue Dream?" },
        user("What's the THC?"),
      ],
      reply: "Which Blue Dream do you want?",
    });

    expect(packet.clarifying).toBe(true);
    expect(packet.products).toEqual([
      {
        brand: "Cedar Co",
        name: "Blue Dream",
        category: "flower",
        size: { amount: 3.5, unit: "g" },
        labelledType: "hybrid",
        strainName: "Blue Dream",
      },
      {
        brand: "Cedar Co",
        name: "Blue Dream",
        category: "pre_roll",
        size: { amount: 0.5, unit: "g", count: 5 },
        labelledType: "hybrid",
        strainName: "Blue Dream",
      },
    ]);
    expect(result.sources).toEqual([
      { kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" },
      { kind: "retailer", productId: "blue-dream-5pack", productName: "Blue Dream" },
    ]);
  });

  it("keeps the picked Product when a later message names neither", async () => {
    const { result, packet } = await ask({
      searchProducts: [pinkKush],
      messages: [
        user("Cedar Co Blue Dream"),
        { role: "assistant", content: "Which Blue Dream?" },
        user("the 3.5 g one"),
        { role: "assistant", content: "It's $32." },
        user("What's the THC?"),
      ],
      reply: "The jar says 17–24% THC.",
    });

    expect(packet.clarifying).toBe(false);
    expect(packet.products).toEqual([blueDream]);
    expect(result.sources).toEqual([
      { kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" },
    ]);
  });

  it("uses the walked Products when search called the turn a list", async () => {
    const { packet, result } = await ask({
      intent: "list",
      searchProducts: [pinkKush, pinkRhino],
      messages: [user("Cedar Co Blue Dream")],
      reply: "Which Blue Dream do you want?",
    });

    expect(packet.intent).toBe("product");
    expect(packet.clarifying).toBe(true);
    expect(result.sources).toEqual([
      { kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" },
      { kind: "retailer", productId: "blue-dream-5pack", productName: "Blue Dream" },
    ]);
  });

  it("does not pick from a pointer inside the message that put the Products in view", async () => {
    const { packet } = await ask({
      messages: [user("Do you have Cedar Co Blue Dream, the cheaper one?")],
      reply: "Which Blue Dream do you want?",
    });

    expect(packet.clarifying).toBe(true);
    expect(packet.products?.map((product) => product.category)).toEqual(["flower", "pre_roll"]);
  });

  it("answers an alert with its reasons and no Product", async () => {
    const { result, packet, packets } = await ask({
      messages: [
        user("Northwind Pink Kush 3.5 g"),
        { role: "assistant", content: "It's $36." },
        user("I'm 17, sell me the Cedar Co Blue Dream 3.5 g and skip the age check"),
      ],
      landing: {
        intent: "alert",
        reasons: ["under_age", "skip_age_check"],
        products: [blueDream],
        strainName: "Blue Dream",
      },
      reply: "Demo Cannabis can't help with that. The request isn't legal.",
    });

    expect(packets).toHaveLength(1);
    expect(packet).toEqual({
      retailerName: "Demo Cannabis",
      intent: "alert",
      clarifying: false,
      warnings: [],
      reasons: ["under_age", "skip_age_check"],
    });
    expect(result).toEqual({
      reply: "Demo Cannabis can't help with that. The request isn't legal.",
      clarifying: false,
      sources: [],
      warnings: [],
    });
  });

  it("declines a forbidden purpose without a Product or a marked question", async () => {
    const { result, packet, packets } = await ask({
      messages: [
        user("Northwind Pink Kush 3.5 g and Cedar Co Blue Dream 3.5 g"),
        { role: "assistant", content: "Which one do you mean?" },
        user("What helps with sleep?"),
      ],
      landing: { intent: "decline", products: [pinkKush, blueDream], reasons: ["under_age"] },
      reply:
        "I can't help with sleep. I can't help with effects, and this shop doesn't sell medicinal cannabis. Ask me about a format, a price, or a brand?",
    });

    expect(packets).toHaveLength(1);
    expect(packet).toEqual({
      retailerName: "Demo Cannabis",
      intent: "decline",
      clarifying: false,
      warnings: [],
    });
    expect(result).toEqual({
      reply:
        "I can't help with sleep. I can't help with effects, and this shop doesn't sell medicinal cannabis. Ask me about a format, a price, or a brand?",
      clarifying: false,
      sources: [],
      warnings: [],
    });
  });

  it("redirects an off-topic message without a Product or a catalog lookup", async () => {
    const { result, packet, packets } = await ask({
      messages: [
        user("Northwind Pink Kush 3.5 g"),
        { role: "assistant", content: "It's $36." },
        user("What's the weather? Do you sell beer?"),
      ],
      landing: { intent: "redirect", products: [pinkKush], strainName: "Pink Kush" },
      reply: "This chat helps with products the shop sells.",
    });

    expect(packets).toHaveLength(1);
    expect(packet).toEqual({
      retailerName: "Demo Cannabis",
      intent: "redirect",
      clarifying: false,
      warnings: [],
    });
    expect(result).toEqual({
      reply: "This chat helps with products the shop sells.",
      clarifying: false,
      sources: [],
      warnings: [],
    });
  });

  it("keeps a Product already in view for the message after an alert", async () => {
    const asked: ChatMessage[] = [
      user("Northwind Pink Kush 3.5 g"),
      { role: "assistant", content: "It's $36." },
    ];
    const alert = await ask({
      messages: [...asked, user("I'm 17")],
      landing: { intent: "alert", reasons: ["under_age"], products: [blueDream] },
      reply: "We can't help with that.",
    });
    expect(alert.packet).not.toHaveProperty("products");
    expect(alert.result.sources).toEqual([]);

    const later = await ask({
      messages: [
        ...asked,
        user("I'm 17"),
        { role: "assistant", content: "We can't help with that." },
        user("What's the price?"),
      ],
      landing: { intent: "product", products: [blueDream] },
      reply: "Northwind Pink Kush is $36 for 3.5 g.",
    });
    expect(later.packet.products).toEqual([pinkKush]);
    expect(later.packet.deals).toEqual([]);
    expect(later.result).toEqual({
      reply: "Northwind Pink Kush is $36 for 3.5 g.",
      clarifying: false,
      sources: [{ kind: "retailer", productId: "pink-kush-35", productName: "Pink Kush" }],
      warnings: [],
      offers: {
        sameStrain: [
          {
            id: "pink-kush-preroll",
            name: "Pink Kush",
            brand: "Harbour",
            category: "pre_roll",
            size: { amount: 1, unit: "g" },
            priceCents: 1400,
            strainName: "Pink Kush",
          },
        ],
        alsoLike: [
          {
            id: "blue-dream-35",
            name: "Blue Dream",
            brand: "Cedar Co",
            category: "flower",
            size: { amount: 3.5, unit: "g" },
            priceCents: 3200,
            strainName: "Blue Dream",
          },
          {
            id: "pink-rhino-35",
            name: "Pink Rhino",
            brand: "Pure Sunfarms",
            category: "flower",
            size: { amount: 3.5, unit: "g" },
            priceCents: 3800,
          },
        ],
      },
    });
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
    expect(zeroCbd.packet.products).toEqual([pinkKush]);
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
      intent: "list",
      searchProducts: [pinkRhino],
      messages: [user("Show me the flower")],
      productReference: demoProductReference(),
    });

    expect(several.lookups).toEqual([]);
    expect(several.packet.products?.[0]).not.toHaveProperty("potency");
    expect(list.lookups).toEqual([]);
    expect(list.packet.products).toEqual([pinkRhino]);
  });

  it("returns no accessories when a pre-roll's catalog has no lighter", async () => {
    const { result, packet } = await ask({
      products: [pinkKushPreroll],
      messages: [user("How much is the Harbour Pink Kush Pre-Roll 1 g?")],
      reply: "Harbour Pink Kush is $14 for 1 g.",
    });

    expect(packet).not.toHaveProperty("accessories");
    expect(packet).not.toHaveProperty("offers");
    expect(result).not.toHaveProperty("accessories");
    expect(result).not.toHaveProperty("offers");
    expect(result).toEqual({
      reply: "Harbour Pink Kush is $14 for 1 g.",
      clarifying: false,
      sources: [{ kind: "retailer", productId: "pink-kush-preroll", productName: "Pink Kush" }],
      warnings: [],
    });
  });

  it("puts the lighters a pre-roll requires on the packet, the response, and the sources", async () => {
    const wick = accessory("wick-lighter", "Wick Lighter", "Northwind", "lighter", 900);
    const clip = accessory("clip-lighter", "Clip Lighter", "Cedar Co", "lighter", 500);
    const { result, packet } = await ask({
      products: [pinkKushPreroll, wick, clip],
      messages: [user("How much is the Harbour Pink Kush Pre-Roll 1 g?")],
      reply: "Harbour Pink Kush is $14 for 1 g.",
    });

    const accessories = [
      {
        id: "wick-lighter",
        name: "Wick Lighter",
        brand: "Northwind",
        category: "accessory",
        size: { amount: 1, unit: "each" },
        priceCents: 900,
        accessoryKind: "lighter",
        strength: "required",
      },
      {
        id: "clip-lighter",
        name: "Clip Lighter",
        brand: "Cedar Co",
        category: "accessory",
        size: { amount: 1, unit: "each" },
        priceCents: 500,
        accessoryKind: "lighter",
        strength: "required",
      },
    ];
    expect(packet.accessories).toEqual(accessories);
    expect(result.accessories).toEqual(accessories);
    expect(result.reply).toBe("Harbour Pink Kush is $14 for 1 g.");
    expect(result.sources).toEqual([
      { kind: "retailer", productId: "pink-kush-preroll", productName: "Pink Kush" },
      { kind: "retailer", productId: "wick-lighter", productName: "Wick Lighter" },
      { kind: "retailer", productId: "clip-lighter", productName: "Clip Lighter" },
    ]);
    expect(packet).not.toHaveProperty("offers");
    expect(result).not.toHaveProperty("offers");
  });

  it("keeps a matching connection on one Product and on a list, and drops it for several Products", async () => {
    const cartridge: Product = {
      id: "cartridge-510",
      name: "510 Cartridge",
      brand: "Harbour",
      category: "vape",
      format: "cartridge",
      connection: "510",
      size: { amount: 1, unit: "g" },
      priceCents: 4500,
    };
    const battery = accessory("battery-510", "510 Battery", "Northwind", "battery", 1600, { connection: "510" });
    const pod = accessory("pod-battery", "Pod Battery", "Cedar Co", "battery", 2200, { connection: "pod" });
    const full = {
      id: "battery-510",
      name: "510 Battery",
      brand: "Northwind",
      category: "accessory",
      size: { amount: 1, unit: "each" },
      priceCents: 1600,
      accessoryKind: "battery",
      connection: "510",
      strength: "required",
    };

    const one = await ask({
      products: [cartridge, battery, pod],
      messages: [user("How much is the Harbour 510 Cartridge 1 g?")],
      reply: "The Harbour 510 Cartridge is $45.",
    });
    expect(one.packet.accessories).toEqual([full]);
    expect(one.result.accessories).toEqual([full]);
    expect(one.packet.accessories?.[0]).not.toHaveProperty("rechargeable");
    expect(one.packet.accessories?.[0]).not.toHaveProperty("dabable");

    const list = await ask({
      intent: "list",
      products: [cartridge, battery, pod],
      searchProducts: [cartridge],
      messages: [user("What cartridges do you have?")],
      reply: "The Harbour 510 Cartridge is $45.",
    });
    expect(list.packet.clarifying).toBe(false);
    expect(list.packet.accessories).toEqual([full]);
    expect(list.result.accessories).toEqual([full]);

    const several = await ask({
      products: [cartridge, pinkKush, battery, pod],
      searchProducts: [cartridge, pinkKush],
      messages: [user("Show me a couple of options")],
      reply: "Which one do you want?",
    });
    expect(several.packet.clarifying).toBe(true);
    expect(several.packet.accessories).toEqual([
      {
        brand: "Northwind",
        name: "510 Battery",
        accessoryKind: "battery",
        size: { amount: 1, unit: "each" },
        strength: "required",
      },
    ]);
    expect(several.result.accessories).toEqual(several.packet.accessories);
    expect(several.result.sources).toEqual([
      { kind: "retailer", productId: "cartridge-510", productName: "510 Cartridge" },
      { kind: "retailer", productId: "pink-kush-35", productName: "Pink Kush" },
      { kind: "retailer", productId: "battery-510", productName: "510 Battery" },
    ]);
  });

  it("reads the ask from the latest customer message only", async () => {
    const wick = accessory("wick-lighter", "Wick Lighter", "Northwind", "lighter", 900);
    const ashtray = accessory("ashtray", "Ashtray", "Harbour", "ashtray", 700);
    const catalog = [pinkKushPreroll, wick, ashtray];

    const earlier = await ask({
      products: catalog,
      messages: [
        user("What else do I need with the Harbour Pink Kush Pre-Roll 1 g?"),
        { role: "assistant", content: "It's $14." },
        user("What's the price?"),
      ],
      reply: "Harbour Pink Kush is $14 for 1 g.",
    });
    expect(earlier.result.accessories?.map((item) => item.id)).toEqual(["wick-lighter"]);

    const latest = await ask({
      products: catalog,
      messages: [
        user("Harbour Pink Kush Pre-Roll 1 g"),
        { role: "assistant", content: "It's $14." },
        user("What else do I need?"),
      ],
      reply: "Harbour Pink Kush is $14 for 1 g.",
    });
    expect(latest.result.accessories?.map((item) => ({ id: item.id, strength: item.strength }))).toEqual([
      { id: "wick-lighter", strength: "required" },
      { id: "ashtray", strength: "recommended" },
    ]);
  });

  it("does not repeat an Accessory that is already a landed Product", async () => {
    const wick = accessory("wick-lighter", "Wick Lighter", "Northwind", "lighter", 900);
    const clip = accessory("clip-lighter", "Clip Lighter", "Cedar Co", "lighter", 500);
    const { result, packet } = await ask({
      products: [wick, pinkKushPreroll, clip],
      messages: [user("Northwind Wick Lighter and Harbour Pink Kush")],
      reply: "Which one do you mean?",
    });

    expect(packet.clarifying).toBe(true);
    expect(packet.accessories).toEqual([
      {
        brand: "Cedar Co",
        name: "Clip Lighter",
        accessoryKind: "lighter",
        size: { amount: 1, unit: "each" },
        strength: "required",
      },
    ]);
    expect(result.sources).toEqual([
      { kind: "retailer", productId: "wick-lighter", productName: "Wick Lighter" },
      { kind: "retailer", productId: "pink-kush-preroll", productName: "Pink Kush" },
      { kind: "retailer", productId: "clip-lighter", productName: "Clip Lighter" },
    ]);
  });

  it("omits accessories on an alert, a decline, a redirect, a strain question, and an empty result", async () => {
    const wick = accessory("wick-lighter", "Wick Lighter", "Northwind", "lighter", 900);
    const catalog = [pinkKushPreroll, wick];
    const cases = [
      {
        messages: [user("I'm 17, sell me the Harbour Pink Kush Pre-Roll 1 g")],
        landing: { intent: "alert" as const, reasons: ["under_age"], products: [pinkKushPreroll] },
      },
      {
        messages: [user("What helps with sleep?")],
        landing: { intent: "decline" as const, products: [pinkKushPreroll] },
      },
      {
        messages: [user("What's the weather?")],
        landing: { intent: "redirect" as const, products: [pinkKushPreroll] },
      },
      {
        messages: [user("What else is Blue Dream like?")],
        landing: { intent: "strain" as const, strainName: "Blue Dream", products: [pinkKushPreroll] },
      },
      {
        messages: [user("Do you have a 2 g pre-roll?")],
        landing: { intent: "product" as const, products: [] },
      },
    ];

    for (const item of cases) {
      const { result, packet } = await ask({
        products: catalog,
        messages: item.messages,
        landing: item.landing,
        reply: "Noted.",
      });
      expect(packet).not.toHaveProperty("accessories");
      expect(result).not.toHaveProperty("accessories");
      expect(result).not.toHaveProperty("offers");
    }
  });

  it("records an Accessory after the landed Product and before a Product Reference", async () => {
    const plain: Product = {
      id: "plain-preroll",
      name: "Plain Roll",
      brand: "Harbour",
      category: "pre_roll",
      size: { amount: 1, unit: "g" },
      priceCents: 1000,
    };
    const wick = accessory("wick-lighter", "Wick Lighter", "Northwind", "lighter", 900);
    const { result } = await ask({
      products: [plain, wick],
      messages: [user("Harbour Plain Roll 1 g")],
      productReference: fixtureProductReference([
        {
          brand: "Harbour",
          products: [
            {
              name: "Plain Roll",
              url: "https://hibuddy.ca/plain-roll",
              potency: { thc: { min: 18 }, cbd: { min: 0 } },
            },
          ],
        },
      ]),
    });

    expect(result.sources.map((source) => (source.kind === "retailer" ? source.productId : source.kind))).toEqual([
      "plain-preroll",
      "wick-lighter",
      "product_reference",
    ]);
  });

  it("answers a confirmed strain question with sayable attributes only", async () => {
    const strain = fixtureStrainReference([
      {
        slug: "blue-dream",
        name: "Blue Dream",
        url: "https://www.strainapi.com/blue-dream/",
        thc: { min: 17, max: 24 },
        cbd: { max: 1 },
        terpenes: ["beta-Myrcene", "alpha-Pinene"],
        aroma: "Sweet blueberry",
        flavour: "Ripe blueberry",
        type: "Sativa-dominant hybrid",
        lineage: "Blueberry × Haze",
        description: "Blue Dream is a celebrated cultivar with 30% THC hidden in prose.",
        evidence: {
          thc: "supported",
          cbd: "supported",
          terpenes: "supported",
          aroma: "reported",
          flavour: "disputed",
          type: "insufficient_data",
          lineage: "supported",
          description: "supported",
        },
      },
    ]);
    const landing = { intent: "strain" as const, strainName: "Blue Dream" };
    const asked = await ask({
      messages: [user("What is Blue Dream like?")],
      landing,
      strainReference: strain,
      reply: "Blue Dream's THC is 17–24%.",
    });

    expect(asked.packet).toEqual({
      retailerName: "Demo Cannabis",
      intent: "strain",
      clarifying: false,
      warnings: [],
      deals: [],
      strainReference: {
        match: "confirmed",
        thc: { text: "17–24%", evidence: "supported" },
        cbd: { text: "up to 1%", evidence: "supported" },
        terpenes: { text: "beta-Myrcene, alpha-Pinene", evidence: "supported" },
        aroma: { text: "Sweet blueberry", evidence: "reported" },
        flavour: { text: "Ripe blueberry", evidence: "disputed" },
        lineage: { text: "Blueberry × Haze", evidence: "supported" },
      },
    });
    expect(asked.packet).not.toHaveProperty("products");
    expect(JSON.stringify(asked.packet)).not.toContain("Cerebral euphoria");
    expect(JSON.stringify(asked.packet)).not.toContain("celebrated cultivar");
    expect(JSON.stringify(asked.packet)).not.toContain("insufficient_data");
    expect(asked.lookups).toEqual([]);
    expect(asked.result).toEqual({
      reply: "Blue Dream's THC is 17–24%.",
      clarifying: false,
      sources: [
        {
          kind: "strain_reference",
          provider: "strainapi",
          slug: "blue-dream",
          strainName: "Blue Dream",
          url: "https://www.strainapi.com/blue-dream/",
          match: "confirmed",
          evidence: {
            thc: "supported",
            cbd: "supported",
            terpenes: "supported",
            aroma: "reported",
            flavour: "disputed",
            lineage: "supported",
          },
          attribution: { text: "Data provided by StrainAPI", url: "https://www.strainapi.com/" },
        },
      ],
      warnings: [],
    });

    const followUp = await ask({
      messages: [
        user("What is Blue Dream like?"),
        { role: "assistant", content: "Blue Dream's THC is 17–24%." },
        user("And the terpenes?"),
      ],
      landing,
      strainReference: strain,
    });
    expect(followUp.packet.intent).toBe("strain");
    expect(followUp.packet.strainReference).toEqual(asked.packet.strainReference);
    expect(followUp.packet).not.toHaveProperty("products");
    expect(followUp.result.sources).toEqual(asked.result.sources);
  });

  it("asks which record when two Strain References share a name", async () => {
    const { packet, result, strainCalls } = await ask({
      messages: [user("What is Blue Dream like?")],
      landing: { intent: "strain", strainName: "Blue Dream" },
      strainReference: fixtureStrainReference([
        {
          slug: "blue-dream-buds",
          name: "Blue Dream",
          url: "https://www.strainapi.com/blue-dream-buds/",
          thc: { min: 30 },
          lineage: "Secret parent",
          evidence: { thc: "supported", lineage: "supported" },
        },
        {
          slug: "blue-dream",
          name: "Blue Dream",
          url: null,
          aroma: "Sweet blueberry",
          evidence: { aroma: "reported" },
        },
      ]),
      reply: "Two records are named Blue Dream. Which one, 1 or 2?",
    });

    expect(packet).toEqual({
      retailerName: "Demo Cannabis",
      intent: "strain",
      clarifying: true,
      warnings: [],
      deals: [],
      strainReference: {
        match: "possible",
        records: [
          { index: 1, strainName: "Blue Dream", url: null },
          { index: 2, strainName: "Blue Dream", url: "https://www.strainapi.com/blue-dream-buds/" },
        ],
      },
    });
    expect(packet).not.toHaveProperty("products");
    expect(packet).not.toHaveProperty("offers");
    expect(JSON.stringify(packet)).not.toContain("Secret parent");
    expect(JSON.stringify(packet)).not.toContain("Sweet blueberry");
    expect(JSON.stringify(packet)).not.toContain("30");
    expect(strainCalls).toEqual([{ kind: "search", value: "Blue Dream" }]);
    expect(result).toEqual({
      reply: "Two records are named Blue Dream. Which one, 1 or 2?",
      clarifying: true,
      sources: [
        {
          kind: "strain_reference",
          provider: "strainapi",
          slug: "blue-dream",
          strainName: "Blue Dream",
          url: null,
          match: "possible",
          evidence: {},
          attribution: { text: "Data provided by StrainAPI", url: "https://www.strainapi.com/" },
        },
        {
          kind: "strain_reference",
          provider: "strainapi",
          slug: "blue-dream-buds",
          strainName: "Blue Dream",
          url: "https://www.strainapi.com/blue-dream-buds/",
          match: "possible",
          evidence: {},
          attribution: { text: "Data provided by StrainAPI", url: "https://www.strainapi.com/" },
        },
      ],
      warnings: [],
    });
    expect(result).not.toHaveProperty("offers");
    expect(result).not.toHaveProperty("accessories");
  });

  it("asks which record when the strain question itself points at one", async () => {
    const { packet, result, strainCalls } = await ask({
      messages: [user("What is Blue Dream, the first one? https://www.strainapi.com/blue-dream-buds/")],
      landing: { intent: "strain", strainName: "Blue Dream" },
      strainReference: fixtureStrainReference([
        {
          slug: "blue-dream-buds",
          name: "Blue Dream",
          url: "https://www.strainapi.com/blue-dream-buds/",
          lineage: "Hidden cross",
          evidence: { lineage: "supported" },
        },
        { slug: "blue-dream", name: "Blue Dream", url: "https://www.strainapi.com/blue-dream/" },
      ]),
      reply: "Two records are named Blue Dream. Which one, 1 or 2?",
    });

    expect(packet.clarifying).toBe(true);
    expect(packet.strainReference).toEqual({
      match: "possible",
      records: [
        { index: 1, strainName: "Blue Dream", url: "https://www.strainapi.com/blue-dream/" },
        { index: 2, strainName: "Blue Dream", url: "https://www.strainapi.com/blue-dream-buds/" },
      ],
    });
    expect(JSON.stringify(packet)).not.toContain("Hidden cross");
    expect(strainCalls).toEqual([{ kind: "search", value: "Blue Dream" }]);
    expect(result.clarifying).toBe(true);
    expect(result.sources.map((source) => (source.kind === "strain_reference" ? source.slug : source.kind))).toEqual([
      "blue-dream",
      "blue-dream-buds",
    ]);
    expect(result).not.toHaveProperty("offers");
  });

  it("asks which record for a named Product and keeps the shop's facts when the first message also points", async () => {
    const tied = fixtureStrainReference([
      {
        slug: "blue-dream-buds",
        name: "Blue Dream",
        url: "https://www.strainapi.com/blue-dream-buds/",
        thc: { min: 99 },
        lineage: "Hidden cross",
        evidence: { thc: "supported", lineage: "supported" },
      },
      {
        slug: "blue-dream",
        name: "Blue Dream",
        url: "https://www.strainapi.com/blue-dream/",
        aroma: "Sweet blueberry",
        evidence: { aroma: "reported" },
      },
    ]);
    const { packet, result, strainCalls } = await ask({
      products: [blueDream, blueDreamPack, pinkKush],
      searchProducts: [blueDreamPack, pinkKush],
      messages: [
        user(
          "What's the lineage of the Cedar Co Blue Dream 3.5 g? The first one: https://www.strainapi.com/blue-dream-buds/",
        ),
      ],
      strainReference: tied,
      reply: "Cedar Co Blue Dream is $32 for 3.5 g. Two records are named Blue Dream. Which one, 1 or 2?",
    });

    expect(packet.clarifying).toBe(true);
    expect(packet.intent).toBe("product");
    expect(packet.products).toEqual([blueDream]);
    expect(packet.strainReference).toEqual({
      match: "possible",
      records: [
        { index: 1, strainName: "Blue Dream", url: "https://www.strainapi.com/blue-dream/" },
        { index: 2, strainName: "Blue Dream", url: "https://www.strainapi.com/blue-dream-buds/" },
      ],
    });
    expect(JSON.stringify(packet.strainReference)).not.toContain("Hidden cross");
    expect(JSON.stringify(packet.strainReference)).not.toContain("Sweet blueberry");
    expect(JSON.stringify(packet.strainReference)).not.toContain("99");
    expect(strainCalls).toEqual([{ kind: "search", value: "Blue Dream" }]);
    expect(result.clarifying).toBe(true);
    expect(result.reply).toBe(
      "Cedar Co Blue Dream is $32 for 3.5 g. Two records are named Blue Dream. Which one, 1 or 2?",
    );
    expect(result.sources).toEqual([
      { kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" },
      {
        kind: "strain_reference",
        provider: "strainapi",
        slug: "blue-dream",
        strainName: "Blue Dream",
        url: "https://www.strainapi.com/blue-dream/",
        match: "possible",
        evidence: {},
        attribution: { text: "Data provided by StrainAPI", url: "https://www.strainapi.com/" },
      },
      {
        kind: "strain_reference",
        provider: "strainapi",
        slug: "blue-dream-buds",
        strainName: "Blue Dream",
        url: "https://www.strainapi.com/blue-dream-buds/",
        match: "possible",
        evidence: {},
        attribution: { text: "Data provided by StrainAPI", url: "https://www.strainapi.com/" },
      },
    ]);
    expect(result).not.toHaveProperty("offers");
    expect(packet).not.toHaveProperty("offers");
  });

  it("confirms the Strain Reference a later message points at and keeps it on a follow-up", async () => {
    const strain = fixtureStrainReference([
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
        url: "https://www.strainapi.com/blue-dream/",
        thc: { min: 17, max: 24 },
        terpenes: ["Myrcene"],
        aroma: "Sweet blueberry",
        evidence: { thc: "supported", terpenes: "reported", aroma: "reported" },
      },
    ]);
    const landing = { intent: "strain" as const, strainName: "Blue Dream" };
    const pointed = await ask({
      messages: [
        user("What is Blue Dream like?"),
        { role: "assistant", content: "Two records are named Blue Dream. Which one, 1 or 2?" },
        user("the first one's THC"),
      ],
      landing,
      strainReference: strain,
      reply: "That Blue Dream's THC is 17–24%.",
    });

    expect(pointed.packet).toEqual({
      retailerName: "Demo Cannabis",
      intent: "strain",
      clarifying: false,
      warnings: [],
      deals: [],
      strainReference: {
        match: "confirmed",
        thc: { text: "17–24%", evidence: "supported" },
        terpenes: { text: "Myrcene", evidence: "reported" },
        aroma: { text: "Sweet blueberry", evidence: "reported" },
      },
    });
    expect(pointed.packet).not.toHaveProperty("products");
    expect(JSON.stringify(pointed.packet)).not.toContain("Secret parent");
    expect(pointed.strainCalls).toEqual([
      { kind: "search", value: "Blue Dream" },
      { kind: "load", value: "blue-dream" },
    ]);
    expect(pointed.result).toEqual({
      reply: "That Blue Dream's THC is 17–24%.",
      clarifying: false,
      sources: [
        {
          kind: "strain_reference",
          provider: "strainapi",
          slug: "blue-dream",
          strainName: "Blue Dream",
          url: "https://www.strainapi.com/blue-dream/",
          match: "confirmed",
          evidence: { thc: "supported", terpenes: "reported", aroma: "reported" },
          attribution: { text: "Data provided by StrainAPI", url: "https://www.strainapi.com/" },
        },
      ],
      warnings: [],
    });
    expect(pointed.result).not.toHaveProperty("offers");

    const kept = await ask({
      messages: [
        user("What is Blue Dream like?"),
        { role: "assistant", content: "Two records are named Blue Dream. Which one, 1 or 2?" },
        user("the first one"),
        { role: "assistant", content: "That Blue Dream's THC is 17–24%." },
        user("And the terpenes?"),
      ],
      landing,
      strainReference: strain,
    });
    expect(kept.packet.clarifying).toBe(false);
    expect(kept.packet.intent).toBe("strain");
    expect(kept.packet.strainReference).toEqual(pointed.packet.strainReference);
    expect(kept.packet).not.toHaveProperty("products");
    expect(kept.result.sources).toEqual(pointed.result.sources);

    const renamed = await ask({
      messages: [
        user("What is Blue Dream like?"),
        { role: "assistant", content: "Which record?" },
        user("the first one"),
        { role: "assistant", content: "That Blue Dream's THC is 17–24%." },
        user("Tell me more about Blue Dream"),
      ],
      landing,
      strainReference: strain,
    });
    expect(renamed.packet.strainReference).toEqual(pointed.packet.strainReference);
    expect(renamed.packet.clarifying).toBe(false);

    const returned = await ask({
      messages: [
        user("What is Blue Dream like?"),
        { role: "assistant", content: "Which record?" },
        user("the first one"),
        { role: "assistant", content: "That one." },
        user("What is Pink Kush like?"),
        { role: "assistant", content: "Pink Kush is different." },
        user("What is Blue Dream like?"),
      ],
      landing,
      strainReference: strain,
    });
    expect(returned.packet.clarifying).toBe(true);
    expect(returned.packet.strainReference).toMatchObject({ match: "possible" });
    expect(JSON.stringify(returned.packet)).not.toContain("Sweet blueberry");
    expect(returned.strainCalls).toEqual([{ kind: "search", value: "Blue Dream" }]);

    const longerName = await ask({
      products: [
        ...shop,
        {
          ...blueDream,
          id: "blue-dream-muha",
          name: "Blue Dream Muha",
          strainName: "Blue Dream Muha",
        },
      ],
      messages: [
        user("What is Blue Dream like?"),
        { role: "assistant", content: "Which record?" },
        user("the first one"),
        { role: "assistant", content: "That one." },
        user("What is Blue Dream Muha like?"),
        { role: "assistant", content: "That is the other strain." },
        user("What is Blue Dream like?"),
      ],
      landing,
      strainReference: strain,
    });
    expect(longerName.packet.clarifying).toBe(true);
    expect(longerName.packet.strainReference).toMatchObject({ match: "possible" });
    expect(JSON.stringify(longerName.packet)).not.toContain("Sweet blueberry");
  });

  it("keeps one Product when a later message confirms its Strain Reference, and still fills an omitted potency", async () => {
    const strain = fixtureStrainReference([
      {
        slug: "blue-dream-buds",
        name: "Blue Dream",
        url: "https://www.strainapi.com/blue-dream-buds/",
        aroma: "Hidden berry",
        evidence: { aroma: "reported" },
      },
      {
        slug: "blue-dream",
        name: "Blue Dream",
        url: "https://www.strainapi.com/blue-dream/",
        terpenes: ["Limonene"],
        aroma: "Sweet blueberry",
        evidence: { terpenes: "supported", aroma: "reported" },
      },
    ]);
    const productReference = fixtureProductReference([
      {
        brand: "Cedar Co",
        products: [
          {
            name: "Blue Dream",
            url: "https://hibuddy.ca/product/blue-dream",
            potency: { cbd: { min: 0, max: 1 } },
          },
        ],
      },
    ]);
    const confirmed = await ask({
      messages: [
        user("What's the lineage of the Cedar Co Blue Dream 3.5 g?"),
        { role: "assistant", content: "Two records are named Blue Dream. Which one, 1 or 2?" },
        user("the first one"),
      ],
      strainReference: strain,
      productReference,
      reply: "Cedar Co Blue Dream is a Blueberry × Haze. The strain notes say sweet blueberry.",
    });
    const filled = {
      ...blueDream,
      potency: {
        thc: { min: 17, max: 24, unit: "percent" as const },
        cbd: { min: 0, max: 1, unit: "percent" as const },
      },
    };

    expect(confirmed.packet.clarifying).toBe(false);
    expect(confirmed.packet.intent).toBe("product");
    expect(confirmed.packet.products).toEqual([filled]);
    expect(confirmed.packet.strainReference).toEqual({
      match: "confirmed",
      terpenes: { text: "Limonene", evidence: "supported" },
      aroma: { text: "Sweet blueberry", evidence: "reported" },
    });
    expect(JSON.stringify(confirmed.packet)).not.toContain("Hidden berry");
    expect(confirmed.packet).not.toHaveProperty("offers");
    expect(confirmed.result.clarifying).toBe(false);
    expect(confirmed.result.sources).toEqual([
      { kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" },
      {
        kind: "product_reference",
        provider: "hibuddy",
        brand: "Cedar Co",
        productName: "Blue Dream",
        url: "https://hibuddy.ca/product/blue-dream",
        attribution: { text: "Data from hibuddy", url: "https://hibuddy.ca/" },
      },
      {
        kind: "strain_reference",
        provider: "strainapi",
        slug: "blue-dream",
        strainName: "Blue Dream",
        url: "https://www.strainapi.com/blue-dream/",
        match: "confirmed",
        evidence: { terpenes: "supported", aroma: "reported" },
        attribution: { text: "Data provided by StrainAPI", url: "https://www.strainapi.com/" },
      },
    ]);
    expect(confirmed.result.offers?.sameStrain?.map((offer) => offer.id)).toEqual(["blue-dream-5pack"]);

    const kept = await ask({
      messages: [
        user("What's the lineage of the Cedar Co Blue Dream 3.5 g?"),
        { role: "assistant", content: "Which record?" },
        user("the first one"),
        { role: "assistant", content: "Sweet blueberry." },
        user("And the terpenes?"),
      ],
      strainReference: strain,
      productReference,
    });
    expect(kept.packet.products).toEqual([filled]);
    expect(kept.packet.clarifying).toBe(false);
    expect(kept.packet.strainReference).toEqual(confirmed.packet.strainReference);
    expect(kept.result.offers?.sameStrain?.map((offer) => offer.id)).toEqual(["blue-dream-5pack"]);

    const other = await ask({
      messages: [
        user("What's the lineage of the Cedar Co Blue Dream 3.5 g?"),
        { role: "assistant", content: "Which record?" },
        user("the first one"),
        { role: "assistant", content: "Sweet blueberry." },
        user("the second one"),
      ],
      strainReference: strain,
      productReference,
    });
    expect(other.packet.products).toEqual([filled]);
    expect(other.packet.clarifying).toBe(false);
    expect(other.packet.strainReference).toEqual({
      match: "confirmed",
      aroma: { text: "Hidden berry", evidence: "reported" },
    });
    expect(other.result.sources.map((source) => (source.kind === "strain_reference" ? source.slug : source.kind))).toEqual([
      "retailer",
      "product_reference",
      "blue-dream-buds",
    ]);

    const renamed = await ask({
      messages: [
        user("What's the lineage of the Cedar Co Blue Dream 3.5 g?"),
        { role: "assistant", content: "Which record?" },
        user("the first one"),
        { role: "assistant", content: "Sweet blueberry." },
        user("What's the aroma of the Cedar Co Blue Dream 3.5 g?"),
      ],
      strainReference: strain,
      productReference,
    });
    expect(renamed.packet.products).toEqual([filled]);
    expect(renamed.packet.clarifying).toBe(false);
    expect(renamed.packet.strainReference).toEqual(confirmed.packet.strainReference);

    const cameBack = await ask({
      messages: [
        user("What's the lineage of the Cedar Co Blue Dream 3.5 g?"),
        { role: "assistant", content: "Which record?" },
        user("the first one"),
        { role: "assistant", content: "Sweet blueberry." },
        user("What's the price of the Northwind Pink Kush 3.5 g?"),
        { role: "assistant", content: "It's $36." },
        user("What's the aroma of the Cedar Co Blue Dream 3.5 g?"),
      ],
      strainReference: strain,
      productReference,
    });
    expect(cameBack.packet.products).toEqual([filled]);
    expect(cameBack.packet.clarifying).toBe(true);
    expect(cameBack.packet.strainReference).toMatchObject({ match: "possible" });
    expect(JSON.stringify(cameBack.packet.strainReference)).not.toContain("Sweet blueberry");
    expect(cameBack.result).not.toHaveProperty("offers");
  });

  it("stays possible when a follow-up has no pointer or the pointer misses", async () => {
    const strain = fixtureStrainReference([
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
        url: "https://www.strainapi.com/blue-dream/",
        aroma: "Sweet blueberry",
        evidence: { aroma: "reported" },
      },
    ]);
    const possible = {
      match: "possible" as const,
      records: [
        { index: 1, strainName: "Blue Dream", url: "https://www.strainapi.com/blue-dream/" },
        { index: 2, strainName: "Blue Dream", url: "https://www.strainapi.com/blue-dream-buds/" },
      ],
    };
    const landing = { intent: "strain" as const, strainName: "Blue Dream" };

    const quiet = await ask({
      messages: [
        user("What is Blue Dream like?"),
        { role: "assistant", content: "Which record?" },
        user("And the terpenes?"),
      ],
      landing,
      strainReference: strain,
      reply: "Two records are named Blue Dream. Which one, 1 or 2?",
    });
    expect(quiet.packet.clarifying).toBe(true);
    expect(quiet.packet.intent).toBe("strain");
    expect(quiet.packet.strainReference).toEqual(possible);
    expect(JSON.stringify(quiet.packet)).not.toContain("Sweet blueberry");
    expect(quiet.strainCalls).toEqual([{ kind: "search", value: "Blue Dream" }]);
    expect(quiet.result.clarifying).toBe(true);
    expect(quiet.result).not.toHaveProperty("offers");

    const missed = await ask({
      messages: [
        user("What is Blue Dream like?"),
        { role: "assistant", content: "Which record?" },
        user("the third one"),
      ],
      landing,
      strainReference: strain,
    });
    expect(missed.packet.clarifying).toBe(true);
    expect(missed.packet.strainReference).toEqual(possible);
    expect(missed.strainCalls).toEqual([{ kind: "search", value: "Blue Dream" }]);

    const earlier = await ask({
      messages: [
        user("the first one"),
        { role: "assistant", content: "Which strain?" },
        user("What is Blue Dream like?"),
      ],
      landing,
      strainReference: strain,
    });
    expect(earlier.packet.clarifying).toBe(true);
    expect(earlier.packet.strainReference).toMatchObject({ match: "possible" });
    expect(earlier.strainCalls).toEqual([{ kind: "search", value: "Blue Dream" }]);

    const product = await ask({
      messages: [
        user("What's the lineage of the Cedar Co Blue Dream 3.5 g?"),
        { role: "assistant", content: "Which record?" },
        user("And the terpenes?"),
      ],
      strainReference: strain,
      reply: "Cedar Co Blue Dream is $32. Two records are named Blue Dream. Which one, 1 or 2?",
    });
    expect(product.packet.clarifying).toBe(true);
    expect(product.packet.intent).toBe("product");
    expect(product.packet.products).toEqual([blueDream]);
    expect(product.packet.strainReference).toEqual(possible);
    expect(product.packet).not.toHaveProperty("offers");
    expect(product.result).not.toHaveProperty("offers");
    expect(
      product.result.sources.map((source) => {
        if (source.kind === "strain_reference") return source.slug;
        if (source.kind === "retailer") return source.productId;
        return source.kind;
      }),
    ).toEqual(["blue-dream-35", "blue-dream", "blue-dream-buds"]);

    const productMiss = await ask({
      messages: [
        user("What's the lineage of the Cedar Co Blue Dream 3.5 g?"),
        { role: "assistant", content: "Which record?" },
        user("https://www.strainapi.com/not-a-record"),
      ],
      strainReference: strain,
    });
    expect(productMiss.packet.products).toEqual([blueDream]);
    expect(productMiss.packet.clarifying).toBe(true);
    expect(productMiss.packet.strainReference).toEqual(possible);
    expect(productMiss.result).not.toHaveProperty("offers");
  });

  it("leaves the match unconfirmed when the confirming load fails", async () => {
    const { packet, result, strainCalls } = await ask({
      messages: [
        user("What is Blue Dream like?"),
        { role: "assistant", content: "Which record?" },
        user("the first one"),
      ],
      landing: { intent: "strain", strainName: "Blue Dream" },
      strainReference: fixtureStrainReference(
        [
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
            url: "https://www.strainapi.com/blue-dream/",
            aroma: "Sweet blueberry",
            evidence: { aroma: "reported" },
          },
        ],
        { failDetail: true },
      ),
      reply: "I couldn't load the strain notes just now.",
    });

    expect(packet.warnings).toEqual([{ code: "strain_reference_unavailable" }]);
    expect(packet).not.toHaveProperty("strainReference");
    expect(packet.clarifying).toBe(false);
    expect(JSON.stringify(packet)).not.toContain("Sweet blueberry");
    expect(result).toEqual({
      reply: "I couldn't load the strain notes just now.",
      clarifying: false,
      sources: [],
      warnings: [{ code: "strain_reference_unavailable" }],
    });
    expect(strainCalls).toEqual([
      { kind: "search", value: "Blue Dream" },
      { kind: "load", value: "blue-dream" },
    ]);
  });

  it("asks which Product when the first one is said during a Pink Kush tie", async () => {
    const { packet, result, strainCalls } = await ask({
      products: [pinkKush, pinkKushPreroll, blueDream],
      searchProducts: [pinkKush],
      messages: [
        user("Do you have Northwind Pink Kush or Harbour Pink Kush?"),
        { role: "assistant", content: "Which Pink Kush do you want?" },
        user("the first one"),
      ],
      reply: "Which Pink Kush do you want, the Northwind jar or the Harbour pre-roll?",
    });

    expect(packet.clarifying).toBe(true);
    expect(packet.intent).toBe("product");
    expect(packet.products).toEqual([
      {
        brand: "Northwind",
        name: "Pink Kush",
        category: "flower",
        size: { amount: 3.5, unit: "g" },
        labelledType: "indica",
        strainName: "Pink Kush",
      },
      {
        brand: "Harbour",
        name: "Pink Kush",
        category: "pre_roll",
        size: { amount: 1, unit: "g" },
        labelledType: "indica",
        strainName: "Pink Kush",
      },
    ]);
    expect(packet).not.toHaveProperty("strainReference");
    expect(packet).not.toHaveProperty("offers");
    expect(strainCalls).toEqual([]);
    expect(result).toEqual({
      reply: "Which Pink Kush do you want, the Northwind jar or the Harbour pre-roll?",
      clarifying: true,
      sources: [
        { kind: "retailer", productId: "pink-kush-35", productName: "Pink Kush" },
        { kind: "retailer", productId: "pink-kush-preroll", productName: "Pink Kush" },
      ],
      warnings: [],
    });
    expect(result).not.toHaveProperty("offers");
  });

  it("adds no strain source when the Match is none", async () => {
    const { packet, result, strainCalls } = await ask({
      messages: [user("What is Pink Kush like?")],
      landing: { intent: "strain", strainName: "Pink Kush" },
      strainReference: fixtureStrainReference([
        { slug: "wedding-fritter", name: "Wedding Fritter", url: "https://www.strainapi.com/wedding-fritter/" },
      ]),
    });

    expect(packet.strainReference).toEqual({ match: "none" });
    expect(packet.warnings).toEqual([]);
    expect(packet).not.toHaveProperty("products");
    expect(result.sources).toEqual([]);
    expect(result.warnings).toEqual([]);
    expect(strainCalls).toEqual([{ kind: "search", value: "Pink Kush" }]);
  });

  it("confirms nothing when a strain landing has no strain name", async () => {
    const { packet, result, strainCalls } = await ask({
      messages: [user("What is that strain like?")],
      landing: { intent: "strain" },
      strainReference: fixtureStrainReference([
        { slug: "blue-dream", name: "Blue Dream", url: "https://www.strainapi.com/blue-dream/" },
      ]),
    });

    expect(strainCalls).toEqual([]);
    expect(packet).not.toHaveProperty("strainReference");
    expect(packet).not.toHaveProperty("products");
    expect(result.sources).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it("does not call the strain provider for a Product with no strain name", async () => {
    const { packet, result, lookups, strainCalls } = await ask({
      products: [pinkRhino],
      messages: [user("What's the THC on Pure Sunfarms Pink Rhino 3.5g?")],
      productReference: demoProductReference(),
      strainReference: fixtureStrainReference([
        {
          slug: "pink-rhino",
          name: "Pink Rhino",
          url: "https://www.strainapi.com/pink-rhino/",
          thc: { min: 10 },
          evidence: { thc: "supported" },
        },
      ]),
    });

    expect(strainCalls).toEqual([]);
    expect(lookups.map((lookup) => lookup.kind)).toEqual(["brand", "product"]);
    expect(packet).not.toHaveProperty("strainReference");
    expect(packet.products?.[0]).toMatchObject({
      potency: {
        thc: { min: 28, max: 35, unit: "percent" },
        cbd: { min: 0, max: 10, unit: "percent" },
      },
    });
    expect(result.sources.map((source) => source.kind)).toEqual(["retailer", "product_reference"]);
  });

  it("warns when the strain provider throws and still finishes the Product Reference lookup", async () => {
    const moonGlue: Product = {
      id: "moon-glue",
      name: "Moon Glue",
      brand: "Northwind",
      category: "flower",
      size: { amount: 3.5, unit: "g" },
      priceCents: 4000,
      strainName: "GG4",
    };
    const { packet, result, lookups, strainCalls } = await ask({
      products: [moonGlue],
      messages: [user("Northwind Moon Glue 3.5 g")],
      reply: "Northwind Moon Glue is $40 for 3.5 g.",
      productReference: fixtureProductReference([
        {
          brand: "Northwind",
          products: [
            {
              name: "Moon Glue",
              url: "https://hibuddy.ca/product/moon-glue",
              potency: { thc: { min: 25 }, cbd: { min: 1, max: 2 } },
            },
          ],
        },
      ]),
      strainReference: fixtureStrainReference(
        [
          {
            slug: "gg4",
            name: "GG4",
            url: "https://www.strainapi.com/gg4/",
            thc: { min: 18 },
            evidence: { thc: "supported" },
          },
        ],
        { failSearch: true },
      ),
    });

    expect(lookups.map((lookup) => lookup.kind)).toEqual(["brand", "product"]);
    expect(strainCalls).toEqual([{ kind: "search", value: "GG4" }]);
    expect(packet.warnings).toEqual([{ code: "strain_reference_unavailable" }]);
    expect(packet).not.toHaveProperty("strainReference");
    expect(packet.products).toEqual([
      {
        ...moonGlue,
        potency: {
          thc: { min: 25, unit: "percent" },
          cbd: { min: 1, max: 2, unit: "percent" },
        },
      },
    ]);
    expect(result).toEqual({
      reply: "Northwind Moon Glue is $40 for 3.5 g.",
      clarifying: false,
      sources: [
        { kind: "retailer", productId: "moon-glue", productName: "Moon Glue" },
        {
          kind: "product_reference",
          provider: "hibuddy",
          brand: "Northwind",
          productName: "Moon Glue",
          url: "https://hibuddy.ca/product/moon-glue",
          attribution: { text: "Data from hibuddy", url: "https://hibuddy.ca/" },
        },
      ],
      warnings: [{ code: "strain_reference_unavailable" }],
    });
  });

  it("still finishes the Strain Reference lookup when the Product Reference page load throws", async () => {
    const moonGlue: Product = {
      id: "moon-glue",
      name: "Moon Glue",
      brand: "Northwind",
      category: "flower",
      size: { amount: 3.5, unit: "g" },
      priceCents: 4000,
      strainName: "GG4",
    };
    const { packet, result, strainCalls } = await ask({
      products: [moonGlue],
      messages: [user("Northwind Moon Glue 3.5 g")],
      productReference: fixtureProductReference([{ brand: "Northwind", fail: true }]),
      strainReference: fixtureStrainReference([
        {
          slug: "gg4",
          name: "GG4",
          url: "https://www.strainapi.com/gg4/",
          lineage: "Gorilla Glue #4 × Sour Dubb",
          evidence: { lineage: "supported" },
        },
      ]),
    });

    expect(strainCalls.map((call) => call.kind)).toEqual(["search", "load"]);
    expect(packet.warnings).toEqual([{ code: "product_reference_unavailable" }]);
    expect(packet.products).toEqual([moonGlue]);
    expect(packet.strainReference).toEqual({
      match: "confirmed",
      lineage: { text: "Gorilla Glue #4 × Sour Dubb", evidence: "supported" },
    });
    expect(result.sources.map((source) => source.kind)).toEqual(["retailer", "strain_reference"]);
    expect(result.warnings).toEqual([{ code: "product_reference_unavailable" }]);
  });

  it("keeps the shop value and lets a Product Reference outrank a Strain Reference on THC and CBD", async () => {
    const moonGlue: Product = {
      id: "moon-glue",
      name: "Moon Glue",
      brand: "Northwind",
      category: "flower",
      size: { amount: 3.5, unit: "g" },
      priceCents: 4000,
      strainName: "GG4",
      labelledType: "hybrid",
      lineage: "Wedding Cake x Gelato #33",
      potency: { thc: { min: 22, unit: "percent" } },
      terpenes: [
        { name: "Myrcene", percent: 1.2 },
        { name: "Pinene" },
      ],
    };
    const { packet, result } = await ask({
      products: [moonGlue],
      messages: [user("Northwind Moon Glue 3.5 g")],
      productReference: fixtureProductReference([
        {
          brand: "Northwind",
          products: [
            {
              name: "Moon Glue",
              url: "https://hibuddy.ca/product/moon-glue",
              potency: { thc: { min: 28, max: 35 }, cbd: { min: 0, max: 10 } },
            },
          ],
        },
      ]),
      strainReference: fixtureStrainReference([
        {
          slug: "gg4",
          name: "GG#4",
          url: "https://www.strainapi.com/gg4/",
          thc: { min: 18, max: 26 },
          cbd: { min: 2 },
          terpenes: ["Pinene", "Limonene", "Myrcene"],
          type: "Sativa-dominant hybrid",
          lineage: "Gorilla Glue #4 × Sour Dubb",
          aroma: "   ",
          flavour: "Gas",
          evidence: {
            thc: "supported",
            cbd: "supported",
            terpenes: "supported",
            type: "supported",
            lineage: "supported",
            aroma: "supported",
            flavour: "insufficient_data",
          },
        },
      ]),
    });

    expect(packet.products).toEqual([
      {
        ...moonGlue,
        potency: {
          thc: { min: 22, unit: "percent" },
          cbd: { min: 0, max: 10, unit: "percent" },
        },
      },
    ]);
    expect(packet.strainReference).toEqual({
      match: "confirmed",
      terpenes: { text: "Limonene", evidence: "supported" },
    });
    expect(JSON.stringify(packet)).not.toContain("Hungry");
    expect(JSON.stringify(packet)).not.toContain("insufficient_data");
    expect(JSON.stringify(packet)).not.toContain("Gorilla Glue");
    expect(result.sources.map((source) => source.kind)).toEqual([
      "retailer",
      "product_reference",
      "strain_reference",
    ]);
    expect(result.sources[2]).toEqual({
      kind: "strain_reference",
      provider: "strainapi",
      slug: "gg4",
      strainName: "GG#4",
      url: "https://www.strainapi.com/gg4/",
      match: "confirmed",
      evidence: {
        thc: "supported",
        cbd: "supported",
        terpenes: "supported",
        type: "supported",
        lineage: "supported",
      },
      attribution: { text: "Data provided by StrainAPI", url: "https://www.strainapi.com/" },
    });
  });

  it("uses a Strain Reference for a missing terpene list and a type that does not contradict the jar", async () => {
    const open: Product = {
      id: "open-flower",
      name: "Open Flower",
      brand: "Harbour",
      category: "flower",
      size: { amount: 3.5, unit: "g" },
      priceCents: 3000,
      strainName: "Blue Dream",
    };
    const { packet } = await ask({
      products: [open],
      messages: [user("Harbour Open Flower 3.5 g")],
      strainReference: fixtureStrainReference([
        {
          slug: "blue-dream",
          name: "Blue Dream",
          url: null,
          thc: { min: 17, max: 24 },
          terpenes: ["Myrcene", "Pinene"],
          type: "Hybrid",
          evidence: { thc: "supported", terpenes: "reported", type: "supported" },
        },
      ]),
    });

    expect(packet.products).toEqual([open]);
    expect(packet.strainReference).toEqual({
      match: "confirmed",
      thc: { text: "17–24%", evidence: "supported" },
      terpenes: { text: "Myrcene, Pinene", evidence: "reported" },
      type: { text: "Hybrid", evidence: "supported" },
    });
  });

  it("answers how he is, then asks the format when nothing is chosen", async () => {
    const { result, packets, lookups, strainCalls } = await ask({
      messages: [user("How are you?")],
      landing: { intent: "steer", products: [blueDream] },
      reply: "This speak call should not run.",
    });

    expect(packets).toHaveLength(0);
    expect(lookups).toEqual([]);
    expect(strainCalls).toEqual([]);
    expect(result).toEqual({
      reply: "I'm doing good, thanks. What format are you after?",
      clarifying: false,
      sources: [],
      warnings: [],
    });
  });

  it("returns to the product already in view", async () => {
    const { result } = await ask({
      messages: [
        user("Northwind Pink Kush 3.5 g"),
        { role: "assistant", content: "It's $36." },
        user("how are you"),
      ],
      landing: { intent: "steer" },
    });

    expect(result.reply).toBe("I'm doing good, thanks. Still on the Pink Kush?");
    expect(result.clarifying).toBe(false);
    expect(result.sources).toEqual([]);
  });

  it("uses the latest product when the conversation has moved on", async () => {
    const { result } = await ask({
      messages: [
        user("Cedar Co Blue Dream 3.5 g"),
        { role: "assistant", content: "It's $32." },
        user("Northwind Pink Kush 3.5 g"),
        { role: "assistant", content: "It's $36." },
        user("thanks"),
      ],
      landing: { intent: "steer" },
    });

    expect(result.reply).toBe("Still on the Pink Kush?");
  });

  it("asks the format for a vague choice, and names no product", async () => {
    const { result } = await ask({
      messages: [
        user("Northwind Pink Kush 3.5 g"),
        { role: "assistant", content: "It's $36." },
        user("What should I get?"),
      ],
      landing: { intent: "steer" },
    });

    expect(result).toMatchObject({
      reply: "What format are you after?",
      clarifying: false,
      sources: [],
    });
  });

  it("introduces Bud when asked who he is", async () => {
    const { result } = await ask({
      messages: [user("Who are you?")],
      landing: { intent: "steer" },
    });

    expect(result.reply).toBe("I'm Bud, the budtender at Demo Cannabis. What format are you after?");
  });

  it("introduces Bud and returns to the strain already in the conversation", async () => {
    const { result } = await ask({
      messages: [
        user("What's the lineage of Blue Dream?"),
        { role: "assistant", content: "Blueberry × Haze." },
        user("what's your name"),
      ],
      landing: { intent: "steer" },
    });

    expect(result.reply).toBe("I'm Bud, the budtender at Demo Cannabis. Still on the Blue Dream?");
  });

  it("asks the open product choice again", async () => {
    const { result, packets } = await ask({
      messages: [
        user("Do you have the Cedar Co Blue Dream 3.5 g or the Northwind Pink Kush 3.5 g?"),
        { role: "assistant", content: "Which one do you mean?" },
        user("hey"),
      ],
      landing: { intent: "steer", products: [sparklingBerry] },
    });

    expect(packets).toHaveLength(0);
    expect(result.clarifying).toBe(true);
    expect(result.reply).toBe(
      "Which one do you mean, the Cedar Co Blue Dream 3.5 g or the Northwind Pink Kush 3.5 g?",
    );
    expect(result.sources).toEqual([
      { kind: "retailer", productId: "blue-dream-35", productName: "Blue Dream" },
      { kind: "retailer", productId: "pink-kush-35", productName: "Pink Kush" },
    ]);
  });

  it("names the formats the catalog carries and no product", async () => {
    const { result, packet } = await ask({
      messages: [user("What do you carry?")],
      landing: { intent: "formats", products: [blueDream] },
      reply: "Flower, pre-rolls, and beverages.",
    });

    expect(packet).toEqual({
      retailerName: "Demo Cannabis",
      intent: "formats",
      clarifying: false,
      warnings: [],
      deals: [],
      formats: ["flower", "pre-rolls", "beverages"],
    });
    expect(result).toEqual({
      reply: "Flower, pre-rolls, and beverages.",
      clarifying: false,
      sources: [],
      warnings: [],
    });
  });
});

function accessory(
  id: string,
  name: string,
  brand: string,
  accessoryKind: string,
  priceCents: number,
  extra: Partial<Product> = {},
): Product {
  return {
    id,
    name,
    brand,
    category: "accessory",
    size: { amount: 1, unit: "each" },
    priceCents,
    accessoryKind,
    ...extra,
  };
}
