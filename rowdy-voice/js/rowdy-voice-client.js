// Rowdy Voice client example (JavaScript, Node 18+ / browser fetch).
// AI voice — not a real human. In the browser, Rowdy speaks with the free
// Kokoro "af_heart" voice by default at a natural rate (0.96) and pitch (1.0),
// pausing briefly between sentences. This starter asks the Rowdy API for a
// reply and splits it into sentences ready for any text-to-speech engine.
// Run: node rowdy-voice-client.js "Hello Rowdy" — shared config: ../protocol.json (same APIv2/Kokoro settings as ../rowdy-voice.js).
export const API_BASE = 'https://apiv2.areturns13.workers.dev';
export const VOICE = { engine: 'kokoro', voice: 'af_heart', rate: 0.96, pitch: 1.0 };

export function splitSentences(text) {
  return String(text || '').replace(/\s+/g, ' ').trim()
    .split(/(?<=[.!?])\s+/).filter(Boolean);
}
export function sentencePauseMs(sentence) {
  const c = String(sentence || '').trim().slice(-1);
  return c === '?' || c === '!' ? 420 : c === '.' ? 320 : 160;
}
export async function askRowdy(message, apiBase = API_BASE) {
  const res = await fetch(apiBase + '/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'User-Agent': 'RowdyVoice/1.0 (+https://github.com/Rowdy-AI-HQ/Rowdy/tree/main/rowdy-voice/js)' },
    body: JSON.stringify({ message }),
  });
  if (!res.ok) throw new Error('Rowdy API ' + res.status);
  const data = await res.json();
  return data.reply || data.response || data.message || data.text || '';
}
if (typeof process !== 'undefined' && process.argv && process.argv[1] &&
    import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const reply = await askRowdy(process.argv.slice(2).join(' ') || 'Hello Rowdy');
  for (const s of splitSentences(reply)) {
    console.log(s); // speak s here; then wait sentencePauseMs(s)
  }
}
