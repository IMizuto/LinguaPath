const CACHE_PREFIX = "lp-free-";
const CACHE_NAME = "lp-free-shell-v221";
const OFFLINE_CACHE = "lp-free-offline-v1";
const WHISPER_CACHE = "lp-free-whisper-v1";
const AUDIO_MANIFEST_PATH = "./assets/packs/vocab-audio-manifest.json";
const STATIC_AUDIO_EXT_RE = /\.(mp3|m4a|aac|wav|ogg)$/i;
const ALLOWED_JSDELIVR_PINYIN_PREFIX = "/gh/davinfifield/mp3-chinese-pinyin-sound/mp3/";
const OWNED_LEGACY_CACHES = new Set([]);
const SHARED_LEGACY_SHELLS = new Set(["linguapath-cache-v167"]);
const SHARED_LEGACY_OFFLINE = "linguapath-offline-packs-v1";
const SHARED_LEGACY_WHISPER = new Set(["lp-whisper-runtime-v1", "transformers-cache"]);
const MAX_RUNTIME_ENTRIES = 100;
const MAX_RUNTIME_BYTES = 25 * 1024 * 1024;
const MAX_SINGLE_ASSET_BYTES = 2.8 * 1024 * 1024;
const MAX_PENDING_RUNTIME_WRITES = 6;
const OFFLINE_TTL_MS = 24 * 60 * 60 * 1000;
const INSTALL_BATCH_SIZE = 6;
const SKIP_RUNTIME_URL_RE = /\.(mp4|webm|pdf|gif)$|\/(?:reading_u_2|listening_practice_zone|reading_synonyms|vocab_expanded_gloss|s4-dict-local-index)\.js$/i;
const CORE_ASSETS = [
  "./index.html",
  "./ielts/index.html",
  "./manifest.json",
  "./icon-192.png",
  "./assets/s4-ui.css",
  "./assets/lp-mobile-layout.css",
  "./assets/s4-ui.js",
  "./auth.js",
  "./assets/lp-sync.js",
  "./assets/ghibli/ghibli-theme.css",
  "./assets/ghibli/ghibli-theme.js",
  "./assets/ghibli/ghibli_bg.jpg",
  "./assets/ghibli/ghibli_study_banner.jpg",
  "./assets/s4-word-dict.js",
  "./assets/s4-global-search.js",
  "./assets/lp-vocab-collector.js",
  "./assets/lp-vocab-synonyms.js",
  "./vocab/index.html",
  "./assets/lp-vocab-store.js",
  "./assets/lp-vocab-custom.js",
  "./assets/lp-vocab-hub-engine.js",
  "./assets/lp-ai-verifier.js",
  "./assets/lp-ai-ielts.js",
  "./assets/lp-ai-writing-sample.js",
  "./assets/lp-ai-exams.js",
  "./assets/lp-ai-coach.js",
  "./assets/s4-offline.js",
  "./settings/index.html",
  "./library/index.html",
  "./library/library.css",
  "./library/tokens-parchment.css",
  "./library/library-collections.js",
  "./library/library-tts.js",
  "./library/library-translate.js",
  "./library/library.js",
  "./assets/lp-library-db.js",
  "./assets/lp-library-parsers.js"
];

const OFFLINE_PACKS = {
  ai_dict: ["./assets/packs/ai-dictionary/ai-dict-gloss.json"],
  pdfjs: ["./assets/pdfjs/pdf.min.mjs", "./assets/pdfjs/pdf.worker.min.mjs"],
  foundation: [
    "./ielts/foundation/index.html", "./ielts/foundation/foundation_data.js",
    "./ielts/listening/index.html", "./ielts/listening/data/listening_manifest.js",
    "./ielts/listening/data/listening_u_2.js",
    "./ielts/listening/data/listening_practice_catalog.js",
    "./ielts/listening/listening_tactics_data.js",
    "./ielts/reading/reading_tactics_data.js",
    "./ielts/vocab/vocab_collocations.js",
    "./ielts/vocab/vocab_expansion_v2.js",
    "./ielts/grammar/data/manifest.js",
    "./ielts/grammar/grammar_explanations.js",
    "./ielts/grammar/grammar_framework_v2.js",
    "./ielts/writing/data/writing_toolkit_data.js"
  ],
  hsk: [
    "./hsk/grammar/index.html", "./hsk/grammar/grammar_data.js",
    "./hsk/grammar/grammar_data_adv.js", "./hsk/grammar/measure_words_data.js",
    "./hsk/lessons/index.html", "./hsk/lessons/lessons_data.js", "./hsk/lessons/lessons-slides-workbook.js",
    "./hsk/lessons/lessons_hsk2.js", "./hsk/lessons/lessons_hsk3.js", "./hsk/lessons/lessons_hsk4.js",
    "./hsk/lessons/lessons_hsk5.js", "./hsk/lessons/lessons_hsk6.js",
    "./hsk/vocab/index.html", "./hsk/vocab/vocab_data.js", "./hsk/vocab/hsk-shooter.js",
    "./hsk/shooter/index.html",
    "./hsk/vocab/vocab_examples_vi.js", "./hsk/vocab/vocab_hsk3_modern.js",
    "./hsk/hsk-lecture-audio.js", "./hsk/hsk-lectures-modal.js",
    "./hsk/listening/listening_lectures.js", "./hsk/reading/reading_lectures.js",
    "./hsk/writing/writing_lectures.js", "./hsk/speaking/speaking_lectures.js",
    "./hsk/speaking/index.html", "./hsk/speaking/speaking_data.js", "./hsk/hsk-tts.js",
    "./hsk/mock/index.html", "./hsk/mock/mock_data.js",
    "./hsk/mock/mock_full_13.js", "./hsk/mock/mock_full_13_p2.js",
    "./hsk/mock/mock_full_46.js", "./hsk/mock/mock_full_46_p2.js",
    "./hsk/mock/mock_hskk_data.js", "./hsk/mock/mock_hskk_p2.js"
  ],
  ielts_vocab: [
    "./ielts/vocab/index.html", "./ielts/vocab/vocab_data.js",
    "./ielts/vocab/vocab_collocations.js", "./ielts/vocab/vocab_expansion_v2.js",
    "./assets/s4-search-engine.js", "./assets/lp-ipa-audio.js",
    "./assets/packs/vocab-audio-manifest.json"
  ],
  speaking: [
    "./ielts/speaking/index.html", "./ielts/speaking/speaking_data.js", "./ielts/speaking/speaking_toolkit_data.js",
    "./ielts/speaking/speaking.js", "./ielts/speaking/speaking_parser.js", "./ielts/speaking/speaking.css",
    "./assets/lp-ipa-audio.js"
  ],
  ted: ["./tedtalks/index.html", "./tedtalks/data/manifest.js", "./tedtalks/tedtalks_data.js"],
  toeic: [
    "./toeic/index.html", "./toeic/toeic-lectures-modal.js",
    "./toeic/roadmap/index.html", "./toeic/roadmap/roadmap_data.js", "./toeic/roadmap/roadmap.js",
    "./toeic/vocab/index.html", "./toeic/vocab/data/vocab_manifest.js",
    "./toeic/vocab/data/confusables_data.js",
    "./toeic/vocab/data/vocab_u_1.js", "./toeic/vocab/data/vocab_u_2.js",
    "./toeic/vocab/data/vocab_u_3.js", "./toeic/vocab/data/vocab_u_4.js",
    "./toeic/grammar/index.html", "./toeic/grammar/data/grammar_part1.js",
    "./toeic/grammar/data/grammar_part2.js", "./toeic/grammar/data/grammar_cheatsheets.js",
    "./toeic/listening/index.html", "./toeic/listening/data/listening_manifest.js", "./toeic/listening/data/listening_lectures.js",
    "./toeic/reading/index.html", "./toeic/reading/data/reading_manifest.js", "./toeic/reading/data/reading_lectures.js",
    "./toeic/mock/index.html", "./toeic/mock/data/mock_catalog.js",
    "./toeic/speaking-writing/index.html", "./toeic/speaking-writing/data/sw_manifest.js", "./toeic/speaking-writing/data/sw_lectures.js"
  ]
};

