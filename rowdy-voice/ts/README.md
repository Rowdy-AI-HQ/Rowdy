# Rowdy Voice — TypeScript client

AI voice — not a real human. Typed starter that asks the Rowdy APIv2 brain for a reply and splits it into sentences ready for text-to-speech, with natural pauses.

## Run

Requirements: Node.js 18+. `package.json` + `tsconfig.json` in this folder set up `tsx` (dev dependency) and type checking.

```bash
cd rowdy-voice/ts
npm install
npm start -- "Hello Rowdy, say hi in one short sentence."
npm run typecheck
```

Expected output: the reply one sentence per line, pausing 320 ms after periods and 420 ms after `?`/`!`.

## How it works

- `askRowdy(message: string): Promise<string>` sends `POST https://apiv2.areturns13.workers.dev/chat` with JSON `{"message": "..."}`; no API key needed or stored.
- `splitSentences`, `sentencePauseMs`, and the typed `VOICE` settings (`kokoro`, `af_heart`, rate `0.96`, pitch `1.0`) prepare speech.
- Import: `import { askRowdy, splitSentences, VOICE } from "./rowdy-voice-client.js";` in ESM TypeScript, or adjust the path for your bundler.

## Add text-to-speech (TTS)

Browser: `npm install kokoro-js`, load `onnx-community/Kokoro-82M-v1.0-ONNX` (`dtype: "q8"`, `device: "wasm"`), then for each sentence call `tts.generate(sentence, { voice: "af_heart", speed: 0.96 })`, play the audio, and wait `sentencePauseMs(sentence)`. First use downloads the model. Fallback: `speechSynthesis` with a Natural/Neural/Premium voice first, `rate = 0.96`, `pitch = 1.0`, one sentence at a time. Label output as an AI voice, not a real human.
