# models/shared

Shared client for every Rowdy tier and the websites. client.js posts chat to APIv3 first, then APIv2 (POST /chat {message, model}), and images to POST /image {prompt, model}. errors.js refuses anything that is not a real data:image/ result, so no fake image is shown. No API keys here; the Workers AI binding stays server-side in APIv2.
