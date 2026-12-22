
import {model} from '../index.js';
import {createRowdyClient} from '../../shared/client.js';
import {buildImagePrompt,imageStyleRule} from '../prompts/system.js';
export const imageConfig=Object.freeze({model:model.id,modelLabel:model.label,tier:model.tier,default:false,steps:4,baseModel:'@cf/black-forest-labs/flux-1-schnell',fallbackModel:'@cf/stabilityai/stable-diffusion-xl-base-1.0',endpoint:'/image',style:imageStyleRule,label:'AI-generated image'});
export function downloadFilename(ext='jpg'){return 'rowdy-rowdy-1.0-image.'+ext;}
export async function generateRowdy10Image(prompt,options={}){const client=createRowdyClient(options);const styled=options.rawPrompt?String(prompt||'').trim():buildImagePrompt(prompt);const result=await client.generateImage(styled,model.id);return {...result,model:result.model||model.id,modelLabel:model.label,steps:result.steps||imageConfig.steps,downloadFilename:downloadFilename()};}
export default generateRowdy10Image;
