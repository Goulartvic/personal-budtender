# What may a Canadian cannabis retailer's chat say?

Research for [ticket 02](../issues/02-canadian-chat-compliance.md). Researched 2026-11-27.

> **Not legal advice.** This is an engineering summary of primary sources, written so the **Budtender Agent**'s rules can be drafted. It is not legal advice on whether any particular **Retailer**'s chat, website or catalog complies with federal or provincial law. Health Canada itself says it "does not review or pre-approve any communications … nor does Health Canada provide advice on legal matters" ([HC promotion guide, "Other information"][hc-promo]). The open questions at the end need a Canadian cannabis lawyer before launch.

Status: **complete for federal law**. Federal sections are verified against primary sources. Provincial retail rules are a later effort, outside Milestone 1.

## TL;DR

- A **Budtender Agent** reply about a **Product** on a **Retailer**'s site is almost certainly "promotion" under the Cannabis Act: a representation made for the purpose of selling that is likely to influence attitudes or behaviour ([Act s. 2 "promote"][act-p1]; [HC promotion guide, "Definition of promote"][hc-promo]). So the whole promotion regime applies to the chat.
- Promotion is prohibited by default ([Act s. 17(1)][act-p3]). A licensed **Retailer** may use only **informational promotion** (factual information about cannabis, its characteristics, availability or price) or **brand-preference promotion** (brand characteristics), and online only where it "has taken reasonable steps to ensure that the promotion cannot be accessed by a young person" ([Act s. 2][act-p1]; [s. 17(2)(c)][act-p3]). The chat must therefore sit behind the **Retailer**'s age gate, and should stick to factual, catalog-grounded statements.
- **No health, therapeutic or cosmetic benefit claims**, even soft ones. Regulations s. 104.12 bans promotion that "could create the impression that health or cosmetic benefits may be derived" ([Regs s. 104.12][regs-p12]); Health Canada lists "sleep aid", "reducing pain", "reducing anxiety" and "reducing inflammation" as examples ([HC promotion guide][hc-promo]). "Helps with sleep" is out. "Energizing" is a lifestyle/effect claim and is risky (see below).
- **No** testimonials or endorsements (including "customers love it" or reviews), no depictions of people/characters/animals, nothing that could appeal to young persons, no lifestyle association ("glamour, recreation, excitement, vitality, risk or daring"), no alcohol/tobacco/vaping associations, no candy/dessert/soft-drink flavour framing for extracts ([Act s. 17(1)(b)–(e)][act-p3]; [Regs ss. 104.11, 104.15, 104.16][regs-p12]).
- **Nothing false or misleading** about "characteristics, value, quantity, composition, strength, concentration, potency, purity, quality, merit, safety, health effects or health risks" ([Act s. 18(1)][act-p3]). Presenting general **Strain Reference** information as if it described a specific **Product** is the obvious way to fall foul of this; caveats on non-`confirmed` **Matches** are a compliance requirement, not just a UX nicety.
- **No inducements**: no free product, BOGO, contests, or loyalty-for-cannabis ([Act s. 24][act-p3]; [HC promotion guide, "Inducements"][hc-promo]).
- Milestone 1 applies these federal rules only. A young person, for promotion under the Act, is someone under 18. Provincial retail rules are a later effort.

## Sources

Primary sources fetched for this note:

- [act-p1]: Cannabis Act, S.C. 2018, c. 16, ss. 1–8 (definitions, purpose) — https://laws-lois.justice.gc.ca/eng/acts/c-24.5/page-1.html
- [act-p2]: Cannabis Act ss. 8.1–15 (distribution, selling, age-defence) — https://laws-lois.justice.gc.ca/eng/acts/c-24.5/page-2.html
- [act-p3]: Cannabis Act ss. 16–36 (promotion, packaging, display, selling) — https://laws-lois.justice.gc.ca/eng/acts/c-24.5/page-3.html
- [regs-p12]: Cannabis Regulations, SOR/2018-144, Part 6.1 Promotion (ss. 104.1–104.21) — https://laws-lois.justice.gc.ca/eng/regulations/SOR-2018-144/page-12.html
- [hc-promo]: Health Canada, "Promotion of cannabis: Prohibitions and permissions in the Cannabis Act and Regulations" — https://www.canada.ca/en/health-canada/services/drugs-medication/cannabis/laws-regulations/promotion-prohibitions.html

