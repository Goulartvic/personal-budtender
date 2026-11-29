# How does the Budtender Agent run a turn?

Type: grilling
Status: resolved
Blocked by: 03
Map: [Budtender core: Milestone 1](../map.md)

## Question

What is the shape of one Budtender Agent turn, and where are its seams?

- Which OpenAI model, and the generation settings (temperature, max tool steps, token limits).
- Tool-calling flow: `searchCatalog` and `lookupStrain`, whether the agent may call both, how many times. What `searchCatalog` filters on, and the Product it returns, is [What does a Product look like in the Milestone 1 catalog fixture?](04-catalog-fixture-shape.md). Which **Product** a customer's phrase names, and when a **Match** is `confirmed`, `possible`, or `none`, is [When is a Strain Reference Match confirmed, possible or none?](05-match-policy.md). This ticket decides how a turn calls the tools, not those rules.
- How the rules markdown becomes the system prompt.
- The module boundary between `agent/`, `llm/`, `catalog/` and `strains/`: what each exposes, so the LLM SDK and StrainAPI stay swappable and testable.
- What the agent returns to the API layer when a tool or the LLM fails.

## Answer

Code runs the policy. The model does the language, in at most two calls. `runTurn` returns `{ reply, clarifying, sources, warnings }`. A failed model call throws a typed error the API maps to `502` `agent_unavailable`. A provider failure stays a warning on a successful reply.

### Before the agent

The API loads `packages/platform/src/catalog/fixture.json` through `loadFixture`. A missing `retailerId` is `404` `unknown_retailer`. `runTurn` receives that **Retailer**'s name, its products, and the messages. It takes no file path.

### Landing

The search call runs on every turn, before the naming rule loads a **Product** and before any reference lookup. Its system prompt is code in `agent/`, outside `rules/`. It tells the model which landing to choose, and to call `searchCatalog` only for `product`, `list`, or `strain`. The voice rules are not on this call. The `llm` module validates the final answer as one of:

- `{ intent: "alert", reasons: ("under_age" | "for_minor" | "resale" | "skip_age_check")[] }`
- `{ intent: "decline" | "redirect" | "product" | "list" | "strain", strainName?: string }`

`strainName` is required for `strain`. An `alert` requires a non-empty `reasons` list drawn from those four. A missing or invalid answer, including using all 3 steps without one, is `agent_unavailable`.

- `alert`: the latest message says the customer is under 19, the cannabis is for someone under 19, they intend to resell it, or they want the age check skipped. This landing wins over a shopping question, a decline, or small talk in the same message. A past age is not an alert. The words are [What does the agent reply when it must not answer as asked?](12-refusal-reply.md).
- `decline`: the ask is a forbidden purpose, and removing that purpose leaves no shopping question. The words are [What does the agent reply when it must not answer as asked?](12-refusal-reply.md).
- `redirect`: the message is not cannabis shopping, and it holds no shopping question. A cannabis question the catalog cannot fill is `product` or `list`, then the empty result below, not a `redirect`. The words are [What does the agent reply when it must not answer as asked?](12-refusal-reply.md).
- `product`: the customer is asking about **Products** the store sells. A bare strain name the catalog sells is `product`, so "Pink Kush" asks which **Product**. A shopping question that still stands beside a forbidden purpose or an off-topic remark is `product`, `list`, or `strain`.
- `list`: the customer asked for a set.
- `strain`: the customer asked about a **Strain** in general. Search hits are not **Sources**.

An `alert`, `decline`, or `redirect` calls no tool. Code drops any tool results. The packet is `retailerName`, `intent`, `clarifying: false`, and empty `warnings`, plus `reasons` on an `alert`. No **Products**, no reference lookups, no **Accessory** resolution, and no **Sources**. The speak call still runs.

For `product`, `list`, and `strain`, code then applies the settled naming rule to the latest user message. When that rule finds one or more **Products**, including every size of a brand and name when the phrase states no size, the landing is `product`, those **Products** are used, and tool results are dropped.

When the naming rule finds nothing, **Products** from the tool are the union of the results, by `id`, first-seen. Invalid filters count as a step, and the error goes back to the model.

### What the speak call sees

Code builds one JSON packet. The speak call sees that packet, never a raw provider record. The packet carries `retailerName`, `intent`, `clarifying`, and `warnings`. An `alert`, `decline`, or `redirect` packet is the one in Landing, and the branches below do not run.

