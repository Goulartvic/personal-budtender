# How does the Budtender Agent run a turn?

Type: grilling
Status: claimed
Blocked by: 03
Map: [Budtender core: Milestone 1](../map.md)

## Question

What is the shape of one Budtender Agent turn, and where are its seams?

- Which OpenAI model, and the generation settings (temperature, max tool steps, token limits).
- Tool-calling flow: `searchCatalog` and `lookupStrain`, whether the agent may call both, how many times. What `searchCatalog` filters on, and the Product it returns, is [What does a Product look like in the Milestone 1 catalog fixture?](04-catalog-fixture-shape.md). Which **Product** a customer's phrase names, and when a **Match** is `confirmed`, `possible`, or `none`, is [When is a Strain Reference Match confirmed, possible or none?](05-match-policy.md). This ticket decides how a turn calls the tools, not those rules.
- How the rules markdown becomes the system prompt.
- The module boundary between `agent/`, `llm/`, `catalog/` and `strains/`: what each exposes, so the LLM SDK and StrainAPI stay swappable and testable.
- What the agent returns to the API layer when a tool or the LLM fails.
