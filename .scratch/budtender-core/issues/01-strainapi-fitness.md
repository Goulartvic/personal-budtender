# Is StrainAPI fit to be the Strain Reference provider?

Type: research
Status: claimed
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
