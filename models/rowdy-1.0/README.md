# Rowdy 1.0 (`rowdy-1.0`)

Fast, brief, simple answers (1-3 short sentences).

| Setting | Value |
|---|---|
| Temperature | 0.2 |
| Max tokens | 256 |
| Default | No — Rowdy 3.0 is the highest/best default |

Code: [`index.js`](index.js) exports `model`, `chatOptions(messages)`, and `applyToRequest(body)`. It is wired into `src/ai.js` (via `../models/index.js`) and APIv2 `POST /chat` with `{"message":"...","model":"rowdy-1.0"}`.

Honest note: all Rowdy tiers run on the same base Workers AI models. This tier differs by its system prompt, temperature, and max-token budget — it is not separate trained weights.

Try it on the [website model picker](https://rowdy-ai-hq.github.io/Rowdy-Website/) or see [all models](../README.md).
