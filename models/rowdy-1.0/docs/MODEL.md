# Rowdy 1.0 (rowdy-1.0)

- Tier 1 of 5
- Temperature 0.2, max tokens 256
- Style: fast, brief, simple: 1-3 short sentences, plain words, no preamble
- Best for: quick facts, short definitions, one-line help
- Image: Workers AI @cf/black-forest-labs/flux-1-schnell via APIv2 POST /image, 4 steps, style: clean simple composition, bold shapes, minimal detail
- Voice: rate 1.08, pitch 1.05, up to 280 spoken characters

Honest note: Rowdy 1.0 shares the same base Workers AI as every Rowdy tier; not separately trained weights. It differs by system prompt, temperature, max tokens and image steps.

Folders: src/chat.js (chatWithRowdy10 + briefPreview), config/model.json, prompts/system.js, image/generate.js (generateRowdy10Image), voice/voice.js (speakRowdy10), tests/model.test.js, examples/chat-and-image.js, docs/MODEL.md.

Use: POST https://apiv2.areturns13.workers.dev/chat {"message":"What is photosynthesis?","model":"rowdy-1.0"} or pick Rowdy 1.0 in the Rowdy-Website / palmAi picker. Image: POST /image {"prompt":"a simple red apple on a white background","model":"rowdy-1.0"}; result is labeled AI-generated and downloadable. Connected to models/image-generation/, which routes images to all five tiers.
