# Rowdy

**Rowdy** is the AI module for the Rowdy ecosystem — one app and website by Jayden Imel.

**No keys in source.** API keys are read from environment variables only (see `.env.example`).

## Layout

- `src/ai.js` — AI client (environment-configured, no built-in keys)
- `src/index.js` — entry point and command line usage
- `docs/ai.md` — AI documentation
- `.env.example` — configuration names only, with no secrets
- `package.json` — project manifest and scripts

## Run it

Copy `.env.example` to `.env`, fill in your provider settings locally, then:

```sh
node src/index.js "Say hello from Rowdy."
```

## Rowdy ecosystem

- Website: [Rowdy-Website](https://github.com/palmyflask/Rowdy-Website) · [Live site](https://palmyflask.github.io/Rowdy-Website/)
- App: [Card-a-Rowt](https://github.com/palmyflask/Card-a-Rowt)
- Cloudflare service: [APIv2](https://github.com/palmyflask/APIv2)
- Gateway: [APIv3](https://github.com/palmyflask/APIv3)
- Runner: [APIv30](https://github.com/palmyflask/APIv30)
- AI module: [Rowdy](https://github.com/palmyflask/Rowdy)

## Owner

Jayden Imel · [github.com/palmyflask](https://github.com/palmyflask) · palmyflask@outlook.com
