# When is a Strain Reference Match confirmed, possible or none?

Type: grilling
Status: resolved
Blocked by: 01, 04
Map: [Budtender core: Milestone 1](../map.md)

## Question

Given what StrainAPI's search actually returns and what a catalog Product carries, what rule decides a **Match**'s status?

- What makes a Match `confirmed` (exact `strainName`, or `strainName` plus the printed `lineage`?) vs `possible` vs `none`. A Product has no Strain identifier and no breeder ([What does a Product look like in the Milestone 1 catalog fixture?](04-catalog-fixture-shape.md)). StrainAPI's breeder and genetics fields are on the reference side.
- How StrainAPI's own evidence or confidence states carry through into what the agent may say.
- When the agent must ask the customer to clarify (several candidates) rather than pick one.
- How a Strain Reference fact is worded so it is never presented as the Product's own lab-tested profile.
- A **Product Reference** is not a **Match**. It never sets `confirmed`, `possible`, or `none`, and a Strain Reference never fills the Product's own potency.

## Answer

A **Match** compares a strain name to a **Strain Reference** record name. A customer's phrase picks a **Product** first, by brand. The **Strain Reference** speaks only as general information about the **Strain**, and only for a gap on the **Product** the customer is asking about.

### Which Product

A phrase names one catalog **Product** when the brand, the product name, and the size agree. Those parts may sit in any order. The product name keeps its own word order: "Pink Rhino" stays in that order. "Rhino Pink" is a different name.

Size agrees on amount, unit, and count when the phrase states them. `3.5g` and `3.5 g` are the same size. `g`, `gram`, and `grams` are the same unit, as are `ml` and `millilitre`. A 7 g phrase is a different **Product**. A 5-pack is the pre-roll with `count` 5, not the 3.5 g flower. A phrase that states no size leaves every size of that brand and name in play.

The **Product**'s own labelled type or category may appear on only one side and still leave the same **Product**. When both sides state one and they differ, indica against a sativa jar, or flower against a pre-roll, they are different **Products**.

Brand splits **Products**. Northwind Pink Kush and Harbour Pink Kush keep their own THC and terpenes. One brand's figures never move onto the other. A brand the catalog does not carry is no **Product**.

"Pink Rhino Pure Sunfarms 3.5g" and "Pure Sunfarms Pink Rhino 3.5g indica" are both `pink-rhino-35`. The **Product Reference** lookup then uses that **Product**'s stored brand and product name. [How does a hibuddy Product Reference fill a missing potency?](11-hibuddy-product-reference.md) is unchanged.

### Match status

The lookup string is the **Product**'s `strainName`, or the strain name in the customer's question when no **Product** is in view. Compare it to the StrainAPI record name as the same string, same word order, after normalizing case, whitespace, and punctuation. `GG#4` and `GG4` agree. There is no alias list. Printed **Lineage** stays out of the comparison. The shelf name stays out of it: Moon Glue's **Match** uses `GG4`.

- `confirmed`: exactly one record has that name.
- `possible`: two or more records have that name. The agent asks which record, names those records, and states none of their attributes yet. Each named record is a **Source** with `match: "possible"`.
- `none`: every other lookup, including a typo, a substring, a full-text hit, and a **Product** with no `strainName`. A `none` **Match** is not a **Source**.

A search hit is never a **Match**. "Blue Dream Muha" does not match the name "Blue Dream".

### What a confirmed Match may say

Each attribute keeps its evidence state. An empty value is missing. Description prose is never used to fill it.

- `supported` may be stated as general information about the **Strain**, with StrainAPI attribution.
- `reported` may be stated only with a "reported" qualifier.
- `disputed` may be stated only as disagreement.
- `insufficient_data` is left unsaid.
- Effects are left unsaid in Milestone 1.

The **Retailer**'s printed figure stays that **Product**'s. The **Retailer**'s **Labelled type** stays the jar's label. A StrainAPI type may be added beside it as general strain information when its evidence allows. Blue Dream's jar stays hybrid. Its StrainAPI indica/sativa ratio is disputed and empty, so the ratio is left unsaid.

THC and CBD: the **Product**'s own figure stands. A **Product Reference** fills a component the **Product** omitted. The **Strain Reference** speaks only for a component that is still missing, as general information about the **Strain**. That figure is not written onto the **Product**. Terpenes skip the **Product Reference**. Printed terpene names stay the jar's, and StrainAPI does not add percents or extra names onto them. A **Product** that lists no terpenes may hear the **Strain Reference** terpene list as general to the **Strain**.

A question about the strain in general, with no **Product** chosen, uses the `confirmed` **Match** directly, including THC, CBD, and terpenes under those evidence rules.

### Asking rather than picking

When several **Products** share the strain name, the agent asks which one and sets `clarifying` to true. It withholds each **Product**'s own numbers until one is chosen. The generic fallback then covers that **Product**'s gaps. This does not change **Match** status.

Pink Kush has no StrainAPI record, so neither Pink Kush **Product** gets a generic fallback. Pink Rhino has no `strainName`, so its **Match** is `none` and its potency stays the hibuddy **Product Reference**.

## Comments

[What do the Budtender Agent's rules say?](07-agent-rules-draft.md) amends the speech. A gap is completed from the shop, then the **Product Reference**, then the **Strain Reference**, including terpene names the shop left off. The reply states the completed fact and does not name the source. A `possible` **Match** still asks which record. An **Effect** may be explained as general education and is still not a reason to choose a **Product**.

[How does a later message confirm one record of a possible Match?](17-confirm-possible-match.md) amends status. A later message confirms one record of a tie by an ordinal, a `slug`, or a `url`. The choice holds for that **Product** or strain question until a later message names another. A name that now belongs to one record is still `confirmed` by the name.
