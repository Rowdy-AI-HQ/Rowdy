import test from 'node:test';
import assert from 'node:assert/strict';
import { pipecatStatus, connectPipecat, resolvePipecatEndpoint } from './pipecat-client.js';

test('no endpoint is honest setup-needed, never a fake connection', async () => {
  const s = pipecatStatus('');
  assert.equal(s.configured, false);
  assert.equal(s.setupNeeded, true);
  assert.match(s.message, /setup needed.*Python server.*cannot run on static GitHub Pages/i);
  await assert.rejects(() => connectPipecat({ endpoint: '' }), /setup needed/);
  assert.equal(resolvePipecatEndpoint({ endpoint: ' https://x.example/start ' }), 'https://x.example/start');
  assert.equal(pipecatStatus('http://evil.example/start').configured, false);
  assert.equal(pipecatStatus('https://pipecat.example.com/start').configured, true);
});

test('configured endpoint connects via official Pipecat web client + SmallWebRTC', async () => {
  const calls = [];
  class FakeTransport {}
  class FakeClient {
    constructor(opts) { calls.push(['ctor', opts.enableMic, opts.enableCam, opts.transport instanceof FakeTransport]); }
    async startBotAndConnect(opts) { calls.push(['connect', opts.endpoint]); }
  }
  const importImpl = async (url) => url.includes('small-webrtc')
    ? { SmallWebRTCTransport: FakeTransport }
    : { PipecatClient: FakeClient };
  const client = await connectPipecat({ endpoint: 'https://pipecat.example.com/start', importImpl });
  assert.ok(client instanceof FakeClient);
  assert.deepEqual(calls, [['ctor', true, false, true], ['connect', 'https://pipecat.example.com/start']]);
});
