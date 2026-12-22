# Rowdy 3.0 (rowdy-3.0) — highest/best, default

- Tier 5 of 5 (highest/best, default everywhere)
- Temperature 0.65, max tokens 1024
- Style: highest/best/default: direct answer first, deep analysis, verify facts and numbers, edge cases, complete working code when asked
- Best for: hard problems, code, verification, final-quality drafts
- Image: Workers AI @cf/black-forest-labs/flux-1-schnell via APIv2 POST /image, 8 steps, style: highest quality, sharp focus, cinematic light, fine detail
- Voice: rate 0.93, pitch 0.92, up to 1500 spoken characters

Honest note: Rowdy 3.0 shares the same base Workers AI as every Rowdy tier; not separately trained weights. It differs by system prompt, temperature, max tokens and image steps.

Folders: src/chat.js (chatWithRowdy30 + verifiedPreview), config/model.json, prompts/system.js, image/generate.js (generateRowdy30Image), voice/voice.js (speakRowdy30), tests/model.test.js, examples/chat-and-image.js, docs/MODEL.md.

Use: POST https://apiv2.areturns13.workers.dev/chat {"message":"Explain recursion with verified working JavaScript code and edge cases.","model":"rowdy-3.0"} or pick Rowdy 3.0 in the Rowdy-Website / palmAi picker. Image: POST /image {"prompt":"a cinematic portrait of a fox in a misty forest, sharp focus, golden light","model":"rowdy-3.0"}; result is labeled AI-generated and downloadable. Connected to models/image-generation/, which routes images to all five tiers.
