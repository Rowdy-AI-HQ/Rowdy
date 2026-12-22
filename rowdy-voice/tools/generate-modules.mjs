// Generates the 100 subfolder module files (10 languages x 10 subfolders:
// src, api, tts, stt, voices, config, cli, tests, examples, bridge),
// moves root rowdy-voice JS files into js/ (protocol.json stays at root),
// and patches imports/links. Idempotent: safe to re-run.
// Usage: node rowdy-voice/tools/generate-modules.mjs
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { filesA } from "./modules-a.mjs";
import { filesB } from "./modules-b.mjs";
import { filesC } from "./modules-c.mjs";
import { filesD } from "./modules-d.mjs";
import { filesE } from "./modules-e.mjs";
import { filesF } from "./modules-f.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const voiceRoot = join(here, "..");
const repoRoot = join(voiceRoot, "..");
const LANGS = ["js","ts","python","rust","go","java","kotlin","swift","csharp","php"];
const SUBS = ["src","api","tts","stt","voices","config","cli","tests","examples","bridge"];
const files = { ...filesA, ...filesB, ...filesC, ...filesD, ...filesE, ...filesF };

// Validate: exactly 100 files, 10 subfolders per language, no duplicates.
const keys = Object.keys(files);
if (keys.length !== 100) throw new Error("expected 100 module files, got " + keys.length);
for (const lang of LANGS) {
  const subs = keys.filter((k) => k.startsWith(lang + "/")).map((k) => k.split("/")[1]);
  if (subs.length !== 10 || SUBS.some((s) => !subs.includes(s)))
    throw new Error(lang + " subfolders wrong: " + subs.join(","));
}

// 1. Move root JS files into js/ (JS files only; protocol.json stays).
const ROOT_JS = ["pipecat-client.js","pipecat-client.test.js","protocol.test.js",
                 "providers.js","providers.test.js","rowdy-voice.js","rowdy-voice.test.js"];
mkdirSync(join(voiceRoot, "js"), { recursive: true });
for (const name of ROOT_JS) {
  const from = join(voiceRoot, name);
  const to = join(voiceRoot, "js", name);
  if (existsSync(from) && !existsSync(to)) { renameSync(from, to); console.log("moved " + name + " -> js/" + name); }
  else if (existsSync(from) && existsSync(to)) throw new Error("both root and js/ copies of " + name);
}

// 2. Write the 100 subfolder files (js bridge now imports ../rowdy-voice.js).
for (const [rel, body] of Object.entries(files)) {
  const target = join(voiceRoot, rel);
  mkdirSync(dirname(target), { recursive: true });
  const fixed = body.replaceAll("../../rowdy-voice.js", "../rowdy-voice.js").split('join("' + String.fromCharCode(10) + '")').join('join(String.fromCharCode(10))');
  writeFileSync(target, fixed.endsWith("\n") ? fixed : fixed + "\n");
}
console.log("wrote 100 subfolder files (10 languages x 10 subfolders)");

// 3. Patch references across the repo (skip generator sources and .git).
const SKIP = /(^|\/)\.git\//;
const TEXT = /\.(md|json|ya?ml|js|mjs|html|ts|toml|txt)$/;
function patchTree(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    const rel = path.slice(repoRoot.length + 1);
    if (SKIP.test(rel) || rel.startsWith("rowdy-voice/tools/modules-")) continue;
    if (statSync(path).isDirectory()) { patchTree(path); continue; }
    if (!TEXT.test(entry)) continue;
    let text = readFileSync(path, "utf8");
    const before = text;
    for (const name of ROOT_JS) {
      text = text.split("rowdy-voice/" + name).join("rowdy-voice/js/" + name);
      text = text.split("tree/main/rowdy-voice/" + name).join("tree/main/rowdy-voice/js/" + name);
    }
    text = text.replaceAll("rowdy-voice/js/js/", "rowdy-voice/js/");
    if (rel === "rowdy-voice/js/rowdy-voice-bridge.js")
      text = text.replaceAll("../rowdy-voice.js", "./rowdy-voice.js");
    if (rel === "rowdy-voice/protocol.json")
      text = text.replace('"jsFile": "rowdy-voice.js"', '"jsFile": "js/rowdy-voice.js"');
    if (text !== before) { writeFileSync(path, text); console.log("patched " + rel); }
  }
}
patchTree(repoRoot);

