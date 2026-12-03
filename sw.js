const CACHE_NAME = "linguapath-cache-v167";
const OFFLINE_CACHE = "linguapath-offline-packs-v1";
const WHISPER_CACHE = "lp-whisper-runtime-v1";
const MAX_RUNTIME_ENTRIES = 220;
const OFFLINE_TTL_MS = 24 * 60 * 60 * 1000;
const INSTALL_BATCH_SIZE = 6;
const CORE_ASSETS = [
  "./index.html",
  "./assets/s4-ui.css",
  "./assets/s4-ui.js",
  "./assets/lp-ipa-audio.js",
  "./assets/lp-ai-verifier.js",
  "./assets/lp-ai-coach.js",
  "./assets/s4-word-dict.js",
  "./assets/s4-word-roots-data.js",
  "./assets/lp-vocab-collector.js",
  "./assets/lp-library-db.js",
  "./assets/lp-library-parsers.js",
  "./library/index.html",
  "./library/library.css",
  "./library/library.js",
  "./assets/s4-search-engine.js",
  "./assets/s4-global-search.js",
  "./assets/s4-lesson-search-data.js",
  "./assets/s4-offline.js",
  "./assets/s4-whisper.js",
  "./assets/s4-whisper-worker.js",
  "./assets/s4-core.wasm",
  "./assets/s4-audio-worker.js",
  "./auth.js",
  "./assets/s4-vocab-engine.js",
  "./assets/s4-practice-zone.js",
  "./assets/ghibli/ghibli-theme.css",
  "./assets/ghibli/ghibli-theme.js",
  "./assets/ghibli/ghibli_bg.jpg",
  "./assets/ghibli/ghibli_study_banner.jpg",
  "./assets/linguapath-sakura-icon.png",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./ielts/roadmap/index.html",
  "./ielts/roadmap/roadmap_data.js",
  "./ielts/roadmap/roadmap.js",
  "./ielts/foundation/index.html",
  "./ielts/vocab/index.html",
  "./ielts/grammar/index.html",
  "./ielts/listening/index.html",
  "./ielts/reading/index.html",
  "./ielts/writing/index.html",
  "./ielts/writing/writing.css",
  "./ielts/writing/writing_parser.js",
  "./ielts/writing/writing.js",
  "./ielts/writing/data/writing_manifest.js",
  "./ielts/speaking/index.html",
  "./ielts/speaking/speaking.css",
  "./ielts/speaking/speaking_parser.js",
  "./ielts/speaking/speaking.js",
  "./tedtalks/index.html",
  "./hsk/index.html",
  "./hsk/roadmap/index.html",
  "./hsk/roadmap/roadmap_data.js",
  "./hsk/roadmap/roadmap.js",
  "./hsk/hsk-tts.js",
  "./hsk/hsk-lecture-audio.js",
  "./hsk/hsk-lectures-modal.js",
  "./hsk/hanzi-writer.min.js",
  "./hsk/lessons/index.html",
  "./ielts/reading/data/reading_practice_catalog.js",
  "./hsk/vocab/index.html",
  "./hsk/vocab/hsk-shooter.js",
  "./hsk/grammar/index.html",
  "./hsk/writing/index.html",
  "./hsk/listening/index.html",
  "./hsk/reading/index.html",
  "./hsk/speaking/index.html",
  "./hsk/mock/index.html",
  "./toeic/index.html",
  "./toeic/toeic-lectures-modal.js",
  "./toeic/roadmap/index.html",
  "./toeic/roadmap/roadmap_data.js",
  "./toeic/roadmap/roadmap.js",
  "./toeic/vocab/index.html",
  "./toeic/vocab/data/vocab_manifest.js",
  "./toeic/grammar/index.html",
  "./toeic/listening/index.html",
  "./toeic/listening/data/listening_manifest.js",
  "./toeic/reading/index.html",
  "./toeic/reading/data/reading_manifest.js",
  "./toeic/mock/index.html",
  "./toeic/mock/data/mock_catalog.js",
  "./toeic/speaking-writing/index.html",
  "./toeic/speaking-writing/data/sw_manifest.js"
];

