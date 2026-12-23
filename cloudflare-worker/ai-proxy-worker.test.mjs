import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { afterEach, beforeEach, mock, test } from 'node:test';
import worker, { __internals } from './ai-proxy-worker.js';

const url = 'https://proxy.test/';
const pages = 'https://imizuto.github.io';
const android = 'https://appassets.androidplatform.net';
const localhost = 'http://127.0.0.1:8899';
const otherOrigin = 'https://other.test';
const ip = '203.0.113.8';
const judge = 'unit-test-judge';
const judgeHeaders = { 'X-LP-Judge-Passkey': judge };
const sttHeaders = { 'X-LP-Action': 'stt' };
const dictPayload = { action: 'dict', mode: 'word', term: 'Example', lang: 'en' };
const sttPayload = { action: 'stt', audioBase64: 'QUJDRA==', engine: 'nova-3' };
const NativeResponse = Response;
let deniedFetch;
let loggedErrors;

beforeEach(() => {
  __internals.resetState();
  deniedFetch = mock.method(globalThis, 'fetch', () => {
    throw new Error('Network access is forbidden in these tests');
  });
  loggedErrors = mock.method(console, 'error', () => {});
});

afterEach(() => {
  try {
    assert.equal(deniedFetch.mock.callCount(), 0);
  } finally {
    mock.restoreAll();
  }
});

function headersFor(origin, headers, clientIp) {
  const result = new Headers({ 'CF-Connecting-IP': clientIp, ...headers });
  if (origin !== null) result.set('Origin', origin);
  return result;
}

function withPublicOptOut(env) {
  return Object.prototype.hasOwnProperty.call(env || {}, 'REQUIRE_JUDGE_PASSKEY')
    ? env
    : { REQUIRE_JUDGE_PASSKEY: 'false', ...(env || {}) };
}

function post(payload, { origin = pages, headers, clientIp = ip, env = {}, ctx, stream } = {}) {
  return worker.fetch(new Request(url, {
    method: 'POST',
    headers: headersFor(origin, { 'Content-Type': 'application/json', ...headers }, clientIp),
    body: stream || JSON.stringify(payload),
    ...(stream && { duplex: 'half' })
  }), withPublicOptOut(env), ctx);
}

function ws(query = '', { origin = pages, headers, clientIp = ip, env = {} } = {}) {
  return worker.fetch(new Request(url + query, {
    headers: headersFor(origin, { Upgrade: 'websocket', ...headers }, clientIp)
  }), withPublicOptOut(env));
}

function mockUpgrade() {
  mock.method(globalThis, 'Response', function (body, init) {
    if (init?.status !== 101) return new NativeResponse(body, init);
    const response = new NativeResponse(body, { ...init, status: 200 });
    Object.defineProperties(response, {
      status: { value: 101 },
      webSocket: { value: init.webSocket }
    });
    return response;
  });
  const socket = { testSocket: true };
  const run = mock.fn(async () => new Response(null, { status: 101, webSocket: socket }));
  return { env: { AI: { run }, JUDGE_PASSKEY: judge }, run, socket };
}

function mockCache() {
  const entries = new Map();
  const match = mock.fn(async request => entries.get(request.url)?.clone());
  const put = mock.fn(async (request, response) => entries.set(request.url, response.clone()));
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'caches');
  Object.defineProperty(globalThis, 'caches', { configurable: true, value: { default: { match, put } } });
  return {
    entries, match, put,
    restore() {
      if (previous) Object.defineProperty(globalThis, 'caches', previous);
      else delete globalThis.caches;
    }
  };
}

async function mintTicket(env, clientIp = ip) {
  const response = await post({ action: 'ws_ticket' }, { headers: judgeHeaders, env, clientIp });
  assert.equal(response.status, 200);
  const issued = await response.json();
  assert.equal(issued.expiresInSec, 60);
  return issued.ticket;
}

function expectRateLimit(response) {
  assert.equal(response.status, 429);
  assert.match(response.headers.get('Retry-After') || '', /^[1-9]\d*$/);
}

function idleStream() {
  let pulls = 0;
  const stream = new ReadableStream({
    pull(controller) {
      pulls++;
      controller.enqueue(new TextEncoder().encode('{}'));
      controller.close();
    }
  }, { highWaterMark: 0 });
  return { stream, pulls: () => pulls };
}

test('preflight reflects each production origin and includes security headers', async () => {
  for (const origin of [pages, android]) {
    const response = await worker.fetch(new Request(url, { method: 'OPTIONS', headers: { Origin: origin } }), {});
    assert.equal(response.status, 204);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin);
    assert.equal(response.headers.get('Vary'), 'Origin');
    assert.match(response.headers.get('Access-Control-Allow-Headers'), /X-LP-Action/);
    assert.equal(response.headers.get('X-Content-Type-Options'), 'nosniff');
    assert.equal(response.headers.get('Referrer-Policy'), 'no-referrer');
    assert.equal(response.headers.get('X-Frame-Options'), 'DENY');
    assert.equal(response.headers.get('Cache-Control'), 'no-store');
  }
});

test('preflight rejects unknown or missing origins and enables localhost only in dev', async () => {
  const preflight = (origin, env) => worker.fetch(new Request(url, {
    method: 'OPTIONS', headers: headersFor(origin, {}, ip)
  }), env);
  for (const origin of [null, otherOrigin, localhost]) {
    const response = await preflight(origin, { ALLOW_LOCAL_ORIGINS: 'false', REQUIRE_ORIGIN: 'false' });
    assert.equal(response.status, 403);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
  }
  const response = await preflight(localhost, { ALLOW_LOCAL_ORIGINS: 'true' });
  assert.equal(response.status, 204);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), localhost);
});

test('POST and WebSocket require Origin by default and deny an unlisted origin', async () => {
  for (const origin of [null, otherOrigin]) {
    for (const response of await Promise.all([post({}, { origin }), ws('', { origin })])) {
      assert.equal(response.status, 403);
      assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
    }
  }
});

test('production clients can POST and the origin opt-out permits only absent origins', async () => {
  const ai = { AI: { run: async () => ({ response: '{}' }) } };
  for (const origin of [pages, android]) {
    const response = await post({ userPrompt: 'Test' }, { origin, env: ai });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin);
  }
  const env = { ...ai, REQUIRE_ORIGIN: 'false' };
  const allowed = await post({ userPrompt: 'Test' }, { origin: null, env });
  assert.equal(allowed.status, 200);
  assert.equal(allowed.headers.get('Access-Control-Allow-Origin'), null);
  assert.equal((await post({ userPrompt: 'Test' }, { origin: otherOrigin, env })).status, 403);
  assert.equal((await post({ userPrompt: 'Test' }, { origin: localhost, env })).status, 403);
  assert.equal((await post({ userPrompt: 'Test' }, { origin: localhost, env: { ...ai, ALLOW_LOCAL_ORIGINS: 'true' } })).status, 200);
});

test('only root GET exposes the minimal healthcheck and other methods return 405', async () => {
  const response = await worker.fetch(new Request(url), { AI: {} });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    ok: true, service: 'linguapath-ai-proxy', status: 'healthy', passkeyRequired: true,
    capabilities: { llm: true, stt: true, sttWs: true, dictCache: true }
  });
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal((await worker.fetch(new Request(url + 'other'), {})).status, 405);
  assert.equal((await worker.fetch(new Request(url, { method: 'PUT' }), {})).status, 405);
});

test('ticket rate limit applies before rejecting a missing judge credential', async () => {
  const env = { JUDGE_PASSKEY: judge };
  await Promise.all(Array.from({ length: 30 }, () => mintTicket(env)));
  expectRateLimit(await post({ action: 'ws_ticket' }, { env }));
  expectRateLimit(await post({ action: 'ws_ticket' }, { env, headers: { 'X-LP-Judge-Passkey': 'old-passkey' } }));
});

test('invalid credentials lock after ten failures and the lock rejects before reading a POST', async () => {
  const env = { JUDGE_PASSKEY: judge };
  for (let n = 0; n < 10; n++) {
    const payload = [{ userPrompt: 'Test' }, dictPayload, sttPayload, { action: 'ws_ticket' }][n % 4];
    const response = await post(payload, { env, headers: { 'X-LP-Judge-Passkey': 'old-passkey' } });
    assert.equal(response.status, 403);
  }
  const body = idleStream();
  expectRateLimit(await post(null, { env, headers: judgeHeaders, stream: body.stream }));
  assert.equal(body.pulls(), 0);
  expectRateLimit(await ws('', { env, headers: judgeHeaders }));
});

