// Subfolder module sources: js, ts, python (10 subfolders each).
// src, api, tts, stt, voices, config, cli, tests, examples, bridge.
// Written by generate-modules.mjs. AI voice — not a real human.
export const filesA = {
"js/config/config.js": `// Rowdy Voice config (JS). Mirrors ../../protocol.json.
export const CONFIG = Object.freeze({
  label: "AI voice — not a real human",
  apiBase: "https://apiv2.areturns13.workers.dev", chatPath: "/chat",
  userAgent: "RowdyVoice/1.0 (+https://github.com/Rowdy-AI-HQ/Rowdy/tree/main/rowdy-voice/js)",
  voice: Object.freeze({ engine: "kokoro", model: "onnx-community/Kokoro-82M-v1.0-ONNX", dtype: "q8", device: "wasm", name: "af_heart", rate: 0.96, pitch: 1.0 }),
  pausesMs: Object.freeze({ period: 320, question: 420, exclamation: 420, semicolon: 220, colon: 220, comma: 160, default: 120 }),
  timeoutMs: 60000,
});
export const chatUrl = (config = CONFIG) => config.apiBase + config.chatPath;
export function withOverrides(overrides = {}) {
  return Object.freeze({ ...CONFIG, ...overrides, voice: Object.freeze({ ...CONFIG.voice, ...(overrides.voice || {}) }) });
}
`,
"js/voices/voices.js": `// Voice catalog, human-like ranking, sentence pauses (JS).
import { CONFIG } from "../config/config.js";
export const KOKORO_VOICES = Object.freeze([
  ["af_heart", "Kokoro Heart — most human-like (AI, free)"],
  ["af_bella", "Kokoro Bella (AI, free)"], ["af_nicole", "Kokoro Nicole (AI, free)"],
  ["af_sarah", "Kokoro Sarah (AI, free)"], ["am_michael", "Kokoro Michael (AI, free)"],
  ["bf_emma", "Kokoro Emma, British (AI, free)"], ["bm_george", "Kokoro George, British (AI, free)"],
]);
export function humanVoiceScore(voice, wantLang = "en-US") {
  const n = String((voice && voice.name) || "").toLowerCase();
  const l = String((voice && voice.lang) || "").toLowerCase();
  let s = l.startsWith("en") ? 20 : 0;
  if (l === wantLang.toLowerCase()) s += 25;
  for (const [k, p] of [["natural",60],["neural",55],["premium",50],["enhanced",45],["siri",45],["google us english",40],["aria",35],["jenny",35],["samantha",30],["microsoft",15],["google",15]])
    if (n.includes(k)) s += p;
  if (/compact|espeak|robot|fred|zarvox|trinoids|whisper|bells/.test(n)) s -= 60;
  return s;
}
export const sortHumanVoices = (voices, wantLang) =>
  [...(voices || [])].sort((a, b) => humanVoiceScore(b, wantLang) - humanVoiceScore(a, wantLang));
export function splitSentences(text) {
  const clean = String(text || "").replace(/\\s+/g, " ").trim();
  return clean ? clean.split(/(?<=[.!?])\\s+/).filter(Boolean) : [];
}
export function sentencePauseMs(sentence, pauses = CONFIG.pausesMs) {
  const c = String(sentence || "").trim().slice(-1);
  return c === "?" ? pauses.question : c === "!" ? pauses.exclamation
    : c === "." ? pauses.period : c === ";" ? pauses.semicolon
    : c === ":" ? pauses.colon : c === "," ? pauses.comma : pauses.default;
}
export const sentencePlan = (text) => splitSentences(text).map((text) => ({ text, pauseMs: sentencePauseMs(text) }));
`,
"js/api/api.js": `// Rowdy APIv2 client (JS) with typed errors.
import { CONFIG, chatUrl } from "../config/config.js";
export class RowdyVoiceError extends Error {
  constructor(message, code = "rowdy-voice", status = 0) {
    super(message); this.name = "RowdyVoiceError"; this.code = code; this.status = status;
  }
  get retryable() { return this.status === 429 || this.status >= 500 || this.code === "network"; }
}
export function extractReply(data) {
  if (!data || typeof data !== "object") return "";
  for (const k of ["reply", "response", "message", "output", "text", "answer"])
    if (typeof data[k] === "string" && data[k].trim()) return data[k].trim();
  return "";
}
export async function askRowdy(message, opts = {}) {
  const config = opts.config || CONFIG;
  const fetchFn = opts.fetchFn || fetch;
  let res;
  try {
    res = await fetchFn(chatUrl(config), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", "User-Agent": config.userAgent },
      body: JSON.stringify({ message: String(message || "") }), signal: opts.signal,
    });
  } catch (e) { throw new RowdyVoiceError("Rowdy API unreachable: " + ((e && e.message) || e), "network", 0); }
  if (!res.ok) {
    const code = res.status === 403 ? "forbidden" : res.status === 429 ? "rate-limited" : res.status >= 500 ? "api-down" : "api-error";
    throw new RowdyVoiceError("Rowdy API " + res.status, code, res.status);
  }
  const reply = extractReply(await res.json());
  if (!reply) throw new RowdyVoiceError("Rowdy API returned an empty reply", "empty-reply", res.status);
  return reply;
}
`,
"js/tts/tts.js": `// Text-to-speech (JS): Kokoro af_heart in browser, sentence pauses.
import { CONFIG } from "../config/config.js";
import { sentencePlan, sortHumanVoices } from "../voices/voices.js";
export const pause = (ms, sleep = (n) => new Promise((r) => setTimeout(r, n))) => sleep(ms);
export async function speakSentences(text, speak, opts = {}) {
  const plan = sentencePlan(text);
  for (let i = 0; i < plan.length; i++) {
    await speak(plan[i].text, opts);
    if (i < plan.length - 1) await pause(plan[i].pauseMs, opts.sleep);
  }
  return plan.length;
}
export async function createKokoroSpeaker(opts = {}) {
  const config = opts.config || CONFIG;
  const { KokoroTTS } = await import(opts.moduleUrl || "kokoro-js");
  const tts = await KokoroTTS.from_pretrained(config.voice.model, { dtype: config.voice.dtype, device: config.voice.device });
  return async (sentence) => {
    const audio = await tts.generate(sentence, { voice: config.voice.name, speed: config.voice.rate });
    if (audio && audio.play) await audio.play();
    return audio;
  };
}
export function browserSpeaker(synth, Utterance) {
  const synthesis = synth || (typeof speechSynthesis !== "undefined" ? speechSynthesis : null);
  const Ctor = Utterance || (typeof SpeechSynthesisUtterance !== "undefined" ? SpeechSynthesisUtterance : null);
  if (!synthesis || !Ctor) throw new Error("speechSynthesis is not supported in this browser");
  return (sentence) => new Promise((resolve, reject) => {
    const u = new Ctor(sentence);
    u.rate = CONFIG.voice.rate; u.pitch = CONFIG.voice.pitch; u.lang = "en-US";
    const picked = sortHumanVoices(synthesis.getVoices ? synthesis.getVoices() : [], "en-US")[0];
    if (picked) u.voice = picked;
    u.onend = () => resolve(true);
    u.onerror = (e) => reject(new Error((e && e.error) || "speech failed"));
    synthesis.speak(u);
  });
}
`,
"js/stt/stt.js": `// Speech-to-text (JS): browser recognition + transcript cleanup.
export function normalizeTranscript(text) {
  return String(text || "").replace(/\\s+/g, " ").trim().replace(/^(hey |hi )?rowdy[,!]?\\s+/i, "");
}
export function recognitionCtor(env) {
  const w = env || (typeof window !== "undefined" ? window : {});
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}
export const sttSupported = (env) => !!recognitionCtor(env);
export function listenOnce(opts = {}) {
  const Ctor = opts.ctor || recognitionCtor(opts.env);
  if (!Ctor) return Promise.reject(new Error("SpeechRecognition is not supported in this browser"));
  return new Promise((resolve, reject) => {
    const rec = new Ctor();
    rec.lang = opts.lang || "en-US"; rec.interimResults = !!opts.onInterim; rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      let interim = "", finalText = "";
      for (const result of event.results) {
        if (result.isFinal) finalText += result[0].transcript; else interim += result[0].transcript;
      }
      if (interim && opts.onInterim) opts.onInterim(normalizeTranscript(interim));
      if (finalText) resolve(normalizeTranscript(finalText));
    };
    rec.onerror = (e) => reject(new Error((e && e.error) || "recognition failed"));
    rec.start();
  });
}
`,
"js/src/index.js": `// Rowdy Voice JS library entry: config + api + tts + stt + voices.
export { CONFIG, chatUrl, withOverrides } from "../config/config.js";
export { askRowdy, extractReply, RowdyVoiceError } from "../api/api.js";
export { speakSentences, createKokoroSpeaker, browserSpeaker, pause } from "../tts/tts.js";
export { listenOnce, normalizeTranscript, sttSupported } from "../stt/stt.js";
export { KOKORO_VOICES, humanVoiceScore, sortHumanVoices, splitSentences, sentencePauseMs, sentencePlan } from "../voices/voices.js";
import { askRowdy } from "../api/api.js";
import { speakSentences } from "../tts/tts.js";
export function createClient(opts = {}) {
  return {
    ask: (message) => askRowdy(message, opts),
    speak: (text, speakFn, speakOpts) => speakSentences(text, speakFn, speakOpts),
    async askAndSpeak(message, speakFn, speakOpts) {
      const reply = await askRowdy(message, opts);
      const sentences = await speakSentences(reply, speakFn, speakOpts);
      return { reply, sentences };
    },
  };
}
`,
"js/cli/cli.js": `#!/usr/bin/env node
// Rowdy Voice CLI (JS): ask APIv2, print reply sentences with pauses.
// Run: node cli/cli.js "Hello Rowdy"
import { askRowdy } from "../api/api.js";
import { sentencePlan } from "../voices/voices.js";
import { pause } from "../tts/tts.js";
export async function main(argv = process.argv.slice(2), print = console.log) {
  const reply = await askRowdy(argv.join(" ") || "Hello Rowdy");
  const plan = sentencePlan(reply);
  for (let i = 0; i < plan.length; i++) {
    print(plan[i].text);
    if (i < plan.length - 1) await pause(plan[i].pauseMs);
  }
  return reply;
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) {
  main().catch((e) => { console.error(e.message); process.exitCode = 1; });
}
`,
"js/examples/example.js": `// Example (JS): ask Rowdy, then speak with a print speaker.
// Swap printSpeaker for createKokoroSpeaker() in the browser.
import { createClient } from "../src/index.js";
const printSpeaker = async (sentence) => console.log("[speak] " + sentence);
const client = createClient();
const { reply, sentences } = await client.askAndSpeak(
  process.argv.slice(2).join(" ") || "Say hello in one short sentence.", printSpeaker);
console.log("Reply (" + sentences + " sentence(s)): " + reply);
`,
"js/bridge/bridge.js": `// Bridge (JS): any language client -> shared ../../rowdy-voice.js voice.
// JSON-lines in/out plus browser ask+speak using the shared protocol.
import { createRowdyVoice, ROWDY_VOICE_PROTOCOL } from "../../rowdy-voice.js";
import { askRowdy } from "../api/api.js";
import { sentencePlan } from "../voices/voices.js";
export { ROWDY_VOICE_PROTOCOL };
export function bridgeMessages(text) {
  return sentencePlan(text).map((step) => ({
    type: "speak", text: step.text, pauseMs: step.pauseMs,
    voice: ROWDY_VOICE_PROTOCOL.voice.voice, rate: ROWDY_VOICE_PROTOCOL.voice.rate,
    pitch: ROWDY_VOICE_PROTOCOL.voice.pitch, label: ROWDY_VOICE_PROTOCOL.label,
  }));
}
export const bridgeJsonLines = (text) => bridgeMessages(text).map((m) => JSON.stringify(m)).join("\n");
export function parseBridgeLine(line) {
  try { const d = JSON.parse(line); return d && d.type === "speak" && typeof d.text === "string" ? d : null; }
  catch { return null; }
}
export function createBridge(opts = {}) {
  const voice = opts.voice || createRowdyVoice(opts);
  return {
    voice, protocol: ROWDY_VOICE_PROTOCOL,
    speakText: async (text, handlers) => { voice.unlock(); return voice.speak(text, handlers); },
    async askAndSpeak(message, handlers) {
      const reply = await askRowdy(message);
      if (handlers && handlers.onReply) handlers.onReply(reply);
      voice.unlock();
      return { reply, spoke: await voice.speak(reply, handlers) };
    },
    stop: () => voice.stop(),
  };
}
`,
"js/tests/voice.test.js": `import test from "node:test";
import assert from "node:assert/strict";
import { CONFIG, chatUrl } from "../config/config.js";
import { askRowdy, extractReply } from "../api/api.js";
import { splitSentences, sentencePauseMs, sortHumanVoices, KOKORO_VOICES } from "../voices/voices.js";
import { speakSentences } from "../tts/tts.js";
import { normalizeTranscript, sttSupported } from "../stt/stt.js";
import { bridgeMessages, parseBridgeLine } from "../bridge/bridge.js";
import { createClient } from "../src/index.js";

test("js subfolder modules share protocol settings", async () => {
  assert.equal(chatUrl(), "https://apiv2.areturns13.workers.dev/chat");
  assert.equal(CONFIG.voice.name, "af_heart");
  assert.equal(CONFIG.voice.rate, 0.96); assert.equal(CONFIG.voice.pitch, 1.0);
  let seen;
  const fetchFn = async (url, init) => { seen = { url, init }; return { ok: true, status: 200, json: async () => ({ reply: "Hi there." }) }; };
  assert.equal(await askRowdy("hello", { fetchFn }), "Hi there.");
  assert.match(seen.init.headers["User-Agent"], /RowdyVoice/);
  assert.equal(extractReply({ text: " fallback " }), "fallback");
  assert.deepEqual(splitSentences("Hi. Really? Yes!"), ["Hi.", "Really?", "Yes!"]);
  assert.equal(sentencePauseMs("Hi."), 320); assert.equal(sentencePauseMs("Really?"), 420);
  assert.equal(KOKORO_VOICES[0][0], "af_heart");
  assert.equal(sortHumanVoices([{ name: "eSpeak", lang: "en-US" }, { name: "Aria Natural", lang: "en-US" }])[0].name, "Aria Natural");
  const spoken = []; const sleeps = [];
  await speakSentences("Hi. Bye.", async (s) => spoken.push(s), { sleep: async (ms) => sleeps.push(ms) });
  assert.deepEqual(spoken, ["Hi.", "Bye."]); assert.deepEqual(sleeps, [320]);
  assert.equal(normalizeTranscript("  Hey Rowdy,  hello   there "), "hello there");
  assert.equal(sttSupported({}), false);
  assert.equal(bridgeMessages("Hi.")[0].voice, "af_heart");
  assert.equal(parseBridgeLine(JSON.stringify(bridgeMessages("Hi.")[0])).text, "Hi.");
  assert.equal(typeof createClient().ask, "function");
});
`,
};