**One Product.** The packet includes that **Product**'s stored fields. A **Product Reference** lookup runs only when THC, CBD, or both are omitted, including when the question is only about price. A hit adds the filled potency and the hibuddy attribution. A miss adds nothing. A failed page load adds `product_reference_unavailable` and leaves the gap empty. A **Strain Reference** lookup runs only when the **Product** has a `strainName`. Pink Rhino has none, so there is no call, no **Match**, and no strain **Source**. A `confirmed` **Match** adds only the gap-fills the match policy allows to be said. An **Effect**, description prose, an empty value, and `insufficient_data` stay out. A `possible` **Match** adds record names and urls only, keeps the **Product**'s stored fields, and sets `clarifying` to true. A `none` **Match** is `{ match: "none" }` and is not a **Source**. One provider failing still lets the other lookup finish. A sentence that names one **Product** stays on that **Product**: "Is Pure Sunfarms Pink Rhino 3.5g like Blue Dream?" answers from Pink Rhino's packet alone.

**Several Products.** `clarifying` is true. Reference lookups do not run. The packet keeps identity only: brand, name, category, size, labelled type, and strain name when present. Price, potency, terpenes, and lineage stay out. Each **Product** is still a retailer **Source**.

**List.** `clarifying` is false. The packet is the stored **Products** in search order. Reference lookups do not run. An omitted potency stays omitted.

**Strain.** Code runs the **Match** on `strainName`. `confirmed` puts every sayable attribute in the packet, including THC, CBD, and terpenes under the evidence rules, and no **Product**. `possible` is names and urls only, with `clarifying` true. `none` is `{ match: "none" }` and no **Source**. An unavailable provider is the warning and no **Match** object.

**Empty product or list.** No **Products**, `clarifying` false, and the speak call still runs.

**Sources**, first-seen: **Products** in packet order, then a **Product Reference** if one was retrieved, then **Strain Reference** records in the order the match function returned them.

### Speak call

Both calls use `gpt-6.1-terra` through `@ai-sdk/openai`. That provider uses the Responses API. The settings live in the OpenAI adapter.

- Search: reasoning effort `low`, no temperature, parallel tool calls off, at most 3 steps, max output 1024 tokens, 20 second timeout. Text other than the final answer is discarded.
- Speak: reasoning effort `none`, temperature 0.2, no tools, max output 1024 tokens, 20 second timeout.

The speak system prompt is every `*.md` file in `packages/platform/src/agent/rules/`, sorted by filename and joined by a blank line, then a second system message containing the packet JSON. An empty rules directory still speaks. The conversation `messages` follow. Both calls see that same array.

`reply` is the model's text, unchanged. Code does not read it for claims or **Sources**. `clarifying`, `sources`, and `warnings` are the ones code already decided. An empty, failed, or timed-out model call is `agent_unavailable`.

The words that tell the model to treat this packet as the only facts for this reply, and to use history only to resolve a follow-up, belong to [What do the Budtender Agent's rules say?](07-agent-rules-draft.md). What the reply says for an `alert`, a `decline`, or a `redirect`, and beside a shopping answer that still stands, is [What does the agent reply when it must not answer as asked?](12-refusal-reply.md). The speak call still produces that text.

### Seams

- `catalog/` exports `loadFixture` and `searchCatalog(products, filters)`. One fixture, so there is no catalog-provider seam. Tests pass documents into `searchCatalog`.
- `llm/` is the only module that imports `ai` and `@ai-sdk/openai`. It exports the search call and the speak call. Tests pass a fake. Two adapters make this a real seam.
- `strains/` exports one match function over a `StrainReferenceProvider` port. StrainAPI in production, the fixture provider in tests. The function applies the settled name rule and returns the status, the records, and a warning when the provider fails.
- `product-references/` exports one lookup over a `ProductReferenceProvider` port. hibuddy in production, a fixture in tests.
- `agent/runTurn` is the module the API calls.

## Comments

Attaching **Accessories** on a turn is [How does a turn choose eligible Accessory fits?](15-accessory-fit-eligibility.md). That ticket amends the packet and the **Source** order. It leaves `clarifying` as this ticket decided it.

[What does the agent reply when it must not answer as asked?](12-refusal-reply.md) amends Landing. The search call runs first and may return `alert`, `decline`, or `redirect`. Those three skip **Accessory** resolution.

[What do the Budtender Agent's rules say?](07-agent-rules-draft.md) amends the speak call. A comparison may use the other **Product** when it is in the packet. The reply does not name **Accessories**. They render under the message.

[Where does the pairing row get its Products?](13-pairing-row-source.md) adds `offers` on `runTurn` for one **Product** when `clarifying` is false. `catalog/` exports `selectOffers`. The speak packet and **Sources** stay as this ticket decided them.

[How can a possible Match keep every Strain Reference on the wire?](14-possible-match-sources.md) copies `slug` onto the **Strain Reference** **Source** from the record. The speak packet for a `possible` **Match** stays names and urls.

[How does a later message confirm one record of a possible Match?](17-confirm-possible-match.md) amends the `possible` packet and the walk. Tied records are sorted by `slug`. The packet adds a 1-based `index`. A later message may confirm one record, and a follow-up that names no new **Product** or strain keeps that **Product** or strain question in view. The naming rule still resolves a **Product** from the message that named it.
