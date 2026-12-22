// Rowdy Voice client example (TypeScript).
// AI voice — not a real human. Browser default: free Kokoro "af_heart",
// natural rate 0.96, pitch 1.0, brief pauses between sentences.
// Run with a TS runner, e.g. npx tsx rowdy-voice-client.ts "Hello Rowdy"
export const API_BASE = 'https://apiv2.areturns13.workers.dev';
export interface VoiceSettings { engine: string; voice: string; rate: number; pitch: number }
export const VOICE: VoiceSettings = { engine: 'kokoro', voice: 'af_heart', rate: 0.96, pitch: 1.0 };
interface RowdyReply { reply?: string; response?: string; message?: string; text?: string }

export function splitSentences(text: string): string[] {
  return text.replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+/).filter(Boolean);
}
export function sentencePauseMs(sentence: string): number {
  const c = sentence.trim().slice(-1);
  return c === '?' || c === '!' ? 420 : c === '.' ? 320 : 160;
}
export async function askRowdy(message: string, apiBase: string = API_BASE): Promise<string> {
  const res = await fetch(apiBase + '/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'User-Agent': 'RowdyVoice/1.0 (+https://github.com/Rowdy-AI-HQ/Rowdy/tree/main/rowdy-voice/ts)' },
    body: JSON.stringify({ message }),
  });
  if (!res.ok) throw new Error('Rowdy API ' + res.status);
  const data = (await res.json()) as RowdyReply;
  return data.reply || data.response || data.message || data.text || '';
}
const isMain = typeof process !== 'undefined' && process.argv[1]?.endsWith('rowdy-voice-client.ts');
if (isMain) {
  const reply = await askRowdy(process.argv.slice(2).join(' ') || 'Hello Rowdy');
  for (const s of splitSentences(reply)) console.log(s); // speak s, then pause
}
