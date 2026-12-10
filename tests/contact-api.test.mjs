import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import { isIP } from 'node:net';
import test from 'node:test';
import { runInNewContext as _vmRunInNewContext } from 'node:vm';
import { stripTypes } from './_ts-loader.mjs';

const runInNewContext = (code, context, options) => _vmRunInNewContext(stripTypes(code), context, options);
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const origin = 'https://raflyf.vercel.app';

function createFixture({ env = {}, resendResponse = null, rateLimitAllowed = true } = {}) {
  const fetchCalls = [];
  const context = {
    crypto,
    Buffer,
    URL,
    AbortController,
    AbortSignal,
    isIP,
    process: { env: { SUPABASE_SERVICE_ROLE_KEY: 'offline-service-key', ...env } },
    fetch: async (url, init) => {
      fetchCalls.push({ url, init });
      if (typeof resendResponse === 'function') return resendResponse(url, init);
      return resendResponse ?? { ok: true, status: 200, async json() { return { id: 'email_test_123' }; } };
    },
    console: { log() {}, warn() {}, error() {} },
  };
  const load = (file, exports) => runInNewContext(`(() => {
    ${read(file).replace(/^import[\s\S]*?;\n/gm, '').replace(/^export (?:default )?/gm, '')}
    return { ${exports.join(', ')} };
  })()`, context, { filename: file });
  Object.assign(context, load('api/_security.ts', ['applyCors', 'readJsonBody', 'httpError', 'databaseConfig', 'databaseRequest', 'getClientIp', 'signValue']));
  context.enforceRateLimit = async (_req, res) => {
    if (rateLimitAllowed) return true;
    res.status(429).json({ success: false, rateLimited: true, retry_after_seconds: 60 });
    return false;
  };
  const { handler } = load('api/contact.ts', ['handler']);
  return { handler, fetchCalls };
}

function makeRes() {
  return {
    headers: {},
    statusCode: 0,
    body: null,
    setHeader(k, v) { this.headers[k] = v; },
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
    end() { return this; },
  };
}

function makeReq(body, overrides = {}) {
  return {
    method: 'POST',
    headers: { origin, 'content-type': 'application/json', ...overrides.headers },
    socket: { remoteAddress: '203.0.113.10' },
    body,
    ...overrides,
  };
}

test('contact rejects invalid email, missing fields, and unexpected keys with 400', async () => {
  const { handler, fetchCalls } = createFixture({ env: { RESEND_API_KEY: 're_test_key' } });
  for (const badBody of [
    { name: '', email: 'a@b.com', message: 'hi' },
    { name: 'Rafly', email: 'not-an-email', message: 'hi' },
    { name: 'Rafly', email: 'a@b.com', message: '' },
    { name: 'Rafly', email: 'a@b.com', message: 'hi', injected: true },
  ]) {
    const res = makeRes();
    await handler(makeReq(badBody), res);
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
  }
  assert.equal(fetchCalls.length, 0);
});

test('contact honeypot returns 200 without invoking Resend', async () => {
  const { handler, fetchCalls } = createFixture({ env: { RESEND_API_KEY: 're_test_key' } });
  const res = makeRes();
  await handler(makeReq({ name: 'Bot', email: 'bot@spam.invalid', message: 'spam', _honeypot: 'filled' }), res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.delivered, false);
  assert.equal(fetchCalls.length, 0);
});

test('contact fails closed with 503 when RESEND_API_KEY is missing and 502 on Resend rejection', async () => {
  const missing = createFixture({ env: {} });
  const resMissing = makeRes();
  await missing.handler(makeReq({ name: 'User', email: 'user@example.com', message: 'Hello' }), resMissing);
  assert.equal(resMissing.statusCode, 503);
  assert.equal(resMissing.body.success, false);

  const rejected = createFixture({
    env: { RESEND_API_KEY: 're_test_key' },
    resendResponse: { ok: false, status: 403, async json() { return { message: 'forbidden' }; } },
  });
  const resRejected = makeRes();
  await rejected.handler(makeReq({ name: 'User', email: 'user@example.com', message: 'Hello' }), resRejected);
  assert.equal(resRejected.statusCode, 502);
  assert.equal(resRejected.body.success, false);
});

test('contact sends escaped HTML and reply_to via Resend and verifies delivery id', async () => {
  const { handler, fetchCalls } = createFixture({
    env: { RESEND_API_KEY: 're_test_key', RESEND_FROM: 'onboarding@resend.dev' },
  });
  const res = makeRes();
  await handler(makeReq({
    name: '<b>Tester</b>\r\nBcc:evil@x.com',
    email: 'tester@example.com',
    message: 'Halo <script>alert(1)</script>',
  }), res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.delivered, true);
  assert.equal(res.body.id, 'email_test_123');
  assert.equal(fetchCalls.length, 1);
  assert.equal(fetchCalls[0].url, 'https://api.resend.com/emails');
  const sent = JSON.parse(fetchCalls[0].init.body);
  assert.equal(sent.reply_to, 'tester@example.com');
  assert.deepEqual(sent.to, ['raflyfirmansyah02@gmail.com']);
  assert.doesNotMatch(sent.subject, /[\r\n]/);
  assert.doesNotMatch(sent.html, /<script>/);
  assert.match(sent.html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
});
