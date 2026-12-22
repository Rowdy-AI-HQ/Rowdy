# Rowdy Voice — AI voice, not a real human

Human-like AI voice for Rowdy in the browser — not a real human, and no keys in source. Default: free Kokoro Heart (`af_heart`) at natural rate 0.96 and pitch 1.0, with brief pauses between sentences; the voice picker puts Kokoro and human-like browser voices first, and browser speech is the fallback.

- **Speech in:** Web Speech API `SpeechRecognition` / `webkitSpeechRecognition`, with live interim transcript.
- **Brain:** Rowdy **APIv2** — `POST https://apiv2.areturns13.workers.dev/chat` with `{ "message": "..." }`; the reply text (`reply`/`response`/…) is shown and spoken. An empty/error reply is reported, never faked.
- **Speech out:** free Kokoro AI voice (`af_heart` by default); Web Speech API `speechSynthesis` fallback.
- **Voice screen:** black screen, big blue/white orb in the center (animated while listening / thinking / speaking, `prefers-reduced-motion` respected), ☰ menu and ⚙ settings at the top, ✕ close, an **Ask Rowdy** pill at the bottom, and a mute-mic button. Tap the orb to talk, tap again (or menu → Stop) to stop; mute stops listening and speaking.

Live in palmAi: https://rowdy-ai-hq.github.io/Card-a-Rowt/ — tap the 🎙 voice button in the composer. The same module is vendored there as `palmAi/assets/rowdy-voice.js` (Card-a-Rowt repo); keep the two copies in sync.

## Language starter clients (10)

Each folder has a README with run + TTS steps, a build/package file where needed, and one real, runnable starter voice-client example. All 10 work with the shared JS file: they call the same APIv2 endpoint and Kokoro settings from `protocol.json` / `ROWDY_VOICE_PROTOCOL` in `rowdy-voice.js` (af_heart, rate 0.96, pitch 1.0, sentence pauses), and the JS bridge example (`js/rowdy-voice-bridge.js` + `js/bridge.html`) speaks any client reply in the browser. Clients: `js/rowdy-voice-client.js`, `ts/rowdy-voice-client.ts`, `python/rowdy_voice_client.py`, `rust/main.rs`, `go/main.go`, `java/RowdyVoiceClient.java`, `kotlin/RowdyVoiceClient.kt`, `swift/RowdyVoiceClient.swift`, `csharp/Program.cs`, and `php/rowdy-voice-client.php`.

## Use it


```html
<button id="micBtn">🎙</button>
<script type="module" src="rowdy-voice.js"></script>
```

Loading the module mounts the voice screen and binds `#micBtn` (or any `[data-rowdy-voice]` element). Or use the API directly:

```js
import { createRowdyVoice } from './rowdy-voice.js';
const voice = createRowdyVoice();
const { transcript, reply, spoke } = await voice.talk({ onTranscript: t => console.log(t) });
voice.stop(); // abort recognition, the APIv2 request, and speech
```

## Honest browser support

- Speech **recognition** is not in every browser: Chrome/Edge and Safari expose it; Firefox generally does not. The screen says so and offers the typed **Ask Rowdy** pill instead.
- Recognition needs a **secure context** (`https://` or `localhost`) and **microphone permission**; denied/no-speech/no-mic/network errors are shown in plain language.
- In Chrome, recognition audio is processed by the browser vendor's speech service — it is not on-device and not sent to Rowdy; only the transcript text goes to APIv2.
- Speech **synthesis** support is separate and wider; if it is missing, replies are text-only and the screen says so.

## Tests

`rowdy-voice.test.js` (node:test, fake recognition/synthesis/fetch) covers transcript → APIv2 POST → spoken reply, honest support, and empty-reply rejection. Run from the repo root: `npm test`.


## iPhone sound

Speech is unlocked inside the tap gesture (orb / Ask Rowdy send / voice button / unmute): a short silent utterance plus `speechSynthesis.resume()` and a silent audio element for the fallback. Replies pick an English voice (exact `en-US` first), volume 1, are chunked to ≤180 characters, never `cancel()` immediately before speaking (iOS drops those utterances; if busy we cancel then wait 300ms), and resume if paused. Settings (⚙) has a **🔊 Speak test** button; status shows speaking or the speech error. On iPhone also turn off Silent Mode and turn the volume up.

## External options compared (2026-12-22)

| Option | What it is | License | Server/key? | iPhone/browser fit | Verdict vs ours |
|---|---|---|---|---|---|
| Ours (Web Speech API) | Native recognition + synthesis | Browser built-in | No server, no key | Safari recognition + synthesis, with the unlock fixes above | Best primary: zero download, native voice |
| [Kokoro / kokoro-js](https://github.com/hexgrad/kokoro) | In-browser neural TTS (82M model, WASM/WebGPU) | Apache-2.0 | No server, no key; model downloads from Hugging Face on first use | Works in browser; WASM on iPhone is slow/heavy, first load is a model download | **Chosen fallback**: lazy-loaded only if native synthesis fails |
| [Whisper Web](https://github.com/xenova/whisper-web) + [transformers.js](https://github.com/huggingface/transformers.js) | In-browser Whisper speech recognition | transformers.js Apache-2.0; whisper-web repo has no license file | No server, no key; model download | Heavy on iPhone (WASM/WebGPU limits), slower than native | Possible future recognition fallback, not added: size/speed/license-file risk |
| [Pipecat](https://github.com/pipecat-ai/pipecat) | Python realtime voice-agent framework | BSD-2-Clause | Needs a server plus STT/TTS/LLM provider keys (or self-hosted models) | Browser client via WebRTC, brain on server | Best if Rowdy later needs true realtime duplex; overkill/no-key fails today |
| [LiveKit Agents](https://github.com/livekit/agents) | Realtime voice agents over WebRTC rooms | Apache-2.0 | Needs LiveKit server/cloud + provider keys | Excellent iPhone WebRTC | Same as Pipecat: future realtime option, needs server/key |
| [Coqui TTS](https://github.com/coqui-ai/TTS) | Python deep-learning TTS toolkit | MPL-2.0 | Self-hosted server/GPU; model licenses vary | Not a browser library | No: server-side only |
| [EasySpeech](https://github.com/leaonline/easy-speech) | speechSynthesis wrapper | No license detected by GitHub | No server, no key | Same native synthesis underneath | No gain over our own unlock/chunk code; license unclear |
| [piper-tts-web](https://github.com/Mintplex-Labs/piper-tts-web) | Piper TTS models in browser | No license detected by GitHub | No server, no key; voice model download | WASM, robotic voices | Kokoro sounds better and is Apache-2.0 |

Default rule: free Kokoro Heart AI voice first (lazy-loaded, not a real human); only on failure/unsupported does Rowdy Voice fall back to native browser speech, human-like voices first from jsDelivr (`kokoro-js@1.2.1`, q8, WASM, voice `af_heart`) and play it through the gesture-unlocked audio element, with a status line while the model downloads.
