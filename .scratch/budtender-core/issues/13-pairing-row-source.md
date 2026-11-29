# Where does the pairing row get its Products?

Type: grilling
Status: open
Blocked by: 10
Map: [Budtender core: Milestone 1](../map.md)

## Question

Under a reply about one **Product**, the test chat shows other catalog **Products**: "Same strain", then "You may also like." [How does the test chat present a reply?](10-test-chat-reply-presentation.md) settled the row. It offers only **Products** the **Retailer** sells, it is absent while `clarifying` is true, and it does not say the strains are similar.

`POST /v1/chat` does not return those **Products**. The test chat talks to the Platform only over HTTP.

Where does the row get them, and which **Products** does it pick?
