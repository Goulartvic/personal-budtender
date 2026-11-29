# How does a later message confirm one record of a possible Match?

Type: grilling
Status: resolved
Blocked by:
Map: [Budtender core: Milestone 1](../map.md)

## Question

A `possible` **Match** asks which record and states none of that record's attributes. [How can a possible Match keep every Strain Reference on the wire?](14-possible-match-sources.md) puts every tied **Strain Reference** in `sources`, one per `slug`. The speak packet for that turn is names and urls only. The test chat shows two footnotes with the same strain name, each linking its `url`.

The next request is still message text. [When is a Strain Reference Match confirmed, possible or none?](05-match-policy.md) compares the strain name, so "the first one" still ties `blue-dream` and `blue-dream-2`.

What does a later message have to carry, and what does that turn do, so one of those records becomes the `confirmed` **Match**?

## Answer

A later message confirms one record of a `possible` **Match** by pointing at exactly one of the tied **Strain Reference** records. The strain name still ties. Code checks the pointer. The request stays message text.

Tied records are ordered by `slug`, ascending, after the provider-plus-`slug` dedupe. That order is the match function's order, the **Source** order, and the footnote order. `blue-dream` comes before `blue-dream-2`.

### The ask

A `possible` **Match** asks which record and states none of that record's attributes. The speak packet is names, urls, and a 1-based `index`. The rules name each record by that index: the first, then the second. The footnotes follow the same order, still labelled with the strain name and linked by `url`. "the first one" is the first row.

The message that puts a **Product** or strain question in view runs the ordinary **Match**. A pointer inside that same message does not confirm. The reply asks.

### What the later message carries

A later user message confirms one record when all of these hold:

- The latest message is not an `alert`, a `decline`, or a `redirect`.
- A **Product** or strain question is in view, and this message does not name a different **Product** or a different strain.
- A fresh **Match** on that strain name is `possible`.
- The message points at exactly one of those records.

A pointer is one of these:

- An ordinal in range. A whole-number token from `1` through the length of the list, or the phrase `the first one`, `the second one`, `the third one`, and the same shape with the ordinal word for each later index. `the first one's THC` counts. `3.5` does not. `first` alone, `1st`, and `#1` do not.
- That record's `slug` as a whole token, hyphen included, compared without case. `Blue-Dream-2` matches `blue-dream-2`. The strain name Blue Dream does not. `blue-dream` does not match inside `blue-dream-2`.
- That record's `url` contained in the message. One trailing slash may be present on either side and still match.

Two pointers leave the **Match** `possible`, including two that land on the same record. An ordinal past the end of the list does too. The reply asks again, by index, and states no attributes.

### What that turn does

The **Match** is `confirmed` for that one record. The packet, the speech, and the evidence rules are the ones already settled for a `confirmed` **Match**. `clarifying` is false. **Sources** include that one **Strain Reference** with `match: "confirmed"`. The chosen record is loaded the same way a one-record `confirmed` **Match** is loaded. A provider failure stays `strain_reference_unavailable`, and that turn does not confirm.

A message that is only the pointer answers the previous question. The speak call sees the history. Any other words are the question this turn answers. "the first one's THC?" confirms the first record and answers THC.

One **Product** stays that **Product**. Its stored fields stay. A **Product Reference** still fills an omitted potency. `offers` follow the settled rule, because `clarifying` is false. **Accessories** follow the settled fit rules. A strain question with no **Product** stays a strain question.

### What stays in view

The **Product** or strain question stays in view until a later user message names another **Product** or another strain. A follow-up that names neither leaves it in view.

Code recovers a **Product** with the naming rule, walking back through this request's user messages. A strain question with no **Product** takes its strain name from the current landing, which reads the history. A landing with no **Product** and no strain name confirms nothing.

A pointer counts only after the message that put the current **Product** or strain question in view. An earlier pointer stays behind. Naming the same **Product** or the same strain again keeps the current one. Naming a different **Product** or a different strain starts a new **Match**. Coming back to Blue Dream after Pink Kush asks which record again when the name still ties.

While the **Match** is `possible`, a follow-up with no pointer stays `possible`, keeps the **Product** when there is one, and asks again. "What's the lineage of the Cedar Co Blue Dream 3.5g?", then "And the terpenes?", then "the first one" confirms one record for that **Product**.

After a hit, a follow-up that stays on that **Product** or strain question, and does not point at a different record, keeps that `confirmed` record. "And the terpenes?" answers from it. "the second one" confirms the other record.

An `alert`, a `decline`, or a `redirect` confirms nothing on that turn. It names no new **Product** or strain, so the one in view is unchanged for a later message.

A fresh lookup that no longer includes the chosen `slug` stays `possible` and asks again. A name that now belongs to one record is `confirmed` by that name.

Several **Products**, a list, a `none` **Match**, and a **Match** already `confirmed` because one record has the name keep the turns already settled. An ordinal confirms a **Strain Reference** on a `possible` **Match**. It does not choose among **Products**.

The API stays stateless. Code reapplies the latest pointer that still counts, from the user messages in this request.

This amends the tie order in [How can a possible Match keep every Strain Reference on the wire?](14-possible-match-sources.md), the `possible` packet and the naming walk in [How does the Budtender Agent run a turn?](06-agent-loop-and-llm.md), the ask in [What do the Budtender Agent's rules say?](07-agent-rules-draft.md), and when a **Match** becomes `confirmed` in [When is a Strain Reference Match confirmed, possible or none?](05-match-policy.md). Footnote order follows in [How does the test chat present a reply?](10-test-chat-reply-presentation.md). The confirming turn and the held follow-up are asserted with the other `runTurn` cases in [How does Milestone 1 prove the agent doesn't invent attributes?](08-grounding-checks.md).
