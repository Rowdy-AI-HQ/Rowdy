import test from 'node:test';
import assert from 'node:assert/strict';
import { createRowdyVoice, extractReply, voiceSupport, recognitionErrorMessage, chunkText, APIV2_BASE, DEFAULT_VOICE, NATURAL_RATE, NATURAL_PITCH, sortHumanVoices, sentencePauseMs } from './rowdy-voice.js';

class FakeRecognition {
  start() {
    const interim = [{ transcript: 'hello row' }]; interim.isFinal = false;
    const final = [{ transcript: 'hello Rowdy' }]; final.isFinal = true;
    this.onresult({ resultIndex: 0, results: [interim] });
    this.onresult({ resultIndex: 0, results: [final] });
    this.onend();
  }
  abort() { if (this.onerror) this.onerror({ error: 'aborted' }); }
}
class FakeUtterance { constructor(text) { this.text = text; } }

test('talk: recognition transcript -> APIv2 POST -> spoken reply', async () => {
  const calls = []; const spoken = [];
  const voice = createRowdyVoice({
    recognitionCtor: FakeRecognition,
    utteranceCtor: FakeUtterance,
    synthesis: { cancel() {}, getVoices: () => [{ lang: 'en-US' }],
      speak(u) { spoken.push(u.text); u.onend(); } },
    fetchImpl: async (url, opts) => { calls.push({ url, opts });
      return { ok: true, status: 200, json: async () => ({ reply: 'Hey, I am Rowdy.', ai: true }) }; },
  });
  const seen = [];
  const out = await voice.talk({ onTranscript: (t) => seen.push(t) });
  assert.equal(out.transcript, 'hello Rowdy');
  assert.ok(seen.includes('hello row'));
  assert.equal(calls[0].url, APIV2_BASE + '/chat');
  assert.equal(calls[0].opts.method, 'POST');
  assert.deepEqual(JSON.parse(calls[0].opts.body), { message: 'hello Rowdy' });
  assert.equal(out.reply.text, 'Hey, I am Rowdy.');
  assert.equal(out.reply.ai, true);
  assert.deepEqual(spoken, ['Hey, I am Rowdy.']);
  assert.equal(out.spoke, true);
});

test('iPhone speech: unlock, en voice, volume 1, resume, chunking, no immediate cancel', async () => { const spoken = []; let cancels = 0, resumes = 0; const voice = createRowdyVoice({ utteranceCtor: FakeUtterance, synthesis: { speaking: false, pending: false, cancel() { cancels++; }, resume() { resumes++; }, getVoices: () => [{ lang: 'fr-FR' }, { lang: 'en-GB' }, { lang: 'en-US' }], speak(u) { spoken.push(u); if (u.onstart) u.onstart(); if (u.onend) u.onend(); } } }); assert.equal(voice.unlock(), true); assert.ok(resumes > 0); const long = 'Hello Rowdy. '.repeat(30).trim(); assert.ok(chunkText(long).length > 1); assert.ok(chunkText(long).every(c => c.length <= 180)); assert.equal(await voice.speak(long), true); assert.equal(cancels, 0); const real = spoken.filter(u => u.text.trim()); assert.ok(real.length > 1); assert.ok(real.every(u => u.volume === 1 && u.voice && u.voice.lang === 'en-US')); }); test('support is honest when recognition is missing', () => {
  const s = voiceSupport({ isSecureContext: true });
  assert.equal(s.recognition, false);
  assert.match(s.note, /not supported in this browser/);
  assert.equal(voiceSupport({ isSecureContext: false }).secure, false);
});

test('extractReply and error messages', () => {
  assert.equal(extractReply({ response: ' hi ' }), 'hi');
  assert.equal(extractReply({}), '');
  assert.match(recognitionErrorMessage('not-allowed'), /permission was denied/);
  assert.match(recognitionErrorMessage('no-speech'), /No speech/);
});

test('ask rejects an empty APIv2 reply instead of faking one', async () => {
  const voice = createRowdyVoice({ fetchImpl: async () =>
    ({ ok: true, status: 200, json: async () => ({}) }) });
  await assert.rejects(() => voice.ask('hi'), /did not return a reply/);
});
