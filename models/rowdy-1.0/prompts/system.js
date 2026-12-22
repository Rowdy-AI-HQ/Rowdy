
import {model} from '../index.js';
export const systemPrompt=model.systemPrompt;
export const styleRule="fast, brief, simple: 1-3 short sentences, plain words, no preamble";
export const imageStyleRule="clean simple composition, bold shapes, minimal detail";
export function buildChatPrompt(u){return 'Answer as Rowdy 1.0 (fast, brief, simple: 1-3 short sentences, plain words, no preamble). User: '+String(u||'').trim();}
export function buildImagePrompt(p){const c=String(p||'').trim().replace(/\s+/g,' ');if(!c)throw new Error('prompt_required');return c+', '+imageStyleRule;}
export default systemPrompt;
