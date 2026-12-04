# 04: An omitted potency comes from a Product Reference

**What to build:** When the shop left THC or CBD off a Product, the reply fills that gap from a Product Reference and states the number once, without saying where it came from. The shop's printed number always wins. A miss stays silent. A failed page load leaves the gap empty and shows a banner. Decisions live in the Milestone 1 spec under the budtender-core effort. Where this ticket and that spec disagree, the spec wins.

**Blocked by:** 01. A named Product answers with the shop's facts

**Status:** resolved

- [ ] A Product Reference lookup runs only when THC, CBD, or both are omitted, including when the customer only asked the price.
- [ ] The lookup opens that brand's public page and follows the one product whose name matches exactly, case-insensitive after trimming. Pure Sunfarms is that brand's public page. It reads a THC/CBD range into catalog potency: min, max omitted for a single number, unit percent.
- [ ] The Retailer's printed value stands. The Product Reference fills only an omitted THC, CBD, or both. It does not supply price, size, category, terpenes, lineage, labelled type, reviews, or description text.
- [ ] A shared strain name is not enough. Northwind Pink Kush and Harbour Pink Kush stay unmatched. Several exact name matches fill nothing. The Pure Sunfarms Pink Kush flower page is not the demo fill.
- [ ] The fixture fill used by the default suite gives Pure Sunfarms Pink Rhino THC 28–35% and CBD 0–10%. A shop potency wins when it is present.
- [ ] A miss adds no footnote, no warning, and no error, and the gap stays empty.
- [ ] A failed page load leaves the gap empty, returns success, and adds the warning `product_reference_unavailable`. The page reads "I couldn't load the outside product listing just now." The code sits under the sentence in small type. A failed load is not remembered.
- [ ] A retrieved record is a footnote labelled as a Product Reference, distinct from a Product: the provider, brand, product name, url, and the attribution "Data from hibuddy" linked to https://hibuddy.ca/. The same provider, brand, and product name appear once. The potency stays in the packet. The reply does not name hibuddy. The page does not draw the attribution sentence.
- [ ] Live requests identify themselves with the user agent `Budtender/1 (Milestone 1 product-reference lookup)`.
- [ ] A completed brand-page lookup, hit or miss, is remembered for 1 hour, keyed by the brand, trimmed and case-folded. A completed product-page lookup, with or without potency, is remembered for 1 hour, keyed by the brand plus the product name, trimmed and case-folded. The memory is process-local and drops on restart. Fixture providers carry no cache. A cached miss stays a completed miss. A bad-input result leaves the memory unchanged. An unavailable result does too. Expiry is the only eviction. Two turns in flight for the same key may both reach the provider.
- [ ] The default test command, still with a fake model and a fixture provider, proves the Pink Rhino fill, a shop potency that wins, a page with no THC or CBD, and a thrown page load. The lookup tests cover exact brand and name, the potency fill, a silent miss, several exact matches, and a failed page load.

## Comments

Landed on `milestone-1` at `1d987ad`.
