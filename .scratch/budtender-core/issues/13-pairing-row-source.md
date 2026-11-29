# Where does the pairing row get its Products?

Type: grilling
Status: resolved
Blocked by: 10
Map: [Budtender core: Milestone 1](../map.md)

## Question

Under a reply about one **Product**, the test chat shows other catalog **Products**: "Same strain", then "You may also like." [How does the test chat present a reply?](10-test-chat-reply-presentation.md) settled the row. It offers only **Products** the **Retailer** sells, it is absent while `clarifying` is true, and it does not say the strains are similar.

`POST /v1/chat` does not return those **Products**. The test chat talks to the Platform only over HTTP.

Where does the row get them, and which **Products** does it pick?

## Answer

Platform code selects the tray. The test chat renders `offers` from `POST /v1/chat`. The lead ("Want anything with that?") and the labels ("Same strain", then "You may also like") stay as [How does the test chat present a reply?](10-test-chat-reply-presentation.md) decided them.

### Gate

`runTurn` adds `offers` only when the landing is one **Product**, `clarifying` is false, and at least one list has a **Product**. A list, several **Products**, a strain question, an empty result, an `alert`, a `decline`, and a `redirect` leave it off. A question leaves it off, including a `possible` **Match** on one **Product**. A mixed factual answer that still lands on one **Product** keeps it, per [What does the agent reply when it must not answer as asked?](12-refusal-reply.md).

The speak packet stays as [How does the Budtender Agent run a turn?](06-agent-loop-and-llm.md) left it. `offers` stays off the **Source** list. A closer **Product** the rules name in the reply can also appear in `offers`.

This amends the four-field `200` body in [What is the `POST /v1/chat` contract?](03-chat-api-contract.md) and the `runTurn` return in [How does the Budtender Agent run a turn?](06-agent-loop-and-llm.md).

### Selection

`catalog/` exports `selectOffers(product, catalog)`. Tests pass documents in, as they do for `searchCatalog`. The function walks the catalog in fixture order and returns `{ sameStrain, alsoLike }`. There is no cap and no ranking. The landed **Product** is excluded by `id`.

**Same strain.** Every other **Product** whose `strainName` matches the landed **Product**'s `strainName` by the confirmed **Match** comparison: same words, same order, after normalizing case, whitespace, and punctuation. `GG#4` and `GG4` agree. Category, brand, the shelf name, and lineage stay out of the comparison. A missing `strainName` leaves `sameStrain` empty.

**You may also like.** Every other **Product** with the same `category`, except the landed **Product** and any **Product** in `sameStrain`. An **Accessory** follows the same rule. **Accessories** on a cannabis **Product** stay in the **Accessory** section, because their category is `accessory`.

### On the wire

Each entry is the stored fields `id`, `name`, `brand`, `category`, `size`, `priceCents`, and `strainName` when the catalog has it. An unknown attribute is omitted.

`runTurn` drops an empty list, and drops `offers` when both lists are empty. The page renders a heading only for a list that is present.

Cedar Co Blue Dream, 3.5 g, yields the Blue Dream 5-pack under `sameStrain`, and Northwind Pink Kush, Moon Glue, and Pure Sunfarms Pink Rhino under `alsoLike`. Northwind Pink Kush also pulls the Harbour pre-roll into `sameStrain`, across category and brand. Pink Rhino has no strain name, so `offers` is the other flowers under `alsoLike` only. Night Chocolate is the only edible and has no strain name, so the tray is absent.
