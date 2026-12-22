
import {model,chatOptions} from '../index.js';
import {createRowdyClient} from '../../shared/client.js';
import {buildChatPrompt} from '../prompts/system.js';
export {model,chatOptions,buildChatPrompt};
export function verifiedPreview(text){const c=String(text||'').trim();const checks=[];if(!c)checks.push('empty reply');if(/as an ai/i.test(c))checks.push('remove filler');return {text:c,verified:checks.length===0,checks};}
export async function chatWithRowdy30(message,options={}){const client=createRowdyClient(options);const result=await client.chat(message,model.id);const reply=result.reply||result.text||'';return {...result,model:result.model||model.id,modelLabel:model.label,reply,preview:verifiedPreview(reply)};}
export default chatWithRowdy30;
