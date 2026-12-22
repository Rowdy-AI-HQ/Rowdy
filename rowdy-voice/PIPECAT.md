# Rowdy Voice + Pipecat

[Pipecat](https://github.com/pipecat-ai/pipecat) (BSD-2-Clause) is the chosen external realtime voice framework, with the official web client [pipecat-client-web](https://github.com/pipecat-ai/pipecat-client-web) (`@pipecat-ai/client-js` + `@pipecat-ai/small-webrtc-transport`).

## Honest status: setup needed

Pipecat is a **Python server framework**. It cannot run on static GitHub Pages alone, and Rowdy Voice does not pretend otherwise:

- No Pipecat endpoint is configured yet (`PIPECAT_ENDPOINT_PLACEHOLDER = ''` in `pipecat-client.js`, `window.ROWDY_PIPECAT_ENDPOINT = ''` on the website).
- The voice screen settings show “Pipecat realtime: setup needed…” and the working browser voice (speech recognition + Rowdy APIv2 + speech synthesis, Kokoro fallback) stays active.
- Connecting without an endpoint throws `pipecat-setup-needed`; no fake realtime session is shown.

## Server steps (owner)

1. Create a Python 3.11+ service (any host that can run a long-lived process with HTTPS + UDP/WebRTC, e.g. a small VPS, Fly.io, Render, Railway — not GitHub Pages):
   ```bash
   pip install "pipecat-ai[smallwebrtc,deepgram,cartesia,openai]"  # pick your STT/TTS/LLM extras
   ```
2. Set provider keys **on the server only** (never in the website): e.g. `DEEPGRAM_API_KEY` (STT), `CARTESIA_API_KEY` or `ELEVENLABS_API_KEY` (TTS), and your LLM key — or self-host Whisper/Kokoro and skip those keys. Rowdy's brain can stay APIv2 via a custom LLM service that POSTs `{message}` to `https://apiv2.areturns13.workers.dev/chat`.
3. Build the bot pipeline with Pipecat's runner / SmallWebRTC transport: transport input → STT → context/LLM (Rowdy) → TTS → transport output, with VAD + interruption handling. Follow the current Pipecat quickstart/examples for the exact runner API of the version you pin.
4. Expose the bot-start endpoint over HTTPS with CORS allowing `https://rowdy-ai-hq.github.io`, e.g. `https://your-pipecat-server.example.com/start`. WebRTC needs reachable UDP/ICE (TURN may be needed for some networks/iPhone carriers).
5. Configure the website endpoint (no keys in the page): set `window.ROWDY_PIPECAT_ENDPOINT = 'https://your-pipecat-server.example.com/start'` in `palmAi/index.html`, or for a quick test in one browser: `localStorage.setItem('rowdy-pipecat-endpoint', 'https://…/start')`.
6. Open Rowdy Voice → ⚙ Settings → **Connect Pipecat**. The client lazy-loads `@pipecat-ai/client-js` + `@pipecat-ai/small-webrtc-transport` from jsDelivr and calls `client.startBotAndConnect({ endpoint })` with mic on, camera off.

## Fallback rule

Pipecat is the realtime upgrade path, not a replacement that can break voice: if the endpoint is missing/unreachable, Rowdy Voice keeps the browser pipeline (native recognition/synthesis with iPhone unlock fixes, Kokoro-JS fallback) and the status line says which path is active.
