
import {model} from '../index.js';
export const systemPrompt=model.systemPrompt;
export const styleRule="advanced and thorough: reasoning, trade-offs, caveats, when each option wins";
export const imageStyleRule="rich detail, dramatic lighting, layered background";
export function buildChatPrompt(u){return 'Answer as Rowdy 2.5 (advanced and thorough: reasoning, trade-offs, caveats, when each option wins). User: '+String(u||'').trim();}
export function buildImagePrompt(p){const c=String(p||'').trim().replace(/\s+/g,' ');if(!c)throw new Error('prompt_required');return c+', '+imageStyleRule;}
export default systemPrompt;
