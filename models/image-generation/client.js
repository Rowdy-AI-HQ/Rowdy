
// Browser-safe image client shared by Rowdy-Website and palmAi. Posts
// {prompt, model} to APIv3 /image first, then APIv2 /image. Workers AI
// flux-1-schnell runs server-side in APIv2 via its AI binding; no keys in
// page code. Failures throw; no fake image is ever returned.
export const IMAGE_BASES=['https://apiv3.areturns13.workers.dev','https://apiv2.areturns13.workers.dev'];
export const IMAGE_MODELS=['rowdy-1.0','rowdy-1.5','rowdy-2.0','rowdy-2.5','rowdy-3.0'];
export const DEFAULT_IMAGE_MODEL='rowdy-3.0';
export function resolveImageModel(id){return IMAGE_MODELS.includes(id)?id:DEFAULT_IMAGE_MODEL;}
export async function generateImage(prompt,model=DEFAULT_IMAGE_MODEL,options={}){const clean=String(prompt||'').trim().slice(0,1000);if(!clean)throw new Error('prompt_required');const tier=resolveImageModel(model);const fetchImpl=options.fetchImpl||globalThis.fetch;const bases=options.bases||IMAGE_BASES;let last=null;
 for(const base of bases){try{const r=await fetchImpl(base.replace(/\/$/,'')+'/image',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({prompt:clean,model:tier})});const data=await r.json().catch(()=>({}));
  if(r.ok&&typeof data.image==='string'&&data.image.startsWith('data:image/'))return {...data,label:data.label||'AI-generated image',model:data.model||tier,baseUrl:base};
  last=new Error(data.error||data.note||('HTTP '+r.status));if(r.status===400)throw last;}catch(e){last=e;}}
 throw last||new Error('image_generation_failed');}
export function downloadImage(result,doc=globalThis.document){if(!result||!result.image)throw new Error('no_image_to_download');const filename=result.downloadFilename||('rowdy-'+(result.model||DEFAULT_IMAGE_MODEL)+'-image.jpg');if(!doc||typeof doc.createElement!=='function')return {filename,href:result.image,downloaded:false};const a=doc.createElement('a');a.href=result.image;a.download=filename;a.click();return {filename,href:result.image,downloaded:true};}
export default generateImage;
