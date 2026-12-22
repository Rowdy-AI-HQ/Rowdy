
import {model} from '../index.js';
export const systemPrompt=model.systemPrompt;
export const styleRule="highest/best/default: direct answer first, deep analysis, verify facts and numbers, edge cases, complete working code when asked";
export const imageStyleRule="highest quality, sharp focus, cinematic light, fine detail";
export function buildChatPrompt(u){return 'Answer as Rowdy 3.0 (highest/best/default: direct answer first, deep analysis, verify facts and numbers, edge cases, complete working code when asked). User: '+String(u||'').trim();}
export function buildImagePrompt(p){const c=String(p||'').trim().replace(/\s+/g,' ');if(!c)throw new Error('prompt_required');return c+', '+imageStyleRule;}
export default systemPrompt;
