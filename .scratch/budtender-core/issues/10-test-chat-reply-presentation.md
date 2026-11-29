# How does the test chat present a reply?

Type: prototype
Status: resolved
Blocked by:
Map: [Budtender core: Milestone 1](../map.md)

## Question

Given the response from [What is the `POST /v1/chat` contract?](03-chat-api-contract.md), how does `apps/test-chat/index.html` show a turn?

- A **Product** **Source** and a **Strain Reference** **Source** look different. The Strain Reference shows its **Match** status (`confirmed` or `possible`), and the StrainAPI attribution ("Data provided by StrainAPI", linked).
- A `clarifying` reply is visibly a question back to the customer, including when `sources` is non-empty.
- `warnings` of `strain_reference_unavailable` are visible as a failure, distinct from a reply that simply has no Strain Reference **Source**.
- Each error code (`invalid_request`, `unknown_retailer`, `agent_unavailable`, `internal_error`) has customer-facing copy. The Platform's `message` stays developer-facing.

The prototype is a rough static page linked from this ticket, not pasted in.

## Asset

[Reply presentation prototype](../../../apps/test-chat/reply-presentation.prototype.html). Open the file in a browser. `?scenario=` switches the canned response. The composer does not send.

## Answer

The test chat is a transcript. Customer messages sit on the right. The reply sits on the left, in a warm, plain voice, like a person at the counter. Contractions are fine. An **Effect** stays unsaid. The persona draft follows this voice: [What do the Budtender Agent's rules say?](07-agent-rules-draft.md).

**Sources.** Footnotes under the reply. A **Product**, a **Product Reference**, and a **Strain Reference** are labelled differently. A **Strain Reference** shows **Confirmed** or **Possible**, and the strain name links to the record when `url` is present. Every source in the array is shown, so two **Possible** rows with the same strain name both appear. The contract's dedupe key would collapse that tie, which [How can a possible Match keep every Strain Reference on the wire?](14-possible-match-sources.md) takes up. The evidence map stays in the JSON and is not drawn. The "Data provided by StrainAPI" sentence and the "Data from hibuddy" sentence are not shown. The response still carries `attribution`, per [What is the `POST /v1/chat` contract?](03-chat-api-contract.md). StrainAPI's terms still require "Data provided by StrainAPI", linked, when that data is shown to the public. The public widget is a later effort.

A `clarifying` reply is marked "Question for you" and set apart, including when `sources` is non-empty. That row of other products is absent while the reply is a question.

A missing **Strain Reference** adds no footnote and no failure treatment. `strain_reference_unavailable` and `product_reference_unavailable` are failure banners. The code sits under the sentence in small type, for the person testing.

**Customer sentences.** The platform `message`, status, and `details` stay in a "Platform message" disclosure.

- `invalid_request`: "That one was too long to send. Want to try a shorter message?"
- `unknown_retailer`: "I can't find that store."
- `agent_unavailable`: "I can't answer right now. Give it a moment and try again."
- `internal_error`: "Something went wrong on my side. Want to try that again?"
- `strain_reference_unavailable`: "I couldn't load the strain notes just now."
- `product_reference_unavailable`: "I couldn't load the outside product listing just now."

**Other products.** Under a reply about one **Product**, the transcript asks "Want anything with that?" Then "Same strain" lists other catalog **Products** with that strain name, such as the Blue Dream 5-pack. Then "You may also like" lists other **Products** the store sells. The row offers nothing the catalog does not sell. Papers and a grinder wait until the store sells them. "You may also like" does not say the strains are similar. Where the row gets those **Products**, and which ones it picks, is [Where does the pairing row get its Products?](13-pairing-row-source.md).

## Comments

[What do the Budtender Agent's rules say?](07-agent-rules-draft.md) puts eligible **Accessories** in a section under the reply, not in the reply text. The reply does not name StrainAPI or hibuddy. Footnotes stay as this ticket decided them.

[Where does the pairing row get its Products?](13-pairing-row-source.md) is resolved. The page renders `offers` from the chat response. The lead and the two labels stay as this ticket decided them.

[How can a possible Match keep every Strain Reference on the wire?](14-possible-match-sources.md) keeps both rows in `sources`. The footnotes stay as this ticket decided them.

[How does a later message confirm one record of a possible Match?](17-confirm-possible-match.md) orders a tie by `slug`. The footnotes follow that order. The first row is "the first one". Labels stay the strain name and the `url`.
