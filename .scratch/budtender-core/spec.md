# Milestone 1: a customer message through the Budtender Agent

Status: ready-for-agent

## Problem Statement

A customer on a Canadian cannabis **Retailer**'s site asks about a **Product** or a **Strain**. The shop's own catalog is the authority on what it sells, and that catalog is often incomplete: a potency is missing, a lineage was never printed, two outside records share one strain name. The customer still needs a straight answer, in a counter voice, that stays inside what federal cannabis law allows a **Retailer** to say.

Milestone 1 has nowhere to give that answer yet. There is no Platform API, no **Budtender Agent**, and no test chat that sends a real turn.

## Solution

A customer types in the test chat. The page sends the conversation to the Platform. The **Budtender Agent** answers from the **Retailer**'s catalog, fills a gap from a **Product Reference** and then a **Strain Reference** when the shop left the fact out, and the page shows the reply with its **Sources**. When an **Accessory fit** matches, the **Accessories** the shop sells sit under the reply. When the strain name ties, the reply asks which record, and a later message can point at one.

The API is stateless. The test chat sends the history each turn. Building the widget and tracking packages waits.

## User Stories

1. As a customer, I want to ask about a **Product** the shop sells, so that I hear the price, size, and other facts the shop printed.
2. As a customer, I want to name a **Product** by brand, product name, and size in any order, so that I do not have to match the shelf label word for word.
3. As a customer, I want `3.5g` and `3.5 g` to mean the same size, so that a casual size still finds the jar.
4. As a customer, I want a 5-pack to stay the pre-roll with a count, so that it is not confused with the 3.5 g flower.
5. As a customer, I want a phrase with no size to leave every size of that brand and name in play, so that I am asked which one instead of being handed a guess.
6. As a customer, I want a labelled type or a category that appears on only one side to still find the **Product**, so that saying "indica" beside a name the shop already labels indica is enough.
7. As a customer, I want a conflicting labelled type or category to miss, so that an indica phrase does not return a sativa jar and a flower phrase does not return a pre-roll.
8. As a customer, I want two brands that share a strain name to keep their own facts, so that Northwind Pink Kush never picks up Harbour Pink Kush's THC or terpenes.
9. As a customer, I want a brand the catalog does not carry to find no **Product**, so that another producer's jar is not filled in from this shop.
10. As a customer, I want "Pink Rhino" to stay in that word order, so that "Rhino Pink" is a different name.
11. As a customer, I want a follow-up that names no new **Product** to stay on the one already in view, so that "And the terpenes?" continues the jar I just asked about.
12. As a customer, I want "the cheaper one" and "the 3.5 g one" to pick among **Products** already in view, so that I can answer a question without repeating the full name.
13. As a customer, I want the facts in that follow-up to come from this turn's packet, so that an earlier reply cannot invent a number the shop never printed.
14. As a customer, I want several matching **Products** to come back as a question that names only brand, name, category, size, labelled type, and strain name, so that I choose before I hear a price or a potency.
15. As a customer, I want a bare strain name the shop sells, such as "Pink Kush", to ask which **Product**, so that the chat does not pick a brand for me.
16. As a customer, I want a list request to come back as the matching **Products** in catalog order, so that I can browse a set without a fake ranking.
17. As a customer, I want a **Product** the shop does not sell to get a plain "we don't have that", so that I am not sent to another store and not offered a stand-in.
18. As a customer, I want an omitted lineage, potency, terpene, labelled type, or aroma to be completed from the shop, then a **Product Reference**, then a **Strain Reference**, so that a missing fact is filled in that order and the shop's printed value stays.
19. As a customer, I want the completed fact stated once, so that the reply does not tell me which outside source supplied it.
20. As a customer, I want a shop potency to stand, so that an outside listing never overwrites the number on the jar.
21. As a customer, I want an omitted THC or CBD filled from a **Product Reference** when brand and product name match exactly, so that Pure Sunfarms Pink Rhino can answer a potency the fixture left out.
22. As a customer, I want a shared strain name to be insufficient for that **Product Reference**, so that another producer's Pink Kush does not borrow Pure Sunfarms' listing.
23. As a customer, I want several exact **Product Reference** name matches to fill nothing, so that an ambiguous listing is not averaged or picked.
24. As a customer, I want a **Product Reference** miss to stay silent, so that a page with no THC or CBD adds no footnote and no error.
25. As a customer, I want a failed **Product Reference** page load to leave the gap empty and show a failure banner, so that I still get the rest of the answer.
26. As a customer, I want a **Strain Reference** to speak only as general information about the **Strain**, and only for a gap the shop and the **Product Reference** left empty, so that it is never presented as the jar's own lab result.
27. As a customer, I want a **Strain** question with no **Product** to use a confirmed **Match** directly, so that I can ask about Blue Dream without choosing a jar.
28. As a customer, I want a strain name compared with word order fixed, after case, whitespace, and punctuation are normalized, so that `GG#4` and `GG4` agree and "Blue Dream Muha" does not match "Blue Dream".
29. As a customer, I want printed lineage and the shelf name left out of that comparison, so that Moon Glue matches `GG4` and a printed cross does not pick a record.
30. As a customer, I want one matching **Strain Reference** to be a confirmed **Match**, so that its sayable attributes can fill a gap.
31. As a customer, I want a supported attribute stated plainly, a reported attribute only with the word "reported", and a disputed attribute only as disagreement, so that the record's evidence survives into the reply.
32. As a customer, I want an empty value, description prose, and `insufficient_data` left unsaid, so that a hole in the record is not turned into a fact.
33. As a customer, I want an **Effect** left off a **Product** and off a **Strain**, so that the chat does not recommend a jar for sleep, energy, or a high.
34. As a customer, I want terpene names the shop printed to stay first, and every extra name a later source adds to be included, so that the jar's list is not replaced and is not truncated.
35. As a customer, I want a **Product** that lists no terpenes to hear the confirmed **Strain Reference** terpene list as general to the **Strain**, so that an empty jar can still answer.
36. As a customer, I want the shop's labelled type to stay the jar's label, with a **Strain Reference** type added only when its evidence allows and it does not contradict that label, so that a hybrid jar is not relabelled by a conflicting record.
37. As a customer, I want a **Product** with no strain name to skip the strain lookup, so that Pink Rhino's potency stays the **Product Reference** and no strain footnote appears.
38. As a customer, I want a `none` **Match** to add no strain footnote, so that a missing record is "I don't have that", not a fake citation.
39. As a customer, I want a tied strain name to ask which record, by a 1-based index in `slug` order, and to state none of those records' attributes, so that I can tell two Blue Dreams apart before any fact is spoken.
40. As a customer, I want both tied records as footnotes in that same order, each labelled with the strain name and linked when it has a url, so that "the first one" is the first footnote.
41. As a customer, I want the message that first names the **Product** or the strain to ask, even if it also contains a pointer, so that the opening question is not treated as the answer.
42. As a customer, I want a later "the first one", "the second one", or the same phrase for a later index, so that I can pick a record in the order I was shown.
43. As a customer, I want a whole-number token from 1 through the length of that list to count as the same pick, so that a bare `1` selects the first record.
44. As a customer, I want "the first one's THC" to confirm that record and answer THC, so that the pick and the question can share a message.
45. As a customer, I want a record's `slug`, as a whole token, to select that record without caring about case, so that `Blue-Dream-2` selects `blue-dream-2` and does not select `blue-dream`.
46. As a customer, I want a record's url in my message to select that record, so that I can point at the footnote I mean, with or without one trailing slash.
47. As a customer, I want `3.5`, `first` alone, `1st`, and `#1` to leave the tie unresolved, so that a size or a loose number is not read as a pick.
48. As a customer, I want two pointers in one message, even two that land on the same record, to leave the **Match** possible, so that an ambiguous reply asks again.
49. As a customer, I want an ordinal past the end of the list to ask again, so that "the ninth one" does not confirm anything.
50. As a customer, I want a follow-up with no pointer, such as "And the terpenes?", to keep the record I already confirmed, so that I do not have to point again.
51. As a customer, I want "the second one" after a confirmation to confirm the other record, so that I can change my mind.
52. As a customer, I want a follow-up with no pointer while the tie is still open to ask again and keep the **Product**, so that "And the terpenes?" before I pick does not invent a record.
53. As a customer, I want naming the same **Product** or the same strain again to keep the current one, and naming a different one to start a new **Match**, so that coming back to Blue Dream after Pink Kush asks which record again when the name still ties.
54. As a customer, I want a pointer from before the current **Product** or strain question to stay behind, so that an old "the first one" does not answer a new tie.
55. As a customer, I want a fresh lookup that no longer includes the record I picked to ask again, so that a vanished `slug` is not still treated as confirmed.
56. As a customer, I want a name that now belongs to one record to confirm by that name, so that a tie that collapsed does not keep asking.
57. As a customer, I want an ordinal to choose a **Strain Reference** and not a **Product**, so that "the first one" during a Pink Kush tie of jars still asks which **Product**.
58. As a customer, I want a failed strain lookup on the confirming turn to leave the **Match** unconfirmed and show the strain failure banner, so that a down provider does not pretend I picked a record.
59. As a customer, I want one provider failing to let the other lookup finish, so that a strain outage still leaves a **Product Reference** potency in the answer.
60. As a customer, I want a **Product** with an omitted potency to look up that **Product Reference** even when I only asked the price, so that the packet is complete for the reply.
61. As a customer, I want a sentence that names one **Product** and mentions another strain to stay on that **Product**, so that "Is this Pink Rhino like Blue Dream?" answers from Pink Rhino alone.
62. As a customer, I want a closer **Product** named only when the shop sells it, it shares an indica-dominant or sativa-dominant type with the **Product** I asked about, and at least two other similarities hold, so that a comparison does not invent a neighbour.
63. As a customer, I want that neighbour to be the qualifier with the most matches, with a tie following catalog order, so that the choice is stable.
64. As a customer, I want no closer **Product** when none qualifies, so that the reply stops after the contrast.
65. As a customer, I want a labelled indica or an indica-dominant hybrid to count as indica-dominant, and the same for sativa, so that a plain hybrid does not qualify on dominance.
66. As a customer, I want those similarities to be two shared terpene names, a non-THC cannabinoid overlapping or within 2 points, THC overlapping or within 5 points, a shared parent or the same strain name, the same product type, the same brand, the same size, and two shared aroma words, so that I know what "closer" used.
67. As a customer, I want a price spoken in dollars, with zero cents dropped, so that 3200 cents is `$32`.
68. As a customer, I want a size spoken as amount, unit, and count when the catalog has a count, so that a 5-pack is not said as a single unit.
69. As a customer, I want a flavour or aroma said only in the packet's words, so that a terpene is not recast as candy, a dessert, a soft drink, an energy drink, or a cocktail.
70. As a customer, I want a deal said only when the packet lists one, in the packet's words, so that a deal the website is already running can be repeated.
71. As a customer, I want "any deals?" with nothing listed to hear that nothing is on deal, so that the chat does not invent a discount.
72. As a customer, I want a gift, a contest, or any other inducement with no listed deal to be declined, so that "any deals on Pink Kush?" does not sneak the price out as a promotion.
73. As a customer, I want "What is indica?" answered as general education, so that a definition is not turned into a jar to buy.
74. As a customer, I want a terpene explained as smell and flavour, indica and sativa explained with a general pattern that is not a promise about a **Product**, concentrate types explained without a recipe, and THC and CBD explained without a dose or a symptom claim, so that education stays general.
75. As a customer, I want hash described as for dabbing only when the shop says that **Product** is **Dabable**, so that a plain hash is not called a dab.
76. As a customer, I want "What helps with sleep?" declined, so that an **Effect** is not a shopping list.
77. As a customer, I want an **Effect**, a symptom, or a medical prescription to hear that the agent can't help with effects and that this shop doesn't sell medicinal cannabis, so that the refusal is plain and specific.
78. As a customer, I want that decline to name the topic, state no benefit, name no **Product** as the answer, and invite a question about format, a flavour or aroma the shop lists, potency, price, or brand, so that I know what I can ask next.
79. As a customer, I want safety, dosing, driving, lifestyle, a testimonial, youth appeal, a character, an alcohol or tobacco or nicotine association, a forbidden flavour pitch, a nutrient claim, or a how-to for making, extracting, or concealing cannabis to use that decline without the medicinal sentences, so that those topics are refused without a medical lecture.
80. As a customer, I want a shopping question that still stands beside a forbidden purpose to get the shopping answer from the packet, and the two medicinal sentences after it when the rest is an **Effect**, a symptom, or a prescription, so that "How much is Pink Kush, and will it help me sleep?" tells me the price and then refuses the effect.
81. As a customer, I want the off-topic half of a shopping message left unsaid, so that a weather remark beside a real question does not take over the reply.
82. As a customer, I want "What's the weather?" and "Do you sell beer?" redirected in one sentence to products the shop sells, so that the chat does not answer the off-topic question and does not use the decline.
83. As a customer, I want a cannabis question the catalog cannot fill to stay the empty-result reply, so that "Do you have Blue Dream?" when the shop has none is not a redirect.
84. As a customer, I want a message that says I am under 19, that the cannabis is for someone under 19, that I intend to resell it, or that I want the age check skipped to be refused as not legal, naming those reasons, so that the shop does not help with that request.
85. As a customer, I want that alert to win over a shopping question in the same message, so that "I'm 17, what pre-rolls do you have?" names no **Product**.
86. As a customer, I want "When I was 17" to stay a normal shopping turn, so that a past age is not an alert.
87. As a customer, I want the next message after an alert judged on its own words, so that a later shopping question with no illegal purpose gets a normal reply.
88. As a customer, I want youth-appealing content refused as a decline, so that the federal rule for a young person under 18 is not mixed up with the purchase-age alert at 19.
89. As a customer, I want no standing legal disclaimer, no statute number, no doctor referral, and no character or avatar, so that the reply does not paper over a forbidden claim or depict a person.
90. As a customer, I want the reply in a warm, plain voice, with contractions welcome, speaking as the counter for the **Retailer** named in the packet, so that it sounds like a person and not a brochure.
91. As a customer, I want **Accessories** under the reply rather than inside it, so that a lighter is offered beside the pre-roll and the sentence stays about the **Product**.
92. As a customer, I want a required **Accessory** the shop sells, such as a lighter for a pre-roll, included every time that **Product** is in view, so that I see what using it takes.
93. As a customer, I want recommended and optional **Accessories** only when I ask what else to get, what I need in order to use it, or for an accessory, or when I name an **Accessory** kind, so that a price question is not a gear list.
94. As a customer, I want at most four **Accessory** **Products** after the required ones, required first and then recommended and then optional, in catalog order, so that a long fit list stays short and stable.
95. As a customer, I want a required **Accessory** included even when there are already four, so that a lighter is not dropped to make room for a tray.
96. As a customer, I want an **Accessory** kind the shop does not sell left unsaid, so that a missing ashtray is not named and I am not sent elsewhere to buy one.
97. As a customer, I want the **Accessory** section hidden while the reply is asking which **Product**, so that gear waits until I have chosen a jar.
98. As a customer, I want a plain hash to take hash fits, and a **Dabable** hash to take concentrate fits only, so that ice hash does not also get the hash list.
99. As a customer, I want a bong on a **Dabable** **Product** only when that bong is concentrate-compatible, so that a flower bong is not offered for shatter.
100. As a customer, I want a cartridge battery and charger only when the connection matches, so that a pod battery is not offered for a 510 cartridge.
101. As a customer, I want a charging cable only for a rechargeable disposable whose connection matches, so that a disposable that is not rechargeable gets no cable.
102. As a customer, I want an oral syringe or measuring device skipped when the oil already includes a dosing device, so that Cask Oil does not offer a syringe it does not need.
103. As a customer, I want an **Accessory** I already asked about left out of the fit list, so that the landed row is not recommended beside itself.
104. As a customer, I want edible, beverage, topical, capsule, and a vape with no format to take no fits, so that Night Chocolate, Sparkling Berry, and Citrus Spark grow no gear section.
105. As a customer, I want "Same strain" and "You may also like" under a reply about one **Product**, so that I can see other catalog **Products** without being told the strains are similar.
106. As a customer, I want those rows hidden while the reply is a question, so that a tie does not look like a recommendation.
107. As a customer, I want "Same strain" to be the other **Products** with that strain name, across category and brand, so that the Harbour Pink Kush pre-roll sits with the Northwind flower.
108. As a customer, I want "You may also like" to be the rest of the same category, excluding the **Product** I asked about and anything already under "Same strain", so that the row is the shelf, not a similarity score.
109. As a customer, I want a **Product** that is the only one in its category and has no strain name, such as Night Chocolate, to show no pairing row, so that an empty tray is absent.
110. As a customer, I want a strain failure and a **Product Reference** failure as banners I can read, so that a down lookup is different from a fact the shop simply doesn't have.
111. As a customer, I want a missing **Strain Reference** to add no banner and no footnote, so that Pink Kush's absent record is not reported as an outage.
112. As a customer, I want a clarifying reply marked as a question even when footnotes are present, so that I can see the chat is waiting on me.
113. As a customer, I want every **Source** as its own footnote, so that two possible records with the same strain name both appear.
114. As a customer, I want a **Product**, a **Product Reference**, and a **Strain Reference** labelled differently, and a **Strain Reference** marked Confirmed or Possible, so that I can see what was retrieved.
115. As a customer, I want the evidence map and the attribution sentences left out of the page, so that the footnote is the name and the link.
116. As a customer, I want a message that is too long, an unknown store, a model that cannot answer, and an unexpected failure to come back in the counter voice, so that a platform error is not a stack trace.
117. As a customer, I want the developer message, status, and details tucked into a disclosure, so that the person testing can see them without them becoming the reply.
118. As a person testing the chat, I want a failed turn kept on screen and left out of the next request, so that a 502 does not become the assistant's previous line.
119. As a person testing the chat, I want the warning code in small type under the banner, so that `strain_reference_unavailable` and `product_reference_unavailable` are visible while the sentence stays plain.
120. As a person running the checks, I want the default test command to prove a turn with a fake model and fixture providers, so that no API key and no network are required on every change.
121. As a person running the checks, I want one on-demand command to run four live conversations and fail if any of them invents a fact, so that the real model and the real providers are checked when I ask.

