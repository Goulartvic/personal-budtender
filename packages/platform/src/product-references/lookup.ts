import type { PotencyMeasure } from "../catalog/product.js";
import type { PagePotency, ProductReferenceProvider, ProductReferenceSource } from "./provider.js";

const ATTRIBUTION = { text: "Data from hibuddy", url: "https://hibuddy.ca/" } as const;

export type ProductReferenceLookup =
  | {
      status: "hit";
      potency: { thc?: PotencyMeasure; cbd?: PotencyMeasure };
      source: ProductReferenceSource;
    }
  | { status: "miss" }
  | { status: "unavailable" };

function measure(value: { min: number; max?: number } | undefined): PotencyMeasure | undefined {
  if (!value) return undefined;
  const result: PotencyMeasure = { min: value.min, unit: "percent" };
  if (value.max !== undefined) result.max = value.max;
  return result;
}

function catalogPotency(page: PagePotency): { thc?: PotencyMeasure; cbd?: PotencyMeasure } {
  const potency: { thc?: PotencyMeasure; cbd?: PotencyMeasure } = {};
  const thc = measure(page.thc);
  const cbd = measure(page.cbd);
  if (thc) potency.thc = thc;
  if (cbd) potency.cbd = cbd;
  return potency;
}

export async function lookupProductReference(
  query: { brand: string; productName: string },
  provider: ProductReferenceProvider,
): Promise<ProductReferenceLookup> {
  let brandPage;
  try {
    brandPage = await provider.loadBrandPage(query.brand);
  } catch {
    return { status: "unavailable" };
  }
  if (brandPage.status !== "hit") return { status: "miss" };

  const wanted = query.productName.trim().toLowerCase();
  const matches = brandPage.value.filter((item) => item.name.trim().toLowerCase() === wanted);
  if (matches.length !== 1) return { status: "miss" };

  const match = matches[0];
  let productPage;
  try {
    productPage = await provider.loadProductPage({
      brand: query.brand,
      productName: match.name,
      url: match.url,
    });
  } catch {
    return { status: "unavailable" };
  }
  if (productPage.status !== "hit") return { status: "miss" };

  const potency = catalogPotency(productPage.value);
  if (!potency.thc && !potency.cbd) return { status: "miss" };

  return {
    status: "hit",
    potency,
    source: {
      kind: "product_reference",
      provider: "hibuddy",
      brand: query.brand.trim(),
      productName: query.productName.trim(),
      url: match.url,
      attribution: ATTRIBUTION,
    },
  };
}
