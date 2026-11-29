# How does the test chat present a reply?

Type: prototype
Status: open
Blocked by:
Map: [Budtender core: Milestone 1](../map.md)

## Question

Given the response from [What is the `POST /v1/chat` contract?](03-chat-api-contract.md), how does `apps/test-chat/index.html` show a turn?

- A **Product** **Source** and a **Strain Reference** **Source** look different. The Strain Reference shows its **Match** status (`confirmed` or `possible`), and the StrainAPI attribution ("Data provided by StrainAPI", linked).
- A `clarifying` reply is visibly a question back to the customer, including when `sources` is non-empty.
- `warnings` of `strain_reference_unavailable` are visible as a failure, distinct from a reply that simply has no Strain Reference **Source**.
- Each error code (`invalid_request`, `unknown_retailer`, `agent_unavailable`, `internal_error`) has customer-facing copy. The Platform's `message` stays developer-facing.

The prototype is a rough static page linked from this ticket, not pasted in.
