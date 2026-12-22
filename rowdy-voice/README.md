# Rowdy Voice AI

Real voice for Rowdy in the browser — no keys in source.

- **Speech in:** Web Speech API `SpeechRecognition` / `webkitSpeechRecognition`, with live interim transcript.
- **Brain:** Rowdy **APIv2** — `POST https://apiv2.areturns13.workers.dev/chat` with `{ "message": "..." }`; the reply text (`reply`/`response`/…) is shown and spoken. An empty/error reply is reported, never faked.
- **Speech out:** Web Speech API `speechSynthesis`.
- **Voice screen:** black screen, big blue/white orb in the center (animated while listening / thinking / speaking, `prefers-reduced-motion` respected), ☰ menu and ⚙ settings at the top, ✕ close, an **Ask Rowdy** pill at the bottom, and a mute-mic button. Tap the orb to talk, tap again (or menu → Stop) to stop; mute stops listening and speaking.

Live in palmAi: https://rowdy-ai-hq.github.io/Card-a-Rowt/ — tap the 🎙 voice button in the composer. The same module is vendored there as `palmAi/assets/rowdy-voice.js` (Card-a-Rowt repo); keep the two copies in sync.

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
