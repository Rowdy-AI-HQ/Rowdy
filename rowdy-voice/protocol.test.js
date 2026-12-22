import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { ROWDY_VOICE_PROTOCOL, APIV2_BASE, DEFAULT_VOICE, NATURAL_RATE, NATURAL_PITCH } from "./rowdy-voice.js";

const here = new URL(".", import.meta.url);
const read = (p) => readFileSync(new URL(p, here), "utf8");
const protocol = JSON.parse(read("protocol.json"));

const CLIENTS = {
  js: "js/rowdy-voice-client.js",
  ts: "ts/rowdy-voice-client.ts",
  python: "python/rowdy_voice_client.py",
  rust: "rust/main.rs",
  go: "go/main.go",
  java: "java/RowdyVoiceClient.java",
  kotlin: "kotlin/RowdyVoiceClient.kt",
  swift: "swift/RowdyVoiceClient.swift",
  csharp: "csharp/Program.cs",
  php: "php/rowdy-voice-client.php",
};
const BUILD_FILES = {
  js: ["js/package.json"],
  ts: ["ts/package.json", "ts/tsconfig.json"],
  python: ["python/pyproject.toml"],
  rust: ["rust/Cargo.toml"],
  go: ["go/go.mod"],
  csharp: ["csharp/RowdyVoiceClient.csproj"],
  php: ["php/composer.json"],
};

test("protocol.json matches rowdy-voice.js shared config", () => {
  assert.equal(protocol.api.base, APIV2_BASE);
  assert.equal(protocol.api.base, ROWDY_VOICE_PROTOCOL.api.base);
  assert.equal(protocol.api.chatPath, ROWDY_VOICE_PROTOCOL.api.chatPath);
  assert.equal(protocol.voice.engine, "kokoro");
  assert.equal("kokoro:" + protocol.voice.voice, DEFAULT_VOICE);
  assert.equal(protocol.voice.rate, NATURAL_RATE);
  assert.equal(protocol.voice.pitch, NATURAL_PITCH);
  assert.deepEqual(protocol.pausesMs, { ...ROWDY_VOICE_PROTOCOL.pausesMs });
  assert.deepEqual(protocol.clients, [...ROWDY_VOICE_PROTOCOL.clients]);
  assert.match(protocol.label, /not a real human/);
});

test("all 10 language clients use the same APIv2/Kokoro settings", () => {
  assert.deepEqual(Object.keys(CLIENTS), protocol.clients);
  for (const [lang, path] of Object.entries(CLIENTS)) {
    const src = read(path);
    assert.ok(src.includes(protocol.api.base), lang + " APIv2 base");
    assert.ok(src.includes("/chat"), lang + " chat path");
    assert.ok(src.includes("af_heart"), lang + " Kokoro voice");
    assert.ok(src.includes("0.96"), lang + " natural rate");
    assert.ok(src.includes("320") && src.includes("420"), lang + " sentence pauses");
    assert.match(src, /not a real human/, lang + " AI label");
    assert.ok(existsSync(new URL(lang + "/README.md", here)), lang + " README");
    const readme = read(lang + "/README.md");
    assert.match(readme, /## Run/, lang + " README run steps");
    assert.match(readme, /text-to-speech \(TTS\)/, lang + " README TTS steps");
    for (const build of BUILD_FILES[lang] || []) {
      assert.ok(existsSync(new URL(build, here)), lang + " build file " + build);
    }
  }
});

test("js bridge example wires clients to rowdy-voice.js", () => {
  const bridge = read("js/rowdy-voice-bridge.js");
  assert.ok(bridge.includes("../rowdy-voice.js"));
  assert.ok(bridge.includes("ROWDY_VOICE_PROTOCOL"));
  assert.ok(bridge.includes("../protocol.json"));
  const html = read("js/bridge.html");
  assert.ok(html.includes("rowdy-voice-bridge.js"));
  assert.match(html, /not a real human/);
});
