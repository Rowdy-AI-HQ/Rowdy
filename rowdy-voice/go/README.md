# Rowdy Voice — Go client

AI voice — not a real human. Standard-library starter that asks the Rowdy APIv2 brain for a reply and prints it sentence by sentence with natural pauses, ready for text-to-speech.

## Run

Requirements: Go 1.21+. No dependencies; `go.mod` in this folder names the module.

```bash
cd rowdy-voice/go
go run . "Hello Rowdy, say hi in one short sentence."
```

Expected output: the reply one sentence per line, pausing 320 ms after periods and 420 ms after `?`/`!`.

## How it works

- `AskRowdy(message)` sends `POST https://apiv2.areturns13.workers.dev/chat` with JSON `{"message": "..."}`; no API key needed or stored.
- `SplitSentences`, `SentencePauseMs`, and `Voice` (`kokoro`, `af_heart`, rate `0.96`, pitch `1.0`).

## Add text-to-speech (TTS)

Speak each sentence, then `time.Sleep(time.Duration(SentencePauseMs(s)) * time.Millisecond)`. Options: shell out to a system voice (`say -r 175` on macOS, `espeak-ng -s 165` on Linux, PowerShell `System.Speech` on Windows — pick a Natural/Neural/Premium voice first); or serve Kokoro-JS (`af_heart`, speed `0.96`) in a browser/WebView for the website-matching voice. Label output as an AI voice, not a real human.