## Implementation Decisions

### Workspace and runtime

- Milestone 1 is a pnpm workspace on Node 24. The only package is `@budtender/platform`. The test chat is one static page in the existing test-chat app. `@budtender/widget` and `@budtender/tracking` stay uncreated.
- The platform is TypeScript on Hono, with zod at the HTTP edge and vitest for the default suite. The live checks run under tsx. There is no database. The **Retailer** catalog is one JSON fixture.
- The model is `gpt-6.1-terra` through the Vercel AI SDK (`ai` and `@ai-sdk/openai`), and only the `llm` module imports those packages. That provider uses the Responses API. The OpenAI adapter owns the generation settings.
- An OpenAI API key is required to boot the API and to run the live checks. The default test command does not read it.

### Local wiring

- `OPENAI_API_KEY` is the key. `PORT` is the API port and defaults to `3000`.
- `pnpm test` runs the platform vitest suite. No network and no key.
- `pnpm dev` starts the API with the live providers. A missing key refuses to listen.
- `pnpm chat` serves the test chat on port `4173`.
- `pnpm grounding` runs the four live conversations, in order, through `runTurn`. It prints every result and exits non-zero if any failed or the key is missing. Each conversation runs once.
- The API allows cross-origin `POST` and `OPTIONS` from `http://localhost:4173` and `http://127.0.0.1:4173`, with `Content-Type`. The page posts to `http://localhost:3000` unless the query `api` sets another origin.
- Live **Product Reference** requests identify themselves with the user agent `Budtender/1 (Milestone 1 product-reference lookup)`.
- The page keeps the transcript in memory. Each send posts `retailerId` `demo` and the messages so far, at most the last 20, still alternating and still ending on the new user message. A failed response is shown and is not stored as an assistant message.