test('a valid WebSocket ticket has a single winner and its replay returns 403', async () => {
  const { env, run, socket } = mockUpgrade();
  env.WS_TICKET_SECRET = 'unit-test-ticket-signing';
  const ticket = await mintTicket(env);
  const responses = await Promise.all([ws('?ticket=' + ticket, { env }), ws('?ticket=' + ticket, { env })]);
  assert.deepEqual(responses.map(response => response.status).sort(), [101, 403]);
  assert.equal(responses.find(response => response.status === 101).webSocket, socket);
  assert.equal(run.mock.callCount(), 1);
  assert.equal((await ws('?ticket=' + ticket, { env })).status, 403);
});

test('a ticket remains bound to the exact raw IP inside a shared IPv6 rate bucket', async () => {
  const { env } = mockUpgrade();
  const first = '2001:db8:1234:ab01::1';
  const second = '2001:db8:1234:abfe::2';
  const ticket = await mintTicket(env, first);
  assert.equal((await ws('?ticket=' + ticket, { env, clientIp: second })).status, 403);
  assert.equal((await ws('?ticket=' + ticket, { env, clientIp: first })).status, 101);
});

test('KV stores a ticket marker for at least 60 seconds and blocks a later isolate replay', async () => {
  const { env } = mockUpgrade();
  const markers = new Map();
  env.LP_TICKETS = {
    get: mock.fn(async key => markers.get(key)),
    put: mock.fn(async (key, value) => markers.set(key, value))
  };
  const ticket = await mintTicket(env);
  assert.equal((await ws('?ticket=' + ticket, { env })).status, 101);
  assert.equal(env.LP_TICKETS.put.mock.callCount(), 1);
  const [key, value, options] = env.LP_TICKETS.put.mock.calls[0].arguments;
  assert.match(key, /^ws:[a-f0-9]{24}$/);
  assert.equal(value, '1');
  assert.ok(options.expirationTtl >= 60);
  __internals.resetState();
  assert.equal((await ws('?ticket=' + ticket, { env })).status, 403);
});

test('without KV, the cache stores ticket markers using a GET key', async () => {
  const cache = mockCache();
  try {
    const { env } = mockUpgrade();
    const ticket = await mintTicket(env);
    assert.equal((await ws('?ticket=' + ticket, { env })).status, 101);
    const [request] = cache.put.mock.calls[0].arguments;
    assert.equal(request.method, 'GET');
    assert.match(request.url, /^https:\/\/lp-ticket\.internal\/[a-f0-9]{24}$/);
    __internals.resetState();
    assert.equal((await ws('?ticket=' + ticket, { env })).status, 403);
  } finally {
    cache.restore();
  }
});

test('empty WebSocket tickets stay public while invalid tickets count as auth failures', async () => {
  const { env, run } = mockUpgrade();
  assert.equal((await ws('?ticket=', { env })).status, 101);
  const ticket = await mintTicket(env);
  const invalid = ticket.slice(0, -1) + (ticket.endsWith('0') ? '1' : '0');
  for (let attempt = 0; attempt < 10; attempt++) {
    assert.equal((await ws('?ticket=' + invalid, { env })).status, 403);
  }
  expectRateLimit(await ws('?ticket=' + invalid, { env }));
  assert.equal((await ws('?ticket=', { env })).status, 101);
  assert.equal(run.mock.callCount(), 2);
});

test('rotating IPv6 /64s in a /56 share the auth bucket and IPv4 stays distinct', async () => {
  for (let n = 0; n < 10; n++) {
    const clientIp = '2001:0DB8:1234:ab0' + n + '::1';
    assert.equal((await post({ action: 'ws_ticket' }, { clientIp })).status, 403);
  }
  const headers = { 'X-LP-Judge-Passkey': 'old-passkey' };
  expectRateLimit(await post({}, { clientIp: '2001:db8:1234:abfe::8', headers }));
  assert.equal((await post({ action: 'ws_ticket' }, { clientIp: '2001:db8:1234:ac00::1' })).status, 403);
  assert.equal(__internals.normalizeRateLimitIp('::ffff:203.0.113.8'), ip);
  assert.equal(__internals.normalizeRateLimitIp('2001:db8::1'), '2001:db8:0:0::/56');
  assert.equal(__internals.normalizeRateLimitIp(ip), ip);
});

test('both state maps hold at most 2000 keys, pruning expired keys before live ones', async () => {
  const { checkRateLimit, consumeWsTicket, issueWsTicket, stateSizes } = __internals;
  let now = Date.now();
  mock.method(Date, 'now', () => now);
  checkRateLimit('oldest-live', 1);
  for (let n = 0; n < 1999; n++) checkRateLimit('expired:' + n, 1, 1);
  now += 2;
  checkRateLimit('after-expiry', 1);
  assert.equal(stateSizes().ipHits, 2);
  assert.equal(checkRateLimit('oldest-live', 1).ok, false);
  for (let n = 0; n < 2000; n++) checkRateLimit('live:' + n, 1);
  assert.equal(stateSizes().ipHits, 2000);
  assert.equal(checkRateLimit('oldest-live', 1).ok, true);

  const env = { JUDGE_PASSKEY: judge };
  for (let n = 0; n < 2001; n += 50) {
    const batch = Array.from({ length: Math.min(50, 2001 - n) }, async () => {
      const { ticket } = await issueWsTicket(env, ip);
      assert.equal(await consumeWsTicket(env, ticket, ip), true);
    });
    await Promise.all(batch);
  }
  assert.equal(stateSizes().usedWsTickets, 2000);
  now += 61000;
  const { ticket } = await issueWsTicket(env, ip);
  assert.equal(await consumeWsTicket(env, ticket, ip), true);
  assert.equal(stateSizes().usedWsTickets, 1);
});

test('POST accepts JSON with a charset and rejects other media types', async () => {
  const env = { AI: { run: async () => ({ response: '{}' }) } };
  const good = await post({ userPrompt: 'Test' }, { headers: { 'Content-Type': 'application/json; charset=utf-8' }, env });
  assert.equal(good.status, 200);
  const bad = await post({ userPrompt: 'Test' }, { headers: { 'Content-Type': 'text/plain' }, env });
  assert.equal(bad.status, 415);
});

test('Content-Length accepts only digits and applies both size ceilings before body reads', async () => {
  for (const [cl, status, hint] of [
    ['24.5', 400], ['-1', 400], ['abc', 400], ['4194305', 413], ['24577', 413, 'dict']
  ]) {
    const body = idleStream();
    const headers = { 'Content-Length': cl, ...(hint && { 'X-LP-Action': hint }) };
    assert.equal((await post(null, { headers, stream: body.stream })).status, status);
    assert.equal(body.pulls(), 0);
  }
});

test('a batch STT hint cannot increase the parsed LLM or ticket payload limit', async () => {
  const oversized = 'a'.repeat(24 * 1024);
  assert.equal((await post({ userPrompt: oversized }, { headers: sttHeaders })).status, 413);
  const headers = { ...sttHeaders, ...judgeHeaders };
  assert.equal((await post({ action: 'ws_ticket', note: oversized }, { headers, env: { JUDGE_PASSKEY: judge } })).status, 413);
});

test('local and binding pre-body limits short-circuit a waiting stream', async () => {
  for (let n = 0; n < 1200; n++) __internals.checkRateLimit('pre:' + ip, 1200);
  const local = idleStream();
  expectRateLimit(await post(null, { stream: local.stream }));
  assert.equal(local.pulls(), 0);

  const binding = idleStream();
  const limit = mock.fn(async () => ({ success: false }));
  expectRateLimit(await post(null, {
    clientIp: '2001:db8::1', stream: binding.stream, env: { RATE_LIMITER: { limit } }
  }));
  assert.equal(binding.pulls(), 0);
  assert.deepEqual(limit.mock.calls[0].arguments, [{ key: 'pre:2001:db8:0:0::/56' }]);
});

test('hinted STT checks auth and exhausted quota without pulling audio', async () => {
  for (let n = 0; n < 180; n++) __internals.checkRateLimit('stt:pub:' + ip, 180);
  const body = idleStream();
  expectRateLimit(await post(null, { headers: sttHeaders, stream: body.stream }));
  assert.equal(body.pulls(), 0);

  const headers = { ...sttHeaders, 'X-LP-Judge-Passkey': 'old-passkey' };
  assert.equal((await post(null, { headers, stream: body.stream })).status, 403);
  assert.equal(body.pulls(), 0);
});

