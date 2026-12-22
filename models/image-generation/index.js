// Connected to all five model folders: each tier image/generate.js client
// and config is registered here; generateRowdyImage routes to the chosen
// tier (Rowdy 3.0 highest/best/default). Shared APIv2 POST /image runs
// Workers AI flux-1-schnell via the AI binding (SDXL fallback); results
// are labeled AI-generated.
import {generateRowdy10Image,imageConfig as imageConfig10} from '../rowdy-1.0/image/generate.js';
import {generateRowdy15Image,imageConfig as imageConfig15} from '../rowdy-1.5/image/generate.js';
import {generateRowdy20Image,imageConfig as imageConfig20} from '../rowdy-2.0/image/generate.js';
import {generateRowdy25Image,imageConfig as imageConfig25} from '../rowdy-2.5/image/generate.js';
import {generateRowdy30Image,imageConfig as imageConfig30} from '../rowdy-3.0/image/generate.js';
export const IMAGE_GENERATORS=Object.freeze({
 'rowdy-1.0':{generate:generateRowdy10Image,config:imageConfig10},
 'rowdy-1.5':{generate:generateRowdy15Image,config:imageConfig15},
 'rowdy-2.0':{generate:generateRowdy20Image,config:imageConfig20},
 'rowdy-2.5':{generate:generateRowdy25Image,config:imageConfig25},
 'rowdy-3.0':{generate:generateRowdy30Image,config:imageConfig30},
});
export const DEFAULT_IMAGE_MODEL='rowdy-3.0';
export function listImageModels(){return Object.values(IMAGE_GENERATORS).map(e=>({...e.config}));}
export function resolveImageModel(id){return Object.prototype.hasOwnProperty.call(IMAGE_GENERATORS,id)?id:DEFAULT_IMAGE_MODEL;}
export async function generateRowdyImage(prompt,model=DEFAULT_IMAGE_MODEL,options={}){const tier=resolveImageModel(model);const r=await IMAGE_GENERATORS[tier].generate(prompt,options);return {...r,label:r.label||'AI-generated image',model:r.model||tier};}
export {generateImage,downloadImage} from './client.js';
export default generateRowdyImage;
