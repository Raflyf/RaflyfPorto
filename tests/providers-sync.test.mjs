import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext as _vmRunInNewContext } from 'node:vm';
import { stripTypes } from './_ts-loader.mjs';
const runInNewContext = (code, context, options) => _vmRunInNewContext(stripTypes(code), context, options);

const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const security = read('api/_security.ts');
const helper = security.slice(security.indexOf('export async function readResponseText('), security.indexOf('export function chatSession(')).replace(/^export /gm, '');
const source = read('api/_providers.ts').replace(/^import[^\n]*\n/gm, '').replace(/^export /gm, '');

function loadProviders(env = {}, fetchImpl) {
  const context = {
    crypto, Buffer, URL, Headers, TextDecoder, AbortController,
    process: { env: { ...env } },
    console: { log() {}, warn() {}, error() {} },
    setTimeout, clearTimeout,
    fetch: fetchImpl || (async () => { throw new Error('Network disabled in unit test'); }),
  };
  return runInNewContext(`${helper}\n${source}\n({ aiChat, providerStatus, getModelCatalog, AI_MODELS, AI_ENDPOINTS, AI_CONFIG });`, context);
}

test('tier hierarchy, models, and endpoints match FreeAiBot (chat-bot) 6-tier cloud matrix', () => {
  const api = loadProviders({
    OPENCODE_KEYS: 'public',
    CLOUDFLARE_KEYS: 'acc1:tok1',
    GROQ_KEYS: 'gsk_test1',
    DREAMPROMPTING_KEYS: 'dp_test1',
    OPENROUTER_KEYS: 'sk-or-test1',
    GEMINI_KEYS: 'AIza_test1',
  });

  const status = api.providerStatus();
  assert.equal(status.localAiEnabled, false);
  const actualTiers = JSON.parse(JSON.stringify(status.tiers.map(t => [t.tier, t.kind, t.primaryModel])));
  assert.deepEqual(actualTiers, [
    [1, 'opencode', 'deepseek-v4.1-flash-free'],
    [2, 'cloudflare', '@cf/qwen/qwen3.8-27b'],
    [3, 'groq', 'qwen/qwen3.8-27b'],
    [4, 'dreamprompting', 'groq/qwen/qwen3.8-27b'],
    [5, 'openrouter', 'nvidia/nemotron-3.5-super-vl:free'],
    [6, 'gemini', 'gemini-2.5-flash'],
  ]);
  assert.equal(api.AI_ENDPOINTS.opencode, 'https://opencode.ai/inference/v1/chat/completions');
  assert.deepEqual(Array.from(api.AI_MODELS.dreamprompting.backups), []);
  assert.deepEqual(Array.from(api.AI_MODELS.cloudflare.backups), ['@cf/google/gemma-4-26b-a4b-it']);

  // Zero secret exposure in providerStatus() & getModelCatalog()
  const serialized = JSON.stringify(status);
  for (const secret of ['acc1:tok1', 'gsk_test1', 'dp_test1', 'sk-or-test1', 'AIza_test1']) {
    assert.ok(!serialized.includes(secret), `Secret leaked: ${secret}`);
  }
});

test('optional Local AI VPS is fail-closed and respects primary vs fallback priority', () => {
  const missingKey = loadProviders({ LOCAL_AI_URL: 'https://local.example/v1' });
  assert.equal(missingKey.providerStatus().localAiEnabled, false);

  const primary = loadProviders({
    LOCAL_AI_URL: 'https://local.example/v1',
    LOCAL_AI_API_KEY: 'local-secret',
    LOCAL_AI_PRIORITY: 'primary',
    GROQ_KEYS: 'gsk_1',
  });
  assert.equal(primary.providerStatus().tiers[0].kind, 'localai');
  assert.equal(primary.providerStatus().tiers[0].primaryModel, 'ternary-bonsai-2-9b');

  const fallback = loadProviders({
    LOCAL_AI_URL: 'https://local.example/v1',
    LOCAL_AI_API_KEY: 'local-secret',
    LOCAL_AI_PRIORITY: 'fallback',
    GROQ_KEYS: 'gsk_1',
  });
  assert.equal(fallback.providerStatus().tiers.at(-1).kind, 'localai');
});

test('Cloudflare per-key neuron exhaustion (4006) fails over to second CF key without killing pool', async () => {
  const seenAuth = [];
  const api = loadProviders({
    OPENCODE_ENABLED: '0',
    CLOUDFLARE_KEYS: 'accA:tokA,accB:tokB',
    RACE_MODELS: '0',
  }, async (url, init) => {
    seenAuth.push(init.headers.Authorization);
    if (init.headers.Authorization === 'Bearer tokA') {
      return {
        ok: false, status: 429, headers: new Headers(),
        body: {
          getReader: () => {
            let sent = false;
            return {
              async read() {
                if (sent) return { done: true };
                sent = true;
                return { value: Buffer.from('{"errors":[{"code":4006,"message":"used up your daily free allocation of 10,000 neurons"}]}'), done: false };
              },
              async cancel() {}, releaseLock() {},
            };
          },
        },
      };
    }
    return {
      ok: true, status: 200,
      headers: new Headers({ 'content-type': 'text/event-stream' }),
      body: {
        getReader: () => {
          let sent = false;
          return {
            async read() {
              if (sent) return { done: true };
              sent = true;
              return { value: Buffer.from('data: {"choices":[{"delta":{"content":"ok-from-key-B"}}]}\n\n'), done: false };
            },
            async cancel() {}, releaseLock() {},
          };
        },
      },
    };
  });

  const result = await api.aiChat([{ role: 'user', content: 'ping' }]);
  assert.equal(result.text, 'ok-from-key-B');
  assert.equal(result.via, 'cloudflare/@cf/qwen/qwen3.8-27b');
  assert.deepEqual(seenAuth, ['Bearer tokA', 'Bearer tokB']);
});
