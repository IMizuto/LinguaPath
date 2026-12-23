import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import worker, { resetState } from '../cloudflare-worker-sync/sync-worker.js';

const require = createRequire(import.meta.url);
const LPSync = require('./lp-sync.js');

function makeMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(String(k), String(v)); },
    removeItem(k) { map.delete(String(k)); },
    clear() { map.clear(); },
    dump() { return Object.fromEntries(map.entries()); }
  };
}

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
                const r = rows.get(args[0]);
                return r ? { ...r } : null;
              }
              if (normalized.startsWith('SELECT vault_id, auth_hash, rev, payload_b64, size_bytes, updated_at FROM vaults WHERE vault_id = ?')) {
                const r = rows.get(args[0]);
                return r ? { ...r } : null;
              }
              if (normalized.startsWith('SELECT vault_id, auth_hash FROM vaults WHERE vault_id = ?')) {
                const r = rows.get(args[0]);
                return r ? { vault_id: r.vault_id, auth_hash: r.auth_hash } : null;
              }
              throw new Error(`Unsupported SQL first: ${normalized}`);
            },
            async run() {
              if (normalized.startsWith('INSERT INTO vaults')) {
                const [vault_id, auth_hash, payload_b64, size_bytes, updated_at, last_access_at] = args;
                if (rows.has(vault_id)) return { meta: { changes: 0 } };
                rows.set(vault_id, { vault_id, auth_hash, rev: 1, payload_b64, size_bytes, updated_at, last_access_at });
                return { meta: { changes: 1 } };
              }
              if (normalized.startsWith('UPDATE vaults SET rev = rev + 1')) {
                const [payload_b64, size_bytes, updated_at, last_access_at, vault_id, auth_hash, expectedRev] = args;
                const row = rows.get(vault_id);
                if (!row || row.auth_hash !== auth_hash || row.rev !== expectedRev) return { meta: { changes: 0 } };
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
              throw new Error(`Unsupported SQL run: ${normalized}`);
            }
          };
        }
      };
    }
  };
}

function makeWorkerFetch(db) {
  const env = {
    REQUIRE_ORIGIN: 'true',
    ALLOW_LOCAL_ORIGINS: 'true',
    RETENTION_DAYS: '180',
    LP_SYNC_DB: db
  };
  return async (url, init = {}) => {
    const headers = new Headers(init.headers || {});
    headers.set('Origin', 'http://127.0.0.1:8899');
    const req = new Request(url, {
      method: init.method || 'GET',
      headers,
      body: init.body
    });
    return worker.fetch(req, env);
  };
}

function makeDeviceAuthBridge(storage) {
  const PROGRESS_KEYS = ['s4_vocab_srs_v1', 's4_grammar_done'];
  const TOMBS_KEY = 'lp_e2ee_sync_tombs_v1';
  let refreshCount = 0;

  return {
    getRefreshCount: () => refreshCount,
    readProgress() {
      const out = {};
      PROGRESS_KEYS.forEach(k => {
        const v = storage.getItem(k);
        if (v !== null) out[k] = v;
      });
      return out;
    },
    writeProgress(map) {
      PROGRESS_KEYS.forEach(k => {
        if (map[k] !== undefined && map[k] !== null) storage.setItem(k, map[k]);
        else storage.removeItem(k);
      });
    },
    getTombstones() {
      try { return JSON.parse(storage.getItem(TOMBS_KEY) || '{}') || {}; } catch { return {}; }
    },
    setTombstones(t) {
      storage.setItem(TOMBS_KEY, JSON.stringify(t || {}));
    },
    mergeTombstones(a = {}, b = {}) {
      const done = Object.assign({}, (a.done || {}), (b.done || {}));
      return { done };
    },
    sameProgress(a, b) {
      const canon = v => Array.isArray(v)
        ? '[' + v.map(canon).join(',') + ']'
        : (v && typeof v === 'object'
          ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}'
          : JSON.stringify(v));
      const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
      return Array.from(keys).every(k => {
        if (a[k] === undefined || b[k] === undefined) return a[k] === b[k];
        try { return canon(JSON.parse(a[k])) === canon(JSON.parse(b[k])); } catch { return a[k] === b[k]; }
      });
    },
    mergeProgress(local, remote, _sync, _rts, lT = {}, rT = {}) {
      const out = {};
      const lSrs = JSON.parse(local.s4_vocab_srs_v1 || '{}');
      const rSrs = JSON.parse(remote.s4_vocab_srs_v1 || '{}');
      const mergedSrs = { ...rSrs, ...lSrs };
      if (Object.keys(mergedSrs).length) out.s4_vocab_srs_v1 = JSON.stringify(mergedSrs);

      const lDone = JSON.parse(local.s4_grammar_done || '{}');
      const rDone = JSON.parse(remote.s4_grammar_done || '{}');
      const delDone = new Set([
        ...Object.keys((lT.done && lT.done.s4_grammar_done) || {}),
        ...Object.keys((rT.done && rT.done.s4_grammar_done) || {})
      ]);
      const mergedDone = {};
      for (const k of new Set([...Object.keys(lDone), ...Object.keys(rDone)])) {
        if (!delDone.has(k) && (lDone[k] || rDone[k])) mergedDone[k] = true;
      }
      if (Object.keys(mergedDone).length || local.s4_grammar_done || remote.s4_grammar_done) {
        out.s4_grammar_done = JSON.stringify(mergedDone);
      }
      return out;
    },
    readSyncPrefs() {
      const prefs = {};
      LPSync.SYNC_PREF_KEYS.forEach(k => {
        const v = storage.getItem(k);
        if (v !== null) prefs[k] = v;
      });
      return prefs;
    },
    writeSyncPrefs(prefs) {
      LPSync.SYNC_PREF_KEYS.forEach(k => {
        if (prefs[k] !== undefined && prefs[k] !== null) storage.setItem(k, String(prefs[k]));
        else storage.removeItem(k);
      });
    },
    refreshAfterDataChange() {
      refreshCount += 1;
    }
  };
}

