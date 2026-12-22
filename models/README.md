# Rowdy models

Five working tiers. **Rowdy 3.0 is the highest/best and the default** on the website picker, in APIv2, and in `src/ai.js`.

| Model | Temperature | Max tokens | Style |
|---|---:|---:|---|
| [Rowdy 1.0](rowdy-1.0/README.md) (`rowdy-1.0`) | 0.2 | 256 | Fast, brief, simple |
| [Rowdy 1.5](rowdy-1.5/README.md) (`rowdy-1.5`) | 0.4 | 384 | Everyday friendly + short explanation |
| [Rowdy 2.0](rowdy-2.0/README.md) (`rowdy-2.0`) | 0.6 | 512 | Balanced, structured, examples |
| [Rowdy 2.5](rowdy-2.5/README.md) (`rowdy-2.5`) | 0.75 | 768 | Advanced, thorough, trade-offs/caveats |
| [Rowdy 3.0](rowdy-3.0/README.md) (`rowdy-3.0`) | 0.65 | 1024 | **Highest/best — default**, deepest/most thorough |

Each folder has real code: `index.js` (model definition, `chatOptions()`, `applyToRequest()`) plus a README. [`index.js`](index.js) is the registry: `ROWDY_MODELS`, `DEFAULT_ROWDY_MODEL = "rowdy-3.0"`, `resolveRowdyModel(id)` (empty -> 3.0, unknown -> null), and `listRowdyModels()`.

Use via API: `POST https://apiv3.areturns13.workers.dev/chat {"message":"...","model":"rowdy-2.5"}` (gateway -> APIv2), list with `GET https://apiv2.areturns13.workers.dev/models`, or pick a model on the [website](https://rowdy-ai-hq.github.io/Rowdy-Website/).

Honest note: all tiers run on the same base Workers AI models. Tiers differ by system prompt, temperature, and max-token budget — not separate trained weights. Chat responses report `model` (Rowdy tier), `baseModel` (actual Workers AI model used), `temperature`, and `maxTokens`.
