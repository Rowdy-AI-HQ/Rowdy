// Rowdy 1.0 (rowdy-1.0) — Fast, brief, simple answers.
// Honest note: all Rowdy tiers run on the same base Workers AI models.
// This tier is real, working configuration: its own system prompt,
// temperature, and max-token budget, applied by src/ai.js and APIv2.
export const model = Object.freeze({
  "id": "rowdy-1.0",
  "label": "Rowdy 1.0",
  "tier": 1,
  "temperature": 0.2,
  "maxTokens": 256,
  "description": "Fast, brief, simple answers.",
  "systemPrompt": "You are Rowdy 1.0, a friendly AI assistant by Jayden Imel. Answer the actual question directly in 1-3 short sentences using simple words, unless a short list or code snippet is essential. Do not pad, do not echo the question, and say honestly when you do not know. If asked about your model, explain honestly that Rowdy tiers share the same base Workers AI and differ by system prompt, temperature, and max tokens."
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
