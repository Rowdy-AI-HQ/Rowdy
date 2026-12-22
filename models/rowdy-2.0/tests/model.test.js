
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {model} from '../index.js';
import {chatWithRowdy20,structuredPreview} from '../src/chat.js';
import {generateRowdy20Image,imageConfig,downloadFilename} from '../image/generate.js';
import {buildChatPrompt,buildImagePrompt,styleRule} from '../prompts/system.js';
import {prepareSpeechText,speakRowdy20,voiceConfig} from '../voice/voice.js';
const config=JSON.parse(readFileSync(new URL('../config/model.json',import.meta.url),'utf8'));
test('Rowdy 2.0 config matches definition',()=>{assert.equal(model.id,'rowdy-2.0');assert.equal(model.temperature,0.6);assert.equal(model.maxTokens,512);assert.equal(config.temperature,model.temperature);assert.equal(config.maxTokens,model.maxTokens);assert.equal(config.image.steps,6);assert.equal(imageConfig.steps,6);assert.equal(voiceConfig.rate,0.98);});
test('Rowdy 2.0 prompts carry its style',()=>{assert.ok(styleRule.length>10);assert.match(buildChatPrompt('hello'),/Rowdy 2.0/);assert.match(buildImagePrompt('a cat'),/a cat/);assert.throws(()=>buildImagePrompt('  '),/prompt_required/);});
test('Rowdy 2.0 chat posts rowdy-2.0',async()=>{let sent;const fetchImpl=async(url,init)=>{sent={url,body:JSON.parse(init.body)};return {ok:true,json:async()=>({reply:'One. Two. Three. Four.',model:'rowdy-2.0',baseModel:'test-base'})};};const r=await chatWithRowdy20('hi',{fetchImpl,bases:['https://example.test']});assert.equal(sent.body.model,'rowdy-2.0');assert.equal(r.model,'rowdy-2.0');assert.ok(r.preview);assert.ok(structuredPreview('One. Two.'));});
test('Rowdy 2.0 image posts rowdy-2.0, labeled AI-generated',async()=>{let sent;const fetchImpl=async(url,init)=>{sent={url,body:JSON.parse(init.body)};return {ok:true,json:async()=>({image:'data:image/jpeg;base64,AAAA',label:'AI-generated image',model:'rowdy-2.0',baseModel:'@cf/black-forest-labs/flux-1-schnell',steps:6})};};const r=await generateRowdy20Image('a balanced photo of a mountain lake at sunrise with pine trees',{fetchImpl,bases:['https://example.test']});assert.match(sent.url,/\/image$/);assert.equal(sent.body.model,'rowdy-2.0');assert.equal(r.label,'AI-generated image');assert.equal(r.downloadFilename,downloadFilename());});
test('Rowdy 2.0 voice is honest when unsupported',()=>{assert.equal(prepareSpeechText('# Hello   world'),'Hello world');assert.equal(speakRowdy20('hello',null).spoken,false);});
