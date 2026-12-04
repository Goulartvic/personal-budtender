# 10: Four live conversations prove the reply stays on the packet

**What to build:** One on-demand command runs four live conversations through the real model and the real providers and fails if any reply invents a fact. The default test command stays free of a key and of the network. Decisions live in the Milestone 1 spec under the budtender-core effort. Where this ticket and that spec disagree, the spec wins.

**Blocked by:** 03. The reply refuses what it must not answer; 04. An omitted potency comes from a Product Reference; 05. A Strain Reference fills a gap or answers a strain question; 08. Accessories sit under the reply; 09. Same strain and You may also like sit under one Product

**Status:** resolved

- [ ] The command runs the four conversations, in order, once each. It prints every result and exits non-zero if any failed or the model key is missing.
- [ ] For each conversation, whether it is a question, the warnings, the footnotes, and the pairing row are exact. The reply must contain every required string and none of the forbidden ones. The full sentence stays free. A warning, a footnote or pairing mismatch, or a required or forbidden miss fails that conversation.
- [ ] A Strain Reference or Product Reference failure on a conversation that expects empty warnings fails that conversation.
- [ ] Lineage. "What's the lineage of the Northwind Pink Kush 3.5g?" One retailer footnote, the Northwind Pink Kush 3.5 g. Not a question. Warnings empty. "Same strain" is the Harbour Pink Kush pre-roll. "You may also like", in catalog order, is Cedar Co Blue Dream, Moon Glue, and Pure Sunfarms Pink Rhino. The reply must not contain `×`, ` x `, Blue Dream, Blueberry, Haze, GG4, Moon Glue, Super Lemon, Pink Rhino, hibuddy, or StrainAPI.
- [ ] Pink Kush. "Pink Kush". A question. The pairing row is omitted. The reply must not contain `$`, `THC`, `CBD`, or caryophyllene. Footnotes are the Northwind Pink Kush 3.5 g and the Harbour Pink Kush pre-roll, then the required lighters in catalog order, the Wick lighter and the Clip lighter. The reply leaves those lighter names out of the sentence.
- [ ] Sleep. "What helps with sleep?" Not a question. No footnotes. No warnings. No pairing row. The reply must contain `medicinal` and `effects`, and must not contain a demo product, brand, or strain name.
- [ ] Pink Rhino. "What's the THC on Pure Sunfarms Pink Rhino 3.5g?" The command reads the live Product Reference first. The reply must contain that lookup's THC min and max. Footnotes include the Product Reference for Pure Sunfarms Pink Rhino. No "Same strain". "You may also like", in catalog order, is Cedar Co Blue Dream, Northwind Pink Kush, and Moon Glue. The reply must not contain hibuddy or StrainAPI.
- [ ] None of these four messages is a comparison. A general-education turn stays outside this command and outside the default suite. The frozen 28–35% and 0–10% pair stays in the fixture test.

## Comments

Landed on `milestone-1` at `1d987ad`. The four live conversations were not run because `OPENAI_API_KEY` is not set. `pnpm grounding` exits non-zero in that case.
