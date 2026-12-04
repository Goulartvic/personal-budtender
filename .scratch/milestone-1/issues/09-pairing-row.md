# 09: Same strain and You may also like sit under one Product

**What to build:** Under a reply about one Product, the test chat offers other Products the shop sells: the rest of that strain, then the rest of that category. Both stay hidden while the reply is a question. An empty tray is absent. Decisions live in the Milestone 1 spec under the budtender-core effort. Where this ticket and that spec disagree, the spec wins.

**Blocked by:** 02. Several Products, a bare strain name, or a list

**Status:** resolved

- [ ] The row appears only for one Product, when the reply is not a question, and at least one list has a Product. It is omitted when both lists are empty. An empty list is dropped rather than shown.
- [ ] "Same strain" is every other Product whose strain name matches by the confirmed Match comparison, across category and brand. Category, shelf name, and lineage stay out of it. A missing strain name leaves "Same strain" empty.
- [ ] "You may also like" is every other Product with the same category, excluding the Product asked about and anything already under "Same strain". An Accessory follows that rule. Accessories on a cannabis Product stay in the Accessory section because their category is accessory.
- [ ] There is no cap and no ranking. Order is catalog order. The landed Product is excluded by id.
- [ ] The row leads with "Want anything with that?", then "Same strain", then "You may also like". A heading is rendered only for a list that is present. Each card shows brand, name, size, and price in dollars.
- [ ] The row is hidden while the reply is a question, so a tie does not look like a recommendation.
- [ ] Cedar Co Blue Dream 3.5 g yields the 5-pack under "Same strain", and Northwind Pink Kush, Moon Glue, and Pure Sunfarms Pink Rhino under "You may also like". Northwind Pink Kush pulls the Harbour pre-roll into "Same strain". Pink Rhino has no strain name, so the row is the other flowers under "You may also like" only. Night Chocolate has no row.
- [ ] The speak packet and the footnotes omit this row. Each entry carries id, name, brand, category, size, price, and strain name when the catalog has it.
- [ ] The default test command, still with a fake model, proves the row is present only for one Product, when the reply is not a question, and the selection returned a Product. Several Products, a list, a possible Match, and an empty result omit it. The selection tests cover "Same strain" and "You may also like" from documents.

## Comments

Landed on `milestone-1` at `1d987ad`.
