
import {chatWithRowdy20} from '../src/chat.js';
import {generateRowdy20Image} from '../image/generate.js';
// Run: node models/rowdy-2.0/examples/chat-and-image.js (live APIv3, APIv2 fallback, no keys)
export async function main(){const chat=await chatWithRowdy20("Make a 3-step plan to learn guitar.");console.log('Rowdy 2.0 chat:',chat.reply);const image=await generateRowdy20Image("a balanced photo of a mountain lake at sunrise with pine trees");console.log(image.label,'from',image.baseModel,'download as',image.downloadFilename);console.log('Image data URL starts:',image.image.slice(0,30));return {chat,image};}
if(process.argv[1]&&process.argv[1].endsWith('chat-and-image.js'))main().catch(e=>{console.error(e.message);process.exitCode=1;});