function canonicalCacheKey(rawUrl) {
  const u = new URL(rawUrl, self.location.href);
  let pathname = u.pathname;
  if (pathname.endsWith("/")) {
    pathname += "index.html";
  }
  return u.origin + pathname;
}

async function matchInOwnedCaches(reqOrUrl, opts, preferOffline) {
  const names = preferOffline ? [OFFLINE_CACHE, CACHE_NAME] : [CACHE_NAME, OFFLINE_CACHE];
  for (let i = 0; i < names.length; i++) {
    const cache = await caches.open(names[i]);
    const hit = opts ? await cache.match(reqOrUrl, opts) : await cache.match(reqOrUrl);
    if (hit) return hit;
  }
  if (preferOffline) {
    const targetUrl = typeof reqOrUrl === "string" ? reqOrUrl : (reqOrUrl && reqOrUrl.url);
    if (targetUrl && isInCurrentScope(targetUrl)) {
      const allKeys = await caches.keys();
      if (allKeys.includes(SHARED_LEGACY_OFFLINE)) {
        const legacyCache = await caches.open(SHARED_LEGACY_OFFLINE);
        const hit = opts ? await legacyCache.match(reqOrUrl, opts) : await legacyCache.match(reqOrUrl);
        if (hit) return hit;
      }
    }
  }
  return undefined;
}

async function matchCanonical(request) {
  const key = canonicalCacheKey(request.url);
  const preferOffline = !getCoreAssetKeys().has(key);
  const direct = await matchInOwnedCaches(key, undefined, preferOffline);
  if (direct) return direct;

  const u = new URL(request.url);
  if (!u.pathname.endsWith("/") && !/\.[^/]+$/.test(u.pathname)) {
    const dirKey = u.origin + u.pathname + "/index.html";
    const dirPreferOffline = !getCoreAssetKeys().has(dirKey);
    const dirHit = await matchInOwnedCaches(dirKey, undefined, dirPreferOffline);
    if (dirHit) {
      if (request.mode === "navigate") {
        u.pathname += "/";
        return Response.redirect(u.href, 302);
      }
      return dirHit;
    }
  }
  return matchInOwnedCaches(request, { ignoreSearch: true }, preferOffline);
}

let coreAssetKeySet = null;
function getCoreAssetKeys() {
  if (!coreAssetKeySet) {
    coreAssetKeySet = new Set(CORE_ASSETS.map((asset) => canonicalCacheKey(asset)));
  }
  return coreAssetKeySet;
}

function parseHeaderNum(resp, name) {
  if (!resp || !resp.headers) return NaN;
  const raw = resp.headers.get(name);
  if (raw === null || raw === undefined || String(raw).trim() === "") return NaN;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : NaN;
}

function getHeaderByteSize(resp) {
  const stamped = parseHeaderNum(resp, "X-LP-Byte-Size");
  if (Number.isFinite(stamped)) return stamped;
  const cl = parseHeaderNum(resp, "Content-Length");
  if (Number.isFinite(cl)) return cl;
  return NaN;
}

async function measureResponseBytes(resp) {
  if (!resp) return 0;
  const fromHdr = getHeaderByteSize(resp);
  if (Number.isFinite(fromHdr)) return fromHdr;
  try {
    const b = await resp.clone().blob();
    return Number(b && b.size) || 0;
  } catch (e) {
    return 0;
  }
}

function getScopeBaseUrl() {
  try {
    const scope = (self.registration && self.registration.scope) || self.location.href;
    return new URL("./", scope).href;
  } catch (e) {
    return "";
  }
}

function isInCurrentScope(rawUrl) {
  const base = getScopeBaseUrl();
  if (!base) return false;
  try {
    return new URL(rawUrl, base).href.startsWith(base);
  } catch (e) {
    return false;
  }
}

function isStaticAudioUrl(rawUrl) {
  try {
    const u = new URL(rawUrl, self.location.href);
    return STATIC_AUDIO_EXT_RE.test(u.pathname);
  } catch (e) {
    return false;
  }
}

function isAllowedCrossOriginAudioUrl(url) {
  if (!url) return false;
  return url.protocol === "https:"
    && url.hostname === "cdn.jsdelivr.net"
    && url.pathname.startsWith(ALLOWED_JSDELIVR_PINYIN_PREFIX)
    && url.pathname.endsWith(".mp3");
}

function isAllowedOfflineAssetUrl(rawUrl) {
  if (isInCurrentScope(rawUrl)) return true;
  try {
    const u = new URL(rawUrl, self.location.href);
    return isAllowedCrossOriginAudioUrl(u);
  } catch (e) {
    return false;
  }
}

function isOwnedLegacyCacheKey(name) {
  return OWNED_LEGACY_CACHES.has(name)
    || (name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME && name !== OFFLINE_CACHE && name !== WHISPER_CACHE);
}

