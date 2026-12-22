# Rowdy 1.5 (`rowdy-1.5`)

Everyday friendly answers with a short explanation or example.

| Setting | Value |
|---|---|
| Temperature | 0.4 |
| Max tokens | 384 |
| Default | No — Rowdy 3.0 is the highest/best default |

Code: [`index.js`](index.js) exports `model`, `chatOptions(messages)`, and `applyToRequest(body)`. It is wired into `src/ai.js` (via `../models/index.js`) and APIv2 `POST /chat` with `{"message":"...","model":"rowdy-1.5"}`.

Honest note: all Rowdy tiers run on the same base Workers AI models. This tier differs by its system prompt, temperature, and max-token budget — it is not separate trained weights.

Try it on the [website model picker](https://rowdy-ai-hq.github.io/Rowdy-Website/) or see [all models](../README.md).
