# How can a possible Match keep every Strain Reference on the wire?

Type: grilling
Status: resolved
Blocked by:
Map: [Budtender core: Milestone 1](../map.md)

## Question

A `possible` **Match** is two or more **Strain Reference** records with the same strain name, and each record is a **Source**. [When is a Strain Reference Match confirmed, possible or none?](05-match-policy.md) says that.

[What is the `POST /v1/chat` contract?](03-chat-api-contract.md) dedupes a **Strain Reference** **Source** by provider plus strain name, and gives it one `url`. Two records with one name collapse into one **Source**.

[How does the test chat present a reply?](10-test-chat-reply-presentation.md) shows every source in the array, so the tie is only visible when the array has both rows.

Which rule changes so a tie still arrives as one **Source** per record?

## Answer

The chat contract changes. [When is a Strain Reference Match confirmed, possible or none?](05-match-policy.md) and [How does the test chat present a reply?](10-test-chat-reply-presentation.md) stay as they are.

A **Strain Reference** **Source** is one record:

`{ kind: "strain_reference", provider, slug, strainName, url, match, evidence, attribution }`

`slug` is trimmed, non-empty, and at most 200 characters. Dedupe is provider plus `slug`, for `confirmed` and `possible`, in the order the match function returned the records. `url` may be null. Every tied record is included.

Code copies `slug` from the record onto the **Source**. The speak packet for a `possible` **Match** remains names and urls. The test chat still labels each footnote with the strain name and links the `url`.

Two fixture records of one name are two `strain_reference` **Sources**. That is the count [How does Milestone 1 prove the agent doesn't invent attributes?](08-grounding-checks.md) left open.

How a later message confirms one record of the tie is [How does a later message confirm one record of a possible Match?](17-confirm-possible-match.md).

## Comments

[How does a later message confirm one record of a possible Match?](17-confirm-possible-match.md) sorts a tie by `slug` before that order is used. The speak packet for a `possible` **Match** adds a 1-based `index` beside the name and `url`.
