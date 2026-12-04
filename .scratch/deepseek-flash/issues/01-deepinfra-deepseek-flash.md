# 01: Serve the Budtender Agent from DeepSeek V4 Flash on DeepInfra

**What to build:** A customer turn on the **Budtender Agent** is answered by the host named in `MODEL_PROVIDER`. Unset or `openai` keeps `gpt-6.1-terra` and `OPENAI_API_KEY`. `deepinfra` uses DeepInfra's copy of DeepSeek V4 Flash 0731 and `DEEPINFRA_API_KEY`, not the official DeepSeek API. Booting the API and running the live check require the selected host's key. The default test command stays free of a key and of the network. The four live conversations still prove the reply stays on the packet. Decisions live in the DeepSeek Flash spec. Where this ticket and that spec disagree, the spec wins.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [x] `MODEL_PROVIDER=deepinfra` sends both model calls to `deepseek-ai/DeepSeek-V4-Flash-0731` through the Responses client, with base URL `https://api.deepinfra.com/v1`. The `llm` module passes `DEEPINFRA_API_KEY` in. Unset or `MODEL_PROVIDER=openai` keeps `gpt-6.1-terra` and `OPENAI_API_KEY`. The model ids and the base URL are constants. Any other value refuses to boot. A failed call does not use the other host.
- [x] Search on DeepInfra runs at reasoning effort `none`, temperature 1.0, and top_p 0.95. Speak on DeepInfra runs at reasoning effort `none`, temperature 1.0, and top_p 1.0. OpenAI keeps search at reasoning effort `low` and speak at temperature 0.2 and reasoning effort `none`. Parallel tool calls stay off, search stays within 3 steps, each call stays within 1024 output tokens and 20 seconds. The service tier is omitted and paid cache retention is off.
- [x] A missing key for the selected host refuses to boot the API and makes `pnpm grounding` exit non-zero. The other host's key is not required. The default suite's boot and grounding checks name that key, pass when only that key is set, refuse an unknown `MODEL_PROVIDER`, and still make no network call.
- [x] A timeout, a 429, an empty reply, or an invalid search answer stays a model failure and HTTP 502 `agent_unavailable`. Nothing falls through to the other host.
- [x] `pnpm test` stays on the fake model and fixture providers. No new test calls DeepInfra.
- [ ] With `DEEPINFRA_API_KEY` set, `pnpm grounding` runs the four Milestone 1 conversations, in order, once each, and fails on a required-string miss, a forbidden-string hit, a footnote or pairing mismatch, a warning mismatch, or a cannabis **Product** answer that refuses or softens into a disclaimer.
- [ ] If that live run does not call the catalog tool on a landing that needs it, search reasoning effort is raised to `low`, speak stays at `none`, and grounding is run again.
- [ ] If that live run shows the Responses endpoint breaking the catalog tool or the structured search answer, the client moves to Chat Completions with the same model id, sampling, reasoning rule, and caps, and grounding is run again.
- [x] The rules files, the Milestone 1 stories, the HTTP contract, and the test chat are unchanged.

## Comments

The provider flag is in place and `pnpm test` stays off the network. The ticket stays open: the four live DeepInfra conversations have not been run, because that account still has no balance and inference returns 402. Raising search reasoning and moving to Chat Completions wait on that run.
