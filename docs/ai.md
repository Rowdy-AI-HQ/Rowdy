# Rowdy AI

Rowdy is the AI module for the Rowdy ecosystem. It talks to a chat-completions style provider that you configure yourself.

## No keys in source

This repository contains **no API keys**. Configuration is read from environment variables only:

- `ROWDY_AI_API_KEY` — your provider key (keep it secret)
- `ROWDY_AI_MODEL` — model name
- `ROWDY_AI_BASE_URL` — provider base URL

Copy `.env.example` to `.env`, fill it in locally, and never commit `.env`.

## Usage

```js
import { askRowdy } from "../src/ai.js";

const result = await askRowdy("Say hello from Rowdy.");
console.log(result);
```

Or from the command line:

```sh
node src/index.js "Say hello from Rowdy."
```

If the environment is not configured, the module returns `ok: false` with `error: "not_configured"` instead of guessing or using a built-in key.
