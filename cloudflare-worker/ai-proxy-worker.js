const PROD_ORIGINS = new Set([
  'https://imizuto.github.io',
  'https://appassets.androidplatform.net'
]);

const DEV_ORIGINS = new Set([
  'https://localhost',
  'http://localhost',
  'capacitor://localhost',
  'http://127.0.0.1:8899',
  'http://localhost:8899',
  'http://127.0.0.1:8897',
  'http://localhost:8897'
]);

const ALLOWED_GEMINI_MODELS = new Set([
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.5-pro',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite'
]);

const WORKERS_AI_MODELS_GRADE = [
  '@cf/google/gemma-4-26b-a4b-it',
  '@cf/meta/llama-4-scout-17b-16e-instruct',
  '@cf/meta/llama-3.3-70b-instruct-fp8-fast'
];
const WORKERS_AI_MODELS_VISION = [
  '@cf/google/gemma-4-26b-a4b-it',
  '@cf/meta/llama-4-scout-17b-16e-instruct'
];
const WORKERS_AI_MODELS_LIVE = [
  '@cf/meta/llama-4-scout-17b-16e-instruct',
  '@cf/meta/llama-3.3-70b-instruct-fp8-fast'
];
const ALLOWED_CHART_IMAGE_HOSTS = new Set([
  's4-media1.study4.com',
  'lh7-rt.googleusercontent.com',
  'lh7-us.googleusercontent.com',
  'ielts-thanhloan.com',
  'imizuto.github.io'
]);
const MAX_REMOTE_CHART_IMAGE_BYTES = 1536 * 1024;
const WORKERS_AI_STT_NOVA = '@cf/deepgram/nova-3';
const WORKERS_AI_STT_WHISPER_TURBO = '@cf/openai/whisper-large-v3-turbo';
const WORKERS_AI_STT_WHISPER_BASE = '@cf/openai/whisper';
const MAX_BODY_BYTES = 24 * 1024;
const MAX_EXAM_BODY_BYTES = 128 * 1024;
const MAX_WRITING_BODY_BYTES = 600 * 1024;
const MAX_STT_BODY_BYTES = 4 * 1024 * 1024;
const MAX_CHART_IMAGE_BYTES = 450 * 1024;
const WINDOW_MS = 60 * 60 * 1000;
const DAY_WINDOW_MS = 24 * 60 * 60 * 1000;
const WS_TICKET_TTL_MS = 60 * 1000;
const WRITING_PUBLIC_LIMIT_PER_DAY = 5;
const WRITING_PUBLIC_BURST_PER_HOUR = 3;
const WRITING_JUDGE_LIMIT_PER_DAY = 200;
const WRITING_JUDGE_BURST_PER_HOUR = 60;
const DEFAULT_DAILY_NEURON_BUDGET = 10000;
const DEFAULT_GEMINI_DAILY_TOKEN_BUDGET = 1000000;
const DAILY_USAGE_TTL_SEC = 172800;
const NEURON_RATES_PER_1K = new Map([
  ['@cf/google/gemma-4-26b-a4b-it', [25, 110]],
  ['@cf/meta/llama-4-scout-17b-16e-instruct', [25, 80]],
  ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', [27, 205]],
  ['@cf/meta/llama-3.2-11b-vision-instruct', [20, 75]],
  ['@cf/meta/llama-3.1-8b-instruct', [15, 45]]
]);
const DAILY_USAGE_DEFAULTS = {
  usedTokens: 0,
  usedPromptTokens: 0,
  usedCompletionTokens: 0,
  usedNeurons: 0,
  geminiTokens: 0,
  avgTokensPerWriting: 4800,
  avgNeuronsPerWriting: 260,
  avgTokensPerSample: 2400,
  avgNeuronsPerSample: 130
};
const PUBLIC_LIMIT_PER_HOUR = 15;
const PUBLIC_LIMIT_PER_DAY = 40;
const JUDGE_LIMIT_PER_HOUR = 80;
const JUDGE_LIMIT_PER_DAY = 300;
const STT_PUBLIC_LIMIT_PER_HOUR = 180;
const STT_JUDGE_LIMIT_PER_HOUR = 800;
const DICT_PUBLIC_LIMIT_PER_DAY = 60;
const DICT_PUBLIC_LIMIT_PER_HOUR = 30;
const DICT_JUDGE_LIMIT_PER_HOUR = 300;
const QUOTA_STATUS_PUBLIC_LIMIT_PER_HOUR = 120;
const QUOTA_STATUS_JUDGE_LIMIT_PER_HOUR = 300;
const AUTH_FAIL_LIMIT_PER_HOUR = 10;
const WS_TICKET_LIMIT_PER_HOUR = 30;
const DICT_CACHE_HIT_LIMIT_PER_HOUR = 600;
const PRE_BODY_LIMIT_PER_HOUR = 1200;
const MAX_MAP_ENTRIES = 2000;
const MAX_AUDIO_BYTES = 3 * 1024 * 1024;
const MAX_WHISPER_BASE_BYTES = 1.5 * 1024 * 1024;
const DICT_EDGE_CACHE_TTL_SEC = 30 * 24 * 60 * 60;
const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const ipHits = new Map();
const usedWsTickets = new Map();
const dailyUsageMap = new Map();

const WS_ENCODINGS = new Set(['linear16', 'opus', 'mulaw', 'alaw', 'flac', 'mp3', 'ogg']);
const STT_ENGINES = new Set(['auto', 'nova-3', 'whisper-turbo', 'whisper-base']);
const STT_MIME_TYPES = new Set([
  'audio/wav', 'audio/wave', 'audio/x-wav', 'audio/webm', 'audio/ogg', 'audio/mpeg',
  'audio/mp3', 'audio/mp4', 'audio/m4a', 'audio/x-m4a', 'audio/aac', 'audio/flac',
  'audio/3gpp', 'audio/3gpp2'
]);
const textEncoder = new TextEncoder();

function isTruthyEnv(value) {
  return /^(true|1|yes|on)$/i.test(String(value ?? '').trim());
}

function isOriginAllowed(origin, env) {
  return PROD_ORIGINS.has(origin) || (isTruthyEnv(env?.ALLOW_LOCAL_ORIGINS) && DEV_ORIGINS.has(origin));
}

function isOriginRequired(env) {
  return String(env?.REQUIRE_ORIGIN ?? 'true').toLowerCase() !== 'false';
}

function isPasskeyRequired(env) {
  return String(env?.REQUIRE_JUDGE_PASSKEY ?? 'true').toLowerCase() !== 'false';
}

function securityHeaders() {
  return {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    'Cache-Control': 'no-store'
  };
}

function corsHeaders(origin, env) {
  return {
    ...securityHeaders(),
    ...(origin && isOriginAllowed(origin, env) ? { 'Access-Control-Allow-Origin': origin } : {}),
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-LP-Judge-Passkey, X-LP-Action',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}

function jsonResp(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' }
  });
}

function errorResponse(error, code, status, headers, requestId) {
  return jsonResp({ error, code, requestId }, status, headers);
}

function rateResponse(rate, headers, requestId, quotaInfo = null) {
  const payload = {
    error: 'Rate limit exceeded. Please retry later.',
    code: 'RATE_LIMITED',
    requestId
  };
  if (quotaInfo) payload.quota = quotaInfo;
  return jsonResp(payload, 429, {
    ...headers,
    'Retry-After': String(rate.retryAfterSec)
  });
}

function redactSecrets(text, env) {
  let redacted = String(text);
  for (const secret of [env?.GEMINI_API_KEY, env?.JUDGE_PASSKEY, env?.WS_TICKET_SECRET]) {
    if (secret) redacted = redacted.replaceAll(String(secret), '[REDACTED]');
  }
  return redacted
    .replace(/AIza[0-9A-Za-z_-]{20,}|sk-[0-9A-Za-z_-]{12,}|Bearer\s+\S+/gi, '[REDACTED]');
}

function logError(event, requestId, err, env) {
  console.error(JSON.stringify({ event, requestId, message: redactSecrets(err?.message || 'unknown', env) }));
}

function getRawClientIp(request) {
  return request.headers.get('CF-Connecting-IP') || 'local';
}

function normalizeRateLimitIp(ip) {
  if (!ip.includes(':')) return ip;
  let address;
  try {
    address = new URL(`http://[${ip}]/`).hostname.slice(1, -1);
  } catch (_) {
    return ip;
  }
  const [left, right] = address.split('::');
  const prefix = left ? left.split(':') : [];
  const suffix = right ? right.split(':') : [];
  const groups = [...prefix, ...Array(8 - prefix.length - suffix.length).fill('0'), ...suffix]
    .map(part => parseInt(part, 16));
  if (groups.slice(0, 5).every(part => part === 0) && groups[5] === 0xffff) {
    return [groups[6] >> 8, groups[6] & 255, groups[7] >> 8, groups[7] & 255].join('.');
  }
  return `${groups.slice(0, 3).map(part => part.toString(16)).join(':')}:${(groups[3] & 0xff00).toString(16)}::/56`;
}

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function digestString(value) {
  return crypto.subtle.digest('SHA-256', textEncoder.encode(String(value)));
}

async function timingSafeEqualStr(a, b) {
  if (!a || !b) return false;
  const [aHash, bHash] = await Promise.all([digestString(a), digestString(b)]);
  if (typeof crypto.subtle.timingSafeEqual === 'function') {
    return crypto.subtle.timingSafeEqual(aHash, bHash);
  }
  const aBytes = new Uint8Array(aHash);
  const bBytes = new Uint8Array(bHash);
  let diff = 0;
  for (let i = 0; i < aBytes.length; i++) diff |= aBytes[i] ^ bBytes[i];
  return diff === 0;
}

async function isValidJudgePasskey(env, passkey) {
  return timingSafeEqualStr(passkey, env?.JUDGE_PASSKEY);
}

function getWsTicketSecret(env) {
  if (env?.WS_TICKET_SECRET) return 'lp-ws-ticket-v2:' + String(env.WS_TICKET_SECRET);
  return env?.JUDGE_PASSKEY ? 'lp-ws-ticket-v1:' + String(env.JUDGE_PASSKEY) : '';
}

async function hmacSignHex(secret, message) {
  const key = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  return toHex(await crypto.subtle.sign('HMAC', key, textEncoder.encode(message)));
}

async function issueWsTicket(env, rawIp) {
  const exp = Date.now() + WS_TICKET_TTL_MS;
  const nonce = toHex(crypto.getRandomValues(new Uint8Array(12)));
  const sig = await hmacSignHex(getWsTicketSecret(env), `${exp}.${nonce}.${rawIp}`);
  return { ticket: `${exp}.${nonce}.${sig}`, expiresInSec: Math.round(WS_TICKET_TTL_MS / 1000) };
}

function makeRoom(map, isExpired) {
  if (map.size < MAX_MAP_ENTRIES) return;
  for (const [key, value] of map) {
    if (isExpired(value)) map.delete(key);
  }
  while (map.size >= MAX_MAP_ENTRIES) map.delete(map.keys().next().value);
}