const OFFLINE_PACKS = {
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
  speaking: [
    "./ielts/speaking/index.html", "./ielts/speaking/speaking_data.js", "./ielts/speaking/speaking_toolkit_data.js",
    "./ielts/speaking/speaking.js", "./ielts/speaking/speaking_parser.js", "./ielts/speaking/speaking.css"
  ],
  ted: ["./tedtalks/index.html", "./tedtalks/data/manifest.js", "./tedtalks/tedtalks_data.js"],
  toeic: [
    "./toeic/index.html", "./toeic/toeic-lectures-modal.js",
    "./toeic/roadmap/index.html", "./toeic/roadmap/roadmap_data.js", "./toeic/roadmap/roadmap.js",
    "./toeic/vocab/index.html", "./toeic/vocab/data/vocab_manifest.js",
    "./toeic/vocab/data/confusables_data.js",
    "./toeic/vocab/data/vocab_u_1.js", "./toeic/vocab/data/vocab_u_2.js",
    "./toeic/vocab/data/vocab_u_3.js", "./toeic/vocab/data/vocab_u_4.js",
    "./toeic/vocab/media/u2_entertainment.svg", "./toeic/vocab/media/u2_health.svg",
    "./toeic/vocab/media/u3_business_comm.svg", "./toeic/vocab/media/u3_confusables.svg",
    "./toeic/vocab/media/u4_finance_law.svg", "./toeic/vocab/media/u4_sw_academic.svg",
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

async function matchCanonical(request) {
  const key = canonicalCacheKey(request.url);
  const direct = await caches.match(key);
  if (direct) return direct;

  const u = new URL(request.url);
  if (!u.pathname.endsWith("/") && !/\.[^/]+$/.test(u.pathname)) {
    const dirHit = await caches.match(u.origin + u.pathname + "/index.html");
    if (dirHit) return dirHit;
  }
  return caches.match(request, { ignoreSearch: true });
}

let coreAssetKeySet = null;
function getCoreAssetKeys() {
  if (!coreAssetKeySet) {
    coreAssetKeySet = new Set(CORE_ASSETS.map((asset) => canonicalCacheKey(asset)));
  }
  return coreAssetKeySet;
}

let runtimePruneChain = Promise.resolve();
async function pruneRuntimeCache(cache) {
  const keys = await cache.keys();
  const coreKeys = getCoreAssetKeys();
  const runtimeKeys = keys.filter((req) => !coreKeys.has(canonicalCacheKey(req.url)));
  const excess = runtimeKeys.length - MAX_RUNTIME_ENTRIES;
  if (excess <= 0) return;
  for (let i = 0; i < excess; i++) {
    await cache.delete(runtimeKeys[i]);
  }
}

function storeCanonical(rawUrl, response) {
  if (!response || !response.ok || response.status !== 200) return;
  const clone = response.clone();
  const key = canonicalCacheKey(rawUrl);
  const coreKeys = getCoreAssetKeys();
  runtimePruneChain = runtimePruneChain
    .then(async () => {
      const cache = await caches.open(CACHE_NAME);
      if (!coreKeys.has(key)) {
        await cache.delete(key).catch(() => {});
      }
      await cache.put(key, clone);
      await pruneRuntimeCache(cache);
    })
    .catch(() => {});
}

async function withOfflineTimestamp(response) {
  const headers = new Headers(response.headers);
  headers.set("X-LP-Cached-At", String(Date.now()));
  const body = await response.arrayBuffer();
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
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

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(CACHE_NAME);
        for (let i = 0; i < CORE_ASSETS.length; i += INSTALL_BATCH_SIZE) {
          const batch = CORE_ASSETS.slice(i, i + INSTALL_BATCH_SIZE);
          await Promise.allSettled(
            batch.map((asset) =>
              fetch(asset, { cache: "no-cache" }).then((resp) => {
                if (resp && resp.ok && resp.status === 200) {
                  return cache.put(canonicalCacheKey(asset), resp);
                }
              })
            )
          );
        }
      } catch (error) {}
    })()
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== OFFLINE_CACHE && k !== "transformers-cache" && !k.startsWith("lp-whisper-"))
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

function whisperRuntimeUrl(url) {
  return ((url.hostname === "cdn.jsdelivr.net" && url.pathname.startsWith("/npm/@xenova/transformers@2.17.2/dist/"))
    || (url.hostname === "unpkg.com" && url.pathname.startsWith("/@xenova/transformers@2.17.2/dist/"))
    || (url.hostname === "huggingface.co" && url.pathname.startsWith("/Xenova/whisper-tiny.en/resolve/")));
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

self.addEventListener("message", event => {
  const message = event.data;
  const port = event.ports[0];
  if (!port || !message || typeof message.pack !== "string"
      || !["lp-download-offline", "lp-status-offline"].includes(message.type)) return;
  const files = assetPaths(message.pack);
  if (!files.length) return port.postMessage({ error: "Gói tài liệu không tồn tại." });

  event.waitUntil(caches.open(OFFLINE_CACHE).then(async cache => {
    if (message.type === "lp-status-offline") {
      const matches = await Promise.all(files.map(path => cache.match(canonicalCacheKey(path))));
      port.postMessage({ ready: matches.every(Boolean) });
      return;
    }
    let done = 0;
    for (const path of files) {
      const url = canonicalCacheKey(path);
      const response = await fetch(url, { cache: "no-cache" });
      if (!response.ok || response.status !== 200) throw new Error("Không tải được " + path);
      await cache.put(url, await withOfflineTimestamp(response));
      port.postMessage({ done: ++done, total: files.length });
    }
    port.postMessage({ ready: true });
  }).catch(error => port.postMessage({ error: error.message || "Không thể tải gói ngoại tuyến." })));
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

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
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

  const isMedia = /\.(mp3|m4a|mp4|webm|jpg|jpeg|png|avif|webp|pdf|svg|woff2?)$/i.test(url.pathname);
  const fetchAndStore = async () => {
    const response = await fetch(request, { cache: "no-cache", redirect: "follow" });
    storeCanonical(response.url || request.url, response);
    if (response.redirected && request.mode === "navigate" && response.url !== request.url) {
      const targetUrl = new URL(response.url);
      if (targetUrl.origin === self.location.origin) return Response.redirect(response.url, 302);
    }
    return response;
  };
  const downloaded = caches.open(OFFLINE_CACHE).then(cache => cache.match(canonicalCacheKey(request.url)));
  const refresh = downloaded.then(async cached => {
    if (!cached || !isOfflineCacheStale(cached)) return;
    try {
      const updated = await fetch(request, { cache: "no-cache", redirect: "follow" });
      if (updated.ok && updated.status === 200) {
        const cache = await caches.open(OFFLINE_CACHE);
        const key = canonicalCacheKey(request.url);
        await cache.put(key, await withOfflineTimestamp(updated));
      }
    } catch (error) {}
  }).catch(() => {});
  event.waitUntil(refresh);
  event.respondWith(downloaded.then(async cached => {
    if (cached) {
      // Prefer the current app shell after an update while retaining downloaded lesson data.
      const core = await caches.open(CACHE_NAME);
      return await core.match(canonicalCacheKey(request.url)) || cached;
    }
    if (isMedia) return await matchCanonical(request) || fetchAndStore();
    try { return await fetchAndStore(); }
    catch (error) {
      return await matchCanonical(request) || Response.error();
    }
  }));
});
