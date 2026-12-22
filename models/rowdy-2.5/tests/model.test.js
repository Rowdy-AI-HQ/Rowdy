
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {model} from '../index.js';
import {chatWithRowdy25,tradeoffPreview} from '../src/chat.js';
import {generateRowdy25Image,imageConfig,downloadFilename} from '../image/generate.js';
import {buildChatPrompt,buildImagePrompt,styleRule} from '../prompts/system.js';
import {prepareSpeechText,speakRowdy25,voiceConfig} from '../voice/voice.js';
const config=JSON.parse(readFileSync(new URL('../config/model.json',import.meta.url),'utf8'));
test('Rowdy 2.5 config matches definition',()=>{assert.equal(model.id,'rowdy-2.5');assert.equal(model.temperature,0.75);assert.equal(model.maxTokens,768);assert.equal(config.temperature,model.temperature);assert.equal(config.maxTokens,model.maxTokens);assert.equal(config.image.steps,8);assert.equal(imageConfig.steps,8);assert.equal(voiceConfig.rate,0.95);});
test('Rowdy 2.5 prompts carry its style',()=>{assert.ok(styleRule.length>10);assert.match(buildChatPrompt('hello'),/Rowdy 2.5/);assert.match(buildImagePrompt('a cat'),/a cat/);assert.throws(()=>buildImagePrompt('  '),/prompt_required/);});
test('Rowdy 2.5 chat posts rowdy-2.5',async()=>{let sent;const fetchImpl=async(url,init)=>{sent={url,body:JSON.parse(init.body)};return {ok:true,json:async()=>({reply:'One. Two. Three. Four.',model:'rowdy-2.5',baseModel:'test-base'})};};const r=await chatWithRowdy25('hi',{fetchImpl,bases:['https://example.test']});assert.equal(sent.body.model,'rowdy-2.5');assert.equal(r.model,'rowdy-2.5');assert.ok(r.preview);assert.ok(tradeoffPreview('One. Two.'));});
test('Rowdy 2.5 image posts rowdy-2.5, labeled AI-generated',async()=>{let sent;const fetchImpl=async(url,init)=>{sent={url,body:JSON.parse(init.body)};return {ok:true,json:async()=>({image:'data:image/jpeg;base64,AAAA',label:'AI-generated image',model:'rowdy-2.5',baseModel:'@cf/black-forest-labs/flux-1-schnell',steps:8})};};const r=await generateRowdy25Image('a detailed city skyline at dusk with dramatic clouds and reflections',{fetchImpl,bases:['https://example.test']});assert.match(sent.url,/\/image$/);assert.equal(sent.body.model,'rowdy-2.5');assert.equal(r.label,'AI-generated image');assert.equal(r.downloadFilename,downloadFilename());});
test('Rowdy 2.5 voice is honest when unsupported',()=>{assert.equal(prepareSpeechText('# Hello   world'),'Hello world');assert.equal(speakRowdy25('hello',null).spoken,false);});
