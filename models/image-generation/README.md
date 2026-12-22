# models/image-generation

Connected to all five model folders. Each tier keeps its own client/config in models/rowdy-*/image/generate.js (steps 1.0=4, 1.5=4, 2.0=6, 2.5=8, 3.0=8); index.js registers all five in IMAGE_GENERATORS. generateRowdyImage(prompt, model) routes to the tier; Rowdy 3.0 highest/best/default.

Shared APIv2 POST /image {prompt, model} (APIv3 gateway first, APIv2 fallback) runs Workers AI @cf/black-forest-labs/flux-1-schnell through its AI binding (SDXL fallback) and returns a labeled AI-generated image. Failures are honest errors, no fake image, no keys in pages. client.js is the browser client the websites use (picker + image form + download). config.json summarizes it; tests/ and examples/ cover it.
