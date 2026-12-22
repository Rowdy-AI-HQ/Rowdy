
import {RowdyApiError,assertImageResult} from './errors.js';
export const APIV3_BASE_URL='https://apiv3.areturns13.workers.dev';
export const APIV2_BASE_URL='https://apiv2.areturns13.workers.dev';
export const DEFAULT_BASES=[APIV3_BASE_URL,APIV2_BASE_URL];
export function createRowdyClient(options={}){
 const bases=options.bases||DEFAULT_BASES;const fetchImpl=options.fetchImpl||globalThis.fetch;
 if(typeof fetchImpl!=='function')throw new RowdyApiError('No fetch implementation available.',{code:'no_fetch'});
 async function post(path,body){let last=null;for(const base of bases){try{
  const r=await fetchImpl(base.replace(/\/$/,'')+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
  const data=await r.json().catch(()=>({}));
  if(r.ok)return {...data,baseUrl:base};
  last=new RowdyApiError(data.error||data.note||('HTTP '+r.status),{status:r.status,code:data.code||data.error||'http_error',baseUrl:base});
  if(r.status===400)throw last;
 }catch(e){if(e instanceof RowdyApiError&&e.status===400)throw e;last=e;}}
 throw last||new RowdyApiError('All Rowdy API bases failed.',{code:'all_bases_failed'});}
 return {bases,
  chat(message,model='rowdy-3.0'){if(!String(message||'').trim())return Promise.reject(new RowdyApiError('message_required',{code:'message_required'}));return post('/chat',{message:String(message),model});},
  async generateImage(prompt,model='rowdy-3.0'){if(!String(prompt||'').trim())throw new RowdyApiError('prompt_required',{code:'prompt_required'});return assertImageResult(await post('/image',{prompt:String(prompt).slice(0,1000),model}),model);},
  async models(){for(const base of bases){try{const r=await fetchImpl(base.replace(/\/$/,'')+'/models');if(r.ok)return r.json();}catch(e){}}throw new RowdyApiError('Could not load /models.',{code:'models_unavailable'});}};
}
export const rowdyClient=createRowdyClient();
