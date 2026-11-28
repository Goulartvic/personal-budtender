# Is StrainAPI fit to be the Strain Reference provider?

Type: research
Status: resolved
Blocked by:
Map: [Budtender core: Milestone 1](../map.md)

## Question

What exactly does StrainAPI (`https://www.strainapi.com/docs/`) give the Budtender Agent, and where does it fall short? Specifically:

- The full detail-record shape from `GET /strains/{slug}`: which fields cover terpenes, aroma/flavour, type and indica/sativa percentages, and what the "evidence" and confidence states look like and mean.
- How `GET /search?q=` matches: exact, prefix, fuzzy? What comes back for misspellings, partial names and names shared by several records?
- Coverage of strains commonly sold in Canada (sample a handful of well-known Canadian licensed-producer strain names).
- Request limits, error and throttling behaviour, latency, update cadence.
- The required attribution wording and link, and any rule about showing its data to an LLM or in AI-generated answers.

Findings go to `.scratch/budtender-core/research/strainapi-fitness.md`, every claim cited to StrainAPI's own docs, terms or live responses.

## Answer

Yes, as an optional, caveated source; it is not reliable enough to depend on. [findings](../research/strainapi-fitness.md)

- Detail records (`/strains/{slug}`) carry terpenes, aroma, flavor, a free-text `type`, `indica_percent`/`sativa_percent`, THC/CBD as a value or range, and effects. They also carry a per-attribute `evidence` map: `supported`, `reported`, `disputed` or `insufficient_data`. Evidence states are detail-only, are not defined anywhere, and sometimes contradict the values (for example, evidence `reported` while the value is `null`).
- `/search?q=` is unranked, newest-first, substring full-text matching with no fuzzy tolerance. The exact "Blue Dream" record ranked 12th of 27, and misspellings return nothing. Budtender must match names itself; a search hit is never a Match.
- Coverage is thin for Canada: 797 records, all published since October 2026, US-weighted. Only Blue Dream exists out of 8 sampled names (Pink Kush, Ultra Sour, GMO, Wedding Cake, Jean Guy, Rockstar and MAC 1 are missing). Some records describe brands or product formats (Muha Meds, a distillate), not Strains.
- No numeric limits are published and no rate-limit headers were seen. Latency was 0.2–0.8 s. The live `Cache-Control: private, no-store` contradicts the docs. Caching is allowed by the terms; a full mirror is not.
- Attribution: "Data provided by StrainAPI", linked to https://www.strainapi.com/. There is no AI/LLM clause, but §9 and §20 forbid misrepresenting confidence and presenting derived conclusions as StrainAPI's statements.
