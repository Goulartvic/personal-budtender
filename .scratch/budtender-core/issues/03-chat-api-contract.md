# What is the `POST /v1/chat` contract?

Type: grilling
Status: resolved
Blocked by:
Map: [Budtender core: Milestone 1](../map.md)

## Question

What does a request to `POST /v1/chat` carry, and what does the response return, such that the test chat and later `@budtender/widget` can both use it unchanged?

- Request: message, conversation history format, how the Retailer is identified (even if there is only one fixture Retailer).
- Response: reply text, the sources behind it (Retailer vs Strain Reference, Match status, StrainAPI attribution), and whether the agent is asking a clarifying question.
- Error and degraded states: LLM down, StrainAPI down, invalid input.
- Streaming or a single JSON response for Milestone 1.

## Answer

One JSON response per turn. Schemas are zod in `packages/platform/src/api/`. There is no shared contract package. Unknown request keys are stripped. The response body has exactly four fields.

**Request.** `retailerId` plus `messages`.

- `retailerId`: trimmed, non-empty, at most 64 characters, matched exactly against the fixture.
- `messages`: 1 to 20 entries of `{ role: "user" | "assistant", content: string }`. Roles alternate. The first may be either role, so a client can send the most recent window of a longer conversation. The last is `user`. There is no `system` role and no session id.
- Each `content` is trimmed, then required to be non-empty and at most 2,000 characters.

**Success (`200`).** `{ reply, clarifying, sources, warnings }`.

- `reply` is a non-empty string. An empty model result is `502` `agent_unavailable`.
- `clarifying` is a boolean the agent sets. It may be `true` while `sources` is non-empty. How the agent sets it is [How does the Budtender Agent run a turn?](06-agent-loop-and-llm.md).
- `sources` lists each **Source** once, in first-seen order. A `none` **Match** is omitted. A **Product** **Source** is `{ kind: "retailer", productId, productName }`, deduped by `productId`. A **Strain Reference** **Source** is `{ kind: "strain_reference", provider, strainName, url, match, evidence, attribution }`, deduped by `provider` plus `strainName`. `url` may be `null`. `match` is `confirmed` or `possible`. `evidence` maps attribute names to `supported`, `reported`, `disputed`, or `insufficient_data`, and may be empty. `attribution` is `{ text: "Data provided by StrainAPI", url: "https://www.strainapi.com/" }`. `provider` is a non-empty string; the StrainAPI provider sends `"strainapi"`. A **Product Reference** **Source** is defined in [How does a hibuddy Product Reference fill a missing potency?](11-hibuddy-product-reference.md).
- `warnings` is always present, one entry per `code`. Milestone 1 emits `{ code: "strain_reference_unavailable" }` when a StrainAPI lookup fails, and `{ code: "product_reference_unavailable" }` when a hibuddy page load fails. A missing record adds neither a **Source** nor a warning. Lookups that succeeded in that turn stay in `sources`.

**Errors.** `{ error: { code, message, details? } }`. `message` is for developers. A failure response has no `reply`.

- `400` `invalid_request`: validation fails. `details` is `{ path, message }[]` with dot-separated paths (`messages.1.content`). Other codes omit `details`.
- `404` `unknown_retailer`: `retailerId` is not in the fixture.
- `502` `agent_unavailable`: the model call fails, times out, or returns an empty reply.
- `500` `internal_error`: anything else.

## Comments

[Where does the pairing row get its Products?](13-pairing-row-source.md) adds optional `offers` on the `200` body. The four fields above stay as this ticket decided them.

[How can a possible Match keep every Strain Reference on the wire?](14-possible-match-sources.md) adds a required `slug` on a **Strain Reference** **Source** and dedupes by provider plus `slug`. A shared strain name keeps one **Source** per record.

