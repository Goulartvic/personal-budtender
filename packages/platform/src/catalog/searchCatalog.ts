import type { Product, SizeUnit } from "./product.js";

export type CatalogFilters = {
  query?: string;
  category?: string;
  labelledType?: string;
  minPriceCents?: number;
  maxPriceCents?: number;
  sizeAmount?: number;
  sizeUnit?: SizeUnit;
  count?: number;
};

export function searchCatalog(products: Product[], filters: CatalogFilters = {}): Product[] {
  if (
    filters.minPriceCents !== undefined &&
    filters.maxPriceCents !== undefined &&
    filters.minPriceCents > filters.maxPriceCents
  ) {
    return [];
  }

  const hasSizeAmount = filters.sizeAmount !== undefined;
  const hasSizeUnit = filters.sizeUnit !== undefined;
  if (hasSizeAmount !== hasSizeUnit) {
    throw new Error("sizeAmount and sizeUnit are a pair");
  }

  const query = filters.query?.trim().toLowerCase();

  return products.filter((product) => {
    if (query) {
      const fields = [
        product.name,
        product.brand,
        product.strainName,
        product.lineage,
        product.accessoryKind?.replaceAll("_", " "),
        ...(product.terpenes?.map((terpene) => terpene.name) ?? []),
      ];
      const haystack = fields.filter((field): field is string => Boolean(field)).join("\n").toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    if (filters.category !== undefined && product.category !== filters.category) return false;
    if (filters.labelledType !== undefined && product.labelledType !== filters.labelledType) return false;
    if (filters.minPriceCents !== undefined && product.priceCents < filters.minPriceCents) return false;
    if (filters.maxPriceCents !== undefined && product.priceCents > filters.maxPriceCents) return false;
    if (
      hasSizeAmount &&
      hasSizeUnit &&
      (product.size.amount !== filters.sizeAmount || product.size.unit !== filters.sizeUnit)
    ) {
      return false;
    }
    return true;
  });
}