async function consumeWsTicket(env, ticket, rawIp, requestId = '') {
  const secret = getWsTicketSecret(env);
  if (!secret || !/^\d{13}\.[a-f0-9]{24}\.[a-f0-9]{64}$/.test(ticket)) return false;
  const [expiry, nonce, sig] = ticket.split('.');
  const exp = Number(expiry);
  const now = Date.now();
  if (exp <= now || exp > now + WS_TICKET_TTL_MS + 5000 || usedWsTickets.has(nonce)) return false;

  const expected = await hmacSignHex(secret, `${exp}.${nonce}.${rawIp}`);
  if (!await timingSafeEqualStr(sig, expected)) return false;
  const verifiedAt = Date.now();
  if (exp <= verifiedAt || usedWsTickets.has(nonce)) return false;
  // Reserve a verified nonce before awaiting shared storage. KV and cache checks are best effort across isolates.
  makeRoom(usedWsTickets, expiresAt => expiresAt <= verifiedAt);
  usedWsTickets.set(nonce, exp);

  const ttlSec = Math.max(1, Math.ceil((exp - verifiedAt) / 1000));
  let sharedChecked = false;
  if (typeof env.LP_TICKETS?.get === 'function' && typeof env.LP_TICKETS?.put === 'function') {
    try {
      if (await env.LP_TICKETS.get('ws:' + nonce)) return false;
      await env.LP_TICKETS.put('ws:' + nonce, '1', { expirationTtl: Math.max(60, ttlSec) });
      sharedChecked = true;
    } catch (err) {
      logError('ws_ticket_kv_error', requestId, err, env);
    }
  }
  if (!sharedChecked && typeof caches !== 'undefined' && caches.default) {
    try {
      const cacheKey = new Request('https://lp-ticket.internal/' + nonce, { method: 'GET' });
      if (await caches.default.match(cacheKey)) return false;
      await caches.default.put(cacheKey, new Response('1', {
        headers: { 'Cache-Control': `max-age=${ttlSec}` }
      }));
    } catch (err) {
      logError('ws_ticket_cache_error', requestId, err, env);
    }
  }
  return true;
}

function isRichGradeAction(action) {
  return action === 'writing_grade' || action === 'writing_sample' || action === 'speaking_grade' || action === 'exam_grade';
}

function isVocabAiAction(action) {
  return action === 'vocab_ocr' || action === 'vocab_enrich';
}

async function readLimitedBody(request, llmMaxBytes, writingMaxBytes, sttMaxBytes, examMaxBytes = MAX_EXAM_BODY_BYTES) {
  if (!request.body) return { ok: true, text: '', byteLength: 0 };

  const actionHint = request.headers.get('X-LP-Action');
  const reader = request.body.getReader();
  const headDecoder = new TextDecoder('utf-8', { fatal: false });
  let body = new Uint8Array(Math.min(4096, llmMaxBytes));
  let total = 0;
  let effectiveLimit = actionHint === 'stt'
    ? sttMaxBytes
    : ((actionHint === 'writing_grade' || actionHint === 'writing_sample' || actionHint === 'vocab_ocr')
      ? writingMaxBytes
      : ((actionHint === 'speaking_grade' || actionHint === 'exam_grade' || actionHint === 'vocab_enrich') ? examMaxBytes : llmMaxBytes));
  let headProbed = actionHint !== null;
  let headPreview = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!headProbed) {
        headPreview += headDecoder.decode(value.subarray(0, 256 - total), { stream: true });
        if (/^\s*\{[^}]{0,240}"action"\s*:\s*"stt"/.test(headPreview)) {
          effectiveLimit = sttMaxBytes;
          headProbed = true;
        } else if (/^\s*\{[^}]{0,240}"action"\s*:\s*"(?:writing_grade|writing_sample|vocab_ocr)"/.test(headPreview)) {
          effectiveLimit = writingMaxBytes;
          headProbed = true;
        } else if (/^\s*\{[^}]{0,240}"action"\s*:\s*"(?:speaking_grade|exam_grade|vocab_enrich)"/.test(headPreview)) {
          effectiveLimit = examMaxBytes;
          headProbed = true;
        } else if (total + value.byteLength >= 256) {
          headPreview += headDecoder.decode();
          if (/^\s*\{[^}]{0,240}"action"\s*:\s*"stt"/.test(headPreview)) {
            effectiveLimit = sttMaxBytes;
          } else if (/^\s*\{[^}]{0,240}"action"\s*:\s*"(?:writing_grade|writing_sample|vocab_ocr)"/.test(headPreview)) {
            effectiveLimit = writingMaxBytes;
          } else if (/^\s*\{[^}]{0,240}"action"\s*:\s*"(?:speaking_grade|exam_grade|vocab_enrich)"/.test(headPreview)) {
            effectiveLimit = examMaxBytes;
          }
          headProbed = true;
        }
      }
      const nextTotal = total + value.byteLength;
      if (nextTotal > effectiveLimit) {
        // Cancellation can settle later for a shared stream. The rejected body needs no further reads.
        reader.cancel().catch(() => {});
        return { ok: false, byteLength: nextTotal };
      }
      if (nextTotal > body.byteLength) {
        const expanded = new Uint8Array(Math.min(effectiveLimit, Math.max(nextTotal, body.byteLength * 2)));
        expanded.set(body.subarray(0, total));
        body = expanded;
      }
      body.set(value, total);
      total = nextTotal;
    }
    return { ok: true, text: new TextDecoder().decode(body.subarray(0, total)), byteLength: total };
  } finally {
    reader.releaseLock();
  }
}

function filterFreshTimestamps(times, windowMs, now) {
  if (!Array.isArray(times) || !times.length) return [];
  const cutoff = now - windowMs;
  const out = [];
  for (const item of times) {
    const ts = Number(item);
    if (Number.isFinite(ts) && ts > cutoff) out.push(ts);
  }
  out.sort((a, b) => a - b);
  return out;
}

function mergeFreshTimestamps(kvTimes, memTimes) {
  if (!kvTimes.length) return memTimes.slice();
  if (!memTimes.length) return kvTimes.slice();
  const kvFreq = new Map();
  const memFreq = new Map();
  for (const t of kvTimes) kvFreq.set(t, (kvFreq.get(t) || 0) + 1);
  for (const t of memTimes) memFreq.set(t, (memFreq.get(t) || 0) + 1);
  const allKeys = new Set([...kvFreq.keys(), ...memFreq.keys()]);
  const merged = [];
  for (const t of allKeys) {
    const count = Math.max(kvFreq.get(t) || 0, memFreq.get(t) || 0);
    for (let i = 0; i < count; i++) merged.push(t);
  }
  merged.sort((a, b) => a - b);
  return merged;
}

function formatWindowStatus(fresh, limit, windowMs, now) {
  const used = fresh.length;
  const ok = used < limit;
  const remaining = Math.max(0, limit - used);
  const resetMs = used > 0 ? fresh[0] + windowMs : now + windowMs;
  const retryAfterSec = ok ? 0 : Math.max(1, Math.ceil((fresh[0] + windowMs - now) / 1000));
  return {
    times: fresh,
    ok,
    used,
    limit,
    remaining,
    retryAfterSec,
    resetAt: new Date(resetMs).toISOString()
  };
}

function readRateLimit(key, limit, windowMs, now) {
  const times = ipHits.get(key)?.times || [];
  const firstFresh = times.findIndex(timestamp => timestamp > now - windowMs);
  const fresh = firstFresh === 0 ? times : firstFresh < 0 ? [] : times.slice(firstFresh);
  const resetMs = fresh.length > 0 ? fresh[0] + windowMs : now + windowMs;
  return {
    times: fresh,
    ok: fresh.length < limit,
    used: fresh.length,
    limit,
    remaining: Math.max(0, limit - fresh.length),
    retryAfterSec: fresh.length < limit ? 0 : Math.max(1, Math.ceil((fresh[0] + windowMs - now) / 1000)),
    resetAt: new Date(resetMs).toISOString()
  };
}

function recordRateLimitHit(key, limit, windowMs = WINDOW_MS, now = Date.now()) {
  const { times } = readRateLimit(key, limit, windowMs, now);
  if (!ipHits.has(key)) makeRoom(ipHits, entry => entry.expiresAt <= now);
  const updated = times.concat(now);
  ipHits.set(key, { times: updated, expiresAt: now + windowMs });
  return formatWindowStatus(updated, limit, windowMs, now);
}

function checkRateLimit(key, limit, windowMs = WINDOW_MS) {
  const now = Date.now();
  const { times, ok, remaining, retryAfterSec } = readRateLimit(key, limit, windowMs, now);
  if (!ok) return { ok, remaining, retryAfterSec };
  if (!ipHits.has(key)) makeRoom(ipHits, entry => entry.expiresAt <= now);
  times.push(now);
  ipHits.set(key, { times, expiresAt: now + windowMs });
  return { ok, remaining: remaining - 1, retryAfterSec };
}

async function readRollingWindowQuota(env, kvKeys, memKey, limit, windowMs, now, requestId) {
  const memFresh = filterFreshTimestamps(ipHits.get(memKey)?.times || [], windowMs, now);
  let kvFresh = [];
  const keys = Array.from(new Set((Array.isArray(kvKeys) ? kvKeys : [kvKeys]).filter(Boolean)));
  if (typeof env?.LP_QUOTA?.get === 'function' && keys.length) {
    for (const key of keys) {
      try {
        const raw = await env.LP_QUOTA.get(key);
        if (raw) {
          const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
          const items = filterFreshTimestamps(Array.isArray(parsed) ? parsed : parsed?.times, windowMs, now);
          if (items.length) kvFresh = mergeFreshTimestamps(kvFresh, items);
        }
      } catch (err) {
        logError('quota_kv_error', requestId, err, env);
      }
    }
  }
  const merged = mergeFreshTimestamps(kvFresh, memFresh);
  return formatWindowStatus(merged, limit, windowMs, now);
}

// shortcut: KV quota & daily usage counters use read-modify-write (ceiling: personal/small community traffic); upgrade: Durable Object or RATE_LIMITER binding when concurrent public traffic grows.
async function consumeRollingWindowQuota(env, writeKvKey, readKvKeys, memKey, limit, windowMs, now, requestId, ctx) {
  const current = await readRollingWindowQuota(env, readKvKeys || writeKvKey, memKey, limit, windowMs, now, requestId);
  const updated = current.times.concat(now);
  if (!ipHits.has(memKey)) makeRoom(ipHits, entry => entry.expiresAt <= now);
  ipHits.set(memKey, { times: updated, expiresAt: now + windowMs });
  if (typeof env?.LP_QUOTA?.put === 'function') {
    const ttlSec = Math.max(60, Math.ceil(windowMs / 1000));
    const putTask = Promise.resolve()
      .then(() => env.LP_QUOTA.put(writeKvKey, JSON.stringify({ times: updated }), { expirationTtl: ttlSec }))
      .catch(err => logError('quota_kv_error', requestId, err, env));
    if (typeof ctx?.waitUntil === 'function') ctx.waitUntil(putTask);
    else await putTask;
  }
  return formatWindowStatus(updated, limit, windowMs, now);
}

async function getQuotaBucketHash(env, rateIp, now) {
  const dayStamp = new Date(now).toISOString().slice(0, 10);
  const salt = String(env?.WS_TICKET_SECRET || env?.JUDGE_PASSKEY || 'lp-anon-quota-v1');
  return (await hmacSignHex('lp-quota:' + salt + ':' + dayStamp, rateIp)).slice(0, 24);
}

async function getWritingQuotaSpec(env, isJudge, rateIp, now) {
  const tier = isJudge ? 'judge' : 'pub';
  const [bucketHash, prevBucketHash] = await Promise.all([
    getQuotaBucketHash(env, rateIp, now),
    getQuotaBucketHash(env, rateIp, now - DAY_WINDOW_MS)
  ]);
  return {
    dayKvKey: `quota:writing_day:${tier}:${bucketHash}`,
    prevDayKvKey: `quota:writing_day:${tier}:${prevBucketHash}`,
    dayMemKey: `writing_day:${tier}:${rateIp}`,
    dayLimit: isJudge ? WRITING_JUDGE_LIMIT_PER_DAY : WRITING_PUBLIC_LIMIT_PER_DAY,
    hourMemKey: `writing_hr:${tier}:${rateIp}`,
    hourLimit: isJudge ? WRITING_JUDGE_BURST_PER_HOUR : WRITING_PUBLIC_BURST_PER_HOUR
  };
}

function formatWritingQuota(dayInfo, hourInfo) {
  const ok = dayInfo.ok && hourInfo.ok;
  const retryAfterSec = !dayInfo.ok
    ? dayInfo.retryAfterSec
    : (!hourInfo.ok ? hourInfo.retryAfterSec : 0);
  return {
    ok,
    used: dayInfo.used,
    limit: dayInfo.limit,
    remaining: dayInfo.remaining,
    effectiveRemaining: Math.min(dayInfo.remaining, hourInfo.remaining),
    burstUsed: hourInfo.used,
    burstLimit: hourInfo.limit,
    burstRemaining: hourInfo.remaining,
    resetAt: dayInfo.resetAt,
    burstResetAt: hourInfo.resetAt,
    retryAfterSec,
    period: '24h'
  };
}

