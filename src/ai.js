// Rowdy — AI module for the Rowdy ecosystem, by Jayden Imel.
// No API keys live in source. Keys are read from the environment only
// (ROWDY_AI_API_KEY / OPENAI_API_KEY, see .env.example). The key is
// optional: with no key, or when the provider fails, Rowdy answers with
// the local logic below, so chat always works in Node, browser or Worker.
import { resolveRowdyModel, DEFAULT_ROWDY_MODEL, ROWDY_MODELS, listRowdyModels } from "../models/index.js"; export { DEFAULT_ROWDY_MODEL, ROWDY_MODELS, listRowdyModels, resolveRowdyModel }; // Default system prompt is Rowdy 3.0 (highest/best). Each tier in models/ // has its own prompt, temperature, and max tokens; same base model honesty // is documented in models/README.md. export const SYSTEM_PROMPT =
  "You are Rowdy, the friendly AI module for the Rowdy ecosystem by Jayden Imel. " +
  "The ecosystem is the Rowdy website, the Card-a-Rowt card app, APIv2 (Cloudflare Worker), " +
  "APIv3 (gateway) and APIv30 (runner). Be concise, warm and helpful.";
const SUITS = ["Spades", "Hearts", "Diamonds", "Clubs"];
const RANKS = ["Ace", "2", "3", "4", "5", "6", "7", "8", "9", "10", "Jack", "Queen", "King"];
export function randomCard(random) {
  const rand = typeof random === "function" ? random : Math.random;
  return RANKS[Math.floor(rand() * RANKS.length)] + " of " + SUITS[Math.floor(rand() * SUITS.length)];
}
function tryMath(text) {
  const m = text.replace(/,/g, "").match(/(-?\d+(?:\.\d+)?)\s*([+\-*\/x])\s*(-?\d+(?:\.\d+)?)/);
  if (!m) return null;
  const a = Number(m[1]), b = Number(m[3]), op = m[2];
  if (op === "/" && b === 0) return "That divides by zero, and even Rowdy will not do that.";
  const value = op === "+" ? a + b : op === "-" ? a - b : op === "/" ? a / b : a * b;
  const shown = Number.isInteger(value) ? String(value) : String(Math.round(value * 10000) / 10000);
  return m[1] + " " + op + " " + m[3] + " = " + shown + ".";
}
export function localReply(message, options) {
  const opts = options || {};
  const text = String(message == null ? "" : message).trim();
  const lower = text.toLowerCase();
  if (!text) return "Say something and Rowdy will answer. Try: help, deal me a card, or who are you?";
  if (/^(hi|hello|hey|yo|howdy)\b/.test(lower))
    return "Howdy! I am Rowdy, the AI module for the Rowdy ecosystem by Jayden Imel. Ask me about cards, the API, or say help.";
  if (lower.includes("who are you") || lower.includes("your name"))
    return "I am Rowdy — the AI module behind the Rowdy website, Card-a-Rowt, APIv2, APIv3 and APIv30, built by Jayden Imel.";
  if (lower.includes("help") || lower.includes("what can you do"))
    return "I can chat, deal a card (say: deal me a card), do simple math (try 12 * 8), and explain the Rowdy ecosystem: website, Card-a-Rowt, APIv2 at https://apiv2.areturns13.workers.dev/health, the APIv3 gateway and the APIv30 runner.";
  if (lower.includes("card") || lower.includes("deal"))
    return "Here is your card: " + randomCard(opts.random) + ". Card-a-Rowt deals from the full 52-card deck served by APIv2 at GET /cards.";
  const math = tryMath(lower);
  if (math && /\d/.test(lower)) return math;
  if (lower.includes("health") || lower.includes("status") || lower.includes("online"))
    return "Check live status at https://apiv2.areturns13.workers.dev/health — the website and Card-a-Rowt read that same endpoint.";
  if (lower.includes("website") || lower.includes("site"))
    return "The Rowdy website is live at https://palmyflask.github.io/Rowdy-Website/ — it shows APIv2 health and chats with me through the API.";
  if (lower.includes("api"))
    return "APIv2 is the Cloudflare Worker (health, version, chat, cards), APIv3 is its gateway, and APIv30 is the runner that checks them. Start at https://apiv2.areturns13.workers.dev/";
  if (lower.includes("time") || lower.includes("date"))
    return "Right now it is " + new Date().toISOString() + " (UTC).";
  if (lower.includes("thank")) return "Any time. Stay rowdy.";
  if (lower.includes("bye")) return "See you soon. Stay rowdy!";
  return "Rowdy heard: \"" + text.slice(0, 200) + "\". I am answering locally right now (no provider key configured); ask me about cards, the API, the website, simple math, or say help.";
}
export function normalizeMessages(input) {
  if (typeof input === "string" && input.trim())
    return [{ role: "user", content: input.trim().slice(0, 4000) }];
  if (input && typeof input.message === "string" && input.message.trim())
    return [{ role: "user", content: input.message.trim().slice(0, 4000) }];
  const list = Array.isArray(input) ? input : input && input.messages;
  if (Array.isArray(list)) {
    const clean = list.filter((m) => m && typeof m.content === "string" && m.content.trim())
      .slice(-20)
      .map((m) => ({ role: ["system", "user", "assistant"].includes(m.role) ? m.role : "user", content: m.content.trim().slice(0, 4000) }));
    if (clean.length) return clean;
  }
  return null;
}
function envValue(env, name) {
  if (env && env[name]) return env[name];
  if (typeof process !== "undefined" && process.env && process.env[name]) return process.env[name];
  return undefined;
}
// Preserved from the original module: config comes from env only.
export function loadConfig(env) {
  return {
    apiKey: envValue(env, "ROWDY_AI_API_KEY") || envValue(env, "OPENAI_API_KEY") || "",
    model: envValue(env, "ROWDY_AI_MODEL") || "gpt-4o-mini",
    baseUrl: (envValue(env, "ROWDY_AI_BASE_URL") || "https://api.openai.com/v1").replace(/\/$/, ""),
  };
}
export function isConfigured(config) {
  return Boolean(config && config.apiKey && config.model && config.baseUrl);
}
export function createRowdy(options) {
  const opts = options || {};
  const config = loadConfig(opts.env);
  const apiKey = opts.apiKey || config.apiKey;
  const baseUrl = (opts.baseUrl || config.baseUrl).replace(/\/$/, "");
  const tier = resolveRowdyModel(opts.rowdyModel || opts.tier || (opts.model && String(opts.model).startsWith("rowdy-") ? opts.model : undefined));   if (!tier) throw new Error("unknown_model: use rowdy-1.0, rowdy-1.5, rowdy-2.0, rowdy-2.5, or rowdy-3.0");   const model = opts.providerModel || (opts.model && !String(opts.model).startsWith("rowdy-") ? opts.model : config.model);
  const fetchImpl = opts.fetchImpl || (typeof fetch !== "undefined" ? fetch : null);
  const timeoutMs = opts.timeoutMs || 15000;
  async function chat(input) {
    const messages = normalizeMessages(input);
    if (!messages) throw new Error("missing_message: send a string, {message}, or {messages:[{role,content}]}");
    const lastUser = [...messages].reverse().find((m) => m.role === "user") || messages[messages.length - 1];
    if (!apiKey || !fetchImpl) {
      const reply = localReply(lastUser.content, opts);
      return { ok: true, reply, response: reply, source: "local", model: tier.id, modelLabel: tier.label, baseModel: null, temperature: tier.temperature, maxTokens: tier.maxTokens };
    }
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetchImpl(baseUrl + "/chat/completions", {
        method: "POST",
        signal: controller ? controller.signal : undefined,
        headers: { "content-type": "application/json", authorization: "Bearer " + apiKey },
        body: JSON.stringify({ model, temperature: tier.temperature, max_tokens: tier.maxTokens, messages: [{ role: "system", content: tier.systemPrompt }, ...messages] }),
      });
      if (!res.ok) throw new Error("provider_status_" + res.status);
      const data = await res.json();
      const reply = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (!reply) throw new Error("provider_empty_reply");
      const clean = String(reply).trim();
      return { ok: true, reply: clean, response: clean, source: "provider", model: tier.id, modelLabel: tier.label, baseModel: model, temperature: tier.temperature, maxTokens: tier.maxTokens };
    } catch (err) {
      const reply = localReply(lastUser.content, opts);
      return { ok: true, reply, response: reply, source: "local-fallback", model: tier.id, modelLabel: tier.label, baseModel: model, temperature: tier.temperature, maxTokens: tier.maxTokens, providerError: String((err && err.message) || err) };
    } finally { if (timer) clearTimeout(timer); }
  }
  return { chat, localReply, normalizeMessages, mode: apiKey ? "provider-with-local-fallback" : "local", model: tier.id, modelLabel: tier.label, rowdyModel: tier, baseModel: apiKey ? model : null, temperature: tier.temperature, maxTokens: tier.maxTokens };
}
export async function chat(input, options) { return createRowdy(options).chat(input); }
// Preserved original entry point; now always answers (local fallback).
export async function askRowdy(prompt, options) {
  if (!prompt || typeof prompt !== "string" || !prompt.trim())
    return { ok: false, error: "prompt_required" };
  return createRowdy(options).chat(prompt);
}
export default createRowdy;
