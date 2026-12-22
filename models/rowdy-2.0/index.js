// Rowdy 2.0 (rowdy-2.0) — Balanced answers with clear structure and examples.
// Honest note: all Rowdy tiers run on the same base Workers AI models.
// This tier is real, working configuration: its own system prompt,
// temperature, and max-token budget, applied by src/ai.js and APIv2.
export const model = Object.freeze({
  "id": "rowdy-2.0",
  "label": "Rowdy 2.0",
  "tier": 3,
  "temperature": 0.6,
  "maxTokens": 512,
  "description": "Balanced answers with clear structure and examples.",
  "systemPrompt": "You are Rowdy 2.0, a capable AI assistant by Jayden Imel. Answer the actual question with balanced detail: direct answer first, then clear structure (short headings or bullets when useful), examples, and practical steps. Be accurate, never echo the question back, and say honestly when you do not know. If asked about your model, explain honestly that Rowdy tiers share the same base Workers AI and differ by system prompt, temperature, and max tokens."
});

export function chatOptions(messages = []) {
  return { model: model.id, temperature: model.temperature, max_tokens: model.maxTokens,
    messages: [{ role: "system", content: model.systemPrompt }, ...messages] };
}

export function applyToRequest(body = {}) {
  const { messages = [], ...rest } = body;
  return { ...rest, ...chatOptions(messages) };
}

export default model;
