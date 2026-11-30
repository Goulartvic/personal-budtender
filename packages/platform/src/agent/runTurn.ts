import type { ChatMessage, Product } from "../catalog/product.js";
import { AgentUnavailableError } from "./errors.js";
import { productsInView } from "./nameProducts.js";

export type RetailerSource = {
  kind: "retailer";
  productId: string;
  productName: string;
};

export type TurnResult = {
  reply: string;
  clarifying: boolean;
  sources: RetailerSource[];
  warnings: { code: string }[];
};

export type SearchIntent = "alert" | "decline" | "redirect" | "product" | "list" | "strain";

export type SearchResult = {
  intent: SearchIntent;
  products?: Product[];
  strainName?: string;
  reasons?: string[];
};

export type SpeakPacket = {
  retailerName: string;
  intent: SearchIntent;
  clarifying: boolean;
  warnings: { code: string }[];
  deals?: unknown[];
  products?: Product[];
  reasons?: string[];
};

const INTENTS = new Set<SearchIntent>(["alert", "decline", "redirect", "product", "list", "strain"]);

export type TurnDeps = {
  search: (input: { messages: ChatMessage[]; products: Product[] }) => Promise<SearchResult>;
  speak: (input: { messages: ChatMessage[]; packet: SpeakPacket }) => Promise<string>;
};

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
  const withheld = landing.intent === "alert" || landing.intent === "decline" || landing.intent === "redirect";
  const named = withheld ? undefined : productsInView(input.messages, input.products);
  const products = withheld
    ? []
    : (named ?? (landing.intent === "product" || landing.intent === "list" ? (landing.products ?? []) : []));
  const clarifying = withheld ? false : products.length > 1;
  const packet: SpeakPacket = {
    retailerName: input.retailerName,
    intent: withheld ? landing.intent : named ? "product" : landing.intent,
    clarifying,
    warnings: [],
  };
  if (!withheld) packet.deals = [];
  if (products.length > 0) packet.products = products.map((product) => structuredClone(product));
  if (packet.intent === "alert" && landing.reasons?.length) packet.reasons = [...landing.reasons];

  const reply = await modelCall(async () => {
    const text = await deps.speak({ messages: input.messages, packet });
    if (typeof text !== "string" || text.trim() === "") throw new AgentUnavailableError();
    return text;
  });

  return {
    reply,
    clarifying,
    sources: products.map((product) => ({
      kind: "retailer",
      productId: product.id,
      productName: product.name,
    })),
    warnings: [],
  };
}
