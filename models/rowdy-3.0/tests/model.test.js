
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {model} from '../index.js';
import {chatWithRowdy30,verifiedPreview} from '../src/chat.js';
import {generateRowdy30Image,imageConfig,downloadFilename} from '../image/generate.js';
import {buildChatPrompt,buildImagePrompt,styleRule} from '../prompts/system.js';
import {prepareSpeechText,speakRowdy30,voiceConfig} from '../voice/voice.js';
const config=JSON.parse(readFileSync(new URL('../config/model.json',import.meta.url),'utf8'));
test('Rowdy 3.0 config matches definition',()=>{assert.equal(model.id,'rowdy-3.0');assert.equal(model.temperature,0.65);assert.equal(model.maxTokens,1024);assert.equal(config.temperature,model.temperature);assert.equal(config.maxTokens,model.maxTokens);assert.equal(config.image.steps,8);assert.equal(imageConfig.steps,8);assert.equal(voiceConfig.rate,0.93);});
test('Rowdy 3.0 prompts carry its style',()=>{assert.ok(styleRule.length>10);assert.match(buildChatPrompt('hello'),/Rowdy 3.0/);assert.match(buildImagePrompt('a cat'),/a cat/);assert.throws(()=>buildImagePrompt('  '),/prompt_required/);});
test('Rowdy 3.0 chat posts rowdy-3.0',async()=>{let sent;const fetchImpl=async(url,init)=>{sent={url,body:JSON.parse(init.body)};return {ok:true,json:async()=>({reply:'One. Two. Three. Four.',model:'rowdy-3.0',baseModel:'test-base'})};};const r=await chatWithRowdy30('hi',{fetchImpl,bases:['https://example.test']});assert.equal(sent.body.model,'rowdy-3.0');assert.equal(r.model,'rowdy-3.0');assert.ok(r.preview);assert.ok(verifiedPreview('One. Two.'));});
test('Rowdy 3.0 image posts rowdy-3.0, labeled AI-generated',async()=>{let sent;const fetchImpl=async(url,init)=>{sent={url,body:JSON.parse(init.body)};return {ok:true,json:async()=>({image:'data:image/jpeg;base64,AAAA',label:'AI-generated image',model:'rowdy-3.0',baseModel:'@cf/black-forest-labs/flux-1-schnell',steps:8})};};const r=await generateRowdy30Image('a cinematic portrait of a fox in a misty forest, sharp focus, golden light',{fetchImpl,bases:['https://example.test']});assert.match(sent.url,/\/image$/);assert.equal(sent.body.model,'rowdy-3.0');assert.equal(r.label,'AI-generated image');assert.equal(r.downloadFilename,downloadFilename());});
test('Rowdy 3.0 voice is honest when unsupported',()=>{assert.equal(prepareSpeechText('# Hello   world'),'Hello world');assert.equal(speakRowdy30('hello',null).spoken,false);});
