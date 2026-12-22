# Rowdy 2.5 (`rowdy-2.5`)

Advanced, thorough answers with reasoning, trade-offs, and caveats.

| Setting | Value |
|---|---|
| Temperature | 0.75 |
| Max tokens | 768 |
| Default | No — Rowdy 3.0 is the highest/best default |

Code: [`index.js`](index.js) exports `model`, `chatOptions(messages)`, and `applyToRequest(body)`. Wired into `src/ai.js` and APIv2 `POST /chat` with `{"message":"...","model":"rowdy-2.5"}`.

Honest note: all Rowdy tiers run on the same base Workers AI models; this tier differs by system prompt, temperature, and max-token budget — not separate trained weights.

Try it on the [website model picker](https://rowdy-ai-hq.github.io/Rowdy-Website/) or see [all models](../README.md).