function stampResponse(response, bodyBuf, extraHeaders) {
  const headers = new Headers(response.headers);
  const byteLen = Number(bodyBuf && (bodyBuf.byteLength !== undefined ? bodyBuf.byteLength : bodyBuf.length)) || 0;
  if (typeof headers.delete === "function") headers.delete("Content-Encoding");
  headers.set("Content-Length", String(byteLen));
  headers.set("X-LP-Byte-Size", String(byteLen));
  if (extraHeaders && typeof extraHeaders === "object") {
    for (const [k, v] of Object.entries(extraHeaders)) {
      headers.set(k, String(v));
    }
  }
  return new Response(bodyBuf, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

async function readBoundedBody(response, maxBytes) {
  if (!response) return null;
  if (response.body && typeof response.body.getReader === "function") {
    const reader = response.body.getReader();
    const chunks = [];
    let total = 0;
    try {
      while (true) {
        const step = await reader.read();
        if (step.done) break;
        const val = step.value;
        if (!val) continue;
        const u8 = val instanceof Uint8Array ? val : new Uint8Array(val);
        total += u8.byteLength;
        if (maxBytes > 0 && total > maxBytes) {
          try { await reader.cancel(); } catch (e) {}
          return null;
        }
        chunks.push(u8);
      }
    } catch (e) {
      try { await reader.cancel(); } catch (e2) {}
      return null;
    }
    const out = new Uint8Array(total);
    let offset = 0;
    for (let i = 0; i < chunks.length; i++) {
      out.set(chunks[i], offset);
      offset += chunks[i].byteLength;
    }
    return out.buffer;
  }
  const buf = await response.arrayBuffer();
  const len = Number(buf && (buf.byteLength !== undefined ? buf.byteLength : buf.length)) || 0;
  if (maxBytes > 0 && len > maxBytes) return null;
  return buf;
}

function shouldSkipRuntime(rawUrl, response, isCore) {
  if (!response || !response.ok || response.status !== 200 || response.type === "opaque") return true;
  if (isCore) return false;
  try {
    const u = new URL(rawUrl, self.location.href);
    if (SKIP_RUNTIME_URL_RE.test(u.pathname)) return true;
  } catch (e) {}
  const cl = parseHeaderNum(response, "Content-Length");
  if (Number.isFinite(cl) && cl > MAX_SINGLE_ASSET_BYTES) return true;
  return false;
}

let runtimePruneChain = Promise.resolve();
let pendingRuntimeWrites = 0;
let cacheWriteEpoch = 0;
let cacheWriteSeq = 0;
let lastClearSeq = 0;
let evictedWriteSeqWatermark = 0;
const latestWriteSeqByKey = new Map();
let offlineWriteEpoch = 0;
let lastOfflineClearSeq = 0;
let offlineClearDepth = 0;
let offlineWriteChain = Promise.resolve();
let evictedOfflineWriteSeqWatermark = 0;
const latestOfflineWriteSeqByKey = new Map();

function recordWriteSeq(key, seq) {
  if ((latestWriteSeqByKey.get(key) || 0) < seq) {
    latestWriteSeqByKey.delete(key);
    latestWriteSeqByKey.set(key, seq);
    if (latestWriteSeqByKey.size > 400) {
      const oldestKey = latestWriteSeqByKey.keys().next().value;
      const oldestSeq = latestWriteSeqByKey.get(oldestKey) || 0;
      evictedWriteSeqWatermark = Math.max(evictedWriteSeqWatermark, oldestSeq);
      latestWriteSeqByKey.delete(oldestKey);
    }
  }
}

function isStaleCanonicalWrite(key, myEpoch, mySeq) {
  if (myEpoch !== cacheWriteEpoch || mySeq <= lastClearSeq) return true;
  const tracked = latestWriteSeqByKey.get(key);
  if (tracked !== undefined) return tracked > mySeq;
  return mySeq <= evictedWriteSeqWatermark;
}

function beginCanonicalWrite(rawUrl, preEpoch, preSeq) {
  const key = canonicalCacheKey(rawUrl);
  const epoch = preEpoch !== undefined ? preEpoch : cacheWriteEpoch;
  const seq = preSeq !== undefined ? preSeq : ++cacheWriteSeq;
  if (!isStaleCanonicalWrite(key, epoch, seq)) {
    recordWriteSeq(key, seq);
  }
  return { key, epoch, seq };
}

function recordOfflineWriteSeq(key, seq) {
  if ((latestOfflineWriteSeqByKey.get(key) || 0) < seq) {
    latestOfflineWriteSeqByKey.delete(key);
    latestOfflineWriteSeqByKey.set(key, seq);
    if (latestOfflineWriteSeqByKey.size > 400) {
      const oldestKey = latestOfflineWriteSeqByKey.keys().next().value;
      const oldestSeq = latestOfflineWriteSeqByKey.get(oldestKey) || 0;
      evictedOfflineWriteSeqWatermark = Math.max(evictedOfflineWriteSeqWatermark, oldestSeq);
      latestOfflineWriteSeqByKey.delete(oldestKey);
    }
  }
}

function isStaleOfflineWrite(key, myEpoch, mySeq) {
  if (offlineClearDepth > 0 || myEpoch !== offlineWriteEpoch || mySeq <= lastOfflineClearSeq) return true;
  const tracked = latestOfflineWriteSeqByKey.get(key);
  if (tracked !== undefined) return tracked > mySeq;
  return mySeq <= evictedOfflineWriteSeqWatermark;
}

function beginOfflineWrite(rawUrl, preEpoch, preSeq) {
  const key = canonicalCacheKey(rawUrl);
  const epoch = preEpoch !== undefined ? preEpoch : offlineWriteEpoch;
  const seq = preSeq !== undefined ? preSeq : ++cacheWriteSeq;
  if (!isStaleOfflineWrite(key, epoch, seq)) {
    recordOfflineWriteSeq(key, seq);
  }
  return { key, epoch, seq };
}

function storeOfflineCanonical(rawUrl, response, preToken) {
  const key = canonicalCacheKey(rawUrl);
  const myEpoch = preToken ? preToken.epoch : offlineWriteEpoch;
  const mySeq = preToken ? preToken.seq : ++cacheWriteSeq;
  if (isStaleOfflineWrite(key, myEpoch, mySeq)) return Promise.resolve({ ok: false, stale: true });
  recordOfflineWriteSeq(key, mySeq);
  const clone = typeof response.clone === "function" ? response.clone() : response;
  const isStaleWrite = () => isStaleOfflineWrite(key, myEpoch, mySeq);
  const job = Promise.resolve()
    .then(async () => {
      if (isStaleWrite()) return { ok: false, stale: true };
      const stamped = await withOfflineTimestamp(clone);
      if (isStaleWrite()) return { ok: false, stale: true };
      const putJob = offlineWriteChain
        .catch(() => {})
        .then(async () => {
          if (isStaleWrite()) return { ok: false, stale: true };
          const cache = await caches.open(OFFLINE_CACHE);
          if (isStaleWrite()) return { ok: false, stale: true };
          await cache.put(key, stamped);
          return { ok: true };
        });
      offlineWriteChain = putJob.then(() => {}, () => {});
      return putJob;
    })
    .catch((error) => ({ ok: false, stale: false, error }));
  return job;
}
async function pruneRuntimeCache(cache) {
  const keys = await cache.keys();
  const coreKeys = getCoreAssetKeys();
  const runtimeKeys = keys.filter((req) => !coreKeys.has(canonicalCacheKey(req.url)));
  if (!runtimeKeys.length) return;

  const sizes = await Promise.all(
    runtimeKeys.map(async (req) => {
      const resp = await cache.match(req);
      return await measureResponseBytes(resp);
    })
  );
  let totalBytes = sizes.reduce((acc, s) => acc + s, 0);
  let remaining = runtimeKeys.length;
  for (let i = 0; i < runtimeKeys.length; i++) {
    if (remaining <= MAX_RUNTIME_ENTRIES && totalBytes <= MAX_RUNTIME_BYTES) break;
    await cache.delete(runtimeKeys[i]);
    remaining--;
    totalBytes = Math.max(0, totalBytes - sizes[i]);
  }
}

function storeCanonical(rawUrl, response, preToken) {
  const key = canonicalCacheKey(rawUrl);
  const coreKeys = getCoreAssetKeys();
  const isCore = coreKeys.has(key);
  const myEpoch = preToken ? preToken.epoch : cacheWriteEpoch;
  const mySeq = preToken ? preToken.seq : ++cacheWriteSeq;
  const isStaleWrite = () => isStaleCanonicalWrite(key, myEpoch, mySeq);
  if (isStaleWrite() || shouldSkipRuntime(rawUrl, response, isCore)) return Promise.resolve();
  recordWriteSeq(key, mySeq);
  if (!isCore && pendingRuntimeWrites >= MAX_PENDING_RUNTIME_WRITES) return Promise.resolve();
  const clone = response.clone();
  if (!isCore) pendingRuntimeWrites++;
  // Read/cancel bounded stream immediately so oversized bodies abort before queueing behind prior writes.
  const bodyRead = readBoundedBody(clone, isCore ? 0 : MAX_SINGLE_ASSET_BYTES).catch(() => null);
  const task = bodyRead
    .then((buf) => {
      if (!buf || isStaleWrite()) return;
      const stamped = stampResponse(clone, buf);
      const writeJob = runtimePruneChain
        .catch(() => {})
        .then(async () => {
          if (isStaleWrite()) return;
          const cache = await caches.open(CACHE_NAME);
          if (isStaleWrite()) return;
          if (!isCore) {
            await cache.delete(key).catch(() => {});
          }
          await cache.put(key, stamped);
          if (!isCore) {
            await pruneRuntimeCache(cache);
          }
        });
      runtimePruneChain = writeJob;
      return writeJob;
    })
    .catch(() => {})
    .finally(() => {
      if (!isCore) pendingRuntimeWrites = Math.max(0, pendingRuntimeWrites - 1);
    });
  return task;
}

async function withOfflineTimestamp(response) {
  const body = await response.arrayBuffer();
  return stampResponse(response, body, { "X-LP-Cached-At": String(Date.now()) });
}

function getOfflineCachedAt(cached) {
  const stamped = Number(cached.headers.get("X-LP-Cached-At"));
  if (Number.isFinite(stamped) && stamped > 0) return stamped;
  const dateHeader = cached.headers.get("Date");
  if (dateHeader) {
    const parsed = Date.parse(dateHeader);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return 0;
}

function isOfflineCacheStale(cached) {
  const cachedAt = getOfflineCachedAt(cached);
  if (!cachedAt) return true;
  return (Date.now() - cachedAt) >= OFFLINE_TTL_MS;
}

async function cleanSharedLegacyOffline(migrateToOwned) {
  const keys = await caches.keys();
  if (!keys.includes(SHARED_LEGACY_OFFLINE)) return 0;
  let failedCount = 0;
  const shared = await caches.open(SHARED_LEGACY_OFFLINE);
  const reqs = await shared.keys();
  const ownedOffline = migrateToOwned ? await caches.open(OFFLINE_CACHE) : null;
  for (let i = 0; i < reqs.length; i++) {
    const req = reqs[i];
    if (!isInCurrentScope(req.url)) continue;
    let canDeleteSource = !migrateToOwned;
    if (migrateToOwned && ownedOffline) {
      try {
        const canonical = canonicalCacheKey(req.url);
        const already = await ownedOffline.match(canonical);
        if (already) {
          canDeleteSource = true;
        } else {
          const resp = await shared.match(req);
          if (!resp || !resp.ok || resp.status !== 200) {
            canDeleteSource = true;
          } else {
            await ownedOffline.put(canonical, resp.clone());
            canDeleteSource = true;
          }
        }
      } catch (e) {
        canDeleteSource = false;
        failedCount++;
      }
    }
    if (canDeleteSource) {
      try {
        await shared.delete(req);
      } catch (e) {
        failedCount++;
      }
    }
  }
  const leftover = await shared.keys();
  if (!leftover.length) {
    try {
      await caches.delete(SHARED_LEGACY_OFFLINE);
    } catch (e) {
      failedCount++;
    }
  }
  return failedCount;
}

async function cleanSharedLegacyShells() {
  const keys = await caches.keys();
  let failedCount = 0;
  for (const name of SHARED_LEGACY_SHELLS) {
    if (!keys.includes(name)) continue;
    try {
      const shared = await caches.open(name);
      const reqs = await shared.keys();
      for (let i = 0; i < reqs.length; i++) {
        if (!isInCurrentScope(reqs[i].url)) continue;
        try {
          await shared.delete(reqs[i]);
        } catch (e) {
          failedCount++;
        }
      }
      const leftover = await shared.keys();
      if (!leftover.length) {
        await caches.delete(name);
      }
    } catch (e) {
      failedCount++;
    }
  }
  return failedCount;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const isEssentialAsset = (asset) => /\.(?:html|js|css|json)$/i.test(asset);
      for (let i = 0; i < CORE_ASSETS.length; i += INSTALL_BATCH_SIZE) {
        const batch = CORE_ASSETS.slice(i, i + INSTALL_BATCH_SIZE);
        const results = await Promise.allSettled(
          batch.map(async (asset) => {
            const resp = await fetch(asset, { cache: "no-cache" });
            if (!resp || !resp.ok || resp.status !== 200) {
              throw new Error("Core asset failed: " + asset);
            }
            const buf = await resp.clone().arrayBuffer();
            await cache.put(canonicalCacheKey(asset), stampResponse(resp, buf));
          })
        );
        for (let j = 0; j < results.length; j++) {
          if (results[j].status === "rejected" && isEssentialAsset(batch[j])) {
            throw results[j].reason || new Error("Essential core asset failed: " + batch[j]);
          }
        }
      }
    })().then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter(isOwnedLegacyCacheKey).map((k) => caches.delete(k))))
      .then(() => cleanSharedLegacyShells())
      .then(() => cleanSharedLegacyOffline(true))
      .then(() => self.clients.claim())
  );
});

