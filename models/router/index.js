
import {createRowdyClient} from '../shared/client.js';
import {generateRowdyImage} from '../image-generation/index.js';
export const VALID_MODELS=['rowdy-1.0','rowdy-1.5','rowdy-2.0','rowdy-2.5','rowdy-3.0'];
export function routeModel(req={}){if(VALID_MODELS.includes(req.model))return req.model;const t=String(req.prompt||req.message||'').toLowerCase();const c=String(req.complexity||'').toLowerCase();
 if(req.quality==='best'||c==='high'||/\b(code|debug|prove|research|verify|architecture)\b/.test(t))return 'rowdy-3.0';
 if(c==='advanced'||/\b(compare|trade-?off|strategy|analyze|analyse)\b/.test(t))return 'rowdy-2.5';
 if(c==='medium'||/\b(plan|steps|how do i|how to)\b/.test(t))return 'rowdy-2.0';
 if(c==='simple'||(t&&t.length<=40&&/\b(what is|define|when|where|who)\b/.test(t)))return 'rowdy-1.0';
 if(c==='everyday')return 'rowdy-1.5';return 'rowdy-3.0';}
export async function routeChat(req={},options={}){const model=routeModel(req);const r=await createRowdyClient(options).chat(req.message||req.prompt||'',model);return {...r,model:r.model||model,routedModel:model};}
export async function routeImage(req={},options={}){const model=routeModel({...req,task:'image'});const r=await generateRowdyImage(req.prompt||'',model,options);return {...r,routedModel:model};}
export default routeModel;
