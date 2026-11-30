import type { ChatMessage, PotencyMeasure, Product } from "../catalog/product.js";
import { lookupProductReference } from "../product-references/lookup.js";
import type { ProductReferenceProvider, ProductReferenceSource } from "../product-references/provider.js";
import { AgentUnavailableError } from "./errors.js";
import { productsInView } from "./nameProducts.js";

export type RetailerSource = {
  kind: "retailer";
  productId: string;
  productName: string;
};

export type TurnSource = RetailerSource | ProductReferenceSource;

export type TurnResult = {
  reply: string;
  clarifying: boolean;
  sources: TurnSource[];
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
  deals: unknown[];
  products?: Product[];
  reasons?: string[];
};

const INTENTS = new Set<SearchIntent>(["alert", "decline", "redirect", "product", "list", "strain"]);

export type TurnDeps = {
  search: (input: { messages: ChatMessage[]; products: Product[] }) => Promise<SearchResult>;
  speak: (input: { messages: ChatMessage[]; packet: SpeakPacket }) => Promise<string>;
  productReference: ProductReferenceProvider;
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

function potencyOmitted(product: Product): boolean {
  return product.potency?.thc === undefined || product.potency?.cbd === undefined;
}

function fillOmittedPotency(
  product: Product,
  reference: { thc?: PotencyMeasure; cbd?: PotencyMeasure },
): { product: Product; filled: boolean } {
  const next = structuredClone(product);
  const potency = { ...next.potency };
  let filled = false;
  if (potency.thc === undefined && reference.thc) {
    potency.thc = reference.thc;
    filled = true;
  }
  if (potency.cbd === undefined && reference.cbd) {
    potency.cbd = reference.cbd;
    filled = true;
  }
  if (!filled) return { product: next, filled: false };
  next.potency = potency;
  return { product: next, filled: true };
}

function withProductReference(sources: TurnSource[], reference: ProductReferenceSource | undefined): TurnSource[] {
  if (!reference) return sources;
  const seen = sources.some(
    (source) =>
      source.kind === "product_reference" &&
      source.provider === reference.provider &&
      source.brand === reference.brand &&
      source.productName === reference.productName,
  );
  if (seen) return sources;
  return [...sources, reference];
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
  const named = productsInView(input.messages, input.products);
  const products = named ?? (landing.intent === "product" || landing.intent === "list" ? (landing.products ?? []) : []);
  const clarifying = products.length > 1;
  const warnings: { code: string }[] = [];
  let spokenProducts = products.map((product) => structuredClone(product));
  let referenceSource: ProductReferenceSource | undefined;
  const intent = named ? "product" : landing.intent;
  if (intent === "product" && spokenProducts.length === 1 && potencyOmitted(spokenProducts[0])) {
    const lookup = await lookupProductReference(
      { brand: spokenProducts[0].brand, productName: spokenProducts[0].name },
      deps.productReference,
    );
    if (lookup.status === "unavailable") {
      warnings.push({ code: "product_reference_unavailable" });
    } else if (lookup.status === "hit") {
      const applied = fillOmittedPotency(spokenProducts[0], lookup.potency);
      spokenProducts = [applied.product];
      if (applied.filled) referenceSource = lookup.source;
    }
  }
  const packet: SpeakPacket = {
    retailerName: input.retailerName,
    intent,
    clarifying,
    warnings,
    deals: [],
  };
  if (spokenProducts.length > 0) packet.products = spokenProducts;
  if (packet.intent === "alert" && landing.reasons) packet.reasons = landing.reasons;

  const reply = await modelCall(async () => {
    const text = await deps.speak({ messages: input.messages, packet });
    if (typeof text !== "string" || text.trim() === "") throw new AgentUnavailableError();
    return text;
  });

  return {
    reply,
    clarifying,
    sources: withProductReference(
      products.map((product) => ({
        kind: "retailer" as const,
        productId: product.id,
        productName: product.name,
      })),
      referenceSource,
    ),
    warnings,
  };
}
