# Rowdy Voice — Kotlin client

AI voice — not a real human. Kotlin/JVM starter (JDK HttpClient, no dependencies) that asks the Rowdy APIv2 brain for a reply and prints it sentence by sentence with natural pauses. Shared settings live in `../protocol.json` and match `../rowdy-voice.js`.

## Run

Requirements: JDK 11+ and the Kotlin compiler (`kotlinc`). No build file needed for this single file; in an Android/Gradle project, add `RowdyVoiceClient.kt` to your source set instead.

```bash
cd rowdy-voice/kotlin
kotlinc RowdyVoiceClient.kt -include-runtime -d rowdy-voice.jar
java -jar rowdy-voice.jar "Hello Rowdy, say hi in one short sentence."
```

Expected output: the reply one sentence per line, pausing 320 ms after periods and 420 ms after `?`/`!`.

## How it works

- `askRowdy(message)` sends `POST https://apiv2.areturns13.workers.dev/chat` with JSON `{"message": "..."}`; no API key needed or stored.
- `splitSentences`, `sentencePauseMs`, and `RowdyVoice` constants (`kokoro`, `af_heart`, rate `0.96`, pitch `1.0`) — same values as `../protocol.json`.

## Add text-to-speech (TTS)

Speak each sentence, then `Thread.sleep(sentencePauseMs(sentence))`. Android: use `TextToSpeech`, pick a Natural/Neural/Premium voice first, `setSpeechRate(0.96f)`, `setPitch(1.0f)`, queue one sentence at a time with `QUEUE_ADD`. Desktop/JVM: shell out to `say -r 175` (macOS) / `espeak-ng -s 165` (Linux), or use the JS bridge (`../js/bridge.html`, Kokoro `af_heart`, speed `0.96`). Label output as an AI voice, not a real human.
