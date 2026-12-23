import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import worker, { resetState, runScheduledCleanup } from './sync-worker.js';

const PROD_ORIGIN = 'https://imizuto.github.io';
const VAULT_A = 'a'.repeat(64);
const AUTH_A = '1'.repeat(64);
const AUTH_WRONG = '2'.repeat(64);

function createMockD1() {
  const rows = new Map();
  return {
    rows,
    prepare(sql) {
      const normalized = sql.replace(/\s+/g, ' ').trim();
      return {
        bind(...args) {
          return {
            async first() {
              if (normalized.startsWith('SELECT vault_id, auth_hash, rev, payload_b64, size_bytes, updated_at, last_access_at FROM vaults WHERE vault_id = ?')) {
                const row = rows.get(args[0]);
                return row ? { ...row } : null;
              }
              if (normalized.startsWith('SELECT vault_id, auth_hash, rev, payload_b64, size_bytes, updated_at FROM vaults WHERE vault_id = ?')) {
                const row = rows.get(args[0]);
                return row ? { ...row } : null;
              }
              if (normalized.startsWith('SELECT vault_id, auth_hash FROM vaults WHERE vault_id = ?')) {
                const row = rows.get(args[0]);
                return row ? { vault_id: row.vault_id, auth_hash: row.auth_hash } : null;
              }
              throw new Error(`Unsupported SQL first(): ${normalized}`);
            },
            async run() {
              if (normalized.startsWith('INSERT INTO vaults')) {
                const [vault_id, auth_hash, payload_b64, size_bytes, updated_at, last_access_at] = args;
                if (rows.has(vault_id)) return { meta: { changes: 0 } };
                rows.set(vault_id, {
                  vault_id,
                  auth_hash,
                  rev: 1,
                  payload_b64,
                  size_bytes,
                  updated_at,
                  last_access_at
                });
                return { meta: { changes: 1 } };
              }
              if (normalized.startsWith('UPDATE vaults SET rev = rev + 1')) {
                const [payload_b64, size_bytes, updated_at, last_access_at, vault_id, auth_hash, expectedRev] = args;
                const row = rows.get(vault_id);
                if (!row || row.auth_hash !== auth_hash || row.rev !== expectedRev) {
                  return { meta: { changes: 0 } };
                }
                row.rev += 1;
                row.payload_b64 = payload_b64;
                row.size_bytes = size_bytes;
                row.updated_at = updated_at;
                row.last_access_at = last_access_at;
                return { meta: { changes: 1 } };
              }
              if (normalized.startsWith('UPDATE vaults SET last_access_at = ? WHERE vault_id = ?')) {
                const [last_access_at, vault_id] = args;
                const row = rows.get(vault_id);
                if (!row) return { meta: { changes: 0 } };
                row.last_access_at = last_access_at;
                return { meta: { changes: 1 } };
              }
              if (normalized.startsWith('DELETE FROM vaults WHERE vault_id = ? AND auth_hash = ?')) {
                const [vault_id, auth_hash] = args;
                const row = rows.get(vault_id);
                if (!row || row.auth_hash !== auth_hash) return { meta: { changes: 0 } };
                rows.delete(vault_id);
                return { meta: { changes: 1 } };
              }
              if (normalized.startsWith('DELETE FROM vaults WHERE last_access_at < ?')) {
                const [cutoff] = args;
                let changes = 0;
                for (const [k, row] of rows.entries()) {
                  if (row.last_access_at < cutoff) {
                    rows.delete(k);
                    changes += 1;
                  }
                }
                return { meta: { changes } };
              }
              throw new Error(`Unsupported SQL run(): ${normalized}`);
            }
          };
        }
      };
    }
  };
}

function makeEnv(db, overrides = {}) {
  return {
    REQUIRE_ORIGIN: 'true',
    ALLOW_LOCAL_ORIGINS: 'false',
    RETENTION_DAYS: '180',
    LP_SYNC_DB: db,
    ...overrides
  };
}

function makeReq(path, { method = 'GET', origin = PROD_ORIGIN, auth = AUTH_A, body, headers = {} } = {}) {
  const h = new Headers(headers);
  if (origin !== null) h.set('Origin', origin);
  if (auth !== null) h.set('X-LP-Sync-Auth', auth);
  if (body !== undefined && !h.has('Content-Type')) h.set('Content-Type', 'application/json');
  return new Request(`https://linguapath-sync.test${path}`, {
    method,
    headers: h,
    body: body !== undefined ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined
  });
}