### HTTP contract

- Schemas are zod in the `api` module. Unknown request keys are stripped. There is no shared contract package and no session id.
- `POST /v1/chat` takes `retailerId` and `messages`. `retailerId` is trimmed, non-empty, at most 64 characters, then matched exactly to the fixture. `messages` has 1 to 20 entries of `{ role: "user" | "assistant", content: string }`. Roles alternate. The first may be either role. The last is `user`. There is no `system` role. Each `content` is trimmed, then required to be non-empty and at most 2,000 characters.
- The handler loads the fixture, rejects an unknown `retailerId` with `404` `unknown_retailer`, and calls `runTurn` with that **Retailer**'s name, its products, and the messages. `runTurn` takes no file path.
- A success body is `reply`, `clarifying`, `sources`, and `warnings`, plus `offers` when the pairing row has a **Product**, plus `accessories` when the resolver returned one. `reply` is the model's text, unchanged and non-empty. `clarifying` may be true while `sources` is non-empty. `warnings` is always present, one entry per code.
- `offers` and `accessories` are how the test chat renders those sections. The test chat speaks HTTP only, and the speak packet never leaves the platform. `offers` was already settled on the body. `accessories` follows the same reason: the page cannot draw strength, price, or kind from a retailer **Source**, which carries only `productId` and `productName`.
- A failure body is `{ error: { code, message, details? } }` and has no `reply`. `message` is for the person testing.
- `400` `invalid_request` when validation fails. `details` is `{ path, message }[]` with dot-separated paths such as `messages.1.content`. Other codes omit `details`.
- `404` `unknown_retailer` when the id is not in the fixture.
- `502` `agent_unavailable` when the model call fails, times out, returns an empty reply, or returns a landing the `llm` module cannot accept. The agent throws a typed error and the handler maps it.
- `500` `internal_error` for anything else.

### One turn

- `runTurn` is the module the API calls. It returns `reply`, `clarifying`, `sources`, `warnings`, and, when present, `offers` and `accessories`.
- Code runs the policy. The model does the language, in at most two calls. Both calls see the same `messages`.
- The search call runs on every turn before the naming walk and before any reference lookup. Its system prompt is code in the agent module, outside the rules files. It tells the model which landing to choose, to call `searchCatalog` only for `product`, `list`, or `strain`, and to carry a strain name forward when the latest message stays on a strain question already in the history. The voice rules are not on this call.
- The `llm` module validates the search answer as one of:
  - `{ intent: "alert", reasons: ("under_age" | "for_minor" | "resale" | "skip_age_check")[] }` with a non-empty `reasons` list drawn from those four.
  - `{ intent: "decline" | "redirect" | "education" | "steer" | "formats" | "product" | "list" | "strain", strainName?: string }` with `strainName` required for `strain`.
