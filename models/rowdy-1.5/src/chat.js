
import {model,chatOptions} from '../index.js';
import {createRowdyClient} from '../../shared/client.js';
import {buildChatPrompt} from '../prompts/system.js';
export {model,chatOptions,buildChatPrompt};
export function examplePreview(text){const c=String(text||'').trim();return /example/i.test(c)?c:c+' (Example available on request.)';}
export async function chatWithRowdy15(message,options={}){const client=createRowdyClient(options);const result=await client.chat(message,model.id);const reply=result.reply||result.text||'';return {...result,model:result.model||model.id,modelLabel:model.label,reply,preview:examplePreview(reply)};}
export default chatWithRowdy15;