describe('linguapath-sync worker', () => {
  let db;
  let env;

  beforeEach(() => {
    resetState();
    db = createMockD1();
    env = makeEnv(db);
  });

  it('serves healthcheck without auth', async () => {
    const res = await worker.fetch(makeReq('/health', { origin: null, auth: null }), env);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.ok, true);
    assert.equal(json.service, 'linguapath-sync');
    assert.equal(json.maxVaultBytes, 512 * 1024);
    assert.equal(json.retentionDays, 180);
  });

  it('blocks disallowed origins and allows localhost only when ALLOW_LOCAL_ORIGINS=true', async () => {
    const badRes = await worker.fetch(makeReq(`/v1/vault/${VAULT_A}`, { origin: 'https://evil.example.com' }), env);
    assert.equal(badRes.status, 403);

    const localBlocked = await worker.fetch(makeReq(`/v1/vault/${VAULT_A}`, { origin: 'http://127.0.0.1:8899' }), env);
    assert.equal(localBlocked.status, 403);

    const devEnv = makeEnv(db, { ALLOW_LOCAL_ORIGINS: 'true' });
    const localAllowed = await worker.fetch(makeReq(`/v1/vault/${VAULT_A}`, { origin: 'http://127.0.0.1:8899' }), devEnv);
    assert.equal(localAllowed.status, 404);
  });

  it('creates vault on expectedRev=0, supports GET, 304 ETag, and rev updates', async () => {
    const payload1 = Buffer.from('encrypted-v1').toString('base64');
    const put1 = await worker.fetch(makeReq(`/v1/vault/${VAULT_A}`, {
      method: 'PUT',
      body: { expectedRev: 0, payloadB64: payload1 }
    }), env);
    assert.equal(put1.status, 200);
    assert.equal(put1.headers.get('ETag'), '"1"');
    const p1Json = await put1.json();
    assert.equal(p1Json.rev, 1);

    const stored = db.rows.get(VAULT_A);
    assert.ok(stored);
    assert.notEqual(stored.auth_hash, AUTH_A);

    const get1 = await worker.fetch(makeReq(`/v1/vault/${VAULT_A}`), env);
    assert.equal(get1.status, 200);
    assert.equal(get1.headers.get('ETag'), '"1"');
    const g1Json = await get1.json();
    assert.equal(g1Json.payloadB64, payload1);

    const get304 = await worker.fetch(makeReq(`/v1/vault/${VAULT_A}`, {
      headers: { 'If-None-Match': '"1"' }
    }), env);
    assert.equal(get304.status, 304);
    assert.equal(get304.headers.get('ETag'), '"1"');

    const payload2 = Buffer.from('encrypted-v2').toString('base64');
    const put2 = await worker.fetch(makeReq(`/v1/vault/${VAULT_A}`, {
      method: 'PUT',
      body: { expectedRev: 1, payloadB64: payload2 }
    }), env);
    assert.equal(put2.status, 200);
    const p2Json = await put2.json();
    assert.equal(p2Json.rev, 2);
  });

  it('returns 409 Conflict with latest remote payload on stale expectedRev', async () => {
    const payload1 = Buffer.from('device-a-v1').toString('base64');
    const payload2 = Buffer.from('device-b-stale').toString('base64');
    await worker.fetch(makeReq(`/v1/vault/${VAULT_A}`, {
      method: 'PUT',
      body: { expectedRev: 0, payloadB64: payload1 }
    }), env);

    const conflictRes = await worker.fetch(makeReq(`/v1/vault/${VAULT_A}`, {
      method: 'PUT',
      body: { expectedRev: 0, payloadB64: payload2 }
    }), env);
    assert.equal(conflictRes.status, 409);
    const cJson = await conflictRes.json();
    assert.equal(cJson.code, 'CONFLICT');
    assert.equal(cJson.rev, 1);
    assert.equal(cJson.payloadB64, payload1);
  });

  it('rejects wrong X-LP-Sync-Auth on GET, PUT, and DELETE', async () => {
    const payload1 = Buffer.from('secret').toString('base64');
    await worker.fetch(makeReq(`/v1/vault/${VAULT_A}`, {
      method: 'PUT',
      body: { expectedRev: 0, payloadB64: payload1 }
    }), env);

    const badGet = await worker.fetch(makeReq(`/v1/vault/${VAULT_A}`, { auth: AUTH_WRONG }), env);
    assert.equal(badGet.status, 403);

    const badPut = await worker.fetch(makeReq(`/v1/vault/${VAULT_A}`, {
      method: 'PUT',
      auth: AUTH_WRONG,
      body: { expectedRev: 1, payloadB64: payload1 }
    }), env);
    assert.equal(badPut.status, 403);

    const badDel = await worker.fetch(makeReq(`/v1/vault/${VAULT_A}`, {
      method: 'DELETE',
      auth: AUTH_WRONG
    }), env);
    assert.equal(badDel.status, 403);
  });

  it('enforces 512 KB payload cap', async () => {
    const oversized = Buffer.alloc(512 * 1024 + 10, 65).toString('base64');
    const res = await worker.fetch(makeReq(`/v1/vault/${VAULT_A}`, {
      method: 'PUT',
      body: { expectedRev: 0, payloadB64: oversized }
    }), env);
    assert.equal(res.status, 413);
  });

  it('deletes vault permanently and subsequent GET returns 404', async () => {
    const payload1 = Buffer.from('to-delete').toString('base64');
    await worker.fetch(makeReq(`/v1/vault/${VAULT_A}`, {
      method: 'PUT',
      body: { expectedRev: 0, payloadB64: payload1 }
    }), env);

    const delRes = await worker.fetch(makeReq(`/v1/vault/${VAULT_A}`, { method: 'DELETE' }), env);
    assert.equal(delRes.status, 200);
    const dJson = await delRes.json();
    assert.equal(dJson.deleted, true);

    const afterGet = await worker.fetch(makeReq(`/v1/vault/${VAULT_A}`), env);
    assert.equal(afterGet.status, 404);
  });

  it('rate-limits excessive write bursts', async () => {
    const payload = Buffer.from('burst').toString('base64');
    const createRes = await worker.fetch(makeReq(`/v1/vault/${VAULT_A}`, {
      method: 'PUT',
      body: { expectedRev: 0, payloadB64: payload }
    }), env);
    assert.equal(createRes.status, 200);

    let limited = false;
    for (let i = 1; i <= 35; i++) {
      const r = await worker.fetch(makeReq(`/v1/vault/${VAULT_A}`, {
        method: 'PUT',
        body: { expectedRev: i, payloadB64: payload }
      }), env);
      if (r.status === 429) {
        limited = true;
        break;
      }
    }
    assert.equal(limited, true);
  });

  it('cleans up stale vaults older than 180 days in scheduled cleanup', async () => {
    const now = 1_800_000_000_000;
    const oldTs = now - 181 * 86_400_000;
    const freshTs = now - 10 * 86_400_000;
    db.rows.set('b'.repeat(64), {
      vault_id: 'b'.repeat(64),
      auth_hash: 'h',
      rev: 1,
      payload_b64: 'QQ==',
      size_bytes: 1,
      updated_at: oldTs,
      last_access_at: oldTs
    });
    db.rows.set('c'.repeat(64), {
      vault_id: 'c'.repeat(64),
      auth_hash: 'h',
      rev: 1,
      payload_b64: 'QQ==',
      size_bytes: 1,
      updated_at: freshTs,
      last_access_at: freshTs
    });

    const res = await runScheduledCleanup(env, now);
    assert.equal(res.deleted, 1);
    assert.equal(db.rows.has('b'.repeat(64)), false);
    assert.equal(db.rows.has('c'.repeat(64)), true);
  });

  it('enforces optional RATE_LIMITER binding and fails open on limiter errors', async () => {
    const blockedEnv = makeEnv(db, {
      RATE_LIMITER: { limit: async () => ({ success: false }) }
    });
    const blockedRes = await worker.fetch(makeReq(`/v1/vault/${VAULT_A}`), blockedEnv);
    assert.equal(blockedRes.status, 429);
    const blockedBody = await blockedRes.json();
    assert.equal(blockedBody.code, 'RATE_LIMITED');

    const brokenEnv = makeEnv(db, {
      RATE_LIMITER: { limit: async () => { throw new Error('limiter down'); } }
    });
    const okRes = await worker.fetch(makeReq(`/v1/vault/${VAULT_A}`), brokenEnv);
    assert.equal(okRes.status, 404);
  });
});
