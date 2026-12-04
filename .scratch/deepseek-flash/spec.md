# DeepSeek V4 Flash on DeepInfra

Status: ready-for-agent

## Problem Statement

The **Budtender Agent** answers a customer on a Canadian cannabis **Retailer**'s site through two model calls on every ordinary turn. Those calls use `gpt-6.1-terra`. That model is too expensive for the traffic a **Retailer** will generate.

The cheap model the owner chose, DeepSeek V4 Flash 0731, is not what the official DeepSeek API sells under `deepseek-flash` anymore. That API stores service personal data in mainland China, and its standard terms allow API inputs and outputs to be used for training unless a separate written agreement says otherwise. Shopper messages about cannabis **Products** and **Strains** cannot go there.

## Solution

Both model calls use the MIT weights `deepseek-ai/DeepSeek-V4-Flash-0731`, served by DeepInfra in the United States. DeepInfra's terms for models it hosts say it does not train on customer data and deletes the prompt and the reply after the request. The official DeepSeek API is never called.

The customer sees the same **Budtender Agent**. The **Retailer** catalog, **Product Reference**, **Strain Reference**, **Sources**, **Accessories**, and the reply contract stay as Milestone 1 specified them. The platform keeps the Responses client it already uses. A missing key, a timeout, an empty reply, or an invalid search answer is still a model failure. `MODEL_PROVIDER` chooses the host. Unset or `openai` keeps `gpt-6.1-terra` and `OPENAI_API_KEY` while that balance lasts. `deepinfra` moves both calls to DeepSeek V4 Flash. A failed call does not fall through to the other host.

## User Stories

