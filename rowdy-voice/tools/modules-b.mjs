// Subfolder module sources: ts, python (10 subfolders each).
export const filesB = {
"ts/config/config.ts": `// Rowdy Voice config (TS). Mirrors ../../protocol.json.
export interface VoiceSettings { engine: string; model: string; dtype: string; device: string; name: string; rate: number; pitch: number }
export interface RowdyConfig { label: string; apiBase: string; chatPath: string; userAgent: string; voice: VoiceSettings; pausesMs: Record<string, number>; timeoutMs: number }
export const CONFIG: RowdyConfig = Object.freeze({
  label: "AI voice — not a real human",
  apiBase: "https://apiv2.areturns13.workers.dev", chatPath: "/chat",
  userAgent: "RowdyVoice/1.0 (+https://github.com/Rowdy-AI-HQ/Rowdy/tree/main/rowdy-voice/ts)",
  voice: Object.freeze({ engine: "kokoro", model: "onnx-community/Kokoro-82M-v1.0-ONNX", dtype: "q8", device: "wasm", name: "af_heart", rate: 0.96, pitch: 1.0 }),
  pausesMs: Object.freeze({ period: 320, question: 420, exclamation: 420, semicolon: 220, colon: 220, comma: 160, default: 120 }),
  timeoutMs: 60000,
});
export const chatUrl = (config: RowdyConfig = CONFIG): string => config.apiBase + config.chatPath;
`,
"ts/voices/voices.ts": `// Voice catalog, ranking, pauses (TS).
import { CONFIG } from "../config/config.js";
export interface NamedVoice { name: string; lang?: string }
export const KOKORO_VOICES: ReadonlyArray<readonly [string, string]> = Object.freeze([
  ["af_heart", "Kokoro Heart — most human-like (AI, free)"],
  ["af_bella", "Kokoro Bella (AI, free)"], ["af_nicole", "Kokoro Nicole (AI, free)"],
  ["af_sarah", "Kokoro Sarah (AI, free)"], ["am_michael", "Kokoro Michael (AI, free)"],
  ["bf_emma", "Kokoro Emma, British (AI, free)"], ["bm_george", "Kokoro George, British (AI, free)"],
]);
export function humanVoiceScore(voice: NamedVoice, wantLang = "en-US"): number {
  const n = (voice.name || "").toLowerCase(); const l = (voice.lang || "").toLowerCase();
  let s = l.startsWith("en") ? 20 : 0;
  if (l === wantLang.toLowerCase()) s += 25;
  const points: Array<[string, number]> = [["natural",60],["neural",55],["premium",50],["enhanced",45],["siri",45],["google us english",40],["aria",35],["jenny",35],["samantha",30],["microsoft",15],["google",15]];
  for (const [k, p] of points) if (n.includes(k)) s += p;
  if (/compact|espeak|robot|fred|zarvox|trinoids|whisper|bells/.test(n)) s -= 60;
  return s;
}
export const sortHumanVoices = <T extends NamedVoice>(voices: T[], wantLang?: string): T[] =>
  [...voices].sort((a, b) => humanVoiceScore(b, wantLang) - humanVoiceScore(a, wantLang));
export function splitSentences(text: string): string[] {
  const clean = String(text || "").replace(/\\s+/g, " ").trim();
  return clean ? clean.split(/(?<=[.!?])\\s+/).filter(Boolean) : [];
}
export function sentencePauseMs(sentence: string): number {
  const c = String(sentence || "").trim().slice(-1); const p = CONFIG.pausesMs;
  return c === "?" ? p.question : c === "!" ? p.exclamation : c === "." ? p.period
    : c === ";" ? p.semicolon : c === ":" ? p.colon : c === "," ? p.comma : p.default;
}
export interface SentenceStep { text: string; pauseMs: number }
export const sentencePlan = (text: string): SentenceStep[] =>
  splitSentences(text).map((t) => ({ text: t, pauseMs: sentencePauseMs(t) }));
`,
"ts/api/api.ts": `// Rowdy APIv2 client (TS) with typed errors.
import { CONFIG, chatUrl } from "../config/config.js";
import type { RowdyConfig } from "../config/config.js";
export class RowdyVoiceError extends Error {
  code: string; status: number;
  constructor(message: string, code = "rowdy-voice", status = 0) {
    super(message); this.name = "RowdyVoiceError"; this.code = code; this.status = status;
  }
  get retryable(): boolean { return this.status === 429 || this.status >= 500 || this.code === "network"; }
}
export function extractReply(data: unknown): string {
  if (!data || typeof data !== "object") return "";
  const record = data as Record<string, unknown>;
  for (const k of ["reply", "response", "message", "output", "text", "answer"]) {
    const v = record[k];
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return "";
}
export interface AskOptions { config?: RowdyConfig; fetchFn?: typeof fetch; signal?: AbortSignal }
export async function askRowdy(message: string, opts: AskOptions = {}): Promise<string> {
  const config = opts.config || CONFIG;
  const fetchFn = opts.fetchFn || fetch;
  let res: Response;
  try {
    res = await fetchFn(chatUrl(config), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", "User-Agent": config.userAgent },
      body: JSON.stringify({ message: String(message || "") }), signal: opts.signal,
    });
  } catch (e) { throw new RowdyVoiceError("Rowdy API unreachable: " + ((e as Error).message || e), "network", 0); }
  if (!res.ok) {
    const code = res.status === 403 ? "forbidden" : res.status === 429 ? "rate-limited" : res.status >= 500 ? "api-down" : "api-error";
    throw new RowdyVoiceError("Rowdy API " + res.status, code, res.status);
  }
  const reply = extractReply(await res.json());
  if (!reply) throw new RowdyVoiceError("Rowdy API returned an empty reply", "empty-reply", res.status);
  return reply;
}
`,
"ts/tts/tts.ts": `// Text-to-speech (TS): sentence speech with natural pauses.
import { CONFIG } from "../config/config.js";
import { sentencePlan, sortHumanVoices } from "../voices/voices.js";
export type SpeakFn = (sentence: string) => Promise<unknown> | unknown;
export const pause = (ms: number, sleep: (n: number) => Promise<void> = (n) => new Promise((r) => setTimeout(r, n))): Promise<void> => sleep(ms);
export async function speakSentences(text: string, speak: SpeakFn, opts: { sleep?: (n: number) => Promise<void> } = {}): Promise<number> {
  const plan = sentencePlan(text);
  for (let i = 0; i < plan.length; i++) {
    await speak(plan[i].text);
    if (i < plan.length - 1) await pause(plan[i].pauseMs, opts.sleep);
  }
  return plan.length;
}
export function browserSpeaker(): SpeakFn {
  const w = globalThis as unknown as { speechSynthesis?: SpeechSynthesis; SpeechSynthesisUtterance?: typeof SpeechSynthesisUtterance };
  if (!w.speechSynthesis || !w.SpeechSynthesisUtterance) throw new Error("speechSynthesis is not supported in this browser");
  const synthesis = w.speechSynthesis; const Ctor = w.SpeechSynthesisUtterance;
  return (sentence: string) => new Promise<boolean>((resolve, reject) => {
    const u = new Ctor(sentence);
    u.rate = CONFIG.voice.rate; u.pitch = CONFIG.voice.pitch; u.lang = "en-US";
    const picked = sortHumanVoices(synthesis.getVoices(), "en-US")[0];
    if (picked) u.voice = picked;
    u.onend = () => resolve(true);
    u.onerror = (e) => reject(new Error(e.error || "speech failed"));
    synthesis.speak(u);
  });
}
export const kokoroSettings = (): { model: string; voice: string; speed: number } => ({
  model: CONFIG.voice.model, voice: CONFIG.voice.name, speed: CONFIG.voice.rate,
});
`,
"ts/stt/stt.ts": `// Speech-to-text (TS): transcript cleanup + browser recognition.
export function normalizeTranscript(text: string): string {
  return String(text || "").replace(/\\s+/g, " ").trim().replace(/^(hey |hi )?rowdy[,!]?\\s+/i, "");
}
interface RecognitionLike {
  lang: string; interimResults: boolean; maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  start(): void;
}
type RecognitionCtor = new () => RecognitionLike;
export function recognitionCtor(env?: Record<string, unknown>): RecognitionCtor | null {
  const w = (env || globalThis) as Record<string, unknown>;
  return (w.SpeechRecognition as RecognitionCtor) || (w.webkitSpeechRecognition as RecognitionCtor) || null;
}
export const sttSupported = (env?: Record<string, unknown>): boolean => !!recognitionCtor(env);
export function listenOnce(opts: { lang?: string; onInterim?: (t: string) => void; ctor?: RecognitionCtor } = {}): Promise<string> {
  const Ctor = opts.ctor || recognitionCtor();
  if (!Ctor) return Promise.reject(new Error("SpeechRecognition is not supported in this browser"));
  return new Promise((resolve, reject) => {
    const rec = new Ctor();
    rec.lang = opts.lang || "en-US"; rec.interimResults = !!opts.onInterim; rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      let interim = ""; let finalText = "";
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) finalText += result[0].transcript; else interim += result[0].transcript;
      }
      if (interim && opts.onInterim) opts.onInterim(normalizeTranscript(interim));
      if (finalText) resolve(normalizeTranscript(finalText));
    };
    rec.onerror = (e) => reject(new Error(e.error || "recognition failed"));
    rec.start();
  });
}
`,
"ts/src/index.ts": `// Rowdy Voice TS library entry.
export { CONFIG, chatUrl } from "../config/config.js";
export type { RowdyConfig, VoiceSettings } from "../config/config.js";
export { askRowdy, extractReply, RowdyVoiceError } from "../api/api.js";
export { speakSentences, browserSpeaker, kokoroSettings, pause } from "../tts/tts.js";
export { listenOnce, normalizeTranscript, sttSupported } from "../stt/stt.js";
export { KOKORO_VOICES, humanVoiceScore, sortHumanVoices, splitSentences, sentencePauseMs, sentencePlan } from "../voices/voices.js";
import { askRowdy } from "../api/api.js";
import { speakSentences } from "../tts/tts.js";
import type { SpeakFn } from "../tts/tts.js";
export function createClient(): { ask: typeof askRowdy; askAndSpeak: (m: string, s: SpeakFn) => Promise<{ reply: string; sentences: number }> } {
  return {
    ask: askRowdy,
    async askAndSpeak(message, speakFn) {
      const reply = await askRowdy(message);
      return { reply, sentences: await speakSentences(reply, speakFn) };
    },
  };
}
`,
"ts/cli/cli.ts": `// Rowdy Voice CLI (TS): npx tsx cli/cli.ts "Hello Rowdy"
import { askRowdy } from "../api/api.js";
import { sentencePlan } from "../voices/voices.js";
import { pause } from "../tts/tts.js";
export async function main(argv: string[] = process.argv.slice(2)): Promise<string> {
  const reply = await askRowdy(argv.join(" ") || "Hello Rowdy");
  const plan = sentencePlan(reply);
  for (let i = 0; i < plan.length; i++) {
    console.log(plan[i].text);
    if (i < plan.length - 1) await pause(plan[i].pauseMs);
  }
  return reply;
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop() || "")) {
  main().catch((e: Error) => { console.error(e.message); process.exitCode = 1; });
}
`,
"ts/examples/example.ts": `// Example (TS): ask Rowdy, print each spoken sentence.
import { createClient } from "../src/index.js";
const client = createClient();
const { reply, sentences } = await client.askAndSpeak(
  process.argv.slice(2).join(" ") || "Say hello in one short sentence.",
  async (sentence) => console.log("[speak] " + sentence));
console.log("Reply (" + sentences + " sentence(s)): " + reply);
`,
"ts/bridge/bridge.ts": `// Bridge (TS): JSON-lines speak messages for the JS bridge.
import { CONFIG } from "../config/config.js";
import { sentencePlan } from "../voices/voices.js";
export interface BridgeSpeakMessage { type: "speak"; text: string; pauseMs: number; voice: string; rate: number; pitch: number; label: string }
export function bridgeMessages(text: string): BridgeSpeakMessage[] {
  return sentencePlan(text).map((step) => ({
    type: "speak", text: step.text, pauseMs: step.pauseMs,
    voice: CONFIG.voice.name, rate: CONFIG.voice.rate, pitch: CONFIG.voice.pitch, label: CONFIG.label,
  }));
}
export const bridgeJsonLines = (text: string): string => bridgeMessages(text).map((m) => JSON.stringify(m)).join("\n");
export function parseBridgeLine(line: string): BridgeSpeakMessage | null {
  try {
    const d = JSON.parse(line) as Partial<BridgeSpeakMessage>;
    return d.type === "speak" && typeof d.text === "string" ? (d as BridgeSpeakMessage) : null;
  } catch { return null; }
}
`,
"ts/tests/voice-test.ts": `import test from "node:test";
import assert from "node:assert/strict";
import { CONFIG, chatUrl } from "../config/config.js";
import { askRowdy, extractReply } from "../api/api.js";
import { splitSentences, sentencePauseMs, sortHumanVoices } from "../voices/voices.js";
import { speakSentences, kokoroSettings } from "../tts/tts.js";
import { normalizeTranscript, sttSupported } from "../stt/stt.js";
import { bridgeMessages, parseBridgeLine } from "../bridge/bridge.js";

test("ts subfolder modules share protocol settings", async () => {
  assert.equal(chatUrl(), "https://apiv2.areturns13.workers.dev/chat");
  assert.equal(CONFIG.voice.name, "af_heart");
  assert.equal(kokoroSettings().speed, 0.96);
  const fetchFn = (async () => ({ ok: true, status: 200, json: async () => ({ reply: "Hi there." }) })) as unknown as typeof fetch;
  assert.equal(await askRowdy("hello", { fetchFn }), "Hi there.");
  assert.equal(extractReply({ answer: " fallback " }), "fallback");
  assert.deepEqual(splitSentences("Hi. Really? Yes!"), ["Hi.", "Really?", "Yes!"]);
  assert.equal(sentencePauseMs("Hi."), 320); assert.equal(sentencePauseMs("Really?"), 420);
  assert.equal(sortHumanVoices([{ name: "eSpeak", lang: "en-US" }, { name: "Aria Natural", lang: "en-US" }])[0].name, "Aria Natural");
  const spoken: string[] = []; const sleeps: number[] = [];
  await speakSentences("Hi. Bye.", async (s) => { spoken.push(s); }, { sleep: async (ms) => { sleeps.push(ms); } });
  assert.deepEqual(spoken, ["Hi.", "Bye."]); assert.deepEqual(sleeps, [320]);
  assert.equal(normalizeTranscript("Hey Rowdy, hello there"), "hello there");
  assert.equal(sttSupported({}), false);
  assert.equal(parseBridgeLine(JSON.stringify(bridgeMessages("Hi.")[0]))?.text, "Hi.");
});
`,
"python/config/config.py": `"""Rowdy Voice config (Python). Mirrors ../../protocol.json."""
LABEL = "AI voice — not a real human"
API_BASE = "https://apiv2.areturns13.workers.dev"
CHAT_PATH = "/chat"
USER_AGENT = "RowdyVoice/1.0 (+https://github.com/Rowdy-AI-HQ/Rowdy/tree/main/rowdy-voice/python)"
KOKORO_MODEL = "onnx-community/Kokoro-82M-v1.0-ONNX"
VOICE_NAME = "af_heart"
RATE = 0.96
PITCH = 1.0
PAUSES_MS = {"period": 320, "question": 420, "exclamation": 420,
             "semicolon": 220, "colon": 220, "comma": 160, "default": 120}
TIMEOUT_SECONDS = 60

def chat_url():
    return API_BASE + CHAT_PATH

def voice_settings():
    return {"engine": "kokoro", "model": KOKORO_MODEL, "voice": VOICE_NAME,
            "rate": RATE, "pitch": PITCH, "label": LABEL}
`,
"python/voices/voices.py": `"""Voice catalog, ranking, sentence pauses (Python)."""
import os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "config"))
from config import PAUSES_MS  # noqa: E402

KOKORO_VOICES = [
    ("af_heart", "Kokoro Heart — most human-like (AI, free)"),
    ("af_bella", "Kokoro Bella (AI, free)"), ("af_nicole", "Kokoro Nicole (AI, free)"),
    ("af_sarah", "Kokoro Sarah (AI, free)"), ("am_michael", "Kokoro Michael (AI, free)"),
    ("bf_emma", "Kokoro Emma, British (AI, free)"), ("bm_george", "Kokoro George, British (AI, free)"),
]

def human_voice_score(name, lang="en-US", want_lang="en-US"):
    n, l = (name or "").lower(), (lang or "").lower()
    score = 20 if l.startswith("en") else 0
    if l == want_lang.lower():
        score += 25
    for key, points in [("natural",60),("neural",55),("premium",50),("enhanced",45),
                        ("siri",45),("google us english",40),("aria",35),("jenny",35),
                        ("samantha",30),("microsoft",15),("google",15)]:
        if key in n:
            score += points
    if re.search(r"compact|espeak|robot|fred|zarvox|trinoids|whisper|bells", n):
        score -= 60
    return score

def sort_human_voices(voices):
    return sorted(voices, key=lambda v: human_voice_score(v[0], v[1] if len(v) > 1 else "en-US"), reverse=True)

def split_sentences(text):
    clean = re.sub(r"\\s+", " ", text or "").strip()
    return [s for s in re.split(r"(?<=[.!?])\\s+", clean) if s] if clean else []

def sentence_pause_ms(sentence):
    c = (sentence or "").strip()[-1:] 
    return {"?": PAUSES_MS["question"], "!": PAUSES_MS["exclamation"], ".": PAUSES_MS["period"],
            ";": PAUSES_MS["semicolon"], ":": PAUSES_MS["colon"], ",": PAUSES_MS["comma"]}.get(c, PAUSES_MS["default"])

def sentence_plan(text):
    return [(s, sentence_pause_ms(s)) for s in split_sentences(text)]
`,
"python/api/api.py": `"""Rowdy APIv2 client (Python) with typed errors. Stdlib only."""
import json, os, sys, urllib.error, urllib.request
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "config"))
from config import USER_AGENT, chat_url, TIMEOUT_SECONDS  # noqa: E402

class RowdyVoiceError(Exception):
    def __init__(self, message, code="rowdy-voice", status=0):
        super().__init__(message)
        self.code, self.status = code, status
    @property
    def retryable(self):
        return self.status == 429 or self.status >= 500 or self.code == "network"

def extract_reply(data):
    if not isinstance(data, dict):
        return ""
    for key in ("reply", "response", "message", "output", "text", "answer"):
        value = data.get(key)
        if isinstance(value, str) and value.strip():
            return value.strip()
    return ""

def ask_rowdy(message, opener=None, timeout=TIMEOUT_SECONDS):
    request = urllib.request.Request(
        chat_url(), data=json.dumps({"message": str(message or "")}).encode("utf-8"),
        headers={"Content-Type": "application/json", "Accept": "application/json",
                 "User-Agent": USER_AGENT}, method="POST")
    open_fn = opener or urllib.request.urlopen
    try:
        with open_fn(request, timeout=timeout) as response:
            data = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        code = "forbidden" if e.code == 403 else "rate-limited" if e.code == 429 else "api-down" if e.code >= 500 else "api-error"
        raise RowdyVoiceError("Rowdy API %s" % e.code, code, e.code) from e
    except OSError as e:
        raise RowdyVoiceError("Rowdy API unreachable: %s" % e, "network", 0) from e
    reply = extract_reply(data)
    if not reply:
        raise RowdyVoiceError("Rowdy API returned an empty reply", "empty-reply", 200)
    return reply
`,
"python/tts/tts.py": `"""Text-to-speech (Python): sentence speech with pauses.

Default speaker prints; pass a Kokoro/pyttsx3/espeak speaker to hear it.
Kokoro: pip install kokoro, voice af_heart, speed 0.96 (AI voice).
"""
import os, sys, time
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "voices"))
from voices import sentence_plan  # noqa: E402

def print_speaker(sentence):
    print("[speak] " + sentence)

def speak_sentences(text, speak=print_speaker, sleep=time.sleep):
    plan = sentence_plan(text)
    for i, (sentence, pause_ms) in enumerate(plan):
        speak(sentence)
        if i < len(plan) - 1:
            sleep(pause_ms / 1000.0)
    return len(plan)

def espeak_speaker(sentence):
    import subprocess
    subprocess.run(["espeak", "-s", "155", "-p", "50", sentence], check=False)
`,
"python/stt/stt.py": `"""Speech-to-text (Python): transcript cleanup + input sources."""
import re, sys

def normalize_transcript(text):
    clean = re.sub(r"\\s+", " ", text or "").strip()
    return re.sub(r"^(hey |hi )?rowdy[,!]?\\s+", "", clean, flags=re.I)

def listen_stdin(stream=None):
    """Read one transcript line (pipe from any recognizer)."""
    line = (stream or sys.stdin).readline()
    return normalize_transcript(line)

def listen_microphone():
    """Optional: pip install SpeechRecognition PyAudio."""
    try:
        import speech_recognition as sr
    except ImportError as e:
        raise RuntimeError("Install SpeechRecognition and PyAudio for microphone STT") from e
    recognizer = sr.Recognizer()
    with sr.Microphone() as source:
        audio = recognizer.listen(source)
    return normalize_transcript(recognizer.recognize_google(audio))
`,
"python/src/client.py": `"""Rowdy Voice Python library entry."""
import os, sys
for _sub in ("config", "api", "tts", "stt", "voices", "bridge"):
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", _sub))
from api import ask_rowdy, extract_reply, RowdyVoiceError  # noqa: E402,F401
from tts import speak_sentences, print_speaker  # noqa: E402,F401
from stt import normalize_transcript, listen_stdin  # noqa: E402,F401
from voices import KOKORO_VOICES, sentence_plan, sort_human_voices  # noqa: E402,F401
from config import voice_settings, chat_url  # noqa: E402,F401

class RowdyVoiceClient:
    def ask(self, message):
        return ask_rowdy(message)
    def ask_and_speak(self, message, speak=print_speaker):
        reply = ask_rowdy(message)
        return reply, speak_sentences(reply, speak)
`,
"python/cli/cli.py": `"""Rowdy Voice CLI (Python): python3 cli/cli.py "Hello Rowdy" """
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "tts"))
from client import RowdyVoiceClient  # noqa: E402
from tts import print_speaker  # noqa: E402

def main(argv=None):
    message = " ".join(argv if argv is not None else sys.argv[1:]) or "Hello Rowdy"
    reply, count = RowdyVoiceClient().ask_and_speak(message, print_speaker)
    print("(%d sentence(s))" % count)
    return reply

if __name__ == "__main__":
    main()
`,
"python/examples/example.py": `"""Example (Python): ask Rowdy and speak sentence by sentence."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))
from client import RowdyVoiceClient  # noqa: E402

client = RowdyVoiceClient()
reply, sentences = client.ask_and_speak(
    " ".join(sys.argv[1:]) or "Say hello in one short sentence.")
print("Reply (%d sentence(s)): %s" % (sentences, reply))
`,
"python/bridge/bridge.py": `"""Bridge (Python): JSON-lines speak messages for the JS bridge."""
import json, os, sys
for _sub in ("config", "voices"):
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", _sub))
from config import LABEL, PITCH, RATE, VOICE_NAME  # noqa: E402
from voices import sentence_plan  # noqa: E402

def bridge_messages(text):
    return [{"type": "speak", "text": s, "pauseMs": ms, "voice": VOICE_NAME,
             "rate": RATE, "pitch": PITCH, "label": LABEL}
            for s, ms in sentence_plan(text)]

def bridge_json_lines(text):
    return "\n".join(json.dumps(m) for m in bridge_messages(text))

def parse_bridge_line(line):
    try:
        data = json.loads(line)
    except (TypeError, ValueError):
        return None
    return data if isinstance(data, dict) and data.get("type") == "speak" else None

if __name__ == "__main__":
    print(bridge_json_lines(" ".join(sys.argv[1:]) or sys.stdin.read()))
`,
"python/tests/test_voice.py": `import io, json, os, sys, unittest
for _sub in ("config", "api", "tts", "stt", "voices", "bridge", "src"):
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", _sub))
from config import chat_url, VOICE_NAME, RATE  # noqa: E402
from api import ask_rowdy, extract_reply  # noqa: E402
from voices import split_sentences, sentence_pause_ms, sort_human_voices  # noqa: E402
from tts import speak_sentences  # noqa: E402
from stt import normalize_transcript, listen_stdin  # noqa: E402
from bridge import bridge_messages, parse_bridge_line  # noqa: E402

class FakeResponse(io.BytesIO):
    def __enter__(self): return self
    def __exit__(self, *a): self.close()

class VoiceModulesTest(unittest.TestCase):
    def test_protocol_settings(self):
        self.assertEqual(chat_url(), "https://apiv2.areturns13.workers.dev/chat")
        self.assertEqual(VOICE_NAME, "af_heart"); self.assertEqual(RATE, 0.96)
    def test_api_mock(self):
        seen = {}
        def opener(request, timeout=0):
            seen["ua"] = request.get_header("User-agent")
            return FakeResponse(json.dumps({"reply": "Hi there."}).encode())
        self.assertEqual(ask_rowdy("hello", opener=opener), "Hi there.")
        self.assertIn("RowdyVoice", seen["ua"])
        self.assertEqual(extract_reply({"text": " fallback "}), "fallback")
    def test_pauses_voices_tts_stt_bridge(self):
        self.assertEqual(split_sentences("Hi. Really? Yes!"), ["Hi.", "Really?", "Yes!"])
        self.assertEqual(sentence_pause_ms("Hi."), 320)
        self.assertEqual(sentence_pause_ms("Really?"), 420)
        self.assertEqual(sort_human_voices([("eSpeak","en-US"),("Aria Natural","en-US")])[0][0], "Aria Natural")
        spoken, sleeps = [], []
        speak_sentences("Hi. Bye.", spoken.append, sleeps.append)
        self.assertEqual(spoken, ["Hi.", "Bye."]); self.assertEqual(sleeps, [0.32])
        self.assertEqual(normalize_transcript("Hey Rowdy, hello there"), "hello there")
        self.assertEqual(listen_stdin(io.StringIO("hi rowdy test\\n")), "test")
        self.assertEqual(parse_bridge_line(json.dumps(bridge_messages("Hi.")[0]))["text"], "Hi.")

if __name__ == "__main__":
    unittest.main()
`,
};
