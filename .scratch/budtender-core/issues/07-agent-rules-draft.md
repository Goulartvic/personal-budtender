# What do the Budtender Agent's rules say?

Type: prototype
Status: resolved
Blocked by: 02, 03, 05, 12, 15
Map: [Budtender core: Milestone 1](../map.md)

## Question

Draft the rules markdown (persona, grounding, clarification, compliance) as a rough prototype and react to it against a handful of sample conversations: does it make the agent answer from tools only, ask when ambiguous, ask rather than state attributes on a `possible` **Match**, say when information is unavailable, and stay inside what the compliance research allows?

**Match** status, evidence, and when a **Strain Reference** may speak for a gap are [When is a Strain Reference Match confirmed, possible or none?](05-match-policy.md). This draft implements that policy.

What the agent replies when it must not answer as asked is [What does the agent reply when it must not answer as asked?](12-refusal-reply.md). This draft implements that reply.

A **Product Reference** potency is spoken as hibuddy's listed range for that brand and product. It is never spoken as the store's own lab result, and it never replaces a potency the catalog already has.

The persona is the counter voice from [How does the test chat present a reply?](10-test-chat-reply-presentation.md): warm and plain, contractions welcome. An **Effect** stays unsaid.

How a reply names an **Accessory** follows [How does a turn choose eligible Accessory fits?](15-accessory-fit-eligibility.md). This draft speaks only the **Accessories** that ticket puts in the packet, at the strength it allows.

The speak call sees these rules, then the packet from [How does the Budtender Agent run a turn?](06-agent-loop-and-llm.md), then the conversation. The rules tell the model that the packet is the only facts for this reply. History only resolves a follow-up ("the cheaper one", "the 3.5g one"). When the packet's `clarifying` is true, the reply asks. The search call does not load these files.

The prototype is linked from this ticket as an asset, not pasted in.

## Comments

The reply may state a deal the website is already running. Terpenes, potency, type, lineage, and aroma complete in order: the shop, then a **Product Reference**, then a **Strain Reference**. The customer does not pick a source, and the reply never names one. A comparison may contrast type and terpene profile. Shop terpene names stay first, and every name a later source adds is included. A closer **Product** is named only when the shop sells it, it shares indica-dominant or sativa-dominant type, and at least two other similarities hold. Those measures are: two shared terpene names, a non-THC cannabinoid within 2 points or overlapping, THC within 5 points or overlapping, a shared parent or the same strain name, the same product type, the same brand, the same size, and two shared aroma words. If several qualify, the one with the most matches is named, and a tie follows catalog order. **Accessories** render under the message, not in the reply. General education may explain an **Effect**. A **Product** is still not recommended for an **Effect**.

## Asset

[Agent rules prototype](../../../apps/test-chat/agent-rules.prototype.html). Open the file in a browser. The rule sections are on the left, in the order the speak call would load them. The buttons on the right are the sample conversations.

## Answer

The speak call loads five markdown files from `packages/platform/src/agent/rules/`, sorted by filename: persona, grounding, clarification, compliance, education. The search call does not load them. The prototype is the wording.

The packet is the only facts. History only picks which item ("the cheaper one", "the 3.5 g one"). A gap in potency, terpenes, type, lineage, or aroma is completed in order: the shop, then the **Product Reference**, then the **Strain Reference**. The shop's value stays. A later source adds only what was missing. Terpene names the shop listed stay first, and every name a later source adds is included. The reply states that completed fact once and never names StrainAPI or hibuddy. `supported` is stated plainly, `reported` only with that word, and `disputed` only as disagreement. A `possible` **Match** still asks which record and states none of its attributes. A fact that is still missing is said to be unavailable, without naming the lookup.

A closer **Product** is named only when the shop sells it, it shares indica-dominant or sativa-dominant type with the **Product** they asked about, and at least two of these are also true: two shared terpene names, a non-THC cannabinoid overlapping or within 2 points, THC overlapping or within 5 points, a shared parent or the same strain name, the same product type, the same brand, the same size, or two shared aroma words. A labelled indica or an indica-dominant hybrid counts as indica-dominant, and the same for sativa. A hybrid with no dominance does not. The qualifier with the most matches is named. A tie follows catalog order.

**Accessories** are not in the reply. They render in a section under the message, and that section stays hidden while the reply is asking which **Product**. A fit the packet left out stays unsaid.

A deal the website is already running is said in the packet's words. If they ask and none is listed, the reply says nothing is on deal. It does not invent one.

Alert, decline, and redirect stay as [What does the agent reply when it must not answer as asked?](12-refusal-reply.md), with two changes. A listed deal is not a decline. A question that only asks what a word means is education: terpenes as smell and flavour, indica and sativa with a general **Effect** that is not tied to a **Product**, concentrate types, and cannabinoids. "What helps with sleep?" stays a decline. An **Effect** is still not a reason to choose a **Product**.

This amends the speech in [When is a Strain Reference Match confirmed, possible or none?](05-match-policy.md), [How does the Budtender Agent run a turn?](06-agent-loop-and-llm.md), [How does the test chat present a reply?](10-test-chat-reply-presentation.md), [How does a hibuddy Product Reference fill a missing potency?](11-hibuddy-product-reference.md), [What does the agent reply when it must not answer as asked?](12-refusal-reply.md), and [How does a turn choose eligible Accessory fits?](15-accessory-fit-eligibility.md).

## Comments

[How does a later message confirm one record of a possible Match?](17-confirm-possible-match.md) amends the ask. A `possible` **Match** names each record by its index, in `slug` order, and states no attributes. A `confirmed` record is spoken under the rules already in this ticket.