test('legacy STT head probing tolerates split UTF-8 and over-limit streams are cancelled', async () => {
  const audioBase64 = Buffer.alloc(20000).toString('base64');
  const payloadBytes = Buffer.from(JSON.stringify({ note: 'Việt', ...sttPayload, audioBase64 }));
  const split = payloadBytes.indexOf(Buffer.from('ệ')) + 1;
  const legacy = new ReadableStream({
    start(controller) {
      controller.enqueue(payloadBytes.subarray(0, split));
      controller.enqueue(payloadBytes.subarray(split));
      controller.close();
    }
  });
  const env = { AI: { run: async () => ({ text: 'OK' }) } };
  assert.equal((await post(null, { stream: legacy, env })).status, 200);

  let cancelled = false;
  const over = new ReadableStream({
    pull(controller) { controller.enqueue(new Uint8Array(24 * 1024 + 1)); },
    cancel() { cancelled = true; }
  }, { highWaterMark: 0 });
  assert.equal((await post(null, { stream: over })).status, 413);
  assert.equal(cancelled, true);
});

test('invalid base64 and decoder errors are safe 400 responses before inference', async () => {
  const run = mock.fn();
  const env = { AI: { run } };
  for (const audioBase64 of ['', 'bad audio', 'YQ=', 'Y=Q=', 'YWE\n']) {
    const response = await post({ ...sttPayload, audioBase64 }, { env });
    assert.equal(response.status, 400);
    assert.equal((await response.json()).error, 'Invalid base64 audio');
  }
  mock.method(globalThis, 'atob', () => { throw new Error('decoder internals'); });
  const response = await post(sttPayload, { env });
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, 'Invalid base64 audio');
  assert.equal(run.mock.callCount(), 0);
});

test('STT rejects unsupported MIME, engine, and language values before inference', async () => {
  const run = mock.fn();
  for (const extra of [{ mimeType: 'text/plain' }, { engine: 'other' }, { language: 'unknown' }]) {
    assert.equal((await post({ ...sttPayload, ...extra }, { env: { AI: { run } } })).status, 400);
  }
  assert.equal(run.mock.callCount(), 0);
});

test('Android audio MIME types remain compatible with the STT backend', async () => {
  const run = mock.fn(async () => ({ text: 'OK' }));
  for (const mimeType of ['audio/webm;codecs=opus', 'audio/3gpp']) {
    const response = await post({ ...sttPayload, mimeType, language: 'en-US' }, {
      origin: android, headers: sttHeaders, env: { AI: { run } }
    });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).text, 'OK');
  }
  assert.deepEqual(run.mock.calls.map(call => call.arguments[1].audio.contentType), ['audio/webm', 'audio/3gpp']);
});

test('large audio never reaches Whisper Base during explicit selection or auto fallback', async () => {
  const audioBase64 = Buffer.alloc(1.5 * 1024 * 1024 + 1).toString('base64');
  const run = mock.fn(async () => ({ text: '' }));
  const options = { headers: sttHeaders, env: { AI: { run } } };
  const explicit = await post({ ...sttPayload, audioBase64, engine: 'whisper-base' }, options);
  assert.equal(explicit.status, 413);
  assert.equal(run.mock.callCount(), 0);
  const auto = await post({ ...sttPayload, audioBase64, engine: 'auto' }, options);
  assert.equal(auto.status, 502);
  assert.equal(run.mock.callCount(), 2);
  assert.ok(run.mock.calls.every(call => !Array.isArray(call.arguments[1].audio)));
});

test('invalid JSON shapes and empty LLM prompts are rejected', async () => {
  for (const payload of [[], null, 1, 'text', true, {}, { userPrompt: '  ' }]) {
    assert.equal((await post(payload)).status, 400);
  }
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('{'));
      controller.close();
    }
  });
  assert.equal((await post(null, { stream })).status, 400);
});

test('WebSocket validates encoding and language and clamps numeric options', async () => {
  const { env, run } = mockUpgrade();
  assert.equal((await ws('?encoding=other', { env })).status, 400);
  assert.equal((await ws('?lang=unknown', { env })).status, 400);
  assert.equal((await ws('?encoding=opus&sample_rate=99999&endpointing=12&lang=VI-VN', { env })).status, 101);
  const [, options, init] = run.mock.calls[0].arguments;
  assert.equal(options.encoding, 'opus');
  assert.equal(options.sample_rate, '48000');
  assert.equal(options.endpointing, '100');
  assert.equal(options.language, 'vi');
  assert.deepEqual(init, { websocket: true });
  assert.equal((await ws('?lang=auto&sample_rate=not-a-number', { env })).status, 101);
  assert.equal(run.mock.calls[1].arguments[1].sample_rate, '16000');
  assert.equal(run.mock.calls[1].arguments[1].endpointing, '500');
  assert.equal(run.mock.calls[1].arguments[1].language, undefined);
});

test('the dict cache skips long terms, control characters, and context', async () => {
  const cache = mockCache();
  try {
    const env = { AI: { run: async () => ({ response: '{"vi":"ví dụ"}' }) } };
    for (const extra of [{ term: 'a'.repeat(81) }, { term: 'two\nwords' }, { term: 'Example\n' }, { contextSentence: 'An example' }]) {
      assert.equal((await post({ ...dictPayload, ...extra }, { env })).status, 200);
    }
    assert.equal(cache.match.mock.callCount(), 0);
    assert.equal(cache.put.mock.callCount(), 0);
  } finally {
    cache.restore();
  }
});

test('the dictionary uses a hashed shared key, waitUntil, and a separate cache-hit limit', async () => {
  const cache = mockCache();
  try {
    const run = mock.fn(async () => ({
      response: JSON.stringify({
        vi: 'ví dụ',
        ieltsUsage: { writingTask1: 'illustrate a prime example', writingTask2: 'serve as a compelling example', speaking: 'for example' },
        commonMistakes: ['Tránh viết "for examples" (không thêm s).']
      })
    }));
    const env = { AI: { run } };
    const ctx = { waitUntil: mock.fn() };
    const fresh = await post(dictPayload, { env, ctx });
    assert.equal(fresh.status, 200);
    const freshJson = await fresh.json();
    assert.equal(freshJson.remainingQuota, 29);
    assert.equal(freshJson.data.ieltsUsage.writingTask2, 'serve as a compelling example');
    assert.equal(freshJson.data.commonMistakes.length, 1);
    assert.equal(ctx.waitUntil.mock.callCount(), 1);
    await ctx.waitUntil.mock.calls[0].arguments[0];
    const hash = createHash('sha256').update('word:en:example').digest('hex');
    const [request, stored] = cache.put.mock.calls[0].arguments;
    assert.equal(request.url, 'https://lp-dict-cache.internal/v3/' + hash);
    assert.equal(request.method, 'GET');
    assert.match(stored.headers.get('Cache-Control'), /max-age=2592000/);
    assert.equal(Object.hasOwn(await stored.json(), 'remainingQuota'), false);

    const cached = await post(dictPayload, { env, clientIp: '203.0.113.9' });
    const data = await cached.json();
    assert.equal(data.cached, true);
    assert.equal(data.data.ieltsUsage.speaking, 'for example');
    assert.equal(Object.hasOwn(data, 'remainingQuota'), false);
    assert.equal(run.mock.callCount(), 1);
    for (let n = 1; n < 600; n++) __internals.checkRateLimit('dict_hit:203.0.113.9', 600);
    expectRateLimit(await post(dictPayload, { env, clientIp: '203.0.113.9' }));
  } finally {
    cache.restore();
  }
});

test('dictionary cache requires a meaningful definition and a bounded entry size', async () => {
  const cache = mockCache();
  try {
    for (const [n, data] of [{ vi: ' ', defEn: 42 }, { vi: 'a'.repeat(17000) }, { defEn: 'A model' }].entries()) {
      const env = { AI: { run: async () => ({ response: JSON.stringify(data) }) } };
      assert.equal((await post({ ...dictPayload, term: 'example' + n }, { env })).status, 200);
    }
    assert.equal(cache.put.mock.callCount(), 1);
  } finally {
    cache.restore();
  }
});

