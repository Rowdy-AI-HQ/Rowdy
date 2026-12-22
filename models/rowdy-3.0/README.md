# Rowdy 3.0 (`rowdy-3.0`) — highest/best, default

Deepest, most thorough answers: deep analysis, structure, verification, edge cases, and complete code when relevant.

| Setting | Value |
|---|---|
| Temperature | 0.65 |
| Max tokens | 1024 |
| Default | **Yes — highest/best tier, default on the website, in APIv2, and in `src/ai.js`** |

Code: [`index.js`](index.js) exports `model`, `chatOptions(messages)`, and `applyToRequest(body)`. Wired into `src/ai.js` and APIv2 `POST /chat` with `{"message":"...","model":"rowdy-3.0"}` (also used when no model is sent).

Honest note: all Rowdy tiers run on the same base Workers AI models; Rowdy 3.0 differs by the most thorough system prompt, its temperature, and the largest max-token budget — not separate trained weights.

Try it on the [website model picker](https://rowdy-ai-hq.github.io/Rowdy-Website/) or see [all models](../README.md).
