import { createReferenceCache, REFERENCE_HOUR_MS, type ReferenceClock } from "../reference-cache/memory.js";
import type { ListedProduct, PagePotency, PageResult, ProductReferenceProvider } from "./provider.js";

function fold(value: string): string {
  return value.trim().toLowerCase();
}

function remember<T>(cache: ReturnType<typeof createReferenceCache>, key: string, result: PageResult<T>): PageResult<T> {
  if (result.status !== "bad_input") cache.set(key, structuredClone(result), REFERENCE_HOUR_MS);
  return result;
}

export function cacheProductReferenceProvider(
  inner: ProductReferenceProvider,
  clock: ReferenceClock,
): ProductReferenceProvider {
  const cache = createReferenceCache(clock);

  return {
    async loadBrandPage(brand) {
      const key = `brand:${fold(brand)}`;
      const cached = cache.get<PageResult<ListedProduct[]>>(key);
      if (cached) return structuredClone(cached);
      const result = await inner.loadBrandPage(brand);
      return remember(cache, key, result);
    },
    async loadProductPage(product) {
      const key = `product:${fold(product.brand)}\n${fold(product.productName)}`;
      const cached = cache.get<PageResult<PagePotency>>(key);
      if (cached) return structuredClone(cached);
      const result = await inner.loadProductPage(product);
      return remember(cache, key, result);
    },
  };
}
