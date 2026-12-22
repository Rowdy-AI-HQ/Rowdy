# Rowdy 1.5 (rowdy-1.5)

- Tier 2 of 5
- Temperature 0.4, max tokens 384
- Style: everyday friendly: answer, one short explanation, one concrete example
- Best for: homework help and everyday questions with examples
- Image: Workers AI @cf/black-forest-labs/flux-1-schnell via APIv2 POST /image, 4 steps, style: friendly everyday scene, warm light, clear subject
- Voice: rate 1.02, pitch 1, up to 520 spoken characters

Honest note: Rowdy 1.5 shares the same base Workers AI as every Rowdy tier; not separately trained weights. It differs by system prompt, temperature, max tokens and image steps.

Folders: src/chat.js (chatWithRowdy15 + examplePreview), config/model.json, prompts/system.js, image/generate.js (generateRowdy15Image), voice/voice.js (speakRowdy15), tests/model.test.js, examples/chat-and-image.js, docs/MODEL.md.

Use: POST https://apiv2.areturns13.workers.dev/chat {"message":"Why is the sky blue? Give an example.","model":"rowdy-1.5"} or pick Rowdy 1.5 in the Rowdy-Website / palmAi picker. Image: POST /image {"prompt":"a friendly robot watering plants in a sunny kitchen","model":"rowdy-1.5"}; result is labeled AI-generated and downloadable. Connected to models/image-generation/, which routes images to all five tiers.
