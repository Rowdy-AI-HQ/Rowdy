
import {ROWDY_MODELS,DEFAULT_ROWDY_MODEL,resolveRowdyModel,listRowdyModels} from '../index.js';
export {ROWDY_MODELS,DEFAULT_ROWDY_MODEL,resolveRowdyModel,listRowdyModels};
export function getModelOrThrow(id){const f=Object.values(ROWDY_MODELS).find(m=>m.id===id);if(!f)throw new Error('unknown_model: '+id+' (valid: '+Object.keys(ROWDY_MODELS).join(', ')+')');return f;}
export function validateRegistry(){const p=[];if(Object.keys(ROWDY_MODELS).length!==5)p.push('expected 5 models');if(new Set(Object.keys(ROWDY_MODELS)).size!==5)p.push('duplicate ids');if(DEFAULT_ROWDY_MODEL!=='rowdy-3.0')p.push('Rowdy 3.0 must be default');if(new Set(Object.values(ROWDY_MODELS).map(m=>m.temperature)).size!==5)p.push('each tier needs its own temperature');if(Math.max(...Object.values(ROWDY_MODELS).map(m=>m.maxTokens))!==ROWDY_MODELS['rowdy-3.0'].maxTokens)p.push('Rowdy 3.0 must have largest max tokens');return {ok:p.length===0,problems:p,count:Object.keys(ROWDY_MODELS).length,defaultModel:DEFAULT_ROWDY_MODEL};}
export default validateRegistry;
