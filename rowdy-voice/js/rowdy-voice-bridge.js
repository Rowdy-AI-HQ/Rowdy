// AI voice — not a real human.
// Bridges any of the 10 language clients (js, ts, python, rust, go, java,
// kotlin, swift, csharp, php) to the shared browser voice in
// ../rowdy-voice.js: same APIv2 endpoint and Kokoro settings from
// ../protocol.json (af_heart, rate 0.96, pitch 1.0, sentence pauses).
//
// Browser: open bridge.html (serve the repo root over http, e.g.
//   python3 -m http.server 8000  ->  http://localhost:8000/rowdy-voice/js/bridge.html
// Node: pipe another client reply sentences in, one per line:
//   python3 ../python/rowdy_voice_client.py "Hello" | node rowdy-voice-bridge.js
//   (Node has no speaker here, so it prints the sentences it would speak;
//    in the browser the same sentences are spoken with Kokoro.)
import { createRowdyVoice, ROWDY_VOICE_PROTOCOL, chunkText, sentencePauseMs } from "../rowdy-voice.js";
import { askRowdy, splitSentences } from "./rowdy-voice-client.js";

export { ROWDY_VOICE_PROTOCOL };

export async function loadProtocol(fetchFn) {
  const doFetch = fetchFn || (typeof fetch !== "undefined" ? fetch : null);
  if (doFetch) {
    try {
      const res = await doFetch(new URL("../protocol.json", import.meta.url));
      if (res.ok) return await res.json();
    } catch (e) { /* fall through to the built-in protocol */ }
  }
  return ROWDY_VOICE_PROTOCOL;
}

export function createBridge(opts) {
  const voice = (opts && opts.voice) || createRowdyVoice(opts || {});
  return {
    voice,
    protocol: ROWDY_VOICE_PROTOCOL,
    async speakText(text, handlers) {
      voice.unlock();
      return voice.speak(text, handlers);
    },
    async askAndSpeak(message, handlers) {
      const reply = await askRowdy(message, ROWDY_VOICE_PROTOCOL.api.base);
      if (handlers && handlers.onReply) handlers.onReply(reply);
      const spoke = await this.speakText(reply, handlers);
      return { reply, spoke, sentences: splitSentences(reply) };
    },
    sentences: (text) => chunkText(text).map((s) => ({ text: s, pauseMs: sentencePauseMs(s) })),
    stop: () => voice.stop(),
  };
}

const isNodeMain = typeof process !== "undefined" && process.argv && process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].split("/").pop());
if (isNodeMain) {
  const bridge = createBridge();
  const argText = process.argv.slice(2).join(" ");
  if (argText) {
    const reply = await askRowdy(argText, ROWDY_VOICE_PROTOCOL.api.base);
    for (const s of bridge.sentences(reply)) console.log(s.text);
  } else {
    let buf = "";
    process.stdin.setEncoding("utf8");
    for await (const chunk of process.stdin) buf += chunk;
    for (const s of bridge.sentences(buf)) console.log(s.text);
  }
}