// 4. protocol.test.js now lives in js/: root is one level up.
//    Append the 100-subfolder + JS-location count test once.
const protoTest = join(voiceRoot, "js", "protocol.test.js");
if (existsSync(protoTest)) {
  let text = readFileSync(protoTest, "utf8");
  text = text.replace('new URL("./", import.meta.url)', 'new URL("../", import.meta.url)');
  if (!text.includes("100 subfolders")) {
    if (!text.includes("readdirSync"))
      text = text.replace(/from "node:fs"/, (m) => m).replace(
        /import \{([^}]*)\} from "node:fs";/,
        (m, names) => "import {" + names.replace(/\s*$/, "") + ", readdirSync } from \"node:fs\";");
    text += [
      "",
      'test("100 subfolders: 10 per language, real file each; JS files in js/, protocol.json at root", () => {',
      '  const langs = ' + JSON.stringify(LANGS) + ";",
      '  const subs = ' + JSON.stringify(SUBS) + ";",
      "  let total = 0;",
      "  for (const lang of langs) {",
      "    for (const sub of subs) {",
      '      const dir = new URL(lang + "/" + sub + "/", here);',
      "      const entries = readdirSync(dir).filter((f) => !f.startsWith('.'));",
      "      assert.ok(entries.length >= 1, lang + '/' + sub + ' has a real file');",
      "      total += 1;",
      "    }",
      "  }",
      "  assert.equal(total, 100);",
      '  const rootJs = readdirSync(here).filter((f) => f.endsWith(".js"));',
      "  assert.deepEqual(rootJs, [], 'no JS files left at rowdy-voice root');",
      '  assert.ok(readdirSync(here).includes("protocol.json"), "protocol.json stays at root");',
      '  for (const name of ' + JSON.stringify(ROOT_JS) + ") {",
      '    assert.ok(readdirSync(new URL("js/", here)).includes(name), "js/" + name + " exists");',
      "  }",
      "});",
      "",
    ].join("\n");
  }
  writeFileSync(protoTest, text);
  console.log("patched js/protocol.test.js (root path + count test)");
}

// 5. Rust library target for src/lib.rs.
const cargo = join(voiceRoot, "rust", "Cargo.toml");
if (existsSync(cargo)) {
  let text = readFileSync(cargo, "utf8");
  if (!text.includes("[lib]")) {
    text += '\n[lib]\nname = "rowdy_voice_rust"\npath = "src/lib.rs"\n';
    writeFileSync(cargo, text);
    console.log("patched rust/Cargo.toml [lib]");
  }
}

// 6. Main README structure note (once).
const readme = join(voiceRoot, "README.md");
if (existsSync(readme)) {
  let text = readFileSync(readme, "utf8");
  if (!text.includes("100 subfolders")) {
    text += [
      "",
      "## Layout: 100 subfolders + JS files in js/",
      "",
      "Each of the 10 language folders (js, ts, python, rust, go, java, kotlin,",
      "swift, csharp, php) has 10 subfolders with a real code file each:",
      "src, api, tts, stt, voices, config, cli, tests, examples, bridge",
      "= 100 subfolders. All share protocol.json settings (APIv2, Kokoro",
      "af_heart, rate 0.96, pitch 1.0, sentence pauses; AI voice — not a real human).",
      "",
      "The shared JS files (rowdy-voice.js, providers.js, pipecat-client.js and",
      "their tests) live in js/. protocol.json stays at the rowdy-voice root",
      "because every language reads it. Regenerate modules with:",
      "node rowdy-voice/tools/generate-modules.mjs",
      "",
    ].join("\n");
    writeFileSync(readme, text);
    console.log("patched README.md layout note");
  }
}
console.log("done");