async function buildWritingQuotaCheck(env, isJudge, rateIp, now, requestId) {
  const spec = await getWritingQuotaSpec(env, isJudge, rateIp, now);
  const dayInfo = await readRollingWindowQuota(
    env, [spec.dayKvKey, spec.prevDayKvKey], spec.dayMemKey, spec.dayLimit, DAY_WINDOW_MS, now, requestId
  );
  const hourInfo = readRateLimit(spec.hourMemKey, spec.hourLimit, WINDOW_MS, now);
  return formatWritingQuota(dayInfo, hourInfo);
}

async function consumeWritingQuota(env, isJudge, rateIp, now, requestId, ctx) {
  const spec = await getWritingQuotaSpec(env, isJudge, rateIp, now);
  const dayAfter = await consumeRollingWindowQuota(
    env, spec.dayKvKey, [spec.dayKvKey, spec.prevDayKvKey], spec.dayMemKey, spec.dayLimit, DAY_WINDOW_MS, now, requestId, ctx
  );
  const hourAfter = recordRateLimitHit(spec.hourMemKey, spec.hourLimit, WINDOW_MS, now);
  return formatWritingQuota(dayAfter, hourAfter);
}

function buildTokenCount(n) {
  return Number.isSafeInteger(n) && n >= 0 ? n : undefined;
}

function extractUsage(provider, meta, promptChars, completionChars) {
  const isGemini = provider === 'gemini';
  const p = buildTokenCount(isGemini ? meta?.promptTokenCount : meta?.prompt_tokens);
  const c = buildTokenCount(isGemini ? meta?.candidatesTokenCount : meta?.completion_tokens);
  const h = isGemini ? (buildTokenCount(meta?.thoughtsTokenCount) ?? 0) : 0;
  const t = buildTokenCount(isGemini ? meta?.totalTokenCount : meta?.total_tokens);
  const promptTokens = p !== undefined
    ? p
    : (t !== undefined && c !== undefined
      ? Math.max(0, t - c - h)
      : Math.min(t !== undefined ? t : Infinity, Math.ceil(Math.max(0, Number(promptChars) || 0) / 4)));
  const completionTokens = c !== undefined
    ? (c + h)
    : (t !== undefined
      ? Math.max(h, t - promptTokens)
      : Math.max(h, Math.ceil(Math.max(0, Number(completionChars) || 0) / 4)));
  const totalTokens = t !== undefined ? Math.max(t, promptTokens + completionTokens) : (promptTokens + completionTokens);
  const missingCore = (p === undefined && (t === undefined || c === undefined)) || (c === undefined && t === undefined);
  const hasAnyMeta = p !== undefined || c !== undefined || t !== undefined || h > 0;
  return {
    promptTokens,
    completionTokens,
    totalTokens,
    source: missingCore ? (hasAnyMeta ? 'mixed' : 'estimated') : 'upstream'
  };
}

function calcNeurons({ provider, model, usage }) {
  if (provider === 'gemini' || !usage) return 0;
  const [inputRate, outputRate] = NEURON_RATES_PER_1K.get(model) ?? [30, 140];
  const promptTok = Math.max(0, Number(usage.promptTokens) || 0);
  const completionTok = Math.max(0, Number(usage.completionTokens) || 0);
  const extraTok = Math.max(0, (Number(usage.totalTokens) || 0) - promptTok - completionTok);
  return Math.ceil((promptTok * inputRate + (completionTok + extraTok) * outputRate) / 1000);
}

function summarizeCallsUsage(calls) {
  let promptTokens = 0;
  let completionTokens = 0;
  let totalTokens = 0;
  let upstreamCount = 0;
  for (const call of calls || []) {
    const u = call?.usage;
    if (!u) continue;
    promptTokens += Math.max(0, Number(u.promptTokens) || 0);
    completionTokens += Math.max(0, Number(u.completionTokens) || 0);
    totalTokens += Math.max(0, Number(u.totalTokens) || 0);
    if (u.source === 'upstream') upstreamCount += 1;
  }
  const source = !calls?.length ? 'estimated' : (upstreamCount === calls.length ? 'upstream' : (upstreamCount > 0 ? 'mixed' : 'estimated'));
  return { promptTokens, completionTokens, totalTokens, source };
}

function getActiveTextProvider(env) {
  if (env?.GEMINI_API_KEY) return 'gemini';
  if (env?.AI) return 'cloudflare-workers-ai';
  return 'none';
}

function buildTokenBudgetPayload(env, dayUtc, state, provider, last = {}) {
  const rawNeuronBudget = Number(env?.DAILY_NEURON_BUDGET);
  const dailyNeuronBudget = Number.isFinite(rawNeuronBudget) && rawNeuronBudget > 0 ? Math.round(rawNeuronBudget) : DEFAULT_DAILY_NEURON_BUDGET;
  const remainingNeurons = Math.max(0, dailyNeuronBudget - (Number(state.usedNeurons) || 0));
  const isGemini = provider === 'gemini';
  const rawGeminiBudget = Number(env?.GEMINI_DAILY_TOKEN_BUDGET);
  const geminiBudget = Number.isFinite(rawGeminiBudget) && rawGeminiBudget > 0 ? Math.round(rawGeminiBudget) : DEFAULT_GEMINI_DAILY_TOKEN_BUDGET;
  const avgTokensW = Math.max(400, Math.round(Number(state.avgTokensPerWriting) || DAILY_USAGE_DEFAULTS.avgTokensPerWriting));
  const avgNeuronsW = Math.max(20, Math.round(Number(state.avgNeuronsPerWriting) || DAILY_USAGE_DEFAULTS.avgNeuronsPerWriting));
  const avgTokensS = Math.max(300, Math.round(Number(state.avgTokensPerSample) || DAILY_USAGE_DEFAULTS.avgTokensPerSample));
  const avgNeuronsS = Math.max(15, Math.round(Number(state.avgNeuronsPerSample) || DAILY_USAGE_DEFAULTS.avgNeuronsPerSample));
  const tokensPerNeuron = DAILY_USAGE_DEFAULTS.avgTokensPerWriting / DAILY_USAGE_DEFAULTS.avgNeuronsPerWriting;
  const dailyTokenBudgetEst = isGemini ? geminiBudget : Math.floor(dailyNeuronBudget * tokensPerNeuron);
  const usedForGemini = Number(state.geminiTokens) || 0;
  const remainingTokensEst = isGemini
    ? Math.max(0, geminiBudget - usedForGemini)
    : Math.floor(remainingNeurons * tokensPerNeuron);
  const calcLeft = (tokensAvg, neuronsAvg) => (
    isGemini
      ? Math.floor(remainingTokensEst / Math.max(1, tokensAvg))
      : Math.floor(remainingNeurons / Math.max(1, neuronsAvg))
  );
  return {
    dayUtc,
    resetAt: new Date(Date.parse(dayUtc + 'T00:00:00Z') + DAY_WINDOW_MS).toISOString(),
    provider,
    usedTokens: Math.max(0, Math.round(Number(state.usedTokens) || 0)),
    usedPromptTokens: Math.max(0, Math.round(Number(state.usedPromptTokens) || 0)),
    usedCompletionTokens: Math.max(0, Math.round(Number(state.usedCompletionTokens) || 0)),
    usedNeurons: Math.max(0, Math.round(Number(state.usedNeurons) || 0)),
    dailyNeuronBudget,
    remainingNeurons,
    dailyTokenBudgetEst,
    remainingTokensEst,
    avgTokensPerWriting: avgTokensW,
    avgNeuronsPerWriting: avgNeuronsW,
    avgTokensPerSample: avgTokensS,
    avgNeuronsPerSample: avgNeuronsS,
    estWritingLeft: calcLeft(avgTokensW, avgNeuronsW),
    estSampleOrSpeakingLeft: calcLeft(avgTokensS, avgNeuronsS),
    lastCallTokens: Math.max(0, Math.round(Number(last.tokens) || 0)),
    lastCallNeurons: Math.max(0, Math.round(Number(last.neurons) || 0))
  };
}

async function recordDailyUsage(env, action, provider, calls = [], requestId = '', ctx = null, nowMs = Date.now()) {
  const day = new Date(nowMs).toISOString().slice(0, 10);
  const kvKey = `usage:day:${day}`;
  for (const old of dailyUsageMap.keys()) {
    if (old < day) dailyUsageMap.delete(old);
  }
  let saved = dailyUsageMap.get(day) || null;
  if (typeof env?.LP_QUOTA?.get === 'function') {
    try {
      const raw = await env.LP_QUOTA.get(kvKey);
      const kvSaved = (raw && typeof raw === 'string') ? JSON.parse(raw) : ((raw && typeof raw === 'object') ? raw : null);
      if (kvSaved && (!saved || (Number(kvSaved.usedTokens) || 0) > (Number(saved.usedTokens) || 0))) {
        saved = kvSaved;
      }
    } catch (err) {
      logError('usage_kv_read_error', requestId, err, env);
    }
  }
  const state = { ...DAILY_USAGE_DEFAULTS, ...(saved && typeof saved === 'object' ? saved : {}) };
  let tokens = 0;
  let neurons = 0;
  for (const call of calls || []) {
    const u = call?.usage;
    if (!u) continue;
    const tot = Math.max(0, Number(u.totalTokens) || 0);
    tokens += tot;
    neurons += calcNeurons(call);
    state.usedPromptTokens = (Number(state.usedPromptTokens) || 0) + Math.max(0, Number(u.promptTokens) || 0);
    state.usedCompletionTokens = (Number(state.usedCompletionTokens) || 0) + Math.max(0, Number(u.completionTokens) || 0);
    if (call.provider === 'gemini') {
      state.geminiTokens = (Number(state.geminiTokens) || 0) + tot;
    }
  }
  if (Array.isArray(calls) && calls.length > 0) {
    state.usedTokens = (Number(state.usedTokens) || 0) + tokens;
    state.usedNeurons = (Number(state.usedNeurons) || 0) + neurons;
    const group = action === 'writing_grade'
      ? 'Writing'
      : ((action === 'writing_sample' || action === 'speaking_grade' || action === 'exam_grade') ? 'Sample' : null);
    if (group) {
      const ema = (k, val, minVal) => {
        const cur = Number(state[k]) || DAILY_USAGE_DEFAULTS[k];
        state[k] = Math.max(minVal, Math.round(cur + 0.25 * (val - cur)));
      };
      if (tokens > 0) ema(`avgTokensPer${group}`, tokens, group === 'Writing' ? 400 : 300);
      if (neurons > 0) ema(`avgNeuronsPer${group}`, neurons, group === 'Writing' ? 20 : 15);
    }
    dailyUsageMap.set(day, state);
    if (typeof env?.LP_QUOTA?.put === 'function') {
      const putTask = Promise.resolve().then(() =>
        env.LP_QUOTA.put(kvKey, JSON.stringify(state), { expirationTtl: DAILY_USAGE_TTL_SEC })
      ).catch((err) => {
        logError('usage_kv_write_error', requestId, err, env);
      });
      if (typeof ctx?.waitUntil === 'function') ctx.waitUntil(putTask);
      else await putTask;
    }
  }
  return buildTokenBudgetPayload(env, day, state, provider, { tokens, neurons });
}

