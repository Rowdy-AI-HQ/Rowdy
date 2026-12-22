
import test from 'node:test';import assert from 'node:assert/strict';import {existsSync,readFileSync} from 'node:fs';
import {ROWDY_MODELS,DEFAULT_ROWDY_MODEL} from '../index.js';
import {validateRegistry,getModelOrThrow} from '../registry/index.js';
import {IMAGE_GENERATORS} from '../image-generation/index.js';
const SUB=['src/chat.js','config/model.json','prompts/system.js','image/generate.js','voice/voice.js','tests/model.test.js','examples/chat-and-image.js','docs/MODEL.md'];
test('registry valid, 3.0 highest/best/default',()=>{const r=validateRegistry();assert.equal(r.ok,true,r.problems.join('; '));assert.equal(DEFAULT_ROWDY_MODEL,'rowdy-3.0');assert.equal(getModelOrThrow('rowdy-3.0').tier,5);assert.throws(()=>getModelOrThrow('rowdy-9.9'),/unknown_model/);});
test('every model folder has real code in eight subfolders',()=>{for(const model of Object.values(ROWDY_MODELS)){for(const f of SUB){const u=new URL('../'+model.id+'/'+f,import.meta.url);assert.ok(existsSync(u),model.id+'/'+f+' missing');assert.ok(readFileSync(u,'utf8').length>200,model.id+'/'+f+' too small');}const c=JSON.parse(readFileSync(new URL('../'+model.id+'/config/model.json',import.meta.url),'utf8'));assert.equal(c.temperature,model.temperature);assert.equal(c.maxTokens,model.maxTokens);}});
test('root folders exist, image-generation connects all five',()=>{for(const f of ['registry/index.js','registry/models.json','router/index.js','shared/client.js','shared/errors.js','image/index.js','image-generation/index.js','image-generation/client.js','image-generation/config.json'])assert.ok(existsSync(new URL('../'+f,import.meta.url)),f+' missing');assert.deepEqual(Object.keys(IMAGE_GENERATORS),Object.keys(ROWDY_MODELS));});
