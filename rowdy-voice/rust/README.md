# Rowdy Voice — Rust client

AI voice — not a real human. Async starter that asks the Rowdy APIv2 brain for a reply and prints it sentence by sentence with natural pauses, ready for text-to-speech.

## Run

Requirements: stable Rust with Cargo. `Cargo.toml` in this folder declares the binary (`main.rs`) and dependencies (`reqwest`, `serde_json`, `tokio`).

```bash
cd rowdy-voice/rust
cargo run -- "Hello Rowdy, say hi in one short sentence."
```

Expected output: the reply one sentence per line, pausing 320 ms after periods and 420 ms after `?`/`!`.

## How it works

- `ask_rowdy(message)` sends `POST https://apiv2.areturns13.workers.dev/chat` with JSON `{"message": "..."}`; no API key needed or stored.
- `split_sentences`, `sentence_pause_ms`, and constants `VOICE_ENGINE`/`VOICE_NAME`/`VOICE_RATE`/`VOICE_PITCH` (`kokoro`, `af_heart`, `0.96`, `1.0`).

## Add text-to-speech (TTS)

Speak each sentence, then `tokio::time::sleep(Duration::from_millis(sentence_pause_ms(&sentence)))`. Options: run Kokoro in the browser/WebView with Kokoro-JS (`af_heart`, speed `0.96`) for the website-matching voice; or use a native engine such as `tts` crate (system voices — pick Natural/Neural/Premium first, rate about 96% of default) or `espeak-ng` CLI as a last resort. Label output as an AI voice, not a real human.
