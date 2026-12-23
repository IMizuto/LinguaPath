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

const MAX_VAULT_BYTES = 512 * 1024;
const MAX_RAW_BODY_BYTES = 768 * 1024;
const DEFAULT_RETENTION_DAYS = 180;
const ACCESS_TOUCH_INTERVAL_MS = 24 * 60 * 60 * 1000;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const READ_LIMIT_PER_WINDOW = 120;
const WRITE_LIMIT_PER_WINDOW = 30;
const AUTH_FAIL_LIMIT_PER_WINDOW = 15;
const IP_PRE_LIMIT_PER_WINDOW = 600;
const MAX_MAP_ENTRIES = 2000;

const HEX64_RE = /^[a-f0-9]{64}$/i;
const BASE64_RE = /^[A-Za-z0-9+/]+={0,2}$/;

const textEncoder = new TextEncoder();
let isolateSalt = null;
const rateBuckets = new Map();

function getIsolateSalt() {
  if (!isolateSalt) {
    isolateSalt = crypto.getRandomValues(new Uint8Array(16));
  }
  return isolateSalt;
}

function isTruthyEnv(value) {
  return /^(true|1|yes|on)$/i.test(String(value ?? '').trim());
}

function isOriginAllowed(origin, env) {
  return PROD_ORIGINS.has(origin) || (isTruthyEnv(env?.ALLOW_LOCAL_ORIGINS) && DEV_ORIGINS.has(origin));
}

function isOriginRequired(env) {
  return String(env?.REQUIRE_ORIGIN ?? 'true').toLowerCase() !== 'false';
}

function clampInt(value, min, max, fallback) {
  const n = Number.parseInt(String(value ?? ''), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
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
    'Access-Control-Allow-Methods': 'GET, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-LP-Sync-Auth, If-None-Match',
    'Access-Control-Expose-Headers': 'ETag',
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

function errorResponse(error, code, status, headers) {
  return jsonResp({ error, code }, status, headers);
}

function toHex(buf) {
  const bytes = new Uint8Array(buf);
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

async function sha256Hex(str) {
  const digest = await crypto.subtle.digest('SHA-256', textEncoder.encode(String(str)));
  return toHex(digest);
}

async function hashClientIp(request) {
  const rawIp = String(request.headers.get('CF-Connecting-IP') || 'unknown').trim() || 'unknown';
  const ipBytes = textEncoder.encode(rawIp);
  const salt = getIsolateSalt();
  const combined = new Uint8Array(salt.length + ipBytes.length);
  combined.set(salt, 0);
  combined.set(ipBytes, salt.length);
  const digest = await crypto.subtle.digest('SHA-256', combined);
  return toHex(digest).slice(0, 24);
}

function timingSafeEqualStr(a, b) {
  const sa = String(a ?? '');
  const sb = String(b ?? '');
  const len = Math.max(sa.length, sb.length);
  let diff = sa.length ^ sb.length;
  for (let i = 0; i < len; i++) {
    diff |= (sa.charCodeAt(i) || 0) ^ (sb.charCodeAt(i) || 0);
  }
  return diff === 0;
}

function trimMapCapacity() {
  while (rateBuckets.size >= MAX_MAP_ENTRIES) {
    const firstKey = rateBuckets.keys().next().value;
    if (firstKey === undefined) break;
    rateBuckets.delete(firstKey);
  }
}

function checkBucket(key, limit, windowMs, now, consume = true) {
  const cutoff = now - windowMs;
  const existing = rateBuckets.get(key) || [];
  const fresh = existing.filter(ts => ts > cutoff);
  if (fresh.length >= limit) {
    rateBuckets.set(key, fresh);
    const oldest = fresh[0] || now;
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)) };
  }
  if (consume) {
    if (!rateBuckets.has(key)) trimMapCapacity();
    fresh.push(now);
    rateBuckets.set(key, fresh);
  } else if (fresh.length) {
    rateBuckets.set(key, fresh);
  } else {
    rateBuckets.delete(key);
  }
  return { allowed: true, retryAfterSec: 0 };
}

function recordBucketHit(key, windowMs, now) {
  const cutoff = now - windowMs;
  const fresh = (rateBuckets.get(key) || []).filter(ts => ts > cutoff);
  if (!rateBuckets.has(key)) trimMapCapacity();
  fresh.push(now);
  rateBuckets.set(key, fresh);
}

async function checkEdgeRateLimit(env, key) {
  if (typeof env?.RATE_LIMITER?.limit === 'function') {
    try {
      const { success } = await env.RATE_LIMITER.limit({ key });
      if (!success) return { allowed: false, retryAfterSec: 60 };
    } catch {}
  }
  return { allowed: true, retryAfterSec: 0 };
}