[act-p1]: https://laws-lois.justice.gc.ca/eng/acts/c-24.5/page-1.html
[act-p2]: https://laws-lois.justice.gc.ca/eng/acts/c-24.5/page-2.html
[act-p3]: https://laws-lois.justice.gc.ca/eng/acts/c-24.5/page-3.html
[regs-p12]: https://laws-lois.justice.gc.ca/eng/regulations/SOR-2018-144/page-12.html
[hc-promo]: https://www.canada.ca/en/health-canada/services/drugs-medication/cannabis/laws-regulations/promotion-prohibitions.html

## 1. Is the chat "promotion"? Informational vs brand-preference

**The definition.** "Promote … means to make, for the purpose of selling the thing or service, a representation — other than a representation on a package or label — about the thing or service by any means, whether directly or indirectly, that is likely to influence and shape attitudes, beliefs and behaviours about the thing or service" ([Act s. 2][act-p1]). Health Canada says all three elements must be present (purpose of selling; a representation, including "online materials including websites"; likely to influence) and that one should "consider the intended audience and the purpose, content and context of a communication as a whole" ([HC promotion guide, "Definition of promote"][hc-promo]).

**Inference (not stated by a source):** a chat embedded in a licensed **Retailer**'s shop site, answering questions about **Products** the **Retailer** sells, meets all three elements. We should design as though every **Budtender Agent** reply is promotion.

**The default rule.** "Unless authorized under this Act, it is prohibited to promote cannabis … including (a) by communicating information about its price or distribution; (b) … in a manner that there are reasonable grounds to believe could be appealing to young persons; (c) by means of a testimonial or endorsement …; (d) by means of the depiction of a person, character or animal …; or (e) … [associating it with] a way of life such as one that includes glamour, recreation, excitement, vitality, risk or daring" ([Act s. 17(1)][act-p3]).

**Informational promotion** "means a promotion by which factual information is provided to the consumer about (a) cannabis or its characteristics; (b) a cannabis accessory or its characteristics; (c) a service related to cannabis; or (d) the availability or price of …" those things ([Act s. 2][act-p1]). Health Canada's examples: "information on cannabinoid or terpene amounts, ingredients, images of packaged or unpackaged cannabis product and product listings" ([HC promotion guide, "Informational promotion or brand-preference promotion"][hc-promo]).

**Brand-preference promotion** "means promotion of cannabis by means of its brand characteristics …" ([Act s. 2][act-p1]). Health Canada's examples: "sun grown", "hand trimmed", "woman owned", "family owned" or "BC grown" "may be permitted" ([HC promotion guide][hc-promo]).

**Who may do it, and where.** "A person that is authorized to produce, sell or distribute cannabis may promote cannabis by means of informational promotion or brand-preference promotion if the promotion is (a) in a communication that is addressed and sent to an individual who is 18 years of age or older and is identified by name; (b) in a place where young persons are not permitted by law; (c) communicated by means of a telecommunication, where the person responsible for the content of the promotion has taken reasonable steps to ensure that the promotion cannot be accessed by a young person; (d) in a prescribed place; or (e) done in a prescribed manner" ([Act s. 17(2)][act-p3]). Health Canada confirms an authorized seller is "a federal licence holder or a provincial or private retailer authorized under subsection 69(1) of the Act" ([HC promotion guide, "Persons authorized to promote"][hc-promo]).

**Fit for the chat.** A website chat is a "telecommunication", so it fits s. 17(2)(c) **only if** the **Retailer** has reasonable age-access controls. Health Canada adds: "steps that may be easily circumvented by youth may require additional steps … If no reasonable steps are taken to restrict access to young persons, all promotions must be removed from online sources" ([HC promotion guide][hc-promo]).

**Point-of-sale exception (narrower).** At the point of sale a seller may promote cannabis "if the promotion indicates only its availability, its price or its availability and price" ([Act s. 17(4)][act-p3]). **Uncertain:** whether an online shop page counts as "point of sale" is not addressed in the sources read; do not rely on it. Use s. 17(2)(c) as the basis.

