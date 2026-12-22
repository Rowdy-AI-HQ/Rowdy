# Rowdy Voice — JavaScript client

AI voice — not a real human. This starter asks the Rowdy APIv2 brain for a reply and splits it into sentences ready for text-to-speech, with natural pauses between sentences.

## Run

Requirements: Node.js 18 or newer (built-in `fetch`). No packages to install; `package.json` only marks this folder as an ES module and adds a start script.

```bash
cd rowdy-voice/js
npm start -- "Hello Rowdy, say hi in one short sentence."
# or directly:
node rowdy-voice-client.js "Hello Rowdy"
```

Expected output: the reply printed one sentence per line, pausing 320 ms after periods and 420 ms after `?`/`!` (see `sentencePauseMs`).

## How it works

- `askRowdy(message)` sends `POST https://apiv2.areturns13.workers.dev/chat` with JSON `{"message": "..."}` and returns `reply` (falling back to `response`/`message`/`text`). No API key is needed or stored.
- `splitSentences(text)` and `sentencePauseMs(sentence)` prepare the reply for speech.
- Import it in your own code: `import { askRowdy, splitSentences, VOICE } from "./rowdy-voice-client.js";`

## Add text-to-speech (TTS)

Default Rowdy voice settings are in `VOICE`: free Kokoro, voice `af_heart`, rate `0.96`, pitch `1.0`. In the browser, speak each sentence with Kokoro-JS, then wait `sentencePauseMs(sentence)`:

```js
import { KokoroTTS } from "kokoro-js"; // npm install kokoro-js
const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "q8", device: "wasm" });
for (const s of splitSentences(reply)) {
  const audio = await tts.generate(s, { voice: "af_heart", speed: 0.96 });
  await audio.play();
  await new Promise(r => setTimeout(r, sentencePauseMs(s)));
}
```

First Kokoro use downloads the model. Fallback: browser `speechSynthesis` — pick a Natural/Neural/Premium voice first, set `utterance.rate = 0.96` and `utterance.pitch = 1.0`, speak sentence by sentence. Always label the result as an AI voice, not a real human.
