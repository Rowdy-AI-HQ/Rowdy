
import {model,chatOptions} from '../index.js';
import {createRowdyClient} from '../../shared/client.js';
import {buildChatPrompt} from '../prompts/system.js';
export {model,chatOptions,buildChatPrompt};
export function briefPreview(text){return String(text||'').split(/(?<=[.!?])\s+/).filter(Boolean).slice(0,3).join(' ').trim();}
export async function chatWithRowdy10(message,options={}){const client=createRowdyClient(options);const result=await client.chat(message,model.id);const reply=result.reply||result.text||'';return {...result,model:result.model||model.id,modelLabel:model.label,reply,preview:briefPreview(reply)};}
export default chatWithRowdy10;