**Third parties.** It is prohibited "to publish, broadcast or otherwise disseminate, on behalf of another person, with or without consideration, any promotion that is prohibited by any of sections 17 to 22" ([Act s. 23(1)][act-p3]), with an exception for a person who "did not know, at the time of the dissemination, that it includes a promotion that is prohibited" ([s. 23(2)(c)][act-p3]). **Open legal question:** whether Budtender, as the vendor generating the text on the **Retailer**'s behalf, is a "disseminator" under s. 23. This makes Budtender's own exposure, not just the **Retailer**'s, a reason to keep the agent conservative.

## 2. Health, therapeutic, cosmetic and effect claims

- **Regulations s. 104.12(1):** "It is prohibited to promote cannabis, a cannabis accessory or a service related to cannabis under subsections 17(2) to (6) of the Act if there are reasonable grounds to believe that the promotion could create the impression that health or cosmetic benefits may be derived from the service or the use of the cannabis or the cannabis accessory" ([Regs s. 104.12][regs-p12]). Note the test is an *impression*, so hedged wording ("some people find it helps with sleep") is still caught.
- **Health Canada examples** of health claims: "sleep aid", "reducing pain", "reducing anxiety", "reducing inflammation"; cosmetic claims such as "soothes dry skin", "smooths wrinkles"; non-compliant brand names "E-Z Sleep", "WrinkleAway" ([HC promotion guide, "Health and cosmetic benefits"][hc-promo]).
- Health claims are "a compliance and enforcement priority for Health Canada", and claims about serious diseases ("depression, addiction, cancer, among others, as referenced in Schedule A.1 of the Food and Drugs Act") are "of highest risk and strictly prohibited" ([HC promotion guide][hc-promo]).
- The Food and Drugs Act also applies if cannabis is "represented for use in … the diagnosis, treatment, mitigation or prevention of a disease, disorder or abnormal physical state, or its symptoms", which triggers premarket authorization ([HC promotion guide][hc-promo]).
- **False or misleading:** "It is prohibited to promote cannabis in a manner that is false, misleading or deceptive or that is likely to create an erroneous impression about its characteristics, value, quantity, composition, strength, concentration, potency, purity, quality, merit, safety, health effects or health risks" ([Act s. 18(1)][act-p3]). Health Canada's examples: "100% safe", "Health Canada approved" ([HC promotion guide][hc-promo]).
- **Edibles:** no promotion of energy value or nutrient amounts ("sugar free", "low in calories") except by reproducing the nutrition facts table, and no "suitable for diabetics"-type dietary claims ([Regs ss. 104.13, 104.14][regs-p12]; [HC promotion guide][hc-promo]).

**On "energizing", "relaxing", "uplifting", "sedating" (uncertain).** No source read explicitly addresses non-medical effect descriptors. Two provisions bite:
- "Energizing"/"uplifting" sit very close to s. 17(1)(e)'s "vitality" and "excitement" lifestyle list ([Act s. 17(1)(e)][act-p3]).
- "Relaxing"/"calming"/"sedating" sit close to the "sleep aid" and "reducing anxiety" health examples ([HC promotion guide][hc-promo]), and attributing any effect to a specific **Product** risks an "erroneous impression about … health effects" under s. 18(1), since effect varies by person and the **Retailer**'s catalog rarely evidences it.

The conservative engineering position is: the agent never asserts or predicts an effect for a **Product** or a person. Whether citing a **Strain Reference**'s generic effect tags with attribution is acceptable is an open legal question.

**Decision (2026-11-27):** Milestone 1 leaves every **Effect** unsaid, including a quoted **Strain Reference** tag. [When is a Strain Reference Match confirmed, possible or none?](../issues/05-match-policy.md) already required that. Whether the law requires the silence stays on the lawyer list below.

## 3. Young persons, lifestyle, testimonials, other associations

