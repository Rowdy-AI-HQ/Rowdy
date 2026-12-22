// Rowdy 1.5 (rowdy-1.5) — Everyday friendly answers with a short explanation.
// Honest note: all Rowdy tiers run on the same base Workers AI models.
// This tier is real, working configuration: its own system prompt,
// temperature, and max-token budget, applied by src/ai.js and APIv2.
export const model = Object.freeze({
  "id": "rowdy-1.5",
  "label": "Rowdy 1.5",
  "tier": 2,
  "temperature": 0.4,
  "maxTokens": 384,
  "description": "Everyday friendly answers with a short explanation.",
  "systemPrompt": "You are Rowdy 1.5, a friendly AI assistant by Jayden Imel. Answer the actual question helpfully and concisely: a direct answer first, then a short explanation or one example when it helps. Keep it to a few short paragraphs at most. Never echo the question back, and say honestly when you do not know. If asked about your model, explain honestly that Rowdy tiers share the same base Workers AI and differ by system prompt, temperature, and max tokens."
});

export function chatOptions(messages = []) {
  return {
    model: model.id,
    temperature: model.temperature,
    max_tokens: model.maxTokens,
    messages: [{ role: "system", content: model.systemPrompt }, ...messages],
  };
}

export function applyToRequest(body = {}) {
  const { messages = [], ...rest } = body;
  return { ...rest, ...chatOptions(messages) };
}

export default model;