function whisperRuntimeUrl(url) {
  return ((url.hostname === "cdn.jsdelivr.net" && url.pathname.startsWith("/npm/@xenova/transformers@2.17.2/dist/"))
    || (url.hostname === "unpkg.com" && url.pathname.startsWith("/@xenova/transformers@2.17.2/dist/"))
    || (url.hostname === "huggingface.co" && url.pathname.startsWith("/Xenova/whisper-tiny.en/resolve/")));
}

const cancelledOfflineJobs = new Set();

function markOfflineJobCancelled(jobId) {
  const id = String(jobId || "").trim();
  if (!id) return;
  cancelledOfflineJobs.add(id);
  if (cancelledOfflineJobs.size > 100) {
    cancelledOfflineJobs.delete(cancelledOfflineJobs.values().next().value);
  }
}

function isAudioPackName(pack) {
  return pack === "ipa_audio"
    || pack === "hsk_audio_pinyin"
    || /^ielts_audio_(?:us|uk|all)$/.test(pack)
    || /^ielts_audio_tier:vt[1-4]:(?:us|uk|all)$/.test(pack)
    || /^toeic_audio_(?:us|uk|all)$/.test(pack);
}

function isCrossOriginAudioPack(pack) {
  return pack === "hsk_audio_pinyin";
}

function assetPaths(pack) {
  if (Object.prototype.hasOwnProperty.call(OFFLINE_PACKS, pack)) return OFFLINE_PACKS[pack];
  const reading = /^reading:(\d+)$/.exec(pack);
  if (reading) {
    return ["./ielts/reading/index.html", "./ielts/reading/data/reading_practice_catalog.js",
      "./ielts/reading/data/reading_manifest.js",
      "./ielts/reading/data/practice-tests/" + reading[1] + ".json"];
  }
  const toeicTest = /^toeic-test:(tm_(?:mini|full)_\d{2})$/.exec(pack);
  if (toeicTest) {
    return ["./toeic/mock/index.html", "./toeic/mock/data/mock_catalog.js",
      "./toeic/mock/data/tests/" + toeicTest[1] + ".json"];
  }
  return [];
}

