import type { ListedProduct, PagePotency, PageResult, ProductReferenceProvider } from "./provider.js";

const USER_AGENT = "Budtender/1 (Milestone 1 product-reference lookup)";
const ORIGIN = "https://hibuddy.ca";

function brandSlug(brand: string): string | undefined {
  const slug = brand
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (slug.length === 0) return undefined;
  return slug;
}

function absolute(url: string): string {
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return new URL(url, ORIGIN).href;
}

async function readPage(url: string, fetchImpl: typeof fetch): Promise<PageResult<string>> {
  let response: Response;
  try {
    response = await fetchImpl(url, {
      headers: {
        accept: "text/html",
        "user-agent": USER_AGENT,
      },
    });
  } catch (error) {
    throw new Error("product reference page load failed", { cause: error });
  }
  if (response.status === 404) return { status: "miss" };
  if (!response.ok) throw new Error("product reference page load failed");
  return { status: "hit", value: await response.text() };
}

function collectProducts(node: unknown, found: ListedProduct[]): void {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) collectProducts(item, found);
    return;
  }
  const record = node as Record<string, unknown>;
  const type = record["@type"];
  const types = Array.isArray(type) ? type : [type];
  if (types.includes("Product") && typeof record.name === "string" && typeof record.url === "string") {
    found.push({ name: record.name, url: absolute(record.url) });
  }
  for (const value of Object.values(record)) collectProducts(value, found);
}

function embeddedProducts(html: string): ListedProduct[] {
  const found: ListedProduct[] = [];
  const pattern = /\\"name\\":\\"([^\\"]+)\\",\\"category\\":\\"[^\\"]*\\",\\"href\\":\\"(\/product\/[^\\"]+)\\"/g;
  for (const match of html.matchAll(pattern)) {
    found.push({ name: match[1], url: absolute(match[2]) });
  }
  return found;
}

function listProducts(html: string): ListedProduct[] {
  const found: ListedProduct[] = [];
  for (const script of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      collectProducts(JSON.parse(script[1]), found);
    } catch {
      continue;
    }
  }
  found.push(...embeddedProducts(html));
  const seen = new Set<string>();
  return found.filter((product) => {
    if (seen.has(product.url)) return false;
    seen.add(product.url);
    return true;
  });
}

function readComponent(html: string, label: "THC" | "CBD"): { min: number; max?: number } | undefined {
  const pattern = new RegExp(
    `<strong>\\s*${label}\\s*:\\s*</strong>\\s*(?:<!--[\\s\\S]*?-->\\s*)?(\\d+(?:\\.\\d+)?)\\s*%(?:\\s*[\\u2013\\u2014-]\\s*(\\d+(?:\\.\\d+)?)\\s*%)?`,
    "i",
  );
  const match = html.match(pattern);
  if (!match) return undefined;
  const min = Number(match[1]);
  if (!Number.isFinite(min)) return undefined;
  if (match[2] === undefined) return { min };
  const max = Number(match[2]);
  if (!Number.isFinite(max)) return { min };
  return { min, max };
}

function readPotency(html: string): PagePotency {
  const potency: PagePotency = {};
  const thc = readComponent(html, "THC");
  const cbd = readComponent(html, "CBD");
  if (thc) potency.thc = thc;
  if (cbd) potency.cbd = cbd;
  return potency;
}

export function hibuddyProductReference(fetchImpl: typeof fetch = fetch): ProductReferenceProvider {
  return {
    async loadBrandPage(brand) {
      const slug = brandSlug(brand);
      if (!slug) return { status: "bad_input" };
      const page = await readPage(`${ORIGIN}/brand/${slug}`, fetchImpl);
      if (page.status !== "hit") return page;
      return { status: "hit", value: listProducts(page.value) };
    },
    async loadProductPage(product) {
      const page = await readPage(absolute(product.url), fetchImpl);
      if (page.status !== "hit") return page;
      return { status: "hit", value: readPotency(page.value) };
    },
  };
}