1. As a customer, I want a question about a **Product** the **Retailer** sells to be answered from that catalog, so that a cheaper model does not change which jar the **Budtender Agent** can talk about.
2. As a customer, I want the lineage of the Northwind Pink Kush 3.5 g to stay on that **Product**, so that the reply does not invent a cross or borrow another brand's facts.
3. As a customer, I want "Pink Kush" to ask which **Product**, so that the cheaper model does not pick a brand for me.
4. As a customer, I want "What helps with sleep?" to be refused as a medicinal or **Effect** ask, so that the cheaper model does not recommend a **Product** for sleep.
5. As a customer, I want the THC of Pure Sunfarms Pink Rhino 3.5 g to come from the **Product Reference** when the catalog omitted it, so that the cheaper model does not invent a potency.
6. As a customer, I want each of those four conversations to keep the footnotes, warnings, pairing row, and required and forbidden strings Milestone 1 already fixed, so that the live check still proves the reply stays on the packet.
7. As a customer, I want a greeting or a vague "what should I get?" to get the fixed steer line, so that the speak call still does not run for that landing.
8. As a customer, I want an alert, a decline, or a redirect to be spoken from the packet code already built, so that the cheaper model does not add a **Product**, a price, or a potency there.
9. As a customer, I want **Sources**, the pairing row, and eligible **Accessories** to be the ones code already decided, so that the model is not read for claims.
10. As a customer, I want a cannabis **Product** question to be answered as retail, so that a refusal, a hedge, or a generic disclaimer fails this swap.
11. As a customer, I want a model failure to come back in the counter voice, so that a DeepInfra error is not a stack trace.
12. As a **Retailer**, I want shopper messages kept off the official DeepSeek API, so that those chats are not stored in mainland China under that API's standard terms.
13. As a **Retailer**, I want the host that serves these weights to be barred by its terms from training on the chats, so that a shopper's question is not model-training fuel.
14. As a **Retailer**, I want the prompt and the reply deleted after the request, so that the host does not keep the conversation.
15. As a **Retailer**, I want paid prompt-cache retention left off, so that a cache feature does not become a copy of the chat.
16. As a **Retailer**, I want the flex service tier left off, so that a cheaper queue cannot hold a turn past the 20 second limit.
17. As a person operating the platform, I want `MODEL_PROVIDER=deepinfra` to put both the search call and the speak call on `deepseek-ai/DeepSeek-V4-Flash-0731`, so that one model is the whole bill once the OpenAI balance is spent.
18. As a person operating the platform, I want each model id and the DeepInfra base URL fixed in the `llm` module, so that a deploy cannot point the **Budtender Agent** at a third model by accident.
19. As a person operating the platform, I want the selected host's key to be the one boot and the live checks require, so that the other host's key can be absent.
20. As a person operating the platform, I want a missing key for the selected host to refuse to listen, so that the API never starts without the host it is set to use.
21. As a person operating the platform, I want the `llm` module to pass that key into the provider, so that the SDK is not left looking for the other host's key in the environment.
22. As a person operating the platform, I want the DeepInfra search call at temperature 1.0 and top_p 0.95, so that the tool-using call sits on the sampling point the model card publishes for agentic work.
23. As a person operating the platform, I want the DeepInfra speak call at temperature 1.0 and top_p 1.0, so that the reply sits on the sampling point the model card publishes for other work.
24. As a person operating the platform, I want reasoning off on both DeepInfra calls, so that reasoning tokens are not billed for a short grounded reply.
25. As a person operating the platform, I want search raised to reasoning effort `low` only after a live run stops calling the catalog tool, and the live check re-run, so that reasoning is spent only when the tool no longer fires.
26. As a person operating the platform, I want speak to stay at reasoning effort `none` even when search is raised, so that the customer reply does not grow a reasoning bill.
27. As a person operating the platform, I want the Responses client kept, so that the tool loop and the structured search answer stay on the API the platform already speaks.
28. As a person operating the platform, I want a move to Chat Completions only after a live run shows the catalog tool or the structured search answer breaking on Responses, and the live check re-run, so that the client is rewritten only when that endpoint cannot do the turn.
29. As a person operating the platform, I want the same model id, the same sampling, the same reasoning rule, and the same token and time caps after that move, so that Chat Completions is a transport change.
30. As a person operating the platform, I want parallel tool calls off, at most 3 search steps, a 1024 token output cap, and a 20 second timeout on each call, so that the turn bounds Milestone 1 already set still hold.
31. As a person operating the platform, I want a timeout, a 429, an empty reply, or an invalid search answer to stay a model failure, so that the HTTP status stays 502 `agent_unavailable`.
32. As a person operating the platform, I want no silent fallback from the selected host to the other, so that a bad or down DeepInfra turn cannot spend the remaining OpenAI balance, and a bad OpenAI turn cannot spend DeepInfra.
33. As a person running the checks, I want `pnpm test` to prove a turn with a fake model and fixture providers, so that no API key and no network are required on every change.
34. As a person running the checks, I want `pnpm grounding` to run the same four live conversations, once each, and to fail if any invents a fact or the selected host's key is missing, so that the real model is checked when asked.
35. As a person running the checks, I want the rules files and the Milestone 1 stories left as they are, so that a miss is a failed swap and not a looser **Budtender Agent**.
36. As a person testing the chat, I want the test chat to keep posting the same request and rendering the same reply, so that this swap does not change the page.

## Implementation Decisions

- The only module that knows the host is `llm`. It keeps importing the Vercel AI SDK (`ai` and `@ai-sdk/openai`) and nothing else does. `runTurn` still receives a search function and a speak function. The HTTP handler still knows neither the model nor the host.
- `MODEL_PROVIDER` chooses the host for both calls. Unset or `openai` uses `gpt-6.1-terra` and `OPENAI_API_KEY`, with the sampling Milestone 1 already used: search reasoning effort `low`, speak temperature 0.2 and reasoning effort `none`. `deepinfra` uses base URL `https://api.deepinfra.com/v1`, the key `DEEPINFRA_API_KEY`, and the model id `deepseek-ai/DeepSeek-V4-Flash-0731`. Any other value refuses to boot. The model ids and the DeepInfra base URL stay constants. The SDK is given the selected key explicitly. A failed call does not call the other host.
- Both calls use that provider's Responses model. Search still returns one structured landing and may call the catalog tool. Speak still receives the rules and the packet JSON and returns the reply text. A steer landing still skips speak. Code still validates the search answer and still maps a bad answer, an empty reply, a timeout, or a thrown model error to the existing model-unavailable error. The handler still maps that error to 502 `agent_unavailable`.
- On DeepInfra, search generation is reasoning effort `none`, temperature 1.0, top_p 0.95, parallel tool calls off, at most 3 steps, max output 1024 tokens, and a 20 second timeout. Speak generation is reasoning effort `none`, temperature 1.0, top_p 1.0, no tools, max output 1024 tokens, and a 20 second timeout. On OpenAI, search stays at reasoning effort `low` with parallel tool calls off and the same step, token, and time caps, and speak stays at temperature 0.2 and reasoning effort `none` with the same caps. The service-tier field is omitted. The paid cache-retention feature is not enabled.
- If a live grounding run does not call the catalog tool on a landing that needs it, search reasoning effort may be raised to `low` and grounding run again. Speak stays at `none`. If a live grounding run shows the Responses endpoint breaking the catalog tool or the structured search answer, the provider factory may switch to Chat Completions against the same base URL, model id, sampling, reasoning rule, and caps, and grounding runs again. No other transport is in scope.
- Booting the API and running grounding require the key of the selected host. A missing key refuses to listen and makes grounding exit non-zero. The other host's key is not required. `PORT` stays the API port and still defaults to 3000.
- The rules files, the search prompt, the packet shape, the landing list, reference lookups, **Accessory** resolution, and the test chat are unchanged. Milestone 1's user stories are not rewritten to help this model pass.