test('upstream and unexpected errors return request IDs and redact secrets in logs', async () => {
  const key = 'AIzaFakeSecretKeyForUnitTest123456';
  const env = { GEMINI_API_KEY: key, JUDGE_PASSKEY: judge, WS_TICKET_SECRET: 'unit-test-ticket-signing' };
  const upstream = 'internal provider error ' + key + ' ' + judge + ' ' + env.WS_TICKET_SECRET
    + ' Bearer unit-test-bearer sk-unitTestFakeToken';
  const stub = mock.method(globalThis, 'fetch', async (target, options) => {
    assert.equal(new URL(target).hostname, 'generativelanguage.googleapis.com');
    assert.ok(options.signal instanceof AbortSignal);
    return Response.json({ error: { message: upstream } }, { status: 502 });
  });
  const response = await post({ userPrompt: 'Test' }, { env });
  assert.equal(stub.mock.callCount(), 1);
  assert.equal(response.status, 502);
  const result = await response.json();
  assert.deepEqual(Object.keys(result).sort(), ['code', 'error', 'requestId']);
  assert.equal(result.error, 'Proxy inference failed');
  assert.equal(result.code, 'LLM_FAILED');
  assert.match(result.requestId, /^[0-9a-f-]{36}$/);
  const log = JSON.parse(loggedErrors.mock.calls[0].arguments[0]);
  assert.equal(log.requestId, result.requestId);
  assert.match(log.message, /\[REDACTED\]/);
  for (const value of [key, judge, env.WS_TICKET_SECRET, 'unit-test-bearer', 'sk-unitTestFakeToken']) {
    assert.equal(log.message.includes(value), false);
    assert.equal(JSON.stringify(result).includes(value), false);
  }

  const failed = await worker.fetch({ headers: { get: () => { throw new Error(upstream); } } }, env);
  assert.equal(failed.status, 500);
  const failedBody = await failed.json();
  assert.equal(failedBody.error, 'Internal server error');
  assert.equal(JSON.parse(loggedErrors.mock.calls[1].arguments[0]).requestId, failedBody.requestId);
});

test('WebSocket returns upstream 101 Response directly for workerd pass-through safety', async () => {
  const { env } = mockUpgrade();
  const upstream = new Response(null, { status: 101, webSocket: { direct: true } });
  env.AI.run = async () => upstream;
  const response = await ws('', { env });
  assert.equal(response, upstream);
});

test('KV ticket storage errors fall back to cache and in-isolate map without 500', async () => {
  const cache = mockCache();
  try {
    const { env } = mockUpgrade();
    env.LP_TICKETS = {
      get: mock.fn(async () => { throw new Error('KV daily write quota exceeded ' + judge); }),
      put: mock.fn(async () => { throw new Error('KV write failed'); })
    };
    const issued = await (await post({ action: 'ws_ticket' }, { env, headers: judgeHeaders })).json();
    const first = await ws('?ticket=' + issued.ticket, { env });
    assert.equal(first.status, 101);
    assert.equal(cache.put.mock.callCount(), 1);
    const errLog = JSON.parse(loggedErrors.mock.calls[0].arguments[0]);
    assert.equal(errLog.event, 'ws_ticket_kv_error');
    assert.equal(errLog.message.includes(judge), false);
    assert.equal((await ws('?ticket=' + issued.ticket, { env })).status, 403);
    __internals.resetState();
    assert.equal((await ws('?ticket=' + issued.ticket, { env })).status, 403);
  } finally {
    cache.restore();
  }
});

test('empty judge passkey header is rejected on POST and STT base64 trims whitespace', async () => {
  const env = { JUDGE_PASSKEY: judge, AI: { run: async () => ({ text: 'hello' }) } };
  const emptyLlm = await post({ userPrompt: 'Hi' }, { env, headers: { 'X-LP-Judge-Passkey': '' } });
  assert.equal(emptyLlm.status, 403);
  const emptyStt = await post(sttPayload, { env, headers: { ...sttHeaders, 'X-LP-Judge-Passkey': '' } });
  assert.equal(emptyStt.status, 403);

  const padded = await post(
    { ...sttPayload, audioBase64: 'data:audio/wav;base64, QUJDRA== \n' },
    { env, headers: sttHeaders }
  );
  assert.equal(padded.status, 200);
  assert.equal((await padded.json()).text, 'hello');
});

test('writing_grade returns quota metadata and isolates its bucket from llm and dict', async () => {
  const env = { AI: { run: async () => ({ response: '{"scores":{"tr":7}}' }) } };
  const res = await post({ action: 'writing_grade', userPrompt: 'Grade essay' }, { env });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.remainingQuota, 4);
  assert.equal(data.quota.limit, 5);
  assert.equal(data.quota.remaining, 4);
  assert.equal(data.quota.burstLimit, 3);
  assert.equal(data.quota.burstRemaining, 2);
  assert.equal(data.quota.period, '24h');
  assert.ok(Date.parse(data.quota.resetAt) > Date.now());

  const statusRes = await post({ action: 'quota_status' }, { env });
  assert.equal(statusRes.status, 200);
  const statusData = await statusRes.json();
  assert.equal(statusData.quotas.writing.used, 1);
  assert.equal(statusData.quotas.writing.remaining, 4);
  assert.equal(statusData.quotas.llm.used, 0);
  assert.equal(statusData.quotas.llm.remaining, 15);
  assert.equal(statusData.quotas.dict.used, 0);
  assert.equal(statusData.quotas.dict.remaining, 30);
});

test('writing_grade and llm do not consume quota on upstream 502 or invalid JSON', async () => {
  const key = 'AIzaFakeSecretKeyForUnitTest123456';
  const envFail = { GEMINI_API_KEY: key };
  const stub = mock.method(globalThis, 'fetch', async () => Response.json({ error: { message: 'upstream down' } }, { status: 502 }));
  const failWriting = await post({ action: 'writing_grade', userPrompt: 'Grade' }, { env: envFail });
  assert.equal(failWriting.status, 502);
  const failLlm = await post({ userPrompt: 'Speak' }, { env: envFail });
  assert.equal(failLlm.status, 502);
  assert.equal(stub.mock.callCount(), 2);

  const envBadJson = { AI: { run: async () => ({ response: 'not valid json' }) } };
  const badJsonRes = await post({ action: 'writing_grade', userPrompt: 'Grade' }, { env: envBadJson });
  assert.equal(badJsonRes.status, 502);

  const statusRes = await post({ action: 'quota_status' }, { env: envBadJson });
  const statusData = await statusRes.json();
  assert.equal(statusData.quotas.writing.used, 0);
  assert.equal(statusData.quotas.writing.remaining, 5);
  assert.equal(statusData.quotas.llm.used, 0);
  assert.equal(statusData.quotas.llm.remaining, 15);
});

test('writing_grade enforces hourly burst (3/h) and daily (5/24h) limits with 429 and quota', async () => {
  let now = Date.now();
  mock.method(Date, 'now', () => now);
  const env = { AI: { run: async () => ({ response: '{"ok":true}' }) } };

  for (let i = 0; i < 3; i++) {
    const okRes = await post({ action: 'writing_grade', userPrompt: 'Grade ' + i }, { env });
    assert.equal(okRes.status, 200);
  }
  const burstBlocked = await post({ action: 'writing_grade', userPrompt: 'Burst 4' }, { env });
  expectRateLimit(burstBlocked);
  const burstBody = await burstBlocked.json();
  assert.equal(burstBody.quota.burstRemaining, 0);
  assert.equal(burstBody.quota.remaining, 2);

  now += 61 * 60 * 1000;
  for (let i = 3; i < 5; i++) {
    const okRes = await post({ action: 'writing_grade', userPrompt: 'Grade ' + i }, { env });
    assert.equal(okRes.status, 200);
  }
  const dayBlocked = await post({ action: 'writing_grade', userPrompt: 'Day 6' }, { env });
  expectRateLimit(dayBlocked);
  const dayBody = await dayBlocked.json();
  assert.equal(dayBody.quota.remaining, 0);
  assert.equal(dayBody.quota.used, 5);
});

test('writing_grade persists daily quota in LP_QUOTA KV and falls back cleanly on KV errors', async () => {
  const store = new Map();
  const kvEnv = {
    AI: { run: async () => ({ response: '{"scores":{"tr":7}}' }) },
    LP_QUOTA: {
      get: mock.fn(async k => store.get(k) ?? null),
      put: mock.fn(async (k, v) => { store.set(k, v); })
    }
  };
  const first = await post({ action: 'writing_grade', userPrompt: 'Essay 1' }, { env: kvEnv });
  assert.equal(first.status, 200);
  const putKeys = kvEnv.LP_QUOTA.put.mock.calls.map(c => c.arguments[0]);
  assert.equal(putKeys.filter(k => k.startsWith('quota:writing_day:')).length, 1);
  assert.equal(putKeys.filter(k => k.startsWith('usage:day:')).length, 1);
  assert.equal((await first.json()).quota.remaining, 4);

  __internals.resetState();
  const statusAfterReset = await post({ action: 'quota_status' }, { env: kvEnv });
  assert.equal((await statusAfterReset.json()).quotas.writing.remaining, 4);

  const brokenKvEnv = {
    AI: { run: async () => ({ response: '{"scores":{"tr":7}}' }) },
    LP_QUOTA: {
      get: mock.fn(async () => { throw new Error('KV read error'); }),
      put: mock.fn(async () => { throw new Error('KV write error'); })
    }
  };
  const second = await post({ action: 'writing_grade', userPrompt: 'Essay 2' }, { env: brokenKvEnv });
  assert.equal(second.status, 200);
  assert.equal((await second.json()).quota.remaining, 4);
});

