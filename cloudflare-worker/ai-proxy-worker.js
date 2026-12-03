/**
 * LinguaPath Rate-Limited AI Proxy — Cloudflare Worker (Tier 2 Judge Sandbox)
 * Purpose: Enables live LLM grading for TLU AI Challenge 2027 judges & community learners
 *          WITHOUT exposing any API key in client-side source code.
 *
 * Inference Routing (Dual Engine):
 *   1. If `env.GEMINI_API_KEY` secret is set -> Google Gemini (gemini-3.5-flash-lite / gemini-3.1-flash-lite)
 *   2. Automatic Zero-Key Free Fallback -> Cloudflare Workers AI (`env.AI`, @cf/meta/llama-3.3-70b-instruct-fp8-fast & @cf/meta/llama-4-scout-17b-16e-instruct)
 *
 * Security Controls:
 *   - Strict Origin CORS allowlist (GitHub Pages, Capacitor/WebView + local dev)
 *   - Per-IP sliding window rate limiter:
 *       * LLM: 25 req/hr public; 80 req/hr with valid X-LP-Judge-Passkey
 *       * action: "dict": 120 req/hr public; 300 req/hr judge + 30-day Edge Cache
 *   - Model whitelist & 24 KB payload ceiling for LLM/dict (4 MB for STT)
 *   - Zero secrets in repository
 */

