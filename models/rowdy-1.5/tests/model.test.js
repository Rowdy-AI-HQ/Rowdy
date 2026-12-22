
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {model} from '../index.js';
import {chatWithRowdy15,examplePreview} from '../src/chat.js';
import {generateRowdy15Image,imageConfig,downloadFilename} from '../image/generate.js';
import {buildChatPrompt,buildImagePrompt,styleRule} from '../prompts/system.js';
import {prepareSpeechText,speakRowdy15,voiceConfig} from '../voice/voice.js';
const config=JSON.parse(readFileSync(new URL('../config/model.json',import.meta.url),'utf8'));
test('Rowdy 1.5 config matches definition',()=>{assert.equal(model.id,'rowdy-1.5');assert.equal(model.temperature,0.4);assert.equal(model.maxTokens,384);assert.equal(config.temperature,model.temperature);assert.equal(config.maxTokens,model.maxTokens);assert.equal(config.image.steps,4);assert.equal(imageConfig.steps,4);assert.equal(voiceConfig.rate,1.02);});
test('Rowdy 1.5 prompts carry its style',()=>{assert.ok(styleRule.length>10);assert.match(buildChatPrompt('hello'),/Rowdy 1.5/);assert.match(buildImagePrompt('a cat'),/a cat/);assert.throws(()=>buildImagePrompt('  '),/prompt_required/);});
test('Rowdy 1.5 chat posts rowdy-1.5',async()=>{let sent;const fetchImpl=async(url,init)=>{sent={url,body:JSON.parse(init.body)};return {ok:true,json:async()=>({reply:'One. Two. Three. Four.',model:'rowdy-1.5',baseModel:'test-base'})};};const r=await chatWithRowdy15('hi',{fetchImpl,bases:['https://example.test']});assert.equal(sent.body.model,'rowdy-1.5');assert.equal(r.model,'rowdy-1.5');assert.ok(r.preview);assert.ok(examplePreview('One. Two.'));});
test('Rowdy 1.5 image posts rowdy-1.5, labeled AI-generated',async()=>{let sent;const fetchImpl=async(url,init)=>{sent={url,body:JSON.parse(init.body)};return {ok:true,json:async()=>({image:'data:image/jpeg;base64,AAAA',label:'AI-generated image',model:'rowdy-1.5',baseModel:'@cf/black-forest-labs/flux-1-schnell',steps:4})};};const r=await generateRowdy15Image('a friendly robot watering plants in a sunny kitchen',{fetchImpl,bases:['https://example.test']});assert.match(sent.url,/\/image$/);assert.equal(sent.body.model,'rowdy-1.5');assert.equal(r.label,'AI-generated image');assert.equal(r.downloadFilename,downloadFilename());});
test('Rowdy 1.5 voice is honest when unsupported',()=>{assert.equal(prepareSpeechText('# Hello   world'),'Hello world');assert.equal(speakRowdy15('hello',null).spoken,false);});