async function loadAudioManifest(preferFresh) {
  const key = canonicalCacheKey(AUDIO_MANIFEST_PATH);
  const offline = await caches.open(OFFLINE_CACHE);
  if (!preferFresh) {
    const cached = await offline.match(key);
    if (cached) {
      try {
        return await cached.clone().json();
      } catch (e) {}
    }
  }
  try {
    const epoch = offlineWriteEpoch;
    const token = beginOfflineWrite(key, epoch);
    const resp = await fetch(key, { cache: "no-cache" });
    if (resp && resp.ok && resp.status === 200) {
      const data = await resp.clone().json();
      if (offlineClearDepth === 0 && epoch === offlineWriteEpoch) {
        await storeOfflineCanonical(key, resp, token);
      }
      return data;
    }
  } catch (e) {}
  const fallback = (await offline.match(key)) || (await matchInOwnedCaches(key, undefined, true));
  if (fallback) {
    try {
      return await fallback.clone().json();
    } catch (e) {}
  }
  return null;
}

function collectIeltsFilesFromManifest(ielts, tierFilter, accent) {
  if (!ielts) return [];
  const base = ielts.mediaBase || "./ielts/vocab/media/";
  const out = new Set();
  const addList = (list) => {
    if (!Array.isArray(list)) return;
    for (let i = 0; i < list.length; i++) {
      if (list[i]) out.add(base + list[i]);
    }
  };
  const pickTier = (t) => {
    if (!t) return;
    if (accent === "uk" || accent === "all") addList(t.uk);
    if (accent === "us" || accent === "all") addList(t.us);
  };
  if (tierFilter) {
    pickTier(ielts.tiers && ielts.tiers[tierFilter]);
  } else {
    const tiers = ielts.tiers ? Object.values(ielts.tiers) : [];
    for (let i = 0; i < tiers.length; i++) pickTier(tiers[i]);
    pickTier(ielts.extra);
  }
  return Array.from(out);
}

async function resolvePackUrls(pack, preferFresh) {
  if (pack === "ielts_vocab") {
    const base = OFFLINE_PACKS.ielts_vocab.slice();
    const manifest = await loadAudioManifest(preferFresh);
    if (manifest && manifest.ipa && Array.isArray(manifest.ipa.files)) {
      const ipaBase = manifest.ipa.base || "./assets/audio/ipa/";
      for (let i = 0; i < manifest.ipa.files.length; i++) {
        base.push(ipaBase + manifest.ipa.files[i]);
      }
    }
    return base;
  }
  const direct = assetPaths(pack);
  if (direct.length) return direct;

  const manifest = await loadAudioManifest(preferFresh);
  if (!manifest) return [];

  if (pack === "ipa_audio" && manifest.ipa && Array.isArray(manifest.ipa.files)) {
    const ipaBase = manifest.ipa.base || "./assets/audio/ipa/";
    return manifest.ipa.files.map((f) => ipaBase + f);
  }

  const ieltsAll = /^ielts_audio_(us|uk|all)$/.exec(pack);
  if (ieltsAll) {
    return collectIeltsFilesFromManifest(manifest.ielts, "", ieltsAll[1]);
  }

  const ieltsTier = /^ielts_audio_tier:(vt[1-4]):(us|uk|all)$/.exec(pack);
  if (ieltsTier) {
    return collectIeltsFilesFromManifest(manifest.ielts, ieltsTier[1], ieltsTier[2]);
  }

  const toeicMatch = /^toeic_audio_(us|uk|all)$/.exec(pack);
  if (toeicMatch && manifest.toeic) {
    const base = manifest.toeic.mediaBase || "./ielts/vocab/media/";
    const acc = toeicMatch[1];
    const out = new Set();
    if ((acc === "uk" || acc === "all") && Array.isArray(manifest.toeic.uk)) {
      manifest.toeic.uk.forEach((f) => out.add(base + f));
    }
    if ((acc === "us" || acc === "all") && Array.isArray(manifest.toeic.us)) {
      manifest.toeic.us.forEach((f) => out.add(base + f));
    }
    return Array.from(out);
  }

  if (pack === "hsk_audio_pinyin" && manifest.hsk && Array.isArray(manifest.hsk.pinyinKeys)) {
    const pyBase = manifest.hsk.pinyinBase || "https://cdn.jsdelivr.net/gh/davinfifield/mp3-chinese-pinyin-sound/mp3/";
    return manifest.hsk.pinyinKeys.map((k) => pyBase + (String(k).endsWith(".mp3") ? k : (k + ".mp3")));
  }

  return [];
}

function normalizeOfflineUrls(rawUrls) {
  if (!Array.isArray(rawUrls)) return [];
  const out = [];
  const seen = new Set();
  for (let i = 0; i < rawUrls.length; i++) {
    const raw = rawUrls[i];
    if (typeof raw !== "string" || !raw.trim()) continue;
    if (!isAllowedOfflineAssetUrl(raw)) continue;
    const key = canonicalCacheKey(raw);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(key);
    }
  }
  return out;
}

function sleepMs(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url, isCrossOrigin, retries) {
  const maxRetries = Number.isFinite(retries) ? retries : 2;
  let lastErr = null;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const resp = await fetch(url, isCrossOrigin ? { mode: "cors", cache: "no-cache" } : { cache: "no-cache" });
      if (resp && resp.ok && resp.status === 200) return resp;
      lastErr = new Error("HTTP " + (resp ? resp.status : 0) + " cho " + url);
    } catch (e) {
      lastErr = e;
    }
    if (attempt < maxRetries) {
      await sleepMs(attempt === 0 ? 350 : 900);
    }
  }
  throw lastErr || new Error("Không tải được " + url);
}

async function statusUrls(rawUrls) {
  const urls = normalizeOfflineUrls(rawUrls);
  if (!urls.length) return { ready: false, cached: 0, total: 0, bytes: 0 };
  const offline = await caches.open(OFFLINE_CACHE);
  const allKeys = await caches.keys();
  const legacyCache = allKeys.includes(SHARED_LEGACY_OFFLINE) ? await caches.open(SHARED_LEGACY_OFFLINE) : null;
  const cachedKeySet = new Set((await offline.keys()).map((r) => canonicalCacheKey(r.url)));
  const legacyKeySet = legacyCache
    ? new Set((await legacyCache.keys()).filter((r) => isInCurrentScope(r.url)).map((r) => canonicalCacheKey(r.url)))
    : null;

  const hits = [];
  for (let i = 0; i < urls.length; i++) {
    const u = urls[i];
    if (cachedKeySet.has(u)) hits.push({ url: u, cache: offline });
    else if (legacyKeySet && legacyKeySet.has(u)) hits.push({ url: u, cache: legacyCache });
  }

  let bytes = 0;
  const largeBatch = urls.length > 100;
  const CONC = 24;
  for (let i = 0; i < hits.length; i += CONC) {
    const chunk = hits.slice(i, i + CONC);
    const sizes = await Promise.all(chunk.map(async (item) => {
      try {
        const resp = await item.cache.match(item.url);
        if (!resp) return 0;
        const hdr = getHeaderByteSize(resp);
        if (Number.isFinite(hdr)) return hdr;
        return largeBatch ? 0 : await measureResponseBytes(resp);
      } catch (e) {
        return 0;
      }
    }));
    for (let j = 0; j < sizes.length; j++) bytes += sizes[j];
  }

  return {
    ready: hits.length === urls.length,
    cached: hits.length,
    total: urls.length,
    bytes
  };
}

