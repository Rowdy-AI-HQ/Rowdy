// Generates real folders/files for all five Rowdy tiers plus models/ root
// (registry, router, shared, image, image-generation, tests). Each tier has
// its own parameters, prompt rules, image steps, voice settings, reply
// shaping and tests. Honest note: all tiers share the same base Workers AI;
// they differ by system prompt, temperature, max tokens and image steps.
// Rowdy 3.0 is highest/best/default.
import { mkdirSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
const MODELS = [
 {id:'rowdy-1.0',label:'Rowdy 1.0',s:'10',tier:1,temp:0.2,tok:256,steps:4,rate:1.08,pitch:1.05,chars:280,style:'fast, brief, simple: 1-3 short sentences, plain words, no preamble',img:'clean simple composition, bold shapes, minimal detail',focus:'quick facts, short definitions, one-line help',ex:'What is photosynthesis?',iex:'a simple red apple on a white background',post:'briefPreview',body:"return String(text||'').split(/(?<=[.!?])\\s+/).filter(Boolean).slice(0,3).join(' ').trim();"},
 {id:'rowdy-1.5',label:'Rowdy 1.5',s:'15',tier:2,temp:0.4,tok:384,steps:4,rate:1.02,pitch:1,chars:520,style:'everyday friendly: answer, one short explanation, one concrete example',img:'friendly everyday scene, warm light, clear subject',focus:'homework help and everyday questions with examples',ex:'Why is the sky blue? Give an example.',iex:'a friendly robot watering plants in a sunny kitchen',post:'examplePreview',body:"const c=String(text||'').trim();return /example/i.test(c)?c:c+' (Example available on request.)';"},
 {id:'rowdy-2.0',label:'Rowdy 2.0',s:'20',tier:3,temp:0.6,tok:512,steps:6,rate:0.98,pitch:0.98,chars:800,style:'balanced and structured: headings or bullets, practical steps, one example',img:'balanced composition, natural colors, moderate detail',focus:'plans, comparisons, how-to guides, structured summaries',ex:'Make a 3-step plan to learn guitar.',iex:'a balanced photo of a mountain lake at sunrise with pine trees',post:'structuredPreview',body:"return String(text||'').split('\\n').map(l=>l.trim()).filter(Boolean).slice(0,8).join('\\n');"},
 {id:'rowdy-2.5',label:'Rowdy 2.5',s:'25',tier:4,temp:0.75,tok:768,steps:8,rate:0.95,pitch:0.95,chars:1100,style:'advanced and thorough: reasoning, trade-offs, caveats, when each option wins',img:'rich detail, dramatic lighting, layered background',focus:'deep comparisons, strategy and trade-off analysis',ex:'Compare solar vs wind for a small town, with trade-offs.',iex:'a detailed city skyline at dusk with dramatic clouds and reflections',post:'tradeoffPreview',body:"const c=String(text||'').trim();return /trade-?off|caveat|however/i.test(c)?c:c+' Trade-offs and caveats should be checked for your case.';"},
 {id:'rowdy-3.0',label:'Rowdy 3.0',s:'30',tier:5,temp:0.65,tok:1024,steps:8,rate:0.93,pitch:0.92,chars:1500,def:true,style:'highest/best/default: direct answer first, deep analysis, verify facts and numbers, edge cases, complete working code when asked',img:'highest quality, sharp focus, cinematic light, fine detail',focus:'hard problems, code, verification, final-quality drafts',ex:'Explain recursion with verified working JavaScript code and edge cases.',iex:'a cinematic portrait of a fox in a misty forest, sharp focus, golden light',post:'verifiedPreview',body:"const c=String(text||'').trim();const checks=[];if(!c)checks.push('empty reply');if(/as an ai/i.test(c))checks.push('remove filler');return {text:c,verified:checks.length===0,checks};"},
];
let written=0;
function write(p,c){mkdirSync(dirname(p),{recursive:true});writeFileSync(p,c.endsWith('\n')?c:c+'\n');written++;}
const J=v=>JSON.stringify(v,null,2);
write('models/shared/errors.js',`
export class RowdyApiError extends Error{constructor(m,d={}){super(m);this.name='RowdyApiError';this.status=d.status||0;this.code=d.code||'rowdy_api_error';this.baseUrl=d.baseUrl||'';}}
export function assertImageResult(data,model){if(!data||typeof data.image!=='string'||!data.image.startsWith('data:image/'))throw new RowdyApiError('Image generation returned no real image; no fake image is shown.',{code:'no_image_returned'});return {...data,label:data.label||'AI-generated image',model:data.model||model};}
`);
write('models/shared/client.js',`
import {RowdyApiError,assertImageResult} from './errors.js';
export const APIV3_BASE_URL='https://apiv3.areturns13.workers.dev';
export const APIV2_BASE_URL='https://apiv2.areturns13.workers.dev';
export const DEFAULT_BASES=[APIV3_BASE_URL,APIV2_BASE_URL];
export function createRowdyClient(options={}){
 const bases=options.bases||DEFAULT_BASES;const fetchImpl=options.fetchImpl||globalThis.fetch;
 if(typeof fetchImpl!=='function')throw new RowdyApiError('No fetch implementation available.',{code:'no_fetch'});
 async function post(path,body){let last=null;for(const base of bases){try{
  const r=await fetchImpl(base.replace(/\\/$/,'')+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
  const data=await r.json().catch(()=>({}));
  if(r.ok)return {...data,baseUrl:base};
  last=new RowdyApiError(data.error||data.note||('HTTP '+r.status),{status:r.status,code:data.code||data.error||'http_error',baseUrl:base});
  if(r.status===400)throw last;
 }catch(e){if(e instanceof RowdyApiError&&e.status===400)throw e;last=e;}}
 throw last||new RowdyApiError('All Rowdy API bases failed.',{code:'all_bases_failed'});}
 return {bases,
  chat(message,model='rowdy-3.0'){if(!String(message||'').trim())return Promise.reject(new RowdyApiError('message_required',{code:'message_required'}));return post('/chat',{message:String(message),model});},
  async generateImage(prompt,model='rowdy-3.0'){if(!String(prompt||'').trim())throw new RowdyApiError('prompt_required',{code:'prompt_required'});return assertImageResult(await post('/image',{prompt:String(prompt).slice(0,1000),model}),model);},
  async models(){for(const base of bases){try{const r=await fetchImpl(base.replace(/\\/$/,'')+'/models');if(r.ok)return r.json();}catch(e){}}throw new RowdyApiError('Could not load /models.',{code:'models_unavailable'});}};
}
export const rowdyClient=createRowdyClient();
`);
write('models/shared/README.md','# models/shared\n\nShared client for every Rowdy tier and the websites. client.js posts chat to APIv3 first, then APIv2 (POST /chat {message, model}), and images to POST /image {prompt, model}. errors.js refuses anything that is not a real data:image/ result, so no fake image is shown. No API keys here; the Workers AI binding stays server-side in APIv2.\n');
for(const m of MODELS){const d='models/'+m.id;
 write(d+'/config/model.json',J({id:m.id,label:m.label,tier:m.tier,default:!!m.def,highestBest:!!m.def,temperature:m.temp,maxTokens:m.tok,style:m.style,focus:m.focus,chat:{endpoint:'/chat',bases:['https://apiv3.areturns13.workers.dev','https://apiv2.areturns13.workers.dev']},image:{endpoint:'/image',baseModel:'@cf/black-forest-labs/flux-1-schnell',fallbackModel:'@cf/stabilityai/stable-diffusion-xl-base-1.0',steps:m.steps,style:m.img,label:'AI-generated image'},voice:{rate:m.rate,pitch:m.pitch,maxSpeechChars:m.chars,lang:'en-US'},honesty:'Same base Workers AI as every Rowdy tier; differs by system prompt, temperature, max tokens and image steps.'}));
 write(d+'/prompts/system.js',`
import {model} from '../index.js';
export const systemPrompt=model.systemPrompt;
export const styleRule=${JSON.stringify(m.style)};
export const imageStyleRule=${JSON.stringify(m.img)};
export function buildChatPrompt(u){return 'Answer as ${m.label} (${m.style}). User: '+String(u||'').trim();}
export function buildImagePrompt(p){const c=String(p||'').trim().replace(/\\s+/g,' ');if(!c)throw new Error('prompt_required');return c+', '+imageStyleRule;}
export default systemPrompt;
`);
 write(d+'/src/chat.js',`
import {model,chatOptions} from '../index.js';
import {createRowdyClient} from '../../shared/client.js';
import {buildChatPrompt} from '../prompts/system.js';
export {model,chatOptions,buildChatPrompt};
export function ${m.post}(text){${m.body}}
export async function chatWithRowdy${m.s}(message,options={}){const client=createRowdyClient(options);const result=await client.chat(message,model.id);const reply=result.reply||result.text||'';return {...result,model:result.model||model.id,modelLabel:model.label,reply,preview:${m.post}(reply)};}
export default chatWithRowdy${m.s};
`);
 write(d+'/image/generate.js',`
import {model} from '../index.js';
import {createRowdyClient} from '../../shared/client.js';
import {buildImagePrompt,imageStyleRule} from '../prompts/system.js';
export const imageConfig=Object.freeze({model:model.id,modelLabel:model.label,tier:model.tier,default:${!!m.def},steps:${m.steps},baseModel:'@cf/black-forest-labs/flux-1-schnell',fallbackModel:'@cf/stabilityai/stable-diffusion-xl-base-1.0',endpoint:'/image',style:imageStyleRule,label:'AI-generated image'});
export function downloadFilename(ext='jpg'){return 'rowdy-${m.id}-image.'+ext;}
export async function generateRowdy${m.s}Image(prompt,options={}){const client=createRowdyClient(options);const styled=options.rawPrompt?String(prompt||'').trim():buildImagePrompt(prompt);const result=await client.generateImage(styled,model.id);return {...result,model:result.model||model.id,modelLabel:model.label,steps:result.steps||imageConfig.steps,downloadFilename:downloadFilename()};}
export default generateRowdy${m.s}Image;
`);
 write(d+'/voice/voice.js',`
export const voiceConfig=Object.freeze({model:'${m.id}',label:'${m.label}',rate:${m.rate},pitch:${m.pitch},lang:'en-US',maxSpeechChars:${m.chars}});
export function prepareSpeechText(text){const clean=String(text||'').replace(/[#>*_]/g,'').replace(/\\s+/g,' ').trim();return clean.length>voiceConfig.maxSpeechChars?clean.slice(0,voiceConfig.maxSpeechChars).trim()+'…':clean;}
export function speakRowdy${m.s}(text,synth=globalThis.speechSynthesis){const spoken=prepareSpeechText(text);if(!synth||typeof synth.speak!=='function'||typeof globalThis.SpeechSynthesisUtterance!=='function')return {spoken:false,reason:'speech_synthesis_unavailable',text:spoken,config:voiceConfig};const u=new globalThis.SpeechSynthesisUtterance(spoken);u.rate=voiceConfig.rate;u.pitch=voiceConfig.pitch;u.lang=voiceConfig.lang;synth.speak(u);return {spoken:true,text:spoken,config:voiceConfig};}
export default speakRowdy${m.s};
`);
 write(d+'/tests/model.test.js',`
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {model} from '../index.js';
import {chatWithRowdy${m.s},${m.post}} from '../src/chat.js';
import {generateRowdy${m.s}Image,imageConfig,downloadFilename} from '../image/generate.js';
import {buildChatPrompt,buildImagePrompt,styleRule} from '../prompts/system.js';
import {prepareSpeechText,speakRowdy${m.s},voiceConfig} from '../voice/voice.js';
const config=JSON.parse(readFileSync(new URL('../config/model.json',import.meta.url),'utf8'));
test('${m.label} config matches definition',()=>{assert.equal(model.id,'${m.id}');assert.equal(model.temperature,${m.temp});assert.equal(model.maxTokens,${m.tok});assert.equal(config.temperature,model.temperature);assert.equal(config.maxTokens,model.maxTokens);assert.equal(config.image.steps,${m.steps});assert.equal(imageConfig.steps,${m.steps});assert.equal(voiceConfig.rate,${m.rate});});
test('${m.label} prompts carry its style',()=>{assert.ok(styleRule.length>10);assert.match(buildChatPrompt('hello'),/${m.label}/);assert.match(buildImagePrompt('a cat'),/a cat/);assert.throws(()=>buildImagePrompt('  '),/prompt_required/);});
test('${m.label} chat posts ${m.id}',async()=>{let sent;const fetchImpl=async(url,init)=>{sent={url,body:JSON.parse(init.body)};return {ok:true,json:async()=>({reply:'One. Two. Three. Four.',model:'${m.id}',baseModel:'test-base'})};};const r=await chatWithRowdy${m.s}('hi',{fetchImpl,bases:['https://example.test']});assert.equal(sent.body.model,'${m.id}');assert.equal(r.model,'${m.id}');assert.ok(r.preview);assert.ok(${m.post}('One. Two.'));});
test('${m.label} image posts ${m.id}, labeled AI-generated',async()=>{let sent;const fetchImpl=async(url,init)=>{sent={url,body:JSON.parse(init.body)};return {ok:true,json:async()=>({image:'data:image/jpeg;base64,AAAA',label:'AI-generated image',model:'${m.id}',baseModel:'@cf/black-forest-labs/flux-1-schnell',steps:${m.steps}})};};const r=await generateRowdy${m.s}Image('${m.iex}',{fetchImpl,bases:['https://example.test']});assert.match(sent.url,/\\/image$/);assert.equal(sent.body.model,'${m.id}');assert.equal(r.label,'AI-generated image');assert.equal(r.downloadFilename,downloadFilename());});
test('${m.label} voice is honest when unsupported',()=>{assert.equal(prepareSpeechText('# Hello   world'),'Hello world');assert.equal(speakRowdy${m.s}('hello',null).spoken,false);});
`);
 write(d+'/examples/chat-and-image.js',`
import {chatWithRowdy${m.s}} from '../src/chat.js';
import {generateRowdy${m.s}Image} from '../image/generate.js';
// Run: node models/${m.id}/examples/chat-and-image.js (live APIv3, APIv2 fallback, no keys)
export async function main(){const chat=await chatWithRowdy${m.s}(${JSON.stringify(m.ex)});console.log('${m.label} chat:',chat.reply);const image=await generateRowdy${m.s}Image(${JSON.stringify(m.iex)});console.log(image.label,'from',image.baseModel,'download as',image.downloadFilename);console.log('Image data URL starts:',image.image.slice(0,30));return {chat,image};}
if(process.argv[1]&&process.argv[1].endsWith('chat-and-image.js'))main().catch(e=>{console.error(e.message);process.exitCode=1;});
`);
 write(d+'/docs/MODEL.md','# '+m.label+' ('+m.id+')'+(m.def?' — highest/best, default':'')+'\n\n- Tier '+m.tier+' of 5'+(m.def?' (highest/best, default everywhere)':'')+'\n- Temperature '+m.temp+', max tokens '+m.tok+'\n- Style: '+m.style+'\n- Best for: '+m.focus+'\n- Image: Workers AI @cf/black-forest-labs/flux-1-schnell via APIv2 POST /image, '+m.steps+' steps, style: '+m.img+'\n- Voice: rate '+m.rate+', pitch '+m.pitch+', up to '+m.chars+' spoken characters\n\nHonest note: '+m.label+' shares the same base Workers AI as every Rowdy tier; not separately trained weights. It differs by system prompt, temperature, max tokens and image steps.\n\nFolders: src/chat.js (chatWithRowdy'+m.s+' + '+m.post+'), config/model.json, prompts/system.js, image/generate.js (generateRowdy'+m.s+'Image), voice/voice.js (speakRowdy'+m.s+'), tests/model.test.js, examples/chat-and-image.js, docs/MODEL.md.\n\nUse: POST https://apiv2.areturns13.workers.dev/chat {"message":"'+m.ex+'","model":"'+m.id+'"} or pick '+m.label+' in the Rowdy-Website / palmAi picker. Image: POST /image {"prompt":"'+m.iex+'","model":"'+m.id+'"}; result is labeled AI-generated and downloadable. Connected to models/image-generation/, which routes images to all five tiers.\n');
 write(d+'/README.md','# '+m.label+' ('+m.id+')'+(m.def?' — highest/best (default)':'')+'\n\n'+m.style[0].toUpperCase()+m.style.slice(1)+'. Best for '+m.focus+'. Temperature '+m.temp+', max tokens '+m.tok+', image steps '+m.steps+'.\n\nHonest note: same base Workers AI as every Rowdy tier; differs by system prompt, temperature, max tokens and image steps.\n\nFolders: [src/](src/chat.js) chat · [config/](config/model.json) parameters · [prompts/](prompts/system.js) prompt builders · [image/](image/generate.js) image client · [voice/](voice/voice.js) speech · [tests/](tests/model.test.js) · [examples/](examples/chat-and-image.js) · [docs/](docs/MODEL.md). Images also route through [models/image-generation/](../image-generation/README.md).\n');
}
write('models/registry/models.json',J({defaultModel:'rowdy-3.0',honesty:'All five tiers share the same base Workers AI; they differ by system prompt, temperature, max tokens and image steps.',models:MODELS.map(m=>({id:m.id,label:m.label,tier:m.tier,temperature:m.temp,maxTokens:m.tok,imageSteps:m.steps,default:!!m.def,folder:'models/'+m.id}))}));
write('models/registry/index.js',`
import {ROWDY_MODELS,DEFAULT_ROWDY_MODEL,resolveRowdyModel,listRowdyModels} from '../index.js';
export {ROWDY_MODELS,DEFAULT_ROWDY_MODEL,resolveRowdyModel,listRowdyModels};
export function getModelOrThrow(id){const f=Object.values(ROWDY_MODELS).find(m=>m.id===id);if(!f)throw new Error('unknown_model: '+id+' (valid: '+Object.keys(ROWDY_MODELS).join(', ')+')');return f;}
export function validateRegistry(){const p=[];if(Object.keys(ROWDY_MODELS).length!==5)p.push('expected 5 models');if(new Set(Object.keys(ROWDY_MODELS)).size!==5)p.push('duplicate ids');if(DEFAULT_ROWDY_MODEL!=='rowdy-3.0')p.push('Rowdy 3.0 must be default');if(new Set(Object.values(ROWDY_MODELS).map(m=>m.temperature)).size!==5)p.push('each tier needs its own temperature');if(Math.max(...Object.values(ROWDY_MODELS).map(m=>m.maxTokens))!==ROWDY_MODELS['rowdy-3.0'].maxTokens)p.push('Rowdy 3.0 must have largest max tokens');return {ok:p.length===0,problems:p,count:Object.keys(ROWDY_MODELS).length,defaultModel:DEFAULT_ROWDY_MODEL};}
export default validateRegistry;
`);
write('models/registry/README.md','# models/registry\n\nCatalog (models.json) plus validation/lookup helpers (getModelOrThrow, validateRegistry, re-exports from models/index.js). Rowdy 3.0 is highest/best/default.\n');
write('models/router/index.js',`
import {createRowdyClient} from '../shared/client.js';
import {generateRowdyImage} from '../image-generation/index.js';
export const VALID_MODELS=['rowdy-1.0','rowdy-1.5','rowdy-2.0','rowdy-2.5','rowdy-3.0'];
export function routeModel(req={}){if(VALID_MODELS.includes(req.model))return req.model;const t=String(req.prompt||req.message||'').toLowerCase();const c=String(req.complexity||'').toLowerCase();
 if(req.quality==='best'||c==='high'||/\\b(code|debug|prove|research|verify|architecture)\\b/.test(t))return 'rowdy-3.0';
 if(c==='advanced'||/\\b(compare|trade-?off|strategy|analyze|analyse)\\b/.test(t))return 'rowdy-2.5';
 if(c==='medium'||/\\b(plan|steps|how do i|how to)\\b/.test(t))return 'rowdy-2.0';
 if(c==='simple'||(t&&t.length<=40&&/\\b(what is|define|when|where|who)\\b/.test(t)))return 'rowdy-1.0';
 if(c==='everyday')return 'rowdy-1.5';return 'rowdy-3.0';}
export async function routeChat(req={},options={}){const model=routeModel(req);const r=await createRowdyClient(options).chat(req.message||req.prompt||'',model);return {...r,model:r.model||model,routedModel:model};}
export async function routeImage(req={},options={}){const model=routeModel({...req,task:'image'});const r=await generateRowdyImage(req.prompt||'',model,options);return {...r,routedModel:model};}
export default routeModel;
`);
write('models/router/README.md','# models/router\n\nExplicit valid model wins; best/high/code/research/verify goes to Rowdy 3.0; comparisons/strategy 2.5; plans/how-tos 2.0; short simple facts 1.0; everyday 1.5; uncertain defaults to Rowdy 3.0 (highest/best). routeChat and routeImage run the routed request.\n');
write('models/image-generation/client.js',`
// Browser-safe image client shared by Rowdy-Website and palmAi. Posts
// {prompt, model} to APIv3 /image first, then APIv2 /image. Workers AI
// flux-1-schnell runs server-side in APIv2 via its AI binding; no keys in
// page code. Failures throw; no fake image is ever returned.
export const IMAGE_BASES=['https://apiv3.areturns13.workers.dev','https://apiv2.areturns13.workers.dev'];
export const IMAGE_MODELS=['rowdy-1.0','rowdy-1.5','rowdy-2.0','rowdy-2.5','rowdy-3.0'];
export const DEFAULT_IMAGE_MODEL='rowdy-3.0';
export function resolveImageModel(id){return IMAGE_MODELS.includes(id)?id:DEFAULT_IMAGE_MODEL;}
export async function generateImage(prompt,model=DEFAULT_IMAGE_MODEL,options={}){const clean=String(prompt||'').trim().slice(0,1000);if(!clean)throw new Error('prompt_required');const tier=resolveImageModel(model);const fetchImpl=options.fetchImpl||globalThis.fetch;const bases=options.bases||IMAGE_BASES;let last=null;
 for(const base of bases){try{const r=await fetchImpl(base.replace(/\\/$/,'')+'/image',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({prompt:clean,model:tier})});const data=await r.json().catch(()=>({}));
  if(r.ok&&typeof data.image==='string'&&data.image.startsWith('data:image/'))return {...data,label:data.label||'AI-generated image',model:data.model||tier,baseUrl:base};
  last=new Error(data.error||data.note||('HTTP '+r.status));if(r.status===400)throw last;}catch(e){last=e;}}
 throw last||new Error('image_generation_failed');}
export function downloadImage(result,doc=globalThis.document){if(!result||!result.image)throw new Error('no_image_to_download');const filename=result.downloadFilename||('rowdy-'+(result.model||DEFAULT_IMAGE_MODEL)+'-image.jpg');if(!doc||typeof doc.createElement!=='function')return {filename,href:result.image,downloaded:false};const a=doc.createElement('a');a.href=result.image;a.download=filename;a.click();return {filename,href:result.image,downloaded:true};}
export default generateImage;
`);
const imports=MODELS.map(m=>"import {generateRowdy"+m.s+"Image,imageConfig as imageConfig"+m.s+"} from '../"+m.id+"/image/generate.js';").join('\n');
const map=MODELS.map(m=>" '"+m.id+"':{generate:generateRowdy"+m.s+"Image,config:imageConfig"+m.s+'},').join('\n');
write('models/image-generation/index.js','// Connected to all five model folders: each tier image/generate.js client\n// and config is registered here; generateRowdyImage routes to the chosen\n// tier (Rowdy 3.0 highest/best/default). Shared APIv2 POST /image runs\n// Workers AI flux-1-schnell via the AI binding (SDXL fallback); results\n// are labeled AI-generated.\n'+imports+`
export const IMAGE_GENERATORS=Object.freeze({
${map}
});
export const DEFAULT_IMAGE_MODEL='rowdy-3.0';
export function listImageModels(){return Object.values(IMAGE_GENERATORS).map(e=>({...e.config}));}
export function resolveImageModel(id){return Object.prototype.hasOwnProperty.call(IMAGE_GENERATORS,id)?id:DEFAULT_IMAGE_MODEL;}
export async function generateRowdyImage(prompt,model=DEFAULT_IMAGE_MODEL,options={}){const tier=resolveImageModel(model);const r=await IMAGE_GENERATORS[tier].generate(prompt,options);return {...r,label:r.label||'AI-generated image',model:r.model||tier};}
export {generateImage,downloadImage} from './client.js';
export default generateRowdyImage;
`);
write('models/image-generation/config.json',J({defaultModel:'rowdy-3.0',endpoint:'/image',bases:['https://apiv3.areturns13.workers.dev','https://apiv2.areturns13.workers.dev'],baseModel:'@cf/black-forest-labs/flux-1-schnell',fallbackModel:'@cf/stabilityai/stable-diffusion-xl-base-1.0',label:'AI-generated image',models:MODELS.map(m=>({id:m.id,label:m.label,steps:m.steps,style:m.img,client:'models/'+m.id+'/image/generate.js',default:!!m.def})),websites:['Rowdy-Website model picker + image form','Card-a-Rowt palmAi model picker + image form'],honesty:'Real Workers AI output only; failures return an error and no fake image. No keys in any page.'}));
write('models/image-generation/README.md','# models/image-generation\n\nConnected to all five model folders. Each tier keeps its own client/config in models/rowdy-*/image/generate.js (steps 1.0=4, 1.5=4, 2.0=6, 2.5=8, 3.0=8); index.js registers all five in IMAGE_GENERATORS. generateRowdyImage(prompt, model) routes to the tier; Rowdy 3.0 highest/best/default.\n\nShared APIv2 POST /image {prompt, model} (APIv3 gateway first, APIv2 fallback) runs Workers AI @cf/black-forest-labs/flux-1-schnell through its AI binding (SDXL fallback) and returns a labeled AI-generated image. Failures are honest errors, no fake image, no keys in pages. client.js is the browser client the websites use (picker + image form + download). config.json summarizes it; tests/ and examples/ cover it.\n');
write('models/image-generation/tests/image-generation.test.js',`
import test from 'node:test';import assert from 'node:assert/strict';
import {IMAGE_GENERATORS,DEFAULT_IMAGE_MODEL,listImageModels,resolveImageModel,generateRowdyImage} from '../index.js';
import {generateImage,downloadImage} from '../client.js';
test('connected to all five model folders',()=>{assert.deepEqual(Object.keys(IMAGE_GENERATORS),['rowdy-1.0','rowdy-1.5','rowdy-2.0','rowdy-2.5','rowdy-3.0']);assert.equal(DEFAULT_IMAGE_MODEL,'rowdy-3.0');assert.equal(resolveImageModel('nope'),'rowdy-3.0');const l=listImageModels();assert.equal(l.length,5);assert.equal(l[4].default,true);assert.equal(l[4].steps,8);assert.equal(l[0].steps,4);});
test('routes to chosen tier',async()=>{let sent;const fetchImpl=async(u,i)=>{sent=JSON.parse(i.body);return {ok:true,json:async()=>({image:'data:image/jpeg;base64,AAAA',label:'AI-generated image',model:sent.model,baseModel:'@cf/black-forest-labs/flux-1-schnell'})};};const r=await generateRowdyImage('a fox','rowdy-2.0',{fetchImpl,bases:['https://example.test']});assert.equal(sent.model,'rowdy-2.0');assert.equal(r.label,'AI-generated image');});
test('browser client defaults 3.0, never fakes',async()=>{let sent;const ok=async(u,i)=>{sent=JSON.parse(i.body);return {ok:true,json:async()=>({image:'data:image/jpeg;base64,AAAA',model:sent.model})};};const r=await generateImage('a cat',undefined,{fetchImpl:ok,bases:['https://example.test']});assert.equal(sent.model,'rowdy-3.0');assert.equal(downloadImage(r,null).filename,'rowdy-rowdy-3.0-image.jpg');const fail=async()=>({ok:false,status:502,json:async()=>({error:'image_generation_failed'})});await assert.rejects(()=>generateImage('a cat','rowdy-3.0',{fetchImpl:fail,bases:['https://example.test']}));});
`);
write('models/image-generation/examples/generate.js',`
import {generateRowdyImage,listImageModels} from '../index.js';
// Run: node models/image-generation/examples/generate.js [model] [prompt]
export async function main(model=process.argv[2]||'rowdy-3.0',prompt=process.argv[3]||'a cinematic portrait of a fox in a misty forest, sharp focus, golden light'){console.log('Image models:',listImageModels().map(m=>m.model+' ('+m.steps+' steps)').join(', '));const r=await generateRowdyImage(prompt,model);console.log(r.label,'with',r.model,'via',r.baseModel);console.log('Download as',r.downloadFilename,'- data URL starts:',r.image.slice(0,30));return r;}
if(process.argv[1]&&process.argv[1].endsWith('generate.js'))main().catch(e=>{console.error(e.message);process.exitCode=1;});
`);
write('models/image/index.js',"// Re-export: image generation lives in ../image-generation, connected to all five model folders.\nexport * from '../image-generation/index.js';\nimport generateRowdyImage from '../image-generation/index.js';\nexport default generateRowdyImage;\n");
write('models/tests/models.test.js',`
import test from 'node:test';import assert from 'node:assert/strict';import {existsSync,readFileSync} from 'node:fs';
import {ROWDY_MODELS,DEFAULT_ROWDY_MODEL} from '../index.js';
import {validateRegistry,getModelOrThrow} from '../registry/index.js';
import {IMAGE_GENERATORS} from '../image-generation/index.js';
const SUB=['src/chat.js','config/model.json','prompts/system.js','image/generate.js','voice/voice.js','tests/model.test.js','examples/chat-and-image.js','docs/MODEL.md'];
test('registry valid, 3.0 highest/best/default',()=>{const r=validateRegistry();assert.equal(r.ok,true,r.problems.join('; '));assert.equal(DEFAULT_ROWDY_MODEL,'rowdy-3.0');assert.equal(getModelOrThrow('rowdy-3.0').tier,5);assert.throws(()=>getModelOrThrow('rowdy-9.9'),/unknown_model/);});
test('every model folder has real code in eight subfolders',()=>{for(const model of Object.values(ROWDY_MODELS)){for(const f of SUB){const u=new URL('../'+model.id+'/'+f,import.meta.url);assert.ok(existsSync(u),model.id+'/'+f+' missing');assert.ok(readFileSync(u,'utf8').length>200,model.id+'/'+f+' too small');}const c=JSON.parse(readFileSync(new URL('../'+model.id+'/config/model.json',import.meta.url),'utf8'));assert.equal(c.temperature,model.temperature);assert.equal(c.maxTokens,model.maxTokens);}});
test('root folders exist, image-generation connects all five',()=>{for(const f of ['registry/index.js','registry/models.json','router/index.js','shared/client.js','shared/errors.js','image/index.js','image-generation/index.js','image-generation/client.js','image-generation/config.json'])assert.ok(existsSync(new URL('../'+f,import.meta.url)),f+' missing');assert.deepEqual(Object.keys(IMAGE_GENERATORS),Object.keys(ROWDY_MODELS));});
`);
write('models/tests/router.test.js',`
import test from 'node:test';import assert from 'node:assert/strict';
import {routeModel,routeChat,routeImage} from '../router/index.js';
test('explicit wins, default 3.0',()=>{assert.equal(routeModel({model:'rowdy-1.5'}),'rowdy-1.5');assert.equal(routeModel({}),'rowdy-3.0');assert.equal(routeModel({quality:'best'}),'rowdy-3.0');assert.equal(routeModel({prompt:'debug this code'}),'rowdy-3.0');assert.equal(routeModel({prompt:'compare these options'}),'rowdy-2.5');assert.equal(routeModel({prompt:'make a plan with steps'}),'rowdy-2.0');assert.equal(routeModel({prompt:'what is gravity?'}),'rowdy-1.0');assert.equal(routeModel({complexity:'everyday'}),'rowdy-1.5');});
test('routeChat/routeImage send routed model',async()=>{const seen=[];const fetchImpl=async(url,init)=>{const body=JSON.parse(init.body);seen.push({url,body});return {ok:true,json:async()=>url.endsWith('/image')?{image:'data:image/jpeg;base64,AAAA',label:'AI-generated image',model:body.model}:{reply:'ok',model:body.model}};};assert.equal((await routeChat({message:'what is gravity?'},{fetchImpl,bases:['https://example.test']})).routedModel,'rowdy-1.0');assert.equal((await routeImage({prompt:'a fox'},{fetchImpl,bases:['https://example.test']})).routedModel,'rowdy-3.0');assert.equal(seen[1].body.model,'rowdy-3.0');});
`);
write('models/tests/image.test.js',`
import test from 'node:test';import assert from 'node:assert/strict';
import {generateRowdyImage,listImageModels} from '../image/index.js';
test('models/image re-exports routing',async()=>{assert.equal(listImageModels().length,5);const fetchImpl=async(u,i)=>{const b=JSON.parse(i.body);return {ok:true,json:async()=>({image:'data:image/jpeg;base64,AAAA',label:'AI-generated image',model:b.model,baseModel:'@cf/black-forest-labs/flux-1-schnell'})};};const r=await generateRowdyImage('a lighthouse','rowdy-3.0',{fetchImpl,bases:['https://example.test']});assert.equal(r.model,'rowdy-3.0');assert.equal(r.label,'AI-generated image');});
`);
write('models/README.md','# Rowdy models\n\nFive working tiers; Rowdy 3.0 highest/best/default everywhere (website picker, palmAi picker, API, router, image generation).\n\n| Model | Tier | Temp | Max tokens | Image steps | Style |\n| --- | ---: | ---: | ---: | ---: | --- |\n'+MODELS.map(m=>'| '+m.label+' ('+m.id+') | '+m.tier+' | '+m.temp+' | '+m.tok+' | '+m.steps+' | '+m.style+' |').join('\n')+'\n\nHonest note: same base Workers AI for all tiers, not separately trained weights; differ by system prompt, temperature, max tokens, image steps.\n\nEach models/rowdy-*/ has index.js, README.md and real code in src/ (chat), config/, prompts/, image/, voice/, tests/, examples/, docs/.\n\nRoot folders: registry/ (catalog+validation), router/ (tier picking, uncertain -> 3.0), shared/ (APIv3/APIv2 client), image-generation/ (connected to all five model folders, POST /image flux-1-schnell, browser client, download, AI-generated label), image/ (re-export), tests/.\n\nAPI: POST https://apiv2.areturns13.workers.dev/chat {"message":"...","model":"rowdy-3.0"} · POST /image {"prompt":"...","model":"rowdy-3.0"} · GET /models. Regenerate: node tools/generate-model-files.mjs\n');
function count(p){let t=0;for(const e of readdirSync(p)){const f=join(p,e);t+=statSync(f).isDirectory()?count(f):1;}return t;}
console.log('Wrote '+written+' files.');
for(const m of MODELS)console.log('models/'+m.id+': '+count('models/'+m.id)+' files');
for(const f of ['registry','router','shared','image','image-generation','tests'])console.log('models/'+f+': '+count('models/'+f)+' files');
console.log('models/ total: '+count('models')+' files');
