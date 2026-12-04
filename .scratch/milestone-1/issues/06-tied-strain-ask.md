# 06: A tied strain name asks which record

**What to build:** When a strain name belongs to more than one Strain Reference, the test chat asks which record and shows both as footnotes. It states none of those records' attributes. The message that first raises the tie does not count as the answer. Decisions live in the Milestone 1 spec under the budtender-core effort. Where this ticket and that spec disagree, the spec wins.

**Blocked by:** 05. A Strain Reference fills a gap or answers a strain question

**Status:** resolved

- [ ] Two or more records with the same strain name are a possible Match. They are ordered by slug, ascending, after records with the same provider and slug are collapsed. That order is the ask, the footnotes, and the later pick.
- [ ] The reply asks which record, by a 1-based index in that order, says how many records share the name, and states none of their attributes. The chosen Product's own shop facts may still be stated.
- [ ] Both records are footnotes in that same order, each labelled with the strain name, marked Possible, and linked when it has a url. "The first one" is the first footnote.
- [ ] The message that first names the Product or the strain asks, even when it also contains a pointer. A pointer inside that establishing message does not confirm.
- [ ] An ordinal chooses a Strain Reference and does not choose a Product. "The first one" during a Pink Kush tie of jars still asks which Product.
- [ ] The reply is marked "Question for you" even though the footnotes are present.
- [ ] The default test command, still with a fake model and two fixture records of one name, proves a possible Match: names, urls, and indexes only, marked as a question, and two Strain Reference footnotes, one per slug, in slug order. The match tests cover slug order.

## Comments

Landed on `milestone-1` at `1d987ad`.