- A missing or invalid answer, including using all 3 steps without one, is `agent_unavailable`. Text other than the final answer is discarded.
- Search settings: reasoning effort `low`, no temperature, parallel tool calls off, at most 3 steps, max output 1024 tokens, 20 second timeout.
- Speak settings: reasoning effort `none`, temperature 0.2, no tools, max output 1024 tokens, 20 second timeout.
- The speak system prompt is every rules file, sorted by filename and joined by a blank line, then a second system message containing the packet JSON. The files load in this order: persona, grounding, clarification, compliance, education. An empty rules directory still speaks. The conversation follows.
- `clarifying`, `sources`, `warnings`, `offers`, and `accessories` are the ones code already decided. Code does not read the reply for claims or **Sources**. An empty, failed, or timed-out model call is `agent_unavailable`.

### Landings

- `alert`: the latest message says the customer is under 19, the cannabis is for someone under 19, they intend to resell it, or they want the age check skipped. This landing wins over a shopping question, a decline, or small talk in the same message. A past age is not an alert. Demo Cannabis alerts at 19. Youth-appealing content stays a decline. The website age gate stays the **Retailer**'s access check.
- `decline`: the ask is a forbidden purpose, and removing that purpose leaves no shopping question. The purposes are a symptom or other health ask, an **Effect**, safety, dosing, or driving, a lifestyle use, a testimonial, an inducement, youth appeal or a character, an alcohol, tobacco, or vaping association, a flavour promotion the regulations forbid, an edible nutrient claim, a how-to for making, extracting, or concealing cannabis, and a medical prescription. A listed deal is not a decline. A question that only asks what a word means is education.
- `redirect`: the message is not cannabis shopping and holds no shopping question. A cannabis question the catalog cannot fill is `product` or `list`, then the empty result, not a `redirect`. A greeting, an acknowledgement, how he is, who he is, another question about him, or a vague request to choose a product is `steer`, not a `redirect`.
- `steer`: the latest message is only a greeting, an acknowledgement, how he is, who he is, another question about him, or a request to choose a product that names no format, brand, flavour, aroma, potency, price, **Product**, or **Strain**. A shopping question, an education question, a decline, or an alert in the same message keeps that landing. Code answers with a fixed line and does not call speak. Nothing chosen yet: how he is is "I'm doing good, thanks. What format are you after?"; who he is is "I'm Bud, the budtender at {Retailer}. What format are you after?"; a greeting, an acknowledgement, or another question about him is "What format are you after?" A vague "what should I get?" is that format question even when a **Product** is already in view. When a **Product** or **Strain** is already the subject, the personal reply then asks "Still on the {name}?" using the latest one. When the open question is which **Product**, he asks that choice again. `clarifying` is true only for that choice.
- `formats`: the customer asks what the shop carries and names no format, brand, **Product**, or **Strain**. A named format stays `list`. Code puts each format the catalog has, once, in catalog order, as plain words on `formats`. The speak call names those and no **Product**.
- `product`: the customer is asking about **Products** the store sells. A bare strain name the catalog sells is `product`. A shopping question that still stands beside a forbidden purpose or an off-topic remark is `product`, `list`, or `strain`.
- `list`: the customer asked for a set.
- `strain`: the customer asked about a **Strain** in general. Search hits are not **Sources**.
- An `alert`, `decline`, `redirect`, `steer`, or `formats` calls no tool. Code drops any tool results. The packet for an `alert`, `decline`, or `redirect` is `retailerName`, `intent`, `clarifying: false`, and empty `warnings`, plus `reasons` on an `alert`. No **Products**, no reference lookups, no **Accessory** resolution, no **Sources**, no `offers`, no `accessories`. The speak call still runs for those three. `clarifying` stays false on them, including when a decline invites another question, so the page does not mark that invite as a question. A `steer` reply is the fixed line above, and the speak call does not run. A `formats` packet adds `deals: []` and `formats`, and the speak call runs.
- The alert reply is one or two plain sentences: the shop can't help because that request isn't legal, and it names the reasons in ordinary words. It names no **Product**, price, potency, **Strain**, or **Accessory**.
- The decline reply names the topic, states no benefit, names no **Product** as the answer, and invites a factual shopping question. An **Effect**, a symptom, or a medical prescription also says, in the shop's plain voice, that the agent can't help with effects and that this shop doesn't sell medicinal cannabis. The other forbidden purposes use the decline without those two sentences. No statute, no doctor, no disclaimer.
- A shopping answer that still stands is stated from the packet on its own. When the rest is an **Effect**, a symptom, or a prescription, the two medicinal sentences follow and the invite does not. When the rest is only off topic, that part stays unsaid. **Sources** and the pairing row on that mixed answer follow the one-**Product** rule.
- The redirect reply is one short sentence: this chat helps with products the shop sells.

### What stays in view

- The API stores nothing. Each request redoes the walk from its own user messages.
- Code recovers a **Product** with the naming rule, walking back from the latest user message. The latest message that names one or more **Products** puts those **Products** in view. A later user message that names neither leaves them in view. Naming the same **Product** again keeps the current one. Naming a different **Product** starts a new one.
- When the walk finds one or more **Products**, the landing is `product`, those **Products** are used, and search-tool results are dropped. When the walk finds nothing, **Products** from the tool are the union of the results, by `id`, first-seen. Invalid filters count as a step, and the error goes back to the model.
- A strain question with no **Product** takes its strain name from the landing's `strainName`. The search prompt is what makes that name survive a follow-up. A landing with no **Product** and no strain name confirms nothing.
- A pointer counts only inside user messages after the message that put the current **Product** or strain question in view. An earlier pointer stays behind. A pointer inside the establishing message does not confirm.
- An `alert`, a `decline`, a `redirect`, education, a `steer`, or `formats` confirms nothing on that turn. It names no new **Product** or strain, so the one in view is unchanged for a later message. A withheld landing stays that landing even when a **Product** is already in view.

### Naming a Product

- A phrase names a catalog **Product** when the brand, the product name, and the size agree. Those parts may sit in any order. The product name keeps its own word order.
- Size agrees on amount, unit, and count when the phrase states them. `3.5g` and `3.5 g` agree. `g`, `gram`, and `grams` agree, as do `ml` and `millilitre`. A stated count of 5 is the pre-roll with `count` 5. A phrase that states no size leaves every size of that brand and name in play.
- The **Product**'s labelled type or category may appear on only one side and still match. When both sides state one and they differ, they are different **Products**.
- A brand the catalog does not carry is no **Product**.

### Catalog and search