function rateLimitedResp(retryAfterSec, headers) {
  return jsonResp(
    { error: 'Too many sync requests. Please retry later.', code: 'RATE_LIMITED', retryAfterSec },
    429,
    { ...headers, 'Retry-After': String(retryAfterSec) }
  );
}

function decodeBase64ByteLength(b64) {
  if (typeof b64 !== 'string' || b64.length === 0 || b64.length % 4 !== 0 || !BASE64_RE.test(b64)) {
    return -1;
  }
  let padding = 0;
  if (b64.endsWith('==')) padding = 2;
  else if (b64.endsWith('=')) padding = 1;
  return (b64.length * 3) / 4 - padding;
}

function parseIfNoneMatch(headerVal) {
  if (!headerVal) return null;
  const trimmed = String(headerVal).trim();
  const stripped = trimmed.replace(/^W\//i, '').replace(/^"(.*)"$/, '$1').trim();
  if (!/^\d+$/.test(stripped)) return null;
  return Number.parseInt(stripped, 10);
}

async function readJsonBody(request, maxBytes) {
  const contentLength = Number.parseInt(request.headers.get('Content-Length') || '', 10);
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    return { error: 'Payload too large', code: 'PAYLOAD_TOO_LARGE', status: 413 };
  }
  const reader = request.body?.getReader?.();
  if (!reader) {
    const text = await request.text();
    const byteLen = textEncoder.encode(text).byteLength;
    if (byteLen > maxBytes) return { error: 'Payload too large', code: 'PAYLOAD_TOO_LARGE', status: 413 };
    try {
      return { data: JSON.parse(text) };
    } catch {
      return { error: 'Invalid JSON body', code: 'INVALID_JSON', status: 400 };
    }
  }
  const chunks = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      try { await reader.cancel(); } catch {}
      return { error: 'Payload too large', code: 'PAYLOAD_TOO_LARGE', status: 413 };
    }
    chunks.push(value);
  }
  const joined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    joined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(joined);
    return { data: JSON.parse(text) };
  } catch {
    return { error: 'Invalid JSON body', code: 'INVALID_JSON', status: 400 };
  }
}

async function handleGetVault(request, env, db, vaultId, authHash, headers, now) {
  const rl = checkBucket(`read:${vaultId}`, READ_LIMIT_PER_WINDOW, RATE_WINDOW_MS, now, true);
  if (!rl.allowed) return rateLimitedResp(rl.retryAfterSec, headers);

  const row = await db.prepare(
    'SELECT vault_id, auth_hash, rev, payload_b64, size_bytes, updated_at, last_access_at FROM vaults WHERE vault_id = ?'
  ).bind(vaultId).first();

  if (!row) {
    return errorResponse('Vault not found', 'NOT_FOUND', 404, headers);
  }
  if (!timingSafeEqualStr(row.auth_hash, authHash)) {
    recordBucketHit(`authfail:${vaultId}`, RATE_WINDOW_MS, now);
    return errorResponse('Invalid sync credentials', 'INVALID_AUTH', 403, headers);
  }

  if (now - Number(row.last_access_at || 0) >= ACCESS_TOUCH_INTERVAL_MS) {
    await db.prepare('UPDATE vaults SET last_access_at = ? WHERE vault_id = ?').bind(now, vaultId).run();
  }

  const etag = `"${row.rev}"`;
  const ifNoneMatch = parseIfNoneMatch(request.headers.get('If-None-Match'));
  if (ifNoneMatch !== null && ifNoneMatch === Number(row.rev)) {
    return new Response(null, {
      status: 304,
      headers: { ...headers, 'ETag': etag }
    });
  }

  return jsonResp({
    ok: true,
    vaultId,
    rev: Number(row.rev),
    updatedAt: Number(row.updated_at),
    payloadB64: row.payload_b64,
    sizeBytes: Number(row.size_bytes)
  }, 200, { ...headers, 'ETag': etag });
}

