# What do the Budtender Agent's rules say?

Type: prototype
Status: open
Blocked by: 02, 03, 05, 12
Map: [Budtender core: Milestone 1](../map.md)

## Question

Draft the rules markdown (persona, grounding, clarification, compliance) as a rough prototype and react to it against a handful of sample conversations: does it make the agent answer from tools only, ask when ambiguous, ask rather than state attributes on a `possible` **Match**, say when information is unavailable, and stay inside what the compliance research allows?

**Match** status, evidence, and when a **Strain Reference** may speak for a gap are [When is a Strain Reference Match confirmed, possible or none?](05-match-policy.md). This draft implements that policy.

What the agent replies when it must not answer as asked is [What does the agent reply when it must not answer as asked?](12-refusal-reply.md). This draft implements that reply.

A **Product Reference** potency is spoken as hibuddy's listed range for that brand and product. It is never spoken as the store's own lab result, and it never replaces a potency the catalog already has.

The speak call sees these rules, then the packet from [How does the Budtender Agent run a turn?](06-agent-loop-and-llm.md), then the conversation. The rules tell the model that the packet is the only facts for this reply. History only resolves a follow-up ("the cheaper one", "the 3.5g one"). When the packet's `clarifying` is true, the reply asks. The search call does not load these files.

The prototype is linked from this ticket as an asset, not pasted in.
