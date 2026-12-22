# Rowdy Voice — Swift client

AI voice — not a real human. Foundation-only starter that asks the Rowdy APIv2 brain for a reply and prints it sentence by sentence with natural pauses. Shared settings live in `../protocol.json` and match `../rowdy-voice.js`.

## Run

Requirements: Swift 5.5+ (macOS or Linux). No package/build file needed for this single file; in an Xcode/SwiftPM app, add `RowdyVoiceClient.swift` to your target and remove the `@main` entry point.

```bash
cd rowdy-voice/swift
swift RowdyVoiceClient.swift "Hello Rowdy, say hi in one short sentence."
```

Expected output: the reply one sentence per line, pausing 320 ms after periods and 420 ms after `?`/`!`.

## How it works

- `askRowdy(_:)` sends `POST https://apiv2.areturns13.workers.dev/chat` with JSON `{"message": "..."}` via `URLSession`; no API key needed or stored.
- `splitSentences`, `sentencePauseMs`, and `RowdyVoice` constants (`kokoro`, `af_heart`, rate `0.96`, pitch `1.0`) — same values as `../protocol.json`.

## Add text-to-speech (TTS)

Apple platforms: use `AVSpeechSynthesizer`, pick a Premium/Enhanced voice first (`AVSpeechSynthesisVoice`), set `utterance.rate = AVSpeechUtteranceDefaultSpeechRate * 0.96`, `utterance.pitchMultiplier = 1.0`, speak one sentence at a time and wait `sentencePauseMs`. Or use the JS bridge (`../js/bridge.html`, Kokoro `af_heart`, speed `0.96`) in a `WKWebView`. Label output as an AI voice, not a real human.
