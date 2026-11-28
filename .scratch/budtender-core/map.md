# Budtender core: Milestone 1

Label: wayfinder:map

## Destination

A hand-off-ready spec (`.scratch/budtender-core/spec.md`, written with `/to-spec`) for **Milestone 1**: a customer message flows from the test chat through the Platform API (`POST /v1/chat`) to the **Budtender Agent**, which answers from the **Retailer** catalog, an optional hibuddy **Product Reference** when the catalog omitted potency, and an optional StrainAPI **Strain Reference** lookup, and the reply (with its sources) shows in the test chat. Building it happens after this map, not inside it.

## Notes

- **Domain**: Canadian cannabis retail. Vocabulary lives in `GLOSSARY.md`; use it (Product, Product Reference, Strain, Strain Reference, Effect, Match, Budtender Agent, Source).
- **Skills**: grilling tickets call `grilling` + `domain-modeling`; module and seam questions also call `codebase-design`; research tickets call `research`; when the frontier is empty, run `to-spec`.
- **Settled while charting** (not tickets):
  - pnpm workspace; only `packages/platform` (`@budtender/platform`) exists for now. `@budtender/widget` and `@budtender/tracking` are named, not created.
  - Test chat is a plain static `apps/test-chat/index.html`, not a package, and talks to the Platform only over HTTP.
  - Stack: Node 24, TypeScript, Hono, zod, vitest, tsx. No database in Milestone 1; the Retailer catalog is a JSON fixture.
  - LLM: OpenAI via the Vercel AI SDK (`ai` + `@ai-sdk/openai`), used only from `packages/platform/src/llm/`. No key exists yet: getting an OpenAI API key is a prerequisite for building, not for this map.
  - Agent rules live as versioned markdown in `packages/platform/src/agent/rules/`.
  - Strain Reference provider: **StrainAPI** (`https://www.strainapi.com/wp-json/strainapi/v1`, free, no key, commercial use allowed, attribution required when shown publicly, preserve its evidence/confidence states). It sits behind a `StrainReferenceProvider` interface with a fixture provider for tests.
  - Product Reference provider: **hibuddy** webpage lookups. The owner approved reading pages. There is no API access. One brand page, then one matching product page. It sits behind a `ProductReferenceProvider` interface with a fixture provider for tests. Live requests identify themselves.
  - API is stateless: the client sends conversation history each turn.
  - Utterance policy: Milestone 1 follows the federal Cannabis Act and Cannabis Regulations. A young person, for this policy, is someone under 18. The **Budtender Agent** may say selling information the law allows, including flavour, aroma, and brand-preference, when a tool returned it. Speech the Act or Regulations forbid stays unsaid, including a health or cosmetic benefit claim, a testimonial, a lifestyle association, youth-appealing content, a character depiction, an inducement, and a flavour promotion the regulations forbid. The reply carries no standing legal disclaimer. An **Effect** stays unsaid, including a **Strain Reference** effect tag, which [When is a Strain Reference Match confirmed, possible or none?](issues/05-match-policy.md) already requires. Whether quoting an **Effect** is legally required to be silent stays on the lawyer list in [the compliance research](research/canadian-chat-compliance.md).
- **Standing preferences**: no package or infrastructure that Milestone 1 doesn't need; the agent never states an attribute no tool returned, asks when ambiguous, and says so when it can't find reliable information.

## Decisions so far

