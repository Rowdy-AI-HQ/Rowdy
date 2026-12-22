
import {model} from '../index.js';
export const systemPrompt=model.systemPrompt;
export const styleRule="balanced and structured: headings or bullets, practical steps, one example";
export const imageStyleRule="balanced composition, natural colors, moderate detail";
export function buildChatPrompt(u){return 'Answer as Rowdy 2.0 (balanced and structured: headings or bullets, practical steps, one example). User: '+String(u||'').trim();}
export function buildImagePrompt(p){const c=String(p||'').trim().replace(/\s+/g,' ');if(!c)throw new Error('prompt_required');return c+', '+imageStyleRule;}
export default systemPrompt;
