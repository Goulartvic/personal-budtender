import type { Product, SizeUnit } from "../catalog/product.js";

const UNIT_WORDS: Record<string, SizeUnit> = {
  g: "g",
  gram: "g",
  grams: "g",
  ml: "ml",
  millilitre: "ml",
  millilitres: "ml",
  each: "each",
};

const CATEGORIES = [
  "flower",
  "vape",
  "edible",
  "oil",
  "capsule",
  "beverage",
  "concentrate",
  "topical",
  "accessory",
] as const;

const LABELLED_TYPES = ["indica", "sativa", "hybrid", "blend"] as const;

type StatedSize = { amount: number; unit: SizeUnit };

function tokensOf(text: string): string[] {
  const spaced = text
    .toLowerCase()
    .replace(/×/g, " x ")
    .replace(/(\d+(?:\.\d+)?)(g|grams?|ml|millilitres?|each)\b/g, "$1 $2");
  return spaced.split(/[^a-z0-9.]+/).filter((token) => token.length > 0);
}

function hasPhrase(tokens: string[], phrase: string): boolean {
  const needle = tokensOf(phrase);
  if (needle.length === 0) return false;
  for (let start = 0; start <= tokens.length - needle.length; start += 1) {
    let matches = true;
    for (let offset = 0; offset < needle.length; offset += 1) {
      if (tokens[start + offset] !== needle[offset]) {
        matches = false;
        break;
      }
    }
    if (matches) return true;
  }
  return false;
}

function statedSizes(text: string): StatedSize[] {
  const sizes: StatedSize[] = [];
  const pattern = /(\d+(?:\.\d+)?)\s*(g|grams?|ml|millilitres?|each)\b/gi;
  for (const match of text.matchAll(pattern)) {
    const unit = UNIT_WORDS[match[2].toLowerCase()];
    if (!unit) continue;
    sizes.push({ amount: Number(match[1]), unit });
  }
  return sizes;
}

function statedCounts(text: string): number[] {
  const counts: number[] = [];
  const patterns = [
    /(\d+)\s*[- ]?\s*packs?\b/gi,
    /\bpacks?\s+of\s+(\d+)\b/gi,
    /\bcount\s+of\s+(\d+)\b/gi,
    /[×x]\s*(\d+)\b/gi,
  ];
  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern)) {
      counts.push(Number(match[1]));
    }
  }
  return counts;
}

function statedCategories(text: string): string[] {
  const hay = text.toLowerCase().replace(/-/g, " ");
  const found: string[] = [];
  if (/\bpre\s*rolls?\b/.test(hay) || /\bprerolls?\b/.test(hay)) found.push("pre_roll");
  for (const category of CATEGORIES) {
    if (new RegExp(`\\b${category}\\b`).test(hay)) found.push(category);
  }
  return found;
}

function statedTypes(text: string): string[] {
  const hay = text.toLowerCase();
  return LABELLED_TYPES.filter((type) => new RegExp(`\\b${type}\\b`).test(hay));
}

function agreesWhenBothState(stored: string | undefined, stated: string[]): boolean {
  if (stated.length === 0 || stored === undefined) return true;
  return stated.every((value) => value === stored);
}

function sizeAgrees(product: Product, sizes: StatedSize[], counts: number[]): boolean {
  if (counts.length > 0) {
    if (product.size.count === undefined || !counts.includes(product.size.count)) return false;
  }
  if (sizes.length === 0) return true;
  return sizes.some((size) => size.amount === product.size.amount && size.unit === product.size.unit);
}

export function nameProducts(message: string, products: Product[]): Product[] {
  const tokens = tokensOf(message);
  const sizes = statedSizes(message);
  const counts = statedCounts(message);
  const categories = statedCategories(message);
  const types = statedTypes(message);

  return products.filter((product) => {
    if (!hasPhrase(tokens, product.brand)) return false;
    if (!hasPhrase(tokens, product.name)) return false;
    if (!sizeAgrees(product, sizes, counts)) return false;
    if (!agreesWhenBothState(product.category, categories)) return false;
    if (!agreesWhenBothState(product.labelledType, types)) return false;
    return true;
  });
}

function hasPointer(text: string): boolean {
  return /\b(cheaper|cheapest)\b/i.test(text) || statedSizes(text).length > 0;
}

function narrowedByPointer(text: string, products: Product[]): Product[] {
  let pool = products;
  const sizes = statedSizes(text);
  if (sizes.length > 0) {
    const matched = pool.filter((product) =>
      sizes.some((size) => size.amount === product.size.amount && size.unit === product.size.unit),
    );
    if (matched.length === 0) return products;
    pool = matched;
  }
  if (/\b(cheaper|cheapest)\b/i.test(text)) {
    const lowest = Math.min(...pool.map((product) => product.priceCents));
    const matched = pool.filter((product) => product.priceCents === lowest);
    if (matched.length === 0 || matched.length === products.length) return products;
    pool = matched;
  }
  return pool;
}

export function generalExplanation(text: string): boolean {
  if (statedCategories(text).length > 0) return false;
  if (!/\b(?:what(?:'s| is| are)|difference between)\b/i.test(text)) return false;
  if (statedTypes(text).length > 0) return true;
  return /\b(?:terpenes?|cannabinoids?|thc|cbd)\b/i.test(text);
}

export function productsInView(messages: { role: string; content: string }[], products: Product[]): Product[] | undefined {
  let establishing = -1;
  let named: Product[] | undefined;
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (message.role !== "user") continue;
    const found = nameProducts(message.content, products);
    if (found.length > 0) {
      establishing = index;
      named = found;
      break;
    }
  }
  if (!named) return undefined;

  let latest = -1;
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    if (messages[index].role !== "user") continue;
    latest = index;
    break;
  }
  if (latest > establishing) {
    const categories = statedCategories(messages[latest].content);
    const types = statedTypes(messages[latest].content);
    if (categories.length > 0 || types.length > 0) {
      const agreed = named.filter(
        (product) =>
          agreesWhenBothState(product.category, categories) && agreesWhenBothState(product.labelledType, types),
      );
      if (agreed.length === 0) return undefined;
      named = agreed;
    }
  }

  for (let index = messages.length - 1; index > establishing; index -= 1) {
    const message = messages[index];
    if (message.role !== "user") continue;
    if (!hasPointer(message.content)) continue;
    return narrowedByPointer(message.content, named);
  }
  return named;
}
