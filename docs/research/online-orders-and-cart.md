# Where may a Canadian Retailer take an online order, and may the Budtender Agent add to the Cart?

Research for [issue 6](https://github.com/Goulartvic/personal-budtender/issues/6), part of the Milestone 2 map ([issue 4](https://github.com/Goulartvic/personal-budtender/issues/4)). Researched 2026-12-03.

> **Not legal advice.** This is an engineering summary of primary sources, written so the Milestone 2 spec can decide what the **Widget** may do at the **Cart**. It is not advice on whether any particular **Retailer**'s **Storefront** complies. The open questions at the end need a Canadian cannabis lawyer before a real **Retailer** is onboarded.

Builds on [the Milestone 1 federal compliance research](https://github.com/Goulartvic/personal-budtender/blob/milestone-1/.scratch/budtender-core/research/canadian-chat-compliance.md) (promotion, informational promotion, the age gate, inducements, disseminator exposure). That note is not repeated here; this file adds what changes once the **Budtender Agent** can put a **Product** in a **Cart**.

Status: **Ontario and British Columbia verified** against statute and regulation text. Every other province and territory is **unverified**; see the table and the open questions. Provincial speech rules stay out of scope.

## TL;DR

- **Online sale by a private Retailer is expressly allowed in British Columbia and Ontario.** BC licensees may sell "in the retail store, through an online system or by telephone" ([BC Reg s. 4][bc-clr]); Ontario stores may distribute in person, "in an area immediately adjacent to" the store, or "by delivery" ([ON Act s. 20][on-cla]), and Ontario caps "a single transaction online or over the telephone" ([ON Act s. 21(3)][on-cla]).
- **Recommend the Demo Storefront pretends to be in British Columbia.** BC's regulation defines an "online system" as one operated "by the licensee, or … by a third party on behalf of the licensee" ([BC Reg s. 1][bc-clr]), which is exactly the position a **Storefront** with a Budtender **Widget** is in. It also allows online payment, delivery by a delivery service or common carrier, and a single clear 30 g per-transaction cap. Ontario is the fallback.
- **Adding to the Cart is not itself prohibited by any federal text read.** The words the agent uses to suggest a **Product** are promotion and stay within informational promotion behind the age gate (Milestone 1). The new risk is **inducement** ([Act s. 24][act-p3]): the agent must not add or offer anything free, bundled, or tied to a purchase, must not pitch delivery as a reward, and must not nudge a customer toward more cannabis than they asked for ([HC promotion guide, "Inducements"][hc-promo]).
- **The 30 g dried-equivalent cap is a per-transaction rule in both BC and Ontario** ([BC Reg s. 5(1)(g)][bc-clr]; [ON Act s. 21(3)][on-cla]). The order belongs to the **Storefront**, which must enforce it at checkout; the agent should still refuse to build a **Cart** it knows exceeds the cap.
- **Age and identity checks stay with the Storefront and the Retailer.** The legal ID check happens at hand-over (in store or on delivery) ([BC Act s. 69(4)][bc-ccla]; [BC Reg s. 5(2.1)(d)–(e)][bc-clr]; [HC promotion guide, "Delivery service and shipping"][hc-promo]). The **Widget** must sit behind the **Storefront**'s age gate (19+ in BC and Ontario) before it shows anything, so the agent never reaches the **Cart** with an un-gated visitor.
- **The Cart must be the Retailer's own, tied to one store.** Ontario requires that a delivered order "was placed with that store" ([ON Reg s. 20.2(6)(b)][on-reg]); Budtender must never be the seller of record ([Act s. 2 "sell" includes "offer for sale"][act-p1]; [s. 10][act-p2]).

## Sources

Primary sources fetched for this note (Milestone 1's sources are reused where marked):

- [act-p1]: Cannabis Act, S.C. 2018, c. 16, ss. 1–8 (definitions, possession) — https://laws-lois.justice.gc.ca/eng/acts/c-24.5/page-1.html
- [act-p2]: Cannabis Act ss. 8.1–15 (distribution, selling) — https://laws-lois.justice.gc.ca/eng/acts/c-24.5/page-2.html
- [act-p3]: Cannabis Act ss. 16–36 (promotion, inducements, display, selling) — https://laws-lois.justice.gc.ca/eng/acts/c-24.5/page-3.html
- [act-s69]: Cannabis Act s. 69 (provincially authorized selling) — https://laws-lois.justice.gc.ca/eng/acts/C-24.5/section-69.html
- [hc-promo]: Health Canada, "Promotion of cannabis: Prohibitions and permissions in the Cannabis Act and Regulations" — https://www.canada.ca/en/health-canada/services/drugs-medication/cannabis/laws-regulations/promotion-prohibitions.html
- [on-cla]: Ontario, Cannabis Licence Act, 2018, S.O. 2018, c. 12, Sched. 2 — https://www.ontario.ca/laws/statute/18c12
- [on-reg]: Ontario, O. Reg. 468/18 (General) under the Cannabis Licence Act, 2018 — https://www.ontario.ca/laws/regulation/180468
- [bc-ccla]: British Columbia, Cannabis Control and Licensing Act, S.B.C. 2018, c. 29 — https://www.bclaws.gov.bc.ca/civix/document/id/complete/statreg/18029
- [bc-clr]: British Columbia, Cannabis Licensing Regulation, B.C. Reg. 202/2018 — https://www.bclaws.gov.bc.ca/civix/document/id/complete/statreg/202_2018

[act-p1]: https://laws-lois.justice.gc.ca/eng/acts/c-24.5/page-1.html
[act-p2]: https://laws-lois.justice.gc.ca/eng/acts/c-24.5/page-2.html
[act-p3]: https://laws-lois.justice.gc.ca/eng/acts/c-24.5/page-3.html
[act-s69]: https://laws-lois.justice.gc.ca/eng/acts/C-24.5/section-69.html
[hc-promo]: https://www.canada.ca/en/health-canada/services/drugs-medication/cannabis/laws-regulations/promotion-prohibitions.html
[on-cla]: https://www.ontario.ca/laws/statute/18c12
[on-reg]: https://www.ontario.ca/laws/regulation/180468
[bc-ccla]: https://www.bclaws.gov.bc.ca/civix/document/id/complete/statreg/18029
[bc-clr]: https://www.bclaws.gov.bc.ca/civix/document/id/complete/statreg/202_2018

## 1. Where a private Retailer may sell online

**Federal frame.** The Cannabis Act lets a person "possess, sell or distribute cannabis if the person is authorized to sell cannabis under a provincial Act" containing four measures: sell only federally licensed cannabis, no sales to young persons, keep records, and prevent diversion ([Act s. 69(1), (3)][act-s69]). So whether a private **Retailer** may take an online order is entirely a provincial question. Federally, delivery is allowed "subject to provincial or territorial legislation" ([HC promotion guide, "Delivery service and shipping"][hc-promo]).

### Ontario (verified)

- **Channels.** A retail store authorization holder "shall ensure that cannabis sold by the holder is distributed only, (a) in person in the cannabis retail store or in an area immediately adjacent to it; or (b) by delivery" ([ON Act s. 20][on-cla]). Online and telephone sales are assumed by the per-transaction limit, which applies to "a single transaction online or over the telephone" ([ON Act s. 21(3)][on-cla]). Delivery is a prescribed service the store may sell ([ON Reg s. 18, para. 4][on-reg]).
- **Click-and-collect (curbside).** Distribution "in an area immediately adjacent to the store" only between 7 a.m. and 11 p.m., and only by "the holder or an employee of the holder" ([ON Reg s. 20.1][on-reg]).
- **Delivery.** Only by "the holder or an employee of the holder"; "in its original, unopened packaging"; only "to a residence or private place"; only "to an individual who is located at the address provided in the order"; only between 9 a.m. and 11 p.m. while the store is open ([ON Reg s. 20.2(1)][on-reg]). The store may not operate "entirely or predominantly as a delivery business" ([ON Reg s. 20.2(4)][on-reg]). Cannabis is not removed from inventory "until an order to purchase the cannabis has been placed" and is not delivered "unless the order to purchase the cannabis was placed with that store" ([ON Reg s. 20.2(6)][on-reg]).
- **Third parties.** It is a condition of the authorization "that the holder not enter into contracts or agreements with any person or entity for the provision of cannabis distribution services", except with the Ontario Cannabis Retail Corporation or an employee ([ON Reg s. 14][on-reg]).
- **Website duties.** A holder using "a website, app or other similar online platform" must display the authorization number, the holder's name, and the store's operating name and address on it ([ON Reg s. 13(1)(b)][on-reg]), and the cannabis retail seal must be "prominently displayed" on it ([ON Reg s. 19(2)(b)][on-reg]).
- **Other conditions.** No sale to anyone under 19 ([ON Act s. 7(4)(b)][on-cla]); no sale to a person who "is or appears to be intoxicated" ([ON Act s. 7(5)][on-cla]); only cannabis bought from the Ontario Cannabis Retail Corporation ([ON Act ss. 18–19][on-cla]); "only through recorded sales" ([ON Act s. 22][on-cla]); a minimum price may be prescribed ([ON Act s. 7(3)][on-cla]).

### British Columbia (verified)

- **Channels.** A retail store licence authorizes selling cannabis "in the retail store, through an online system or by telephone to patrons" if hand-over follows s. 5(1)(e) ([BC Reg s. 4(a)][bc-clr]). An "online system" is "an internet site, application or other platform for the online sale by a licensee … that is administered or operated, in whole or in part, (a) by the licensee, or (b) by a third party on behalf of the licensee" ([BC Reg s. 1][bc-clr]), and it "must be administered or operated … in compliance with the laws, rules and requirements that apply to the licensee" ([BC Reg s. 5(1)(u)][bc-clr]).
- **Payment.** Payment "must take place in the retail store unless the patron purchased cannabis through an online system or by telephone" ([BC Reg s. 5(1)(d)][bc-clr]). So reserve-online-pay-in-store and pay-online both work.
- **Hand-over.** Transfer of possession must happen "in the retail store" or "on delivery made in accordance with subsection (2.1)" ([BC Reg s. 5(1)(e)][bc-clr]).
- **Delivery.** By the licensee or an employee, a delivery service provider, or a common carrier ([BC Reg s. 5(2.1)(a)][bc-clr]); between 9 a.m. and 11 p.m.; at "the address in British Columbia specified by the patron when purchasing", or, for the licensee's own staff, "at a location immediately outside the retail store" ([BC Reg s. 5(2.1)(b)–(c)][bc-clr]). The deliverer "must obtain the name and signature of the patron"; without them "the cannabis must not be delivered" ([BC Reg s. 5(2.1)(d)–(e)][bc-clr]). The licensee keeps a record for each delivery, including what was delivered, the price, the delivery fee and the recipient's name and signature ([BC Reg, record-keeping rules, para. (b.1)][bc-clr]).
- **Other conditions.** Maximum "30 g of dried cannabis or an equivalent amount" and 4 plants per transaction ([BC Reg s. 5(1)(g)–(g.1)][bc-clr]); no sale "to a person who intends to deliver the cannabis to another person for compensation" ([BC Reg s. 5(1)(f)][bc-clr]); original, never-opened packaging ([BC Reg s. 5(1)(i)][bc-clr]). A "minor" is "an individual who is under 19 years of age" ([BC Act s. 1][bc-ccla]), and a person "must not sell cannabis or a cannabis accessory to a minor" ([BC Act s. 69(1)][bc-ccla]).

### Per-jurisdiction table

"Unverified" means no primary source was read for this note. Nothing in an unverified row is a finding.

| Jurisdiction | Private Retailer online sale | Delivery | Click-and-collect / reserve online | Per-order cap | Min. age | Status |
|---|---|---|---|---|---|---|
| British Columbia | Yes, incl. third-party-operated online system | Yes: staff, delivery service, or common carrier; name and signature | Yes; pay online or in store | 30 g dried-equivalent, 4 plants | 19 | Verified |
| Ontario | Yes (online and telephone transactions) | Yes: holder or employees only; residence or private place | Yes; curbside in adjacent area | 30 g dried-equivalent | 19 | Verified |
| Alberta | Unverified | Unverified | Unverified | Unverified | Unverified | Unverified |
| Saskatchewan | Unverified | Unverified | Unverified | Unverified | Unverified | Unverified |
| Manitoba | Unverified | Unverified | Unverified | Unverified | Unverified | Unverified |
| Quebec | Unverified | Unverified | Unverified | Unverified | Unverified | Unverified |
| New Brunswick | Unverified | Unverified | Unverified | Unverified | Unverified | Unverified |
| Nova Scotia | Unverified | Unverified | Unverified | Unverified | Unverified | Unverified |
| Prince Edward Island | Unverified | Unverified | Unverified | Unverified | Unverified | Unverified |
| Newfoundland and Labrador | Unverified | Unverified | Unverified | Unverified | Unverified | Unverified |
| Yukon | Unverified | Unverified | Unverified | Unverified | Unverified | Unverified |
| Northwest Territories | Unverified | Unverified | Unverified | Unverified | Unverified | Unverified |
| Nunavut | Unverified | Unverified | Unverified | Unverified | Unverified | Unverified |

Sources for the verified rows are in the Ontario and British Columbia subsections above.

### Recommendation: the Demo Storefront pretends to be in British Columbia

Reasons, in order of weight:

1. **BC's text names Budtender's position.** An "online system" may be "operated, in whole or in part … by a third party on behalf of the licensee" ([BC Reg s. 1][bc-clr]). No Ontario text read addresses a third-party online platform, and Ontario's bar on third-party "cannabis distribution services" ([ON Reg s. 14][on-reg]) is an open question for any third party touching the order flow.
2. **Every Cart flow is allowed.** Pay online, reserve online and pay in store, and delivery are all expressly covered ([BC Reg ss. 4(a), 5(1)(d)–(e)][bc-clr]), so the **Demo Storefront** can model whichever checkout a commerce platform offers.
3. **One clean cart rule.** "The maximum amount of cannabis that may be sold to a patron in a transaction is 30 g of dried cannabis or an equivalent amount" ([BC Reg s. 5(1)(g)][bc-clr]), with the equivalence tied to federal Schedule 3 ([BC Reg s. 2][bc-clr]).
4. **One age line.** 19 ([BC Act s. 1][bc-ccla]), which the **Demo Storefront**'s age gate uses.

Ontario is a sound fallback. If the **Demo Storefront** pretends to be in Ontario, it must show the authorization number, operating name and address, and the retail seal on the site ([ON Reg ss. 13(1)(b), 19(2)(b)][on-reg]), and delivery is by store staff only ([ON Reg s. 20.2(1)][on-reg]).

## 2. Does adding to the Cart, or suggesting it, conflict with promotion or inducement rules?

**Suggesting is promotion; adding is an action.** A sentence such as "It's $34.99 for 3.5 g and in stock. Want me to add it to your cart?" is a representation made for the purpose of selling, so it is promotion, and it fits informational promotion (availability and price) behind the age gate, as Milestone 1 found. The add-to-cart call that follows a customer's "yes" is not a representation (Inference from the definition of "promote" in [Act s. 2][act-p1]). Nothing in the federal text read prohibits it.

**Inducement is the new risk.** A seller may not "provide or offer to provide cannabis or a cannabis accessory … without monetary consideration or in consideration of the purchase of any thing", nor any other thing or service "as an inducement for the purchase" ([Act s. 24(1)(a)–(c)][act-p3]). Health Canada adds that inducements must not encourage "non-users to begin using cannabis" or "users or non-users to engage in excessive or heavy consumption", and that "it is not necessary to meet the definition of promote … to be non-compliant with section 24" ([HC promotion guide, "Inducements"][hc-promo]). Its examples include "Free rolling papers with purchase of cannabis product X" and "Bonus pre-roll in every 5-pack"; a delivery service "may not be provided or offer to be provided as an inducement" ([HC promotion guide][hc-promo]).

So, for the agent's **Cart** tool (Inference from the above):

- It adds only what the customer asked for, in the quantity they asked for. It never adds an item on its own initiative.
- It never adds, offers or mentions anything free, bonus, bundled or "with purchase", including an **Accessory**. Suggesting a paid **Accessory** that has an **Accessory fit** stays factual and the customer decides.
- It never pitches a quantity upgrade ("get the 28 g, it's better value") or a threshold ("add one more for free delivery"). Price-per-gram facts may be stated if asked; "a very low sale price may be considered an inducement" ([HC promotion guide][hc-promo]), so the agent does not originate or amplify deals.
- **Self-service display** ([Act s. 36][act-p3]) prohibits selling cannabis "by means of a display that allows for self-service". Provinces expressly authorize online sales ([BC Reg s. 4(a)][bc-clr]; [ON Act s. 21(3)][on-cla]), so an online shop is presumably not caught, but no source read says so. Open question.

## 3. Age, purchase limits, and other checks at the Cart

**Age.** Federally, selling to under-18s is prohibited, and belief in age is no defence "unless the accused took reasonable steps to ascertain the individual's age" ([Act s. 10(1)(b), (3)][act-p2]); Health Canada gives "upon the delivery" as an example of when to check ([HC promotion guide, "Delivery service and shipping"][hc-promo]). BC's defence requires the seller to "require the individual to produce prescribed identification" and examine it ([BC Act s. 69(4)][bc-ccla]); the prescribed ID is a passport, driver's licence or government photo ID plus a second piece ([BC Reg s. 37][bc-clr]). In both provinces read, that check happens at hand-over, in store or on delivery ([BC Reg s. 5(1)(e), (2.1)(d)–(e)][bc-clr]; [ON Reg s. 20.2(1)][on-reg]), which is the **Storefront**'s and the **Retailer**'s job, not the agent's. What the chat needs is the **Storefront**'s age gate before the **Widget** renders, because every reply is promotion ([Act s. 17(2)(c)][act-p3], Milestone 1). For BC and Ontario that gate is 19+ ([BC Act s. 1][bc-ccla]; [ON Act s. 7(4)(b)][on-cla]).

**Purchase limit.** Federal law caps public possession at 30 g dried-equivalent for an adult ([Act s. 8(1)(a)][act-p1]) and caps distribution by an individual at the same amount "unless authorized" ([Act s. 9(1)(a)(i)][act-p2]); equivalents come from Schedule 3 ([Act s. 2(4)][act-p1]). The provinces turn this into an order rule: BC caps "a transaction" ([BC Reg s. 5(1)(g)][bc-clr]); Ontario caps "a single transaction online or over the telephone" and the amount "distributed to an individual during a single visit in person or by delivery" ([ON Act s. 21(3)–(4)][on-cla]). The limit binds the **Retailer** at the sale, so the **Storefront** must enforce it at checkout. The agent should also not knowingly build a **Cart** over the cap: before adding, compute the **Cart**'s dried-equivalent total from Schedule 3 and, if the add would exceed 30 g, say so and not add (Inference). That needs each **Product**'s class and net amount from the live catalog; the Schedule 3 equivalence table itself was not re-read for this note.

**Other checks that stay with the Storefront.** Delivery address in BC ([BC Reg s. 5(2.1)(b)–(c)][bc-clr]) or a residence or private place in Ontario ([ON Reg s. 20.2(1)][on-reg]); delivery hours ([BC Reg s. 5(2.1)][bc-clr]; [ON Reg s. 20.2(1)][on-reg]); name and signature on delivery ([BC Reg s. 5(2.1)(d)][bc-clr]); not selling to an intoxicated person ([ON Act s. 7(5)][on-cla]) or to someone reselling by delivery ([BC Reg s. 5(1)(f)][bc-clr]); recorded sales and delivery records ([ON Act s. 22][on-cla]; [BC Reg, record-keeping rules][bc-clr]). None of these can be checked from a chat, and the agent should not claim they have been.

## 4. Constraints on a third-party chat placing items in a Retailer's Cart

- **Budtender is never the seller.** "Sell" includes "offer for sale" ([Act s. 2][act-p1]), and selling without authorization is prohibited ([Act s. 10(1)][act-p2]); only a provincially authorized person may sell ([Act s. 69][act-s69]). The **Cart**, the order, the price and the checkout must be the **Retailer**'s, as the glossary already says. Budtender should not hold inventory, set prices, take payment or create orders (Inference).
- **The Cart is per store.** Ontario requires the order to be "placed with that store" that delivers it ([ON Reg s. 20.2(6)(b)][on-reg]), and Ontario authorizations are per store ([ON Act s. 4(5)][on-cla]). A **Retailer** with several locations needs the **Widget** bound to one store's catalog and **Cart** (Inference).
- **BC permits a third-party online system** "on behalf of the licensee", but it must run "in compliance with the laws, rules and requirements that apply to the licensee" ([BC Reg ss. 1, 5(1)(u)][bc-clr]). The **Widget** therefore inherits the **Retailer**'s obligations, including the 30 g cap.
- **Ontario bars third-party "cannabis distribution services"** ([ON Reg s. 14][on-reg]). A chat that only places items in the **Retailer**'s own **Cart** does not handle cannabis, so it is probably not a distribution service, but "distribute" is defined broadly federally ("making available in any manner, whether directly or indirectly, and offering to distribute", [Act s. 2][act-p1]). Open question.
- **Disseminator exposure** carries over from Milestone 1 ([Act s. 23][act-p3]).

## Implications for the Milestone 2 spec

1. The **Demo Storefront** pretends to be a BC private **Retailer**: age gate 19+, online payment, delivery and in-store pickup both offered, 30 g dried-equivalent cap per order.
2. The **Widget** renders only after the **Storefront**'s age gate is passed.
3. The agent's add-to-**Cart** tool runs only on an explicit customer request for a named **Product** and quantity, never on the agent's initiative.
4. The tool refuses an add that would take the **Cart** over 30 g dried-equivalent and says why. The **Storefront** still enforces the cap at checkout.
5. No free, bonus, bundled or "with purchase" items, no quantity or free-delivery nudges, and no originated deals.
6. Checkout, payment, ID checks, delivery and order records stay with the **Storefront**. The agent never says the customer has been age-verified or that an order is placed.

## Open questions for counsel

1. **Unverified jurisdictions.** Whether private retailers may sell online, deliver or offer click-and-collect, and with what caps and ages, in Alberta, Saskatchewan, Manitoba, Quebec, New Brunswick, Nova Scotia, Prince Edward Island, Newfoundland and Labrador, Yukon, the Northwest Territories and Nunavut. Ontario's Cannabis Control Act, 2017 ID rules (s. 7(2)–(3)) were also not read.
2. **Offering for sale.** Is a third-party chat that offers to add a **Product** to a **Retailer**'s **Cart** itself "offering for sale" under [Act s. 2][act-p1] and [s. 10][act-p2], or is it acting for the authorized **Retailer**?
3. **Ontario third parties.** Does [ON Reg s. 14][on-reg]'s bar on third-party "cannabis distribution services" reach software that places items in a **Retailer**'s **Cart**? Is there any Ontario rule on third-party online platforms like BC's "online system"?
4. **Self-service display.** Does [Act s. 36][act-p3] apply to an online shop or to an agent-assisted **Cart**?
5. **Inducement edges.** Is suggesting a paid **Accessory** with an **Accessory fit**, or stating a lower price per gram for a larger size when asked, an inducement under [Act s. 24][act-p3]?
6. **Who enforces the cap.** If the **Storefront**'s platform does not enforce the 30 g per-transaction cap, does a **Widget** that added items to the **Cart** share the **Retailer**'s exposure?
7. **Intoxication.** Ontario bars sale to a person who "appears to be intoxicated" ([ON Act s. 7(5)][on-cla]). Must the agent act on signs of intoxication in the chat, for example by not adding to the **Cart**?
