# How does the Budtender Agent run a turn?

Type: grilling
Status: open
Blocked by: 03
Map: [Budtender core: Milestone 1](../map.md)

## Question

What is the shape of one Budtender Agent turn, and where are its seams?

- Which OpenAI model, and the generation settings (temperature, max tool steps, token limits).
- Tool-calling flow: `searchCatalog` and `lookupStrain`, whether the agent may call both, how many times.
- How the rules markdown becomes the system prompt.
- The module boundary between `agent/`, `llm/`, `catalog/` and `strains/`: what each exposes, so the LLM SDK and StrainAPI stay swappable and testable.
- What the agent returns to the API layer when a tool or the LLM fails.
