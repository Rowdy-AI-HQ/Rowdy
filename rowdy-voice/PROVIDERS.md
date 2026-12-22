# Rowdy Voice providers (10 external repos)

Browser voice (Web Speech recognition + speechSynthesis, Rowdy APIv2) is the
working default on the static palmAi site. The 10 repos below are registered
in `providers.js` with config slots and shown in voice settings. Honest
status: only Kokoro is wired in-browser (TTS fallback) and Pipecat has client
code awaiting a server endpoint. The others need the server/model listed —
they do not run on static GitHub Pages alone.

| # | Provider | Repo | License | Runs on | Status | Needs |
|---|----------|------|---------|---------|--------|-------|
| 1 | Pipecat | pipecat-ai/pipecat | BSD-2-Clause | Python server + WebRTC | setup-needed | Pipecat server (HTTPS /start, WebRTC/UDP), STT/TTS/LLM keys on server. See PIPECAT.md |
| 2 | LiveKit Agents | livekit/agents | Apache-2.0 | Python + LiveKit | setup-needed | LiveKit server/Cloud, agent worker, provider keys on server |
| 3 | LiveKit Client JS | livekit/client-sdk-js | Apache-2.0 | browser + server | setup-needed | LiveKit URL + server token endpoint (secret never in page) |
| 4 | Whisper Web | xenova/whisper-web (+ huggingface/transformers.js) | transformers.js Apache-2.0; whisper-web no license file | browser WASM/WebGPU or server | not-wired | Model download, heavy on iPhone; or Whisper server. No key self-hosted |
| 5 | Kokoro | hexgrad/kokoro (kokoro-js) | Apache-2.0 | browser WASM | active fallback | No server/key; first use downloads 82M ONNX model |
| 6 | Coqui TTS | coqui-ai/TTS | MPL-2.0, model licenses vary | Python server/GPU | setup-needed | Coqui HTTPS TTS server; check model license |
| 7 | Piper TTS Web | Mintplex-Labs/piper-tts-web | no license file in web repo | browser WASM or server | not-wired | Voice model download or Piper server; no key |
| 8 | Silero | snakers4/silero-models | see repo/model (VAD MIT; TTS own terms) | server / ONNX | not-wired | Runtime + model files; best as VAD in Pipecat/LiveKit pipeline |
| 9 | DeepSpeech | mozilla/DeepSpeech | MPL-2.0 | server/native | not-wired | Model+scorer downloads; archived — prefer Whisper/Vosk |
| 10 | Vosk | alphacep/vosk-api | Apache-2.0 | server or WASM | not-wired | Language model (~50 MB small) or Vosk server; no key |

## Config (website)

Set in `palmAi/index.html` before the voice module. Empty = setup needed.
Never put API keys/secrets in the page — keys live on your server.

```js
window.ROWDY_VOICE_PROVIDERS = {
  pipecat: { endpoint: '' },        // https://your-pipecat/start
  livekit: { url: '', tokenEndpoint: '' },
  whisper: { model: '' }, kokoro: { voice: 'af_heart' },
  coqui: { endpoint: '' }, piper: { voice: '' },
  silero: { endpoint: '' }, deepspeech: { endpoint: '' },
  vosk: { modelUrl: '' },
};
```

## Recommended order to enable

1. Keep browser voice default + Kokoro fallback (works today, free).
2. Pipecat server for true realtime (Silero VAD + Whisper/Vosk STT +
   Kokoro/Coqui/Piper TTS can plug into that pipeline server-side).
3. LiveKit if you want rooms/multi-user WebRTC instead of Pipecat.
