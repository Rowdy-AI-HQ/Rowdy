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



## Connected ecosystem (all 7 repos)

Shared config: [`config/ecosystem.json`](config/ecosystem.json) — the same ecosystem map lives in every repo.

**API flow:** Website/Card -> APIv3 -> APIv2 -> Rowdy. Rowdy-Website and Card-a-Rowt call the APIv3 gateway (`POST /chat`, `GET /health`) and fall back to APIv2 directly; APIv2 mirrors the Rowdy local logic (provider optional); APIv30 is the runner and also imports the Rowdy module directly; Rowdy-Cloudflare holds the Cloudflare deploy code/config.

- [Rowdy](https://github.com/Rowdy-AI-HQ/Rowdy) — AI module · [README](https://github.com/Rowdy-AI-HQ/Rowdy#readme) · [config](https://github.com/Rowdy-AI-HQ/Rowdy/blob/main/config/ecosystem.json)
- [Rowdy-Website](https://github.com/Rowdy-AI-HQ/Rowdy-Website) — Website · [README](https://github.com/Rowdy-AI-HQ/Rowdy-Website#readme) · [config](https://github.com/Rowdy-AI-HQ/Rowdy-Website/blob/main/config/ecosystem.json)
- [APIv30](https://github.com/Rowdy-AI-HQ/APIv30) — Runner · [README](https://github.com/Rowdy-AI-HQ/APIv30#readme) · [config](https://github.com/Rowdy-AI-HQ/APIv30/blob/main/config/ecosystem.json)
- [APIv3](https://github.com/Rowdy-AI-HQ/APIv3) — Gateway · [README](https://github.com/Rowdy-AI-HQ/APIv3#readme) · [config](https://github.com/Rowdy-AI-HQ/APIv3/blob/main/config/ecosystem.json)
- [Rowdy-Cloudflare](https://github.com/Rowdy-AI-HQ/Rowdy-Cloudflare) — Cloudflare deploy · [README](https://github.com/Rowdy-AI-HQ/Rowdy-Cloudflare#readme) · [config](https://github.com/Rowdy-AI-HQ/Rowdy-Cloudflare/blob/main/config/ecosystem.json)
- [APIv2](https://github.com/Rowdy-AI-HQ/APIv2) — API service · [README](https://github.com/Rowdy-AI-HQ/APIv2#readme) · [config](https://github.com/Rowdy-AI-HQ/APIv2/blob/main/config/ecosystem.json)
- [Card-a-Rowt](https://github.com/Rowdy-AI-HQ/Card-a-Rowt) — App · [README](https://github.com/Rowdy-AI-HQ/Card-a-Rowt#readme) · [config](https://github.com/Rowdy-AI-HQ/Card-a-Rowt/blob/main/config/ecosystem.json)

**Live / health dashboard:** [Ecosystem health](https://rowdy-ai-hq.github.io/Rowdy-Website/ecosystem.html) · [Website](https://rowdy-ai-hq.github.io/Rowdy-Website/) · [Usage dashboard](https://rowdy-usage.areturns13.workers.dev/) · [APIv3 health](https://apiv3.areturns13.workers.dev/health) · [APIv2 health](https://apiv2.areturns13.workers.dev/health) · [Website through gateway](https://apiv3.areturns13.workers.dev/site/) · [Card-a-Rowt live](https://rowdy-ai-hq.github.io/Card-a-Rowt/)

**Runner (APIv30):** `npm install && node src/index.js all` (also `gateway`, `health`, `chat "hello"`, `serve --port 3001`). **Cloudflare deploy:** from [Rowdy-Cloudflare](https://github.com/Rowdy-AI-HQ/Rowdy-Cloudflare) (`docs/DEPLOY.md`) or `npx wrangler deploy` in APIv2/APIv3, then verify `/health`.