<!-- one line per resolved ticket: [title](issues/NN-slug.md): gist -->
- [Is StrainAPI fit to be the Strain Reference provider?](issues/01-strainapi-fitness.md): Yes, as an optional, caveated source. Detail records have a per-attribute evidence map (supported/reported/disputed/insufficient_data). Search is unranked full-text with no fuzzy matching, so Budtender must match names itself. Only 1 of 8 sampled Canadian staples has a record. No published rate limits, so cache about 24 hours and never mirror. Attribution: "Data provided by StrainAPI", linked.
- [What is the `POST /v1/chat` contract?](issues/03-chat-api-contract.md): One JSON body, `retailerId` plus up to 20 alternating `user`/`assistant` messages. `200` returns `reply`, `clarifying`, deduped record-level **Sources**, and `warnings`. A StrainAPI failure or a hibuddy page-load failure is a warning on `200`. A model failure is `502`.
- [What does a Product look like in the Milestone 1 catalog fixture?](issues/04-catalog-fixture-shape.md): One Retailer, `demo` / "Demo Cannabis", and 9 Products. Required: `id`, `name`, `brand`, `category`, `size`, `priceCents`. Optional, omitted when unknown: `strainName`, `labelledType`, `lineage`, `potency`, `terpenes`. No Strain identifier and no breeder. `searchCatalog` filters by substring, category, labelled type, price, and size, and returns stored Products in fixture order.
- [How does a hibuddy Product Reference fill a missing potency?](issues/11-hibuddy-product-reference.md): Owner-approved webpage lookup, no API. Exact brand and product name. Fills only an omitted THC or CBD, and outranks StrainAPI on that gap. The Retailer's printed value stands. Cited as hibuddy's range and returned as a `product_reference` **Source**. A miss is silent. A failed page load warns `product_reference_unavailable`. Demo fill is Pure Sunfarms Pink Rhino, potency omitted. Caching follows the StrainAPI cache ticket.
- [When is a Strain Reference Match confirmed, possible or none?](issues/05-match-policy.md): `confirmed` is one **Strain Reference** with the same strain name, word order fixed. `possible` is a tie, and the agent asks which record. Brand, product name, and size identify a **Product** in any order. A **Strain Reference** speaks only as general strain information, and only for a gap the chosen **Product**, and for potency the **Product Reference**, left empty. An **Effect** is left unsaid.
- [What may a Canadian cannabis retailer's chat say?](issues/02-canadian-chat-compliance.md): Federal law only. The chat is promotion, so it may state only factual, tool-returned, informational or brand-preference content behind the Retailer's age gate. No health or cosmetic claims (even hedged), predicted effects, lifestyle, testimonials, youth appeal, inducements or misleading attributes. Eight questions are left for counsel; provincial rules are a later effort.
- [How does the Budtender Agent run a turn?](issues/06-agent-loop-and-llm.md): Code names a **Product** from the latest message, or a search call (`searchCatalog` only, 3 steps) lands on `product`, `list`, or `strain`. Code builds a sayable packet. A second call writes the reply from the rules and that packet. `gpt-6.1-terra`. A model failure is `agent_unavailable`. A provider failure stays a warning. `runTurn` returns the chat success body.

## Not yet specified

- **Local dev wiring**: env vars, scripts, CORS between the test chat and the API. Likely settled directly in the spec.

## Out of scope

- **Leafly integration**: replaced by StrainAPI. Leafly's Strain Data API is partner-only and its Terms of Use forbid scripted queries and scraping. Could return later as a second provider behind the same interface, as a fresh effort.
- **Broader Canadian Strain Reference coverage**: StrainAPI holds only 1 of 8 sampled Canadian staples ([Is StrainAPI fit to be the Strain Reference provider?](issues/01-strainapi-fitness.md)). Milestone 1 accepts that: a missing record means the agent says the information isn't available. Adding or curating another source is a separate effort.
- **`@budtender/widget` and `@budtender/tracking`**: their own efforts; Milestone 1 only keeps the seams open for them.
- **Persistence and real catalog ingestion** (database, POS integrations).
- **Auth and multi-Retailer accounts.**
- **Analytics** beyond answering a customer turn. The hibuddy **Product Reference** is inside Milestone 1.
- **Deployment and hosting.**
- **Building Milestone 1**: follows the spec this map produces.
- **Age-gate implementation**: the **Retailer** already keeps the chat where a young person cannot reach it. This policy only covers a reply once the conversation itself signals age.
- **Promotional record-keeping**, including how long chat logs are kept.
- **Whether Budtender is a disseminator** under the Cannabis Act. That exposure sits with counsel. This policy still follows the speech the Act allows a **Retailer**.
- **Lawyer sign-off** of the utterance policy. Open legal questions are listed for counsel; counsel does not close this map.
- **Provincial retail speech rules** (Ontario, British Columbia, Alberta, and the rest). Milestone 1 follows federal law. Province-specific reply rules are a later effort.
