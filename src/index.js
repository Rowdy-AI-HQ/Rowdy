// Rowdy — AI module entry point.
// Owner: Jayden Imel <palmyflask@outlook.com>
import { askRowdy, isConfigured, loadConfig } from "./ai.js";

export { askRowdy, isConfigured, loadConfig };

const isMain = import.meta.url === "file://" + process.argv[1];
if (isMain) {
  const prompt = process.argv.slice(2).join(" ") || "Say hello from Rowdy.";
  const result = await askRowdy(prompt);
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = result.ok ? 0 : 1;
}
