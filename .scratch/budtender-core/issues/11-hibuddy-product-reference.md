# How does a hibuddy Product Reference fill a missing potency?

Type: grilling
Status: resolved
Blocked by:
Map: [Budtender core: Milestone 1](../map.md)

## Question

When a catalog **Product** omits potency, how does a hibuddy **Product Reference** supply it, and how does that show up as a **Source**?

Settled:

- The owner approved scraping hibuddy webpages. There is no API access. Live requests identify as Budtender and read one brand page, then at most one product page.
- The **Retailer**'s printed value always stands. hibuddy fills only an omitted THC, CBD, or both. It never supplies price, size, category, terpenes, lineage, labelled type, reviews, or description text.
- On an omitted potency component, hibuddy outranks StrainAPI. A **Strain Reference** never fills the **Product**'s own potency. A **Product Reference** is not a **Match**.
- A listing is eligible only when brand and product name match, case-insensitive, exact after trimming. A shared strain name is not a match. Several exact name matches contribute nothing.
- The reply calls a filled figure hibuddy's listed range for that brand and product. A retrieved **Product Reference** is a **Source**: `{ kind: "product_reference", provider: "hibuddy", brand, productName, url, attribution }`, with `attribution` `{ text: "Data from hibuddy", url: "https://hibuddy.ca/" }`, deduped by `provider` plus brand plus product name. The potency itself stays in the tool result, shaped like catalog potency (`min`, optional `max`, unit `percent`).
- No brand page, no name match, or a page with no THC/CBD adds neither a **Source** nor a warning. A failed page load adds `{ code: "product_reference_unavailable" }` on `200`.

## Answer

Yes. hibuddy is a **Product Reference** provider. The owner approved reading webpages. There is no API. A lookup identifies itself, opens that brand's public page (Pure Sunfarms is `https://hibuddy.ca/brand/pure-sunfarms`), and follows the one product whose name matches exactly. It reads a THC/CBD range into catalog potency: `min`, `max` omitted for a single number, unit `percent`.

The Retailer's printed value always stands. hibuddy fills only an omitted THC, CBD, or both, and outranks StrainAPI on that component. It does not supply price, size, category, terpenes, lineage, labelled type, reviews, or description text. A shared strain name is not a match. Several exact name matches contribute nothing. A **Product Reference** is not a **Match**, and a **Strain Reference** never fills the Product's own potency.

The reply calls a filled figure hibuddy's listed range for that brand and product. A retrieved record is a **Source**: `{ kind: "product_reference", provider: "hibuddy", brand, productName, url, attribution }`, attribution `{ text: "Data from hibuddy", url: "https://hibuddy.ca/" }`, deduped by provider plus brand plus product name. The potency stays in the tool result. A miss is silent. A failed page load is `{ code: "product_reference_unavailable" }` on `200`.

Page caching follows [Does Milestone 1 cache StrainAPI responses, and for how long?](09-strainapi-caching.md). A failed load is not cached.

The Pure Sunfarms Pink Kush flower page publishes no THC/CBD, so the demo fill is Pink Rhino, whose brand listing shows THC 28–35% and CBD 0–10%. The fixture row is in [What does a Product look like in the Milestone 1 catalog fixture?](04-catalog-fixture-shape.md): `pink-rhino-35`, potency omitted. Northwind Pink Kush and Harbour Pink Kush stay unmatched.

## Comments

[What do the Budtender Agent's rules say?](07-agent-rules-draft.md) lets a **Product Reference** fill a gap the shop left, including terpenes, and then a **Strain Reference** fills what is still empty. The shop's value stays. The reply states the completed fact and does not name hibuddy. The **Source** record is unchanged.
