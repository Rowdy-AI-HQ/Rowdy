# Rowdy 2.5 (rowdy-2.5)

- Tier 4 of 5
- Temperature 0.75, max tokens 768
- Style: advanced and thorough: reasoning, trade-offs, caveats, when each option wins
- Best for: deep comparisons, strategy and trade-off analysis
- Image: Workers AI @cf/black-forest-labs/flux-1-schnell via APIv2 POST /image, 8 steps, style: rich detail, dramatic lighting, layered background
- Voice: rate 0.95, pitch 0.95, up to 1100 spoken characters

Honest note: Rowdy 2.5 shares the same base Workers AI as every Rowdy tier; not separately trained weights. It differs by system prompt, temperature, max tokens and image steps.

Folders: src/chat.js (chatWithRowdy25 + tradeoffPreview), config/model.json, prompts/system.js, image/generate.js (generateRowdy25Image), voice/voice.js (speakRowdy25), tests/model.test.js, examples/chat-and-image.js, docs/MODEL.md.

Use: POST https://apiv2.areturns13.workers.dev/chat {"message":"Compare solar vs wind for a small town, with trade-offs.","model":"rowdy-2.5"} or pick Rowdy 2.5 in the Rowdy-Website / palmAi picker. Image: POST /image {"prompt":"a detailed city skyline at dusk with dramatic clouds and reflections","model":"rowdy-2.5"}; result is labeled AI-generated and downloadable. Connected to models/image-generation/, which routes images to all five tiers.
