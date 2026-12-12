/**
 * LinguaPath — Unified Bidirectional Word Dictionary & Root Analyzer (S4Dict v2.0)
 * - Supports English (IELTS / TOEIC / Listening / Reading / Speaking) with Latin/Greek Roots,
 *   Vietnamese translation, Academic/Business Context, Bilingual Examples, UK/US Audio,
 *   and an optional toggleable Cross-Learning HSK bridge (EN -> ZH).
 * - Supports HSK (Chinese) in English-First mode: shows clickable English equivalent chips
 *   (linking seamlessly to the English Root Dictionary), Chinese-English examples,
 *   Hanzi character/radical decomposition (214 Radicals), and collapsible Vietnamese gloss.
 * - Lazy-loaded offline datasets, persistent dictionary cache and contextual AI lookup.
 */
(function (global) {
  "use strict";

  const SITE_ROOT = (function () {
    try {
      const cs = document.currentScript;
      if (cs && cs.src) return new URL("../", cs.src).href;
      const found = document.querySelector('script[src*="s4-word-dict.js"]');
      if (found && found.src) return new URL("../", found.src).href;
      const p = String((global.location && global.location.pathname) || "");
      if (/\/(ielts|toeic|hsk)\/[^/]+\//i.test(p)) return new URL("../../", global.location.href).href;
      if (/\/(ielts|toeic|hsk|tedtalks|library)\//i.test(p)) return new URL("../", global.location.href).href;
    } catch (e) {}
    return "./";
  })();

  const KEYS = {
    crossHsk: "lp_dict_cross_hsk_v1",       // default false on EN pages (user toggleable)
    hskEnFirst: "lp_dict_hsk_en_first_v1",  // default true on HSK pages
    exTap: "lp_dict_example_tap_v1",        // default true (tap words in examples)
    cache: "lp_word_dict_cache_v1",         // LRU cache (max 200 entries)
    recent: "lp_dict_recent_v1",            // Lightweight recent lookup index (max 100)
    geminiKey: "lp_speaking_gemini_key_v1"
  };

  const CACHE_MAX = 200;
  const RECENT_MAX = 100;
  const loadedScripts = Object.create(null);
  const loadedEnChunks = Object.create(null);

  // State
  let isOpen = false;
  let recentViewOpen = false;
  let recentFilterText = "";
  let currentEntry = null; // { term, opts }
  let lastResolvedPayload = null;
  let onDeepLookup = null;
  let historyStack = [];
  let renderToken = 0;
  let releaseFocus = null;
  let escBound = false;
  let aiDictPromise = null;
  let aiDictState = null;

  // ---------------------------------------------------------------------------
  // 1. Storage & Preferences
  // ---------------------------------------------------------------------------
  function getBoolPref(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      if (v === null) return fallback;
      return v === "1" || v === "true";
    } catch (e) {
      return fallback;
    }
  }
  function setBoolPref(key, val) {
    try { localStorage.setItem(key, val ? "1" : "0"); } catch (e) {}
  }
  function loadCache() {
    try {
      const raw = localStorage.getItem(KEYS.cache);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  }
  function saveCacheEntry(key, val) {
    try {
      const map = loadCache();
      map[key] = Object.assign({}, val, { _ts: Date.now() });
      const keys = Object.keys(map);
      if (keys.length > CACHE_MAX) {
        keys.sort((a, b) => (map[a]._ts || 0) - (map[b]._ts || 0));
        keys.slice(0, keys.length - CACHE_MAX).forEach(k => { delete map[k]; });
      }
      localStorage.setItem(KEYS.cache, JSON.stringify(map));
    } catch (e) {}
  }

  function loadRecentTerms() {
    try {
      const raw = localStorage.getItem(KEYS.recent);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter(x => x && x.term) : [];
    } catch (e) {
      return [];
    }
  }

  function updateRecentButtonUi() {
    const btn = document.getElementById("lpDictRecentBtn");
    const cnt = document.getElementById("lpDictRecentCount");
    const list = loadRecentTerms();
    if (cnt) cnt.textContent = String(list.length);
    if (btn) {
      btn.classList.toggle("is-active", recentViewOpen);
      btn.setAttribute("aria-expanded", recentViewOpen ? "true" : "false");
    }
  }

  function recordRecentTerm(item) {
    if (!item || !item.term) return;
    const term = stripPosTag(String(item.term || "")).trim() || String(item.term || "").trim();
    if (!term || term.length > 80) return;
    const lang = item.lang === "zh" ? "zh" : "en";
    const id = lang + ":" + term.toLowerCase();
    try {
      let list = loadRecentTerms().filter(x => x && x.id !== id);
      list.unshift({
        id: id,
        term: term,
        lang: lang,
        pos: String(item.pos || "").trim().slice(0, 24),
        vi: String(item.vi || "").trim().slice(0, 96),
        ts: Date.now()
      });
      if (list.length > RECENT_MAX) list = list.slice(0, RECENT_MAX);
      localStorage.setItem(KEYS.recent, JSON.stringify(list));
      updateRecentButtonUi();
    } catch (e) {
      try {
        const trimmed = loadRecentTerms().slice(0, 40);
        localStorage.setItem(KEYS.recent, JSON.stringify(trimmed));
      } catch (e2) {}
    }
  }

  function clearRecentTerms() {
    try { localStorage.removeItem(KEYS.recent); } catch (e) {}
    updateRecentButtonUi();
  }
  let cacheDb;
  function openCacheDb() {
    if (!cacheDb) {
      cacheDb = new Promise((resolve, reject) => {
        const req = global.indexedDB.open("lp_dict_cache_v2", 1);
        let abandoned = false;
        req.onupgradeneeded = () => {
          if (!req.result.objectStoreNames.contains("entries")) req.result.createObjectStore("entries");
        };
        req.onblocked = req.onerror = () => {
          abandoned = true;
          reject(new Error("Dictionary cache unavailable"));
        };
        req.onsuccess = () => {
          const db = req.result;
          if (abandoned) { db.close(); return; }
          db.onversionchange = () => { db.close(); cacheDb = null; };
          resolve(db);
        };
      }).catch(() => null);
    }
    return cacheDb;
  }

  async function idbGet(key) {
    try {
      const db = await openCacheDb();
      if (db) {
        const hit = await new Promise((resolve, reject) => {
          const req = db.transaction("entries").objectStore("entries").get(key);
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        });
        if (hit) return hit;
      }
    } catch (e) {}
    const fallback = loadCache()[key];
    if (fallback) saveCacheEntry(key, fallback);
    return fallback || null;
  }

  async function idbSet(key, val) {
    saveCacheEntry(key, val);
    try {
      const db = await openCacheDb();
      if (db) await new Promise((resolve, reject) => {
        const tx = db.transaction("entries", "readwrite");
        tx.oncomplete = resolve;
        tx.onerror = tx.onabort = () => reject(tx.error);
        tx.objectStore("entries").put(val, key);
      });
    } catch (e) {}
  }

  function hashCtxKey(selection, contextSentence, lang) {
    const input = JSON.stringify([selection, contextSentence || "", lang]);
    let hash = 5381;
    let second = 2166136261;
    for (let i = 0; i < input.length; i++) {
      hash = Math.imul(hash, 33) ^ input.charCodeAt(i);
      second = Math.imul(second ^ input.charCodeAt(i), 16777619);
    }
    return (hash >>> 0).toString(36) + "-" + (second >>> 0).toString(36);
  }

  function getGeminiKey() {
    try {
      const s = sessionStorage.getItem(KEYS.geminiKey);
      if (s && s.trim()) return s.trim();
      const l = localStorage.getItem(KEYS.geminiKey);
      return l && l.trim() ? l.trim() : "";
    } catch (e) {
      return "";
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Lazy Script Loader (Zero Startup RAM Overhead)
  // ---------------------------------------------------------------------------
  function loadScriptOnce(relPath, globalCheck, timeoutMs) {
    if (globalCheck && global[globalCheck]) return Promise.resolve(true);
    if (loadedScripts[relPath]) return loadedScripts[relPath];
    const waitMs = timeoutMs || 6000;
    loadedScripts[relPath] = new Promise(resolve => {
      let settled = false;
      let timer = null;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        if (timer) { clearTimeout(timer); timer = null; }
        const ready = !!ok && (!globalCheck || !!global[globalCheck]);
        if (!ready) delete loadedScripts[relPath];
        resolve(ready);
      };
      try {
        const url = new URL(relPath, SITE_ROOT).href;
        const s = document.createElement("script");
        s.src = url;
        s.async = true;
        s.onload = () => done(true);
        s.onerror = () => {
          try { s.remove(); } catch (e) {}
          done(false);
        };
        timer = setTimeout(() => {
          const hasGlobal = !!(globalCheck && global[globalCheck]);
          if (!hasGlobal) { try { s.remove(); } catch (e) {} }
          done(hasGlobal);
        }, waitMs);
        document.head.appendChild(s);
      } catch (e) {
        done(false);
      }
    });
    return loadedScripts[relPath];
  }

  function ensureRootsLoaded() {
    return loadScriptOnce("assets/s4-word-roots-data.js?v=1", "LP_WORD_ROOTS_DATA", 8000);
  }
  function getEnChunkBucket(term) {
    const k = normEn(term);
    if (!k) return "";
    const ch = k.charAt(0).toLowerCase();
    return /^[a-z]$/.test(ch) ? ch : "other";
  }
  function mergeEnChunk(chunk) {
    if (!chunk || typeof chunk !== "object") return false;
    if (chunk.main && typeof chunk.main === "object") {
      global.LP_DICT_LOCAL_INDEX = Object.assign(global.LP_DICT_LOCAL_INDEX || Object.create(null), chunk.main);
    }
    if (chunk.gloss && typeof chunk.gloss === "object") {
      const g = global.LP_VOCAB_EXPANDED_GLOSS || (global.LP_VOCAB_EXPANDED_GLOSS = { words: Object.create(null), collocs: Object.create(null) });
      if (!g.words) g.words = Object.create(null);
      if (!g.collocs) g.collocs = Object.create(null);
      if (chunk.gloss.words && typeof chunk.gloss.words === "object") Object.assign(g.words, chunk.gloss.words);
      if (chunk.gloss.collocs && typeof chunk.gloss.collocs === "object") Object.assign(g.collocs, chunk.gloss.collocs);
    }
    if (chunk.speaking && typeof chunk.speaking === "object") {
      global.LP_DICT_SPEAKING_FALLBACK = Object.assign(global.LP_DICT_SPEAKING_FALLBACK || Object.create(null), chunk.speaking);
    }
    return true;
  }
  function loadLegacyEnIndex() {
    const tasks = [
      loadScriptOnce("assets/s4-dict-local-index.js?v=1", "LP_DICT_LOCAL_INDEX", 12000)
    ];
    if (global.__LP_EXPANDED_GLOSS_SRC && !global.LP_VOCAB_EXPANDED_GLOSS) {
      tasks.push(loadScriptOnce(global.__LP_EXPANDED_GLOSS_SRC, "LP_VOCAB_EXPANDED_GLOSS", 15000));
    }
    return Promise.all(tasks);
  }
  function ensureEnIndexLoaded(term) {
    const key = normEn(term);
    const bucket = getEnChunkBucket(key);
    if (!bucket) return loadLegacyEnIndex();
    if (loadedEnChunks[bucket]) return loadedEnChunks[bucket];
    const isFileProto = typeof location !== "undefined" && location.protocol === "file:";
    if (isFileProto || typeof fetch !== "function") {
      loadedEnChunks[bucket] = loadLegacyEnIndex();
      return loadedEnChunks[bucket];
    }
    loadedEnChunks[bucket] = (async () => {
      try {
        const url = new URL("assets/dict/en-" + bucket + ".json?v=1", SITE_ROOT).href;
        const res = await fetch(url);
        if (res && res.ok) {
          const chunk = await res.json();
          if (mergeEnChunk(chunk)) return true;
        }
      } catch (e) {}
      if (global.LP_DICT_LOCAL_INDEX && global.LP_DICT_LOCAL_INDEX[key]) return true;
      return loadLegacyEnIndex();
    })();
    return loadedEnChunks[bucket];
  }
  function ensureAiDictLoaded() {
    if (aiDictState) return Promise.resolve(true);
    if (aiDictPromise) return aiDictPromise;
    const isFileProto = typeof location !== "undefined" && location.protocol === "file:";
    if (isFileProto || typeof fetch !== "function") return Promise.resolve(false);
    aiDictPromise = (async () => {
      try {
        const url = new URL("assets/packs/ai-dictionary/ai-dict-gloss.json?v=1", SITE_ROOT).href;
        const res = await fetch(url);
        if (!res || !res.ok) return false;
        const json = await res.json();
        const terms = json && Array.isArray(json.terms) ? json.terms : [];
        const bySlug = Object.create(null);
        const byAlias = Object.create(null);
        const registerAlias = (raw, item) => {
          const k = String(raw || "").trim().toLowerCase().replace(/\s+/g, " ");
          if (k.length >= 2 && !byAlias[k]) byAlias[k] = item;
        };
        for (let i = 0; i < terms.length; i++) {
          const t = terms[i];
          if (!t || !t.slug) continue;
          bySlug[t.slug] = t;
          registerAlias(t.slug, t);
          registerAlias(t.slug.replace(/-/g, " "), t);
          registerAlias(t.enTitle, t);
        }
        for (let i = 0; i < terms.length; i++) {
          const t = terms[i];
          if (!t || !Array.isArray(t.aliases)) continue;
          for (let j = 0; j < t.aliases.length; j++) registerAlias(t.aliases[j], t);
        }
        aiDictState = { meta: json, bySlug, byAlias, terms };
        return true;
      } catch (e) {
        return false;
      }
    })();
    return aiDictPromise;
  }
  function resolveAiTerm(rawTerm) {
    if (!aiDictState) return null;
    const exactLower = String(rawTerm || "").trim().toLowerCase().replace(/\s+/g, " ");
    const cleanLower = stripPosTag(rawTerm).trim().toLowerCase().replace(/\s+/g, " ");
    const normKey = normEn(rawTerm);
    const probes = [];
    const pushProbe = (v) => {
      const s = String(v || "").trim().toLowerCase();
      if (s && probes.indexOf(s) === -1) probes.push(s);
    };
    pushProbe(exactLower);
    pushProbe(cleanLower);
    pushProbe(normKey);
    const cands = lemmaCandidates(normKey);
    for (let i = 0; i < cands.length; i++) {
      pushProbe(cands[i]);
      pushProbe(cands[i].replace(/-/g, " "));
      pushProbe(cands[i].replace(/\s+/g, "-"));
    }
    for (let i = 0; i < probes.length; i++) {
      const p = probes[i];
      if (aiDictState.bySlug[p]) return aiDictState.bySlug[p];
      if (aiDictState.byAlias[p]) return aiDictState.byAlias[p];
    }
    return null;
  }
  function ensureHskBridgeLoaded() {
    return loadScriptOnce("assets/s4-dict-hsk-bridge.js?v=1", "LP_DICT_HSK_BRIDGE", 12000);
  }
  function ensureHskTtsLoaded() {
    return loadScriptOnce("hsk/hsk-tts.js?v=1", "HskTTS");
  }
  function ensureCollectorLoaded() {
    if (global.LPVocabCollector) return;
    loadScriptOnce("assets/lp-vocab-collector.js?v=2", "LPVocabCollector", 5000).then(ready => {
      if (ready && isOpen) refreshSrsBar();
    });
  }

  // ---------------------------------------------------------------------------
  // 3. Vector Icons & HTML Helpers (Zero Emoji — Liquid Glass Standard)
  // ---------------------------------------------------------------------------
  const SVG_PATHS = {
    book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M8 7h6"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    volume: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
    sparkle: '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    quote: '<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/>',
    extLink: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    switchLang: '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>'
  };

  function dIcon(name, size) {
    const sz = size || 15;
    return `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVG_PATHS[name] || SVG_PATHS.book}</svg>`;
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function stripPosTag(raw) {
    return String(raw || "").replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
  }

  function extractInlinePos(raw) {
    const m = String(raw || "").match(/\(([^)]{1,18})\)/);
    return m ? "(" + m[1].trim() + ")" : "";
  }

  function normEn(raw) {
    return stripPosTag(raw).toLowerCase().replace(/^[^a-z0-9']+|[^a-z0-9']+$/gi, "").replace(/\s+/g, " ").trim();
  }

  function hasHanzi(str) {
    return /[\u4e00-\u9fff]/.test(String(str || ""));
  }

  function stripToneMarks(s) {
    return String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/ü/gi, "u")
      .replace(/[^a-z]/gi, "")
      .toLowerCase();
  }

  function lemmaCandidates(word) {
    const k = normEn(word);
    if (!k) return [];
    const out = [k];
    if (k.includes(" ")) return out;
    if (k.endsWith("ies") && k.length > 4) out.push(k.slice(0, -3) + "y");
    if (k.endsWith("ied") && k.length > 4) out.push(k.slice(0, -3) + "y");
    if (k.endsWith("es") && k.length > 4) out.push(k.slice(0, -2), k.slice(0, -1));
    if (k.endsWith("s") && !k.endsWith("ss") && k.length > 3) out.push(k.slice(0, -1));
    if (k.endsWith("ing") && k.length > 5) {
      const st = k.slice(0, -3);
      out.push(st, st + "e");
      if (st.length > 2 && st[st.length - 1] === st[st.length - 2]) out.push(st.slice(0, -1));
    }
    if (k.endsWith("ed") && k.length > 4) {
      const st = k.slice(0, -2);
      out.push(st, st + "e");
      if (st.length > 2 && st[st.length - 1] === st[st.length - 2]) out.push(st.slice(0, -1));
    }
    if (k.endsWith("ly") && k.length > 5) out.push(k.slice(0, -2));
    return Array.from(new Set(out));
  }

  // ---------------------------------------------------------------------------
  // 4. Audio Helpers (English Studio/TTS + Chinese HskTTS)
  // ---------------------------------------------------------------------------
  function speakEn(text, accent) {
    const clean = String(text || "").trim();
    if (!clean) return;
    const lang = accent === "uk" ? "en-GB" : "en-US";
    if (global.S4UI && typeof global.S4UI.playEnglishAudio === "function") {
      global.S4UI.playEnglishAudio({ text: clean, lang: lang });
      return;
    }
    if (global.S4UI && typeof global.S4UI.speakEnglish === "function") {
      global.S4UI.speakEnglish(clean, { lang: lang, rate: 0.95 });
      return;
    }
    if (global.S4UI && typeof global.S4UI.speak === "function") {
      global.S4UI.speak(clean, lang);
      return;
    }
    if (global.S4UI && typeof global.S4UI.stopAllAudio === "function") {
      global.S4UI.stopAllAudio();
    }
    if ("speechSynthesis" in global) {
      try {
        global.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = lang;
        u.rate = 0.95;
        global.speechSynthesis.speak(u);
      } catch (e) {}
    }
  }

  async function speakZh(text, opts) {
    const clean = String(text || "").trim();
    if (!clean) return;
    if (!global.HskTTS) {
      await ensureHskTtsLoaded();
    }
    if (global.HskTTS && typeof global.HskTTS.speak === "function") {
      global.HskTTS.speak(clean, opts || {});
      return;
    }
    if (global.S4UI && typeof global.S4UI.stopAllAudio === "function") {
      global.S4UI.stopAllAudio();
    }
    if ("speechSynthesis" in global) {
      try {
        global.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = "zh-CN";
        u.rate = (opts && opts.rate) ? opts.rate : 0.95;
        global.speechSynthesis.speak(u);
      } catch (e) {}
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Interactive Sentence Tokenizers (Tap-word inside examples!)
  // ---------------------------------------------------------------------------
  const EN_SKIP_TAP = new Set(["the","a","an","is","am","are","was","were","be","to","of","in","on","at","by","for","as","it","he","she","we","they","you","i","my","his","her","our","its","or","and","but","if","so","no","not","do","did","has","had","can","may"]);

  function linkifyEnglishSentence(sentence, highlightTerm) {
    const text = String(sentence || "").trim();
    if (!text) return "";
    const hlLow = normEn(highlightTerm);
    const hlWords = new Set(hlLow.split(/\s+/).filter(w => w.length >= 3));
    return text.split(/([A-Za-z][A-Za-z'-]{1,28})/g).map((match, index) => {
      if (index % 2 === 0) return esc(match);
      const low = match.toLowerCase();
      const isHl = hlLow === low || hlWords.has(low) || (hlLow.length >= 4 && low.startsWith(hlLow));
      if (EN_SKIP_TAP.has(low)) {
        return isHl ? `<mark class="lp-dict-hl">${esc(match)}</mark>` : esc(match);
      }
      return `<button type="button" class="lp-dict-ex-tok${isHl ? " is-hl" : ""}" data-dict-jump="${esc(match)}" data-dict-lang="en">${esc(match)}</button>`;
    }).join("");
  }

  function linkifyChineseSentence(sentence, highlightTerm, bridge) {
    const text = String(sentence || "").trim();
    if (!text) return "";
    const zhMap = (bridge && bridge.zh) || {};
    const out = [];
    let i = 0;
    while (i < text.length) {
      const ch = text[i];
      if (!/[\u4e00-\u9fff]/.test(ch)) {
        out.push(esc(ch));
        i++;
        continue;
      }
      // Exact match target headword first, then greedy match up to 4-char HSK word
      let matched = "";
      if (highlightTerm && highlightTerm.length > 1 && text.startsWith(highlightTerm, i)) {
        matched = highlightTerm;
      } else {
        for (let len = Math.min(4, text.length - i); len >= 1; len--) {
          const sub = text.slice(i, i + len);
          if (zhMap[sub]) { matched = sub; break; }
        }
      }
      const token = matched || ch;
      const isHl = !!highlightTerm && token === highlightTerm;
      out.push(`<button type="button" class="lp-dict-ex-tok is-zh${isHl ? " is-hl" : ""}" data-dict-jump="${esc(token)}" data-dict-lang="zh">${esc(token)}</button>`);
      i += token.length;
    }
    return out.join("");
  }

  // ---------------------------------------------------------------------------
  // 6. Data Lookup Resolvers (EN & HSK Bidirectional)
  // ---------------------------------------------------------------------------
  function lookupInLivePageEnglish(k) {
    // 1. Live IELTS Vocab
    const ielts = global.STUDY4_VOCAB_DATA || global.LINGUAPATH_VOCAB_DATA;
    if (Array.isArray(ielts)) {
      const hit = ielts.find(v => v && normEn(v.word) === k);
      if (hit) {
        const exRaw = Array.isArray(hit.examples) && hit.examples[0] ? String(hit.examples[0]).replace(/<[^>]+>/g, "").trim() : "";
        return {
          pos: hit.pos || "",
          ipa: hit.ipa || "",
          vi: hit.defVi || hit.defRaw || "",
          defEn: hit.defEn || "",
          exEn: exRaw,
          exVi: "",
          domain: "IELTS",
          topic: hit.topic || ""
        };
      }
    }
    // 2. Live TOEIC Vocab
    const chunks = global.__LP_TOEIC_VOCAB_CHUNKS;
    if (chunks && typeof chunks === "object") {
      for (const arr of Object.values(chunks)) {
        if (!Array.isArray(arr)) continue;
        const hit = arr.find(v => v && normEn(v.word) === k);
        if (hit) {
          const exRaw = Array.isArray(hit.examples) && hit.examples[0] ? String(hit.examples[0]).replace(/<[^>]+>/g, "").trim() : "";
          return {
            pos: hit.pos || "",
            ipa: hit.ipa || "",
            vi: hit.defVi || "",
            defEn: hit.defEn || "",
            exEn: exRaw,
            exVi: "",
            ctx: hit.trap ? `Lưu ý bẫy TOEIC: ${hit.trap}` : "",
            domain: "TOEIC",
            topic: hit.topic || ""
          };
        }
      }
    }
    return null;
  }

  function resolveEnglishOffline(rawTerm, opts) {
    const cleanDisplay = stripPosTag(rawTerm);
    const inlinePos = extractInlinePos(rawTerm);
    const key = normEn(rawTerm);
    const cands = lemmaCandidates(key);

    let data = {
      term: cleanDisplay || rawTerm,
      key: key,
      pos: inlinePos,
      ipa: "",
      vi: "",
      defEn: "",
      ctx: "",
      exEn: "",
      exVi: "",
      domain: "",
      source: "none",
      roots: null,
      relatedSyns: [],
      relatedCols: [],
      relatedWf: [],
      aiTerm: resolveAiTerm(cleanDisplay || rawTerm)
    };

    // 1. Roots analysis (offline, instant)
    if (global.LP_WORD_ROOTS_DATA && typeof global.LP_WORD_ROOTS_DATA.analyze === "function") {
      data.roots = global.LP_WORD_ROOTS_DATA.analyze(cleanDisplay);
      if (!data.roots && cands.length > 1) {
        for (let i = 1; i < cands.length; i++) {
          const r = global.LP_WORD_ROOTS_DATA.analyze(cands[i]);
          if (r) { data.roots = r; break; }
        }
      }
    }

    // 2. Step 5 Expanded Gloss (exact match for IELTS synonyms, wordFamily, collocations)
    //    Supports both compact array [pos, ipa, vi, ctx, exEn, exVi, domain?] and object {pos, ipa, vi, ctx, exEn, exVi, domain?}
    const gloss = global.LP_VOCAB_EXPANDED_GLOSS;
    if (gloss) {
      const own = (obj, k) => (obj && Object.prototype.hasOwnProperty.call(obj, k) ? obj[k] : null);
      const gHit = own(gloss.collocs, key) || own(gloss.words, key) ||
        (cands.slice(1).map(c => own(gloss.words, c)).find(Boolean));
      if (gHit) {
        if (Array.isArray(gHit)) {
          data.pos = data.pos || gHit[0] || "";
          data.ipa = gHit[1] || "";
          data.vi = gHit[2] || "";
          data.ctx = gHit[3] || "";
          data.exEn = gHit[4] || "";
          data.exVi = gHit[5] || "";
          data.domain = gHit[6] || "IELTS";
        } else {
          data.pos = data.pos || gHit.pos || "";
          data.ipa = gHit.ipa || "";
          data.vi = gHit.vi || "";
          data.ctx = gHit.ctx || "";
          data.exEn = gHit.exEn || "";
          data.exVi = gHit.exVi || "";
          data.domain = gHit.domain || "IELTS";
        }
        data.source = "gloss";
      }
    }

    // 3. Unified Local Index (a-z chunked offline dictionary) & Live Page Data
    if (!data.vi) {
      const liveHit = lookupInLivePageEnglish(key);
      if (liveHit) {
        data.pos = data.pos || liveHit.pos;
        data.ipa = data.ipa || liveHit.ipa;
        data.vi = liveHit.vi;
        data.defEn = liveHit.defEn || "";
        data.ctx = data.ctx || liveHit.ctx || "";
        data.exEn = data.exEn || liveHit.exEn;
        data.exVi = data.exVi || liveHit.exVi;
        data.domain = liveHit.domain;
        data.source = "local";
      }
    }

    const idx = global.LP_DICT_LOCAL_INDEX;
    if (idx) {
      let row = idx[key];
      let matchedLemma = key;
      if (!row) {
        for (let i = 1; i < cands.length; i++) {
          if (idx[cands[i]]) { row = idx[cands[i]]; matchedLemma = cands[i]; break; }
        }
      }
      if (row) {
        if (!data.pos && row[0]) data.pos = row[0];
        if (!data.ipa && row[1]) data.ipa = row[1];
        if (!data.vi && row[2]) { data.vi = row[2]; data.source = "local"; }
        if (!data.exEn && row[3]) data.exEn = row[3];
        if (!data.exVi && row[4]) data.exVi = row[4];
        if (!data.domain && row[5]) data.domain = row[5];
        if (matchedLemma !== key) data.matchedLemma = matchedLemma;
      }
    }

    if (!data.vi && global.LP_DICT_SPEAKING_FALLBACK) {
      const spk = global.LP_DICT_SPEAKING_FALLBACK;
      let sRow = spk[key];
      let sLemma = key;
      if (!sRow) {
        for (let i = 1; i < cands.length; i++) {
          if (spk[cands[i]]) { sRow = spk[cands[i]]; sLemma = cands[i]; break; }
        }
      }
      if (sRow) {
        if (!data.pos && sRow[0]) data.pos = sRow[0];
        if (!data.ipa && sRow[1]) data.ipa = sRow[1];
        if (!data.vi && sRow[2]) { data.vi = sRow[2]; data.source = "local"; }
        if (!data.exEn && sRow[3]) data.exEn = sRow[3];
        if (!data.exVi && sRow[4]) data.exVi = sRow[4];
        if (!data.domain && sRow[5]) data.domain = sRow[5];
        if (sLemma !== key) data.matchedLemma = sLemma;
      }
    }

    // 4. LocalStorage Online LRU Cache
    if (!data.vi || !data.exEn) {
      const cache = loadCache();
      const cHit = cache["en:" + key];
      if (cHit) {
        if (!data.pos && cHit.pos) data.pos = cHit.pos;
        if (!data.ipa && cHit.ipa) data.ipa = cHit.ipa;
        if (!data.vi && cHit.vi) { data.vi = cHit.vi; data.source = "cache"; }
        if (!data.defEn && cHit.defEn) data.defEn = cHit.defEn;
        if (!data.ctx && cHit.ctx) data.ctx = cHit.ctx;
        if (!data.exEn && cHit.exEn) data.exEn = cHit.exEn;
        if (!data.exVi && cHit.exVi) data.exVi = cHit.exVi;
      }
    }

    // 5. Related Synonyms / Collocations / Word Family from IELTS sidecar if headword exists
    const colMap = global.LINGUAPATH_VOCAB_COLLOCATIONS;
    if (colMap && colMap[key]) {
      data.relatedSyns = (colMap[key].synonyms || []).slice(0, 4);
      data.relatedCols = (colMap[key].collocations || []).slice(0, 3);
      data.relatedWf = (colMap[key].wordFamily || []).slice(0, 4);
    }

    // 6. Synthesize smart pedagogical Context when not explicitly provided
    if (!data.domain && data.aiTerm) {
      data.domain = "AI / Tech";
    }
    if (!data.ctx) {
      const o = opts || {};
      const domLabel = data.domain === "TOEIC"
        ? "Môi trường công sở & thương mại (TOEIC)"
        : (data.domain === "IELTS-S" ? "Văn nói tự nhiên (IELTS Speaking)" : "Học thuật & Viết luận (IELTS Academic)");
      if (o.kind === "syn" && o.parentWord) {
        data.ctx = `Từ đồng nghĩa / Paraphrase thay cho "${o.parentWord}"${o.parentDefVi ? ` (${o.parentDefVi.slice(0, 48)})` : ""} — giúp tránh lặp từ và nâng điểm Lexical Resource.`;
      } else if (o.kind === "wf" && o.parentWord) {
        data.ctx = `Biến thể họ từ (Word Family) của "${o.parentWord}"${data.pos ? ` ở dạng ${data.pos}` : ""} — lưu ý vị trí từ loại trong câu (chủ ngữ / động từ / bổ nghĩa).`;
      } else if (o.kind === "col" && o.parentWord) {
        data.ctx = `Cụm kết hợp tự nhiên (Collocation) đi với "${o.parentWord}" trong ${domLabel} — nên học nguyên cụm thay vì ghép từng từ rời.`;
      } else if (data.domain) {
        data.ctx = `Ngữ cảnh ưu tiên: ${domLabel}.`;
      }
    }

    return data;
  }

  function resolveHskMatchesForEnglish(rawTerm, opts) {
    const bridge = global.LP_DICT_HSK_BRIDGE;
    if (!bridge || !bridge.en2zh || !bridge.zh) return [];
    const key = normEn(rawTerm);
    const cands = lemmaCandidates(key);
    const foundWords = [];
    const seen = new Set();

    function pushHits(arr) {
      if (!Array.isArray(arr)) return;
      for (const zh of arr) {
        if (zh && bridge.zh[zh] && !seen.has(zh) && foundWords.length < 4) {
          seen.add(zh);
          foundWords.push(zh);
        }
      }
    }

    for (const c of cands) pushHits(bridge.en2zh[c]);

    // If multi-word phrase didn't hit directly, try parentWord or strongest keyword
    if (!foundWords.length && opts && opts.parentWord) {
      for (const c of lemmaCandidates(opts.parentWord)) pushHits(bridge.en2zh[c]);
    }
    if (!foundWords.length && key.includes(" ")) {
      const toks = key.split(/\s+/).filter(t => t.length >= 4 && !EN_SKIP_TAP.has(t));
      for (const t of toks) {
        for (const c of lemmaCandidates(t)) pushHits(bridge.en2zh[c]);
        if (foundWords.length >= 3) break;
      }
    }
    // Lightweight substring scan on HSK defEn if still empty (e.g. "research" -> 研究生 / 科研)
    if (!foundWords.length && key.length >= 4 && !key.includes(" ")) {
      const re = new RegExp("\\b" + key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
      const scored = [];
      for (const zh of Object.keys(bridge.zh)) {
        const rec = bridge.zh[zh];
        if (rec[6] && re.test(rec[6])) {
          const lv = rec[1] === "3m" ? 7 : Number(rec[1] || 7);
          scored.push({ zh, lv });
          if (scored.length >= 24) break;
        }
      }
      scored.sort((a, b) => a.lv - b.lv || a.zh.length - b.zh.length);
      pushHits(scored.map(x => x.zh));
    }

    return foundWords.map(zh => {
      const rec = bridge.zh[zh];
      return {
        word: zh,
        pinyin: rec[0],
        level: rec[1],
        hanViet: rec[4],
        defEn: String(rec[6] || "").split(";").slice(0, 2).join("; "),
        defVi: rec[7] || ""
      };
    });
  }

  function extractClickableEnglishChips(defEn) {
    const raw = String(defEn || "");
    const chips = [];
    const seen = new Set();
    const enIdx = global.LP_DICT_LOCAL_INDEX || {};

    raw.split(/[;]/).forEach(seg => {
      seg.split(/[,/]/).forEach(part => {
        const cleaned = part
          .replace(/\([^)]*\)/g, " ")
          .replace(/\[[^\]]*\]/g, " ")
          .trim()
          .replace(/^to\s+(be\s+)?/i, "")
          .replace(/^a\s+|^an\s+|^the\s+/i, "")
          .replace(/[^a-zA-Z\s'-]/g, " ")
          .replace(/\s+/g, " ")
          .trim();
        const low = cleaned.toLowerCase();
        if (!cleaned || low.length < 2 || low.length > 32 || seen.has(low)) return;
        if (cleaned.split(" ").length > 3) return;
        if (EN_SKIP_TAP.has(low)) return;
        seen.add(low);
        const idxHit = enIdx[low] || lemmaCandidates(low).map(c => enIdx[c]).find(Boolean);
        const domain = idxHit ? idxHit[5] : "";
        chips.push({ label: cleaned, key: low, domain });
      });
    });
    return chips.slice(0, 8);
  }

  function resolveHskOffline(rawTerm, opts) {
    const bridge = global.LP_DICT_HSK_BRIDGE || { zh: {}, charMap: {}, rad214: {} };
    const term = String(rawTerm || "").trim();
    if (!term) return null;

    let zhKey = term;
    if (hasHanzi(term) && /\s/.test(term) && bridge.zh?.[term.replace(/\s+/g, "")]) {
      zhKey = term.replace(/\s+/g, "");
    }
    let rec = bridge.zh && Object.prototype.hasOwnProperty.call(bridge.zh, zhKey) ? bridge.zh[zhKey] : null;
    let homophones = [];

    // If user typed Pinyin or English in HSK mode, attempt clean match
    if (!rec && /^[\p{Script=Latin}\p{M}1-5\s'-]+$/u.test(term)) {
      const pyClean = stripToneMarks(term);
      if (pyClean) {
        for (const [word, row] of Object.entries(bridge.zh || {})) {
          if (stripToneMarks(row[0]) === pyClean) {
            homophones.push({ word, pinyin: row[0], level: row[1], defVi: row[7], defEn: row[6] });
          }
        }
        const rank = level => Number(level) || (level === "3m" ? 7 : 8);
        homophones.sort((a, b) => rank(a.level) - rank(b.level) || a.word.length - b.word.length);
        homophones = homophones.slice(0, 10);
        if (homophones.length) {
          zhKey = homophones[0].word;
          rec = bridge.zh[zhKey];
        }
      }
    }

    // If single char isn't in zhMap directly, build from charMap + compounds!
    if (!rec && term.length === 1 && bridge.charMap && bridge.charMap[term]) {
      const cm = bridge.charMap[term];
      const rad = cm[1] && bridge.rad214 ? bridge.rad214[cm[1]] : null;
      return {
        word: term,
        trad: "",
        pinyin: cm[0] || "",
        level: "",
        hsk3: 0,
        radical: cm[1] || "",
        radicalInfo: rad,
        hanViet: cm[2] || "",
        pos: "Hán tự đơn",
        defEn: cm[3] || "",
        defVi: "",
        exZ: "", exP: "", exE: "", exV: "",
        enChips: extractClickableEnglishChips(cm[3] || ""),
        chars: [{
          ch: term,
          pinyin: cm[0] || "",
          radical: cm[1] || "",
          radInfo: rad,
          hanViet: cm[2] || "",
          shortDef: cm[3] || "",
          compounds: cm[4] || []
        }]
      };
    }

    // Fallback to live HSK entry if passed directly via opts
    if (!rec && opts && opts.hskEntry) {
      const w = opts.hskEntry;
      const ex = w.ex || {};
      rec = [w.pinyin || "", w.level || "", w.hsk3 || 0, w.radical || "", w.hanViet || "", w.pos || "", w.defEn || "", w.defVi || "", ex.z || "", ex.p || "", ex.e || "", ex.v || "", w.trad && w.trad !== w.word ? w.trad : ""];
      zhKey = w.word || term;
    }

    if (!rec) return null;

    // Decompose every Hanzi character in the word
    const charList = Array.from(new Set([...zhKey].filter(ch => /[\u4e00-\u9fff]/.test(ch))));
    const chars = charList.map(ch => {
      const cm = bridge.charMap && bridge.charMap[ch];
      const chRad = (cm && cm[1]) || (zhKey.length === 1 ? rec[3] : "");
      const radInfo = chRad && bridge.rad214 ? bridge.rad214[chRad] : null;
      return {
        ch,
        pinyin: cm ? cm[0] : (zhKey.length === 1 ? rec[0] : ""),
        radical: chRad,
        radInfo: radInfo,
        hanViet: cm ? cm[2] : (zhKey.length === 1 ? rec[4] : ""),
        shortDef: cm ? cm[3] : "",
        compounds: cm ? (cm[4] || []).filter(c => c !== zhKey).slice(0, 4) : []
      };
    });

    return {
      word: zhKey,
      homophones,
      pinyin: rec[0] || "",
      level: rec[1],
      hsk3: rec[2] || 0,
      radical: rec[3] || "",
      radicalInfo: rec[3] && bridge.rad214 ? bridge.rad214[rec[3]] : null,
      hanViet: rec[4] || "",
      pos: rec[5] || "",
      defEn: rec[6] || "",
      defVi: rec[7] || "",
      exZ: rec[8] || "",
      exP: rec[9] || "",
      exE: rec[10] || "",
      exV: rec[11] || "",
      trad: rec[12] || "",
      enChips: extractClickableEnglishChips(rec[6] || ""),
      chars
    };
  }

  // ---------------------------------------------------------------------------
  // 7. Online word, deep and context lookups
  // ---------------------------------------------------------------------------
  function canFetch() {
    return typeof navigator === "undefined" || navigator.onLine !== false;
  }

  async function fetchJson(url, init, timeout) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeout);
    try {
      const response = await fetch(url, Object.assign({}, init, { signal: ctl.signal }));
      if (!response.ok) throw new Error("HTTP " + response.status);
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  }

  function dictPayload(mode, term, lang, opts) {
    return { mode, term, lang, contextSentence: opts.contextSentence || "", course: opts.course || "" };
  }

  function usableDictResult(data, mode) {
    if (!data || typeof data !== "object") return false;
    if (mode === "context") return typeof data.directVi === "string" && !!data.directVi.trim();
    return Object.keys(normalizeWordResult(data)).length > 0;
  }

  async function callDictProxy(payload) {
    if (!canFetch()) return null;
    const DEFAULT_DICT_PROXY_URL = "https://linguapath-ai-proxy.hoangtheanh398.workers.dev";
    let proxyUrl = DEFAULT_DICT_PROXY_URL;
    let judgePasskey = "";
    try {
      proxyUrl = (localStorage.getItem("lp_ai_proxy_url_v1") || proxyUrl).replace(/\/+$/, "");
      judgePasskey = (localStorage.getItem("lp_ai_judge_passkey_v1") || "").trim();
    } catch (e) {}
    const allowProxy = Boolean(judgePasskey) || (proxyUrl && proxyUrl !== DEFAULT_DICT_PROXY_URL);
    if (allowProxy) {
      try {
        const headers = { "Content-Type": "application/json" };
        if (judgePasskey) headers["X-LP-Judge-Passkey"] = judgePasskey;
        const response = await fetchJson(proxyUrl + "/", {
          method: "POST", headers, body: JSON.stringify({ action: "dict", ...payload })
        }, 12000);
        if (response.ok && usableDictResult(response.data, payload.mode)) return response.data;
      } catch (e) {}
    }

    const verifier = global.LPAIVerifier;
    const cfg = (verifier && typeof verifier.getConfig === "function") ? verifier.getConfig() : {};
    const key = getGeminiKey() || (cfg.apiKey || "");
    if (!key) return null;
    const schema = payload.mode === "context"
      ? '{ "directVi":"","contextVi":"","highlightVi":"","nuanceVi":"","keyTerms":[{"term":"","pos":"","vi":""}] }'
      : '{ "pos":"","ipa":"","vi":"","defEn":"","ctx":"","contextTranslation":"","nuanceVi":"","etymologyStory":"","senses":[{"pos":"","defEn":"","example":""}],"cognates":[{"word":"","vi":"","note":""}],"collocations":[""],"examples":[{"en":"","vi":""}],"ieltsUsage":{"writingTask1":"","writingTask2":"","speaking":""},"commonMistakes":[""] }';
    const systemPrompt = "Tra từ điển Anh/Trung cho người Việt theo mode và đúng nghĩa trong câu. " +
      "Với deep, phân tích kỹ sắc thái, gốc từ, ieltsUsage (writingTask1, writingTask2, speaking) và 1-2 commonMistakes. Với context, dịch selection và cả câu, " +
      "highlightVi là cụm tương ứng trong contextVi. Chỉ trả JSON theo mẫu " + schema;
    const userPrompt = "Dữ liệu tra cứu: " + JSON.stringify(payload);
    const maxTokens = payload.mode === "deep" ? 1600 : 1000;
    try {
      let data = null;
      if (verifier && typeof verifier.callLlmJson === "function") {
        const res = await verifier.callLlmJson({
          apiKey: key,
          proxyUrl: "",
          judgePasskey: "",
          model: cfg.model,
          baseUrl: cfg.baseUrl,
          systemPrompt,
          userPrompt,
          temperature: 0.2,
          maxOutputTokens: maxTokens,
          timeoutMs: 12000
        });
        data = typeof verifier.parseJsonLenient === "function"
          ? verifier.parseJsonLenient(res.rawText)
          : JSON.parse(String(res.rawText || "").trim().replace(/^```(?:json)?\s*|\s*```$/gi, ""));
      } else {
        let model = "gemini-2.5-flash";
        let baseUrl = "";
        try {
          model = (localStorage.getItem("lp_ai_verifier_model_v1") || model).trim() || model;
          baseUrl = (localStorage.getItem("lp_ai_base_url_v1") || "").trim().replace(/\/+$/, "");
        } catch (e) {}
        const isCompat = /^(sk-|gsk_)/i.test(key) || (!/^(AIza|AQ\.)/i.test(key) && /^https:\/\//i.test(baseUrl));
        let rawContent = "";
        if (isCompat) {
          const endpoint = /^https:\/\//i.test(baseUrl)
            ? baseUrl.replace(/\/chat\/completions$/i, "")
            : (/^gsk_/i.test(key) ? "https://api.groq.com/openai/v1" : (/^sk-or-/i.test(key) ? "https://openrouter.ai/api/v1" : "https://api.openai.com/v1"));
          let compatModel = model;
          if (/openrouter\.ai/i.test(endpoint) && compatModel.indexOf("/") === -1) {
            compatModel = /^gpt-/i.test(compatModel) ? ("openai/" + compatModel) : ("google/" + compatModel);
          } else if (/api\.groq\.com/i.test(endpoint) && /^(gemini-|gpt-)/i.test(compatModel)) {
            compatModel = "llama-3.3-70b-versatile";
          } else if ((!baseUrl || /api\.openai\.com/i.test(endpoint)) && /^gemini-/i.test(compatModel)) {
            compatModel = "gpt-4o-mini";
          }
          const oaRes = await fetchJson(endpoint + "/chat/completions", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
            body: JSON.stringify({
              model: compatModel,
              temperature: 0.2,
              max_tokens: maxTokens,
              response_format: { type: "json_object" },
              messages: [{ role: "system", content: systemPrompt }, { role: "user", content: userPrompt }]
            })
          }, 12000);
          rawContent = oaRes?.choices?.[0]?.message?.content || "";
        } else {
          const gModel = /^gemini-/i.test(model) ? model : "gemini-2.5-flash";
          const url = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(gModel) + ":generateContent";
          const gRes = await fetchJson(url, {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": key },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemPrompt }] },
              contents: [{ role: "user", parts: [{ text: userPrompt }] }],
              generationConfig: { temperature: 0.2, maxOutputTokens: maxTokens, responseMimeType: "application/json" }
            })
          }, 12000);
          rawContent = (gRes?.candidates?.[0]?.content?.parts || []).map(part => (part && !part.thought ? part.text || "" : "")).join("");
        }
        data = JSON.parse(String(rawContent || "").trim().replace(/^```(?:json)?\s*|\s*```$/gi, ""));
      }
      return usableDictResult(data, payload.mode) ? data : null;
    } catch (e) {
      return null;
    }
  }

  function normalizeWordResult(raw) {
    const out = {};
    if (!raw) return out;
    for (const key of ["pos", "ipa", "vi", "defEn", "ctx", "exEn", "exVi", "nuanceVi", "contextTranslation", "etymologyStory"]) {
      if (typeof raw[key] === "string" && raw[key].trim()) out[key] = raw[key].trim();
    }
    for (const [key, list, field] of [
      ["aiCognates", raw.cognates, "word"], ["aiExamples", raw.examples, "en"], ["senses", raw.senses, "defEn"]
    ]) {
      if (Array.isArray(list)) {
        const items = list.filter(item => item && typeof item[field] === "string" && item[field].trim());
        if (items.length) out[key] = key === "senses" ? items.slice(0, 3) : items;
      }
    }
    if (Array.isArray(raw.collocations)) {
      const phrases = raw.collocations.filter(item => typeof item === "string" && item.trim());
      if (phrases.length) out.collocations = phrases;
    }
    if (raw.ieltsUsage && typeof raw.ieltsUsage === "object") {
      const t1 = typeof raw.ieltsUsage.writingTask1 === "string" ? raw.ieltsUsage.writingTask1.trim().slice(0, 260) : "";
      const t2 = typeof raw.ieltsUsage.writingTask2 === "string" ? raw.ieltsUsage.writingTask2.trim().slice(0, 260) : "";
      const sp = typeof raw.ieltsUsage.speaking === "string" ? raw.ieltsUsage.speaking.trim().slice(0, 260) : "";
      if (t1 || t2 || sp) out.ieltsUsage = { writingTask1: t1, writingTask2: t2, speaking: sp };
    }
    if (Array.isArray(raw.commonMistakes)) {
      const mistakes = raw.commonMistakes
        .filter(item => typeof item === "string" && item.trim())
        .map(item => item.trim().slice(0, 240))
        .slice(0, 3);
      if (mistakes.length) out.commonMistakes = mistakes;
    }
    if (!out.exEn && out.aiExamples) {
      out.exEn = out.aiExamples[0].en;
      out.exVi = out.aiExamples[0].vi || "";
    }
    return out;
  }

  async function fetchFreeDictionary(key, opts) {
    if (key.includes(" ")) return {};
    try {
      const rows = await fetchJson("https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(key), {}, 4500);
      const first = rows[0];
      const meanings = (first.meanings || []).slice(0, 4).filter(m => m && m.definitions?.some(d => d?.definition));
      const preferAdj = /(?:ing|ed|ful|less|ous|ive|able|ible|al)$/.test(key);
      const preferAdv = /ly$/.test(key);
      const preferNoun = /(?:tion|ment|ness|ity)$/.test(key);
      const sentence = normEn(opts.contextSentence).split(/\s+/);
      const before = sentence[sentence.indexOf(key) - 1];
      let preferred = preferAdj ? "adjective" : preferAdv ? "adverb" : preferNoun ? "noun" : "";
      if (before === "very" && !preferAdv) preferred = "adjective";
      else if (!preferred && /^(?:a|an|the)$/.test(before)) preferred = "noun";
      meanings.sort((a, b) => Number(b.partOfSpeech === preferred) - Number(a.partOfSpeech === preferred));
      const out = {};
      const ipa = first.phonetic || (first.phonetics || []).find(p => p?.text)?.text;
      if (ipa) out.ipa = ipa;
      const senses = meanings.map(m => {
        const d = m.definitions.find(d => d?.definition && d.example) || m.definitions.find(d => d?.definition);
        return { pos: m.partOfSpeech || "", defEn: d.definition, example: d.example || "" };
      });
      // Include other definitions of the same part of speech when space permits.
      for (const m of meanings) {
        for (const d of m.definitions) {
          if (senses.length >= 3) break;
          if (d?.definition && !senses.some(s => s.defEn === d.definition)) {
            senses.push({ pos: m.partOfSpeech || "", defEn: d.definition, example: d.example || "" });
          }
        }
      }
      if (senses.length) {
        out.senses = senses.slice(0, 3);
        if (senses[0].pos) out.pos = "(" + senses[0].pos + ")";
        out.defEn = senses[0].defEn;
        if (senses[0].example) out.exEn = senses[0].example;
      }
      return out;
    } catch (e) {
      return {};
    }
  }

  async function fetchOnlineEnglishEnrichment(term, opts) {
    const key = normEn(term);
    if (!key || !canFetch()) return null;
    const [free, raw] = await Promise.all([
      fetchFreeDictionary(key, opts), callDictProxy(dictPayload("word", stripPosTag(term), "en", opts))
    ]);
    const out = Object.assign({}, free, normalizeWordResult(raw));
    if (free.senses) out.senses = free.senses;
    return Object.keys(out).length ? out : null;
  }

  // ---------------------------------------------------------------------------
  // 8. DOM Shell & Liquid Glass Rendering
  // ---------------------------------------------------------------------------
  function ensureModalDom() {
    let bd = document.getElementById("lpDictBackdrop");
    if (bd) return bd;
    bd = document.createElement("div");
    bd.id = "lpDictBackdrop";
    bd.className = "lp-dict-backdrop";
    bd.innerHTML = `
      <div class="lp-dict-sheet" role="dialog" aria-modal="true" aria-label="Từ điển Gốc từ & Học chéo LinguaPath">
        <div class="lp-dict-handle" aria-hidden="true"><span></span></div>
        <div class="lp-dict-topbar">
          <button type="button" class="lp-dict-back-btn" id="lpDictBackBtn" style="display:none;" aria-label="Quay lại từ trước">
            ${dIcon("arrowLeft", 14)}<span id="lpDictBackLabel">Quay lại</span>
          </button>
          <form class="lp-dict-search-form" id="lpDictSearchForm" autocomplete="off">
            <span class="lp-dict-search-ico">${dIcon("search", 14)}</span>
            <input type="text" id="lpDictSearchInput" class="lp-dict-search-input" placeholder="Tra nhanh Anh / Hán tự / Pinyin..." aria-label="Tra nhanh từ điển Anh hoặc HSK">
            <button type="submit" class="lp-dict-search-go">Tra</button>
          </form>
          <button type="button" class="lp-dict-recent-btn" id="lpDictRecentBtn" title="Mở danh sách từ đã tra để xem lại (0 lượt AI)" aria-expanded="false">
            ${dIcon("history", 13)}<span>Đã tra (<span id="lpDictRecentCount">0</span>)</span>
          </button>
          <button type="button" class="lp-dict-close-btn" id="lpDictCloseBtn" aria-label="Đóng từ điển">${dIcon("close", 16)}</button>
        </div>
        <div class="lp-dict-body modal-scroll" id="lpDictBody"></div>
      </div>`;
    document.body.appendChild(bd);

    bd.addEventListener("click", (e) => {
      if (e.target === bd) close();
    });
    bd.querySelector("#lpDictCloseBtn").addEventListener("click", close);
    bd.querySelector("#lpDictBackBtn").addEventListener("click", () => {
      if (recentViewOpen) {
        recentViewOpen = false;
        updateRecentButtonUi();
        renderCurrent(false);
        return;
      }
      goBack();
    });
    bd.querySelector("#lpDictRecentBtn").addEventListener("click", () => {
      recentViewOpen = !recentViewOpen;
      recentFilterText = "";
      updateRecentButtonUi();
      if (recentViewOpen) {
        paintRecentPanel();
      } else if (currentEntry) {
        renderCurrent(false);
      }
    });
    bd.querySelector("#lpDictSearchForm").addEventListener("submit", (e) => {
      e.preventDefault();
      recentViewOpen = false;
      updateRecentButtonUi();
      const inp = bd.querySelector("#lpDictSearchInput");
      const q = inp ? inp.value.trim() : "";
      if (!q) return;
      const prev = currentEntry?.opts || {};
      navigateTo(q, { lang: "auto", course: prev.course || (prev.lang === "zh" ? "hsk" : ""), fromSearch: true });
    });

    // Event delegation inside body
    const bodyEl = bd.querySelector("#lpDictBody");
    bodyEl.addEventListener("input", (e) => {
      if (e.target && e.target.id === "lpDictRecentFilter") {
        recentFilterText = e.target.value || "";
        const listEl = bodyEl.querySelector("#lpDictRecentListWrap");
        if (listEl) listEl.innerHTML = buildRecentRowsHtml(recentFilterText);
      }
    });
    bodyEl.addEventListener("click", (e) => {
      const recBtn = e.target.closest("[data-dict-recent-term]");
      if (recBtn) {
        const t = recBtn.getAttribute("data-dict-recent-term") || "";
        const l = recBtn.getAttribute("data-dict-recent-lang") || "en";
        if (t) {
          recentViewOpen = false;
          updateRecentButtonUi();
          if (currentEntry && currentEntry.term !== t) {
            historyStack.push(currentEntry);
            if (historyStack.length > 20) historyStack.shift();
          }
          currentEntry = { term: t, opts: { lang: l, course: l === "zh" ? "hsk" : "ielts", fromRecent: true } };
          renderCurrent(false);
        }
        return;
      }
      if (e.target.closest("#lpDictClearRecentBtn")) {
        clearRecentTerms();
        paintRecentPanel();
        return;
      }
      if (e.target.closest("#lpDictDeepBtn")) {
        if (onDeepLookup) onDeepLookup();
        return;
      }
      const jumpBtn = e.target.closest("[data-dict-jump]");
      if (jumpBtn) {
        const targetTerm = jumpBtn.getAttribute("data-dict-jump");
        const targetLang = jumpBtn.getAttribute("data-dict-lang") || "auto";
        const targetKind = jumpBtn.getAttribute("data-dict-kind") || "";
        const targetParent = jumpBtn.getAttribute("data-dict-parent") || "";
        if (targetTerm) {
          const prevOpts = (currentEntry && currentEntry.opts) || {};
          navigateTo(targetTerm, {
            lang: targetLang,
            kind: targetKind,
            parentWord: targetParent,
            course: targetLang === "zh" ? "hsk" : ((prevOpts.course === "toeic") ? "toeic" : "ielts"),
            source: prevOpts.source || "",
            bookId: prevOpts.bookId || "",
            bookTitle: prevOpts.bookTitle || "",
            chapterIdx: prevOpts.chapterIdx || 0,
            homophones: jumpBtn.closest(".lp-dict-homophones") ? currentEntry.homophones : null,
            contextSentence: prevOpts.mode === "context" ? (prevOpts.contextSentence || currentEntry.term) : ""
          });
        }
        return;
      }

      const audioEn = e.target.closest("[data-dict-speak-en]");
      if (audioEn) {
        speakEn(audioEn.getAttribute("data-dict-speak-en"), audioEn.getAttribute("data-dict-accent") || "us");
        return;
      }

      const audioZh = e.target.closest("[data-dict-speak-zh]");
      if (audioZh) {
        const txt = audioZh.getAttribute("data-dict-speak-zh");
        const py = audioZh.getAttribute("data-dict-pinyin") || "";
        const slow = audioZh.getAttribute("data-dict-slow") === "1";
        speakZh(txt, { pinyin: py, rate: slow ? 0.72 : 1.0 });
        return;
      }

      const viReveal = e.target.closest("#lpDictRevealViBtn");
      if (viReveal) {
        const box = bodyEl.querySelector("#lpDictViCollapse");
        if (box) {
          const openNow = box.classList.toggle("is-open");
          viReveal.setAttribute("aria-expanded", openNow ? "true" : "false");
          const lbl = viReveal.querySelector("span");
          if (lbl) lbl.textContent = openNow ? "Ẩn nghĩa Tiếng Việt" : "Xem nghĩa & ví dụ Tiếng Việt";
        }
        return;
      }

      const saveSrsBtn = e.target.closest("#lpDictSaveSrsBtn");
      if (saveSrsBtn && global.LPVocabCollector && lastResolvedPayload) {
        const col = global.LPVocabCollector;
        const courseSel = bodyEl.querySelector("#lpDictSrsCourseSel");
        const chosenCourse = (courseSel && courseSel.value) || lastResolvedPayload.targetCourse || "ielts";
        const already = col.findByTerm(lastResolvedPayload.term, lastResolvedPayload.lang);
        if (already) {
          col.removeWord(already.id);
        } else {
          col.saveWord(Object.assign({}, lastResolvedPayload, { targetCourse: chosenCourse }));
        }
        refreshSrsBar();
        return;
      }
    });

    bodyEl.addEventListener("change", (e) => {
      if (e.target && e.target.id === "lpDictCrossHskToggle") {
        setBoolPref(KEYS.crossHsk, !!e.target.checked);
        if (currentEntry) renderCurrent(false);
        return;
      }
      if (e.target && e.target.id === "lpDictHskEnFirstToggle") {
        setBoolPref(KEYS.hskEnFirst, !!e.target.checked);
        if (currentEntry) renderCurrent(false);
        return;
      }
      if (e.target && e.target.id === "lpDictSrsCourseSel" && global.LPVocabCollector && lastResolvedPayload) {
        const nextC = e.target.value;
        lastResolvedPayload.targetCourse = nextC;
        if (currentEntry && currentEntry.opts) currentEntry.opts.targetCourse = nextC;
        const already = global.LPVocabCollector.findByTerm(lastResolvedPayload.term, lastResolvedPayload.lang);
        if (already) {
          global.LPVocabCollector.saveWord(Object.assign({}, lastResolvedPayload, { targetCourse: nextC }));
          refreshSrsBar();
        }
      }
    });

    if (!escBound) {
      escBound = true;
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && isOpen) close();
      });
    }
    return bd;
  }

  function updateBackButton() {
    const btn = document.getElementById("lpDictBackBtn");
    const lbl = document.getElementById("lpDictBackLabel");
    if (!btn) return;
    if (historyStack.length > 0) {
      const prev = historyStack[historyStack.length - 1];
      btn.style.display = "inline-flex";
      if (lbl) lbl.textContent = String(prev.term || "Quay lại").slice(0, 18);
    } else {
      btn.style.display = "none";
    }
  }

  function renderRootsBlockHtml(roots) {
    if (!roots) return "";
    if (roots.isPhrase && Array.isArray(roots.items) && roots.items.length) {
      const subCards = roots.items.map(it => {
        const chain = (it.parts || []).map(([piece, vi, role]) =>
          `<span class="lp-dict-morph is-${role}"><b>${esc(piece)}</b><small>${esc(vi)}</small></span>`
        ).join('<span class="lp-dict-plus">+</span>');
        return `<div class="lp-dict-phrase-root">
          <button type="button" class="lp-dict-phrase-kw" data-dict-jump="${esc(it.word)}" data-dict-lang="en">${esc(it.word)}</button>
          <div class="lp-dict-morph-row">${chain}</div>
        </div>`;
      }).join("");
      return `<section class="lp-dict-sec">
        <div class="lp-dict-sec-hd">${dIcon("layers", 14)}<span>Phân tích Gốc từ trong cụm (Word Roots)</span></div>
        ${subCards}
      </section>`;
    }

    const chain = (roots.parts || []).map(([piece, vi, role]) =>
      `<span class="lp-dict-morph is-${role}"><b>${esc(piece)}</b><small>${esc(vi)}</small></span>`
    ).join('<span class="lp-dict-plus">+</span>');

    return `<section class="lp-dict-sec">
      <div class="lp-dict-sec-hd">${dIcon("layers", 14)}<span>Cấu tạo &amp; Gốc từ (Root / Etymology)</span></div>
      <div class="lp-dict-morph-row">${chain}</div>
      ${roots.logic ? `<p class="lp-dict-root-logic">${esc(roots.logic)}</p>` : ""}
    </section>`;
  }

  function formatDomainBadge(dom, compact) {
    if (!dom) return "";
    if (compact) {
      if (dom.startsWith("IELTS")) return "IELTS";
      return dom;
    }
    if (dom === "IELTS-S") return "IELTS Speaking";
    if (dom === "IELTS-R") return "IELTS Reading";
    if (dom === "IELTS-L") return "IELTS Listening";
    return dom;
  }

  function dictSection(title, content, icon) {
    if (!content) return "";
    return `<section class="lp-dict-sec"><div class="lp-dict-sec-hd">${dIcon(icon || "book", 14)}<span>${esc(title)}</span></div>${content}</section>`;
  }

  function jumpChip(term, lang, label) {
    return `<button type="button" class="lp-dict-chip" data-dict-jump="${esc(term)}" data-dict-lang="${esc(lang)}">${esc(label || term)}</button>`;
  }

  function renderWordDetails(data, opts) {
    const roots = data.roots;
    let cognates = data.aiCognates;
    if (!cognates && roots && Array.isArray(roots.cognates)) {
      const index = global.LP_DICT_LOCAL_INDEX || {};
      cognates = roots.cognates.map(word => {
        const row = index[normEn(word)];
        const vi = row && (row[5] !== "IELTS-S" || row[0]) ? row[2] : "";
        return { word, vi };
      });
    }
    const cogRows = (cognates || []).map(c => `<div class="lp-dict-cog-item">${jumpChip(c.word, "en")}
      <span>${esc(c.vi)}</span>${c.note ? `<small class="lp-dict-cog-note">${esc(c.note)}</small>` : ""}</div>`).join("");
    const senseRows = (data.senses || []).map(s => `<li class="lp-dict-sense-item"><b>${esc(s.pos)}</b> ${esc(s.defEn)}
      ${s.example ? `<div class="lp-dict-ex-en">${linkifyEnglishSentence(s.example, data.term)}</div>` : ""}</li>`).join("");
    const phrases = data.collocations || data.relatedCols || [];
    const examples = (data.aiExamples || []).filter(ex => ex.en !== data.exEn).map(ex =>
      `<div class="lp-dict-ex-card"><div class="lp-dict-ex-en">${linkifyEnglishSentence(ex.en, data.term)}</div>
        <div class="lp-dict-ex-vi">${esc(ex.vi)}</div></div>`).join("");
    const iu = (data.ieltsUsage && typeof data.ieltsUsage === "object") ? data.ieltsUsage : null;
    const ieltsRows = iu ? [
      iu.writingTask1 ? `<div class="lp-dict-ielts-row"><span class="lp-dict-ielts-pill is-t1">Writing T1</span><span>${esc(iu.writingTask1)}</span></div>` : "",
      iu.writingTask2 ? `<div class="lp-dict-ielts-row"><span class="lp-dict-ielts-pill is-t2">Writing T2</span><span>${esc(iu.writingTask2)}</span></div>` : "",
      iu.speaking ? `<div class="lp-dict-ielts-row"><span class="lp-dict-ielts-pill is-sp">Speaking</span><span>${esc(iu.speaking)}</span></div>` : ""
    ].filter(Boolean).join("") : "";
    const mistakes = Array.isArray(data.commonMistakes) ? data.commonMistakes : [];
    const mistakesHtml = mistakes.length
      ? `<ul class="lp-dict-mistake-list">${mistakes.map(m => `<li>${esc(m)}</li>`).join("")}</ul>`
      : "";
    return [
      dictSection("Sắc thái & Phân biệt", data.nuanceVi && `<div class="lp-dict-nuance-box">${esc(data.nuanceVi)}</div>`, "compass"),
      dictSection("Ứng dụng IELTS (T1 / T2 / Speaking)", ieltsRows && `<div class="lp-dict-ielts-box">${ieltsRows}</div>`, "target"),
      dictSection("Lỗi người học hay gặp", mistakesHtml, "alert"),
      dictSection("Dịch câu ngữ cảnh đang học", opts.contextSentence && data.contextTranslation && `<div class="lp-dict-ctx-trans">${esc(data.contextTranslation)}</div>`),
      dictSection("Đa nghĩa / Từ loại khác", senseRows && `<ul class="lp-dict-sense-list">${senseRows}</ul>`),
      dictSection("Câu chuyện Gốc từ", data.etymologyStory && `<blockquote class="lp-dict-story-quote">${esc(data.etymologyStory)}</blockquote>`, "quote"),
      dictSection("Từ cùng gốc giải nghĩa chi tiết", cogRows && `<div class="lp-dict-cog-list">${cogRows}</div>`, "layers"),
      dictSection("Collocations thực chiến", phrases.length && `<div class="lp-dict-colloc-row">${phrases.map(p => jumpChip(p, "en")).join("")}</div>`),
      dictSection("Ví dụ song ngữ", examples, "quote")
    ].join("");
  }

  function buildRecentRowsHtml(filterText) {
    const q = String(filterText || "").trim().toLowerCase();
    const all = loadRecentTerms();
    const list = q
      ? all.filter(it => (it.term && it.term.toLowerCase().includes(q)) || (it.vi && it.vi.toLowerCase().includes(q)))
      : all;
    if (!all.length) {
      return '<div class="lp-dict-empty-note" style="padding:18px 8px;text-align:center;">Chưa có từ nào trong lịch sử tra cứu cục bộ. Hãy chạm vào bất kỳ từ nào để lưu và mở lại với <b>0 lượt AI</b>.</div>';
    }
    if (!list.length) {
      return '<div class="lp-dict-empty-note" style="padding:14px 8px;text-align:center;">Không tìm thấy từ khớp với bộ lọc.</div>';
    }
    return list.map(it => {
      const langTag = it.lang === "zh" ? "HSK" : "EN";
      return `<button type="button" class="lp-dict-recent-row" data-dict-recent-term="${esc(it.term)}" data-dict-recent-lang="${esc(it.lang || "en")}">
        <span class="lp-dict-badge ${it.lang === "zh" ? "is-hsk" : "is-dom"}">${langTag}</span>
        <span class="lp-dict-recent-main">
          <b>${esc(it.term)}</b>${it.pos ? ` <small>${esc(it.pos)}</small>` : ""}
          ${it.vi ? `<span class="lp-dict-recent-vi">${esc(it.vi)}</span>` : ""}
        </span>
        <span class="lp-dict-recent-zero">0 lượt AI</span>
      </button>`;
    }).join("");
  }

  function paintRecentPanel() {
    const bodyEl = document.getElementById("lpDictBody");
    if (!bodyEl) return;
    const allCount = loadRecentTerms().length;
    bodyEl.scrollTop = 0;
    bodyEl.innerHTML = `
      <div class="lp-dict-recent-view">
        <div class="lp-dict-recent-head">
          <div>
            <strong style="font-size:14.5px;">Từ đã tra gần đây (${allCount})</strong>
            <div class="lp-dict-empty-note" style="font-size:12px;">Bấm vào từ để mở lại hoàn toàn từ bộ nhớ cục bộ (<b>0 lượt mạng / 0 lượt AI</b>).</div>
          </div>
          ${allCount ? '<button type="button" class="lp-dict-recent-clear" id="lpDictClearRecentBtn">Xóa lịch sử</button>' : ""}
        </div>
        <input type="text" id="lpDictRecentFilter" class="lp-dict-recent-filter" value="${esc(recentFilterText)}" placeholder="Lọc nhanh từ đã tra...">
        <div id="lpDictRecentListWrap" class="lp-dict-recent-list">${buildRecentRowsHtml(recentFilterText)}</div>
      </div>`;
  }

  function renderAiTechBlockHtml(aiTerm, activeTerm, isPrimary) {
    if (!aiTerm) return "";
    const levelMap = { beginner: "Beginner", business: "Business", coder: "Coder" };
    const lvlKey = String(aiTerm.level || "beginner").toLowerCase();
    const lvlLabel = levelMap[lvlKey] || "AI";
    const enTitle = String(aiTerm.enTitle || activeTerm || "");
    const viTitle = String(aiTerm.viTitle || "");
    const showTitleLine = enTitle && (
      enTitle.toLowerCase() !== String(activeTerm || "").trim().toLowerCase() ||
      (viTitle && viTitle.toLowerCase() !== enTitle.toLowerCase())
    );
    const titleHtml = showTitleLine
      ? `<div class="lp-dict-ai-title">${esc(enTitle)}${viTitle && viTitle.toLowerCase() !== enTitle.toLowerCase() ? ` <span class="lp-dict-ai-vititle">— ${esc(viTitle)}</span>` : ""}</div>`
      : "";

    const relatedSlugs = Array.isArray(aiTerm.related) ? aiTerm.related.slice(0, 6) : [];
    const relHtml = relatedSlugs.length
      ? `<div class="lp-dict-ai-rel"><span class="lp-dict-sub-lbl">Liên quan:</span>${relatedSlugs.map((relSlug) => {
          const relObj = aiDictState && aiDictState.bySlug && aiDictState.bySlug[relSlug];
          const label = relObj ? relObj.enTitle.replace(/\s*\([^)]+\)\s*$/, "") : relSlug.replace(/-/g, " ");
          return `<button type="button" class="lp-dict-chip is-ai" data-dict-jump="${esc(label)}" data-dict-lang="en" data-dict-kind="ai" data-dict-parent="${esc(activeTerm)}">${esc(label)}</button>`;
        }).join("")}</div>`
      : "";

    const blobBase = (aiDictState && aiDictState.meta && aiDictState.meta.repoBlobBase) || "https://github.com/dat-santa/ai-dictionary/blob/main/";
    const slugEnc = encodeURIComponent(aiTerm.slug || "");
    const viUrl = `${blobBase}vi/terms/${slugEnc}.md`;
    const enUrl = `${blobBase}terms/${slugEnc}.md`;

    return `<section class="lp-dict-sec is-ai-tech${isPrimary ? " is-primary" : ""}">
      <div class="lp-dict-sec-hd">
        ${dIcon("sparkle", 14)}<span>Ngữ cảnh AI / Tech</span>
        <span class="lp-dict-badge is-ai-level is-lvl-${esc(lvlKey)}">${esc(lvlLabel)}</span>
      </div>
      <div class="lp-dict-ai-card">
        ${titleHtml}
        ${aiTerm.viSummary ? `<div class="lp-dict-ai-vi">${esc(aiTerm.viSummary)}</div>` : ""}
        ${aiTerm.enSummary ? `<div class="lp-dict-ai-en">${linkifyEnglishSentence(aiTerm.enSummary, activeTerm)}</div>` : ""}
        ${relHtml}
        <div class="lp-dict-ai-src">
          <span>AI Dictionary — Dat Santa (CC BY-NC-SA 4.0)</span>
          <span class="lp-dict-ai-links">
            <a href="${viUrl}" target="_blank" rel="noopener noreferrer">${dIcon("extLink", 11)} Sơ đồ VI</a>
            <a href="${enUrl}" target="_blank" rel="noopener noreferrer">EN</a>
          </span>
        </div>
      </div>
    </section>`;
  }

  function renderEnglishHtml(data, hskMatches, crossHskOn, loadingState, opts, deepState) {
    const domText = formatDomainBadge(data.domain, false);
    const domBadge = domText ? `<span class="lp-dict-badge is-dom">${esc(domText)}</span>` : "";
    const safeTerm = esc(data.term);
    const cambridgeUrl = `https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(data.key.replace(/\s+/g, "-"))}`;

    const loadingText = loadingState === "local"
      ? "Đang nạp kho từ điển ngoại tuyến..."
      : "Đang tra bổ sung dịch nghĩa &amp; ví dụ trực tuyến...";

    const hasGeneralMeaning = Boolean(data.vi || data.defEn);
    const aiBlock = data.aiTerm ? renderAiTechBlockHtml(data.aiTerm, data.term, !hasGeneralMeaning) : "";

    const meaningBlock = data.vi
      ? `<div class="lp-dict-meaning-vi">${esc(data.vi)}</div>${data.defEn ? `<div class="lp-dict-meaning-en">${esc(data.defEn)}</div>` : ""}`
      : (data.defEn
        ? `<div class="lp-dict-meaning-en is-primary">${esc(data.defEn)}</div>`
        : (loadingState
          ? `<div class="lp-dict-loading">${loadingText}</div>`
          : `<div class="lp-dict-empty-note">Chưa có bản dịch riêng cho từ/cụm này trong kho offline. Bạn có thể tra thêm trên Cambridge Dictionary bên dưới.</div>`));

    const meaningSection = (hasGeneralMeaning || loadingState || !aiBlock)
      ? `<section class="lp-dict-sec">
        <div class="lp-dict-sec-hd">${dIcon("book", 14)}<span>${data.vi ? "Giải nghĩa tiếng Việt" : (data.defEn ? "Giải nghĩa tiếng Anh" : "Giải nghĩa")}</span></div>
        ${meaningBlock}
      </section>`
      : "";

    const contextBlock = data.ctx
      ? `<section class="lp-dict-sec">
          <div class="lp-dict-sec-hd">${dIcon("compass", 14)}<span>Ngữ cảnh sử dụng (Context)</span></div>
          <p class="lp-dict-ctx-text">${esc(data.ctx)}</p>
        </section>`
      : "";

    const exampleBlock = data.exEn
      ? `<section class="lp-dict-sec">
          <div class="lp-dict-sec-hd">${dIcon("quote", 14)}<span>Ví dụ ngữ cảnh</span>
            <button type="button" class="lp-dict-mini-spk" data-dict-speak-en="${esc(data.exEn)}" data-dict-accent="us" title="Nghe câu ví dụ">${dIcon("volume", 13)} Nghe câu</button>
          </div>
          <div class="lp-dict-ex-card">
            <div class="lp-dict-ex-en">${linkifyEnglishSentence(data.exEn, data.term)}</div>
            ${data.exVi ? `<div class="lp-dict-ex-vi">${esc(data.exVi)}</div>` : ""}
          </div>
        </section>`
      : "";

    const relatedParts = [];
    if (data.relatedSyns.length) {
      relatedParts.push(`<div class="lp-dict-cog-row"><span class="lp-dict-sub-lbl">Đồng nghĩa:</span>${data.relatedSyns.map(s => `<button type="button" class="lp-dict-chip is-syn" data-dict-jump="${esc(s)}" data-dict-lang="en" data-dict-kind="syn" data-dict-parent="${safeTerm}">${esc(s)}</button>`).join("")}</div>`);
    }
    if (data.relatedWf.length) {
      relatedParts.push(`<div class="lp-dict-cog-row"><span class="lp-dict-sub-lbl">Word Family:</span>${data.relatedWf.map(w => `<button type="button" class="lp-dict-chip is-wf" data-dict-jump="${esc(w)}" data-dict-lang="en" data-dict-kind="wf" data-dict-parent="${safeTerm}">${esc(w)}</button>`).join("")}</div>`);
    }
    const relatedBlock = relatedParts.length
      ? `<section class="lp-dict-sec"><div class="lp-dict-sec-hd">${dIcon("sparkle", 14)}<span>Mở rộng liên kết</span></div>${relatedParts.join("")}</section>`
      : "";

    // Optional Cross-Learning HSK Section (User Toggleable!)
    let crossHskBody = "";
    if (crossHskOn) {
      if (hskMatches === null) {
        crossHskBody = `<div class="lp-dict-loading">Đang nạp cầu nối HSK (5.212 từ)...</div>`;
      } else if (hskMatches.length) {
        crossHskBody = `<div class="lp-dict-hsk-grid">${hskMatches.map(h => `
          <div class="lp-dict-hsk-card">
            <button type="button" class="lp-dict-hsk-main" data-dict-jump="${esc(h.word)}" data-dict-lang="zh">
              <span class="lp-dict-hsk-zh">${esc(h.word)}</span>
              <span class="lp-dict-hsk-meta">
                <span class="lp-dict-hsk-py">${esc(h.pinyin)}</span>
                <span class="lp-dict-badge is-hsk">${h.level === "3m" ? "HSK 3.0" : "HSK " + h.level}</span>
              </span>
              <span class="lp-dict-hsk-en">${esc(h.defEn)}</span>
            </button>
            <button type="button" class="lp-dict-hsk-spk" data-dict-speak-zh="${esc(h.word)}" data-dict-pinyin="${esc(h.pinyin)}" title="Nghe phát âm tiếng Trung">${dIcon("volume", 14)}</button>
          </div>`).join("")}</div>`;
      } else {
        crossHskBody = `<div class="lp-dict-empty-note">Chưa có từ HSK 1–6 tương đương sát trực tiếp với "${safeTerm}".</div>`;
      }
    }

    const crossHskSection = `<section class="lp-dict-sec is-cross">
      <div class="lp-dict-toggle-row">
        <div class="lp-dict-sec-hd" style="margin:0;">${dIcon("switchLang", 14)}<span>Học chéo HSK (中文)</span></div>
        <label class="lp-dict-switch">
          <input type="checkbox" id="lpDictCrossHskToggle"${crossHskOn ? " checked" : ""}>
          <span class="lp-dict-switch-track"></span>
        </label>
      </div>
      ${crossHskBody}
    </section>`;

    return `
      <div class="lp-dict-hero">
        <div class="lp-dict-head-row">
          <h3 class="lp-dict-word">${safeTerm}</h3>
          ${data.pos ? `<span class="lp-dict-pos">${esc(data.pos)}</span>` : ""}
          ${domBadge}
          ${opts && opts.fromRecent ? '<span class="lp-dict-badge is-cached">Đã lưu cục bộ · 0 lượt AI</span>' : ""}
        </div>
        <div class="lp-dict-pron-row">
          ${data.ipa ? `<span class="lp-dict-ipa">${esc(data.ipa)}</span>` : ""}
          <button type="button" class="lp-dict-audio-btn" data-dict-speak-en="${safeTerm}" data-dict-accent="uk">${dIcon("volume", 13)} UK</button>
          <button type="button" class="lp-dict-audio-btn" data-dict-speak-en="${safeTerm}" data-dict-accent="us">${dIcon("volume", 13)} US</button>
        </div>
      </div>

      ${meaningSection}
      ${aiBlock}

      ${renderRootsBlockHtml(data.roots)}
      <button type="button" id="lpDictDeepBtn" class="lp-dict-deep-btn"${deepState === "ready" || deepState === "error" ? "" : " disabled"}>
        ${dIcon("sparkle", 15)} ${deepState === "busy" ? "Đang phân tích…" : deepState === "done" ? "Đã phân tích sâu &amp; Gốc từ" : "Phân tích sâu &amp; Gốc từ (AI)"}
      </button>
      ${deepState === "error" ? '<div role="status" class="lp-dict-empty-note">Chưa tải được phân tích. Bạn có thể thử lại.</div>' : ""}
      ${renderWordDetails(data, opts)}
      ${contextBlock}
      ${exampleBlock}
      ${relatedBlock}
      ${crossHskSection}

      <div class="lp-dict-foot">
        <a class="lp-dict-ext-link" href="${cambridgeUrl}" target="_blank" rel="noopener noreferrer">${dIcon("extLink", 13)}<span>Mở thêm trên Cambridge Dictionary</span></a>
      </div>`;
  }

  function renderHskHtml(hsk, enFirst, bridge) {
    if (!hsk) {
      return `<div class="lp-dict-empty-note" style="padding:18px 0;">Không tìm thấy từ tiếng Trung khớp trong 5.212 từ HSK. Thử gõ chữ Hán khác hoặc chuyển sang tra từ tiếng Anh.</div>`;
    }
    const lvLabel = hsk.level === "3m" ? "HSK 3.0 Hiện đại" : (hsk.level ? `HSK ${hsk.level}` : "Hán tự");
    const safeZh = esc(hsk.word);

    // Clickable English equivalent chips (APPEAR FIRST when enFirst === true!)
    const enChipsHtml = hsk.enChips && hsk.enChips.length
      ? `<div class="lp-dict-en-chips">
          ${hsk.enChips.map(c => `
            <button type="button" class="lp-dict-chip is-en-bridge" data-dict-jump="${esc(c.label)}" data-dict-lang="en">
              <span>${esc(c.label)}</span>
              ${c.domain ? `<em class="lp-dict-chip-tag">${esc(formatDomainBadge(c.domain, true))}</em>` : ""}
            </button>`).join("")}
        </div>`
      : "";

    const enSection = `<section class="lp-dict-sec is-en-first">
      <div class="lp-dict-sec-hd">${dIcon("globe", 14)}<span>English Meaning &amp; Equivalents (Chạm từ để mở Từ điển Anh + Root)</span></div>
      ${enChipsHtml}
      ${hsk.defEn ? `<div class="lp-dict-meaning-en is-primary">${esc(hsk.defEn)}</div>` : ""}
    </section>`;

    // Example section (Chinese + Pinyin + English FIRST; clickable EN words!)
    const exampleSection = hsk.exZ
      ? `<section class="lp-dict-sec">
          <div class="lp-dict-sec-hd">${dIcon("quote", 14)}<span>Context Example (Trung – Anh)</span>
            <button type="button" class="lp-dict-mini-spk" data-dict-speak-zh="${esc(hsk.exZ)}" data-dict-pinyin="${esc(hsk.exP)}" title="Nghe câu tiếng Trung">${dIcon("volume", 13)} Nghe câu</button>
          </div>
          <div class="lp-dict-ex-card">
            <div class="lp-dict-ex-zh">${linkifyChineseSentence(hsk.exZ, hsk.word, bridge)}</div>
            ${hsk.exP ? `<div class="lp-dict-ex-py">${esc(hsk.exP)}</div>` : ""}
            ${hsk.exE ? `<div class="lp-dict-ex-en">${linkifyEnglishSentence(hsk.exE, hsk.enChips && hsk.enChips[0] ? hsk.enChips[0].label : "")}</div>` : ""}
            ${!enFirst && hsk.exV ? `<div class="lp-dict-ex-vi">${esc(hsk.exV)}</div>` : ""}
          </div>
        </section>`
      : "";

    // Character & Radical Decomposition (Chinese "Roots")
    const charsSection = hsk.chars && hsk.chars.length
      ? `<section class="lp-dict-sec">
          <div class="lp-dict-sec-hd">${dIcon("layers", 14)}<span>Cấu tạo Hán tự &amp; Bộ thủ (Character Roots)</span></div>
          <div class="lp-dict-hanzi-grid">
            ${hsk.chars.map(c => {
              const radBadge = c.radical
                ? `<span class="lp-dict-rad-pill">Bộ ${esc(c.radical)}${c.radInfo ? ` (${esc(c.radInfo[2].replace(/^Bộ\s+/i, ""))})` : ""}</span>`
                : "";
              const comps = c.compounds && c.compounds.length
                ? `<div class="lp-dict-hanzi-comps">${c.compounds.map(w => `<button type="button" class="lp-dict-chip is-zh-comp" data-dict-jump="${esc(w)}" data-dict-lang="zh">${esc(w)}</button>`).join("")}</div>`
                : "";
              return `<div class="lp-dict-hanzi-item">
                <div class="lp-dict-hanzi-top">
                  <button type="button" class="lp-dict-hanzi-char" data-dict-jump="${esc(c.ch)}" data-dict-lang="zh">${esc(c.ch)}</button>
                  <div class="lp-dict-hanzi-info">
                    <div class="lp-dict-hanzi-meta">
                      ${c.pinyin ? `<span class="lp-dict-hsk-py">${esc(c.pinyin)}</span>` : ""}
                      ${c.hanViet ? `<span class="lp-dict-hv-pill">${esc(c.hanViet)}</span>` : ""}
                      ${radBadge}
                    </div>
                    ${c.shortDef ? `<div class="lp-dict-hanzi-def">${esc(c.shortDef)}</div>` : ""}
                  </div>
                </div>
                ${comps}
              </div>`;
            }).join("")}
          </div>
        </section>`
      : "";

    // Vietnamese section: collapsed by default when enFirst === true, open when enFirst === false
    const viContent = `
      ${hsk.hanViet ? `<div class="lp-dict-vi-hv"><b>Hán-Việt:</b> ${esc(hsk.hanViet)}${hsk.pos ? ` · <span>${esc(hsk.pos)}</span>` : ""}</div>` : ""}
      ${hsk.defVi ? `<div class="lp-dict-meaning-vi">${esc(hsk.defVi)}</div>` : ""}
      ${hsk.exV ? `<div class="lp-dict-ex-vi" style="margin-top:6px;"><b>Dịch câu ví dụ:</b> ${esc(hsk.exV)}</div>` : ""}`;

    const viSection = enFirst
      ? `<section class="lp-dict-sec is-vi-sub">
          <button type="button" class="lp-dict-reveal-btn" id="lpDictRevealViBtn" aria-expanded="false">
            ${dIcon("chevronDown", 14)}<span>Xem nghĩa &amp; ví dụ Tiếng Việt</span>
          </button>
          <div class="lp-dict-vi-collapse" id="lpDictViCollapse">${viContent}</div>
        </section>`
      : `<section class="lp-dict-sec">
          <div class="lp-dict-sec-hd">${dIcon("book", 14)}<span>Nghĩa Tiếng Việt &amp; Hán-Việt</span></div>
          ${viContent}
        </section>`;

    const prefBar = `<div class="lp-dict-toggle-row is-compact">
      <span class="lp-dict-pref-lbl">${dIcon("switchLang", 13)}<span>Ưu tiên Tiếng Anh (Trung → Anh)</span></span>
      <label class="lp-dict-switch">
        <input type="checkbox" id="lpDictHskEnFirstToggle"${enFirst ? " checked" : ""}>
        <span class="lp-dict-switch-track"></span>
      </label>
    </div>`;

    return `
      <div class="lp-dict-hero is-zh">
        <div class="lp-dict-head-row">
          <h3 class="lp-dict-word is-zh">${safeZh}</h3>
          ${hsk.trad ? `<span class="lp-dict-trad">(${esc(hsk.trad)})</span>` : ""}
          <span class="lp-dict-badge is-hsk">${esc(lvLabel)}</span>
          ${hsk.hsk3 ? `<span class="lp-dict-badge is-dom">HSK3.0 Cấp ${esc(hsk.hsk3)}</span>` : ""}
        </div>
        <div class="lp-dict-pron-row">
          ${hsk.pinyin ? `<span class="lp-dict-ipa is-py">${esc(hsk.pinyin)}</span>` : ""}
          <button type="button" class="lp-dict-audio-btn" data-dict-speak-zh="${safeZh}" data-dict-pinyin="${esc(hsk.pinyin)}">${dIcon("volume", 13)} Nghe</button>
          <button type="button" class="lp-dict-audio-btn" data-dict-speak-zh="${safeZh}" data-dict-pinyin="${esc(hsk.pinyin)}" data-dict-slow="1">${dIcon("volume", 13)} Chậm</button>
        </div>
        ${hsk.homophones?.length > 1 ? dictSection("Từ đồng âm", `<div class="lp-dict-homophones">${hsk.homophones.map(h =>
          jumpChip(h.word, "zh", h.word + " · " + h.pinyin)).join("")}</div>`) : ""}
        ${prefBar}
      </div>
      ${enFirst ? (enSection + exampleSection + charsSection + viSection) : (viSection + enSection + exampleSection + charsSection)}`;
  }

  // Shared context and SRS collector bar
  function buildResolvedPayload(modeLang, obj, cleanInput, opts) {
    if (modeLang === "zh") {
      const h = obj || {};
      const term = h.word || cleanInput;
      return {
        term: term,
        lang: "zh",
        targetCourse: (opts && opts.targetCourse) || "hsk",
        bookCourse: (opts && opts.course) || "hsk",
        phonetic: h.pinyin || "",
        pos: h.pos || "",
        meaningVi: h.defVi || h.vi || "",
        meaningEn: h.defEn || h.en || "",
        hanViet: h.hanViet || "",
        hskLevel: String(h.level || "").trim().toLowerCase() === "3m" ? "3m" : Number(h.level || 0),
        contextSentence: (opts && opts.contextSentence) || "",
        bookId: (opts && opts.bookId) || "",
        bookTitle: (opts && opts.bookTitle) || "",
        chapterIdx: Number((opts && opts.chapterIdx) || 0)
      };
    }
    const d = obj || {};
    const term = d.term || d.word || stripPosTag(cleanInput);
    const defaultC = (opts && opts.targetCourse) || ((opts && opts.course === "toeic") ? "toeic" : "ielts");
    return {
      term: term,
      lang: "en",
      targetCourse: defaultC,
      bookCourse: (opts && opts.course) || defaultC,
      phonetic: d.ipa || "",
      pos: d.pos || "",
      meaningVi: d.vi || (d.aiTerm ? d.aiTerm.viSummary : ""),
      meaningEn: d.defEn || (d.aiTerm ? d.aiTerm.enSummary : ""),
      hanViet: "",
      hskLevel: 0,
      contextSentence: (opts && opts.contextSentence) || "",
      bookId: (opts && opts.bookId) || "",
      bookTitle: (opts && opts.bookTitle) || "",
      chapterIdx: Number((opts && opts.chapterIdx) || 0)
    };
  }

  function highlightTermInContext(sentence, term) {
    const text = String(sentence || "");
    const t = String(term || "").trim();
    if (!t) return esc(text);
    const pattern = t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
    const parts = text.split(new RegExp("(" + pattern + ")", "gi"));
    return parts.map((part, i) => i % 2 ? `<mark class="lp-dict-ctx-mark">${esc(part)}</mark>` : esc(part)).join("");
  }

  function refreshSrsBar() {
    const slot = document.getElementById("lpDictSrsSlot");
    if (slot && currentEntry) slot.innerHTML = renderLibrarySrsBarHtml(lastResolvedPayload, currentEntry.opts);
  }

  function renderLibrarySrsBarHtml(payload, opts) {
    if (!global.LPVocabCollector || !payload) return "";
    if (opts.mode === "context" && (payload.term.split(/\s+/).length > 8 || payload.term.length > 80)) return "";

    const col = global.LPVocabCollector;
    const saved = col.findByTerm(payload.term, payload.lang);
    const course = (saved && saved.targetCourse) || payload.targetCourse || col.resolveDefaultCourse(payload.term, opts.course);
    const courseNames = { ielts: "IELTS SRS", hsk: "HSK SRS", toeic: "TOEIC SRS" };
    const ctxHtml = payload.contextSentence
      ? `<div class="lp-dict-lib-ctx">
           <div class="lp-dict-lib-ctx-lbl">${opts.bookTitle ? "Ngữ cảnh trong sách • " + esc(opts.bookTitle) : "Ngữ cảnh câu đang học"}</div>
           <div class="lp-dict-lib-ctx-text">${highlightTermInContext(payload.contextSentence, payload.term)}</div>
         </div>`
      : "";

    return `
      <div class="lp-dict-lib-box">
        ${ctxHtml}
        <div class="lp-dict-lib-actions">
          <select id="lpDictSrsCourseSel" class="lp-dict-lib-select" aria-label="Chọn khóa học SRS">
            <option value="ielts"${course === "ielts" ? " selected" : ""}>IELTS SRS</option>
            <option value="hsk"${course === "hsk" ? " selected" : ""}>HSK SRS</option>
            <option value="toeic"${course === "toeic" ? " selected" : ""}>TOEIC SRS</option>
          </select>
          <button type="button" id="lpDictSaveSrsBtn" class="lp-dict-lib-save-btn ${saved ? "is-saved" : ""}">
            ${saved ? ("✓ Đã lưu vào " + esc(courseNames[course] || "SRS") + " • Bỏ lưu") : "+ Lưu vào SRS"}
          </button>
        </div>
      </div>`;
  }

  // ---------------------------------------------------------------------------
  // 9. Controller: Open / Navigate / Render / Close
  // ---------------------------------------------------------------------------
  function srsSlot(payload, opts) {
    lastResolvedPayload = payload;
    return `<div id="lpDictSrsSlot">${renderLibrarySrsBarHtml(payload, opts)}</div>`;
  }

  function renderContextHtml(term, opts, lang, data, status) {
    const sentence = opts.contextSentence || term;
    const audio = lang === "zh"
      ? `<button type="button" class="lp-dict-audio-btn" data-dict-speak-zh="${esc(term)}">${dIcon("volume", 13)} ZH</button>`
      : ["uk", "us"].map(accent => `<button type="button" class="lp-dict-audio-btn" data-dict-speak-en="${esc(term)}" data-dict-accent="${accent}">${dIcon("volume", 13)} ${accent.toUpperCase()}</button>`).join("");
    const payload = buildResolvedPayload(lang, { term, word: term, vi: data.directVi }, term, opts);
    const keywords = Array.isArray(data.keyTerms) && data.keyTerms.filter(k => k && typeof k.term === "string" && k.term.trim()).map(k =>
      `<div class="lp-dict-cog-item">${jumpChip(k.term, hasHanzi(k.term) ? "zh" : "en")} <b>${esc(k.pos)}</b> ${esc(k.vi)}</div>`).join("");
    return `<article class="lp-dict-ctx-card">
      <header class="lp-dict-hero"><h3 class="lp-dict-word">${esc(term)}</h3><div class="lp-dict-pron-row">${audio}</div>
        ${srsSlot(payload, opts)}</header>
      ${dictSection("Nghĩa theo ngữ cảnh", data.directVi ? `<div class="lp-dict-meaning-vi">${esc(data.directVi)}</div>` : `<div class="lp-dict-empty-note" role="status">${esc(status)}</div>`)}
      ${dictSection("Trong ngữ cảnh câu gốc", `<div class="lp-dict-ctx-orig">${highlightTermInContext(sentence, term)}</div>` +
        (data.contextVi ? `<div class="lp-dict-ctx-arrow" aria-hidden="true">↓</div><div class="lp-dict-ctx-trans">${highlightTermInContext(data.contextVi, data.highlightVi)}</div>` : ""), "quote")}
      ${dictSection("Sắc thái & Cách dùng", data.nuanceVi && `<div class="lp-dict-nuance-box">${esc(data.nuanceVi)}</div>`, "compass")}
      ${dictSection("Từ khóa nổi bật", keywords && `<div class="lp-dict-keyterm-grid">${keywords}</div>`, "layers")}
    </article>`;
  }

  // Share in-flight work across back navigation and repeated taps on the same entry.
  const pendingLookups = new Map();
  function fetchAndCache(key, lookup) {
    if (!pendingLookups.has(key)) {
      const task = lookup().then(async result => {
        if (result) await idbSet(key, result);
        return result;
      }).finally(() => pendingLookups.delete(key));
      pendingLookups.set(key, task);
    }
    return pendingLookups.get(key);
  }

  async function renderCurrent(allowOnline) {
    if (!currentEntry) return;
    const myToken = ++renderToken;
    const bodyEl = document.getElementById("lpDictBody");
    const inp = document.getElementById("lpDictSearchInput");
    if (!bodyEl) return;
    const entry = currentEntry;
    const { term, opts } = entry;
    const cleanInput = term.trim();
    if (inp) inp.value = opts.mode === "context" || opts.fromSearch ? cleanInput : stripPosTag(cleanInput);
    updateBackButton();
    onDeepLookup = null;
    lastResolvedPayload = null;
    bodyEl.scrollTop = 0;
    bodyEl.innerHTML = `<div class="lp-dict-loading">Đang tra cứu “${esc(cleanInput)}”…</div>`;

    const hanzi = hasHanzi(cleanInput);
    const hskCourse = opts.lang === "zh" || opts.course === "hsk";
    let modeLang = opts.lang === "en" ? "en" : hanzi || opts.lang === "zh" ? "zh" : "en";
    let pinyinHit = null;
    const wordCount = cleanInput.split(/\s+/).length;
    const longSearch = opts.fromSearch && (wordCount >= 4 || (wordCount >= 3 && /[.?!,;:]/.test(cleanInput)));
    if (opts.mode !== "context" && hskCourse && !hanzi && /^[\p{Script=Latin}\p{M}1-5\s'-]+$/u.test(cleanInput)) {
      await ensureHskBridgeLoaded();
      if (myToken !== renderToken) return;
      pinyinHit = resolveHskOffline(cleanInput, opts);
      modeLang = pinyinHit ? "zh" : "en";
    }
    if (longSearch && !pinyinHit && opts.mode !== "context") {
      if (hanzi) await ensureHskBridgeLoaded();
      if (myToken !== renderToken) return;
      if (!(hanzi && resolveHskOffline(cleanInput, opts))) opts.mode = "context";
    }

    if (opts.mode === "context") {
      const lang = opts.lang === "zh" || hanzi ? "zh" : "en";
      const key = "ctx:" + hashCtxKey(cleanInput, opts.contextSentence, lang);
      const paint = (result, status) => {
        if (myToken === renderToken) bodyEl.innerHTML = renderContextHtml(cleanInput, opts, lang, result || {}, status);
      };
      paint(null, "Đang tra bản dịch đã lưu…");
      let result = await idbGet(key);
      if (myToken !== renderToken) return;
      if (!result && allowOnline && canFetch()) {
        paint(null, "Đang dịch theo ngữ cảnh…");
        result = await fetchAndCache(key, () => callDictProxy(dictPayload("context", cleanInput, lang, opts)));
      }
      paint(result, canFetch() ? "Chưa tải được bản dịch. Hãy tra lại để thử lại." : "Chưa có bản dịch ngoại tuyến cho đoạn này.");
      return;
    }

    if (modeLang === "zh") {
      const enFirst = getBoolPref(KEYS.hskEnFirst, true);
      const paint = hsk => {
        if (hsk) {
          entry.homophones = opts.homophones || hsk.homophones;
          hsk.homophones = entry.homophones;
          if (!opts.fromRecent) {
            recordRecentTerm({ term: hsk.word || cleanInput, lang: "zh", vi: hsk.defVi || hsk.defEn || "", pos: hsk.pos || "" });
          }
        }
        bodyEl.innerHTML = srsSlot(buildResolvedPayload("zh", hsk, cleanInput, opts), opts) +
          renderHskHtml(hsk, enFirst, global.LP_DICT_HSK_BRIDGE);
      };
      paint(pinyinHit || resolveHskOffline(cleanInput, opts));
      if (!global.LP_DICT_HSK_BRIDGE) {
        await ensureHskBridgeLoaded();
        if (myToken === renderToken) paint(resolveHskOffline(cleanInput, opts));
      }
      return;
    }

    const crossHskOn = getBoolPref(KEYS.crossHsk, false);
    const localReady = Promise.all([ensureRootsLoaded(), ensureEnIndexLoaded(cleanInput), ensureAiDictLoaded(), crossHskOn && ensureHskBridgeLoaded()]);
    let data = resolveEnglishOffline(cleanInput, opts);
    const wordBase = "word:en:" + data.key;
    const deepBase = "deep:en:" + data.key;
    const suffix = opts.contextSentence ? ":" + hashCtxKey(cleanInput, opts.contextSentence, "en") : "";
    const wordKey = wordBase + suffix;
    const deepKey = deepBase + suffix;
    let deepState = "loading";
    let word = null;
    let deep = null;
    let baseWord = null;
    let baseDeep = null;
    let hskMatches = crossHskOn ? null : [];
    let loading = "local";
    let recordedRecent = false;
    function mergedWord() {
      const merged = Object.assign({}, data, baseWord, baseDeep, word, deep);
      if (suffix) merged.contextTranslation = deep?.contextTranslation || word?.contextTranslation || "";
      return merged;
    }
    function paint() {
      if (myToken !== renderToken) return;
      const merged = mergedWord();
      if (!recordedRecent && !opts.fromRecent && (merged.vi || merged.defEn || (merged.aiTerm && merged.aiTerm.viSummary))) {
        recordedRecent = true;
        recordRecentTerm({
          term: merged.term || stripPosTag(cleanInput),
          lang: "en",
          vi: merged.vi || (merged.aiTerm && merged.aiTerm.viSummary) || merged.defEn || "",
          pos: merged.pos || ""
        });
      }
      bodyEl.innerHTML = srsSlot(buildResolvedPayload("en", merged, cleanInput, opts), opts) +
        renderEnglishHtml(merged, hskMatches, crossHskOn, loading, opts, deepState);
    }
    onDeepLookup = loadDeep;
    paint();
    const cached = Promise.all([idbGet(wordKey), idbGet(deepKey), suffix && idbGet(wordBase), suffix && idbGet(deepBase)]);
    await Promise.all([
      cached.then(values => {
        [word, deep, baseWord, baseDeep] = values;
        deepState = deep ? "done" : canFetch() ? "ready" : "offline";
        paint();
      }),
      localReady.then(() => {
        if (myToken !== renderToken) return;
        data = resolveEnglishOffline(cleanInput, opts);
        hskMatches = crossHskOn ? resolveHskMatchesForEnglish(cleanInput, opts) : [];
        paint();
      })
    ]);
    if (myToken !== renderToken) return;
    // Only an exact sentence hit can satisfy a context-dependent enrichment.
    const merged = Object.assign({}, data, word, deep);
    const needsOnline = allowOnline && canFetch() &&
      (!merged.vi ? !merged.aiTerm : (!merged.exEn || (!merged.pos && !merged.ipa && merged.domain === "IELTS-S")));
    loading = needsOnline ? "online" : false;
    paint();
    if (needsOnline) {
      const result = await fetchAndCache(wordKey, async () => {
        const extra = await fetchOnlineEnglishEnrichment(cleanInput, opts);
        return extra ? Object.assign({}, word, extra) : null;
      });
      if (result) word = result;
      loading = false;
      paint();
    }

    async function loadDeep() {
      if (!["ready", "error"].includes(deepState)) return;
      deepState = "busy";
      paint();
      const result = await fetchAndCache(deepKey, async () => {
        const raw = await callDictProxy(dictPayload("deep", stripPosTag(cleanInput), "en", opts));
        return raw ? normalizeWordResult(raw) : null;
      });
      if (result) deep = result;
      deepState = result ? "done" : "error";
      paint();
    }
  }

  function navigateTo(term, opts) {
    if (currentEntry && (currentEntry.term !== term || currentEntry.opts.mode !== opts.mode || opts.mode === "context")) {
      historyStack.push(currentEntry);
      if (historyStack.length > 20) historyStack.shift();
    }
    currentEntry = { term: String(term || "").trim(), opts: Object.assign({}, opts) };
    renderCurrent(true);
  }

  function goBack() {
    if (!historyStack.length) return;
    currentEntry = historyStack.pop();
    renderCurrent(true);
  }

  function openContext(selectionText, opts) {
    const term = String(selectionText || "").trim();
    if (!term) return;
    const contextOpts = Object.assign({}, opts, { mode: "context" });
    if (isOpen) navigateTo(term, contextOpts);
    else open(term, contextOpts);
  }

  function open(term, opts) {
    const clean = String(term || "").trim();
    if (!clean) return;
    const bd = ensureModalDom();
    recentViewOpen = false;
    updateRecentButtonUi();
    historyStack = [];
    currentEntry = { term: clean, opts: Object.assign({}, opts) };
    isOpen = true;
    window.S4UI?.notifyBackState?.();
    bd.classList.add("open");
    document.body.classList.add("lp-dict-open");
    const sheet = bd.querySelector(".lp-dict-sheet");
    const closeBtn = bd.querySelector("#lpDictCloseBtn");
    if (global.S4UI && typeof global.S4UI.keepDialogFocus === "function" && sheet) {
      if (releaseFocus) { try { releaseFocus(); } catch (e) {} }
      releaseFocus = global.S4UI.keepDialogFocus(sheet, closeBtn);
    }
    ensureCollectorLoaded();
    renderCurrent(opts && opts.allowOnline === false ? false : true);
  }

  window.S4UI?.registerBackHandler?.("lp-word-dict", {
    priority: 100,
    isOpen: () => isOpen,
    close: () => { if (historyStack.length > 0) goBack(); else close(); return true; }
  });

  function close() {
    const bd = document.getElementById("lpDictBackdrop");
    if (bd) bd.classList.remove("open");
    document.body.classList.remove("lp-dict-open");
    isOpen = false;
    window.S4UI?.notifyBackState?.();
    ++renderToken;
    onDeepLookup = null;
    lastResolvedPayload = null;
    if (releaseFocus) {
      try { releaseFocus(); } catch (e) {}
      releaseFocus = null;
    }
  }

  // Helper exposed for vocab pages to decorate example sentences into tappable English tokens
  function formatTappableEnglishHtml(htmlOrText, opts) {
    if (!getBoolPref(KEYS.exTap, true)) return String(htmlOrText || "");
    // Split on HTML tags so we preserve <b style="..."> highlights intact!
    const chunks = String(htmlOrText || "").split(/(<[^>]+>)/g);
    const parentWord = opts && opts.parentWord ? String(opts.parentWord) : "";
    return chunks.map(part => {
      if (!part || part.startsWith("<")) return part;
      return part.replace(/([A-Za-z][A-Za-z'-]{2,26})/g, (m) => {
        if (EN_SKIP_TAP.has(m.toLowerCase())) return m;
        return `<span class="lp-ex-tap-word" role="button" tabindex="0" data-dict-term="${esc(m)}" data-dict-kind="example" data-parent-word="${esc(parentWord)}">${m}</span>`;
      });
    }).join("");
  }

  global.S4Dict = {
    version: "2.0",
    openContext: openContext,
    ensureHskBridgeLoaded: ensureHskBridgeLoaded,
    open: open,
    close: close,
    isOpen: () => isOpen,
    analyzeRoots: (word) => (global.LP_WORD_ROOTS_DATA ? global.LP_WORD_ROOTS_DATA.analyze(word) : null),
    formatTappableEnglishHtml: formatTappableEnglishHtml,
    isExampleTapEnabled: () => getBoolPref(KEYS.exTap, true),
    setExampleTapEnabled: (v) => setBoolPref(KEYS.exTap, !!v),
    isCrossHskEnabled: () => getBoolPref(KEYS.crossHsk, false),
    setCrossHskEnabled: (v) => setBoolPref(KEYS.crossHsk, !!v),
    isHskEnFirstEnabled: () => getBoolPref(KEYS.hskEnFirst, true),
    setHskEnFirstEnabled: (v) => setBoolPref(KEYS.hskEnFirst, !!v)
  };
  global.LPDict = global.S4Dict;
})(window);
