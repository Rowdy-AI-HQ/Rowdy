// Rowdy — AI module.
// No API keys live in source. Keys are read from the environment only.
// Owner: Jayden Imel <palmyflask@outlook.com>

export function loadConfig(env) {
  const source = env || process.env;
  return {
    apiKey: source.ROWDY_AI_API_KEY || "",
    model: source.ROWDY_AI_MODEL || "",
    baseUrl: source.ROWDY_AI_BASE_URL || "",
  };
}

export function isConfigured(config) {
  return Boolean(config && config.apiKey && config.model && config.baseUrl);
}

export async function askRowdy(prompt, options) {
  const config = loadConfig(options && options.env);
  if (!prompt || typeof prompt !== "string") {
    return { ok: false, error: "prompt_required" };
  }
  if (!isConfigured(config)) {
    return {
      ok: false,
      error: "not_configured",
      message:
        "Set ROWDY_AI_API_KEY, ROWDY_AI_MODEL, and ROWDY_AI_BASE_URL in your environment (see .env.example). No keys are stored in this repository.",
    };
  }

  const response = await fetch(config.baseUrl.replace(//$/, "") + "/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: "Bearer " + config.apiKey,
    },
    body: JSON.stringify({
      model: config.model,
      messages: [
        { role: "system", content: "You are Rowdy, a friendly assistant." },
        { role: "user", content: prompt },
      ],
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    return { ok: false, error: "provider_error", status: response.status, data };
  }
  const text =
    data && data.choices && data.choices[0] && data.choices[0].message
      ? data.choices[0].message.content
      : "";
  return { ok: true, model: config.model, text };
}