async function deleteUrls(rawUrls) {
  const urls = normalizeOfflineUrls(rawUrls);
  if (!urls.length) return { ok: true, deleted: 0 };
  const offline = await caches.open(OFFLINE_CACHE);
  const allKeys = await caches.keys();
  const legacyCache = allKeys.includes(SHARED_LEGACY_OFFLINE) ? await caches.open(SHARED_LEGACY_OFFLINE) : null;
  let deleted = 0;
  for (let i = 0; i < urls.length; i++) {
    const u = urls[i];
    try {
      if (await offline.delete(u)) deleted++;
      if (legacyCache && isInCurrentScope(u)) {
        await legacyCache.delete(u);
      }
    } catch (e) {}
  }
  return { ok: true, deleted };
}

async function downloadUrlsBatch(rawUrls, opts) {
  const o = opts || {};
  const urls = normalizeOfflineUrls(rawUrls);
  if (!urls.length) throw new Error("Gói tài liệu không tồn tại.");
  const skipCached = o.skipCached !== false;
  const concurrency = Math.max(1, Math.min(8, Number(o.concurrency) || 6));
  const jobId = typeof o.jobId === "string" ? o.jobId.trim() : "";
  const allowPartial = Boolean(o.allowPartialFailures);
  const packEpoch = o.packEpoch !== undefined ? o.packEpoch : offlineWriteEpoch;
  const onProgress = typeof o.onProgress === "function" ? o.onProgress : null;

  const isCancelled = () => Boolean(jobId && cancelledOfflineJobs.has(jobId));
  const isChanged = () => offlineClearDepth > 0 || packEpoch !== offlineWriteEpoch;
  const abortError = () => new Error(isCancelled() ? "Đã hủy tải gói ngoại tuyến." : "Bộ nhớ đệm đã thay đổi trong lúc tải.");

  if (isCancelled() || isChanged()) throw abortError();

  const offline = await caches.open(OFFLINE_CACHE);
  let pending = urls;
  let skipped = 0;
  if (skipCached) {
    const existingSet = new Set((await offline.keys()).map((r) => canonicalCacheKey(r.url)));
    pending = [];
    for (let i = 0; i < urls.length; i++) {
      if (existingSet.has(urls[i])) skipped++;
      else pending.push(urls[i]);
    }
  }

  let downloaded = 0;
  let failed = 0;
  let done = skipped;
  const total = urls.length;
  let lastReportedDone = -1;
  let lastReportAt = 0;

  const emitProgress = (force) => {
    if (!onProgress) return;
    const now = Date.now();
    if (!force && total > 50 && (done - lastReportedDone) < 6 && (now - lastReportAt) < 150) return;
    lastReportedDone = done;
    lastReportAt = now;
    onProgress({ done, total, downloaded, skipped, failed });
  };

  if (skipped > 0 && pending.length > 0) emitProgress(true);

  if (pending.length) {
    let cursor = 0;
    let fatalError = null;
    const workerCount = Math.min(concurrency, pending.length);

    const runWorker = async () => {
      while (!fatalError) {
        if (isCancelled() || isChanged()) {
          fatalError = abortError();
          return;
        }
        const idx = cursor++;
        if (idx >= pending.length) return;
        const url = pending[idx];
        let isCrossOrigin = false;
        try {
          isCrossOrigin = new URL(url).origin !== self.location.origin;
        } catch (e) {}

        try {
          const dlToken = beginOfflineWrite(url, packEpoch);
          const response = await fetchWithRetry(url, isCrossOrigin, 2);
          if (isCancelled() || isChanged()) {
            fatalError = abortError();
            return;
          }
          const res = await storeOfflineCanonical(url, response, dlToken);
          if (!res || !res.ok) {
            if (isCancelled() || isChanged()) {
              fatalError = abortError();
              return;
            }
            if (res && res.error) throw res.error;
            throw new Error("Không thể lưu " + url + " vào bộ nhớ ngoại tuyến.");
          }
          downloaded++;
          done++;
          emitProgress(done === total);
        } catch (err) {
          if (isCancelled() || isChanged()) {
            fatalError = abortError();
            return;
          }
          if (allowPartial) {
            failed++;
            done++;
            emitProgress(done === total);
            const maxAllowedFail = Math.max(5, Math.floor(total * 0.03));
            if (failed > maxAllowedFail) {
              fatalError = new Error("Quá nhiều tệp âm thanh lỗi mạng (" + failed + "/" + total + "). Vui lòng thử lại.");
              return;
            }
          } else {
            fatalError = err instanceof Error ? err : new Error(String(err || "Không thể tải gói ngoại tuyến."));
            return;
          }
        }
      }
    };

    await Promise.all(Array.from({ length: workerCount }, () => runWorker()));
    if (fatalError) throw fatalError;
  }

  if (isCancelled() || isChanged()) throw abortError();
  emitProgress(true);

  const cached = skipped + downloaded;
  return {
    ready: failed === 0 && cached === total,
    done,
    total,
    cached,
    downloaded,
    skipped,
    failed
  };
}

async function measureCacheBucket(cacheName, filterFn) {
  const cache = await caches.open(cacheName);
  const reqs = await cache.keys();
  let count = 0;
  let bytes = 0;
  for (let i = 0; i < reqs.length; i++) {
    const req = reqs[i];
    if (filterFn && !filterFn(req)) continue;
    count++;
    const resp = await cache.match(req);
    bytes += await measureResponseBytes(resp);
  }
  return { count, bytes };
}

function isWhisperCacheKey(name) {
  return name === WHISPER_CACHE;
}

function isLegacyCacheKey(name) {
  return isOwnedLegacyCacheKey(name);
}

