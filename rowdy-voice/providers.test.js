import test from 'node:test';
import assert from 'node:assert/strict';
import { VOICE_PROVIDERS, providerStatus, DEFAULT_PROVIDER } from './providers.js';

test('exactly 10 providers, kokoro default', () => {
  assert.equal(VOICE_PROVIDERS.length, 10);
  assert.equal(DEFAULT_PROVIDER, 'kokoro');
  assert.deepEqual(VOICE_PROVIDERS.map(p => p.id),
    ['pipecat','livekit-agents','livekit-client','whisper','kokoro','coqui','piper','silero','deepspeech','vosk']);
});

test('every provider has repo, license, honest needs', () => {
  for (const p of VOICE_PROVIDERS) {
    assert.match(p.repo, /^https:\/\/github\.com\//);
    assert.ok(p.license && p.needs && p.config);
  }
});

test('unconfigured = setup-needed/not-wired, kokoro active default', () => {
  const s = providerStatus({});
  assert.equal(s.find(p => p.id === 'kokoro').label, 'active default — Kokoro Heart AI voice, not a real human (free)');
  assert.match(s.find(p => p.id === 'pipecat').label, /setup-needed/);
  assert.equal(s.filter(p => p.configured).length, 0);
});

test('configured endpoint is reported', () => {
  const s = providerStatus({ pipecat: { endpoint: 'https://example.com/start' } });
  assert.equal(s.find(p => p.id === 'pipecat').configured, true);
});
