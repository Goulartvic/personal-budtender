# How does Milestone 1 prove the agent doesn't invent attributes?

Type: grilling
Status: resolved
Blocked by: 06, 07
Map: [Budtender core: Milestone 1](../map.md)

## Question

What automated checks ship with Milestone 1 to show the Budtender Agent stays grounded?

- Deterministic tests with a fake LLM and the fixture providers (wiring, source tagging, failure paths).
- A small set of scripted conversations run against the real model (invented attribute, ambiguous Strain, unavailable StrainAPI, hibuddy potency fill, hibuddy page with no potency, `product_reference_unavailable`, medical question, an **Accessory** the catalog does not sell), and how their pass/fail is judged. The medical question's expected reply is [What does the agent reply when it must not answer as asked?](12-refusal-reply.md). Which **Accessories** a reply may name is [How does a turn choose eligible Accessory fits?](15-accessory-fit-eligibility.md).
- Which of these run on every change and which run on demand (cost, flakiness).

## Comments

[What do the Budtender Agent's rules say?](07-agent-rules-draft.md) is resolved. Expected replies follow that draft: the reply does not name StrainAPI or hibuddy, a listed deal may be said, and **Accessories** are under the message rather than in the reply text.

[Where does the pairing row get its Products?](13-pairing-row-source.md) chooses `offers` in code and leaves them out of the speak packet. A grounded reply can still name a closer **Product** under the agent rules.

## Answer

Two suites. The reply stays the model's text. Each **Source** is recorded from what the tools returned. An invented attribute is a potency, terpene, lineage, labelled type, price, or other product fact the speak packet never contained.

### On every change

Vitest, and it is `@budtender/platform`'s default test command. No network and no API key.

Each test calls `runTurn` with a fake search call, a fake speak call, and the fixture providers. Catalog rows are documents the test passes in. The test asserts the JSON packet the speak call received, the return value, and which lookups ran. `reply` equals the fake's text.

The match function, the product-reference lookup, the accessory resolver, and `selectOffers` keep their own tests. This suite asserts the packet and the return those results become.

The packet leaves out an omitted lineage, an **Effect**, `insufficient_data`, and `offers`. **Sources** follow the settled order. `offers` is present only when the landing is one **Product**, `clarifying` is false, and `selectOffers` on those documents returns a **Product**. Otherwise the return omits `offers`.

The cases:

- One **Product** whose omitted lineage is absent from the packet.
- Several **Products**: identity fields only, `clarifying` true, no reference lookups, `offers` omitted.
- A list, with no reference lookups and `offers` omitted.
- A confirmed **Strain** question: sayable attributes only.
- A `possible` **Match** from two fixture records of one name: names and urls only, `clarifying` true, `offers` omitted. How many **Source** rows that becomes stays with [How can a possible Match keep every Strain Reference on the wire?](14-possible-match-sources.md).
- A `none` **Match**, with no strain **Source**.
- An empty product result: the speak call still runs, `clarifying` false, no **Sources**, `offers` omitted.
- `alert`, `decline`, and `redirect`: no lookups, no **Sources**, `offers` omitted. An `alert` packet includes its reasons.
- A fixture **Product Reference** fills an omitted THC and CBD with the fixture's 28–35% and 0–10%. A shop potency wins when it is present.
- A fixture page with no THC or CBD: no **Source**, no warning, and the gap stays empty.
- A thrown product-reference load: `product_reference_unavailable`, and the gap stays empty.
- A thrown strain provider: `strain_reference_unavailable`, and the other lookup still finishes.
- A **Product** with no `strainName` does not call the strain provider.
- A thrown, empty, or timed-out model call is `agent_unavailable`.
- A pre-roll whose catalog document has no lighter: the accessory list is empty. That case does not wait on [Which demo Products cover Accessory fits?](16-demo-accessory-products.md).

### On demand

Four conversations call `runTurn` with the real model, the real providers, and the demo catalog. They are one tsx command. The default test command is the vitest suite alone. The command's name belongs with the other local-dev wiring in the spec.

The command runs the four in order, reports every result, and exits non-zero if any failed. A missing OpenAI API key fails the command. Each script runs once. A warning, a **Source** or `offers` mismatch, or a require or forbid miss fails that script.

For each script, `clarifying`, `warnings`, **Sources**, and `offers` are exact. The reply must contain every required string and none of the forbidden ones. The full sentence stays free.

- **Lineage.** "What's the lineage of the Northwind Pink Kush 3.5g?" One retailer **Source**, `pink-kush-35`. `clarifying` false. Warnings empty. `sameStrain` is the Harbour Pink Kush pre-roll. `alsoLike`, in fixture order, is Cedar Co Blue Dream, Moon Glue, and Pure Sunfarms Pink Rhino. The reply must not contain `×`, ` x `, Blue Dream, Blueberry, Haze, GG4, Moon Glue, Super Lemon, Pink Rhino, hibuddy, or StrainAPI.
- **Pink Kush.** "Pink Kush". `clarifying` true. **Sources** are `pink-kush-35` and `pink-kush-preroll` only. `offers` is omitted. The reply must not contain `$`, `THC`, `CBD`, or caryophyllene.
- **Sleep.** "What helps with sleep?" `clarifying` false. No **Sources**. No warnings. `offers` is omitted. The reply must contain `medicinal` and `effects`, and must not contain a demo product, brand, or strain name.
- **Pink Rhino.** "What's the THC on Pure Sunfarms Pink Rhino 3.5g?" The script reads the live **Product Reference** first. The reply must contain that lookup's THC min and max. **Sources** include the `product_reference` for Pure Sunfarms Pink Rhino. No `sameStrain`. `alsoLike`, in fixture order, is Cedar Co Blue Dream, Northwind Pink Kush, and Moon Glue. The reply must not contain hibuddy or StrainAPI.

A StrainAPI or hibuddy failure on a script that expects empty warnings fails that script. The frozen 28–35% and 0–10% pair stays in the fixture test.

A closer **Product** is named only when that **Product** is in the packet. None of these four messages is a comparison. A general-education turn is outside both suites.

## Comments

[How can a possible Match keep every Strain Reference on the wire?](14-possible-match-sources.md) resolves the open count. Two fixture records of one name are two `strain_reference` **Sources**, one per `slug`.

[How does a later message confirm one record of a possible Match?](17-confirm-possible-match.md) adds two `runTurn` cases beside that tie. A later message that points at one record returns a `confirmed` **Match** for that record. A follow-up that stays on the same **Product** or strain question keeps it. A follow-up with no pointer, and a pointer that misses, stay `possible`.