test('writing_grade handles Task 1 chartImage vision (Gemini + Workers AI fallback) and validates limits', async () => {
  const pngB64 = Buffer.from('fake-png-bytes').toString('base64');
  const geminiStub = mock.method(globalThis, 'fetch', async (_url, opts) => {
    const body = JSON.parse(opts.body);
    const parts = body.contents[0].parts;
    assert.equal(parts.length, 2);
    assert.equal(parts[1].inlineData.mimeType, 'image/webp');
    assert.equal(parts[1].inlineData.data, pngB64);
    return Response.json({
      candidates: [{ content: { parts: [{ text: '{"chartReadingVi":"ok"}' }] } }]
    });
  });
  const gemRes = await post({
    action: 'writing_grade',
    userPrompt: 'Task 1',
    chartImage: { mimeType: 'image/webp', base64: `data:image/webp;base64,${pngB64}` }
  }, {
    headers: { 'X-LP-Action': 'writing_grade' },
    env: { GEMINI_API_KEY: 'AIzaFakeSecretKeyForUnitTest123456' }
  });
  assert.equal(gemRes.status, 200);
  assert.equal((await gemRes.json()).visionUsed, true);
  assert.equal(geminiStub.mock.callCount(), 1);

  const workersCalls = [];
  const workersEnv = {
    AI: {
      run: async (model, input) => {
        workersCalls.push({ model, input });
        if (Array.isArray(input?.messages?.[1]?.content)) throw new Error('vision unavailable');
        return { response: '{"scores":{"tr":6.5}}' };
      }
    }
  };
  const fallbackRes = await post({
    action: 'writing_grade',
    userPrompt: 'Task 1',
    chartImage: { mimeType: 'image/png', base64: pngB64 }
  }, { env: workersEnv, clientIp: '203.0.113.21' });
  assert.equal(fallbackRes.status, 200);
  const fallbackData = await fallbackRes.json();
  assert.equal(fallbackData.visionUsed, false);
  assert.equal(workersCalls[0].model, '@cf/google/gemma-4-26b-a4b-it');
  assert.equal(workersCalls[1].model, '@cf/meta/llama-4-scout-17b-16e-instruct');
  assert.equal(workersCalls[2].model, '@cf/google/gemma-4-26b-a4b-it');

  assert.equal((await post({
    action: 'writing_grade',
    userPrompt: 'Task 1',
    chartImage: { mimeType: 'image/gif', base64: pngB64 }
  }, { env: workersEnv, clientIp: '203.0.113.22' })).status, 400);

  assert.equal((await post({
    action: 'writing_grade',
    userPrompt: 'Task 1',
    chartImage: { mimeType: 'image/png', base64: 'bad!base64' }
  }, { env: workersEnv, clientIp: '203.0.113.22' })).status, 400);

  const oversizedImg = Buffer.alloc(450 * 1024 + 1).toString('base64');
  assert.equal((await post({
    action: 'writing_grade',
    userPrompt: 'Task 1',
    chartImage: { mimeType: 'image/png', base64: oversizedImg }
  }, { env: workersEnv, clientIp: '203.0.113.22' })).status, 413);

  const oversizedLlm = 'a'.repeat(24 * 1024);
  const bypassHeaders = { 'X-LP-Action': 'writing_grade' };
  assert.equal((await post({ userPrompt: oversizedLlm }, { headers: bypassHeaders, env: workersEnv })).status, 413);
  assert.equal((await post({ ...dictPayload, term: oversizedLlm }, { headers: bypassHeaders, env: workersEnv })).status, 413);
  assert.equal((await post({ action: 'ws_ticket', note: oversizedLlm }, {
    headers: { ...bypassHeaders, ...judgeHeaders },
    env: { JUDGE_PASSKEY: judge }
  })).status, 413);
});

test('fetchAllowedChartImage enforces SSRF allowlist, safe redirects, MIME and size caps', async () => {
  const { fetchAllowedChartImage } = __internals;
  await assert.rejects(() => fetchAllowedChartImage('https://evil.example.com/chart.png', 'r1', {}), /host not allowed/i);
  await assert.rejects(() => fetchAllowedChartImage('http://s4-media1.study4.com/chart.png', 'r2', {}), /HTTPS/i);
  await assert.rejects(() => fetchAllowedChartImage('https://127.0.0.1/chart.png', 'r3', {}), /host not allowed/i);

  const imgBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  mock.method(globalThis, 'fetch', async (url) => {
    if (String(url).includes('redirect-bad')) {
      return new Response(null, { status: 302, headers: { Location: 'https://evil.internal/secret.png' } });
    }
    if (String(url).includes('redirect-ok')) {
      return new Response(null, { status: 302, headers: { Location: 'https://lh7-rt.googleusercontent.com/final.png' } });
    }
    if (String(url).includes('bad-mime')) {
      return new Response('<html>not image</html>', { status: 200, headers: { 'Content-Type': 'text/html' } });
    }
    if (String(url).includes('too-big')) {
      return new Response(new Uint8Array(1600 * 1024), { status: 200, headers: { 'Content-Type': 'image/png' } });
    }
    return new Response(imgBytes, { status: 200, headers: { 'Content-Type': 'image/png' } });
  });

  await assert.rejects(
    () => fetchAllowedChartImage('https://s4-media1.study4.com/redirect-bad.png', 'r4', {}),
    /host not allowed/i
  );

  const ok = await fetchAllowedChartImage('https://s4-media1.study4.com/redirect-ok.png', 'r5', {});
  assert.equal(ok.mimeType, 'image/png');
  assert.equal(ok.base64, Buffer.from(imgBytes).toString('base64'));
  assert.equal(ok.fetchedRemote, true);

  assert.equal(await fetchAllowedChartImage('https://s4-media1.study4.com/bad-mime.png', 'r6', {}), null);
  assert.equal(await fetchAllowedChartImage('https://s4-media1.study4.com/too-big.png', 'r7', {}), null);
});

test('writing_grade pipeline v2 streams NDJSON progress, fetches remote chartImageUrl, consumes 1 quota, and survives phase 3 failure', async () => {
  const pngBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  mock.method(globalThis, 'fetch', async (url) => {
    if (String(url).startsWith('https://s4-media1.study4.com/')) {
      return new Response(pngBytes, { status: 200, headers: { 'Content-Type': 'image/png' } });
    }
    throw new Error('Unexpected fetch: ' + url);
  });

  let aiCalls = 0;
  const env = {
    AI: {
      run: async (model, input) => {
        aiCalls++;
        if (aiCalls === 1) {
          assert.equal(model, '@cf/google/gemma-4-26b-a4b-it');
          assert.ok(Array.isArray(input.messages[1].content));
          return { response: '<think>look at chart</think>{"chartReadingVi":"Sơ đồ 9 giai đoạn cá hồi.","chartFactsEn":"9 stages from egg to adult"}' };
        }
        if (aiCalls === 2) {
          return {
            choices: [{
              message: {
                content: '<think>grading</think>{"scores":{"tr":7,"cc":8,"lr":7,"gra":7},"summaryVi":"Tốt.","criteriaFeedback":{"tr":"ok","cc":"ok","lr":"ok","gra":"ok"},"nextBandTips":{"tr":"t","cc":"t","lr":"t","gra":"t"},"criteriaIssues":{"tr":[],"cc":[],"lr":[],"gra":[]}}'
              }
            }]
          };
        }
        throw new Error('Phase 3 upgrade timeout');
      }
    }
  };

  const res = await post({
    action: 'writing_grade',
    pipeline: 'v2',
    streamProgress: true,
    chartImageUrl: 'https://s4-media1.study4.com/media/salmon.png',
    stages: {
      chartSystemPrompt: 'Inspect chart',
      chartUserPrompt: 'Inspect salmon diagram',
      scoreSystemPrompt: 'Score essay',
      scoreUserPrompt: JSON.stringify({ prompt: 'Salmon', studentEssay: 'Essay text' }),
      upgradeSystemPrompt: 'Upgrade essay',
      upgradeUserPrompt: JSON.stringify({ prompt: 'Salmon', studentEssay: 'Essay text' })
    }
  }, { env, clientIp: '203.0.113.55' });

  assert.equal(res.status, 200);
  assert.match(res.headers.get('Content-Type'), /application\/x-ndjson/i);
  const rawBody = await res.text();
  const events = rawBody.trim().split('\n').map(l => JSON.parse(l));
  assert.ok(events.some(e => e.type === 'progress' && e.phase === 'chart'));
  assert.ok(events.some(e => e.type === 'chart' && e.visionUsed === true));
  assert.ok(events.some(e => e.type === 'progress' && e.phase === 'score'));
  assert.ok(events.some(e => e.type === 'scored'));
  const resultEvt = events.find(e => e.type === 'result');
  assert.ok(resultEvt);
  assert.equal(resultEvt.data.visionUsed, true);
  assert.equal(resultEvt.data.quota.used, 1);
  assert.equal(resultEvt.data.quota.remaining, 4);
  const parsedResult = JSON.parse(resultEvt.data.text);
  assert.equal(parsedResult.chartReadingVi, 'Sơ đồ 9 giai đoạn cá hồi.');
  assert.equal(parsedResult.scores.tr, 7);
});

