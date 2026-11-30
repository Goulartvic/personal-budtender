import type { ChatMessage, Product } from "../catalog/product.js";
import { selectOffers } from "../catalog/selectOffers.js";
import { AgentUnavailableError } from "./errors.js";
import { productsInView } from "./nameProducts.js";

export type RetailerSource = {
  kind: "retailer";
  productId: string;
  productName: string;
};

export type OfferEntry = {
  id: string;
  name: string;
  brand: string;
  category: string;
  size: Product["size"];
  priceCents: number;
  strainName?: string;
};

export type Offers = {
  sameStrain?: OfferEntry[];
  alsoLike?: OfferEntry[];
};

export type TurnResult = {
  reply: string;
  clarifying: boolean;
  sources: RetailerSource[];
  warnings: { code: string }[];
  offers?: Offers;
};

export type SearchIntent = "alert" | "decline" | "redirect" | "product" | "list" | "strain";

export type SearchResult = {
  intent: SearchIntent;
  products?: Product[];
  strainName?: string;
  reasons?: string[];
};

export type ProductIdentity = {
  brand: string;
  name: string;
  category: string;
  size: Product["size"];
  labelledType?: Product["labelledType"];
  strainName?: string;
};

export type SpeakPacket = {
  retailerName: string;
  intent: SearchIntent;
  clarifying: boolean;
  warnings: { code: string }[];
  deals?: unknown[];
  products?: Array<Product | ProductIdentity>;
  reasons?: string[];
};

const INTENTS = new Set<SearchIntent>(["alert", "decline", "redirect", "product", "list", "strain"]);

const WITHHELD = new Set<SearchIntent>(["alert", "decline", "redirect"]);

export type TurnDeps = {
  search: (input: { messages: ChatMessage[]; products: Product[] }) => Promise<SearchResult>;
  speak: (input: { messages: ChatMessage[]; packet: SpeakPacket }) => Promise<string>;
};

function firstSeen(products: Product[]): Product[] {
  const seen = new Set<string>();
  const landed: Product[] = [];
  for (const product of products) {
    if (seen.has(product.id)) continue;
    seen.add(product.id);
    landed.push(product);
  }
  return landed;
}

function offerEntry(product: Product): OfferEntry {
  return {
    id: product.id,
    name: product.name,
    brand: product.brand,
    category: product.category,
    size: structuredClone(product.size),
    priceCents: product.priceCents,
    ...(product.strainName !== undefined ? { strainName: product.strainName } : {}),
  };
}

function offersFor(product: Product, catalog: Product[]): Offers | undefined {
  const selected = selectOffers(product, catalog);
  const offers: Offers = {};
  if (selected.sameStrain.length > 0) offers.sameStrain = selected.sameStrain.map(offerEntry);
  if (selected.alsoLike.length > 0) offers.alsoLike = selected.alsoLike.map(offerEntry);
  if (!offers.sameStrain && !offers.alsoLike) return undefined;
  return offers;
}

function identityOf(product: Product): ProductIdentity {
  return {
    brand: product.brand,
    name: product.name,
    category: product.category,
    size: structuredClone(product.size),
    ...(product.labelledType !== undefined ? { labelledType: product.labelledType } : {}),
    ...(product.strainName !== undefined ? { strainName: product.strainName } : {}),
  };
}

function readSearch(value: SearchResult): SearchResult {
  if (!value || typeof value !== "object" || !INTENTS.has(value.intent)) {
    throw new AgentUnavailableError();
  }
  if (value.products !== undefined && !Array.isArray(value.products)) {
    throw new AgentUnavailableError();
  }
  return value;
}

async function modelCall<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof AgentUnavailableError) throw error;
    throw new AgentUnavailableError();
  }
}

export async function runTurn(
  input: { retailerName: string; products: Product[]; messages: ChatMessage[] },
  deps: TurnDeps,
): Promise<TurnResult> {
  const search = await modelCall(() => deps.search({ messages: input.messages, products: input.products }));
  const landing = readSearch(search);
  const withheld = WITHHELD.has(landing.intent);
  const named = withheld ? undefined : productsInView(input.messages, input.products);
  const fromSearch =
    landing.intent === "product" || landing.intent === "list" ? firstSeen(landing.products ?? []) : [];
  const products = withheld ? [] : (named ?? fromSearch);
  const intent = withheld ? landing.intent : named ? "product" : landing.intent;
  const clarifying = intent === "product" && products.length > 1;
  const packet: SpeakPacket = {
    retailerName: input.retailerName,
    intent,
    clarifying,
    warnings: [],
  };
  if (!withheld) packet.deals = [];
  if (products.length > 0) {
    packet.products = clarifying
      ? products.map(identityOf)
      : products.map((product) => structuredClone(product));
  }
  if (packet.intent === "alert" && landing.reasons?.length) packet.reasons = [...landing.reasons];

  const reply = await modelCall(async () => {
    const text = await deps.speak({ messages: input.messages, packet });
    if (typeof text !== "string" || text.trim() === "") throw new AgentUnavailableError();
    return text;
  });

  const offers =
    intent === "product" && products.length === 1 && !clarifying
      ? offersFor(products[0], input.products)
      : undefined;

  return {
    reply,
    clarifying,
    sources: products.map((product) => ({
      kind: "retailer",
      productId: product.id,
      productName: product.name,
    })),
    warnings: [],
    ...(offers ? { offers } : {}),
  };
}
