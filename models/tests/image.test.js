
import test from 'node:test';import assert from 'node:assert/strict';
import {generateRowdyImage,listImageModels} from '../image/index.js';
test('models/image re-exports routing',async()=>{assert.equal(listImageModels().length,5);const fetchImpl=async(u,i)=>{const b=JSON.parse(i.body);return {ok:true,json:async()=>({image:'data:image/jpeg;base64,AAAA',label:'AI-generated image',model:b.model,baseModel:'@cf/black-forest-labs/flux-1-schnell'})};};const r=await generateRowdyImage('a lighthouse','rowdy-3.0',{fetchImpl,bases:['https://example.test']});assert.equal(r.model,'rowdy-3.0');assert.equal(r.label,'AI-generated image');});
