# Rowdy 2.0 (rowdy-2.0)

- Tier 3 of 5
- Temperature 0.6, max tokens 512
- Style: balanced and structured: headings or bullets, practical steps, one example
- Best for: plans, comparisons, how-to guides, structured summaries
- Image: Workers AI @cf/black-forest-labs/flux-1-schnell via APIv2 POST /image, 6 steps, style: balanced composition, natural colors, moderate detail
- Voice: rate 0.98, pitch 0.98, up to 800 spoken characters

Honest note: Rowdy 2.0 shares the same base Workers AI as every Rowdy tier; not separately trained weights. It differs by system prompt, temperature, max tokens and image steps.

Folders: src/chat.js (chatWithRowdy20 + structuredPreview), config/model.json, prompts/system.js, image/generate.js (generateRowdy20Image), voice/voice.js (speakRowdy20), tests/model.test.js, examples/chat-and-image.js, docs/MODEL.md.

Use: POST https://apiv2.areturns13.workers.dev/chat {"message":"Make a 3-step plan to learn guitar.","model":"rowdy-2.0"} or pick Rowdy 2.0 in the Rowdy-Website / palmAi picker. Image: POST /image {"prompt":"a balanced photo of a mountain lake at sunrise with pine trees","model":"rowdy-2.0"}; result is labeled AI-generated and downloadable. Connected to models/image-generation/, which routes images to all five tiers.
