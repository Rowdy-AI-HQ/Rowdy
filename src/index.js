#!/usr/bin/env node
// Rowdy AI command line entry point.
// Usage: node src/index.js "Say hello from Rowdy."
// Optional provider key via ROWDY_AI_API_KEY / OPENAI_API_KEY (see .env.example).
// With no key, Rowdy answers locally — no setup needed.
import { createRowdy } from "./ai.js";
const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log("Usage: node src/index.js <message>");
  console.log("Example: node src/index.js \"deal me a card\"");
  console.log("Env: ROWDY_AI_API_KEY (optional), ROWDY_AI_BASE_URL, ROWDY_AI_MODEL");
  process.exit(0);
}
const message = args.join(" ").trim() || "hello";
const result = await createRowdy().chat(message);
console.log(result.reply);
console.error("[rowdy] source=" + result.source + (result.model ? " model=" + result.model : ""));
