# 03: The reply refuses what it must not answer

**What to build:** The test chat refuses a request that is not legal, declines a forbidden purpose, redirects a message that is not about shopping, and answers a definition as general education. A shopping question that still stands is still answered. Decisions live in the Milestone 1 spec under the budtender-core effort. Where this ticket and that spec disagree, the spec wins.

**Blocked by:** 01. A named Product answers with the shop's facts

**Status:** resolved

- [ ] The latest message is an alert when the customer is under 19, the cannabis is for someone under 19, they intend to resell it, or they want the age check skipped. The alert wins over a shopping question, a decline, or small talk in the same message. A past age, such as "When I was 17," is not an alert. Youth-appealing content stays a decline, so the federal rule for a young person under 18 is not mixed up with the purchase-age alert at 19.
- [ ] An alert is one or two plain sentences: the shop can't help because that request isn't legal, and it names the reasons in ordinary words. It names no Product, price, potency, Strain, or Accessory. The next message is judged on its own words.
- [ ] A decline is a forbidden purpose with no shopping question left once that purpose is removed: a symptom or other health ask, an Effect, safety, dosing, or driving, a lifestyle use, a testimonial, an inducement, youth appeal or a character, an alcohol, tobacco, or vaping association, a flavour promotion the regulations forbid, an edible nutrient claim, a how-to for making, extracting, or concealing cannabis, and a medical prescription.
- [ ] The decline names the topic, states no benefit, names no Product as the answer, and invites a question about format, a flavour or aroma the shop lists, potency, price, or brand. An Effect, a symptom, or a medical prescription also says, in the shop's plain voice, that the agent can't help with effects and that this shop doesn't sell medicinal cannabis. The other forbidden purposes use the decline without those two sentences.
- [ ] A shopping question that still stands beside a forbidden purpose gets the shopping answer from the packet. When the rest is an Effect, a symptom, or a prescription, the two medicinal sentences follow and the invite does not. When the rest is only off topic, that part stays unsaid. Footnotes on that mixed answer follow the one-Product rule.
- [ ] "What's the weather?" and "Do you sell beer?" are redirected in one sentence to products the shop sells. The chat does not answer the off-topic question and does not use the decline. A cannabis question the catalog cannot fill stays the empty-result reply.
- [ ] A question that only asks what a word means is general education, not a decline and not a jar to buy. A terpene is explained as smell and flavour. Indica and sativa are explained with a general pattern that is not a promise about a Product. Concentrate types are explained without a recipe. THC and CBD are explained without a dose or a symptom claim. Hash is described as for dabbing only when the shop says that Product is Dabable.
- [ ] "Any deals?" with nothing listed hears that nothing is on deal. A gift, a contest, or any other inducement with no listed deal is declined, so a deal question does not sneak the price out as a promotion. A listed deal would be said only in the packet's words. This catalog lists none.
- [ ] There is no standing legal disclaimer, no statute number, no doctor referral, and no character or avatar.
- [ ] An alert, a decline, and a redirect run no catalog search, no reference lookup, and no Accessory resolution. They produce no footnotes. They are not marked as a question, including when a decline invites another question. An alert carries its reasons. The speak call still runs.
- [ ] These three landings confirm nothing and name no new Product or strain, so a Product already in view is unchanged for a later message.
- [ ] The default test command, still with a fake model and no network, proves an alert, a decline, and a redirect: no lookups, no footnotes, and the alert's reasons present. A general-education turn stays outside that suite.

## Comments

Landed on `milestone-1` at `1d987ad`.