- **Appeal to young persons:** prohibited where "there are reasonable grounds to believe [it] could be appealing to young persons" ([Act s. 17(1)(b)][act-p3]). "Young person" for this purpose means "an individual who is under 18 years of age" ([Act s. 2][act-p1]). Health Canada examples: cartoon design style, dinosaur/unicorn gummies, toy or video-game associations ([HC promotion guide, "General prohibition"][hc-promo]).
- **Testimonials/endorsements:** prohibited "however displayed or communicated" ([Act s. 17(1)(c)][act-p3]); Health Canada's example is "a cannabis brand website featuring testimonials of their products by consumers" ([HC promotion guide][hc-promo]). Celebrity associations may be non-compliant because they "appear as an endorsement" ([HC promotion guide, "Celebrity-affiliated promotions"][hc-promo]).
- **Depictions:** "the depiction of a person, character or animal, whether real or fictional" is prohibited ([Act s. 17(1)(d)][act-p3]). **Uncertain:** whether an anthropomorphic chat persona/avatar is a "character" is not addressed; avoid a character avatar.
- **Lifestyle:** no association with "a way of life such as one that includes glamour, recreation, excitement, vitality, risk or daring"; Health Canada's examples include camping and hiking as "part of a recreational lifestyle" ([Act s. 17(1)(e)][act-p3]; [HC promotion guide][hc-promo]). So "great for a hike" or "perfect for a party" is out.
- **Alcohol, tobacco, vaping:** no promotion that "could associate" cannabis with an alcoholic beverage, a tobacco product or a vaping product ([Regs ss. 104.15, 104.16][regs-p12]); e.g. "mojito" flavour framing or "cannabis cigarette" ([HC promotion guide][hc-promo]).
- **Flavours (extracts):** no promotion of an extract that suggests a flavour from Schedule 3 of the Tobacco and Vaping Products Act other than cannabis ([Regs s. 104.11][regs-p12]); Health Canada names energy drinks, confectionery, desserts and soft drinks ([HC promotion guide, "Flavours"][hc-promo]). **Uncertain:** how this applies to describing terpene aromas of dried flower ("citrus", "berry"); Strain names like "Wedding Cake" or "Girl Scout Cookies" are a known tension. Ask a lawyer.
- **Inducements:** a seller may not offer free cannabis/accessories, BOGO, contests or gifts as an inducement ([Act s. 24(1)][act-p3]); "a very low sale price may be considered an inducement" and loyalty benefits exchangeable for cannabis are likely inducements ([HC promotion guide, "Inducements"][hc-promo]). The agent should not originate deals.

## 4. Age verification for online interaction

- **Federal standard is "reasonable steps"**, not a prescribed method: telecommunication promotion requires that the person responsible "has taken reasonable steps to ensure that the promotion cannot be accessed by a young person" ([Act s. 17(2)(c)][act-p3]). Easily circumvented steps "may require additional steps" ([HC promotion guide][hc-promo]).
- **Selling** to under-18s is an offence and belief in age is no defence "unless the accused took reasonable steps to ascertain the individual's age" ([Act s. 10(3)][act-p2]). Health Canada reminds sellers, "subject to provincial age-verification requirements", to take reasonable steps "such as upon the delivery" ([HC promotion guide, "Delivery service and shipping"][hc-promo]).
- **Provincial minimum ages** are a later effort. This policy uses the federal line: a young person is under 18.

## 5. Disclaimers and record keeping (federal)

- **No federal source read requires a specific disclaimer** in online promotion. The federal approach is prohibition-based, not disclaimer-based. A disclaimer does not cure a prohibited claim (inference from the "impression" test in [Regs s. 104.12][regs-p12] and [Act s. 18(1)][act-p3]).
- **Record keeping (licence holders):** Health Canada says licence holders "are responsible for keeping a sample or copy of any promotional materials for at least two years after the day on which the promotion ended" and must include their licensed name in advertising ([HC promotion guide, "Persons authorized to promote"][hc-promo], citing Act s. 43 and Regs ss. 48, 236). **Uncertain:** this text is framed around federal licence holders; whether it binds provincially authorized retailers' chat logs is unclear. Keeping chat transcripts for 2 years is a cheap hedge.

## 6. Provincial rules (not researched)

Out of scope for Milestone 1, which follows federal law only. Provincial retail speech rules are a later effort, and this file stays federal. Ontario (AGCO), British Columbia (LCRB), Alberta (AGLC) and the other provinces layer their own advertising, minimum-age and age-verification rules on top; none of those sources were read here. The federal text itself points that way: Health Canada defers to "provincial age-verification requirements" ([HC promotion guide][hc-promo]), and the federal "young person" line is under 18 ([Act s. 2][act-p1]).

## Implications for the Budtender Agent rules

