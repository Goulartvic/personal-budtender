import { createReferenceCache, REFERENCE_DAY_MS, REFERENCE_HOUR_MS, type ReferenceClock } from "../reference-cache/memory.js";
import { normalizeStrainName } from "./normalize.js";
import type { StrainDetail, StrainLookup, StrainReferenceProvider, StrainSearchHit } from "./provider.js";

function remember<T>(
  cache: ReturnType<typeof createReferenceCache>,
  key: string,
  result: StrainLookup<T>,
  intervalMs: number,
): StrainLookup<T> {
  if (result.status !== "bad_input") cache.set(key, structuredClone(result), intervalMs);
  return result;
}

export function cacheStrainReferenceProvider(
  inner: StrainReferenceProvider,
  clock: ReferenceClock,
): StrainReferenceProvider {
  const cache = createReferenceCache(clock);

  return {
    async searchStrains(query) {
      const key = `search:${normalizeStrainName(query)}`;
      const cached = cache.get<StrainLookup<StrainSearchHit[]>>(key);
      if (cached) return structuredClone(cached);
      const result = await inner.searchStrains(query);
      return remember(cache, key, result, REFERENCE_HOUR_MS);
    },
    async loadStrain(slug) {
      const key = `strain:${slug.trim()}`;
      const cached = cache.get<StrainLookup<StrainDetail>>(key);
      if (cached) return structuredClone(cached);
      const result = await inner.loadStrain(slug);
      const interval = result.status === "hit" ? REFERENCE_DAY_MS : REFERENCE_HOUR_MS;
      return remember(cache, key, result, interval);
    },
  };
}
