# 02: Several Products, a bare strain name, or a list

**What to build:** When more than one Product fits, the test chat asks which one and names only the fields needed to choose. A bare strain name the shop sells asks which Product. A list comes back in catalog order. The customer can answer with "the cheaper one" or "the 3.5 g one" without repeating the full name. The page marks that reply as a question. Decisions live in the Milestone 1 spec under the budtender-core effort. Where this ticket and that spec disagree, the spec wins.

**Blocked by:** 01. A named Product answers with the shop's facts

**Status:** resolved

- [ ] A phrase that states no size leaves every size of that brand and name in play, and the reply asks which one instead of guessing.
- [ ] Several matching Products come back as a question that names only brand, name, category, size, labelled type, and strain name. Price, potency, terpenes, and lineage stay out. Each of those Products is still its own footnote. No Product Reference and no Strain Reference run.
- [ ] A bare strain name the shop sells, such as "Pink Kush", asks which Product, so the chat does not pick a brand.
- [ ] A list request comes back as the matching Products in catalog order, with their stored fields, and an omitted potency stays omitted. It is not a question. No Product Reference and no Strain Reference run.
- [ ] "The cheaper one" and "the 3.5 g one" pick among Products already in view.
- [ ] Naming a different Product starts a new one. The latest message that names one or more Products puts those Products in view. A later message that names neither leaves them in view.
- [ ] When the walk finds one or more Products, those Products are used. When the walk finds nothing, the Products from search are the ones that land, in first-seen order.
- [ ] Search can take a non-empty case-insensitive substring over name, brand, strain name, lineage, and terpene names, an exact category, an exact labelled type, a price bound, and an exact size amount and unit together. No arguments returns the Retailer's whole catalog in fixture order. A missing field is skipped. A reversed price range matches nothing. Count is not a filter. Potency and terpene amounts are not filters. Each result is the stored Product. No matches is an empty list.
- [ ] A clarifying reply is marked "Question for you" and set apart, including when footnotes are present.
- [ ] The default test command, still with a fake model and no network, proves the several-Product packet (identity fields only, a question, no reference lookups) and a list (stored Products, not a question, no reference lookups).

## Comments

Landed on `milestone-1` at `1d987ad`.
