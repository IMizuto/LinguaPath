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
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite'
]);

const WORKERS_AI_MODELS_GRADE = [
  '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
  '@cf/meta/llama-4-scout-17b-16e-instruct'
];
const WORKERS_AI_MODELS_LIVE = [
  '@cf/meta/llama-4-scout-17b-16e-instruct',
  '@cf/meta/llama-3.3-70b-instruct-fp8-fast'
];
const WORKERS_AI_STT_NOVA = '@cf/deepgram/nova-3';
const WORKERS_AI_STT_WHISPER_TURBO = '@cf/openai/whisper-large-v3-turbo';
const WORKERS_AI_STT_WHISPER_BASE = '@cf/openai/whisper';
const MAX_BODY_BYTES = 24 * 1024;
const MAX_STT_BODY_BYTES = 4 * 1024 * 1024;
const WINDOW_MS = 60 * 60 * 1000;
const WS_TICKET_TTL_MS = 60 * 1000;
const PUBLIC_LIMIT_PER_HOUR = 25;
const JUDGE_LIMIT_PER_HOUR = 80;
const STT_PUBLIC_LIMIT_PER_HOUR = 360;
const STT_JUDGE_LIMIT_PER_HOUR = 800;
const DICT_PUBLIC_LIMIT_PER_HOUR = 120;
const DICT_JUDGE_LIMIT_PER_HOUR = 300;
const AUTH_FAIL_LIMIT_PER_HOUR = 10;
const WS_TICKET_LIMIT_PER_HOUR = 30;
const DICT_CACHE_HIT_LIMIT_PER_HOUR = 600;
const PRE_BODY_LIMIT_PER_HOUR = 1200;
const MAX_MAP_ENTRIES = 2000;
const MAX_AUDIO_BYTES = 3 * 1024 * 1024;
const MAX_WHISPER_BASE_BYTES = 1.5 * 1024 * 1024;
const DICT_EDGE_CACHE_TTL_SEC = 30 * 24 * 60 * 60;

const ipHits = new Map();
const usedWsTickets = new Map();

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

function rateResponse(rate, headers, requestId) {
  return errorResponse('Rate limit exceeded. Please retry later.', 'RATE_LIMITED', 429, {
    ...headers, 'Retry-After': String(rate.retryAfterSec)
  }, requestId);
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

async function readLimitedBody(request, llmMaxBytes, sttMaxBytes) {
  if (!request.body) return { ok: true, text: '', byteLength: 0 };

  const actionHint = request.headers.get('X-LP-Action');
  const reader = request.body.getReader();
  const headDecoder = new TextDecoder('utf-8', { fatal: false });
  let body = new Uint8Array(Math.min(4096, llmMaxBytes));
  let total = 0;
  let effectiveLimit = actionHint === 'stt' ? sttMaxBytes : llmMaxBytes;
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
        } else if (total + value.byteLength >= 256) {
          headPreview += headDecoder.decode();
          if (/^\s*\{[^}]{0,240}"action"\s*:\s*"stt"/.test(headPreview)) {
            effectiveLimit = sttMaxBytes;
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

function readRateLimit(key, limit, windowMs, now) {
  const times = ipHits.get(key)?.times || [];
  const firstFresh = times.findIndex(timestamp => timestamp > now - windowMs);
  const fresh = firstFresh === 0 ? times : firstFresh < 0 ? [] : times.slice(firstFresh);
  return {
    times: fresh,
    ok: fresh.length < limit,
    remaining: Math.max(0, limit - fresh.length),
    retryAfterSec: fresh.length < limit ? 0 : Math.max(1, Math.ceil((fresh[0] + windowMs - now) / 1000))
  };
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
  const model = ALLOWED_GEMINI_MODELS.has(payload.model) ? payload.model : 'gemini-3.5-flash-lite';
  const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const upstreamRes = await fetch(geminiUrl, {
    method: 'POST',
    signal: AbortSignal.timeout(25000),
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': String(env.GEMINI_API_KEY)
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: String(payload.systemPrompt || '').slice(0, 2500) }] },
      contents: [{ role: 'user', parts: [{ text: String(payload.userPrompt || '').slice(0, 10000) }] }],
      generationConfig: {
        temperature: Math.min(0.5, Math.max(0, Number(payload.temperature) || 0.25)),
        maxOutputTokens: Math.min(2400, Math.max(256, Number(payload.maxOutputTokens) || 1800)),
        responseMimeType: 'application/json'
      }
    })
  });

  const upstreamJson = await upstreamRes.json().catch(() => ({}));
  if (!upstreamRes.ok) {
    throw new Error(upstreamJson?.error?.message || `Gemini HTTP ${upstreamRes.status}`);
  }
  const text = (upstreamJson?.candidates?.[0]?.content?.parts || [])
    .map((pt) => pt.text || '')
    .join('\n');
  return { text, model, provider: 'gemini' };
}