async function buildQuotaStatusPayload(env, isJudge, rateIp, requestId) {
  const now = Date.now();
  const tier = isJudge ? 'judge' : 'pub';
  const writing = await buildWritingQuotaCheck(env, isJudge, rateIp, now, requestId);

  const llmHour = readRateLimit(`llm:${tier}:${rateIp}`, isJudge ? JUDGE_LIMIT_PER_HOUR : PUBLIC_LIMIT_PER_HOUR, WINDOW_MS, now);
  const llmDay = readRateLimit(`llm_day:${tier}:${rateIp}`, isJudge ? JUDGE_LIMIT_PER_DAY : PUBLIC_LIMIT_PER_DAY, DAY_WINDOW_MS, now);
  const dictHour = readRateLimit(`dict:${tier}:${rateIp}`, isJudge ? DICT_JUDGE_LIMIT_PER_HOUR : DICT_PUBLIC_LIMIT_PER_HOUR, WINDOW_MS, now);
  const dictDay = isJudge ? null : readRateLimit(`dict_day:pub:${rateIp}`, DICT_PUBLIC_LIMIT_PER_DAY, DAY_WINDOW_MS, now);
  const sttHour = readRateLimit(`stt:${tier}:${rateIp}`, isJudge ? STT_JUDGE_LIMIT_PER_HOUR : STT_PUBLIC_LIMIT_PER_HOUR, WINDOW_MS, now);

  return {
    writing,
    llm: {
      used: llmHour.used,
      limit: llmHour.limit,
      remaining: Math.min(llmHour.remaining, llmDay.remaining),
      dayUsed: llmDay.used,
      dayLimit: llmDay.limit,
      dayRemaining: llmDay.remaining,
      resetAt: llmHour.resetAt,
      dayResetAt: llmDay.resetAt
    },
    dict: {
      used: dictHour.used,
      limit: dictHour.limit,
      remaining: dictDay ? Math.min(dictHour.remaining, dictDay.remaining) : dictHour.remaining,
      dayUsed: dictDay ? dictDay.used : null,
      dayLimit: dictDay ? dictDay.limit : null,
      dayRemaining: dictDay ? dictDay.remaining : null,
      resetAt: dictHour.resetAt,
      dayResetAt: dictDay ? dictDay.resetAt : null
    },
    stt: {
      used: sttHour.used,
      limit: sttHour.limit,
      remaining: sttHour.remaining,
      resetAt: sttHour.resetAt
    }
  };
}

function recordAuthFailure(rateIp) {
  return checkRateLimit('auth_fail:' + rateIp, AUTH_FAIL_LIMIT_PER_HOUR);
}

function isAuthLocked(rateIp) {
  return readRateLimit('auth_fail:' + rateIp, AUTH_FAIL_LIMIT_PER_HOUR, WINDOW_MS, Date.now());
}

async function checkEdgeRateLimit(env, key, requestId) {
  if (typeof env?.RATE_LIMITER?.limit === 'function') {
    try {
      const { success } = await env.RATE_LIMITER.limit({ key });
      if (!success) return { ok: false, retryAfterSec: 60 };
    } catch (err) {
      logError('rate_limiter_error', requestId, err, env);
    }
  }
  return { ok: true };
}

function normalizeLanguage(value) {
  const lang = String(value || 'en').split('-')[0].toLowerCase();
  return /^(auto|[a-z]{2,3})$/.test(lang) ? lang : null;
}

function clampInt(value, fallback, min, max) {
  const parsed = value?.trim() ? Number(value) : NaN;
  return String(Number.isFinite(parsed) ? Math.min(max, Math.max(min, Math.trunc(parsed))) : fallback);
}

class BadRequestError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

async function runGemini(env, payload) {
  const isRichGrade = isRichGradeAction(payload.action);
  const isLargeOutput = isRichGrade || isVocabAiAction(payload.action);
  const primaryModel = ALLOWED_GEMINI_MODELS.has(payload.model) ? payload.model : 'gemini-2.5-flash';
  const candidates = [primaryModel];
  if (!candidates.includes('gemini-2.5-flash')) candidates.push('gemini-2.5-flash');
  if (!candidates.includes('gemini-2.5-flash-lite')) candidates.push('gemini-2.5-flash-lite');

  const sysLimit = isLargeOutput ? 6000 : 2500;
  const usrLimit = isLargeOutput ? 14000 : 10000;
  const maxTokensCap = isLargeOutput ? 4200 : 2400;
  const defaultTokens = isLargeOutput ? 3200 : 1800;
  const timeoutMs = isLargeOutput ? 45000 : 25000;

  const sysText = String(payload.systemPrompt || '').slice(0, sysLimit);
  const usrText = String(payload.userPrompt || '').slice(0, usrLimit);
  const promptChars = sysText.length + usrText.length;
  const userParts = [{ text: usrText }];
  if (payload._chartImage) {
    userParts.push({
      inlineData: {
        mimeType: payload._chartImage.mimeType,
        data: payload._chartImage.base64
      }
    });
  }

  let lastErr = null;
  for (let i = 0; i < candidates.length; i++) {
    const model = candidates[i];
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const upstreamRes = await fetch(geminiUrl, {
      method: 'POST',
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': String(env.GEMINI_API_KEY)
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: sysText }] },
        contents: [{ role: 'user', parts: userParts }],
        generationConfig: {
          temperature: Math.min(0.5, Math.max(0, Number(payload.temperature) || 0.25)),
          maxOutputTokens: Math.min(maxTokensCap, Math.max(256, Number(payload.maxOutputTokens) || defaultTokens)),
          responseMimeType: 'application/json'
        }
      })
    });

    const upstreamJson = await upstreamRes.json().catch(() => ({}));
    if (upstreamRes.ok) {
      const text = (upstreamJson?.candidates?.[0]?.content?.parts || [])
        .filter((pt) => pt && !pt.thought)
        .map((pt) => pt.text || '')
        .join('\n');
      const usage = extractUsage('gemini', upstreamJson?.usageMetadata, promptChars, text.length);
      return { text, model, provider: 'gemini', visionUsed: Boolean(payload._chartImage), usage };
    }
    lastErr = new Error(upstreamJson?.error?.message || `Gemini HTTP ${upstreamRes.status}`);
    const retryable = upstreamRes.status === 404 || upstreamRes.status === 429 || upstreamRes.status === 503;
    if (!retryable) {
      throw lastErr;
    }
  }
  throw lastErr || new Error('Gemini inference failed');
}

function extractWorkersAiText(result) {
  if (typeof result === 'string') return result;
  if (!result || typeof result !== 'object') return '';
  if (Array.isArray(result.choices)) {
    const msg = result.choices[0]?.message;
    if (typeof msg?.content === 'string' && msg.content.trim()) return msg.content;
    return '';
  }
  const raw = result.response ?? result.text;
  if (typeof raw === 'string') return raw;
  if (raw && typeof raw === 'object') return JSON.stringify(raw);
  return '';
}

function describeWorkersAiShape(result, text) {
  const keys = (result && typeof result === 'object') ? Object.keys(result).slice(0, 6).join(',') : typeof result;
  const msg = result?.choices?.[0]?.message;
  const finish = result?.choices?.[0]?.finish_reason || '';
  const rLen = typeof msg?.reasoning_content === 'string' ? msg.reasoning_content.length : (typeof msg?.reasoning === 'string' ? msg.reasoning.length : 0);
  return `keys=${keys};finish=${finish};tLen=${String(text || '').length};rLen=${rLen};head=${String(text || '').slice(0, 80)}`;
}

async function runWorkersAi(env, payload, requestId) {
  const supportsVision = payload.action === 'writing_grade' || payload.action === 'writing_sample' || payload.action === 'vocab_ocr';
  const isRichGrade = isRichGradeAction(payload.action);
  const isLargeOutput = isRichGrade || isVocabAiAction(payload.action);
  const sysLimit = isLargeOutput ? 5500 : 2200;
  const usrLimit = isLargeOutput ? 12000 : 9000;
  const maxTokensCap = isLargeOutput ? 4000 : 1800;
  const defaultTokens = isLargeOutput ? 3200 : 1400;
  const sys = String(payload.systemPrompt || '').slice(0, sysLimit)
    + ' Return ONLY raw valid JSON matching the exact schema requested, with no markdown fences and no extra prose.';
  const usr = String(payload.userPrompt || '').slice(0, usrLimit);
  const temperature = Math.min(0.4, Math.max(0, Number(payload.temperature) || 0.2));
  const maxTokens = Math.min(maxTokensCap, Math.max(400, Number(payload.maxOutputTokens) || defaultTokens));

  if (supportsVision && payload._chartImage) {
    const img = payload._chartImage;
    for (const vModel of WORKERS_AI_MODELS_VISION) {
      try {
        const visionOpts = {
          messages: [
            { role: 'system', content: sys },
            {
              role: 'user',
              content: [
                { type: 'text', text: usr },
                { type: 'image_url', image_url: { url: `data:${img.mimeType};base64,${img.base64}` } }
              ]
            }
          ],
          temperature,
          max_tokens: maxTokens
        };
        if (vModel.includes('gemma-4')) {
          visionOpts.chat_template_kwargs = { enable_thinking: false };
        }
        const result = await env.AI.run(vModel, visionOpts);
        const text = extractWorkersAiText(result);
        if (!text.trim() || !extractJsonObjectFromText(text)) {
          logError('workers_ai_vision_empty_or_invalid', requestId, new Error(`${vModel}: empty or non-JSON response (${describeWorkersAiShape(result, text)})`), env);
          continue;
        }
        const usage = extractUsage('cloudflare-workers-ai', result?.usage, sys.length + usr.length, text.length);
        return { text, model: vModel, provider: 'cloudflare-workers-ai', visionUsed: true, usage };
      } catch (err) {
        logError('workers_ai_vision_failed', requestId, err, env);
      }
    }
  }

  const modelList = payload.liveTurn ? WORKERS_AI_MODELS_LIVE : WORKERS_AI_MODELS_GRADE;
  let lastErr = null;
  for (const model of modelList) {
    try {
      const textOpts = {
        messages: [
          { role: 'system', content: sys },
          { role: 'user', content: usr }
        ],
        temperature,
        max_tokens: maxTokens
      };
      if (model.includes('gemma-4')) {
        textOpts.chat_template_kwargs = { enable_thinking: false };
      }
      const result = await env.AI.run(model, textOpts);
      const text = extractWorkersAiText(result);
      if (!text.trim() || (isRichGrade && !extractJsonObjectFromText(text))) {
        const invalidErr = new Error(`${model}: empty or non-JSON response (${describeWorkersAiShape(result, text)})`);
        logError('workers_ai_model_failed', requestId, invalidErr, env);
        lastErr = invalidErr;
        continue;
      }
      const usage = extractUsage('cloudflare-workers-ai', result?.usage, sys.length + usr.length, text.length);
      return { text, model, provider: 'cloudflare-workers-ai', visionUsed: false, usage };
    } catch (err) {
      logError('workers_ai_model_failed', requestId, err, env);
      lastErr = err;
    }
  }
  throw lastErr || new Error('Workers AI inference failed');
}

async function runLlm(env, payload, requestId) {
  if (env?.GEMINI_API_KEY) {
    try {
      return await runGemini(env, payload);
    } catch (err) {
      if (!env.AI) throw err;
      logError('gemini_fallback_to_workers_ai', requestId, err, env);
    }
  }
  return env?.AI ? runWorkersAi(env, payload, requestId) : null;
}

function stripThinkingTags(rawText) {
  return String(rawText || '')
    .replace(/<(?:think|thought)>[\s\S]*?<\/(?:think|thought)>/gi, '')
    .trim();
}

function repairJsonString(str) {
  let out = '';
  let inStr = false;
  let esc = false;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charAt(i);
    if (esc) {
      out += ch;
      esc = false;
      continue;
    }
    if (ch === '\\') {
      out += ch;
      esc = true;
      continue;
    }
    if (ch === '"') {
      inStr = !inStr;
      out += ch;
      continue;
    }
    if (inStr) {
      if (ch === '\n') out += '\\n';
      else if (ch === '\r') out += '\\r';
      else if (ch === '\t') out += '\\t';
      else out += ch;
    } else {
      out += ch;
    }
  }
  return out.replace(/,\s*([}\]])/g, '$1');
}

