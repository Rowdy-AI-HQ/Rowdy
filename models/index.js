// Rowdy model registry. Rowdy 3.0 is the highest/best tier and the default.
// Honest note: all tiers run on the same base Workers AI models; each tier
// differs by system prompt, temperature, and max-token budget (see each
// models/rowdy-*/index.js). APIv2 mirrors these definitions in its Worker.
import { model as rowdy10 } from "./rowdy-1.0/index.js";
import { model as rowdy15 } from "./rowdy-1.5/index.js";
import { model as rowdy20 } from "./rowdy-2.0/index.js";
import { model as rowdy25 } from "./rowdy-2.5/index.js";
import { model as rowdy30 } from "./rowdy-3.0/index.js";

export const ROWDY_MODELS = Object.freeze({
  [rowdy10.id]: rowdy10,
  [rowdy15.id]: rowdy15,
  [rowdy20.id]: rowdy20,
  [rowdy25.id]: rowdy25,
  [rowdy30.id]: rowdy30,
});

export const DEFAULT_ROWDY_MODEL = "rowdy-3.0";

// Empty/missing id -> default (rowdy-3.0). Unknown id -> null (callers 400).
export function resolveRowdyModel(id) {
  if (id === undefined || id === null || String(id).trim() === "") {
    return ROWDY_MODELS[DEFAULT_ROWDY_MODEL];
  }
  return ROWDY_MODELS[String(id).trim()] || null;
}

export function listRowdyModels() {
  return Object.values(ROWDY_MODELS)
    .sort((a, b) => a.tier - b.tier)
    .map(({ id, label, tier, temperature, maxTokens, description }) => ({
      id, label, tier, temperature, maxTokens, description,
      default: id === DEFAULT_ROWDY_MODEL,
    }));
}

export default ROWDY_MODELS;