async function collectCacheStats() {
  const keys = await caches.keys();
  const coreKeys = getCoreAssetKeys();
  const stats = {
    shell: { count: 0, bytes: 0 },
    runtime: { count: 0, bytes: 0 },
    offline: { count: 0, bytes: 0 },
    whisper: { count: 0, bytes: 0 },
    legacy: { count: 0, bytes: 0 },
    limits: {
      maxRuntimeEntries: MAX_RUNTIME_ENTRIES,
      maxRuntimeBytes: MAX_RUNTIME_BYTES,
      maxSingleAssetBytes: MAX_SINGLE_ASSET_BYTES
    }
  };
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (k === CACHE_NAME) {
      const sh = await measureCacheBucket(k, (req) => coreKeys.has(canonicalCacheKey(req.url)));
      const rt = await measureCacheBucket(k, (req) => !coreKeys.has(canonicalCacheKey(req.url)));
      stats.shell.count += sh.count; stats.shell.bytes += sh.bytes;
      stats.runtime.count += rt.count; stats.runtime.bytes += rt.bytes;
    } else if (k === OFFLINE_CACHE) {
      const off = await measureCacheBucket(k);
      stats.offline.count += off.count; stats.offline.bytes += off.bytes;
    } else if (k === WHISPER_CACHE) {
      const wh = await measureCacheBucket(k);
      stats.whisper.count += wh.count; stats.whisper.bytes += wh.bytes;
    } else if (isOwnedLegacyCacheKey(k)) {
      const lg = await measureCacheBucket(k);
      stats.legacy.count += lg.count; stats.legacy.bytes += lg.bytes;
    } else if (k === SHARED_LEGACY_OFFLINE || SHARED_LEGACY_SHELLS.has(k)) {
      const lg = await measureCacheBucket(k, (req) => isInCurrentScope(req.url));
      stats.legacy.count += lg.count; stats.legacy.bytes += lg.bytes;
    }
  }
  return stats;
}

async function clearCacheTarget(target) {
  const affectsOffline = target === "offline" || target === "all-caches";
  if (target === "runtime" || target === "all-temp" || target === "all-caches") {
    cacheWriteEpoch++;
    lastClearSeq = cacheWriteSeq;
  }
  if (affectsOffline) {
    offlineClearDepth++;
    offlineWriteEpoch++;
    lastOfflineClearSeq = cacheWriteSeq;
  }
  try {
    if (affectsOffline) {
      await offlineWriteChain.catch(() => {});
    }
    const keys = await caches.keys();
    const coreKeys = getCoreAssetKeys();
    let failedCount = 0;

    const safeDeleteBucket = async (name) => {
      try {
        await caches.delete(name);
      } catch (e) {
        failedCount++;
      }
    };

    const clearRuntimeEntries = async () => {
      if (!keys.includes(CACHE_NAME)) return;
      try {
        const cache = await caches.open(CACHE_NAME);
        const reqs = await cache.keys();
        for (let i = 0; i < reqs.length; i++) {
          if (!coreKeys.has(canonicalCacheKey(reqs[i].url))) {
            try {
              await cache.delete(reqs[i]);
            } catch (e) {
              failedCount++;
            }
          }
        }
      } catch (e) {
        failedCount++;
      }
    };

    const clearOfflineOwned = async () => {
      offlineWriteEpoch++;
      lastOfflineClearSeq = cacheWriteSeq;
      await offlineWriteChain.catch(() => {});
      failedCount += await cleanSharedLegacyOffline(false);
      const curKeys = await caches.keys();
      if (curKeys.includes(OFFLINE_CACHE)) await safeDeleteBucket(OFFLINE_CACHE);
      offlineWriteEpoch++;
      lastOfflineClearSeq = cacheWriteSeq;
    };

    if (target === "runtime") {
      await clearRuntimeEntries();
    } else if (target === "offline") {
      await clearOfflineOwned();
    } else if (target === "whisper") {
      await Promise.all(keys.filter(isWhisperCacheKey).map((k) => safeDeleteBucket(k)));
    } else if (target === "legacy") {
      await Promise.all(keys.filter(isOwnedLegacyCacheKey).map((k) => safeDeleteBucket(k)));
      failedCount += await cleanSharedLegacyShells();
      failedCount += await cleanSharedLegacyOffline(true);
    } else if (target === "all-temp") {
      await clearRuntimeEntries();
      await Promise.all(keys.filter(isOwnedLegacyCacheKey).map((k) => safeDeleteBucket(k)));
      failedCount += await cleanSharedLegacyShells();
      failedCount += await cleanSharedLegacyOffline(true);
    } else if (target === "all-caches") {
      await clearRuntimeEntries();
      await clearOfflineOwned();
      await Promise.all(
        keys.filter((k) => k === WHISPER_CACHE || isOwnedLegacyCacheKey(k)).map((k) => safeDeleteBucket(k))
      );
      failedCount += await cleanSharedLegacyShells();
    }
    const stats = await collectCacheStats();
    return { ok: failedCount === 0, failedCount, stats };
  } finally {
    if (affectsOffline) {
      offlineWriteEpoch++;
      lastOfflineClearSeq = cacheWriteSeq;
      offlineClearDepth = Math.max(0, offlineClearDepth - 1);
    }
  }
}

self.addEventListener("message", event => {
  const message = event.data;
  const port = event.ports && event.ports[0];
  if (!port || !message || typeof message.type !== "string") return;

  if (message.type === "lp-cache-stats") {
    event.waitUntil(
      collectCacheStats()
        .then((stats) => port.postMessage({ ok: true, stats }))
        .catch((error) => port.postMessage({ error: (error && error.message) || "Không thể đọc thông số cache." }))
    );
    return;
  }

  if (message.type === "lp-clear-cache") {
    const target = typeof message.target === "string" ? message.target : "all-temp";
    const affectsOffline = target === "offline" || target === "all-caches";
    if (target === "runtime" || target === "all-temp" || target === "all-caches") {
      cacheWriteEpoch++;
      lastClearSeq = cacheWriteSeq;
    }
    if (affectsOffline) {
      offlineClearDepth++;
      offlineWriteEpoch++;
      lastOfflineClearSeq = cacheWriteSeq;
    }
    event.waitUntil(
      (runtimePruneChain = runtimePruneChain.catch(() => {}).then(() => clearCacheTarget(target)))
        .then((res) => port.postMessage({ ok: res.ok, failedCount: res.failedCount, stats: res.stats }))
        .catch((error) => port.postMessage({ ok: false, error: (error && error.message) || "Không thể xóa cache." }))
        .finally(() => {
          if (affectsOffline) offlineClearDepth = Math.max(0, offlineClearDepth - 1);
        })
    );
    return;
  }

  if (message.type === "lp-cancel-offline") {
    if (typeof message.jobId === "string" && message.jobId.trim()) {
      markOfflineJobCancelled(message.jobId);
    }
    port.postMessage({ ok: true });
    return;
  }

  if (["lp-status-urls", "lp-download-urls", "lp-delete-urls"].includes(message.type)) {
    const rawUrls = Array.isArray(message.urls) ? message.urls : [];
    const normalized = normalizeOfflineUrls(rawUrls);
    if (!normalized.length) {
      return port.postMessage({ error: "Danh sách tệp ngoại tuyến trống hoặc không hợp lệ." });
    }
    if (message.type === "lp-status-urls") {
      event.waitUntil(
        statusUrls(normalized)
          .then((res) => port.postMessage(res))
          .catch((error) => port.postMessage({ error: (error && error.message) || "Không thể kiểm tra gói ngoại tuyến." }))
      );
      return;
    }
    if (message.type === "lp-delete-urls") {
      event.waitUntil(
        deleteUrls(normalized)
          .then((res) => port.postMessage(res))
          .catch((error) => port.postMessage({ error: (error && error.message) || "Không thể xóa gói ngoại tuyến." }))
      );
      return;
    }
    if (offlineClearDepth > 0) {
      return port.postMessage({ error: "Bộ nhớ đệm đang được dọn, vui lòng thử lại." });
    }
    const packEpoch = offlineWriteEpoch;
    event.waitUntil(
      downloadUrlsBatch(normalized, {
        skipCached: message.skipCached !== false,
        concurrency: message.concurrency || 6,
        jobId: message.jobId || "",
        allowPartialFailures: Boolean(message.allowPartialFailures),
        packEpoch,
        onProgress: (prog) => port.postMessage(prog)
      })
        .then((res) => port.postMessage(res))
        .catch((error) => port.postMessage({ error: (error && error.message) || "Không thể tải gói ngoại tuyến." }))
    );
    return;
  }

  if (typeof message.pack !== "string"
      || !["lp-download-offline", "lp-status-offline", "lp-delete-offline"].includes(message.type)) return;

  if (message.type === "lp-download-offline" && offlineClearDepth > 0) {
    return port.postMessage({ error: "Bộ nhớ đệm đang được dọn, vui lòng thử lại." });
  }
  const packEpoch = offlineWriteEpoch;
  const packName = message.pack;

  event.waitUntil((async () => {
    const isStatus = message.type === "lp-status-offline";
    const isDelete = message.type === "lp-delete-offline";
    const files = await resolvePackUrls(packName, !isStatus && !isDelete);
    if (!files.length) {
      if (isStatus && isAudioPackName(packName)) {
        port.postMessage({ ready: false, cached: 0, total: 0, bytes: 0 });
        return;
      }
      port.postMessage({ error: "Gói tài liệu không tồn tại." });
      return;
    }
    if (isStatus) {
      const res = await statusUrls(files);
      port.postMessage(res);
      return;
    }
    if (isDelete) {
      const res = await deleteUrls(files);
      port.postMessage(res);
      return;
    }
    const defaultSkip = isAudioPackName(packName) ? (message.skipCached !== false) : Boolean(message.skipCached);
    const res = await downloadUrlsBatch(files, {
      skipCached: defaultSkip,
      concurrency: message.concurrency || 6,
      jobId: message.jobId || "",
      allowPartialFailures: message.allowPartialFailures !== undefined ? Boolean(message.allowPartialFailures) : isCrossOriginAudioPack(packName),
      packEpoch,
      onProgress: (prog) => port.postMessage(prog)
    });
    port.postMessage(res);
  })().catch((error) => port.postMessage({ error: (error && error.message) || "Không thể tải gói ngoại tuyến." })));
});

