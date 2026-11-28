# Budtender core: Milestone 1

Label: wayfinder:map

## Destination

A hand-off-ready spec (`.scratch/budtender-core/spec.md`, written with `/to-spec`) for **Milestone 1**: a customer message flows from the test chat through the Platform API (`POST /v1/chat`) to the **Budtender Agent**, which answers from the **Retailer** catalog and an optional StrainAPI **Strain Reference** lookup, and the reply (with its sources) shows in the test chat. Building it happens after this map, not inside it.

## Notes

- **Domain**: Canadian cannabis retail. Vocabulary lives in `GLOSSARY.md`; use it (Product, Strain, Strain Reference, Match, Budtender Agent).
- **Skills**: grilling tickets call `grilling` + `domain-modeling`; module and seam questions also call `codebase-design`; research tickets call `research`; when the frontier is empty, run `to-spec`.
- **Settled while charting** (not tickets):
  - pnpm workspace; only `packages/platform` (`@budtender/platform`) exists for now. `@budtender/widget` and `@budtender/tracking` are named, not created.
  - Test chat is a plain static `apps/test-chat/index.html`, not a package, and talks to the Platform only over HTTP.
  - Stack: Node 24, TypeScript, Hono, zod, vitest, tsx. No database in Milestone 1; the Retailer catalog is a JSON fixture.
  - LLM: OpenAI via the Vercel AI SDK (`ai` + `@ai-sdk/openai`), used only from `packages/platform/src/llm/`. No key exists yet: getting an OpenAI API key is a prerequisite for building, not for this map.
  - Agent rules live as versioned markdown in `packages/platform/src/agent/rules/`.
  - Strain Reference provider: **StrainAPI** (`https://www.strainapi.com/wp-json/strainapi/v1`, free, no key, commercial use allowed, attribution required when shown publicly, preserve its evidence/confidence states). It sits behind a `StrainReferenceProvider` interface with a fixture provider for tests.
  - API is stateless: the client sends conversation history each turn.
- **Standing preferences**: no package or infrastructure that Milestone 1 doesn't need; the agent never states an attribute no tool returned, asks when ambiguous, and says so when it can't find reliable information.

## Decisions so far

<!-- one line per resolved ticket: [title](issues/NN-slug.md): gist -->
- [Is StrainAPI fit to be the Strain Reference provider?](issues/01-strainapi-fitness.md): Yes, as an optional, caveated source. Detail records have a per-attribute evidence map (supported/reported/disputed/insufficient_data). Search is unranked full-text with no fuzzy matching, so Budtender must match names itself. Only 1 of 8 sampled Canadian staples has a record. No published rate limits, so cache about 24 hours and never mirror. Attribution: "Data provided by StrainAPI", linked.

## Not yet specified

- **How the test chat shows sources**: how Retailer facts and StrainAPI facts (with attribution) look different in the reply. Waits on the chat API contract.
- **Off-topic, medical and age-related messages**: what the agent does when asked for medical advice, about non-cannabis topics, or by someone signalling they're underage. Waits on the compliance research; may fold into the rules prototype.
- **Linking a Product to a Strain beyond its name**: whether the catalog fixture carries a Strain identifier, lineage or producer to make Matches stronger.
- **Local dev wiring**: env vars, scripts, CORS between the test chat and the API. Likely settled directly in the spec.

## Out of scope

- **Leafly integration**: replaced by StrainAPI. Leafly's Strain Data API is partner-only and its Terms of Use forbid scripted queries and scraping. Could return later as a second provider behind the same interface, as a fresh effort.
- **Broader Canadian Strain Reference coverage**: StrainAPI holds only 1 of 8 sampled Canadian staples ([Is StrainAPI fit to be the Strain Reference provider?](issues/01-strainapi-fitness.md)). Milestone 1 accepts that: a missing record means the agent says the information isn't available. Adding or curating another source is a separate effort.
- **`@budtender/widget` and `@budtender/tracking`**: their own efforts; Milestone 1 only keeps the seams open for them.
- **Persistence and real catalog ingestion** (database, POS integrations).
- **Auth and multi-Retailer accounts.**
- **Analytics and product intelligence** beyond the Milestone 1 Strain Reference lookup.
- **Deployment and hosting.**
- **Building Milestone 1**: follows the spec this map produces.