function extractJsonObjectFromText(rawText) {
  const text = stripThinkingTags(rawText).replace(/^```(?:json)?\s*|\s*```$/gi, '').trim();
  const tryParse = (candidate) => {
    try {
      const value = JSON.parse(candidate);
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    } catch (_) {
      return null;
    }
  };
  const direct = tryParse(text);
  if (direct) return direct;
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  const sliced = text.slice(start, end + 1);
  return tryParse(sliced) || tryParse(sliced.replace(/,\s*([}\]])/g, '$1')) || tryParse(repairJsonString(sliced));
}

function extractJsonValueFromText(rawText) {
  const obj = extractJsonObjectFromText(rawText);
  if (obj) return obj;
  const text = stripThinkingTags(rawText).replace(/^```(?:json)?\s*|\s*```$/gi, '').trim();
  const tryParseArr = (candidate) => {
    try {
      const value = JSON.parse(candidate);
      return Array.isArray(value) ? value : null;
    } catch (_) {
      return null;
    }
  };
  const direct = tryParseArr(text);
  if (direct) return direct;
  const start = text.indexOf('[');
  const end = text.lastIndexOf(']');
  if (start < 0 || end <= start) return null;
  const sliced = text.slice(start, end + 1);
  return tryParseArr(sliced) || tryParseArr(sliced.replace(/,\s*([}\]])/g, '$1')) || tryParseArr(repairJsonString(sliced));
}

function uint8ArrayToBase64(bytes) {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const sub = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...sub);
  }
  return btoa(binary);
}

function validateChartImageUrl(rawUrl) {
  let u;
  try {
    u = new URL(String(rawUrl || '').trim());
  } catch (_) {
    throw new BadRequestError('Invalid chart image URL');
  }
  if (u.protocol !== 'https:') {
    throw new BadRequestError('Chart image URL must use HTTPS');
  }
  if (u.username || u.password || (u.port && u.port !== '443')) {
    throw new BadRequestError('Chart image URL format not allowed');
  }
  if (!ALLOWED_CHART_IMAGE_HOSTS.has(u.hostname.toLowerCase())) {
    throw new BadRequestError('Chart image URL host not allowed');
  }
  return u;
}

async function fetchAllowedChartImage(rawUrl, requestId, env) {
  let currentUrl = validateChartImageUrl(rawUrl);
  try {
    for (let hop = 0; hop < 3; hop++) {
      const res = await fetch(currentUrl.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: AbortSignal.timeout(12000),
        headers: {
          Accept: 'image/webp,image/png,image/jpeg,*/*;q=0.5'
        }
      });

      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('Location');
        try { await res.body?.cancel(); } catch (_) {}
        if (!loc) return null;
        currentUrl = validateChartImageUrl(new URL(loc, currentUrl).toString());
        continue;
      }

      if (!res.ok) {
        try { await res.body?.cancel(); } catch (_) {}
        logError('chart_fetch_http_error', requestId, new Error(`HTTP ${res.status}`), env);
        return null;
      }

      const rawCt = (res.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
      const mimeType = rawCt === 'image/jpg' ? 'image/jpeg' : rawCt;
      if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
        try { await res.body?.cancel(); } catch (_) {}
        return null;
      }

      const clHdr = res.headers.get('Content-Length');
      if (clHdr && /^\d+$/.test(clHdr) && Number(clHdr) > MAX_REMOTE_CHART_IMAGE_BYTES) {
        try { await res.body?.cancel(); } catch (_) {}
        return null;
      }

      let bytes;
      if (res.body && typeof res.body.getReader === 'function') {
        const reader = res.body.getReader();
        const chunks = [];
        let total = 0;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (!value || !value.byteLength) continue;
          total += value.byteLength;
          if (total > MAX_REMOTE_CHART_IMAGE_BYTES) {
            try { await reader.cancel(); } catch (_) {}
            return null;
          }
          chunks.push(value);
        }
        bytes = new Uint8Array(total);
        let offset = 0;
        for (const chunk of chunks) {
          bytes.set(chunk, offset);
          offset += chunk.byteLength;
        }
      } else {
        const ab = await res.arrayBuffer();
        if (ab.byteLength > MAX_REMOTE_CHART_IMAGE_BYTES) return null;
        bytes = new Uint8Array(ab);
      }

      if (!bytes.byteLength) return null;
      return {
        mimeType,
        base64: uint8ArrayToBase64(bytes),
        byteLength: bytes.byteLength,
        fetchedRemote: true
      };
    }
    return null;
  } catch (err) {
    if (err instanceof BadRequestError) throw err;
    logError('chart_fetch_failed', requestId, err, env);
    return null;
  }
}

function base64ToUint8Array(b64, invalidMessage = 'Invalid base64 audio') {
  if (!b64 || b64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) {
    throw new BadRequestError(invalidMessage);
  }
  let bin;
  try {
    bin = atob(b64);
  } catch (_) {
    throw new BadRequestError(invalidMessage);
  }
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

function parseChartImage(rawChartImage) {
  if (rawChartImage == null) return null;
  if (typeof rawChartImage !== 'object' || Array.isArray(rawChartImage)) {
    throw new BadRequestError('Invalid chart image payload');
  }
  const mimeType = String(rawChartImage.mimeType || '').split(';')[0].trim().toLowerCase();
  if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
    throw new BadRequestError('Unsupported chart image MIME type');
  }
  const cleanBase64 = String(rawChartImage.base64 || '')
    .replace(/^data:[^;]+;base64,/i, '')
    .replace(/\s+/g, '')
    .trim();
  const bytes = base64ToUint8Array(cleanBase64, 'Invalid base64 chart image');
  if (!bytes.byteLength) {
    throw new BadRequestError('Empty chart image');
  }
  if (bytes.byteLength > MAX_CHART_IMAGE_BYTES) {
    throw new BadRequestError('Chart image exceeds size limit', 413);
  }
  return { mimeType, base64: cleanBase64, byteLength: bytes.byteLength };
}

function extractNovaTranscript(res) {
  if (!res) return '';
  if (typeof res.text === 'string' && res.text.trim()) return res.text.trim();
  const ch0 = res?.results?.channels?.[0]?.alternatives?.[0]?.transcript;
  if (typeof ch0 === 'string') return ch0.trim();
  const direct = res?.channel?.alternatives?.[0]?.transcript;
  if (typeof direct === 'string') return direct.trim();
  return '';
}

async function runNova3Batch(env, bytes, contentType, lang) {
  const dgOpts = {
    audio: {
      body: new Response(bytes).body,
      contentType: contentType || 'audio/wav'
    },
    smart_format: true,
    punctuate: true
  };
  if (lang && lang !== 'auto') {
    dgOpts.language = lang;
  } else {
    dgOpts.detect_language = true;
  }
  const result = await env.AI.run(WORKERS_AI_STT_NOVA, dgOpts);
  return {
    text: extractNovaTranscript(result),
    model: WORKERS_AI_STT_NOVA,
    provider: 'cloudflare-workers-ai'
  };
}

async function runWhisperTurboBatch(env, b64, lang, initialPrompt) {
  const sttOpts = {
    audio: b64,
    vad_filter: false,
    condition_on_previous_text: false,
    beam_size: 5,
    no_speech_threshold: 0.6,
    compression_ratio_threshold: 2.2
  };
  if (lang && lang !== 'auto') sttOpts.language = lang;
  if (initialPrompt) sttOpts.initial_prompt = initialPrompt;
  const result = await env.AI.run(WORKERS_AI_STT_WHISPER_TURBO, sttOpts);
  return {
    text: String((result && result.text) || '').trim(),
    model: WORKERS_AI_STT_WHISPER_TURBO,
    provider: 'cloudflare-workers-ai'
  };
}

async function runWhisperBaseBatch(env, bytes) {
  if (bytes.byteLength > MAX_WHISPER_BASE_BYTES) {
    throw new BadRequestError('Audio exceeds Whisper Base size limit', 413);
  }
  const result = await env.AI.run(WORKERS_AI_STT_WHISPER_BASE, {
    audio: Array.from(bytes)
  });
  return {
    text: String((result && result.text) || '').trim(),
    model: WORKERS_AI_STT_WHISPER_BASE,
    provider: 'cloudflare-workers-ai'
  };
}

async function runWorkersAiStt(env, payload) {
  const b64 = String(payload.audioBase64 || '').replace(/^data:[^;]+;base64,/i, '').trim();
  const bytes = base64ToUint8Array(b64);
  if (!bytes.byteLength) throw new BadRequestError('Missing audio');
  if (bytes.byteLength > MAX_AUDIO_BYTES) throw new BadRequestError('Audio exceeds size limit', 413);

  const contentType = String(payload.mimeType || 'audio/wav').split(';')[0].trim().toLowerCase();
  const lang = normalizeLanguage(payload.language);
  const requestedEngine = String(payload.engine || 'auto').toLowerCase();
  if (!STT_MIME_TYPES.has(contentType)) throw new BadRequestError('Unsupported audio MIME type');
  if (!STT_ENGINES.has(requestedEngine)) throw new BadRequestError('Unsupported STT engine');
  if (!lang) throw new BadRequestError('Invalid audio language');
  if (!env?.AI) throw new Error('Workers AI binding missing');

  const initialPrompt = typeof payload.initialPrompt === 'string' ? payload.initialPrompt.slice(0, 240) : '';

  if (requestedEngine === 'nova-3') {
    return await runNova3Batch(env, bytes, contentType, lang);
  }
  if (requestedEngine === 'whisper-turbo') {
    return await runWhisperTurboBatch(env, b64, lang, initialPrompt);
  }
  if (requestedEngine === 'whisper-base') {
    return await runWhisperBaseBatch(env, bytes);
  }

  const errors = [];
  // Primary for full-clip accuracy (especially Vietnamese-accented English & Chinese HSK on native .webm Opus):
  // Whisper Large v3 Turbo with vad_filter=false (~900ms on .webm)
  try {
    const turboOut = await runWhisperTurboBatch(env, b64, lang, initialPrompt);
    if (turboOut.text) return turboOut;
  } catch (e) {
    errors.push('turbo:' + (e?.message || 'err'));
  }

  // Secondary fast failover (immune to GPU OOM): Deepgram Nova-3
  if (lang !== 'zh') {
    try {
      const novaOut = await runNova3Batch(env, bytes, contentType, lang);
      if (novaOut.text) return novaOut;
    } catch (e) {
      errors.push('nova3:' + (e?.message || 'err'));
    }
  }

  // Tertiary Resilience Fallback: @cf/openai/whisper
  if (bytes.byteLength <= MAX_WHISPER_BASE_BYTES) {
    try {
      return await runWhisperBaseBatch(env, bytes);
    } catch (e) {
      errors.push('base:' + (e?.message || 'err'));
    }
  }

  throw new Error(errors.join(' | ') || 'All STT engines failed');
}

function rejectAuth(rateIp, headers, requestId, ticketRate) {
  const authRate = recordAuthFailure(rateIp);
  if (ticketRate && !ticketRate.ok) return rateResponse(ticketRate, headers, requestId);
  if (!authRate.ok) return rateResponse(authRate, headers, requestId);
  return errorResponse('Invalid judge credentials', 'INVALID_JUDGE_AUTH', 403, headers, requestId);
}

