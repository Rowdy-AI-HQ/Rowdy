
import {generateRowdyImage,listImageModels} from '../index.js';
// Run: node models/image-generation/examples/generate.js [model] [prompt]
export async function main(model=process.argv[2]||'rowdy-3.0',prompt=process.argv[3]||'a cinematic portrait of a fox in a misty forest, sharp focus, golden light'){console.log('Image models:',listImageModels().map(m=>m.model+' ('+m.steps+' steps)').join(', '));const r=await generateRowdyImage(prompt,model);console.log(r.label,'with',r.model,'via',r.baseModel);console.log('Download as',r.downloadFilename,'- data URL starts:',r.image.slice(0,30));return r;}
if(process.argv[1]&&process.argv[1].endsWith('generate.js'))main().catch(e=>{console.error(e.message);process.exitCode=1;});
