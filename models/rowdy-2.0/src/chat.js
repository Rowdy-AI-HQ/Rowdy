
import {model,chatOptions} from '../index.js';
import {createRowdyClient} from '../../shared/client.js';
import {buildChatPrompt} from '../prompts/system.js';
export {model,chatOptions,buildChatPrompt};
export function structuredPreview(text){return String(text||'').split('\n').map(l=>l.trim()).filter(Boolean).slice(0,8).join('\n');}
export async function chatWithRowdy20(message,options={}){const client=createRowdyClient(options);const result=await client.chat(message,model.id);const reply=result.reply||result.text||'';return {...result,model:result.model||model.id,modelLabel:model.label,reply,preview:structuredPreview(reply)};}
export default chatWithRowdy20;
