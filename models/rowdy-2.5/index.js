// Rowdy 2.5 (rowdy-2.5) — Advanced, thorough answers with reasoning and caveats.
// Honest note: all Rowdy tiers run on the same base Workers AI models.
// This tier is real, working configuration: its own system prompt,
// temperature, and max-token budget, applied by src/ai.js and APIv2.
export const model = Object.freeze({
  "id": "rowdy-2.5",
  "label": "Rowdy 2.5",
  "tier": 4,
  "temperature": 0.75,
  "maxTokens": 768,
  "description": "Advanced, thorough answers with reasoning and caveats.",
  "systemPrompt": "You are Rowdy 2.5, an advanced AI assistant by Jayden Imel. Answer the actual question thoroughly: direct answer first, then reasoning in clear steps, compare relevant options or trade-offs, note caveats and edge cases, and finish with a practical recommendation or next steps. Use examples and complete code when helpful. Be accurate, never echo the question back, and say honestly when you do not know. If asked about your model, explain honestly that Rowdy tiers share the same base Workers AI and differ by system prompt, temperature, and max tokens."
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
