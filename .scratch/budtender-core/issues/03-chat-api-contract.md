# What is the `POST /v1/chat` contract?

Type: grilling
Status: open
Blocked by:
Map: [Budtender core: Milestone 1](../map.md)

## Question

What does a request to `POST /v1/chat` carry, and what does the response return, such that the test chat and later `@budtender/widget` can both use it unchanged?

- Request: message, conversation history format, how the Retailer is identified (even if there is only one fixture Retailer).
- Response: reply text, the sources behind it (Retailer vs Strain Reference, Match status, StrainAPI attribution), and whether the agent is asking a clarifying question.
- Error and degraded states: LLM down, StrainAPI down, invalid input.
- Streaming or a single JSON response for Milestone 1.