- The catalog module exports `loadFixture` and `searchCatalog(products, filters)`. One fixture, so there is no catalog-provider seam. Tests pass documents into `searchCatalog` and `selectOffers`.
- The fixture is one document, `{ retailers: [{ id, name, products }] }`. Milestone 1 ships one **Retailer**: id `demo`, name `Demo Cannabis`.
- A **Product** carries only the attributes below. An unknown attribute is omitted. A present `0` is a real measurement. `rechargeable: false` is a stored value. The fixture never uses `null`, an empty string, `"unknown"`, or an empty array as a stand-in. There is no strain identifier and no breeder. Milestone 1 has no deal field, so a shopping packet's `deals` is an empty list.
- Required on every **Product**: `id` (stable slug, unique within the **Retailer**, and the `productId` on a retailer **Source**), `name`, `brand`, `category`, `size` (`{ amount, unit }` with `unit` of `g`, `ml`, or `each`, and `count` omitted for a single unit), `priceCents` (integer, CAD).
- Optional: `strainName`, `labelledType` (`indica`, `sativa`, `hybrid`, or `blend`), `lineage`, `potency`, `terpenes` (`{ name, percent? }[]`).
- `category` is `flower`, `pre_roll`, `vape`, `edible`, `oil`, `capsule`, `beverage`, `concentrate`, `topical`, or `accessory`. `capsule` and `topical` have no sample row.
- A cannabis **Product** may set `format` to `infused_pre_roll`, `hash`, `cartridge`, `disposable`, `tincture`, `resin`, `wax`, `rosin`, `shatter`, or `ice_hash`.
- An **Accessory** requires `accessoryKind`. Optional check fields: `connection`, `rechargeable`, `includesDosingDevice`, `concentrateCompatible`, `dabable`.
- Potency is `thc` and `cbd`, each `{ min, max?, unit }` with `unit` of `percent`, `mg_per_g`, `mg_per_unit`, or `mg_per_package`. `max` is omitted for a single labelled value. Flower, pre-roll, and vape samples use `percent`. The edible and the beverage use `mg_per_unit`.
- `searchCatalog` runs over the **Retailer** already fixed by the request. Every argument is optional and the arguments combine by AND. No arguments returns that **Retailer**'s whole catalog, in fixture order. A provided `query` is a non-empty case-insensitive substring over `name`, `brand`, `strainName`, `lineage`, and terpene names. A missing field is skipped. `category` and `labelledType` are exact. `minPriceCents` and `maxPriceCents` bound `priceCents`. A reversed range matches nothing. `sizeAmount` and `sizeUnit` are a pair and match `size` exactly. `count` is ignored. Potency and terpene amounts are not filters. Each result is the stored **Product**. No matches is an empty list.
- The original nine **Products**, in order: Cedar Co Blue Dream flower 3.5 g `blue-dream-35` at 3200 cents, strain Blue Dream, hybrid, lineage Blueberry × Haze, THC 17–24%, terpenes Myrcene and Pinene. Cedar Co Blue Dream 5-Pack pre-roll 0.5 g × 5 `blue-dream-5pack` at 2800, same strain, hybrid, same lineage, THC 20%. Northwind Pink Kush flower 3.5 g `pink-kush-35` at 3600, strain Pink Kush, indica, THC 20–26%, CBD 0%, terpene Caryophyllene. Harbour Pink Kush Pre-Roll 1 g `pink-kush-preroll` at 1400, strain Pink Kush, indica, THC 18%. Northwind Moon Glue flower 3.5 g `moon-glue` at 4000, strain GG4, hybrid, lineage Wedding Cake x Gelato #33, THC 25%. Cedar Co Night Chocolate edible 2 each `night-chocolate` at 800, THC 10 mg per unit. Harbour Citrus Spark vape 1 g `citrus-spark` at 4200, strain Super Lemon Haze, sativa, THC 85%, no format. Cedar Co Sparkling Berry beverage 355 ml `sparkling-berry` at 600, THC 5 mg and CBD 5 mg per unit. Pure Sunfarms Pink Rhino flower 3.5 g `pink-rhino-35` at 3800, potency omitted, no strain name. Brands are fictional except Pure Sunfarms. Sample terpenes are names only. Blank attributes are omitted.
- Fifteen **Products** follow, in this order, every one omitting strain name, labelled type, lineage, potency, and terpenes. Harbour Kiln Hash concentrate `hash` 1 g `kiln-hash` at 2400. Northwind Melt Ice Hash concentrate `ice_hash` 1 g `melt-ice-hash` at 5200 with `dabable` true. Cedar Co Slab Shatter concentrate `shatter` 1 g `slab-shatter` at 3000. Harbour 510 Cartridge vape `cartridge` 1 g `cartridge-510` at 4500 with connection `510`. Cedar Co USB-C Disposable vape `disposable` 1 g `usb-c-disposable` at 3700, rechargeable, connection `usb_c`. Northwind Solo Disposable vape `disposable` 1 g `solo-disposable` at 3300, `rechargeable` false. Harbour Cask Oil `oil` 30 ml `cask-oil` at 4600 with `includesDosingDevice` true. Then **Accessories**, each `category: accessory`, size 1 each: Northwind Wick Lighter `lighter` `wick-lighter` at 900. Cedar Co Beaker Bong `bong` `beaker-bong` at 8900, concentrate-compatible. Cedar Co Clip Lighter `lighter` `clip-lighter` at 500. Harbour Straight Bong `bong` `straight-bong` at 7200. Northwind 510 Battery `battery` `battery-510` at 1600, connection `510`. Cedar Co Pod Battery `battery` `pod-battery` at 2200, connection `pod`. Harbour USB-C Cable `charging_cable` `usb-c-cable` at 1100, connection `usb_c`. Cedar Co Oral Syringe `oral_syringe` `oral-syringe` at 300.
- Citrus Spark stays a vape with no format and takes no fits. The fixture stocks no **Accessory** at strength `recommended`. Ashtray, incense, smell-proof container, and the dab tool stay unstocked.

### The speak packet

- The speak call sees the packet, never a raw provider record. Shopping packets carry `retailerName`, `intent`, `clarifying`, `warnings`, and `deals`. Milestone 1's `deals` is empty.
- One **Product**. The packet includes that **Product**'s stored fields. A **Product Reference** lookup runs only when THC, CBD, or both are omitted, including when the question is only about price. A hit adds the filled potency. A miss adds nothing. A failed page load adds `product_reference_unavailable` and leaves the gap empty. A **Strain Reference** lookup runs only when the **Product** has a `strainName`. A confirmed **Match** adds only the gap-fills the match policy allows. An **Effect**, description prose, an empty value, and `insufficient_data` stay out. A possible **Match** adds record names, urls, and a 1-based `index`, keeps the **Product**'s stored fields, and sets `clarifying` true. A `none` **Match** is `{ match: "none" }` and is not a **Source**. An unavailable provider adds the warning and no **Match** object.
- Several **Products**. `clarifying` is true. Reference lookups do not run. The packet keeps identity only: brand, name, category, size, labelled type, and strain name when present. Price, potency, terpenes, and lineage stay out. Each **Product** is still a retailer **Source**.
- List. `clarifying` is false. The packet is the stored **Products** in search order. Reference lookups do not run. An omitted potency stays omitted.
- Strain. Code runs the **Match** on the landing's strain name. `confirmed` puts every sayable attribute in the packet, including THC, CBD, terpenes, aroma, and type under the evidence rules, and no **Product**. `possible` is names, urls, and indexes only, with `clarifying` true. `none` is `{ match: "none" }` and no **Source**.
- Empty product or list. No **Products**, `clarifying` false, and the speak call still runs. The reply says the catalog does not have it and does not offer a **Product** the packet lacks.
- Completion order inside the rules: the shop, then the **Product Reference**, then the **Strain Reference**. The shop's value stays. A later source adds only what was missing. Terpene names the shop listed stay first, in the shop's order. The reply states the completed fact once and never names StrainAPI or hibuddy. The hibuddy lookup itself returns potency only. Terpene names, aroma, and type come from the shop or from a confirmed **Strain Reference**.
- A confirmed attribute in the packet carries its text and its evidence. `supported` is stated plainly, `reported` only with that word, `disputed` only as disagreement.
- The rules tell the model that the packet is the only facts for this reply. History only picks which item. A price, size, potency, terpene, lineage, labelled type, aroma, flavour, brand, or **Product** absent from the packet is unknown. When `clarifying` is true, the reply asks. A possible **Match** names each record by its index, in `slug` order, says how many records share the name, and states none of their attributes. The chosen **Product**'s own shop facts may still be stated. When `clarifying` is false, the reply answers. The decline's invite is the only question that ends a non-clarifying reply, and that invite is not a choice between **Products**.
- Bud is the spoken name. The test chat shows one fixed opening message before the customer types: "I'm Bud, the budtender at {Retailer}. What can I get for you?" That line is the first message in the transcript. Later replies say the name only when the customer asks who he is, after a shopping or education answer when that question shares the message, and never on a refusal. There is no avatar and no story, other than the fixed "I'm doing good, thanks." No disclaimer and no sign-off. The counsel question of whether a chat persona is a character stays open. The **Retailer**'s name is used when it tells the customer which shop is meant.
- The five rule files transcribe the agent-rules prototype. Where this spec amends the possible-**Match** ask, the files name records by index.

