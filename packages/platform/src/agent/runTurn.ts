import {
  resolveEligibleAccessories,
  type AccessoryStrength,
  type EligibleAccessory,
} from "../accessories/resolveEligibleAccessories.js";
import type { ChatMessage, PotencyMeasure, Product } from "../catalog/product.js";
import { selectOffers } from "../catalog/selectOffers.js";
import { lookupProductReference } from "../product-references/lookup.js";
import type { ProductReferenceProvider, ProductReferenceSource } from "../product-references/provider.js";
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

export type TurnSource = RetailerSource | ProductReferenceSource;

export type SpeakAccessory = {
  id?: string;
  name: string;
  brand: string;
  category?: string;
  size: Product["size"];
  priceCents?: number;
  accessoryKind: string;
  connection?: string;
  strength: AccessoryStrength;
};

export type TurnResult = {
  reply: string;
  clarifying: boolean;
  sources: TurnSource[];
  warnings: { code: string }[];
  offers?: Offers;
  accessories?: SpeakAccessory[];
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
  accessories?: SpeakAccessory[];
};

const INTENTS = new Set<SearchIntent>(["alert", "decline", "redirect", "product", "list", "strain"]);

const WITHHELD = new Set<SearchIntent>(["alert", "decline", "redirect"]);

export type TurnDeps = {
  search: (input: { messages: ChatMessage[]; products: Product[] }) => Promise<SearchResult>;
  speak: (input: { messages: ChatMessage[]; packet: SpeakPacket }) => Promise<string>;
  productReference: ProductReferenceProvider;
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

function latestUserText(messages: ChatMessage[]): string {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    if (messages[index].role === "user") return messages[index].content;
  }
  return "";
}

function projectAccessory(item: EligibleAccessory, several: boolean): SpeakAccessory | undefined {
  const { product, strength } = item;
  if (!product.accessoryKind) return undefined;
  if (several) {
    return {
      brand: product.brand,
      name: product.name,
      accessoryKind: product.accessoryKind,
      size: structuredClone(product.size),
      strength,
    };
  }
  return {
    id: product.id,
    name: product.name,
    brand: product.brand,
    category: product.category,
    size: structuredClone(product.size),
    priceCents: product.priceCents,
    accessoryKind: product.accessoryKind,
    ...(product.connection !== undefined ? { connection: product.connection } : {}),
    strength,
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
  const withheld = WITHHELD.has(landing.intent);
  const named = withheld ? undefined : productsInView(input.messages, input.products);
  const fromSearch =
    landing.intent === "product" || landing.intent === "list" ? firstSeen(landing.products ?? []) : [];
  const products = withheld ? [] : (named ?? fromSearch);
  const intent = withheld ? landing.intent : named ? "product" : landing.intent;
  const clarifying = intent === "product" && products.length > 1;
  const warnings: { code: string }[] = [];
  const spokenProducts: Array<Product | ProductIdentity> = clarifying
    ? products.map(identityOf)
    : products.map((product) => structuredClone(product));
  let referenceSource: ProductReferenceSource | undefined;
  if (intent === "product" && products.length === 1 && potencyOmitted(products[0])) {
    const lookup = await lookupProductReference(
      { brand: products[0].brand, productName: products[0].name },
      deps.productReference,
    );
    if (lookup.status === "unavailable") {
      warnings.push({ code: "product_reference_unavailable" });
    } else if (lookup.status === "hit") {
      const applied = fillOmittedPotency(products[0], lookup.potency);
      if (applied.filled) {
        spokenProducts[0] = applied.product;
        referenceSource = lookup.source;
      }
    }
  }
  const packet: SpeakPacket = {
    retailerName: input.retailerName,
    intent,
    clarifying,
    warnings,
  };
  if (!withheld) packet.deals = [];
  if (spokenProducts.length > 0) packet.products = spokenProducts;
  if (packet.intent === "alert" && landing.reasons?.length) packet.reasons = [...landing.reasons];

  const eligible = withheld
    ? []
    : resolveEligibleAccessories({
        products,
        catalog: input.products,
        latestUserMessage: latestUserText(input.messages),
      });
  const several = intent === "product" && products.length > 1;
  const accessories = eligible.flatMap((item) => {
    const projected = projectAccessory(item, several);
    return projected ? [projected] : [];
  });
  if (accessories.length > 0) packet.accessories = accessories;

  const reply = await modelCall(async () => {
    const text = await deps.speak({ messages: input.messages, packet });
    if (typeof text !== "string" || text.trim() === "") throw new AgentUnavailableError();
    return text;
  });

  const offers =
    intent === "product" && products.length === 1 && !clarifying
      ? offersFor(products[0], input.products)
      : undefined;

  const sources: RetailerSource[] = products.map((product) => ({
    kind: "retailer",
    productId: product.id,
    productName: product.name,
  }));
  const seen = new Set(sources.map((source) => source.productId));
  for (const item of eligible) {
    if (seen.has(item.product.id)) continue;
    seen.add(item.product.id);
    sources.push({
      kind: "retailer",
      productId: item.product.id,
      productName: item.product.name,
    });
  }

  return {
    reply,
    clarifying,
    sources: withProductReference(sources, referenceSource),
    warnings,
    ...(offers ? { offers } : {}),
    ...(accessories.length > 0 ? { accessories } : {}),
  };
}
