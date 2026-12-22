
import {model,chatOptions} from '../index.js';
import {createRowdyClient} from '../../shared/client.js';
import {buildChatPrompt} from '../prompts/system.js';
export {model,chatOptions,buildChatPrompt};
export function tradeoffPreview(text){const c=String(text||'').trim();return /trade-?off|caveat|however/i.test(c)?c:c+' Trade-offs and caveats should be checked for your case.';}
export async function chatWithRowdy25(message,options={}){const client=createRowdyClient(options);const result=await client.chat(message,model.id);const reply=result.reply||result.text||'';return {...result,model:result.model||model.id,modelLabel:model.label,reply,preview:tradeoffPreview(reply)};}
export default chatWithRowdy25;