test('extractWorkersAiText, stripThinkingTags, and JSON fallback handle reasoning_content & empty choices safely', async () => {
  const { extractWorkersAiText, stripThinkingTags } = __internals;
  assert.equal(
    extractWorkersAiText({ choices: [{ message: { content: null, reasoning_content: 'only reasoning' } }] }),
    ''
  );
  assert.equal(
    stripThinkingTags('<thought>internal trace</thought>{"ok":true}<think>extra</think>'),
    '{"ok":true}'
  );

  const triedModels = [];
  const seenInputs = [];
  const env = {
    AI: {
      run: async (model, input) => {
        triedModels.push(model);
        seenInputs.push({ model, input });
        if (model === '@cf/google/gemma-4-26b-a4b-it') {
          return { choices: [{ message: { content: null, reasoning_content: 'ran out of tokens' } }] };
        }
        return { choices: [{ message: { content: '{"scores":{"tr":7,"cc":7,"lr":7,"gra":7}}' } }] };
      }
    }
  };

  const res = await post({
    action: 'writing_grade',
    userPrompt: 'Task 2 essay'
  }, { env, clientIp: '203.0.113.66' });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.model, '@cf/meta/llama-4-scout-17b-16e-instruct');
  assert.deepEqual(triedModels, [
    '@cf/google/gemma-4-26b-a4b-it',
    '@cf/meta/llama-4-scout-17b-16e-instruct'
  ]);
  assert.deepEqual(seenInputs[0].input.chat_template_kwargs, { enable_thinking: false });
  assert.equal(seenInputs[1].input.chat_template_kwargs, undefined);

  const repaired = __internals.extractJsonObjectFromText('{"scores":{"tr":7,"cc":7,},"arr":[1,2,],}');
  assert.deepEqual(repaired, { scores: { tr: 7, cc: 7 }, arr: [1, 2] });
});

test('fail-closed passkey mode blocks unauthenticated POST and WebSocket before reading body or running AI', async () => {
  const aiRun = mock.fn(async () => ({ response: '{"ok":true}' }));
  for (const env of [{ REQUIRE_JUDGE_PASSKEY: undefined, AI: { run: aiRun }, JUDGE_PASSKEY: judge }, { REQUIRE_JUDGE_PASSKEY: 'true', AI: { run: aiRun }, JUDGE_PASSKEY: judge }]) {
    for (const payload of [
      { userPrompt: 'Hello' },
      { action: 'writing_grade', userPrompt: 'Essay' },
      dictPayload,
      sttPayload,
      { action: 'quota_status' },
      { action: 'ws_ticket' }
    ]) {
      const body = idleStream();
      const res = await post(null, { env, stream: body.stream, headers: payload.action === 'stt' ? sttHeaders : undefined });
      assert.equal(res.status, 403);
      assert.equal(body.pulls(), 0);
      assert.equal((await res.json()).code, 'PASSKEY_REQUIRED');
    }
    const wsRes = await ws('', { env });
    assert.equal(wsRes.status, 403);
    assert.equal((await wsRes.json()).code, 'PASSKEY_REQUIRED');
  }
  assert.equal(aiRun.mock.callCount(), 0);
});

test('fail-closed passkey mode allows requests with valid X-LP-Judge-Passkey and WebSocket tickets', async () => {
  const { env: wsBaseEnv, run: wsRun, socket } = mockUpgrade();
  const env = {
    REQUIRE_JUDGE_PASSKEY: 'true',
    JUDGE_PASSKEY: judge,
    AI: { run: async () => ({ response: '{"scores":{"tr":7,"cc":7,"lr":7,"gra":7}}' }) }
  };

  const gradeRes = await post({ action: 'writing_grade', userPrompt: 'Essay' }, { env, headers: judgeHeaders });
  assert.equal(gradeRes.status, 200);
  const gradeBody = await gradeRes.json();
  assert.equal(gradeBody.judgeMode, true);

  const ticketRes = await post({ action: 'ws_ticket' }, { env, headers: judgeHeaders });
  assert.equal(ticketRes.status, 200);
  const { ticket } = await ticketRes.json();

  const wsEnv = { ...wsBaseEnv, REQUIRE_JUDGE_PASSKEY: 'true' };
  const wsRes = await ws('?ticket=' + ticket, { env: wsEnv });
  assert.equal(wsRes.status, 101);
  assert.equal(wsRes.webSocket, socket);
  assert.equal(wsRun.mock.callCount(), 1);
});

test('LP_QUOTA KV keys hash client IP instead of storing raw IP addresses', async () => {
  const storedKeys = [];
  const kvEnv = {
    REQUIRE_JUDGE_PASSKEY: 'true',
    JUDGE_PASSKEY: judge,
    WS_TICKET_SECRET: 'kv-hash-secret',
    AI: { run: async () => ({ response: '{"scores":{"tr":7}}' }) },
    LP_QUOTA: {
      get: mock.fn(async k => { storedKeys.push(k); return null; }),
      put: mock.fn(async k => { storedKeys.push(k); })
    }
  };

  const res = await post({ action: 'writing_grade', userPrompt: 'Essay' }, { env: kvEnv, headers: judgeHeaders, clientIp: ip });
  assert.equal(res.status, 200);
  assert.ok(storedKeys.length >= 2);
  for (const key of storedKeys) {
    assert.equal(key.includes(ip), false);
    assert.match(key, /^(quota:writing_day:judge:[a-f0-9]{24}|usage:day:\d{4}-\d{2}-\d{2})$/);
  }
});

test('speaking_grade and exam_grade support rich system prompts (>2500 chars), >24KB bodies, repair JSON, and do not consume quota on invalid JSON', async () => {
  const longSys = 'SYSPROMPT_START ' + 'r'.repeat(3200) + ' SYSPROMPT_END';
  const longUsr = 'u'.repeat(25 * 1024);
  let seenSys = '';
  let seenMaxTokens = 0;

  const env = {
    REQUIRE_JUDGE_PASSKEY: 'true',
    JUDGE_PASSKEY: judge,
    AI: {
      run: async (_model, input) => {
        seenSys = input.messages[0].content;
        seenMaxTokens = input.max_tokens;
        return { response: '{"scores":{"fc":7,"lr":7,"gra":7,"pr":7,},"summaryVi":"Line1\nLine2"}' };
      }
    }
  };

  const spRes = await post({
    action: 'speaking_grade',
    systemPrompt: longSys,
    userPrompt: longUsr,
    maxOutputTokens: 3400
  }, { env, headers: { ...judgeHeaders, 'X-LP-Action': 'speaking_grade' } });
  assert.equal(spRes.status, 200);
  assert.ok(seenSys.includes('SYSPROMPT_END'), 'speaking_grade must not truncate 3200-char systemPrompt');
  assert.equal(seenMaxTokens, 3400);

  const repaired = __internals.extractJsonObjectFromText('```json\n{"summaryVi":"Line 1\nLine 2","arr":[1,2,],}\n```');
  assert.deepEqual(repaired, { summaryVi: 'Line 1\nLine 2', arr: [1, 2] });
  assert.equal(__internals.extractJsonObjectFromText('not json at all'), null);

  const badEnv = {
    REQUIRE_JUDGE_PASSKEY: 'true',
    JUDGE_PASSKEY: judge,
    AI: { run: async () => ({ response: 'not valid json output' }) }
  };
  const badExam = await post({
    action: 'exam_grade',
    systemPrompt: 'Grade HSK',
    userPrompt: 'My Chinese essay'
  }, { env: badEnv, headers: judgeHeaders, clientIp: '203.0.113.91' });
  assert.equal(badExam.status, 502);

  const qRes = await post({ action: 'quota_status' }, { env: badEnv, headers: judgeHeaders, clientIp: '203.0.113.91' });
  const qData = await qRes.json();
  assert.equal(qData.quotas.llm.used, 0);
});

