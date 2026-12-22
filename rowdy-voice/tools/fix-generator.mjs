// Patches generate-modules.mjs: escaped bridge newlines + protocol root path.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const file = join(here, "generate-modules.mjs");
let t = readFileSync(file, "utf8");
if (!t.includes("bridge newline fix")) {
  const anchorLine = t.split(String.fromCharCode(10)).find((x) => x.includes('const fixed ='));
  if (!anchorLine) { console.error('anchor miss'); process.exit(1); }
  const anchor = anchorLine;
  t = t.replace(anchor, anchor + `
  // bridge newline fix: module sources wrote a literal newline in join()
  const NL = String.fromCharCode(10);
  const fixed2 = fixed.split('join("' + NL + '")').join('join("\\\\n")')
    .split('joinToString("' + NL + '")').join('joinToString("\\\\n")')
    .split('implode("' + NL + '"').join('implode("\\\\n"')
    .split('joined(separator: "' + NL + '")').join('joined(separator: "\\\\n")')
    .split('String.join("' + NL + '"').join('String.join("\\\\n"')
    .split('strings.Join(lines, "' + NL + '")').join('strings.Join(lines, "\\\\n")');`);
  t = t.replace("writeFileSync(target, fixed", "writeFileSync(target, fixed2");
  t = t.replace("fixed.endsWith", "fixed2.endsWith");
}
if (!t.includes("protocol root fix")) {
  const m = t.match(/readFileSync\(protoTest[^;]*;/);
  if (!m) { console.error("protoTest read miss"); process.exit(1); }
  t = t.replace(m[0], m[0] + `
  // protocol root fix
  text = text.split("../rowdy-voice.js").join("./rowdy-voice.js").split('new URL("./", import.meta.url)').join('new URL("../", import.meta.url)').split("new URL('.', import.meta.url)").join('new URL("../", import.meta.url)').split('new URL(".", import.meta.url)').join('new URL("../", import.meta.url)');`);
}
writeFileSync(file, t);
console.log("generator patched");















.split('"' + NL + '".join').join('"\\\\n".join')