async function handlePutVault(request, db, vaultId, authHash, headers, now) {
  const rl = checkBucket(`write:${vaultId}`, WRITE_LIMIT_PER_WINDOW, RATE_WINDOW_MS, now, true);
  if (!rl.allowed) return rateLimitedResp(rl.retryAfterSec, headers);

  const contentType = String(request.headers.get('Content-Type') || '').toLowerCase();
  if (!contentType.startsWith('application/json')) {
    return errorResponse('Content-Type must be application/json', 'INVALID_CONTENT_TYPE', 415, headers);
  }

  const parsed = await readJsonBody(request, MAX_RAW_BODY_BYTES);
  if (parsed.error) {
    return errorResponse(parsed.error, parsed.code, parsed.status, headers);
  }
  const body = parsed.data;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return errorResponse('Body must be a JSON object', 'INVALID_BODY', 400, headers);
  }

  const expectedRev = body.expectedRev;
  const payloadB64 = body.payloadB64;
  if (!Number.isInteger(expectedRev) || expectedRev < 0) {
    return errorResponse('expectedRev must be a non-negative integer', 'INVALID_REV', 400, headers);
  }
  const sizeBytes = decodeBase64ByteLength(payloadB64);
  if (sizeBytes <= 0) {
    return errorResponse('payloadB64 must be a non-empty valid base64 string', 'INVALID_PAYLOAD', 400, headers);
  }
  if (sizeBytes > MAX_VAULT_BYTES) {
    return errorResponse(`Vault payload exceeds ${MAX_VAULT_BYTES} bytes limit`, 'VAULT_TOO_LARGE', 413, headers);
  }

  if (expectedRev === 0) {
    const insertRes = await db.prepare(
      'INSERT INTO vaults (vault_id, auth_hash, rev, payload_b64, size_bytes, updated_at, last_access_at) VALUES (?, ?, 1, ?, ?, ?, ?) ON CONFLICT(vault_id) DO NOTHING'
    ).bind(vaultId, authHash, payloadB64, sizeBytes, now, now).run();

    if ((insertRes?.meta?.changes || 0) === 1) {
      return jsonResp({
        ok: true,
        vaultId,
        rev: 1,
        updatedAt: now,
        sizeBytes
      }, 200, { ...headers, 'ETag': '"1"' });
    }

    const existing = await db.prepare(
      'SELECT vault_id, auth_hash, rev, payload_b64, size_bytes, updated_at FROM vaults WHERE vault_id = ?'
    ).bind(vaultId).first();
    if (!existing) {
      return errorResponse('Vault write failed, please retry', 'WRITE_RETRY', 503, headers);
    }
    if (!timingSafeEqualStr(existing.auth_hash, authHash)) {
      recordBucketHit(`authfail:${vaultId}`, RATE_WINDOW_MS, now);
      return errorResponse('Invalid sync credentials', 'INVALID_AUTH', 403, headers);
    }
    return jsonResp({
      error: 'Revision conflict',
      code: 'CONFLICT',
      rev: Number(existing.rev),
      updatedAt: Number(existing.updated_at),
      payloadB64: existing.payload_b64,
      sizeBytes: Number(existing.size_bytes)
    }, 409, { ...headers, 'ETag': `"${existing.rev}"` });
  }

  const updateRes = await db.prepare(
    'UPDATE vaults SET rev = rev + 1, payload_b64 = ?, size_bytes = ?, updated_at = ?, last_access_at = ? WHERE vault_id = ? AND auth_hash = ? AND rev = ?'
  ).bind(payloadB64, sizeBytes, now, now, vaultId, authHash, expectedRev).run();

  if ((updateRes?.meta?.changes || 0) === 1) {
    const nextRev = expectedRev + 1;
    return jsonResp({
      ok: true,
      vaultId,
      rev: nextRev,
      updatedAt: now,
      sizeBytes
    }, 200, { ...headers, 'ETag': `"${nextRev}"` });
  }

  const existing = await db.prepare(
    'SELECT vault_id, auth_hash, rev, payload_b64, size_bytes, updated_at FROM vaults WHERE vault_id = ?'
  ).bind(vaultId).first();
  if (!existing) {
    return errorResponse('Vault not found', 'NOT_FOUND', 404, headers);
  }
  if (!timingSafeEqualStr(existing.auth_hash, authHash)) {
    recordBucketHit(`authfail:${vaultId}`, RATE_WINDOW_MS, now);
    return errorResponse('Invalid sync credentials', 'INVALID_AUTH', 403, headers);
  }
  return jsonResp({
    error: 'Revision conflict',
    code: 'CONFLICT',
    rev: Number(existing.rev),
    updatedAt: Number(existing.updated_at),
    payloadB64: existing.payload_b64,
    sizeBytes: Number(existing.size_bytes)
  }, 409, { ...headers, 'ETag': `"${existing.rev}"` });
}

async function handleDeleteVault(db, vaultId, authHash, headers, now) {
  const rl = checkBucket(`write:${vaultId}`, WRITE_LIMIT_PER_WINDOW, RATE_WINDOW_MS, now, true);
  if (!rl.allowed) return rateLimitedResp(rl.retryAfterSec, headers);

  const existing = await db.prepare(
    'SELECT vault_id, auth_hash FROM vaults WHERE vault_id = ?'
  ).bind(vaultId).first();
  if (!existing) {
    return errorResponse('Vault not found', 'NOT_FOUND', 404, headers);
  }
  if (!timingSafeEqualStr(existing.auth_hash, authHash)) {
    recordBucketHit(`authfail:${vaultId}`, RATE_WINDOW_MS, now);
    return errorResponse('Invalid sync credentials', 'INVALID_AUTH', 403, headers);
  }

  await db.prepare('DELETE FROM vaults WHERE vault_id = ? AND auth_hash = ?').bind(vaultId, authHash).run();
  return jsonResp({ ok: true, deleted: true, vaultId }, 200, headers);
}

