# How does Milestone 1 prove the agent doesn't invent attributes?

Type: grilling
Status: open
Blocked by: 06, 07
Map: [Budtender core: Milestone 1](../map.md)

## Question

What automated checks ship with Milestone 1 to show the Budtender Agent stays grounded?

- Deterministic tests with a fake LLM and the fixture providers (wiring, source tagging, failure paths).
- A small set of scripted conversations run against the real model (invented attribute, ambiguous Strain, unavailable StrainAPI, medical question), and how their pass/fail is judged.
- Which of these run on every change and which run on demand (cost, flakiness).
