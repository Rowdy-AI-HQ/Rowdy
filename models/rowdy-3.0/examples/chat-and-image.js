
import {chatWithRowdy30} from '../src/chat.js';
import {generateRowdy30Image} from '../image/generate.js';
// Run: node models/rowdy-3.0/examples/chat-and-image.js (live APIv3, APIv2 fallback, no keys)
export async function main(){const chat=await chatWithRowdy30("Explain recursion with verified working JavaScript code and edge cases.");console.log('Rowdy 3.0 chat:',chat.reply);const image=await generateRowdy30Image("a cinematic portrait of a fox in a misty forest, sharp focus, golden light");console.log(image.label,'from',image.baseModel,'download as',image.downloadFilename);console.log('Image data URL starts:',image.image.slice(0,30));return {chat,image};}
if(process.argv[1]&&process.argv[1].endsWith('chat-and-image.js'))main().catch(e=>{console.error(e.message);process.exitCode=1;});
