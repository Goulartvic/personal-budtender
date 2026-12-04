import {
  resolveEligibleAccessories,
  type AccessoryStrength,
  type EligibleAccessory,
} from "../accessories/resolveEligibleAccessories.js";
import type { ChatMessage, LabelledType, PotencyMeasure, Product } from "../catalog/product.js";
import { selectOffers } from "../catalog/selectOffers.js";
import { lookupProductReference, type ProductReferenceLookup } from "../product-references/lookup.js";
import type { ProductReferenceProvider, ProductReferenceSource } from "../product-references/provider.js";
import { matchStrain, type ConfirmedStrain, type StrainCandidate, type StrainMatch } from "../strains/match.js";
import { normalizeStrainName } from "../strains/normalize.js";
import type { StrainReferenceProvider, StrainReferenceSource } from "../strains/provider.js";
import { AgentUnavailableError } from "./errors.js";
import { generalExplanation, nameProducts, productsInView } from "./nameProducts.js";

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

export type TurnSource = RetailerSource | ProductReferenceSource | StrainReferenceSource;

export type StrainAttribute = {
  text: string;
  evidence: "supported" | "reported" | "disputed";
};

export type PossibleStrainRecord = {
  index: number;
  strainName: string;
  url: string | null;
};

export type StrainSpeak =
  | {
      match: "confirmed";
      thc?: StrainAttribute;
      cbd?: StrainAttribute;
      terpenes?: StrainAttribute;
      aroma?: StrainAttribute;
      flavour?: StrainAttribute;
      type?: StrainAttribute;
      lineage?: StrainAttribute;
    }
  | { match: "possible"; records: PossibleStrainRecord[] }
  | { match: "none" };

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

export type SearchIntent =
  | "alert"
  | "decline"
  | "redirect"
  | "education"
  | "steer"
  | "formats"
  | "product"
  | "list"
  | "strain";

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
  formats?: string[];
  products?: Array<Product | ProductIdentity>;
  reasons?: string[];
  accessories?: SpeakAccessory[];
  strainReference?: StrainSpeak;
};

const INTENTS = new Set<SearchIntent>([
  "alert",
  "decline",
  "redirect",
  "education",
  "steer",
  "formats",
  "product",
  "list",
  "strain",
]);

const WITHHELD = new Set<SearchIntent>(["alert", "decline", "redirect", "education", "steer", "formats"]);

export type TurnDeps = {
  search: (input: { messages: ChatMessage[]; products: Product[] }) => Promise<SearchResult>;
  speak: (input: { messages: ChatMessage[]; packet: SpeakPacket }) => Promise<string>;
  productReference: ProductReferenceProvider;
  strainReference: StrainReferenceProvider;
};

const STRAIN_ATTRIBUTION = {
  text: "Data provided by StrainAPI",
  url: "https://www.strainapi.com/",
} as const;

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

function sameProducts(left: Product[], right: Product[]): boolean {
  if (left.length !== right.length) return false;
  const ids = new Set(left.map((product) => product.id));
  return right.every((product) => ids.has(product.id));
}

function mentionedStrains(text: string, names: string[]): string[] {
  let hay = ` ${normalizeStrainName(text)} `;
  const found: string[] = [];
  const ordered = [...names].sort(
    (left, right) => normalizeStrainName(right).length - normalizeStrainName(left).length,
  );
  for (const name of ordered) {
    const wanted = normalizeStrainName(name);
    if (!wanted) continue;
    const needle = ` ${wanted} `;
    if (!hay.includes(needle)) continue;
    found.push(wanted);
    hay = hay.split(needle).join(" ");
  }
  return found;
}

function productStreakStart(messages: ChatMessage[], catalog: Product[]): number {
  let latest = -1;
  let named: Product[] | undefined;
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    if (messages[index].role !== "user") continue;
    const found = nameProducts(messages[index].content, catalog);
    if (found.length === 0) continue;
    latest = index;
    named = found;
    break;
  }
  if (!named || latest < 0) return -1;
  let start = latest;
  for (let index = latest - 1; index >= 0; index -= 1) {
    if (messages[index].role !== "user") continue;
    const found = nameProducts(messages[index].content, catalog);
    if (found.length === 0) continue;
    if (!sameProducts(found, named)) break;
    start = index;
  }
  return start;
}

