
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {model} from '../index.js';
import {chatWithRowdy10,briefPreview} from '../src/chat.js';
import {generateRowdy10Image,imageConfig,downloadFilename} from '../image/generate.js';
import {buildChatPrompt,buildImagePrompt,styleRule} from '../prompts/system.js';
import {prepareSpeechText,speakRowdy10,voiceConfig} from '../voice/voice.js';
const config=JSON.parse(readFileSync(new URL('../config/model.json',import.meta.url),'utf8'));
test('Rowdy 1.0 config matches definition',()=>{assert.equal(model.id,'rowdy-1.0');assert.equal(model.temperature,0.2);assert.equal(model.maxTokens,256);assert.equal(config.temperature,model.temperature);assert.equal(config.maxTokens,model.maxTokens);assert.equal(config.image.steps,4);assert.equal(imageConfig.steps,4);assert.equal(voiceConfig.rate,1.08);});
test('Rowdy 1.0 prompts carry its style',()=>{assert.ok(styleRule.length>10);assert.match(buildChatPrompt('hello'),/Rowdy 1.0/);assert.match(buildImagePrompt('a cat'),/a cat/);assert.throws(()=>buildImagePrompt('  '),/prompt_required/);});
test('Rowdy 1.0 chat posts rowdy-1.0',async()=>{let sent;const fetchImpl=async(url,init)=>{sent={url,body:JSON.parse(init.body)};return {ok:true,json:async()=>({reply:'One. Two. Three. Four.',model:'rowdy-1.0',baseModel:'test-base'})};};const r=await chatWithRowdy10('hi',{fetchImpl,bases:['https://example.test']});assert.equal(sent.body.model,'rowdy-1.0');assert.equal(r.model,'rowdy-1.0');assert.ok(r.preview);assert.ok(briefPreview('One. Two.'));});
test('Rowdy 1.0 image posts rowdy-1.0, labeled AI-generated',async()=>{let sent;const fetchImpl=async(url,init)=>{sent={url,body:JSON.parse(init.body)};return {ok:true,json:async()=>({image:'data:image/jpeg;base64,AAAA',label:'AI-generated image',model:'rowdy-1.0',baseModel:'@cf/black-forest-labs/flux-1-schnell',steps:4})};};const r=await generateRowdy10Image('a simple red apple on a white background',{fetchImpl,bases:['https://example.test']});assert.match(sent.url,/\/image$/);assert.equal(sent.body.model,'rowdy-1.0');assert.equal(r.label,'AI-generated image');assert.equal(r.downloadFilename,downloadFilename());});
test('Rowdy 1.0 voice is honest when unsupported',()=>{assert.equal(prepareSpeechText('# Hello   world'),'Hello world');assert.equal(speakRowdy10('hello',null).spoken,false);});
