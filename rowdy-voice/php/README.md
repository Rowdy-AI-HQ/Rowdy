# Rowdy Voice — PHP client

AI voice — not a real human. PHP starter (no packages) that asks the Rowdy APIv2 brain for a reply and prints it sentence by sentence with natural pauses. Shared settings live in `../protocol.json` and match `../rowdy-voice.js`.

## Run

Requirements: PHP 8.0+ with `allow_url_fopen` enabled (default). `composer.json` in this folder only records metadata/autoloading; nothing to install.

```bash
cd rowdy-voice/php
php rowdy-voice-client.php "Hello Rowdy, say hi in one short sentence."
```

Expected output: the reply one sentence per line, pausing 320 ms after periods and 420 ms after `?`/`!`.

## How it works

- `ask_rowdy($message)` sends `POST https://apiv2.areturns13.workers.dev/chat` with JSON `{"message": "..."}` via a stream context; no API key needed or stored.
- `split_sentences`, `sentence_pause_ms`, and `ROWDY_VOICE` (`kokoro`, `af_heart`, rate `0.96`, pitch `1.0`) — same values as `../protocol.json`.
- Include it: `require "rowdy-voice-client.php"; $reply = ask_rowdy("Hello");` (the CLI block only runs from the command line).

## Add text-to-speech (TTS)

Web: return the sentences as JSON and speak them in the browser with the JS bridge (`../js/bridge.html`, Kokoro `af_heart`, speed `0.96`) or `speechSynthesis` (Natural/Neural/Premium voice first, rate `0.96`, pitch `1.0`). CLI: shell out per sentence to `say -r 175` (macOS) or `espeak-ng -s 165` (Linux), then `usleep(sentence_pause_ms($sentence) * 1000)`. Label output as an AI voice, not a real human.
