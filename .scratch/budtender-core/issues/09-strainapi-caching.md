# Does Milestone 1 cache StrainAPI responses, and for how long?

Type: grilling
Status: open
Blocked by:
Map: [Budtender core: Milestone 1](../map.md)

## Question

Given StrainAPI's lack of published limits and its unreliable cache headers (see [Is StrainAPI fit to be the Strain Reference provider?](01-strainapi-fitness.md)), does the `StrainReferenceProvider` for StrainAPI cache in Milestone 1, and if so:

- What is keyed (detail records by slug, search results by normalized query) and for how long.
- Whether "not found" is cached, and for how much shorter, given records are added roughly hourly.
- That "provider unavailable" is never cached.
- Whether the cache lives inside the provider or wraps it, so the fixture provider and tests stay simple.