describe('LPSync E2EE & QR & Engine', () => {
  it('collects and merges custom vocabulary progress without reviving deleted decks or words', () => {
    const source = readFileSync(new URL('../auth.js', import.meta.url), 'utf8');
    function makeDevice(initial) {
      // Give each device its own Storage prototype for the auth.js deletion hooks.
      class Storage {}
      Object.assign(Storage.prototype, makeMemoryStorage(initial));
      const localStorage = new Storage();
      const window = {
        addEventListener() {},
        LPSync: {
          createSyncEngine() {},
          getDefaultEngine: ({ auth }) => ({ auth, schedulePush() {} })
        }
      };
      const document = { readyState: 'loading', addEventListener() {} };
      runInNewContext(source, { window, document, Storage, localStorage }, { filename: 'auth.js' });
      return { storage: localStorage, auth: window.LPAuth.getSyncEngine().auth };
    }

    const decks = 'lp_custom_decks_v1', words = 'lp_custom_vocab_v1';
    const srs = 'lp_custom_vocab_srs_v1', days = 'lp_custom_vocab_days_v1';
    const deckA = { id: 'a' }, deckB = { id: 'b' };
    const renamed = { id: 'shared', name: 'New', updatedAt: 20 };
    const edited = { id: 'shared', word: 'new', updatedAt: 20 };
    const removed = { id: 'removed', updatedAt: 10 };
    const a = makeDevice({
      [decks]: JSON.stringify([removed, deckA, renamed]),
      [words]: JSON.stringify({ removed, a: { id: 'a' }, shared: { id: 'shared', updatedAt: 10 } }),
      [srs]: JSON.stringify({ a: { reps: 1 }, shared: { lastReview: 20 } }),
      [days]: JSON.stringify({ '2026-01-01': ['a', 'shared'] })
    });
    const b = makeDevice({
      [decks]: JSON.stringify({ removed, b: deckB, shared: { id: 'shared', updatedAt: 10 } }),
      [words]: JSON.stringify({ removed, b: { id: 'b' }, shared: edited }),
      [srs]: JSON.stringify({ b: { reps: 2 }, shared: { lastReview: 10 } }),
      [days]: JSON.stringify({ '2026-01-01': ['shared', 'b'] })
    });

    a.storage.setItem(decks, JSON.stringify([deckA, renamed]));
    a.storage.setItem(words, JSON.stringify({ a: { id: 'a' }, shared: { id: 'shared', updatedAt: 10 } }));
    const tombs = a.auth.getTombstones();
    assert.deepEqual(Object.keys(tombs.maps[decks]), ['removed']);
    assert.deepEqual(Object.keys(tombs.maps[words]), ['removed']);

    const merged = a.auth.mergeProgress(a.auth.readProgress(), b.auth.readProgress(), {}, 0, tombs, b.auth.getTombstones());
    assert.deepEqual(JSON.parse(merged[decks]), { a: deckA, b: deckB, shared: renamed });
    assert.deepEqual(JSON.parse(merged[words]), { a: { id: 'a' }, b: { id: 'b' }, shared: edited });
    assert.deepEqual(JSON.parse(merged[srs]), { a: { reps: 1 }, b: { reps: 2 }, shared: { lastReview: 20 } });
    assert.deepEqual(JSON.parse(merged[days]), { '2026-01-01': ['a', 'shared', 'b'] });
  });

  it('generates and normalizes Crockford Base32 sync codes and URL hashes', () => {
    const code = LPSync.generateSyncCode();
    assert.match(code, /^LP-[0-9A-HJKMNP-TV-Z]{4}(-[0-9A-HJKMNP-TV-Z]{4}){5}-[0-9A-HJKMNP-TV-Z]{2}$/);

    const messy = code.toLowerCase().replace(/-/g, ' ').replace(/1/g, 'l').replace(/0/g, 'o');
    assert.equal(LPSync.normalizeSyncCode(messy), code);

    const url = `https://imizuto.github.io/LinguaPath/settings/index.html#sync=${code}`;
    assert.equal(LPSync.normalizeSyncCode(url), code);
    assert.equal(LPSync.parseSyncCodeFromHash(`#sec-data&sync=${code}`), code);
    assert.equal(LPSync.normalizeSyncCode('LP-INVALID'), null);
  });

  it('derives deterministic distinct keys and rejects tampered ciphertext or AAD', async () => {
    const code1 = LPSync.generateSyncCode();
    const code2 = LPSync.generateSyncCode();
    const k1a = await LPSync.deriveKeys(code1);
    const k1b = await LPSync.deriveKeys(code1);
    const k2 = await LPSync.deriveKeys(code2);

    assert.equal(k1a.vaultId, k1b.vaultId);
    assert.equal(k1a.authToken, k1b.authToken);
    assert.notEqual(k1a.vaultId, k1a.authToken);
    assert.notEqual(k1a.vaultId, k2.vaultId);

    const bigText = 'Học tiếng Anh & 汉字 '.repeat(600);
    const snap = {
      v: 1,
      ts: 1730000000000,
      progress: { s4_vocab_srs_v1: JSON.stringify({ w1: { rep: 3 }, note: bigText }) },
      prefs: { s4_theme_mode: 'dark', lp_en_accent: 'en-GB' },
      tombs: {}
    };

    const { payloadB64 } = await LPSync.encryptSnapshot(k1a, snap, 1);
    const restored = await LPSync.decryptSnapshot(k1b, payloadB64, 1);
    assert.deepEqual(restored, snap);

    // Wrong rev (AAD mismatch) must fail
    await assert.rejects(() => LPSync.decryptSnapshot(k1b, payloadB64, 2));

    // Wrong sync code must fail
    await assert.rejects(() => LPSync.decryptSnapshot(k2, payloadB64, 1));

    // Tampered payload byte must fail
    const raw = Buffer.from(payloadB64, 'base64');
    raw[raw.length - 3] ^= 0xff;
    await assert.rejects(() => LPSync.decryptSnapshot(k1b, raw.toString('base64'), 1));
  });

  it('renders valid offline QR SVG matrices across short and long URLs', () => {
    const code = LPSync.generateSyncCode();
    const shortSvg = LPSync.renderQrSvg(code, { size: 160 });
    assert.ok(shortSvg.startsWith('<svg '));
    assert.ok(shortSvg.includes('<path d="'));
    assert.equal(shortSvg.includes('<script'), false);

    const fullUrl = `https://imizuto.github.io/LinguaPath/settings/index.html#sync=${code}`;
    const qr = LPSync.buildQrMatrix(fullUrl);
    assert.ok(qr.version >= 4 && qr.version <= 10);
    assert.equal(qr.size, qr.version * 4 + 17);
    assert.equal(qr.matrix.length, qr.size);
    // Top-left finder pattern 7x7 outer border & center 3x3
    assert.equal(qr.matrix[0][0], 1);
    assert.equal(qr.matrix[1][1], 0);
    assert.equal(qr.matrix[3][3], 1);
    assert.equal(qr.matrix[6][6], 1);
    // Timing pattern alternating on row 6
    assert.equal(qr.matrix[6][8], 1);
    assert.equal(qr.matrix[6][9], 0);
  });

  it('syncs two devices end-to-end including merge, 409 conflict resolution, and cloud delete', async () => {
    resetState();
    const db = createMockD1();
    const fetchFn = makeWorkerFetch(db);

    const storeA = makeMemoryStorage({
      s4_vocab_srs_v1: JSON.stringify({ abandon: { rep: 2 } }),
      s4_grammar_done: JSON.stringify({ g1: true }),
      s4_theme_mode: 'dark',
      lp_en_accent: 'en-GB'
    });
    const storeB = makeMemoryStorage({
      s4_vocab_srs_v1: JSON.stringify({ brilliant: { rep: 4 } }),
      s4_grammar_done: JSON.stringify({ g2: true }),
      s4_theme_mode: 'light'
    });

    const engineA = LPSync.createSyncEngine({
      storage: storeA,
      fetch: fetchFn,
      auth: makeDeviceAuthBridge(storeA)
    });
    const engineB = LPSync.createSyncEngine({
      storage: storeB,
      fetch: fetchFn,
      auth: makeDeviceAuthBridge(storeB)
    });

    // 1. Device A enables sync -> pushes rev 1
    const enRes = await engineA.enableNewVault();
    assert.equal(enRes.ok, true);
    assert.equal(enRes.rev, 1);
    assert.ok(enRes.syncCode);

    // Server stores only encrypted bytes (no plain text words)
    const serverRow = Array.from(db.rows.values())[0];
    assert.equal(serverRow.payload_b64.includes('abandon'), false);

    // 2. Device B links using sync code -> merges both A & B and pushes rev 2
    const linkRes = await engineB.linkWithCode(enRes.syncCode);
    assert.equal(linkRes.ok, true);
    assert.equal(linkRes.rev, 2);

    const bSrs = JSON.parse(storeB.getItem('s4_vocab_srs_v1'));
    assert.ok(bSrs.abandon && bSrs.brilliant);
    assert.deepEqual(JSON.parse(storeB.getItem('s4_grammar_done')), { g1: true, g2: true });

    // 3. Device A pulls rev 2 -> gets brilliant + g2
    const pullA = await engineA.syncNow();
    assert.equal(pullA.ok, true);
    const aSrs = JSON.parse(storeA.getItem('s4_vocab_srs_v1'));
    assert.ok(aSrs.abandon && aSrs.brilliant);
    assert.deepEqual(JSON.parse(storeA.getItem('s4_grammar_done')), { g1: true, g2: true });

    // 4. Simultaneous offline edits on A and B -> A pushes rev 3, B hits 409 and auto-merges to rev 4
    storeA.setItem('s4_vocab_srs_v1', JSON.stringify({ ...aSrs, deviceA_word: { rep: 1 } }));
    engineA.markDirty(Date.now());
    const pushA = await engineA.pushNow();
    assert.equal(pushA.ok, true);
    assert.equal(pushA.rev, 3);

    const bNowSrs = JSON.parse(storeB.getItem('s4_vocab_srs_v1'));
    storeB.setItem('s4_vocab_srs_v1', JSON.stringify({ ...bNowSrs, deviceB_word: { rep: 1 } }));
    engineB.markDirty(Date.now() + 10);
    const pushB = await engineB.pushNow();
    assert.equal(pushB.ok, true);
    assert.equal(pushB.rev, 4);

    const bFinalSrs = JSON.parse(storeB.getItem('s4_vocab_srs_v1'));
    assert.ok(bFinalSrs.deviceA_word && bFinalSrs.deviceB_word);

    // 5. Device A deletes cloud vault -> Device B detects remoteDeleted on next pull
    const delRes = await engineA.deleteCloudVault();
    assert.equal(delRes.ok, true);
    assert.equal(engineA.getStatus().enabled, false);

    const bPullAfterDel = await engineB.syncNow();
    assert.equal(bPullAfterDel.ok, false);
    assert.equal(bPullAfterDel.remoteDeleted, true);
    assert.equal(engineB.getStatus().remoteDeleted, true);
  });

  it('keeps init() idempotent so repeated calls do not recurse or re-emit status', async () => {
    const store = makeMemoryStorage();
    let emitCount = 0;
    const engine = LPSync.createSyncEngine({
      storage: store,
      fetch: async () => new Response('{}', { status: 404 }),
      auth: makeDeviceAuthBridge(store)
    });
    engine.subscribe(() => {
      emitCount += 1;
      engine.init(); // re-entrant init inside status listener must not loop
    });
    engine.init();
    engine.init();
    assert.equal(emitCount, 1);
  });

  it('exposes single-source progress keys, rolls back writeProgress on quota failure, and short-circuits sameProgress', () => {
    const source = readFileSync(new URL('../auth.js', import.meta.url), 'utf8');
    let failOnKey = '';
    const backing = new Map([
      ['lp_custom_decks_v1', JSON.stringify([{ id: 'd1', name: 'My Deck' }])],
      ['lp_custom_vocab_v1', JSON.stringify({ w1: { id: 'w1', word: 'serendipity' } })],
      ['lp_custom_vocab_srs_v1', JSON.stringify({ w1: { reps: 2 } })],
      ['lp_custom_vocab_days_v1', JSON.stringify({ '2026-12-23': ['w1'] })],
      ['s4_grammar_done', JSON.stringify({ g1: true })]
    ]);
    class Storage {
      get length() { return backing.size; }
      key(i) { return Array.from(backing.keys())[i] ?? null; }
      getItem(k) { return backing.has(k) ? backing.get(k) : null; }
      setItem(k, v) {
        if (failOnKey && k === failOnKey) {
          const err = new Error('QuotaExceededError');
          err.name = 'QuotaExceededError';
          throw err;
        }
        backing.set(String(k), String(v));
      }
      removeItem(k) { backing.delete(String(k)); }
    }
    const localStorage = new Storage();
    const window = {
      addEventListener() {},
      LPSync: {
        createSyncEngine() {},
        getDefaultEngine: ({ auth }) => ({ auth, schedulePush() {} })
      }
    };
    const document = { readyState: 'loading', addEventListener() {} };
    runInNewContext(source, { window, document, Storage, localStorage }, { filename: 'auth.js' });

    const api = window.S4Auth;
    for (const k of ['lp_custom_decks_v1', 'lp_custom_vocab_v1', 'lp_custom_vocab_srs_v1', 'lp_custom_vocab_days_v1']) {
      assert.equal(api.isProgressKey(k), true, `expected ${k} to be tracked`);
    }
    assert.equal(api.isProgressKey('lp_e2ee_sync_code_v1'), false);
    const snap = api.readProgress();
    assert.ok(snap.lp_custom_decks_v1 && snap.lp_custom_vocab_v1 && snap.lp_custom_vocab_srs_v1 && snap.lp_custom_vocab_days_v1);

    const adapter = api.getSyncEngine().auth;
    assert.equal(Array.isArray(adapter.syncPrefKeys), true);
    assert.deepEqual(adapter.syncPrefKeys, api.SYNC_PREF_KEYS);
    assert.equal(adapter.sameProgress(snap, { ...snap }), true);
    assert.equal(adapter.sameProgress(snap, { ...snap, s4_grammar_done: '{}' }), false);

    // Simulate QuotaExceededError mid-way through writeProgress -> all previous keys stay intact
    const before = api.readProgress();
    failOnKey = 'lp_custom_vocab_srs_v1';
    assert.throws(() => adapter.writeProgress({
      s4_grammar_done: JSON.stringify({ g1: true, g2: true }),
      lp_custom_decks_v1: JSON.stringify([]),
      lp_custom_vocab_srs_v1: JSON.stringify({ w1: { reps: 99 } })
    }), /QuotaExceededError/);
    failOnKey = '';
    assert.deepEqual(api.readProgress(), before);
  });

  it('keeps meta.rev unchanged when applyMergedSnapshot throws during pullNow()', async () => {
    resetState();
    const db = createMockD1();
    const fetchFn = makeWorkerFetch(db);
    const storeA = makeMemoryStorage({ s4_vocab_srs_v1: JSON.stringify({ alpha: { rep: 1 } }) });
    const engineA = LPSync.createSyncEngine({ storage: storeA, fetch: fetchFn, auth: makeDeviceAuthBridge(storeA) });
    const created = await engineA.enableNewVault();
    assert.equal(created.rev, 1);

    const storeB = makeMemoryStorage({
      [LPSync.SYNC_CODE_KEY]: created.syncCode,
      [LPSync.SYNC_META_KEY]: JSON.stringify({ rev: 0, dirty: false, status: 'idle', deviceId: 'dev-b' })
    });
    const baseAuthB = makeDeviceAuthBridge(storeB);
    baseAuthB.writeProgress = () => {
      throw new Error('QuotaExceededError');
    };
    const engineB = LPSync.createSyncEngine({ storage: storeB, fetch: fetchFn, auth: baseAuthB });
    const res = await engineB.pullNow();
    assert.equal(res.ok, false);
    assert.match(res.error, /QuotaExceededError/);
    assert.equal(engineB.getStatus().rev, 0);
    assert.equal(engineB.getStatus().status, 'error');
  });

  it('skips oversized keepalive JSON payloads without sticking status to syncing', async () => {
    // 65,000 random base62 chars (~5.95 bits/char) gzip to ~48-50 KB (<60 KB binary),
    // yet base64 JSON expands by ~33% to ~65-67 KB (>60 KB keepalive limit).
    let seed = 0x12345678;
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let randomBlob = '';
    for (let i = 0; i < 65000; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      randomBlob += chars[seed % chars.length];
    }
    const code = LPSync.generateSyncCode();
    let fetchCalls = 0;
    const store = makeMemoryStorage({
      [LPSync.SYNC_CODE_KEY]: code,
      [LPSync.SYNC_META_KEY]: JSON.stringify({ rev: 1, dirty: true, status: 'pending', deviceId: 'dev-k' }),
      s4_vocab_srs_v1: JSON.stringify({ big: randomBlob })
    });
    const engine = LPSync.createSyncEngine({
      storage: store,
      fetch: async () => {
        fetchCalls += 1;
        return new Response(JSON.stringify({ ok: true, rev: 2 }), { status: 200 });
      },
      auth: makeDeviceAuthBridge(store)
    });

    const res = await engine.pushNow({ keepalive: true });
    assert.equal(res.ok, false);
    assert.equal(res.skippedKeepalive, true);
    assert.equal(fetchCalls, 0);
    assert.equal(engine.getStatus().status, 'pending');
    assert.equal(engine.getStatus().dirty, true);
  });

  it('coalesces concurrent pushNow() calls into a single PUT request', async () => {
    resetState();
    const db = createMockD1();
    const baseFetch = makeWorkerFetch(db);
    let putCount = 0;
    const store = makeMemoryStorage({
      [LPSync.SYNC_CODE_KEY]: LPSync.generateSyncCode(),
      [LPSync.SYNC_META_KEY]: JSON.stringify({ rev: 0, dirty: true, status: 'pending', deviceId: 'dev-c' }),
      s4_vocab_srs_v1: JSON.stringify({ word: { rep: 2 } })
    });
    const engine = LPSync.createSyncEngine({
      storage: store,
      fetch: async (url, init = {}) => {
        if ((init.method || 'GET') === 'PUT') {
          putCount += 1;
          await new Promise(r => setTimeout(r, 25));
        }
        return baseFetch(url, init);
      },
      auth: makeDeviceAuthBridge(store)
    });

    const [r1, r2] = await Promise.all([engine.pushNow(), engine.pushNow()]);
    assert.equal(r1.ok, true);
    assert.equal(r2.ok, true);
    assert.equal(r1.rev, 1);
    assert.equal(r2.rev, 1);
    assert.equal(putCount, 1);
  });

  it('keeps meta.rev unchanged and avoids writing tombstones when applyMergedSnapshot throws during pushNow() 409 conflict', async () => {
    resetState();
    const db = createMockD1();
    const fetchFn = makeWorkerFetch(db);
    const storeA = makeMemoryStorage({
      s4_vocab_srs_v1: JSON.stringify({ alpha: { rep: 2 } })
    });
    const authA = makeDeviceAuthBridge(storeA);
    authA.getTombstones = () => ({ done: { g1: 1700000000000 }, maps: {}, subs: {}, drafts: {} });
    const engineA = LPSync.createSyncEngine({ storage: storeA, fetch: fetchFn, auth: authA });
    const created = await engineA.enableNewVault();
    assert.equal(created.rev, 1);

    const storeB = makeMemoryStorage({
      [LPSync.SYNC_CODE_KEY]: created.syncCode,
      [LPSync.SYNC_META_KEY]: JSON.stringify({ rev: 0, dirty: true, status: 'pending', deviceId: 'dev-b' }),
      s4_vocab_srs_v1: JSON.stringify({ beta: { rep: 1 } })
    });
    const authB = makeDeviceAuthBridge(storeB);
    let tombstonesWritten = false;
    authB.setTombstones = () => { tombstonesWritten = true; };
    authB.writeProgress = () => {
      throw new Error('QuotaExceededError');
    };
    const engineB = LPSync.createSyncEngine({ storage: storeB, fetch: fetchFn, auth: authB });

    const res = await engineB.pushNow();
    assert.equal(res.ok, false);
    assert.match(res.error, /QuotaExceededError/);
    assert.equal(engineB.getStatus().rev, 0);
    assert.equal(tombstonesWritten, false);
  });
});