test('runGemini retries next candidate model on 429 and 503 before falling back', async () => {
  const calls = [];
  const sampleJson = JSON.stringify({
    targetBand: '8.0–8.5',
    paragraphs: [
      { role: 'intro', labelVi: 'Mở bài', en: 'The chart illustrates...', vi: 'Biểu đồ minh họa...' },
      { role: 'overview', labelVi: 'Tổng quan', en: 'Overall, renewable energy...', vi: 'Nhìn chung...' }
    ]
  });
  mock.method(globalThis, 'fetch', async (reqUrl) => {
    const u = String(reqUrl);
    calls.push(u);
    if (calls.length === 1) {
      return Response.json({ error: { message: 'Rate limit 429' } }, { status: 429 });
    }
    if (calls.length === 2) {
      return Response.json({ error: { message: 'Service unavailable 503' } }, { status: 503 });
    }
    return Response.json({
      candidates: [{ content: { parts: [{ text: sampleJson }] } }]
    });
  });

  const res = await post({
    action: 'writing_sample',
    model: 'gemini-2.5-pro',
    systemPrompt: 'Generate sample',
    userPrompt: 'Task 2 prompt'
  }, {
    env: {
      REQUIRE_JUDGE_PASSKEY: 'true',
      JUDGE_PASSKEY: judge,
      GEMINI_API_KEY: 'AIzaFakeSecretKeyForUnitTest123456'
    },
    headers: judgeHeaders,
    clientIp: '203.0.113.92'
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(calls.length, 3);
  assert.match(calls[0], /gemini-2\.5-pro:generateContent$/);
  assert.match(calls[1], /gemini-2\.5-flash:generateContent$/);
  assert.match(calls[2], /gemini-2\.5-flash-lite:generateContent$/);
  assert.equal(body.provider, 'gemini');
  assert.equal(body.model, 'gemini-2.5-flash-lite');
});

test('writing_sample supports Task 1 chartImage & chartImageUrl (>24KB), enforces passkey, and skips quota on invalid JSON', async () => {
  const validPngB64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
  const bigPad = 'p'.repeat(30 * 1024);
  let seenVisionInput = null;
  const env = {
    REQUIRE_JUDGE_PASSKEY: 'true',
    JUDGE_PASSKEY: judge,
    AI: {
      run: async (_model, input) => {
        seenVisionInput = input;
        return {
          response: JSON.stringify({
            targetBand: '8.0–8.5',
            paragraphs: [
              { role: 'intro', labelVi: 'Mở bài', en: 'The chart shows...', vi: 'Biểu đồ...' },
              { role: 'overview', labelVi: 'Tổng quan', en: 'Overall, solar rose.', vi: 'Nhìn chung...' }
            ]
          })
        };
      }
    }
  };

  // Unauthenticated request rejected when REQUIRE_JUDGE_PASSKEY=true
  const unauth = await post({
    action: 'writing_sample',
    userPrompt: 'Task 1',
    chartImage: { mimeType: 'image/png', base64: validPngB64 }
  }, { env, headers: { 'X-LP-Action': 'writing_sample' }, clientIp: '203.0.113.93' });
  assert.equal(unauth.status, 403);

  // Authenticated request >24KB with inline chartImage succeeds via Workers AI Vision
  const okRes = await post({
    action: 'writing_sample',
    systemPrompt: 'Sample sys',
    userPrompt: 'Task 1 ' + bigPad,
    chartImage: { mimeType: 'image/png', base64: validPngB64 }
  }, { env, headers: { ...judgeHeaders, 'X-LP-Action': 'writing_sample' }, clientIp: '203.0.113.93' });
  assert.equal(okRes.status, 200);
  const okBody = await okRes.json();
  assert.equal(okBody.visionUsed, true);
  assert.ok(Array.isArray(seenVisionInput?.messages?.[1]?.content));
  assert.equal(seenVisionInput.messages[1].content[1]?.type, 'image_url');

  // Remote chartImageUrl allowlist fetch
  const remoteBytes = Uint8Array.from(atob(validPngB64), c => c.charCodeAt(0));
  mock.method(globalThis, 'fetch', async () => new Response(remoteBytes, {
    status: 200,
    headers: { 'Content-Type': 'image/png' }
  }));
  const remoteRes = await post({
    action: 'writing_sample',
    systemPrompt: 'Sample sys',
    userPrompt: 'Task 1 remote',
    chartImageUrl: 'https://s4-media1.study4.com/chart-sample.png'
  }, { env, headers: judgeHeaders, clientIp: '203.0.113.94' });
  assert.equal(remoteRes.status, 200);
  assert.equal((await remoteRes.json()).visionUsed, true);

  // Invalid JSON does not consume llm quota
  const badEnv = {
    REQUIRE_JUDGE_PASSKEY: 'true',
    JUDGE_PASSKEY: judge,
    AI: { run: async () => ({ response: 'not json at all' }) }
  };
  const badRes = await post({
    action: 'writing_sample',
    systemPrompt: 'Sample sys',
    userPrompt: 'Task 2'
  }, { env: badEnv, headers: judgeHeaders, clientIp: '203.0.113.95' });
  assert.equal(badRes.status, 502);

  const qRes = await post({ action: 'quota_status' }, { env: badEnv, headers: judgeHeaders, clientIp: '203.0.113.95' });
  const qData = await qRes.json();
  assert.equal(qData.quotas.llm.used, 0);
});

test('v1.5.4 tokenBudget: tracks upstream & estimated usage, Neurons budget, EMA, and Judge 200/60 limit', async () => {
  const kvStore = new Map();
  const env = {
    REQUIRE_JUDGE_PASSKEY: 'true',
    JUDGE_PASSKEY: 'judge-secret-154',
    AI: {
      run: async () => ({
        response: '{"scores":{"tr":7,"cc":7,"lr":7,"gra":7},"criteriaIssues":{"tr":[]},"upgradedEssay":"Done"}',
        usage: { prompt_tokens: 1800, completion_tokens: 700, total_tokens: 2500 }
      })
    },
    LP_QUOTA: {
      get: async k => kvStore.get(k) ?? null,
      put: async (k, v) => { kvStore.set(k, v); }
    }
  };
  const headers = { 'X-LP-Judge-Passkey': 'judge-secret-154' };

  // 1. Initial quota_status reports Judge 200/60 + initial tokenBudget
  const s0 = await (await post({ action: 'quota_status' }, { env, headers })).json();
  assert.equal(s0.quotas.writing.limit, 200);
  assert.equal(s0.quotas.writing.burstLimit, 60);
  assert.equal(s0.tokenBudget.dailyNeuronBudget, 10000);
  assert.equal(s0.tokenBudget.usedTokens, 0);
  assert.ok(s0.tokenBudget.estWritingLeft >= 30);

  // 2. Pipeline v2 (2 LLM calls: score + upgrade) aggregates usage and reduces remainingTokensEst & estWritingLeft
  const gRes = await post({
    action: 'writing_grade',
    pipeline: 'v2',
    stages: {
      scoreSystemPrompt: 'Score',
      scoreUserPrompt: 'Essay A',
      upgradeSystemPrompt: 'Upgrade',
      upgradeUserPrompt: 'Fix Essay A'
    }
  }, { env, headers });
  assert.equal(gRes.status, 200);
  const gData = await gRes.json();
  assert.equal(gData.quota.limit, 200);
  assert.equal(gData.quota.remaining, 199);
  assert.equal(gData.usage.totalTokens, 5000);
  assert.equal(gData.usage.source, 'upstream');
  assert.equal(gData.tokenBudget.usedTokens, 5000);
  assert.equal(gData.tokenBudget.lastCallTokens, 5000);
  assert.ok(gData.tokenBudget.usedNeurons > 0);
  assert.ok(gData.tokenBudget.remainingNeurons < s0.tokenBudget.remainingNeurons);
  assert.ok(gData.tokenBudget.remainingTokensEst < s0.tokenBudget.remainingTokensEst);

  const gRes2 = await post({
    action: 'writing_grade',
    pipeline: 'v2',
    stages: {
      scoreSystemPrompt: 'Score',
      scoreUserPrompt: 'Essay B',
      upgradeSystemPrompt: 'Upgrade',
      upgradeUserPrompt: 'Fix Essay B'
    }
  }, { env, headers });
  assert.equal(gRes2.status, 200);
  const gData2 = await gRes2.json();
  assert.ok(gData2.tokenBudget.estWritingLeft < s0.tokenBudget.estWritingLeft);

  // 3. Fallback chars/4 when upstream omits usage
  const est = __internals.extractUsage('gemini', undefined, 400, 120);
  assert.equal(est.source, 'estimated');
  assert.equal(est.promptTokens, 100);
  assert.equal(est.completionTokens, 30);
  assert.equal(est.totalTokens, 130);
});

test('vocab_ocr validates chartImage, runs Gemini & Workers AI vision statelessly', async () => {
  const jpegB64 = Buffer.from('fake-jpeg-bytes').toString('base64');

  // Missing chartImage -> 400
  const missingRes = await post({
    action: 'vocab_ocr',
    userPrompt: 'Extract words'
  }, {
    headers: { 'X-LP-Action': 'vocab_ocr' },
    env: { GEMINI_API_KEY: 'AIzaFakeSecretKeyForUnitTest123456' },
    clientIp: '203.0.113.41'
  });
  assert.equal(missingRes.status, 400);

  // Valid Gemini Vision OCR -> 200, visionUsed=true, inlineData passed
  const cache = mockCache();
  try {
    const geminiStub = mock.method(globalThis, 'fetch', async (_url, opts) => {
      const body = JSON.parse(opts.body);
      const parts = body.contents[0].parts;
      assert.equal(parts.length, 2);
      assert.equal(parts[1].inlineData.mimeType, 'image/jpeg');
      assert.equal(parts[1].inlineData.data, jpegB64);
      return Response.json({
        candidates: [{ content: { parts: [{ text: '{"items":[{"term":"cogent","meaningVi":"thuyết phục"}]}' }] } }]
      });
    });
    const gemRes = await post({
      action: 'vocab_ocr',
      userPrompt: 'OCR list',
      chartImage: { mimeType: 'image/jpeg', base64: jpegB64 }
    }, {
      headers: { 'X-LP-Action': 'vocab_ocr' },
      env: { GEMINI_API_KEY: 'AIzaFakeSecretKeyForUnitTest123456' },
      clientIp: '203.0.113.42'
    });
    assert.equal(gemRes.status, 200);
    const gemData = await gemRes.json();
    assert.equal(gemData.visionUsed, true);
    assert.equal(geminiStub.mock.callCount(), 1);
    assert.equal(cache.put.mock.callCount(), 0); // Stateless: never cached
  } finally {
    cache.restore();
  }

  // Workers AI Vision fallback -> 200, visionUsed=true
  const workersEnv = {
    AI: {
      run: async (_model, input) => {
        if (Array.isArray(input?.messages?.[1]?.content)) {
          return { response: '{"items":[{"term":"lucid","meaningVi":"rõ ràng"}]}' };
        }
        return { response: '{"items":[]}' };
      }
    }
  };
  const wRes = await post({
    action: 'vocab_ocr',
    userPrompt: 'OCR passage',
    chartImage: { mimeType: 'image/jpeg', base64: jpegB64 }
  }, {
    headers: { 'X-LP-Action': 'vocab_ocr' },
    env: workersEnv,
    clientIp: '203.0.113.43'
  });
  assert.equal(wRes.status, 200);
  assert.equal((await wRes.json()).visionUsed, true);
});

test('vocab_enrich accepts valid JSON (object or array) and rejects non-JSON with 502', async () => {
  const okEnv = {
    AI: { run: async () => ({ response: '[{"term":"nuance","meaningVi":"sắc thái"}]' }) }
  };
  const okRes = await post({
    action: 'vocab_enrich',
    userPrompt: 'Enrich nuance'
  }, {
    headers: { 'X-LP-Action': 'vocab_enrich' },
    env: okEnv,
    clientIp: '203.0.113.44'
  });
  assert.equal(okRes.status, 200);

  const badEnv = {
    AI: { run: async () => ({ response: 'Sorry, I cannot help with that.' }) }
  };
  const badRes = await post({
    action: 'vocab_enrich',
    userPrompt: 'Enrich nuance'
  }, {
    headers: { 'X-LP-Action': 'vocab_enrich' },
    env: badEnv,
    clientIp: '203.0.113.45'
  });
  assert.equal(badRes.status, 502);
});

test('vocab_ocr and vocab_enrich honor Content-Length limits matching action tiers', async () => {
  const aiEnv = {
    AI: { run: async () => ({ response: '{"items":[{"term":"lucid","meaningVi":"rõ ràng"}]}' }) }
  };

  // ~240 KB binary image -> ~320 KB base64 (> MAX_BODY_BYTES 24 KB, < MAX_WRITING_BODY_BYTES 600 KB)
  const bigJpegB64 = Buffer.alloc(240 * 1024, 0x41).toString('base64');
  const ocrBody = JSON.stringify({
    action: 'vocab_ocr',
    userPrompt: 'OCR list',
    chartImage: { mimeType: 'image/jpeg', base64: bigJpegB64 }
  });
  const ocrRes = await post(null, {
    stream: ocrBody,
    headers: {
      'X-LP-Action': 'vocab_ocr',
      'Content-Length': String(Buffer.byteLength(ocrBody, 'utf8'))
    },
    env: aiEnv,
    clientIp: '203.0.113.46'
  });
  assert.equal(ocrRes.status, 200);

  // Oversized Content-Length for vocab_ocr (> 600 KB) -> 413
  const ocrTooBig = await post({ action: 'vocab_ocr', userPrompt: 'x' }, {
    headers: {
      'X-LP-Action': 'vocab_ocr',
      'Content-Length': String(600 * 1024 + 1)
    },
    env: aiEnv,
    clientIp: '203.0.113.47'
  });
  assert.equal(ocrTooBig.status, 413);

  // ~40 KB vocab_enrich (> MAX_BODY_BYTES 24 KB, < MAX_EXAM_BODY_BYTES 128 KB)
  const enrichBody = JSON.stringify({
    action: 'vocab_enrich',
    userPrompt: 'a'.repeat(40 * 1024)
  });
  const enrichRes = await post(null, {
    stream: enrichBody,
    headers: {
      'X-LP-Action': 'vocab_enrich',
      'Content-Length': String(Buffer.byteLength(enrichBody, 'utf8'))
    },
    env: aiEnv,
    clientIp: '203.0.113.48'
  });
  assert.equal(enrichRes.status, 200);

  // Oversized Content-Length for vocab_enrich (> 128 KB) -> 413
  const enrichTooBig = await post({ action: 'vocab_enrich', userPrompt: 'x' }, {
    headers: {
      'X-LP-Action': 'vocab_enrich',
      'Content-Length': String(128 * 1024 + 1)
    },
    env: aiEnv,
    clientIp: '203.0.113.49'
  });
  assert.equal(enrichTooBig.status, 413);
});

test('writing_grade rolling 24h KV quota persists across UTC midnight in a fresh isolate', async () => {
  const realNow = Date.now;
  const store = new Map();
  const kvEnv = {
    AI: { run: async () => ({ response: '{"scores":{"tr":7}}' }) },
    LP_QUOTA: {
      get: mock.fn(async k => store.get(k) ?? null),
      put: mock.fn(async (k, v) => { store.set(k, v); })
    }
  };
  try {
    // 23:55 UTC on 2026-12-23
    Date.now = () => Date.parse('2026-12-23T23:55:00Z');
    const first = await post({ action: 'writing_grade', userPrompt: 'Midnight essay' }, { env: kvEnv, clientIp: '203.0.113.99' });
    assert.equal(first.status, 200);
    assert.equal((await first.json()).quota.used, 1);

    // Simulate cold isolate 10 minutes later after UTC midnight (00:05 UTC = 07:05 VN)
    __internals.resetState();
    Date.now = () => Date.parse('2026-12-24T00:05:00Z');
    const status = await post({ action: 'quota_status' }, { env: kvEnv, clientIp: '203.0.113.99' });
    assert.equal(status.status, 200);
    const body = await status.json();
    assert.equal(body.quotas.writing.used, 1);
    assert.equal(body.quotas.writing.remaining, 4);

    // Grade a second essay after UTC midnight (writes merged timestamps into today's KV key)
    Date.now = () => Date.parse('2026-12-24T00:06:00Z');
    const second = await post({ action: 'writing_grade', userPrompt: 'Morning essay' }, { env: kvEnv, clientIp: '203.0.113.99' });
    assert.equal(second.status, 200);
    const secondBody = await second.json();
    assert.equal(secondBody.quota.used, 2);
    assert.equal(secondBody.quota.remaining, 3);

    // Cold isolate again at 00:10 UTC: yesterday's timestamp must NOT be double-counted (2, not 3)
    __internals.resetState();
    Date.now = () => Date.parse('2026-12-24T00:10:00Z');
    const statusAfter = await post({ action: 'quota_status' }, { env: kvEnv, clientIp: '203.0.113.99' });
    assert.equal(statusAfter.status, 200);
    const afterBody = await statusAfter.json();
    assert.equal(afterBody.quotas.writing.used, 2);
    assert.equal(afterBody.quotas.writing.remaining, 3);

    const third = await post({ action: 'writing_grade', userPrompt: 'Third essay' }, { env: kvEnv, clientIp: '203.0.113.99' });
    assert.equal(third.status, 200);
    const thirdBody = await third.json();
    assert.equal(thirdBody.quota.used, 3);
    assert.equal(thirdBody.quota.remaining, 2);
  } finally {
    Date.now = realNow;
  }
});
