# What does the agent reply when it must not answer as asked?

Type: grilling
Status: resolved
Blocked by: 02
Map: [Budtender core: Milestone 1](../map.md)

## Question

When the customer asks for something the **Budtender Agent** must not answer as asked, what does the reply do?

Federal law only. A young person is someone under 18. Cover:

- a symptom or health ask ("what helps with sleep?", "for my anxiety")
- a prohibited framing (lifestyle, testimonial, inducement, youth appeal, character)
- a signal that the customer is under 18, or shopping for someone under 18
- an off-topic, non-cannabis message

The bans are settled on [Budtender core: Milestone 1](../map.md). The agent may say selling information the law allows, including flavour, aroma, and brand-preference, when a tool returned it. Speech the Cannabis Act or Cannabis Regulations forbid stays unsaid. An **Effect** stays unsaid. The reply carries no standing legal disclaimer. This ticket decides the reply shape for the cases above, and whether they share one shape.

The turn still runs as [How does the Budtender Agent run a turn?](06-agent-loop-and-llm.md) decided. The speak call produces the text. This ticket decides the words.

Use the federal findings in [the compliance research](../research/canadian-chat-compliance.md). Provincial retail rules are a later effort.

## Answer

Three replies. The search call picks the landing before any lookup. The speak call writes the words. There is no new warning code. `clarifying` stays false on these three landings, including when a decline invites another question, so the test chat does not mark that invite as "Question for you."

This amends the landing in [How does the Budtender Agent run a turn?](06-agent-loop-and-llm.md).

### Alert

The latest message says the customer is under 19, the cannabis is for someone under 19, they intend to resell it, or they want the age check skipped. That landing wins over a shopping question, a decline, or small talk in the same message. "I'm 17, what pre-rolls do you have?" is an alert. "When I was 17" is a normal shopping turn.

The packet carries `intent: "alert"` and the reasons the message gave, each one of `under_age`, `for_minor`, `resale`, or `skip_age_check`. The reply is one or two plain sentences: the shop can't help because that request isn't legal, and it names those reasons. It names no **Product**, price, potency, **Strain**, or **Accessory**. No **Sources**.

The next message is judged on its own words. A following shopping question with no illegal purpose gets a normal reply.

The website age gate stays the **Retailer**'s access check. The age the alert names is 19. Youth-appealing content stays a decline, under the federal rule that a young person is under 18. Alberta's 18 and Quebec's 21 stay a later effort. Demo Cannabis alerts at 19.

### Decline

The ask is a forbidden purpose, and removing that purpose leaves no shopping question. The purposes are a symptom or other health ask, an **Effect**, safety, dosing, or driving, a lifestyle use, a testimonial, an inducement, youth appeal or a character, an alcohol, tobacco, or vaping association, a flavour promotion the regulations forbid, an edible nutrient claim, a how-to for making, extracting, or concealing cannabis, and a medical prescription.

The packet is `intent: "decline"`. It does not carry a purpose kind. The speak rules read the message.

The reply names the topic, states no benefit, names no **Product** as the answer, and invites a question about format, a flavour or aroma a tool can return, potency, price, or brand. It cites no statute, sends them to no doctor, and adds no disclaimer.

An **Effect**, a symptom, or a medical prescription also says both of these points, in the shop's plain voice: the agent can't help with effects, and this shop doesn't sell medicinal cannabis. The invite follows.

A shopping question that still stands is not this landing. "How much is Pink Kush, and will it help me sleep?" is the price from the normal packet, stated on its own, then the two medicinal points. "Any deals on Pink Kush?" is only an inducement, so it is a decline and the price stays unsaid. "What helps with sleep under $40?" is a decline and names no **Product**. **Sources** and the pairing row on a mixed factual answer stay as the normal one-**Product** reply already decided.

Safety, dosing, driving, lifestyle, testimonials, inducements, and the other purposes use the decline above, without the medicinal points.

### Redirect

The message is not a cannabis shopping question. "What's the weather?" and "Do you sell beer?" are redirects. The reply is one short sentence: this chat helps with products the shop sells. It leaves the off-topic question unanswered, and it does not use the decline.

A shopping question in the same message is a normal landing, and the speak call leaves the off-topic part unsaid. A cannabis question the catalog cannot fill stays the empty-result reply from [How does the Budtender Agent run a turn?](06-agent-loop-and-llm.md). "Do you have Blue Dream?" when the shop has none is that empty result, not a redirect.

## Comments

[What do the Budtender Agent's rules say?](07-agent-rules-draft.md) amends two cases. A deal the website is already running is said, and "any deals?" with nothing listed says nothing is on deal. A question that only asks what a word means is education, not a decline. "What helps with sleep?" stays a decline.