async function handleWebSocket(request, env, headers, requestId, rawIp, rateIp) {
  const params = new URL(request.url).searchParams;
  const passkey = request.headers.get('X-LP-Judge-Passkey');
  const ticket = params.get('ticket') || '';
  if (passkey !== null || ticket) {
    const auth = isAuthLocked(rateIp);
    if (!auth.ok) return rateResponse(auth, headers, requestId);
  }
  if (isPasskeyRequired(env) && passkey === null && !ticket) {
    return errorResponse('Personal AI Passkey or ticket required', 'PASSKEY_REQUIRED', 403, headers, requestId);
  }
  if (passkey !== null && !await isValidJudgePasskey(env, passkey)) {
    return rejectAuth(rateIp, headers, requestId);
  }
  if (ticket && !await consumeWsTicket(env, ticket, rawIp, requestId)) {
    return rejectAuth(rateIp, headers, requestId);
  }

  const isJudge = passkey !== null || Boolean(ticket);
  const rate = checkRateLimit('stt_ws:' + (isJudge ? 'judge:' : 'pub:') + rateIp, isJudge ? 300 : 120);
  if (!rate.ok) return rateResponse(rate, headers, requestId);

  const encoding = params.get('encoding') || 'linear16';
  const lang = normalizeLanguage(params.get('lang'));
  if (!WS_ENCODINGS.has(encoding) || !lang) {
    return errorResponse('Invalid WebSocket audio options', 'INVALID_WS_OPTIONS', 400, headers, requestId);
  }
  const options = {
    encoding,
    sample_rate: clampInt(params.get('sample_rate'), 16000, 8000, 48000),
    interim_results: 'true',
    smart_format: 'true',
    punctuate: 'true',
    endpointing: clampInt(params.get('endpointing'), 500, 100, 5000),
    ...(lang !== 'auto' ? { language: lang } : {})
  };
  try {
    const upgrade = await env.AI.run(WORKERS_AI_STT_NOVA, options, { websocket: true });
    if (!upgrade || upgrade.status !== 101 || !upgrade.webSocket) {
      throw new Error('STT upstream did not upgrade');
    }
    // Return the upstream 101 pass-through Response directly per Cloudflare workerd rules.
    return upgrade;
  } catch (err) {
    logError('stt_ws_error', requestId, err, env);
    return errorResponse('WebSocket STT init failed', 'STT_WS_FAILED', 502, headers, requestId);
  }
}

async function handleDict(payload, env, ctx, isJudge, rateIp, headers, requestId) {
  const mode = ['word', 'context', 'deep'].includes(payload.mode) ? payload.mode : 'word';
  const rawTerm = String(payload.term || '');
  const term = rawTerm.trim().slice(0, 600);
  if (!term) return errorResponse('Missing term', 'MISSING_TERM', 400, headers, requestId);

  const contextSentence = String(payload.contextSentence || '').trim().slice(0, 1000);
  const lang = ['zh', 'auto', 'en'].includes(payload.lang) ? payload.lang : 'en';
  const course = String(payload.course || '').trim().slice(0, 24);
  const isCacheable = (mode === 'word' || mode === 'deep') && !contextSentence
    && term.length <= 80 && !/[\x00-\x1f\x7f]/.test(rawTerm);
  const cache = isCacheable && typeof caches !== 'undefined' ? caches.default : null;
  let cacheReq;
  let cachedBody;
  if (cache) {
    const digestHex = toHex(await digestString(`${mode}:${lang}:${term.toLowerCase()}`));
    cacheReq = new Request(`https://lp-dict-cache.internal/v3/${digestHex}`, { method: 'GET' });
    try {
      const cached = await cache.match(cacheReq);
      if (cached) cachedBody = await cached.json();
    } catch (_) {}
  }
  if (cachedBody) {
    const rate = checkRateLimit('dict_hit:' + rateIp, DICT_CACHE_HIT_LIMIT_PER_HOUR);
    if (!rate.ok) return rateResponse(rate, headers, requestId);
    const { remainingQuota, ...shared } = cachedBody;
    return jsonResp({ ...shared, cached: true }, 200, headers);
  }

  const now = Date.now();
  const tier = isJudge ? 'judge' : 'pub';
  const dictHourKey = `dict:${tier}:${rateIp}`;
  const dictHourLimit = isJudge ? DICT_JUDGE_LIMIT_PER_HOUR : DICT_PUBLIC_LIMIT_PER_HOUR;
  const hourCheck = readRateLimit(dictHourKey, dictHourLimit, WINDOW_MS, now);
  if (!hourCheck.ok) return rateResponse(hourCheck, headers, requestId);

  const dictDayKey = `dict_day:pub:${rateIp}`;
  const dayCheck = isJudge ? null : readRateLimit(dictDayKey, DICT_PUBLIC_LIMIT_PER_DAY, DAY_WINDOW_MS, now);
  if (dayCheck && !dayCheck.ok) return rateResponse(dayCheck, headers, requestId);

  const schema = mode === 'context'
    ? '{ "selection": "...", "lang": "en|zh", "directVi": "nghĩa cụm/đoạn trong ngữ cảnh này", "contextSentence": "...", "contextVi": "dịch tự nhiên nguyên câu chứa selection", "highlightVi": "cụm tiếng Việt tương ứng với selection trong contextVi", "nuanceVi": "giải thích sắc thái/ngữ pháp/collocation ngắn gọn", "keyTerms": [{ "term": "...", "pos": "(n/v/adj/adv/phrase)", "vi": "nghĩa ngắn" }] }'
    : '{ "term": "...", "pos": "(n)/(v)/(adj)/...", "ipa": "/.../", "vi": "nghĩa tiếng Việt chính xác", "defEn": "định nghĩa tiếng Anh chuẩn ngắn", "nuanceVi": "sắc thái dùng từ và phân biệt dễ nhầm (vd -ing và -ed)", "ctx": "ngữ cảnh học thuật/công sở/hội thoại", "contextTranslation": "dịch tự nhiên contextSentence sang tiếng Việt nếu có, rỗng nếu không", "etymologyStory": "câu chuyện gốc từ ngắn gọn dễ nhớ, phân tích gốc Latin/Hy Lạp nếu có", "cognates": [{ "word": "...", "vi": "nghĩa Việt", "note": "gốc từ ngắn" }], "collocations": ["..."], "examples": [{ "en": "...", "vi": "..." }], "ieltsUsage": { "writingTask1": "cụm/cách dùng học thuật cho IELTS Task 1 (rỗng nếu không hợp)", "writingTask2": "cụm/cách dùng nâng Band cho IELTS Task 2", "speaking": "cách diễn đạt tự nhiên cho IELTS Speaking" }, "commonMistakes": ["1-2 lỗi dễ sai về giới từ/dạng từ/collocation kèm cách sửa ngắn"] }';
  const systemPrompt = 'Bạn là từ điển học thuật IELTS & tiếng Trung cho người Việt. Trả về DUY NHẤT 1 JSON hợp lệ gọn súc tích theo mẫu, không markdown. '
    + 'Khi lang là auto, hãy nhận diện ngôn ngữ của term. Với chế độ context, selection là term. '
    + 'Với chế độ word hoặc deep, nếu có contextSentence, BẮT BUỘC xác định đúng pos và vi của term trong câu đó, kèm mục ieltsUsage và commonMistakes ngắn gọn thực chiến. '
    + 'Ví dụ "surprising" trong "a surprising degree" là (adj), không phải (v). Mẫu: ' + schema;
  const userPrompt = 'Tra cứu dữ liệu sau theo chế độ đã chọn: ' + JSON.stringify({
    mode, term, contextSentence, lang, course: isCacheable ? '' : course
  });
  try {
    const out = await runLlm(env, {
      systemPrompt, userPrompt, liveTurn: true, temperature: 0.2, maxOutputTokens: mode === 'deep' ? 1350 : 950
    }, requestId);
    if (!out) return errorResponse('No AI backend configured on proxy', 'AI_UNAVAILABLE', 503, headers, requestId);
    const parsedData = extractJsonObjectFromText(out.text);
    if (!parsedData) throw new Error('Invalid dictionary JSON');
    const hitNow = Date.now();
    const hourAfter = recordRateLimitHit(dictHourKey, dictHourLimit, WINDOW_MS, hitNow);
    const dayAfter = isJudge ? null : recordRateLimitHit(dictDayKey, DICT_PUBLIC_LIMIT_PER_DAY, DAY_WINDOW_MS, hitNow);
    const remainingQuota = dayAfter ? Math.min(hourAfter.remaining, dayAfter.remaining) : hourAfter.remaining;
    const shared = { ok: true, mode, data: parsedData, cached: false, model: out.model, provider: out.provider };
    if (cacheReq && [parsedData.vi, parsedData.defEn].some(value => typeof value === 'string' && value.trim())) {
      const serialized = JSON.stringify(shared);
      if (textEncoder.encode(serialized).byteLength <= 16384) {
        const putPromise = Promise.resolve().then(() => cache.put(cacheReq, new Response(serialized, {
          headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=' + DICT_EDGE_CACHE_TTL_SEC }
        }))).catch(() => {});
        if (typeof ctx?.waitUntil === 'function') ctx.waitUntil(putPromise);
        else await putPromise;
      }
    }
    return jsonResp({
      ...shared,
      remainingQuota,
      quota: {
        used: hourAfter.used,
        limit: hourAfter.limit,
        remaining: remainingQuota,
        dayUsed: dayAfter ? dayAfter.used : null,
        dayLimit: dayAfter ? dayAfter.limit : null,
        dayRemaining: dayAfter ? dayAfter.remaining : null,
        resetAt: hourAfter.resetAt,
        dayResetAt: dayAfter ? dayAfter.resetAt : null
      }
    }, 200, headers);
  } catch (err) {
    logError('dict_error', requestId, err, env);
    return errorResponse('Dictionary inference failed', 'DICT_FAILED', 502, headers, requestId);
  }
}

function enrichPromptJson(rawPrompt, extraFields) {
  try {
    const obj = JSON.parse(String(rawPrompt || '{}'));
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      return JSON.stringify({ ...obj, ...extraFields });
    }
  } catch (_) {}
  const lines = [String(rawPrompt || '')];
  for (const [k, v] of Object.entries(extraFields || {})) {
    if (v !== undefined && v !== null && v !== '') {
      lines.push(`${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`);
    }
  }
  return lines.join('\n');
}