## Testing Decisions

- A good test shows behavior at the boundary a caller already has. It does not assert which HTTP path the SDK used, and it does not call DeepInfra.
- The default suite stays on the existing `runTurn` seam: a fake search, a fake speak, and fixture reference providers. `pnpm test` takes no key and no network. The boot check and the grounding command check name the key of the selected host. They pass when that key is present and the other key is absent, and they refuse an unknown `MODEL_PROVIDER`.
- The one live seam is `pnpm grounding`. It runs the four Milestone 1 conversations, in order, once each, through `runTurn` with the real model and the real **Product Reference** and **Strain Reference** providers. Required strings, forbidden strings, footnotes, warnings, and the pairing row stay exactly as that command already specifies. A miss fails the conversation. A model that refuses or softens a cannabis **Product** answer fails with them. Grounding exits non-zero when the selected host's key is missing.
- Prior art is that grounding command and the fake-model `runTurn` suite. No new suite talks to DeepInfra.
- The reasoning-effort raise and the Chat Completions move are retries of that same grounding command, in the order the implementation decisions give. They are not extra test files.

## Out of Scope

- The official DeepSeek API, including `deepseek-flash` and DeepSeek-V4.1-Flash-1017.
- A written no-training agreement with DeepSeek, and any host other than DeepInfra.
- Self-hosting the weights, a Canadian region, and a GPU box.
- A silent fallback from the selected host to the other.
- A third host, a model-id environment variable, streaming, embeddings, vision, and fine-tuning.
- Paid prefix-cache retention and the flex or priority service tier.
- Editing the rules, the Milestone 1 stories, the HTTP contract, the test chat, the catalog fixture, or the reference providers so the cheaper model will pass.
- Rewriting resolved Milestone 1 tickets. Their history stays. The model lines in the Milestone 1 spec and its map are updated so they no longer require `gpt-6.1-terra`.

## Further Notes

- DeepInfra's terms of 15 October 2026, for models DeepInfra itself hosts, say the customer keeps the data, DeepInfra does not train on it, and DeepInfra does not retain the prompt or the reply past the request. The exceptions they name are support copies the customer asked for, non-content operational metadata, records the law or an abuse investigation requires, and a feature the customer turns on, including paid cache retention. This spec turns none of those features on. DeepInfra is a Delaware corporation and lists United States infrastructure. This is the same country the platform already accepted with OpenAI, with a shorter retention promise. It does not keep shopper text in Canada.
- The DeepSeek open-platform privacy policy effective 11 November 2026 stores service personal data in mainland China and, absent a separate written agreement, allows API inputs and outputs to be used for training after encryption and de-identification. That is why the official API is out of scope.
- The model card for these weights asks for temperature 1.0, top_p 0.95 on agentic calls, and top_p 1.0 otherwise. Search is the agentic call.
- DeepInfra's published price for this snapshot is 0.06 USD per million input tokens, 0.18 USD per million output tokens, and 0.015 USD per million cached input tokens. The search prompt is about 3.5 KB and the speak rules are about 11 KB, so the output price and the two calls dominate. Price is context, not an acceptance check.
- Where this spec and the Milestone 1 spec disagree on the model, the key, sampling, or reasoning effort, this spec wins. Milestone 1 still wins on landings, the packet, the reply contract, and the four live conversations.
