# 05: A Strain Reference fills a gap or answers a strain question

**What to build:** A missing lineage, potency, terpene, labelled type, or aroma is completed from the shop, then a Product Reference, then a Strain Reference. A strain question with no Product uses one confirmed Match directly. The reply states the fact once, in the record's evidence, and never names the outside source. A missing record is silence. A failed lookup is a banner, and the other lookup still finishes. Decisions live in the Milestone 1 spec under the budtender-core effort. Where this ticket and that spec disagree, the spec wins.

**Blocked by:** 04. An omitted potency comes from a Product Reference

**Status:** resolved

- [ ] The shop's printed value stays. A Product Reference outranks a Strain Reference on an omitted THC or CBD. A later source adds only what was missing. The reply states the completed fact once and names neither hibuddy nor StrainAPI.
- [ ] A Strain Reference lookup runs only when the Product has a strain name. A Product with no strain name, such as Pink Rhino, skips it, keeps the Product Reference potency, and shows no strain footnote.
- [ ] A strain question with no Product uses the strain name from the landing. Search hits are not a Match. A landing with no Product and no strain name confirms nothing. The strain name survives a follow-up that stays on that question.
- [ ] The lookup string is compared to the record name as the same string, same word order, after case, whitespace, and punctuation are normalized. `GG#4` and `GG4` agree. "Blue Dream Muha" does not match "Blue Dream". Printed lineage and the shelf name stay out of that comparison, so Moon Glue matches `GG4` and a printed cross does not pick a record. There is no alias list. A typo, a substring, and a full-text neighbour are no Match.
- [ ] Exactly one record with that name is a confirmed Match. Every other completed lookup that is not a tie is no Match. A tie is left to the next ticket. A confirmed Match's sayable attributes can fill a gap. No Match adds no footnote and no banner.
- [ ] A supported attribute is stated plainly, a reported attribute only with the word "reported", and a disputed attribute only as disagreement. An empty value, description prose, and `insufficient_data` stay unsaid. An Effect stays off the Product and off the Strain.
- [ ] Terpene names the shop printed stay first, in the shop's order, and every extra name a later source adds is included. The Strain Reference does not add percents onto names the shop printed. A Product that lists no terpenes hears the confirmed Strain Reference terpene list as general to the Strain.
- [ ] The shop's labelled type stays the jar's label. A Strain Reference type is added only when its evidence allows and it does not contradict that label.
- [ ] THC and CBD from a Strain Reference speak only for a component that is still missing, as general information about the Strain, and that figure is not written onto the Product.
- [ ] A Strain Reference footnote is one record, labelled differently from a Product and from a Product Reference, marked Confirmed, with the strain name linked when it has a url. It carries the provider, slug, strain name, url, match, evidence, and the attribution "Data provided by StrainAPI" linked to https://www.strainapi.com/. Slug is trimmed, non-empty, and at most 200 characters. Url may be empty. Evidence may be empty. The page does not draw the evidence map or the attribution sentence. The same provider and slug appear once.
- [ ] Footnotes follow retrieval order: landed Products, then a Product Reference if one was retrieved, then Strain Reference records. A no-Match is omitted.
- [ ] A failed strain lookup adds `strain_reference_unavailable` and no Match. The page reads "I couldn't load the strain notes just now." The code sits under the sentence in small type. The Product Reference lookup still finishes, and a Product Reference failure still leaves the Strain Reference lookup to finish. A failure is not remembered.
- [ ] A Strain Reference detail record is remembered for 24 hours, keyed by slug, in the same process-local memory the Product Reference uses. A search, hit or miss, is remembered for 1 hour, keyed by the strain name under the match normalization. An unknown slug is remembered for 1 hour, keyed by slug. A bad-input result, such as a query shorter than two characters, leaves the memory unchanged.
- [ ] The default test command, still with a fake model and fixture providers, proves a confirmed strain question with sayable attributes only, a no-Match with no strain footnote, a Product with no strain name that does not call the strain provider, and a thrown strain provider whose warning appears while the other lookup still finishes. The packet leaves out an Effect and `insufficient_data`. The match tests cover the name rule, a miss, and a provider failure.

## Comments

Landed on `milestone-1` at `1d987ad`.
