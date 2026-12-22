
import {chatWithRowdy15} from '../src/chat.js';
import {generateRowdy15Image} from '../image/generate.js';
// Run: node models/rowdy-1.5/examples/chat-and-image.js (live APIv3, APIv2 fallback, no keys)
export async function main(){const chat=await chatWithRowdy15("Why is the sky blue? Give an example.");console.log('Rowdy 1.5 chat:',chat.reply);const image=await generateRowdy15Image("a friendly robot watering plants in a sunny kitchen");console.log(image.label,'from',image.baseModel,'download as',image.downloadFilename);console.log('Image data URL starts:',image.image.slice(0,30));return {chat,image};}
if(process.argv[1]&&process.argv[1].endsWith('chat-and-image.js'))main().catch(e=>{console.error(e.message);process.exitCode=1;});