const ALLOWED_ORIGINS = new Set([
  'https://imizuto.github.io',
  'https://appassets.androidplatform.net',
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
const DICT_EDGE_CACHE_TTL_SEC = 30 * 24 * 60 * 60;

const ipHits = new Map();
const usedWsTickets = new Map();

function corsHeaders(origin) {
  const allowed = (origin && ALLOWED_ORIGINS.has(origin)) ? origin : 'https://imizuto.github.io';
  return {
    'Access-Control-Allow-Origin': allowed,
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

function constantTimeEqual(a, b) {
  const sa = String(a || '');
  const sb = String(b || '');
  const len = Math.max(sa.length, sb.length);
  let diff = sa.length ^ sb.length;
  for (let i = 0; i < len; i++) {
    diff |= (sa.charCodeAt(i) || 0) ^ (sb.charCodeAt(i) || 0);
  }
  return diff === 0 && sa.length > 0;
}

function isValidJudgePasskey(env, passkey) {
  return Boolean(env && env.JUDGE_PASSKEY && passkey && constantTimeEqual(passkey, env.JUDGE_PASSKEY));
}

async function hmacSignHex(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(String(secret)),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(String(message)));
  return Array.from(new Uint8Array(sigBuf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function issueWsTicket(env, clientIp) {
  const exp = Date.now() + WS_TICKET_TTL_MS;
  const nonceBytes = new Uint8Array(12);
  crypto.getRandomValues(nonceBytes);
  const nonce = Array.from(nonceBytes).map((b) => b.toString(16).padStart(2, '0')).join('');
  const payload = `${exp}.${nonce}.${clientIp}`;
  const sig = await hmacSignHex(env.JUDGE_PASSKEY, payload);
  return { ticket: `${exp}.${nonce}.${sig}`, expiresInSec: Math.round(WS_TICKET_TTL_MS / 1000) };
}

async function consumeWsTicket(env, ticket, clientIp) {
  if (!env || !env.JUDGE_PASSKEY || !ticket || typeof ticket !== 'string') return false;
  const now = Date.now();
  if (usedWsTickets.size > 400) {
    for (const [k, expTs] of usedWsTickets.entries()) {
      if (expTs <= now) usedWsTickets.delete(k);
    }
  }
  const parts = ticket.split('.');
  if (parts.length !== 3) return false;
  const exp = Number(parts[0]);
  const nonce = parts[1];
  const sig = parts[2];
  if (!Number.isFinite(exp) || exp <= now || exp > now + WS_TICKET_TTL_MS + 5000) return false;
  if (!/^[a-f0-9]{16,32}$/i.test(nonce) || !/^[a-f0-9]{64}$/i.test(sig)) return false;

  // Synchronous atomic reservation BEFORE any await (eliminates same-isolate TOCTOU race)
  if (usedWsTickets.has(nonce)) return false;
  usedWsTickets.set(nonce, exp);

  const expected = await hmacSignHex(env.JUDGE_PASSKEY, `${exp}.${nonce}.${clientIp}`);
  if (!constantTimeEqual(sig, expected)) {
    usedWsTickets.delete(nonce);
    return false;
  }

  // Cross-isolate replay guard via optional Cloudflare KV binding or POP shared cache
  const ttlSec = Math.max(5, Math.ceil((exp - now) / 1000));
  if (env.LP_TICKETS && typeof env.LP_TICKETS.get === 'function') {
    const seen = await env.LP_TICKETS.get('ws:' + nonce);
    if (seen) return false;
    await env.LP_TICKETS.put('ws:' + nonce, '1', { expirationTtl: Math.max(60, ttlSec) });
  } else if (typeof caches !== 'undefined' && caches.default) {
    const cacheKey = new Request(`https://lp-ticket.internal/${nonce}`);
    const hit = await caches.default.match(cacheKey);
    if (hit) return false;
    await caches.default.put(cacheKey, new Response('1', {
      headers: { 'Cache-Control': `max-age=${ttlSec}` }
    }));
  }
  return true;
}

async function readLimitedBody(request, llmMaxBytes, sttMaxBytes) {
  const isHintedStt = request.headers.get('X-LP-Action') === 'stt';
  const clHeader = request.headers.get('Content-Length');
  const hardCap = sttMaxBytes || llmMaxBytes;
  if (clHeader !== null) {
    const cl = Number(clHeader);
    if (Number.isFinite(cl) && cl > hardCap) {
      return { ok: false, status: 413, error: `Payload exceeds ${Math.round(hardCap / 1024)} KB safety limit` };
    }
  }
  if (!request.body) {
    return { ok: true, text: '', byteLength: 0 };
  }
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  const chunks = [];
  let total = 0;
  let effectiveLimit = isHintedStt ? hardCap : llmMaxBytes;
  let headProbed = isHintedStt;
  let headPreview = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!headProbed) {
        headPreview += decoder.decode(value.subarray(0, 256), { stream: false });
        if (headPreview.length >= 64 || total + value.byteLength >= 256) {
          headProbed = true;
          if (/^\s*\{[^}]{0,240}"action"\s*:\s*"stt"/i.test(headPreview)) {
            effectiveLimit = hardCap;
          }
        }
      }
      total += value.byteLength;
      if (total > effectiveLimit) {
        try { await reader.cancel(); } catch (_) {}
        return { ok: false, status: 413, error: `Payload exceeds ${Math.round(effectiveLimit / 1024)} KB safety limit` };
      }
      chunks.push(value);
    }
  } finally {
    try { reader.releaseLock(); } catch (_) {}
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { ok: true, text: new TextDecoder().decode(merged), byteLength: total };
}

function checkRateLimit(key, limit) {
  const now = Date.now();
  if (ipHits.size > 500) {
    for (const [k, arr] of ipHits.entries()) {
      const fresh = arr.filter((ts) => now - ts < WINDOW_MS);
      if (fresh.length) ipHits.set(k, fresh);
      else ipHits.delete(k);
    }
  }
  const list = (ipHits.get(key) || []).filter((ts) => now - ts < WINDOW_MS);
  if (list.length >= limit) {
    ipHits.set(key, list);
    return { ok: false, remaining: 0 };
  }
  list.push(now);
  ipHits.set(key, list);
  return { ok: true, remaining: Math.max(0, limit - list.length) };
}

async function runGemini(env, payload) {
  const model = ALLOWED_GEMINI_MODELS.has(payload.model) ? payload.model : 'gemini-3.5-flash-lite';
  const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const upstreamRes = await fetch(geminiUrl, {
    method: 'POST',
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

async function runLlm(env, payload) {
  if (env && env.GEMINI_API_KEY) {
    try {
      return await runGemini(env, payload);
    } catch (geminiErr) {
      console.log(JSON.stringify({ event: 'gemini_fallback_to_workers_ai', message: geminiErr.message }));
    }
  }
  if (env && env.AI) return runWorkersAi(env, payload);
  return null;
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
  const bin = atob(b64);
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
  if (!env || !env.AI) {
    throw new Error('Workers AI binding missing');
  }
  const b64 = String(payload.audioBase64 || '').replace(/^data:[^;]+;base64,/, '').trim();
  if (!b64) {
    throw new Error('Missing audioBase64');
  }
  const bytes = base64ToUint8Array(b64);
  const contentType = String(payload.mimeType || 'audio/wav').split(';')[0].trim() || 'audio/wav';
  const lang = (payload.language && typeof payload.language === 'string')
    ? String(payload.language).slice(0, 8).split('-')[0].toLowerCase()
    : 'en';
  const initialPrompt = (payload.initialPrompt && typeof payload.initialPrompt === 'string')
    ? String(payload.initialPrompt).slice(0, 240)
    : '';
  const requestedEngine = String(payload.engine || 'auto').toLowerCase();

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
  try {
    const baseOut = await runWhisperBaseBatch(env, bytes);
    return baseOut;
  } catch (e) {
    errors.push('base:' + (e?.message || 'err'));
  }

  throw new Error(errors.join(' | ') || 'All STT engines failed');
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const headers = corsHeaders(origin);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }

    // Real-time WebSocket Streaming STT via @cf/deepgram/nova-3
    const upgradeHeader = (request.headers.get('Upgrade') || '').toLowerCase();
    if (upgradeHeader === 'websocket') {
      if (origin && !ALLOWED_ORIGINS.has(origin)) {
        return new Response('Origin not allowed', { status: 403 });
      }
      const wsUrl = new URL(request.url);
      const clientIpWs = request.headers.get('CF-Connecting-IP') || 'local';
      const headerPasskeyWs = request.headers.get('X-LP-Judge-Passkey') || '';
      const wsTicket = wsUrl.searchParams.get('ticket') || '';
      const isJudgeWs = isValidJudgePasskey(env, headerPasskeyWs) || await consumeWsTicket(env, wsTicket, clientIpWs);
      const wsRate = checkRateLimit('stt_ws:' + (isJudgeWs ? 'judge:' : 'pub:') + clientIpWs, isJudgeWs ? 300 : 120);
      if (!wsRate.ok) {
        return new Response('Rate limit exceeded', { status: 429 });
      }
      const rawLang = (wsUrl.searchParams.get('lang') || 'en').slice(0, 10).split('-')[0].toLowerCase();
      const wsOpts = {
        encoding: wsUrl.searchParams.get('encoding') || 'linear16',
        sample_rate: String(Number(wsUrl.searchParams.get('sample_rate')) || 16000),
        interim_results: 'true',
        smart_format: 'true',
        punctuate: 'true',
        endpointing: String(Number(wsUrl.searchParams.get('endpointing')) || 500)
      };
      if (rawLang && rawLang !== 'auto') {
        wsOpts.language = rawLang;
      }
      try {
        return await env.AI.run(WORKERS_AI_STT_NOVA, wsOpts, { websocket: true });
      } catch (wsErr) {
        return jsonResp({ error: wsErr?.message || 'WebSocket STT init failed' }, 502, headers);
      }
    }

    // Health check endpoint (GET /)
    if (request.method === 'GET') {
      return jsonResp({
        ok: true,
        service: 'linguapath-ai-proxy',
        engines: {
          geminiConfigured: Boolean(env && env.GEMINI_API_KEY),
          workersAiAvailable: Boolean(env && env.AI),
          sttPrimary: WORKERS_AI_STT_NOVA,
          sttMultilingualFallback: WORKERS_AI_STT_WHISPER_TURBO,
          sttRealtimeWs: true
        },
        rateLimits: {
          publicPerHour: PUBLIC_LIMIT_PER_HOUR,
          judgePerHour: JUDGE_LIMIT_PER_HOUR,
          sttPublicPerHour: STT_PUBLIC_LIMIT_PER_HOUR,
          dictPublicPerHour: DICT_PUBLIC_LIMIT_PER_HOUR
        },
        dictEdgeCache: true
      }, 200, headers);
    }

    if (request.method !== 'POST') {
      return jsonResp({ error: 'Method Not Allowed' }, 405, headers);
    }
    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return jsonResp({ error: 'Origin not allowed' }, 403, headers);
    }

    const bodyRead = await readLimitedBody(request, MAX_BODY_BYTES, MAX_STT_BODY_BYTES);
    if (!bodyRead.ok) {
      return jsonResp({ error: bodyRead.error }, bodyRead.status, headers);
    }

    let payload;
    try {
      payload = JSON.parse(bodyRead.text);
    } catch (_) {
      return jsonResp({ error: 'Invalid JSON payload' }, 400, headers);
    }

    const clientIp = request.headers.get('CF-Connecting-IP') || 'local';
    const passkey = request.headers.get('X-LP-Judge-Passkey') || '';
    const isJudge = isValidJudgePasskey(env, passkey);

    if (payload && payload.action === 'ws_ticket') {
      if (!isJudge) {
        return jsonResp({ error: 'Invalid judge passkey' }, 403, headers);
      }
      const ticketRate = checkRateLimit('ws_ticket:' + clientIp, 60);
      if (!ticketRate.ok) {
        return jsonResp({ error: 'Rate limit exceeded' }, 429, headers);
      }
      const issued = await issueWsTicket(env, clientIp);
      return jsonResp(issued, 200, headers);
    }

    const isStt = payload && payload.action === 'stt';
    if (!isStt && bodyRead.byteLength > MAX_BODY_BYTES) {
      return jsonResp({ error: 'LLM payload exceeds 24 KB safety limit' }, 413, headers);
    }

    if (payload && payload.action === 'dict') {
      const mode = ['word', 'context', 'deep'].includes(payload.mode) ? payload.mode : 'word';
      const term = String(payload.term || '').trim().slice(0, 600);
      if (!term) return jsonResp({ error: 'Missing term' }, 400, headers);
      const contextSentence = String(payload.contextSentence || '').trim().slice(0, 1000);
      const lang = ['zh', 'auto', 'en'].includes(payload.lang) ? payload.lang : 'en';
      const course = String(payload.course || '').trim().slice(0, 24);

      const isCacheable = (mode === 'word' || mode === 'deep') && !contextSentence;
      let cacheReq;
      if (isCacheable && typeof caches !== 'undefined' && caches.default) {
        try {
          cacheReq = new Request(`https://lp-dict-cache.internal/v1/${mode}/${lang}/${encodeURIComponent(term.toLowerCase())}`);
          const cached = await caches.default.match(cacheReq);
          if (cached) {
            const cachedBody = await cached.json();
            return jsonResp({ ...cachedBody, cached: true }, 200, headers);
          }
        } catch (_) {}
      }

      const dictLimit = isJudge ? DICT_JUDGE_LIMIT_PER_HOUR : DICT_PUBLIC_LIMIT_PER_HOUR;
      const rate = checkRateLimit('dict:' + (isJudge ? 'judge:' : 'pub:') + clientIp, dictLimit);
      if (!rate.ok) return jsonResp({ error: 'Rate limit exceeded' }, 429, headers);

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
        });
        if (!out) return jsonResp({ error: 'No AI backend configured on proxy' }, 503, headers);
        const parsedData = extractJsonObjectFromText(out.text);
        if (!parsedData) return jsonResp({ error: 'Invalid dictionary JSON' }, 502, headers);
        const respBody = { ok: true, mode, data: parsedData, cached: false, model: out.model, provider: out.provider, remainingQuota: rate.remaining };
        if (cacheReq) {
          try {
            await caches.default.put(cacheReq, new Response(JSON.stringify(respBody), {
              headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=' + DICT_EDGE_CACHE_TTL_SEC }
            }));
          } catch (_) {}
        }
        return jsonResp(respBody, 200, headers);
      } catch (err) {
        return jsonResp({ error: err?.message || 'Dictionary inference failed' }, 502, headers);
      }
    }

    const limit = isStt
      ? (isJudge ? STT_JUDGE_LIMIT_PER_HOUR : STT_PUBLIC_LIMIT_PER_HOUR)
      : (isJudge ? JUDGE_LIMIT_PER_HOUR : PUBLIC_LIMIT_PER_HOUR);
    const rate = checkRateLimit((isStt ? 'stt:' : 'llm:') + (isJudge ? 'judge:' : 'pub:') + clientIp, limit);
    if (!rate.ok) {
      return jsonResp({ error: 'Rate limit exceeded. Please retry later or use Tier 1 Offline / BYOK.' }, 429, headers);
    }

    if (isStt) {
      try {
        const sttOut = await runWorkersAiStt(env, payload);
        return jsonResp({
          text: sttOut.text,
          model: sttOut.model,
          provider: sttOut.provider,
          judgeMode: isJudge,
          remainingQuota: rate.remaining
        }, 200, headers);
      } catch (sttErr) {
        return jsonResp({ error: sttErr?.message || 'STT inference failed' }, 502, headers);
      }
    }

    try {
      const out = await runLlm(env, payload);
      if (!out) {
        return jsonResp({ error: 'No AI backend configured on proxy' }, 503, headers);
      }

      console.log(JSON.stringify({
        event: 'proxy_ok',
        provider: out.provider,
        model: out.model,
        judgeMode: isJudge,
        remainingQuota: rate.remaining
      }));

      return jsonResp({
        text: out.text,
        model: out.model,
        provider: out.provider,
        judgeMode: isJudge,
        remainingQuota: rate.remaining
      }, 200, headers);
    } catch (err) {
      console.log(JSON.stringify({ event: 'proxy_error', message: err?.message || 'unknown' }));
      return jsonResp({ error: err?.message || 'Proxy inference failed' }, 502, headers);
    }
  }
};
