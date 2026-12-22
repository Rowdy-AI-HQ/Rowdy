
import {model} from '../index.js';
export const systemPrompt=model.systemPrompt;
export const styleRule="everyday friendly: answer, one short explanation, one concrete example";
export const imageStyleRule="friendly everyday scene, warm light, clear subject";
export function buildChatPrompt(u){return 'Answer as Rowdy 1.5 (everyday friendly: answer, one short explanation, one concrete example). User: '+String(u||'').trim();}
export function buildImagePrompt(p){const c=String(p||'').trim().replace(/\s+/g,' ');if(!c)throw new Error('prompt_required');return c+', '+imageStyleRule;}
export default systemPrompt;
