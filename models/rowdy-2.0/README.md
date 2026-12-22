# Rowdy 2.0 (`rowdy-2.0`)

Balanced answers with clear structure and examples.

| Setting | Value |
|---|---|
| Temperature | 0.6 |
| Max tokens | 512 |
| Default | No — Rowdy 3.0 is the highest/best default |

Code: [`index.js`](index.js) exports `model`, `chatOptions(messages)`, and `applyToRequest(body)`. Wired into `src/ai.js` and APIv2 `POST /chat` with `{"message":"...","model":"rowdy-2.0"}`.

Honest note: all Rowdy tiers run on the same base Workers AI models; this tier differs by system prompt, temperature, and max-token budget — not separate trained weights.

Try it on the [website model picker](https://rowdy-ai-hq.github.io/Rowdy-Website/) or see [all models](../README.md).
