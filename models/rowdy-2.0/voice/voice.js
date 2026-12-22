
export const voiceConfig=Object.freeze({model:'rowdy-2.0',label:'Rowdy 2.0',rate:0.98,pitch:0.98,lang:'en-US',maxSpeechChars:800});
export function prepareSpeechText(text){const clean=String(text||'').replace(/[#>*_]/g,'').replace(/\s+/g,' ').trim();return clean.length>voiceConfig.maxSpeechChars?clean.slice(0,voiceConfig.maxSpeechChars).trim()+'…':clean;}
export function speakRowdy20(text,synth=globalThis.speechSynthesis){const spoken=prepareSpeechText(text);if(!synth||typeof synth.speak!=='function'||typeof globalThis.SpeechSynthesisUtterance!=='function')return {spoken:false,reason:'speech_synthesis_unavailable',text:spoken,config:voiceConfig};const u=new globalThis.SpeechSynthesisUtterance(spoken);u.rate=voiceConfig.rate;u.pitch=voiceConfig.pitch;u.lang=voiceConfig.lang;synth.speak(u);return {spoken:true,text:spoken,config:voiceConfig};}
export default speakRowdy20;
