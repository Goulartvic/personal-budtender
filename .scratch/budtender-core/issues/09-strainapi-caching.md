# Does Milestone 1 cache StrainAPI responses, and for how long?

Type: grilling
Status: resolved
Blocked by:
Map: [Budtender core: Milestone 1](../map.md)

## Question

Given StrainAPI's lack of published limits and its unreliable cache headers (see [Is StrainAPI fit to be the Strain Reference provider?](01-strainapi-fitness.md)), does the `StrainReferenceProvider` for StrainAPI cache in Milestone 1, and if so:

- What is keyed (detail records by slug, search results by normalized query) and for how long.
- Whether "not found" is cached, and for how much shorter, given records are added roughly hourly.
- That "provider unavailable" is never cached.
- Whether the cache lives inside the provider or wraps it, so the fixture provider and tests stay simple.

hibuddy brand pages and product pages follow this same decision ([How does a hibuddy Product Reference fill a missing potency?](11-hibuddy-product-reference.md)). A miss (no brand page, no exact name, or no THC/CBD) is the "not found" case. A failed page load is "provider unavailable" and is never cached.

## Answer

Yes. Milestone 1 keeps a process-memory cache. A restart drops it. The fixture providers carry no cache.

Composition wraps the live Strain Reference provider and the live Product Reference provider. Each wrapper is an adapter of the same port and keeps that provider's own map. Callers pass no cache arguments. A cached result has the same shape as a fresh one: a cached miss stays a completed miss, and an unavailable call stays the warning path.

One shared module holds the clock and the two intervals. Its interface is get, set, and expiry. The strain wrapper and the hibuddy wrapper each choose the key and the interval. Wrapper tests supply the clock.

A Strain Reference detail record is kept for 24 hours, keyed by slug. Every other completed lookup is kept for 1 hour:

- A StrainAPI search, hit or miss, keyed by the strain name under the Match normalization (case, whitespace, punctuation).
- An unknown strain slug, keyed by slug.
- A hibuddy brand page, hit or miss, keyed by the brand, trimmed and case-folded.
- A hibuddy product page, with or without potency, keyed by the brand plus the product name, trimmed and case-folded.

A bad-input result, such as a strain query shorter than two characters, leaves the map unchanged. An unavailable result does too. Expiry is the only eviction. Two turns in flight for the same key may both reach the provider. A missing or expired key waits for that call, and a completed lookup is then stored.
