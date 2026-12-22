# Rowdy Voice — Java client

AI voice — not a real human. Single-file starter (JDK standard library only) that asks the Rowdy APIv2 brain for a reply and prints it sentence by sentence with natural pauses, ready for text-to-speech. Shared settings live in `../protocol.json` and match `../rowdy-voice.js`.

## Run

Requirements: JDK 11+. No build file or dependencies needed — the JDK runs a single source file directly.

```bash
cd rowdy-voice/java
java RowdyVoiceClient.java "Hello Rowdy, say hi in one short sentence."
```

Expected output: the reply one sentence per line, pausing 320 ms after periods and 420 ms after `?`/`!`.

## How it works

- `RowdyVoiceClient.askRowdy(message)` sends `POST https://apiv2.areturns13.workers.dev/chat` with JSON `{"message": "..."}` via `java.net.http`; no API key needed or stored.
- `splitSentences`, `sentencePauseMs`, and `VOICE_ENGINE`/`VOICE_NAME`/`VOICE_RATE`/`VOICE_PITCH` (`kokoro`, `af_heart`, `0.96`, `1.0`) — the same values as `../protocol.json`.

## Add text-to-speech (TTS)

Speak each sentence, then `Thread.sleep(sentencePauseMs(sentence))`. Options: FreeTTS/MaryTTS or a cloud TTS in your app (pick a Natural/Neural/Premium voice first, rate about 96% of default, pitch unchanged); shell out to `say -r 175` (macOS) or `espeak-ng -s 165` (Linux); or use the JS bridge (`../js/bridge.html`, Kokoro `af_heart`, speed `0.96`) for the website-matching voice. Label output as an AI voice, not a real human.