async function mediaRange(request, range) {
  const parsed = /^bytes=(\d*)-(\d*)$/i.exec(range.trim());
  if (!parsed || (!parsed[1] && !parsed[2])) return fetch(request);
  const cached = await matchCanonical(request);
  if (!cached || cached.status !== 200) return fetch(request);
  const audio = await cached.blob();
  const size = audio.size;
  const start = parsed[1] ? Number(parsed[1]) : Math.max(0, size - Number(parsed[2]));
  const end = parsed[1] && parsed[2] ? Math.min(size - 1, Number(parsed[2])) : size - 1;
  if (start >= size || start > end) {
    return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + size } });
  }
  return new Response(audio.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": cached.headers.get("Content-Type") || "application/octet-stream",
      "Content-Range": "bytes " + start + "-" + end + "/" + size,
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes"
    }
  });
}

const swrLastCheck = new Map();
const SWR_COOLDOWN_MS = 60 * 1000;

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    if (isAllowedCrossOriginAudioUrl(url)) {
      const range = request.headers.get("range");
      if (range) {
        event.respondWith(mediaRange(request, range));
        return;
      }
      event.respondWith((async () => {
        const key = canonicalCacheKey(request.url);
        const offline = await caches.open(OFFLINE_CACHE);
        const cached = await offline.match(key);
        if (cached) return cached;
        try {
          return await fetch(request);
        } catch (e) {
          return Response.error();
        }
      })());
      return;
    }
    if (request.headers.has("range") || !whisperRuntimeUrl(url)) return;
    event.respondWith(caches.open(WHISPER_CACHE).then(async cache => {
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok && response.status === 200) await cache.put(request, response.clone()).catch(() => {});
      return response;
    }));
    return;
  }
  if (url.pathname.endsWith("/sw.js")) return;
  const range = request.headers.get("range");
  if (range) {
    event.respondWith(mediaRange(request, range));
    return;
  }

  const isMedia = ["audio", "video", "image", "font"].includes(request.destination) ||
    /\.(mp3|m4a|aac|wav|ogg|mp4|webm|jpg|jpeg|png|gif|ico|avif|webp|pdf|svg|woff2?|ttf|otf|bcmap|pfb)$/i.test(url.pathname);
  const reqEpoch = cacheWriteEpoch;
  const reqOfflineEpoch = offlineWriteEpoch;
  const reqSeq = ++cacheWriteSeq;
  let runtimeWrite;
  const fetchAndStore = async () => {
    const writeToken = beginCanonicalWrite(request.url, reqEpoch, reqSeq);
    const response = await fetch(request, { cache: "no-cache", redirect: "follow" });
    runtimeWrite = storeCanonical(response.url || request.url, response, writeToken);
    if (response.redirected && request.mode === "navigate" && response.url !== request.url) {
      const targetUrl = new URL(response.url);
      if (targetUrl.origin === self.location.origin) return Response.redirect(response.url, 302);
    }
    return response;
  };
  const key = canonicalCacheKey(request.url);
  const offline = caches.open(OFFLINE_CACHE);
  const downloaded = offline.then(cache => cache.match(key));
  const refresh = downloaded.then(async cached => {
    if (!cached || isStaticAudioUrl(key) || !isOfflineCacheStale(cached)) return;
    try {
      const refreshToken = beginCanonicalWrite(key, reqEpoch, reqSeq);
      const offlineToken = beginOfflineWrite(key, reqOfflineEpoch, reqSeq);
      const updated = await fetch(request, { cache: "no-cache", redirect: "follow" });
      if (updated.ok && updated.status === 200) {
        if (getCoreAssetKeys().has(key)) runtimeWrite = storeCanonical(key, updated, refreshToken);
        await storeOfflineCanonical(key, updated, offlineToken);
      }
    } catch (error) {}
  }).catch(() => {});
  let backgroundRefresh;
  const reply = downloaded.then(async cached => {
    if (cached) {
      if (!getCoreAssetKeys().has(key)) return cached;
      // Prefer the current app shell after an update while retaining downloaded lesson data.
      const core = await caches.open(CACHE_NAME);
      return await core.match(key) || cached;
    }
    const hit = await matchCanonical(request);
    if (hit) {
      const now = Date.now();
      if (!isMedia && now - (swrLastCheck.get(key) || 0) >= SWR_COOLDOWN_MS) {
        swrLastCheck.delete(key);
        swrLastCheck.set(key, now);
        if (swrLastCheck.size > 300) swrLastCheck.delete(swrLastCheck.keys().next().value);
        backgroundRefresh = fetchAndStore().catch(() => {});
      }
      return hit;
    }
    try { return await fetchAndStore(); }
    catch (error) {
      return Response.error();
    }
  });
  event.respondWith(reply);
  event.waitUntil(Promise.all([refresh, reply.catch(() => {})]).then(() => backgroundRefresh).then(() => runtimeWrite).catch(() => {}));
});