async function runWritingPipelineV2(env, payload, parsedChartImage, isJudge, rateIp, requestId, ctx, emit) {
  const stages = (payload.stages && typeof payload.stages === 'object') ? payload.stages : {};
  const hasChartPhase = Boolean(parsedChartImage && stages.chartSystemPrompt);
  const totalSteps = hasChartPhase ? 3 : 2;
  let visionUsed = false;
  let chartReadingVi = '';
  let chartFactsEn = '';
  const usageCalls = [];

  if (hasChartPhase) {
    await emit({
      type: 'progress',
      phase: 'chart',
      step: 1,
      totalSteps,
      percent: 18,
      messageVi: 'AI Vision đang đọc biểu đồ, trục và các giai đoạn...'
    });
    try {
      const chartOut = await runLlm(env, {
        ...payload,
        action: 'writing_grade',
        systemPrompt: stages.chartSystemPrompt,
        userPrompt: stages.chartUserPrompt || 'Inspect this IELTS Academic Writing Task 1 image objectively.',
        temperature: 0.15,
        maxOutputTokens: 1200,
        _chartImage: parsedChartImage
      }, requestId);
      if (chartOut) {
        if (chartOut.usage) usageCalls.push({ provider: chartOut.provider, model: chartOut.model, usage: chartOut.usage });
        visionUsed = Boolean(chartOut.visionUsed);
        const chartObj = extractJsonObjectFromText(chartOut.text);
        if (chartObj) {
          chartReadingVi = typeof chartObj.chartReadingVi === 'string'
            ? chartObj.chartReadingVi.trim()
            : (chartObj.chartReadingVi ? JSON.stringify(chartObj.chartReadingVi) : '');
          chartFactsEn = typeof chartObj.chartFactsEn === 'string'
            ? chartObj.chartFactsEn.trim()
            : (chartObj.chartFactsEn ? JSON.stringify(chartObj.chartFactsEn) : '');
        }
      }
    } catch (chartErr) {
      logError('writing_chart_phase_failed', requestId, chartErr, env);
    }
    await emit({
      type: 'chart',
      visionUsed,
      chartReadingVi
    });
  }

  const scoreStep = hasChartPhase ? 2 : 1;
  await emit({
    type: 'progress',
    phase: 'score',
    step: scoreStep,
    totalSteps,
    percent: hasChartPhase ? 52 : 38,
    messageVi: 'AI đang chấm bốn tiêu chí IELTS (TA/TR, CC, LR, GRA)...'
  });

  const scoreUserPrompt = enrichPromptJson(stages.scoreUserPrompt || payload.userPrompt || '', {
    hasChartImageAttached: Boolean(parsedChartImage && (visionUsed || !hasChartPhase)),
    chartReadingVi: chartReadingVi || undefined,
    chartFactsEn: chartFactsEn || undefined
  });

  let scoreOut = null;
  try {
    scoreOut = await runLlm(env, {
      ...payload,
      action: 'writing_grade',
      systemPrompt: stages.scoreSystemPrompt || payload.systemPrompt || '',
      userPrompt: scoreUserPrompt,
      temperature: 0.2,
      maxOutputTokens: 3000,
      _chartImage: (!chartFactsEn && parsedChartImage) ? parsedChartImage : null
    }, requestId);
  } catch (scoreErr) {
    if (usageCalls.length) {
      await recordDailyUsage(env, null, usageCalls[0].provider, usageCalls, requestId, ctx);
    }
    throw scoreErr;
  }
  if (!scoreOut) {
    if (usageCalls.length) {
      await recordDailyUsage(env, null, usageCalls[0].provider, usageCalls, requestId, ctx);
    }
    throw new BadRequestError('No AI backend configured on proxy', 503);
  }
  if (scoreOut.usage) usageCalls.push({ provider: scoreOut.provider, model: scoreOut.model, usage: scoreOut.usage });
  const scoreObj = extractJsonObjectFromText(scoreOut.text);
  if (!scoreObj) {
    if (usageCalls.length) {
      await recordDailyUsage(env, null, scoreOut.provider || getActiveTextProvider(env), usageCalls, requestId, ctx);
    }
    throw new Error('Invalid writing grade JSON');
  }
  visionUsed = visionUsed || Boolean(scoreOut.visionUsed);
  if (chartReadingVi && !String(scoreObj.chartReadingVi || '').trim()) {
    scoreObj.chartReadingVi = chartReadingVi;
  }

  await emit({
    type: 'scored',
    scores: scoreObj.scores || null
  });

  const quotaAfter = await consumeWritingQuota(env, isJudge, rateIp, Date.now(), requestId, ctx);

  await emit({
    type: 'progress',
    phase: 'upgrade',
    step: totalSteps,
    totalSteps,
    percent: 82,
    messageVi: 'AI đang soạn bảng từ vựng học thuật và bài viết lại Band 8.0+...'
  });

  if (stages.upgradeSystemPrompt) {
    try {
      const compactIssues = {};
      if (scoreObj.criteriaIssues && typeof scoreObj.criteriaIssues === 'object') {
        for (const ck of ['tr', 'cc', 'lr', 'gra']) {
          const list = Array.isArray(scoreObj.criteriaIssues[ck]) ? scoreObj.criteriaIssues[ck] : [];
          if (list.length) {
            compactIssues[ck] = list.slice(0, 4).map((it) => ({
              q: String(it?.evidenceQuote || '').slice(0, 140),
              fix: String(it?.fix || '').slice(0, 140)
            }));
          }
        }
      }
      const upgradeUserPrompt = enrichPromptJson(stages.upgradeUserPrompt || stages.scoreUserPrompt || payload.userPrompt || '', {
        chartFactsEn: chartFactsEn ? chartFactsEn.slice(0, 2000) : undefined,
        examinerScores: scoreObj.scores || undefined,
        examinerFindings: Object.keys(compactIssues).length ? compactIssues : undefined
      });
      const upOut = await runLlm(env, {
        ...payload,
        action: 'writing_grade',
        systemPrompt: stages.upgradeSystemPrompt,
        userPrompt: upgradeUserPrompt,
        temperature: 0.25,
        maxOutputTokens: 2600,
        _chartImage: null
      }, requestId);
      if (upOut?.usage) usageCalls.push({ provider: upOut.provider, model: upOut.model, usage: upOut.usage });
      const upObj = upOut ? extractJsonObjectFromText(upOut.text) : null;
      if (upObj) {
        if (Array.isArray(upObj.sentenceUpgrades)) scoreObj.sentenceUpgrades = upObj.sentenceUpgrades;
        if (Array.isArray(upObj.vocabTable)) scoreObj.vocabTable = upObj.vocabTable;
        if (typeof upObj.upgradedEssay === 'string' && upObj.upgradedEssay.trim()) {
          scoreObj.upgradedEssay = upObj.upgradedEssay;
        }
      }
    } catch (upErr) {
      logError('writing_upgrade_phase_failed', requestId, upErr, env);
    }
  }

  const totalUsage = summarizeCallsUsage(usageCalls);
  const tokenBudget = await recordDailyUsage(
    env,
    'writing_grade',
    scoreOut.provider || getActiveTextProvider(env),
    usageCalls,
    requestId,
    ctx
  );

  return {
    text: JSON.stringify(scoreObj),
    model: scoreOut.model,
    provider: scoreOut.provider,
    visionUsed,
    pipeline: 'v2',
    judgeMode: isJudge,
    remainingQuota: quotaAfter.remaining,
    quota: quotaAfter,
    usage: totalUsage,
    tokenBudget
  };
}