function strainStreakStart(messages: ChatMessage[], catalog: Product[], strainName: string): number {
  const current = normalizeStrainName(strainName);
  const names = [
    ...new Set(
      [strainName, ...catalog.map((product) => product.strainName)].filter(
        (name): name is string => name !== undefined && name.trim().length > 0,
      ),
    ),
  ];
  let start = -1;
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    if (messages[index].role !== "user") continue;
    const mentions = mentionedStrains(messages[index].content, names);
    if (mentions.some((name) => name !== current)) break;
    if (mentions.includes(current)) start = index;
  }
  return start;
}

function pointerTexts(
  messages: ChatMessage[],
  catalog: Product[],
  named: Product[] | undefined,
  strainName: string | undefined,
): string[] {
  const start = named
    ? productStreakStart(messages, catalog)
    : strainName
      ? strainStreakStart(messages, catalog, strainName)
      : -1;
  if (start < 0) return [];
  const texts: string[] = [];
  for (let index = start + 1; index < messages.length; index += 1) {
    if (messages[index].role === "user") texts.push(messages[index].content);
  }
  return texts;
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

function potencyText(value: { min?: number; max?: number }): string | undefined {
  if (value.min !== undefined && value.max !== undefined && value.min !== value.max) {
    return `${value.min}\u2013${value.max}%`;
  }
  if (value.min !== undefined) return `${value.min}%`;
  if (value.max !== undefined) return `up to ${value.max}%`;
  return undefined;
}

function strainFamily(type: string): "indica" | "sativa" | "hybrid" | undefined {
  const text = type.toLowerCase();
  const indica = text.includes("indica");
  const sativa = text.includes("sativa");
  if (indica && !sativa) return "indica";
  if (sativa && !indica) return "sativa";
  if (text.includes("hybrid")) return "hybrid";
  return undefined;
}

function typeContradicts(label: LabelledType | undefined, typeText: string): boolean {
  if (!label) return false;
  const family = strainFamily(typeText);
  if (!family || label === "blend") return true;
  if (label === "hybrid") return family !== "hybrid";
  return family !== label;
}

function strainAttributes(record: ConfirmedStrain, product?: Product): StrainSpeak {
  const spoken: StrainSpeak = { match: "confirmed" };
  if ((!product || product.potency?.thc === undefined) && record.thc) {
    const text = potencyText(record.thc);
    if (text) spoken.thc = { text, evidence: record.thc.evidence };
  }
  if ((!product || product.potency?.cbd === undefined) && record.cbd) {
    const text = potencyText(record.cbd);
    if (text) spoken.cbd = { text, evidence: record.cbd.evidence };
  }
  if (record.terpenes) {
    const printed = new Set((product?.terpenes ?? []).map((item) => item.name.trim().toLowerCase()));
    const names = record.terpenes.names.filter((name) => !printed.has(name.trim().toLowerCase()));
    if (names.length > 0) spoken.terpenes = { text: names.join(", "), evidence: record.terpenes.evidence };
  }
  if (record.aroma) spoken.aroma = { text: record.aroma.text, evidence: record.aroma.evidence };
  if (record.flavour) spoken.flavour = { text: record.flavour.text, evidence: record.flavour.evidence };
  if (record.type && !typeContradicts(product?.labelledType, record.type.text)) {
    spoken.type = { text: record.type.text, evidence: record.type.evidence };
  }
  if ((!product || product.lineage === undefined) && record.lineage) {
    spoken.lineage = { text: record.lineage.text, evidence: record.lineage.evidence };
  }
  return spoken;
}

function possiblePacket(records: StrainCandidate[]): PossibleStrainRecord[] {
  return records.map((record, offset) => ({
    index: offset + 1,
    strainName: record.strainName,
    url: record.url,
  }));
}

function possibleSource(record: StrainCandidate): StrainReferenceSource {
  return {
    kind: "strain_reference",
    provider: "strainapi",
    slug: record.slug,
    strainName: record.strainName,
    url: record.url,
    match: "possible",
    evidence: {},
    attribution: STRAIN_ATTRIBUTION,
  };
}

function strainSource(record: ConfirmedStrain): StrainReferenceSource {
  const evidence: StrainReferenceSource["evidence"] = {};
  if (record.thc) evidence.thc = record.thc.evidence;
  if (record.cbd) evidence.cbd = record.cbd.evidence;
  if (record.terpenes) evidence.terpenes = record.terpenes.evidence;
  if (record.aroma) evidence.aroma = record.aroma.evidence;
  if (record.flavour) evidence.flavour = record.flavour.evidence;
  if (record.type) evidence.type = record.type.evidence;
  if (record.lineage) evidence.lineage = record.lineage.evidence;
  return {
    kind: "strain_reference",
    provider: "strainapi",
    slug: record.slug,
    strainName: record.strainName,
    url: record.url,
    match: "confirmed",
    evidence,
    attribution: STRAIN_ATTRIBUTION,
  };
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

function withStrainReference(sources: TurnSource[], reference: StrainReferenceSource | undefined): TurnSource[] {
  if (!reference) return sources;
  const seen = sources.some(
    (source) =>
      source.kind === "strain_reference" && source.provider === reference.provider && source.slug === reference.slug,
  );
  if (seen) return sources;
  return [...sources, reference];
}

const FORMAT_WORDS: Record<string, string> = {
  flower: "flower",
  pre_roll: "pre-rolls",
  vape: "vapes",
  edible: "edibles",
  oil: "oils",
  capsule: "capsules",
  beverage: "beverages",
  concentrate: "concentrates",
  topical: "topicals",
  accessory: "accessories",
};

const WELLBEING =
  /\bhow (?:are|r) (?:you|ya|u)\b|\bhow you doing\b|\bhow(?:'|’)s it going\b|\bhow is it going\b|\bhow(?:'|’)s your day\b|\bhow is your day\b/i;
const IDENTITY = /\bwho are you\b|\bwho(?:'|’)s this\b|\bwhat(?:'|’)?s your name\b|\bwhat is your name\b/i;
const NARROW =
  /\bwhat should i get\b|\bhelp me choose\b|\bwhat do you recommend\b|\bwhat do you suggest\b|\brecommend something\b/i;

type SteerKind = "wellbeing" | "identity" | "narrow" | "return";

type SteerSubject =
  | { kind: "none" }
  | { kind: "one"; name: string }
  | { kind: "choice"; products: Product[] };

function spokenFormats(products: Product[]): string[] {
  const formats: string[] = [];
  const seen = new Set<string>();
  for (const product of products) {
    if (seen.has(product.category)) continue;
    seen.add(product.category);
    formats.push(FORMAT_WORDS[product.category] ?? product.category.replaceAll("_", " "));
  }
  return formats;
}

function steerKind(text: string): SteerKind {
  if (NARROW.test(text)) return "narrow";
  if (WELLBEING.test(text)) return "wellbeing";
  if (IDENTITY.test(text)) return "identity";
  return "return";
}

function latestMentionedStrain(messages: ChatMessage[], catalog: Product[]): string | undefined {
  const names = [
    ...new Set(
      catalog
        .map((product) => product.strainName)
        .filter((name): name is string => name !== undefined && name.trim().length > 0),
    ),
  ];
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    if (messages[index].role !== "user") continue;
    const found = mentionedStrains(messages[index].content, names);
    if (found.length === 0) continue;
    return names.find((name) => normalizeStrainName(name) === found[0]);
  }
  return undefined;
}

function steerSubject(
  viewed: Product[] | undefined,
  messages: ChatMessage[],
  catalog: Product[],
): SteerSubject {
  if (viewed && viewed.length > 1) return { kind: "choice", products: viewed };
  if (viewed && viewed.length === 1) return { kind: "one", name: viewed[0].name };
  const strain = latestMentionedStrain(messages, catalog);
  if (strain) return { kind: "one", name: strain };
  return { kind: "none" };
}

function sizeWords(size: Product["size"]): string {
  const base = `${size.amount} ${size.unit}`;
  return size.count ? `${base} × ${size.count}` : base;
}

function choiceQuestion(products: Product[]): string {
  const labels = products.map((product) => `the ${product.brand} ${product.name} ${sizeWords(product.size)}`);
  if (labels.length === 2) return `Which one do you mean, ${labels[0]} or ${labels[1]}?`;
  const last = labels[labels.length - 1];
  return `Which one do you mean, ${labels.slice(0, -1).join(", ")}, or ${last}?`;
}

function steerReply(kind: SteerKind, retailerName: string, subject: SteerSubject): { reply: string; clarifying: boolean } {
  if (kind === "narrow") return { reply: "What format are you after?", clarifying: false };
  const tail =
    subject.kind === "choice"
      ? choiceQuestion(subject.products)
      : subject.kind === "one"
        ? `Still on the ${subject.name}?`
        : "What format are you after?";
  if (kind === "wellbeing") return { reply: `I'm doing good, thanks. ${tail}`, clarifying: subject.kind === "choice" };
  if (kind === "identity") {
    return {
      reply: `I'm Bud, the budtender at ${retailerName}. ${tail}`,
      clarifying: subject.kind === "choice",
    };
  }
  return { reply: tail, clarifying: subject.kind === "choice" };
}

function steerResult(
  retailerName: string,
  latestText: string,
  viewed: Product[] | undefined,
  messages: ChatMessage[],
  catalog: Product[],
): TurnResult {
  const subject = steerKind(latestText) === "narrow" ? { kind: "none" as const } : steerSubject(viewed, messages, catalog);
  const spoken = steerReply(steerKind(latestText), retailerName, subject);
  const products = spoken.clarifying && subject.kind === "choice" ? subject.products : [];
  return {
    reply: spoken.reply,
    clarifying: spoken.clarifying,
    sources: products.map((product) => ({
      kind: "retailer" as const,
      productId: product.id,
      productName: product.name,
    })),
    warnings: [],
  };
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
  const latestText = latestUserText(input.messages);
  const viewed = productsInView(input.messages, input.products);
  const explain =
    landing.intent !== "alert" &&
    landing.intent !== "decline" &&
    landing.intent !== "steer" &&
    landing.intent !== "formats" &&
    viewed === undefined &&
    generalExplanation(latestText);
  const intentLanding: SearchIntent = explain ? "education" : landing.intent;
  const withheld = WITHHELD.has(intentLanding);
  const named = withheld ? undefined : viewed;
  const fromSearch =
    intentLanding === "product" || intentLanding === "list" ? firstSeen(landing.products ?? []) : [];
  const listSupersedes = intentLanding === "list" && nameProducts(latestText, input.products).length === 0;
  const products = withheld ? [] : listSupersedes ? fromSearch : (named ?? fromSearch);
  const intent: SearchIntent = withheld ? intentLanding : listSupersedes ? "list" : named ? "product" : intentLanding;
  if (intent === "steer") {
    return steerResult(input.retailerName, latestText, viewed, input.messages, input.products);
  }
  let clarifying = intent === "product" && products.length > 1;
  const warnings: { code: string }[] = [];
  const spokenProducts: Array<Product | ProductIdentity> = clarifying
    ? products.map(identityOf)
    : products.map((product) => structuredClone(product));
  const oneProduct = intent === "product" && products.length === 1 ? products[0] : undefined;
  const strainQuery = oneProduct
    ? oneProduct.strainName?.trim() || undefined
    : intent === "strain"
      ? landing.strainName?.trim() || undefined
      : undefined;
  const productTask: Promise<ProductReferenceLookup | undefined> =
    oneProduct && potencyOmitted(oneProduct)
      ? lookupProductReference({ brand: oneProduct.brand, productName: oneProduct.name }, deps.productReference)
      : Promise.resolve(undefined);
  const strainTask: Promise<StrainMatch | undefined> = strainQuery
    ? matchStrain(
        strainQuery,
        deps.strainReference,
        pointerTexts(input.messages, input.products, named, strainQuery),
      )
    : Promise.resolve(undefined);
  const [lookup, strain] = await Promise.all([productTask, strainTask]);

  let referenceSource: ProductReferenceSource | undefined;
  if (lookup?.status === "unavailable") {
    warnings.push({ code: "product_reference_unavailable" });
  } else if (lookup?.status === "hit" && oneProduct) {
    const applied = fillOmittedPotency(oneProduct, lookup.potency);
    if (applied.filled) {
      spokenProducts[0] = applied.product;
      referenceSource = lookup.source;
    }
  }

  let strainPacket: StrainSpeak | undefined;
  const strainRecords: StrainReferenceSource[] = [];
  if (strain?.status === "unavailable") {
    warnings.push({ code: "strain_reference_unavailable" });
  } else if (strain?.status === "none") {
    strainPacket = { match: "none" };
  } else if (strain?.status === "confirmed") {
    const filled = oneProduct && spokenProducts[0] && !clarifying ? (spokenProducts[0] as Product) : undefined;
    strainPacket = strainAttributes(strain.record, oneProduct ? filled : undefined);
    strainRecords.push(strainSource(strain.record));
  } else if (strain?.status === "possible") {
    clarifying = true;
    strainPacket = { match: "possible", records: possiblePacket(strain.records) };
    strainRecords.push(...strain.records.map(possibleSource));
  }
  const packet: SpeakPacket = {
    retailerName: input.retailerName,
    intent,
    clarifying,
    warnings,
  };
  if (strainPacket) packet.strainReference = strainPacket;
  if (!withheld || intent === "formats") packet.deals = [];
  if (intent === "formats") packet.formats = spokenFormats(input.products);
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
    sources: strainRecords.reduce(
      (listed, record) => withStrainReference(listed, record),
      withProductReference(sources, referenceSource),
    ),
    warnings,
    ...(offers ? { offers } : {}),
    ...(accessories.length > 0 ? { accessories } : {}),
  };
}