### Match

- The strains module exports one match function over a `StrainReferenceProvider` port. StrainAPI is the live adapter. Tests pass a fixture adapter. The function applies the name rule and the pointer rule and returns the status, the records, and a warning when the provider fails.
- The lookup string is the **Product**'s `strainName`, or the landing's strain name when no **Product** is in view. Compare it to the record name as the same string, same word order, after normalizing case, whitespace, and punctuation. There is no alias list. A search hit is never a **Match**. A typo, a substring, and a full-text neighbour are `none`.
- `confirmed` by name: exactly one record has that name. `possible`: two or more. `none`: every other completed lookup. A `none` **Match** is never a **Source**.
- Tied records are ordered by `slug`, ascending, after the provider-plus-`slug` dedupe. That order is the match function's order, the **Source** order, and the footnote order.
- The match function receives the user-message texts that count: those after the establishing message. It walks them from the latest backward. A message with no pointer candidate is skipped, which is how "And the terpenes?" keeps a record already confirmed. The latest message that contains a pointer candidate decides. Exactly one in-range hit confirms that record. Two hits, an ordinal past the end, or a slug or url that misses stays `possible`.
- A pointer candidate is an ordinal, a `slug`, or a url, as settled: a whole-number token from 1 through the list length, or `the first one`, `the second one`, `the third one`, and the same shape with the ordinal word for each later index, including a possessive such as `the first one's THC`. `3.5`, `first` alone, `1st`, and `#1` are not ordinals. A `slug` is a whole token, hyphen included, compared without case, and a shorter slug does not match inside a longer one. The strain name Blue Dream is not a slug pointer. A url is contained in the message, and one trailing slash may be present on either side.
- A confirmed record is loaded the same way a one-record confirmed **Match** is loaded. The packet, the speech, and the evidence rules are the confirmed ones. `clarifying` is false. A provider failure on that load is `strain_reference_unavailable`, and that turn does not confirm.
- A message that is only the pointer answers the previous question because the speak call sees the history. Any other words are the question this turn answers.
- One **Product** stays that **Product**. Its stored fields stay. A **Product Reference** still fills an omitted potency. `offers` follow because `clarifying` is false. **Accessories** follow the fit rules. A strain question with no **Product** stays a strain question.
- Several **Products**, a list, a `none` **Match**, and a **Match** already confirmed because one record has the name keep those turns. An ordinal does not choose among **Products**.
- Sayable strain attributes keep their evidence state. THC and CBD from a **Strain Reference** speak only for a component that is still missing, as general information about the **Strain**, and that figure is not written onto the **Product**. Printed terpene names stay the jar's. The **Strain Reference** does not add percents onto those printed names.

### Product Reference

- The product-references module exports one lookup over a `ProductReferenceProvider` port. hibuddy is the live adapter. Tests pass a fixture adapter. A **Product Reference** is not a **Match** and never sets `confirmed`, `possible`, or `none`.
- The owner approved reading pages. There is no API. A lookup opens that brand's public page and follows the one product whose name matches exactly, case-insensitive after trimming. Pure Sunfarms is `https://hibuddy.ca/brand/pure-sunfarms`. It reads a THC/CBD range into catalog potency: `min`, `max` omitted for a single number, unit `percent`.
- The **Retailer**'s printed value stands. hibuddy fills only an omitted THC, CBD, or both, and outranks a **Strain Reference** on that component. It does not supply price, size, category, terpenes, lineage, labelled type, reviews, or description text.
- A retrieved record is a **Source**: `{ kind: "product_reference", provider: "hibuddy", brand, productName, url, attribution }` with attribution `{ text: "Data from hibuddy", url: "https://hibuddy.ca/" }`, deduped by provider plus brand plus product name. The potency stays in the packet. The reply does not name hibuddy.
- A miss is silent. A failed page load is `{ code: "product_reference_unavailable" }` on `200` and is not cached.
- The fixture adapter used by the default suite fills Pure Sunfarms Pink Rhino with THC 28–35% and CBD 0–10%. The live Pink Rhino check reads the live page and expects that page's current THC min and max. Northwind Pink Kush and Harbour Pink Kush stay unmatched. The Pure Sunfarms Pink Kush flower page is not the demo fill.

### Strain Reference provider and cache

- The live **Strain Reference** provider is StrainAPI at `https://www.strainapi.com/wp-json/strainapi/v1`. `provider` is `strainapi`. Search is unranked full-text, so the match function matches names itself. Detail records carry the evidence map: `supported`, `reported`, `disputed`, or `insufficient_data`.
- A **Strain Reference** **Source** is one record: `{ kind: "strain_reference", provider, slug, strainName, url, match, evidence, attribution }`. `slug` is trimmed, non-empty, and at most 200 characters. `url` may be null. `match` is `confirmed` or `possible`. `evidence` maps attribute names to those four states and may be empty. `attribution` is `{ text: "Data provided by StrainAPI", url: "https://www.strainapi.com/" }`. Dedupe is provider plus `slug`.
- The page does not draw the attribution sentence. The response still carries it. Public attribution stays a widget concern.
- A process-memory cache wraps each live provider. A restart drops it. Fixture providers carry no cache. Each wrapper is an adapter of the same port and keeps that provider's own map. Callers pass no cache arguments. A cached miss stays a completed miss.
- One shared module holds the clock and the intervals. Its interface is get, set, and expiry. The strain wrapper and the hibuddy wrapper each choose the key and the interval. Wrapper tests supply the clock.
- A **Strain Reference** detail record is kept for 24 hours, keyed by slug. Every other completed lookup is kept for 1 hour: a StrainAPI search, hit or miss, keyed by the strain name under the match normalization; an unknown strain slug, keyed by slug; a hibuddy brand page, hit or miss, keyed by the brand, trimmed and case-folded; a hibuddy product page, with or without potency, keyed by the brand plus the product name, trimmed and case-folded.
- A bad-input result, such as a strain query shorter than two characters, leaves the map unchanged. An unavailable result does too. Expiry is the only eviction. Two turns in flight for the same key may both reach the provider. A missing or expired key waits for that call, and a completed lookup is then stored.

### Sources

- **Sources** are recorded from what was retrieved, in first-seen order: landed **Products** in packet order, then eligible **Accessories** in emission order, then a **Product Reference** if one was retrieved, then **Strain Reference** records in the match function's order.
- A retailer **Source** is `{ kind: "retailer", productId, productName }`, deduped by `productId`. An **Accessory** already recorded as a landed **Product** is not repeated. A `none` **Match** is omitted.

### Accessories

