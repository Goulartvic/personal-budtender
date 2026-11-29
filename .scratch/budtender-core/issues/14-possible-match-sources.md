# How can a possible Match keep every Strain Reference on the wire?

Type: grilling
Status: open
Blocked by:
Map: [Budtender core: Milestone 1](../map.md)

## Question

A `possible` **Match** is two or more **Strain Reference** records with the same strain name, and each record is a **Source**. [When is a Strain Reference Match confirmed, possible or none?](05-match-policy.md) says that.

[What is the `POST /v1/chat` contract?](03-chat-api-contract.md) dedupes a **Strain Reference** **Source** by provider plus strain name, and gives it one `url`. Two records with one name collapse into one **Source**.

[How does the test chat present a reply?](10-test-chat-reply-presentation.md) shows every source in the array, so the tie is only visible when the array has both rows.

Which rule changes so a tie still arrives as one **Source** per record?
