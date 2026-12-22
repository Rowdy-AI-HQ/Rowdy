# Rowdy Voice — Python client

AI voice — not a real human. Standard-library starter that asks the Rowdy APIv2 brain for a reply and speaks it sentence by sentence (prints by default) with natural pauses.

## Run

Requirements: Python 3.9+. No packages to install; `pyproject.toml` only records project metadata.

```bash
cd rowdy-voice/python
python3 rowdy_voice_client.py "Hello Rowdy, say hi in one short sentence."
```

Expected output: the reply one sentence per line, pausing 320 ms after periods and 420 ms after `?`/`!`.

## How it works

- `ask_rowdy(message)` sends `POST https://apiv2.areturns13.workers.dev/chat` with JSON `{"message": "..."}` using `urllib`; no API key needed or stored.
- `split_sentences`, `sentence_pause_ms`, `speak_reply(text, speak=print)`, and `VOICE` (`kokoro`, `af_heart`, rate `0.96`, pitch `1.0`).
- Import: `from rowdy_voice_client import ask_rowdy, speak_reply, VOICE`

## Add text-to-speech (TTS)

Pass your own speak function to `speak_reply`: it calls it once per sentence and sleeps the natural pause between sentences. Options:
- Kokoro (matches the website default): `pip install kokoro soundfile`, load `KPipeline(lang_code="a")`, generate each sentence with `voice="af_heart"` and `speed=0.96`, then play/write the audio. First use downloads model weights.
- Offline system voice: `pip install pyttsx3`, create the engine, pick a Natural/Neural/Premium voice if listed, set rate to about 96% of default, and `say(sentence)` + `runAndWait()` per sentence.
- macOS quick check: `speak_reply(reply, speak=lambda s: __import__("subprocess").run(["say", "-r", "175", s]))`
Label output as an AI voice, not a real human.