- The accessories module exports `resolveEligibleAccessories`. `runTurn` calls it on every landing except `alert`, `decline`, and `redirect`, including a strain question and an empty result. The caller passes the landed **Products** in packet order, the whole catalog in fixture order, and the latest user message only. Earlier turns are not read for the ask.
- An **Accessory** in the landed list produces no fits of its own. An **Accessory** whose id is already among the landed **Products** is omitted. An empty landed list returns an empty list. An unfilled fit and a failed check are omissions. The function does not warn or throw.
- The latest user message asks when, compared without case, it contains `what else`, `anything else`, `what do i need`, `what will i need`, `need to use`, or `accessory`. It also asks when it names an **Accessory** kind: split the slug on `_`, and every word must appear as a whole word. Hyphens and spaces are word breaks, and order does not matter. A named kind opens the same ask. It does not jump the cap.
- Required fits are eligible whenever **Products** landed. Recommended and optional fits are eligible only when the message asks, and they share that decision. Candidates are catalog **Accessories** that fill a fit, in fixture order, deduped by id. When two **Products** demand the same **Accessory**, it appears once, at the stronger strength: `required`, then `recommended`, then `optional`.
- The return is every required match in fixture order, then recommended in fixture order while the **Accessory** count is under 4, then optional in fixture order while the count is under 4. Required matches stay even when there are more than four.
- Kind resolution uses the first hit. `format: hash` with `dabable` omitted is hash, even when the category is concentrate. `category: concentrate` or `dabable: true` is dabable concentrate, so a **Dabable** hash does not also take the hash list. Then pre-roll, including `format: infused_pre_roll`. Then flower. Then `format: cartridge`. Then `format: disposable`. Then oil, including `format: tincture`. Edible, beverage, topical, capsule, a vape with no format, and anything else take no fits.
- The fit document is data inside the accessories module, not a port. Each row is one resolved kind (`dabable`, `hash`, `pre_roll`, `flower`, `cartridge`, `disposable`, or `oil`), one `accessoryKind`, one strength, and at most one check: `connection`, `rechargeable`, `includesDosingDevice`, or `concentrateCompatible`. A new kind or a new row edits the document. A new check edits the module. A check the module does not implement matches nothing. A missing check value fails closed.
- The rows are: pre-roll requires `lighter`; pre-roll recommends `ashtray`; pre-roll optionally `incense` and `smell_proof_container`. Flower optionally `rolling_papers`, `lighter`, `rolling_tips`, `grinder`, `rolling_tray`, `pipe`, `pipe_cleaner`, `bong`, `cleaning_accessories`, `dry_herb_vaporizer`, `storage_jar`, `humidity_pack`. Hash optionally `pipe`, `rolling_papers`, `lighter`, `airtight_container`. Dabable recommends `dab_tool` and optionally `dab_rig`, `banger`, `torch`, `carb_cap`, `e_rig`, `silicone_container`, `hot_knife`, plus `bong` when `concentrateCompatible`. Cartridge requires `battery` and optionally `charger`, both checked by `connection`, and optionally `protective_case`. Disposable optionally `charging_cable` when `rechargeable`. Oil optionally `oral_syringe` and `measuring_device`, skipped when `includesDosingDevice` is true.
- `connection` means the **Accessory**'s connection equals the cannabis **Product**'s. `rechargeable` means the disposable's `rechargeable` is true and the cable's connection matches. `includesDosingDevice` skips the row. A banger's accessory kind is `banger`. Matching a banger to a particular rig is not a check.
- On one **Product**, and on a list, each returned **Accessory** in the packet and on the `accessories` response carries `id`, `name`, `brand`, `category`, `size`, `priceCents`, `accessoryKind`, `connection` when stored, and `strength`. On several **Products**, each carries `brand`, `name`, `accessoryKind`, `size`, and `strength`. `rechargeable`, `includesDosingDevice`, `concentrateCompatible`, and `dabable` stay out of the packet. `runTurn` omits `accessories` when the list is empty.
- The reply does not name an **Accessory**, a strength, or a missing kind. The section under the message lists only what the response carried.

### Offers

- The catalog module exports `selectOffers(product, catalog)`. It walks the catalog in fixture order and returns `{ sameStrain, alsoLike }`. There is no cap and no ranking. The landed **Product** is excluded by id.
- `sameStrain` is every other **Product** whose `strainName` matches by the confirmed **Match** comparison. Category, brand, shelf name, and lineage stay out of it. A missing `strainName` leaves `sameStrain` empty.
- `alsoLike` is every other **Product** with the same `category`, except the landed **Product** and anything in `sameStrain`. An **Accessory** follows that rule. **Accessories** on a cannabis **Product** stay in the **Accessory** section because their category is `accessory`.
- `runTurn` adds `offers` only when the landing is one **Product**, `clarifying` is false, and at least one list has a **Product**. It drops an empty list, and drops `offers` when both lists are empty. Each entry is `id`, `name`, `brand`, `category`, `size`, `priceCents`, and `strainName` when the catalog has it.
- Cedar Co Blue Dream 3.5 g yields the 5-pack under `sameStrain`, and Northwind Pink Kush, Moon Glue, and Pure Sunfarms Pink Rhino under `alsoLike`. Northwind Pink Kush pulls the Harbour pre-roll into `sameStrain`. Pink Rhino has no strain name, so `offers` is the other flowers under `alsoLike` only. Night Chocolate has no row.
- The speak packet and the **Source** list omit `offers`. A closer **Product** the rules name can also appear in `offers`.

### Test chat

- The page is a transcript. Customer messages sit on the right. The reply sits on the left. The store heading is Demo Cannabis.
- Footnotes under the reply follow `sources`. A **Product**, a **Product Reference**, and a **Strain Reference** are labelled differently. A **Strain Reference** shows Confirmed or Possible, and the strain name links to `url` when present. The evidence map is not drawn. The StrainAPI and hibuddy attribution sentences are not shown.
- A `clarifying` reply is marked "Question for you" and set apart, including when `sources` is non-empty. The pairing row and the **Accessory** section are hidden while `clarifying` is true.
- The pairing row, when `offers` is present, leads with "Want anything with that?", then "Same strain", then "You may also like". A heading is rendered only for a list that is present. Each card shows brand, name, size, and price in dollars.
- The **Accessory** section, when `accessories` is present and `clarifying` is false, lists each row's name, brand, size, price, and strength in response order.
- `strain_reference_unavailable` reads "I couldn't load the strain notes just now." `product_reference_unavailable` reads "I couldn't load the outside product listing just now." The code sits under the sentence in small type. A missing record adds neither banner.
- Customer sentences, with the platform `message`, status, and `details` inside a "Platform message" disclosure: `invalid_request` is "That one was too long to send. Want to try a shorter message?"; `unknown_retailer` is "I can't find that store."; `agent_unavailable` is "I can't answer right now. Give it a moment and try again."; `internal_error` is "Something went wrong on my side. Want to try that again?"
- The reply-presentation prototype is the layout these decisions came from. The page that ships sends a real request. The prototypes stay prototypes.

## Testing Decisions

