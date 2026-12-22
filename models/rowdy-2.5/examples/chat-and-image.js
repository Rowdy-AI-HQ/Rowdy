
import {chatWithRowdy25} from '../src/chat.js';
import {generateRowdy25Image} from '../image/generate.js';
// Run: node models/rowdy-2.5/examples/chat-and-image.js (live APIv3, APIv2 fallback, no keys)
export async function main(){const chat=await chatWithRowdy25("Compare solar vs wind for a small town, with trade-offs.");console.log('Rowdy 2.5 chat:',chat.reply);const image=await generateRowdy25Image("a detailed city skyline at dusk with dramatic clouds and reflections");console.log(image.label,'from',image.baseModel,'download as',image.downloadFilename);console.log('Image data URL starts:',image.image.slice(0,30));return {chat,image};}
if(process.argv[1]&&process.argv[1].endsWith('chat-and-image.js'))main().catch(e=>{console.error(e.message);process.exitCode=1;});
