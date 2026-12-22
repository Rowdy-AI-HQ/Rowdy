# Rowdy Voice — C# client

AI voice — not a real human. .NET starter (no NuGet packages) that asks the Rowdy APIv2 brain for a reply and prints it sentence by sentence with natural pauses. Shared settings live in `../protocol.json` and match `../rowdy-voice.js`.

## Run

Requirements: .NET SDK 8+. `RowdyVoiceClient.csproj` in this folder builds `Program.cs` as a console app.

```bash
cd rowdy-voice/csharp
dotnet run -- "Hello Rowdy, say hi in one short sentence."
```

Expected output: the reply one sentence per line, pausing 320 ms after periods and 420 ms after `?`/`!`.

## How it works

- `RowdyVoice.AskRowdy(message)` sends `POST https://apiv2.areturns13.workers.dev/chat` with JSON `{"message": "..."}` via `HttpClient`; no API key needed or stored.
- `SplitSentences`, `SentencePauseMs`, and `Engine`/`Name`/`Rate`/`Pitch` (`kokoro`, `af_heart`, `0.96`, `1.0`) — same values as `../protocol.json`.

## Add text-to-speech (TTS)

Speak each sentence, then `await Task.Delay(RowdyVoice.SentencePauseMs(sentence))`. Windows: `System.Speech.Synthesis.SpeechSynthesizer` (add the `System.Speech` package), pick a Natural/Neural/Premium voice first, `Rate = -1` (about 96% speed), speak one sentence at a time. Cross-platform: use the JS bridge (`../js/bridge.html`, Kokoro `af_heart`, speed `0.96`) in a WebView. Label output as an AI voice, not a real human.