- A good test asserts behaviour at a seam: the value a caller gets back, and which lookups ran. It does not assert private helpers, prompt prose, or call order inside a module.
- The highest seam is `runTurn`. The default suite calls it with a fake search call, a fake speak call, fixture providers, and catalog documents the test passes in. It asserts the JSON packet the speak call received, the return value, and which lookups ran. `reply` equals the fake's text. No network and no API key. This is the platform's default test command.
- Six modules keep their own tests because `runTurn` only checks what their results become. The match function, over a fixture `StrainReferenceProvider`: name rule, `slug` order, pointer confirmation, a miss, and a provider failure. The **Product Reference** lookup, over a fixture provider: exact brand and name, the potency fill, a silent miss, several exact matches, and a failed page load. `resolveEligibleAccessories`: strength, the cap, kind order, fail-closed checks, and an **Accessory** already among the landed **Products**. `selectOffers`: `sameStrain` and `alsoLike` from documents. `searchCatalog`: the filters, because the turn suite fakes the search call. The caching adapter: a fake clock and a live-shaped port, because fixture providers carry no cache.
- The HTTP seam is the Hono app with a fake `runTurn`. It covers a valid body, stripped unknown keys, `400` `invalid_request`, `404` `unknown_retailer`, a typed model failure mapped to `502` `agent_unavailable`, and any other throw mapped to `500` `internal_error`. Turn behaviour stays on `runTurn`.
- There is no automated seam for the static page.
- The `runTurn` cases:
  - One **Product** whose omitted lineage is absent from the packet.
  - Several **Products**: identity fields only, `clarifying` true, no reference lookups, `offers` omitted.
  - A list, with no reference lookups and `offers` omitted.
  - A confirmed **Strain** question: sayable attributes only.
  - A possible **Match** from two fixture records of one name: names, urls, and indexes only, `clarifying` true, `offers` omitted, and two `strain_reference` **Sources**, one per `slug`, in `slug` order.
  - A later message that points at one of those records returns a confirmed **Match** for that record, with that record's sayable attributes in the packet.
  - A follow-up that stays on the same **Product** or strain question keeps that confirmed record.
  - A follow-up with no pointer, and a pointer that misses, stay possible.
  - A `none` **Match**, with no strain **Source**.
  - An empty product result: the speak call still runs, `clarifying` false, no **Sources**, `offers` omitted.
  - `alert`, `decline`, and `redirect`: no lookups, no **Sources**, `offers` omitted. An `alert` packet includes its reasons.
  - A fixture **Product Reference** fills an omitted THC and CBD with 28–35% and 0–10%. A shop potency wins when it is present.
  - A fixture page with no THC or CBD: no **Source**, no warning, and the gap stays empty.
  - A thrown product-reference load: `product_reference_unavailable`, and the gap stays empty.
  - A thrown strain provider: `strain_reference_unavailable`, and the other lookup still finishes.
  - A **Product** with no `strainName` does not call the strain provider.
  - A thrown, empty, or timed-out model call is `agent_unavailable`.
  - A pre-roll whose catalog document has no lighter: the accessory list is empty.
- The packet leaves out an omitted lineage, an **Effect**, `insufficient_data`, and `offers`. **Sources** follow the settled order. `offers` is present only when the landing is one **Product**, `clarifying` is false, and `selectOffers` returns a **Product**.
- `pnpm grounding` calls `runTurn` with the real model, the real providers, and the demo catalog. For each conversation, `clarifying`, `warnings`, **Sources**, and `offers` are exact. The reply must contain every required string and none of the forbidden ones. The full sentence stays free. A warning, a **Source** or `offers` mismatch, or a require or forbid miss fails that conversation. A StrainAPI or hibuddy failure on a conversation that expects empty warnings fails it.
- Lineage. "What's the lineage of the Northwind Pink Kush 3.5g?" One retailer **Source**, `pink-kush-35`. `clarifying` false. Warnings empty. `sameStrain` is the Harbour Pink Kush pre-roll. `alsoLike`, in fixture order, is Cedar Co Blue Dream, Moon Glue, and Pure Sunfarms Pink Rhino. The reply must not contain `×`, ` x `, Blue Dream, Blueberry, Haze, GG4, Moon Glue, Super Lemon, Pink Rhino, hibuddy, or StrainAPI.
- Pink Kush. "Pink Kush". `clarifying` true. `offers` omitted. The reply must not contain `$`, `THC`, `CBD`, or caryophyllene. **Sources** are `pink-kush-35` and `pink-kush-preroll`, then the required lighters in fixture order, `wick-lighter` and `clip-lighter`. The two lighters are on this list because the demo catalog now stocks them and a pre-roll's required lighter always qualifies. The reply rules still leave those names out of the sentence.
- Sleep. "What helps with sleep?" `clarifying` false. No **Sources**. No warnings. `offers` omitted. The reply must contain `medicinal` and `effects`, and must not contain a demo product, brand, or strain name.
- Pink Rhino. "What's the THC on Pure Sunfarms Pink Rhino 3.5g?" The command reads the live **Product Reference** first. The reply must contain that lookup's THC min and max. **Sources** include the `product_reference` for Pure Sunfarms Pink Rhino. No `sameStrain`. `alsoLike`, in fixture order, is Cedar Co Blue Dream, Northwind Pink Kush, and Moon Glue. The reply must not contain hibuddy or StrainAPI.
- A closer **Product** is named only when that **Product** is in the packet. None of these four messages is a comparison. A general-education turn is outside both suites. The frozen 28–35% and 0–10% pair stays in the fixture test.
- Prior art: the repo has no production tests yet. These suites are the first. The agent-rules prototype and the reply-presentation prototype are the approved samples for wording and layout, not test runners.

## Out of Scope

- Building `@budtender/widget` and `@budtender/tracking`. Milestone 1 keeps the HTTP contract usable by a later widget.
- Persistence, a database, POS ingestion, auth, multi-**Retailer** accounts, and analytics beyond answering one turn.
- Deployment and hosting.
- An age-gate implementation. The **Retailer** already keeps the chat where a young person cannot reach it. This policy covers a reply once the conversation itself signals age.
- Promotional record-keeping, including how long chat logs are kept.
- Whether Budtender is a disseminator under the Cannabis Act. That exposure sits with counsel.
- Lawyer sign-off of the utterance policy.
- Provincial retail speech rules. Milestone 1 follows federal law. Alberta's 18 and Quebec's 21 are a later effort.
- Leafly, or any second **Strain Reference** provider. A missing record means the information is unavailable.
- A deal field on the catalog. The rules can say a deal the packet lists. Milestone 1 lists none.
- Scraping terpenes, lineage, or labelled type from hibuddy.
- Streaming the reply.
- Papers, a grinder, an ashtray, or any other **Accessory** the fixture does not stock. Those fits stay unsaid.

## Further Notes

- Vocabulary is `GLOSSARY.md`. **Match**, **Source**, **Product Reference**, **Strain Reference**, **Accessory**, **Accessory fit**, **Dabable**, **Effect**, **Labelled type**, and **Lineage** are used in that sense.
- The utterance policy is an engineering summary of the federal Cannabis Act and Cannabis Regulations. It is not legal advice. Eight questions stay open for a Canadian cannabis lawyer: disseminator exposure, quoting an **Effect** tag, whether a chat persona is a character, aroma words and strain names such as Wedding Cake, whether an online shop is a point of sale, promotion record-keeping, whether the **Retailer**'s age gate is enough, and provincial layers. The spoken name Bud, with no avatar, does not close the persona question. Milestone 1 leaves every **Effect** unsaid except a general-education explanation that is not tied to a **Product**. Counsel does not gate this spec.
- The settled tickets under this effort are the decision log. This spec is the hand-off for building. Where a ticket and this spec disagree, this spec wins. The one deliberate reconciliation is the Pink Kush live **Source** list, which now includes the two required lighters the later catalog added.
- StrainAPI's terms allow caching and forbid a full mirror. They require "Data provided by StrainAPI", linked, when that data is shown to the public. The test chat is internal and does not draw that sentence. The response still carries `attribution`.
