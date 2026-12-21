# Rowdy

**Rowdy** is the AI module for the Rowdy ecosystem — one app and website by Jayden Imel.

**No keys in source.** A provider key is optional and read from environment
variables only (see `.env.example`). With no key — or if the provider
fails — Rowdy answers with built-in local logic, so chat always works.

## Use it

```js
import { createRowdy, askRowdy, localReply } from "./src/ai.js";

const rowdy = createRowdy();               // env key optional
const res = await rowdy.chat("deal me a card");
console.log(res.reply, res.source);        // source: local | provider | local-fallback

await askRowdy("hello");                   // original entry point, still supported
localReply("what is 12 * 8");              // pure local logic, no network
```

Other repos consume it as a GitHub dependency:
`"rowdy": "github:Rowdy-AI-HQ/Rowdy"`, then `import { createRowdy } from "rowdy"`.
APIv30's chat job and server endpoint run this module that way, and
APIv2's `POST /chat` mirrors the same local logic in the Worker.

## Layout

- `src/ai.js` — chat logic: `createRowdy`, `chat`, `askRowdy`, `localReply`,
  `normalizeMessages`, `loadConfig`, `isConfigured` (env-configured, no built-in keys)
- `src/index.js` — command line entry point
- `test/ai.test.js` — local logic, provider and fallback tests
- `docs/ai.md` — AI documentation
- `.env.example` — configuration names only, with no secrets
- `package.json` — project manifest and scripts

## Run it

```sh
node src/index.js "Say hello from Rowdy."
npm test
```

Copy `.env.example` to `.env` and fill in provider settings locally only
if you want provider answers; everything works without it.

## Rowdy ecosystem

- Website: [Rowdy-Website](https://github.com/Rowdy-AI-HQ/Rowdy-Website) · [Live site](https://rowdy-ai-hq.github.io/Rowdy-Website/)
- App: [Card-a-Rowt](https://github.com/Rowdy-AI-HQ/Card-a-Rowt)
- Cloudflare service: [APIv2](https://github.com/Rowdy-AI-HQ/APIv2)
- Gateway: [APIv3](https://github.com/Rowdy-AI-HQ/APIv3)
- Runner: [APIv30](https://github.com/Rowdy-AI-HQ/APIv30)
- AI module: [Rowdy](https://github.com/Rowdy-AI-HQ/Rowdy)

## Owner

Jayden Imel · [github.com/palmyflask](https://github.com/palmyflask) · palmyflask@outlook.com

