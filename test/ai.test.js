import test from "node:test";
import assert from "node:assert/strict";
import { createRowdy, chat, askRowdy, localReply, normalizeMessages, randomCard, loadConfig, isConfigured } from "../src/ai.js";
test("local reply covers greeting, help, identity and cards", () => {
  assert.match(localReply("hello"), /Rowdy/);
  assert.match(localReply("help"), /card/i);
  assert.match(localReply("who are you?"), /Jayden Imel/);
  assert.match(localReply("deal me a card", { random: () => 0 }), /Ace of Spades/);
  assert.equal(randomCard(() => 0.999), "King of Clubs");
});
test("local reply does simple math and ecosystem answers", () => {
  assert.match(localReply("what is 12 * 8"), /96/);
  assert.match(localReply("website"), /palmyflask\.github\.io/);
  assert.match(localReply("health"), /apiv2\.areturns13\.workers\.dev/);
  assert.match(localReply("something else entirely"), /Rowdy heard/);
});
test("normalizeMessages accepts string, message and messages", () => {
  assert.deepEqual(normalizeMessages(" hi "), [{ role: "user", content: "hi" }]);
  assert.deepEqual(normalizeMessages({ message: "yo" }), [{ role: "user", content: "yo" }]);
  assert.equal(normalizeMessages({ messages: [{ role: "user", content: "a" }, { role: "bogus", content: "b" }] })[1].role, "user");
  assert.equal(normalizeMessages(""), null);
  assert.equal(normalizeMessages({}), null);
});
test("config is env-only and key is optional", () => {
  assert.equal(isConfigured(loadConfig({})), false);
  assert.equal(isConfigured(loadConfig({ ROWDY_AI_API_KEY: "k" })), true);
  assert.equal(loadConfig({ OPENAI_API_KEY: "k2" }).apiKey, "k2");
});
test("chat answers locally with no key", async () => {
  const rowdy = createRowdy({ env: {} });
  assert.equal(rowdy.mode, "local");
  const res = await rowdy.chat("hello");
  assert.equal(res.ok, true); assert.equal(res.source, "local"); assert.match(res.reply, /Howdy/);
  await assert.rejects(() => rowdy.chat(""), /missing_message/);
  assert.equal((await askRowdy("")).ok, false);
  assert.match((await askRowdy("hello", { env: {} })).reply, /Howdy/);
});
test("chat uses env provider key and falls back on failure", async () => {
  const okFetch = async (url, init) => {
    assert.match(url, /\/chat\/completions$/);
    assert.equal(init.headers.authorization, "Bearer test-key");
    return new Response(JSON.stringify({ choices: [{ message: { content: "Provider hello" } }] }), { status: 200 });
  };
  const res = await createRowdy({ env: { ROWDY_AI_API_KEY: "test-key" }, fetchImpl: okFetch }).chat([{ role: "user", content: "hi" }]);
  assert.equal(res.source, "provider"); assert.equal(res.reply, "Provider hello");
  const fb = await createRowdy({ apiKey: "test-key", fetchImpl: async () => { throw new Error("down"); } }).chat("hi");
  assert.equal(fb.source, "local-fallback"); assert.match(fb.reply, /Howdy/);
});
test("top-level chat helper works", async () => {
  assert.equal((await chat("help", { env: {} })).source, "local");
});
