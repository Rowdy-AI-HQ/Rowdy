# Rowdy models

Five working tiers; Rowdy 3.0 highest/best/default everywhere (website picker, palmAi picker, API, router, image generation).

| Model | Tier | Temp | Max tokens | Image steps | Style |
| --- | ---: | ---: | ---: | ---: | --- |
| Rowdy 1.0 (rowdy-1.0) | 1 | 0.2 | 256 | 4 | fast, brief, simple: 1-3 short sentences, plain words, no preamble |
| Rowdy 1.5 (rowdy-1.5) | 2 | 0.4 | 384 | 4 | everyday friendly: answer, one short explanation, one concrete example |
| Rowdy 2.0 (rowdy-2.0) | 3 | 0.6 | 512 | 6 | balanced and structured: headings or bullets, practical steps, one example |
| Rowdy 2.5 (rowdy-2.5) | 4 | 0.75 | 768 | 8 | advanced and thorough: reasoning, trade-offs, caveats, when each option wins |
| Rowdy 3.0 (rowdy-3.0) | 5 | 0.65 | 1024 | 8 | highest/best/default: direct answer first, deep analysis, verify facts and numbers, edge cases, complete working code when asked |

Honest note: same base Workers AI for all tiers, not separately trained weights; differ by system prompt, temperature, max tokens, image steps.

Each models/rowdy-*/ has index.js, README.md and real code in src/ (chat), config/, prompts/, image/, voice/, tests/, examples/, docs/.

Root folders: registry/ (catalog+validation), router/ (tier picking, uncertain -> 3.0), shared/ (APIv3/APIv2 client), image-generation/ (connected to all five model folders, POST /image flux-1-schnell, browser client, download, AI-generated label), image/ (re-export), tests/.

API: POST https://apiv2.areturns13.workers.dev/chat {"message":"...","model":"rowdy-3.0"} · POST /image {"prompt":"...","model":"rowdy-3.0"} · GET /models. Regenerate: node tools/generate-model-files.mjs