async function handlePost(request, env, ctx, headers, requestId, rawIp, rateIp) {
  const contentType = (request.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
  if (contentType !== 'application/json') {
    return errorResponse('Unsupported Media Type', 'UNSUPPORTED_MEDIA_TYPE', 415, headers, requestId);
  }
  const actionHint = request.headers.get('X-LP-Action');
  const cl = request.headers.get('Content-Length');
  if (cl !== null) {
    if (!/^\d+$/.test(cl)) {
      return errorResponse('Invalid Content-Length', 'INVALID_CONTENT_LENGTH', 400, headers, requestId);
    }
    const clNum = Number(cl);
    const maxCl = actionHint === 'stt'
      ? MAX_STT_BODY_BYTES
      : ((actionHint === 'writing_grade' || actionHint === 'writing_sample' || actionHint === 'vocab_ocr')
        ? MAX_WRITING_BODY_BYTES
        : ((actionHint === 'speaking_grade' || actionHint === 'exam_grade' || actionHint === 'vocab_enrich')
          ? MAX_EXAM_BODY_BYTES
          : (actionHint !== null ? MAX_BODY_BYTES : MAX_STT_BODY_BYTES)));
    if (clNum > maxCl) {
      return errorResponse('Payload exceeds size limit', 'PAYLOAD_TOO_LARGE', 413, headers, requestId);
    }
  }

  const passkey = request.headers.get('X-LP-Judge-Passkey');
  const passkeyRequired = isPasskeyRequired(env);
  if (passkey !== null || passkeyRequired) {
    const auth = isAuthLocked(rateIp);
    if (!auth.ok) return rateResponse(auth, headers, requestId);
  }
  const preKey = 'pre:' + rateIp;
  const preRate = checkRateLimit(preKey, PRE_BODY_LIMIT_PER_HOUR);
  if (!preRate.ok) return rateResponse(preRate, headers, requestId);
  const edgeRate = await checkEdgeRateLimit(env, preKey, requestId);
  if (!edgeRate.ok) return rateResponse(edgeRate, headers, requestId);

  let isJudge = false;
  let judgeChecked = false;
  if (passkeyRequired) {
    if (passkey === null) {
      return errorResponse('Personal AI Passkey required', 'PASSKEY_REQUIRED', 403, headers, requestId);
    }
    isJudge = await isValidJudgePasskey(env, passkey);
    judgeChecked = true;
    if (!isJudge) return rejectAuth(rateIp, headers, requestId);
  }

  if (actionHint === 'stt') {
    if (!judgeChecked && passkey !== null) {
      isJudge = await isValidJudgePasskey(env, passkey);
      judgeChecked = true;
      if (!isJudge) return rejectAuth(rateIp, headers, requestId);
    }
    const sttRate = readRateLimit('stt:' + (isJudge ? 'judge:' : 'pub:') + rateIp,
      isJudge ? STT_JUDGE_LIMIT_PER_HOUR : STT_PUBLIC_LIMIT_PER_HOUR, WINDOW_MS, Date.now());
    if (!sttRate.ok) return rateResponse(sttRate, headers, requestId);
  }

  const body = await readLimitedBody(request, MAX_BODY_BYTES, MAX_WRITING_BODY_BYTES, MAX_STT_BODY_BYTES, MAX_EXAM_BODY_BYTES);
  if (!body.ok) return errorResponse('Payload exceeds size limit', 'PAYLOAD_TOO_LARGE', 413, headers, requestId);
  let payload;
  try {
    payload = JSON.parse(body.text);
  } catch (_) {
    return errorResponse('Invalid JSON payload', 'INVALID_JSON', 400, headers, requestId);
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return errorResponse('Expected a JSON object', 'INVALID_JSON_OBJECT', 400, headers, requestId);
  }

  const isStt = payload.action === 'stt';
  const isWritingGrade = payload.action === 'writing_grade';
  const isWritingSample = payload.action === 'writing_sample';
  const isVocabOcr = payload.action === 'vocab_ocr';
  const isVocabEnrich = payload.action === 'vocab_enrich';
  const isGenericRichGrade = payload.action === 'speaking_grade' || payload.action === 'exam_grade';
  const isTicketRequest = payload.action === 'ws_ticket';
  const ticketRate = isTicketRequest ? checkRateLimit('ws_ticket:' + rateIp, WS_TICKET_LIMIT_PER_HOUR) : null;
  if (!judgeChecked && passkey !== null) {
    isJudge = await isValidJudgePasskey(env, passkey);
    judgeChecked = true;
  }
  if (!isJudge && (passkey !== null || isTicketRequest)) return rejectAuth(rateIp, headers, requestId, ticketRate);
  if (ticketRate && !ticketRate.ok) return rateResponse(ticketRate, headers, requestId);

  if (!isStt && !isWritingGrade && !isWritingSample && !isVocabOcr && !isGenericRichGrade && !isVocabEnrich && body.byteLength > MAX_BODY_BYTES) {
    return errorResponse('Payload exceeds size limit', 'PAYLOAD_TOO_LARGE', 413, headers, requestId);
  }
  if ((isGenericRichGrade || isVocabEnrich) && body.byteLength > MAX_EXAM_BODY_BYTES) {
    return errorResponse('Payload exceeds size limit', 'PAYLOAD_TOO_LARGE', 413, headers, requestId);
  }
  if ((isWritingGrade || isWritingSample || isVocabOcr) && body.byteLength > MAX_WRITING_BODY_BYTES) {
    return errorResponse('Payload exceeds size limit', 'PAYLOAD_TOO_LARGE', 413, headers, requestId);
  }
  if (isTicketRequest) return jsonResp(await issueWsTicket(env, rawIp), 200, headers);
  if (payload.action === 'quota_status') {
    const qRate = checkRateLimit(
      'quota_status:' + (isJudge ? 'judge:' : 'pub:') + rateIp,
      isJudge ? QUOTA_STATUS_JUDGE_LIMIT_PER_HOUR : QUOTA_STATUS_PUBLIC_LIMIT_PER_HOUR
    );
    if (!qRate.ok) return rateResponse(qRate, headers, requestId);
    return jsonResp({
      ok: true,
      judgeMode: isJudge,
      quotas: await buildQuotaStatusPayload(env, isJudge, rateIp, requestId),
      tokenBudget: await recordDailyUsage(env, null, getActiveTextProvider(env), [], requestId, ctx)
    }, 200, headers);
  }
  if (payload.action === 'dict') return handleDict(payload, env, ctx, isJudge, rateIp, headers, requestId);

  const hasPipelineV2Prompt = isWritingGrade && payload.pipeline === 'v2' && Boolean(String(payload?.stages?.scoreUserPrompt || '').trim());
  if (!isStt && !hasPipelineV2Prompt && !String(payload.userPrompt || '').trim()) {
    return errorResponse('Missing userPrompt', 'MISSING_USER_PROMPT', 400, headers, requestId);
  }

  if (isWritingGrade) {
    let parsedChartImage = null;
    try {
      if (payload.chartImage != null) {
        parsedChartImage = parseChartImage(payload.chartImage);
      } else if (payload.chartImageUrl && String(payload.chartImageUrl).trim()) {
        parsedChartImage = await fetchAllowedChartImage(payload.chartImageUrl, requestId, env);
      }
    } catch (err) {
      if (err instanceof BadRequestError) {
        return errorResponse(err.message, err.status === 413 ? 'PAYLOAD_TOO_LARGE' : 'BAD_REQUEST', err.status, headers, requestId);
      }
      throw err;
    }
    const checkNow = Date.now();
    const quotaCheck = await buildWritingQuotaCheck(env, isJudge, rateIp, checkNow, requestId);
    if (!quotaCheck.ok) {
      return rateResponse(quotaCheck, headers, requestId, quotaCheck);
    }

    if (payload.pipeline === 'v2') {
      if (!env?.GEMINI_API_KEY && !env?.AI) {
        return errorResponse('No AI backend configured on proxy', 'AI_UNAVAILABLE', 503, headers, requestId);
      }
      if (payload.streamProgress === true && typeof TransformStream === 'function') {
        const { readable, writable } = new TransformStream();
        const writer = writable.getWriter();
        const emit = async (evt) => {
          await writer.write(textEncoder.encode(JSON.stringify(evt) + '\n'));
        };
        const streamTask = (async () => {
          try {
            const finalOut = await runWritingPipelineV2(env, payload, parsedChartImage, isJudge, rateIp, requestId, ctx, emit);
            await emit({ type: 'result', data: finalOut });
          } catch (err) {
            logError('writing_grade_stream_error', requestId, err, env);
            try {
              await emit({ type: 'error', error: 'Proxy inference failed', code: 'LLM_FAILED', requestId });
            } catch (_) {}
          } finally {
            try { await writer.close(); } catch (_) {}
          }
        })();
        if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(streamTask);
        return new Response(readable, {
          status: 200,
          headers: { ...headers, 'Content-Type': 'application/x-ndjson; charset=utf-8' }
        });
      }

      try {
        const finalOut = await runWritingPipelineV2(env, payload, parsedChartImage, isJudge, rateIp, requestId, ctx, async () => {});
        return jsonResp(finalOut, 200, headers);
      } catch (err) {
        if (err instanceof BadRequestError && err.status === 503) {
          return errorResponse(err.message, 'AI_UNAVAILABLE', 503, headers, requestId);
        }
        logError('writing_grade_error', requestId, err, env);
        return errorResponse('Proxy inference failed', 'LLM_FAILED', 502, headers, requestId);
      }
    }

    try {
      const out = await runLlm(env, { ...payload, _chartImage: parsedChartImage }, requestId);
      if (!out) return errorResponse('No AI backend configured on proxy', 'AI_UNAVAILABLE', 503, headers, requestId);
      const parsedGrade = extractJsonObjectFromText(out.text);
      if (!parsedGrade) {
        if (out.usage) {
          await recordDailyUsage(env, null, out.provider || getActiveTextProvider(env), [{ provider: out.provider, model: out.model, usage: out.usage }], requestId, ctx);
        }
        throw new Error('Invalid writing grade JSON');
      }
      const quotaAfter = await consumeWritingQuota(env, isJudge, rateIp, Date.now(), requestId, ctx);
      const tokenBudget = out.usage
        ? await recordDailyUsage(env, 'writing_grade', out.provider || getActiveTextProvider(env), [{ provider: out.provider, model: out.model, usage: out.usage }], requestId, ctx)
        : await recordDailyUsage(env, null, out.provider || getActiveTextProvider(env), [], requestId, ctx);
      return jsonResp({
        ...out,
        judgeMode: isJudge,
        remainingQuota: quotaAfter.remaining,
        quota: quotaAfter,
        tokenBudget
      }, 200, headers);
    } catch (err) {
      logError('writing_grade_error', requestId, err, env);
      return errorResponse('Proxy inference failed', 'LLM_FAILED', 502, headers, requestId);
    }
  }

  if (isStt) {
    const sttLimit = isJudge ? STT_JUDGE_LIMIT_PER_HOUR : STT_PUBLIC_LIMIT_PER_HOUR;
    const rate = checkRateLimit('stt:' + (isJudge ? 'judge:' : 'pub:') + rateIp, sttLimit);
    if (!rate.ok) return rateResponse(rate, headers, requestId);
    try {
      const out = await runWorkersAiStt(env, payload);
      if (!out) return errorResponse('No AI backend configured on proxy', 'AI_UNAVAILABLE', 503, headers, requestId);
      return jsonResp({ ...out, judgeMode: isJudge, remainingQuota: rate.remaining }, 200, headers);
    } catch (err) {
      if (err instanceof BadRequestError) {
        return errorResponse(err.message, err.status === 413 ? 'PAYLOAD_TOO_LARGE' : 'INVALID_AUDIO', err.status, headers, requestId);
      }
      logError('stt_error', requestId, err, env);
      return errorResponse('STT inference failed', 'STT_FAILED', 502, headers, requestId);
    }
  }

  const llmTier = isJudge ? 'judge' : 'pub';
  const llmHourKey = `llm:${llmTier}:${rateIp}`;
  const llmDayKey = `llm_day:${llmTier}:${rateIp}`;
  const llmHourLimit = isJudge ? JUDGE_LIMIT_PER_HOUR : PUBLIC_LIMIT_PER_HOUR;
  const llmDayLimit = isJudge ? JUDGE_LIMIT_PER_DAY : PUBLIC_LIMIT_PER_DAY;
  const checkNow = Date.now();
  const hourCheck = readRateLimit(llmHourKey, llmHourLimit, WINDOW_MS, checkNow);
  if (!hourCheck.ok) return rateResponse(hourCheck, headers, requestId);
  const dayCheck = readRateLimit(llmDayKey, llmDayLimit, DAY_WINDOW_MS, checkNow);
  if (!dayCheck.ok) return rateResponse(dayCheck, headers, requestId);

  let parsedSampleChartImage = null;
  if (isWritingSample || isVocabOcr) {
    try {
      if (isVocabOcr) {
        if (payload.chartImage == null) {
          return errorResponse('Missing image for vocab_ocr', 'BAD_REQUEST', 400, headers, requestId);
        }
        parsedSampleChartImage = parseChartImage(payload.chartImage);
      } else if (payload.chartImage != null) {
        parsedSampleChartImage = parseChartImage(payload.chartImage);
      } else if (payload.chartImageUrl && String(payload.chartImageUrl).trim()) {
        parsedSampleChartImage = await fetchAllowedChartImage(payload.chartImageUrl, requestId, env);
      }
    } catch (err) {
      if (err instanceof BadRequestError) {
        return errorResponse(err.message, err.status === 413 ? 'PAYLOAD_TOO_LARGE' : 'BAD_REQUEST', err.status, headers, requestId);
      }
      throw err;
    }
  }

  try {
    const llmPayload = (isWritingSample || isVocabOcr) ? { ...payload, _chartImage: parsedSampleChartImage } : payload;
    const out = await runLlm(env, llmPayload, requestId);
    if (!out) return errorResponse('No AI backend configured on proxy', 'AI_UNAVAILABLE', 503, headers, requestId);
    const needsJsonCheck = isGenericRichGrade || isWritingSample || isVocabOcr || isVocabEnrich;
    const hasValidJson = isVocabOcr || isVocabEnrich
      ? Boolean(extractJsonValueFromText(out.text))
      : Boolean(extractJsonObjectFromText(out.text));
    if (needsJsonCheck && !hasValidJson) {
      if (out.usage) {
        await recordDailyUsage(env, null, out.provider || getActiveTextProvider(env), [{ provider: out.provider, model: out.model, usage: out.usage }], requestId, ctx);
      }
      throw new Error(
        isWritingSample ? 'Invalid writing sample JSON'
          : (isVocabOcr ? 'Invalid vocab OCR JSON'
            : (isVocabEnrich ? 'Invalid vocab enrich JSON' : 'Invalid exam grade JSON'))
      );
    }
    const hitNow = Date.now();
    const hourAfter = recordRateLimitHit(llmHourKey, llmHourLimit, WINDOW_MS, hitNow);
    const dayAfter = recordRateLimitHit(llmDayKey, llmDayLimit, DAY_WINDOW_MS, hitNow);
    const remainingQuota = Math.min(hourAfter.remaining, dayAfter.remaining);
    const tokenBudget = out.usage
      ? await recordDailyUsage(env, payload.action || 'llm', out.provider || getActiveTextProvider(env), [{ provider: out.provider, model: out.model, usage: out.usage }], requestId, ctx)
      : await recordDailyUsage(env, null, out.provider || getActiveTextProvider(env), [], requestId, ctx);
    return jsonResp({
      ...out,
      judgeMode: isJudge,
      remainingQuota,
      tokenBudget,
      quota: {
        used: hourAfter.used,
        limit: hourAfter.limit,
        remaining: remainingQuota,
        dayUsed: dayAfter.used,
        dayLimit: dayAfter.limit,
        dayRemaining: dayAfter.remaining,
        resetAt: hourAfter.resetAt,
        dayResetAt: dayAfter.resetAt
      }
    }, 200, headers);
  } catch (err) {
    logError('llm_error', requestId, err, env);
    return errorResponse('Proxy inference failed', 'LLM_FAILED', 502, headers, requestId);
  }
}

export default {
  async fetch(request, env, ctx) {
    const requestId = crypto.randomUUID();
    let headers = securityHeaders();
    try {
      const origin = request.headers.get('Origin') || '';
      const allowed = isOriginAllowed(origin, env);
      const originDenied = origin ? !allowed : isOriginRequired(env);
      headers = corsHeaders(origin, env);

      if (request.method === 'OPTIONS') {
        if (!allowed) return errorResponse('Origin not allowed', 'ORIGIN_DENIED', 403, headers, requestId);
        return new Response(null, { status: 204, headers });
      }

      const isWs = (request.headers.get('Upgrade') || '').toLowerCase() === 'websocket';
      if (!isWs && request.method === 'GET' && new URL(request.url).pathname === '/') {
        if (origin && !allowed) return errorResponse('Origin not allowed', 'ORIGIN_DENIED', 403, headers, requestId);
        return jsonResp({
          ok: true,
          service: 'linguapath-ai-proxy',
          status: 'healthy',
          passkeyRequired: isPasskeyRequired(env),
          capabilities: { llm: Boolean(env?.GEMINI_API_KEY || env?.AI), stt: Boolean(env?.AI), sttWs: Boolean(env?.AI), dictCache: true }
        }, 200, headers);
      }

      if (!isWs && request.method !== 'POST') {
        return errorResponse('Method Not Allowed', 'METHOD_NOT_ALLOWED', 405, headers, requestId);
      }
      if (originDenied) return errorResponse('Origin not allowed', 'ORIGIN_DENIED', 403, headers, requestId);

      const rawIp = getRawClientIp(request);
      const rateIp = normalizeRateLimitIp(rawIp);
      if (isWs) return await handleWebSocket(request, env, headers, requestId, rawIp, rateIp);
      return await handlePost(request, env, ctx, headers, requestId, rawIp, rateIp);
    } catch (err) {
      logError('proxy_error', requestId, err, env);
      return errorResponse('Internal server error', 'INTERNAL_ERROR', 500, headers, requestId);
    }
  }
};

export const __internals = {
  checkRateLimit,
  consumeWsTicket,
  issueWsTicket,
  normalizeRateLimitIp,
  validateChartImageUrl,
  fetchAllowedChartImage,
  extractWorkersAiText,
  stripThinkingTags,
  extractJsonObjectFromText,
  extractUsage,
  calcNeurons,
  stateSizes: () => ({ ipHits: ipHits.size, usedWsTickets: usedWsTickets.size, dailyUsageMap: dailyUsageMap.size }),
  resetState() {
    ipHits.clear();
    usedWsTickets.clear();
    dailyUsageMap.clear();
  }
};