async function runWorkersAi(env, payload) {
  const sys = String(payload.systemPrompt || '').slice(0, 2200)
    + ' Return ONLY raw valid JSON matching the exact schema requested, with no markdown fences and no extra prose.';
  const usr = String(payload.userPrompt || '').slice(0, 9000);

  const modelList = payload.liveTurn ? WORKERS_AI_MODELS_LIVE : WORKERS_AI_MODELS_GRADE;
  let lastErr = null;
  for (const model of modelList) {
    try {
      const result = await env.AI.run(model, {
        messages: [
          { role: 'system', content: sys },
          { role: 'user', content: usr }
        ],
        temperature: Math.min(0.4, Math.max(0, Number(payload.temperature) || 0.2)),
        max_tokens: Math.min(1800, Math.max(400, Number(payload.maxOutputTokens) || 1400))
      });

      const raw = typeof result === 'string'
        ? result
        : (result?.response || result?.choices?.[0]?.message?.content || result?.text || JSON.stringify(result || {}));
      const text = typeof raw === 'string' ? raw : JSON.stringify(raw);
      return { text, model, provider: 'cloudflare-workers-ai' };
    } catch (err) {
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
  return env?.AI ? runWorkersAi(env, payload) : null;
}

function extractJsonObjectFromText(rawText) {
  const text = String(rawText || '').trim().replace(/^```(?:json)?\s*|\s*```$/gi, '').trim();
  try {
    const value = JSON.parse(text);
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  } catch (_) {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start < 0 || end <= start) return null;
    try { return JSON.parse(text.slice(start, end + 1)); } catch (_) { return null; }
  }
}

function base64ToUint8Array(b64) {
  if (!b64 || b64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) {
    throw new BadRequestError('Invalid base64 audio');
  }
  let bin;
  try {
    bin = atob(b64);
  } catch (_) {
    throw new BadRequestError('Invalid base64 audio');
  }
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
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
    cacheReq = new Request(`https://lp-dict-cache.internal/v2/${digestHex}`, { method: 'GET' });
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

  const dictLimit = isJudge ? DICT_JUDGE_LIMIT_PER_HOUR : DICT_PUBLIC_LIMIT_PER_HOUR;
  const rate = checkRateLimit('dict:' + (isJudge ? 'judge:' : 'pub:') + rateIp, dictLimit);
  if (!rate.ok) return rateResponse(rate, headers, requestId);

  const schema = mode === 'context'
    ? '{ "selection": "...", "lang": "en|zh", "directVi": "nghĩa cụm/đoạn trong ngữ cảnh này", "contextSentence": "...", "contextVi": "dịch tự nhiên nguyên câu chứa selection", "highlightVi": "cụm tiếng Việt tương ứng với selection trong contextVi", "nuanceVi": "giải thích sắc thái/ngữ pháp/collocation ngắn gọn", "keyTerms": [{ "term": "...", "pos": "(n/v/adj/adv/phrase)", "vi": "nghĩa ngắn" }] }'
    : '{ "term": "...", "pos": "(n)/(v)/(adj)/...", "ipa": "/.../", "vi": "nghĩa tiếng Việt chính xác", "defEn": "định nghĩa tiếng Anh chuẩn ngắn", "nuanceVi": "sắc thái dùng từ và phân biệt dễ nhầm (vd -ing và -ed)", "ctx": "ngữ cảnh học thuật/công sở/hội thoại", "contextTranslation": "dịch tự nhiên contextSentence sang tiếng Việt nếu có, rỗng nếu không", "etymologyStory": "câu chuyện gốc từ ngắn gọn dễ nhớ, phân tích gốc Latin/Hy Lạp nếu có", "cognates": [{ "word": "...", "vi": "nghĩa Việt", "note": "gốc từ ngắn" }], "collocations": ["..."], "examples": [{ "en": "...", "vi": "..." }] }';
  const systemPrompt = 'Bạn là từ điển cho người học tiếng Anh và tiếng Trung. Trả về DUY NHẤT 1 JSON hợp lệ theo mẫu, không markdown. '
    + 'Khi lang là auto, hãy nhận diện ngôn ngữ của term. Với chế độ context, selection là term. '
    + 'Với chế độ word hoặc deep, nếu có contextSentence, BẮT BUỘC xác định đúng pos và vi của term trong câu đó. '
    + 'Ví dụ "surprising" trong "a surprising degree" là (adj), không phải (v). Mẫu: ' + schema;
  const userPrompt = 'Tra cứu dữ liệu sau theo chế độ đã chọn: ' + JSON.stringify({
    mode, term, contextSentence, lang, course: isCacheable ? '' : course
  });
  try {
    const out = await runLlm(env, {
      systemPrompt, userPrompt, liveTurn: true, temperature: 0.2, maxOutputTokens: mode === 'deep' ? 1100 : 750
    }, requestId);
    if (!out) return errorResponse('No AI backend configured on proxy', 'AI_UNAVAILABLE', 503, headers, requestId);
    const parsedData = extractJsonObjectFromText(out.text);
    if (!parsedData) throw new Error('Invalid dictionary JSON');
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
    return jsonResp({ ...shared, remainingQuota: rate.remaining }, 200, headers);
  } catch (err) {
    logError('dict_error', requestId, err, env);
    return errorResponse('Dictionary inference failed', 'DICT_FAILED', 502, headers, requestId);
  }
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
    if (Number(cl) > MAX_STT_BODY_BYTES || (actionHint !== null && actionHint !== 'stt' && Number(cl) > MAX_BODY_BYTES)) {
      return errorResponse('Payload exceeds size limit', 'PAYLOAD_TOO_LARGE', 413, headers, requestId);
    }
  }

  const passkey = request.headers.get('X-LP-Judge-Passkey');
  if (passkey !== null) {
    const auth = isAuthLocked(rateIp);
    if (!auth.ok) return rateResponse(auth, headers, requestId);
  }
  const preKey = 'pre:' + rateIp;
  const preRate = checkRateLimit(preKey, PRE_BODY_LIMIT_PER_HOUR);
  if (!preRate.ok) return rateResponse(preRate, headers, requestId);
  const edgeRate = await checkEdgeRateLimit(env, preKey, requestId);
  if (!edgeRate.ok) return rateResponse(edgeRate, headers, requestId);

  let isJudge = false;
  if (actionHint === 'stt') {
    if (passkey !== null) {
      isJudge = await isValidJudgePasskey(env, passkey);
      if (!isJudge) return rejectAuth(rateIp, headers, requestId);
    }
    const sttRate = readRateLimit('stt:' + (isJudge ? 'judge:' : 'pub:') + rateIp,
      isJudge ? STT_JUDGE_LIMIT_PER_HOUR : STT_PUBLIC_LIMIT_PER_HOUR, WINDOW_MS, Date.now());
    if (!sttRate.ok) return rateResponse(sttRate, headers, requestId);
  }

  const body = await readLimitedBody(request, MAX_BODY_BYTES, MAX_STT_BODY_BYTES);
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
  const isTicketRequest = payload.action === 'ws_ticket';
  const ticketRate = isTicketRequest ? checkRateLimit('ws_ticket:' + rateIp, WS_TICKET_LIMIT_PER_HOUR) : null;
  if (actionHint !== 'stt' && passkey !== null) isJudge = await isValidJudgePasskey(env, passkey);
  if (!isJudge && (passkey !== null || isTicketRequest)) return rejectAuth(rateIp, headers, requestId, ticketRate);
  if (ticketRate && !ticketRate.ok) return rateResponse(ticketRate, headers, requestId);

  if (!isStt && body.byteLength > MAX_BODY_BYTES) {
    return errorResponse('Payload exceeds size limit', 'PAYLOAD_TOO_LARGE', 413, headers, requestId);
  }
  if (isTicketRequest) return jsonResp(await issueWsTicket(env, rawIp), 200, headers);
  if (payload.action === 'dict') return handleDict(payload, env, ctx, isJudge, rateIp, headers, requestId);

  if (!isStt && !String(payload.userPrompt || '').trim()) {
    return errorResponse('Missing userPrompt', 'MISSING_USER_PROMPT', 400, headers, requestId);
  }
  const limit = isStt
    ? (isJudge ? STT_JUDGE_LIMIT_PER_HOUR : STT_PUBLIC_LIMIT_PER_HOUR)
    : (isJudge ? JUDGE_LIMIT_PER_HOUR : PUBLIC_LIMIT_PER_HOUR);
  const rate = checkRateLimit((isStt ? 'stt:' : 'llm:') + (isJudge ? 'judge:' : 'pub:') + rateIp, limit);
  if (!rate.ok) return rateResponse(rate, headers, requestId);

  try {
    const out = isStt ? await runWorkersAiStt(env, payload) : await runLlm(env, payload, requestId);
    if (!out) return errorResponse('No AI backend configured on proxy', 'AI_UNAVAILABLE', 503, headers, requestId);
    return jsonResp({ ...out, judgeMode: isJudge, remainingQuota: rate.remaining }, 200, headers);
  } catch (err) {
    if (err instanceof BadRequestError) {
      return errorResponse(err.message, err.status === 413 ? 'PAYLOAD_TOO_LARGE' : 'INVALID_AUDIO', err.status, headers, requestId);
    }
    logError(isStt ? 'stt_error' : 'llm_error', requestId, err, env);
    return errorResponse(isStt ? 'STT inference failed' : 'Proxy inference failed', isStt ? 'STT_FAILED' : 'LLM_FAILED', 502, headers, requestId);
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
  stateSizes: () => ({ ipHits: ipHits.size, usedWsTickets: usedWsTickets.size }),
  resetState() {
    ipHits.clear();
    usedWsTickets.clear();
  }
};
