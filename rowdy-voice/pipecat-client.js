// Rowdy Voice x Pipecat (https://github.com/pipecat-ai/pipecat, BSD-2-Clause;
// web client https://github.com/pipecat-ai/pipecat-client-web).
//
// Honest architecture: Pipecat is a Python server framework. It CANNOT run
// on static GitHub Pages alone. Realtime Pipecat voice needs:
//   1. A running Pipecat Python server (bot pipeline: transport -> STT ->
//      LLM/Rowdy API -> TTS) reachable over HTTPS/WebRTC,
//   2. STT/TTS/LLM provider keys on that server (or self-hosted models),
//   3. A WebRTC transport (SmallWebRTC self-hosted, or Daily with a key).
// Until an endpoint is configured, status is setup-needed and Rowdy Voice
// keeps using its working browser voice (recognition + APIv2 + synthesis,
// Kokoro fallback). No fake Pipecat connection is ever shown.
// Server steps: see PIPECAT.md in this folder.

export const PIPECAT_ENDPOINT_PLACEHOLDER = ''; // e.g. 'https://your-pipecat-server.example.com/start'

export function resolvePipecatEndpoint(opts) {
  opts = opts || {};
  if (opts.endpoint) return String(opts.endpoint).trim();
  if (typeof window !== 'undefined' && window.ROWDY_PIPECAT_ENDPOINT) {
    return String(window.ROWDY_PIPECAT_ENDPOINT).trim();
  }
  try {
    if (typeof localStorage !== 'undefined') {
      return (localStorage.getItem('rowdy-pipecat-endpoint') || '').trim();
    }
  } catch (e) {}
  return PIPECAT_ENDPOINT_PLACEHOLDER;
}

export function pipecatStatus(endpoint) {
  const ep = String(endpoint || '').trim();
  if (!ep) {
    return { configured: false, setupNeeded: true, endpoint: '',
      message: 'Pipecat realtime: setup needed — no Pipecat server endpoint is configured. Pipecat needs a Python server with WebRTC transport and STT/TTS keys; it cannot run on static GitHub Pages alone. Browser voice is active as the fallback.' };
  }
  let ok = false;
  try { const u = new URL(ep); ok = u.protocol === 'https:' || u.hostname === 'localhost'; } catch (e) {}
  return { configured: ok, setupNeeded: !ok, endpoint: ep,
    message: ok ? 'Pipecat realtime endpoint configured: ' + ep
                : 'Pipecat endpoint must be an https:// URL (or localhost for development).' };
}

// Connect with the official Pipecat web client, lazy-loaded from jsDelivr so
// the static site pays nothing until Pipecat is actually configured/used.
export async function connectPipecat(opts) {
  opts = opts || {};
  const endpoint = resolvePipecatEndpoint(opts);
  const status = pipecatStatus(endpoint);
  if (!status.configured) {
    const err = new Error(status.message);
    err.code = 'pipecat-setup-needed';
    throw err;
  }
  const importImpl = opts.importImpl || ((url) => import(url));
  const [clientMod, transportMod] = await Promise.all([
    importImpl('https://cdn.jsdelivr.net/npm/@pipecat-ai/client-js/+esm'),
    importImpl('https://cdn.jsdelivr.net/npm/@pipecat-ai/small-webrtc-transport/+esm'),
  ]);
  const client = new clientMod.PipecatClient({
    transport: new transportMod.SmallWebRTCTransport(),
    enableMic: true,
    enableCam: false,
    callbacks: opts.callbacks || {},
  });
  await client.startBotAndConnect({ endpoint });
  return client;
}
