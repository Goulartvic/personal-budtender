# 07: A later message confirms one tied record

**What to build:** After a tied strain name, a later message can point at one record by its place in the list, its slug, or its url. The reply then answers from that record. A follow-up that does not point keeps the record. An ambiguous or out-of-range point asks again. Decisions live in the Milestone 1 spec under the budtender-core effort. Where this ticket and that spec disagree, the spec wins.

**Blocked by:** 06. A tied strain name asks which record

**Status:** resolved

- [ ] A pointer counts only inside customer messages after the message that put the current Product or strain question in view. An earlier pointer stays behind.
- [ ] The walk looks from the latest of those messages backward. A message with no pointer candidate is skipped, so "And the terpenes?" keeps a record already confirmed. The latest message that contains a pointer candidate decides.
- [ ] Exactly one in-range hit confirms that record. Two hits, even two that land on the same record, stay possible. An ordinal past the end asks again. A slug or url that misses stays possible.
- [ ] A pointer candidate is an ordinal, a slug, or a url. An ordinal is a whole-number token from 1 through the list length, or "the first one", "the second one", "the third one", and the same shape for each later index, including a possessive such as "the first one's THC". `3.5`, `first` alone, `1st`, and `#1` are not ordinals.
- [ ] A slug is a whole token, hyphen included, compared without case. A shorter slug does not match inside a longer one. `Blue-Dream-2` selects `blue-dream-2` and does not select `blue-dream`. The strain name Blue Dream is not a slug pointer.
- [ ] A url is contained in the message, and one trailing slash may be present on either side.
- [ ] A confirmed record is loaded the same way a one-record confirmed Match is loaded. The packet, the speech, and the evidence rules are the confirmed ones, and the reply is not a question. "The first one's THC" confirms that record and answers THC. A message that is only the pointer answers the previous question. Any other words are the question this turn answers.
- [ ] One Product stays that Product. Its stored fields stay. A Product Reference still fills an omitted potency. A strain question with no Product stays a strain question.
- [ ] A follow-up with no pointer keeps the record already confirmed. "The second one" after a confirmation confirms the other record. A follow-up with no pointer while the tie is still open asks again and keeps the Product.
- [ ] Naming the same Product or the same strain again keeps the current Match. Naming a different one starts a new Match, so coming back to Blue Dream after Pink Kush asks which record again when the name still ties.
- [ ] A fresh lookup that no longer includes the record that was picked asks again. A name that now belongs to one record confirms by that name, so a tie that collapsed does not keep asking.
- [ ] A failed lookup on the confirming turn leaves the Match unconfirmed and shows the strain failure banner.
- [ ] The default test command, still with a fake model and fixture records, proves that a later point confirms that record and puts its sayable attributes in the packet, that a follow-up on the same Product or strain question keeps it, and that a follow-up with no pointer and a pointer that misses stay possible. The match tests cover pointer confirmation.

## Comments

Landed on `milestone-1` at `1d987ad`.