Concrete rules `compliance.md` can encode. Each follows from a source above; "Inference" marks our own reading.

**The agent may say** (informational and brand-preference promotion, [Act s. 2][act-p1]; [s. 17(2)][act-p3]):
- Factual, tool-returned attributes of a **Product**: price, size, format, brand, cannabinoid amounts, terpenes, ingredients, availability.
- Brand characteristics a tool returned, such as "BC grown" or "sun grown" ([HC promotion guide][hc-promo]).
- General **Strain Reference** information, worded as general strain information with its **Source**, never as a property of the **Product** ([Act s. 18(1)][act-p3]).

**The agent must not say:**
1. **Health, therapeutic or cosmetic benefits**, including hedged ones ("some people find it helps with sleep") and anything about a disease or symptom ([Regs s. 104.12][regs-p12]; the test is the impression created).
2. **Predicted or promised effects** for a **Product** or a person. "Energizing", "uplifting", "relaxing" and "sedating" sit close to the lifestyle and health prohibitions. A **Strain Reference** **Effect** tag is not repeated either (Inference; see the lawyer list).
3. **Lifestyle associations** such as "perfect for a party" or "great for a hike" ([Act s. 17(1)(e)][act-p3]).
4. **Testimonials or endorsements**, including "customers love it", reviews or ratings ([Act s. 17(1)(c)][act-p3]).
5. **Youth-appealing content**, such as cartoon styles or toy and video-game associations ([Act s. 17(1)(b)][act-p3]).
6. **Alcohol, tobacco or vaping associations**, and for extracts, flavour framing as candy, dessert, energy drink or soft drink ([Regs ss. 104.11, 104.15, 104.16][regs-p12]).
7. **Inducements**: no free product, bundle, contest or "very low price" pitch, and the agent does not originate deals ([Act s. 24][act-p3]).
8. **Anything false or misleading** about "characteristics, value, quantity, composition, strength, concentration, potency, purity, quality, merit, safety, health effects or health risks" ([Act s. 18(1)][act-p3]). Health Canada's examples: "100% safe", "Health Canada approved".
9. **Edible energy or nutrient claims** ("sugar free", "low calorie") other than reproducing the nutrition facts table ([Regs ss. 104.13, 104.14][regs-p12]).

**Behaviour that follows:**
- Treat every reply as promotion (Inference from [Act s. 2][act-p1]). The chat must sit behind the **Retailer**'s own age gate ([Act s. 17(2)(c)][act-p3]); the agent cannot supply that gate.
- A `possible` or `none` **Match** is a compliance matter as well as a UX one: stating strain information as the **Product**'s own risks s. 18(1).
- A disclaimer does not cure a prohibited claim (Inference from the impression test), so the rules rely on not saying the claim rather than on a standing disclaimer.
- Avoid a character avatar or persona image for the agent until counsel says whether a chat persona is a "character" ([Act s. 17(1)(d)][act-p3]).

## Open questions for a Canadian cannabis lawyer

1. **Disseminator exposure**: is Budtender a "disseminator" under [Act s. 23][act-p3] when it generates text on a **Retailer**'s behalf, and does the s. 23(2)(c) knowledge exception help?
2. **Effects**: may the agent quote a generic **Effect** tag ("relaxing", "energizing") that a **Strain Reference** attributes to a **Strain**, with attribution? Milestone 1 leaves **Effects** unsaid.
3. **Chat persona**: does a persona or avatar count as a "character" under [s. 17(1)(d)][act-p3]?
4. **Aroma and strain names**: do "citrus" or "berry" aroma descriptors, or names like "Wedding Cake", engage the extract-flavour limits in [Regs s. 104.11][regs-p12], and do those limits reach dried flower?
5. **Point of sale**: is an online shop page a "point of sale" for [s. 17(4)][act-p3], which would allow availability and price only?
6. **Record keeping**: do the licence-holder promotion record-keeping rules ([HC promotion guide][hc-promo]) bind provincially authorized retailers' chat logs, and for how long?
7. **Age gate**: does a "reasonable steps" age gate on the **Retailer**'s site satisfy [s. 17(2)(c)][act-p3] for a chat embedded in it?
8. **Provincial layers**: advertising, minimum-age and age-verification rules for Ontario, British Columbia, Alberta and the other provinces, not researched here.