export async function runScheduledCleanup(env, now = Date.now()) {
  const db = env?.LP_SYNC_DB;
  if (!db) return { deleted: 0, skipped: true };
  const retentionDays = clampInt(env?.RETENTION_DAYS, 30, 3650, DEFAULT_RETENTION_DAYS);
  const cutoff = now - retentionDays * 24 * 60 * 60 * 1000;
  const res = await db.prepare('DELETE FROM vaults WHERE last_access_at < ?').bind(cutoff).run();
  return { deleted: Number(res?.meta?.changes || 0), cutoff, retentionDays };
}

export function resetState() {
  rateBuckets.clear();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const headers = corsHeaders(origin, env);
    const method = request.method.toUpperCase();

    if (method === 'OPTIONS') {
      if (origin && !isOriginAllowed(origin, env)) {
        return errorResponse('Origin not allowed', 'ORIGIN_FORBIDDEN', 403, headers);
      }
      return new Response(null, { status: 204, headers });
    }

    if (method === 'GET' && (url.pathname === '/' || url.pathname === '/health')) {
      const retentionDays = clampInt(env?.RETENTION_DAYS, 30, 3650, DEFAULT_RETENTION_DAYS);
      return jsonResp({
        ok: true,
        service: 'linguapath-sync',
        status: 'healthy',
        maxVaultBytes: MAX_VAULT_BYTES,
        retentionDays,
        d1Ready: Boolean(env?.LP_SYNC_DB)
      }, 200, headers);
    }

    if (origin) {
      if (!isOriginAllowed(origin, env)) {
        return errorResponse('Origin not allowed', 'ORIGIN_FORBIDDEN', 403, headers);
      }
    } else if (isOriginRequired(env)) {
      return errorResponse('Origin header required', 'ORIGIN_REQUIRED', 403, headers);
    }

    const match = url.pathname.match(/^\/v1\/vault\/([a-f0-9]{64})$/i);
    if (!match) {
      return errorResponse('Route not found', 'ROUTE_NOT_FOUND', 404, headers);
    }
    const vaultId = match[1].toLowerCase();

    const db = env?.LP_SYNC_DB;
    if (!db) {
      return errorResponse('Sync database binding not configured', 'DB_NOT_CONFIGURED', 503, headers);
    }

    const now = Date.now();
    const ipHash = await hashClientIp(request);
    const ipGate = checkBucket(`ip:${ipHash}`, IP_PRE_LIMIT_PER_WINDOW, RATE_WINDOW_MS, now, true);
    if (!ipGate.allowed) return rateLimitedResp(ipGate.retryAfterSec, headers);
    const edgeGate = await checkEdgeRateLimit(env, `sync:${ipHash}`);
    if (!edgeGate.allowed) return rateLimitedResp(edgeGate.retryAfterSec, headers);

    const authFailGate = checkBucket(`authfail:${vaultId}`, AUTH_FAIL_LIMIT_PER_WINDOW, RATE_WINDOW_MS, now, false);
    if (!authFailGate.allowed) return rateLimitedResp(authFailGate.retryAfterSec, headers);

    const rawAuth = String(request.headers.get('X-LP-Sync-Auth') || '').trim();
    if (!HEX64_RE.test(rawAuth)) {
      recordBucketHit(`authfail:${vaultId}`, RATE_WINDOW_MS, now);
      return errorResponse('Missing or malformed X-LP-Sync-Auth', 'INVALID_AUTH_HEADER', 401, headers);
    }
    const authHash = await sha256Hex(rawAuth.toLowerCase());

    try {
      if (method === 'GET') {
        return await handleGetVault(request, env, db, vaultId, authHash, headers, now);
      }
      if (method === 'PUT') {
        return await handlePutVault(request, db, vaultId, authHash, headers, now);
      }
      if (method === 'DELETE') {
        return await handleDeleteVault(db, vaultId, authHash, headers, now);
      }
      return errorResponse('Method not allowed', 'METHOD_NOT_ALLOWED', 405, headers);
    } catch (err) {
      return errorResponse('Internal sync error', 'INTERNAL_ERROR', 500, headers);
    }
  },

  async scheduled(event, env, ctx) {
    const task = runScheduledCleanup(env, event?.scheduledTime || Date.now());
    if (ctx && typeof ctx.waitUntil === 'function') {
      ctx.waitUntil(task);
    } else {
      await task;
    }
  }
};
