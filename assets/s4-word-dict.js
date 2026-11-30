/**
 * LinguaPath — Unified Bidirectional Word Dictionary & Root Analyzer (S4Dict v1.0)
 * - Supports English (IELTS / TOEIC / Listening / Reading / Speaking) with Latin/Greek Roots,
 *   Vietnamese translation, Academic/Business Context, Bilingual Examples, UK/US Audio,
 *   and an optional toggleable Cross-Learning HSK bridge (EN -> ZH).
 * - Supports HSK (Chinese) in English-First mode: shows clickable English equivalent chips
 *   (linking seamlessly to the English Root Dictionary), Chinese-English examples,
 *   Hanzi character/radical decomposition (214 Radicals), and collapsible Vietnamese gloss.
 * - 100% Lazy-Loaded offline datasets + optional Online Fallback (Free Dict / Gemini) + LRU cache.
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
    geminiKey: "lp_speaking_gemini_key_v1"
  };

  const CACHE_MAX = 200;
  const loadedScripts = Object.create(null);

  // State
  let isOpen = false;
  let currentEntry = null; // { term, opts }
  let lastResolvedPayload = null;
  let historyStack = [];
  let renderToken = 0;
  let releaseFocus = null;
  let escBound = false;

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
      map[key] = Object.assign({ _ts: Date.now() }, val);
      const keys = Object.keys(map);
      if (keys.length > CACHE_MAX) {
        keys.sort((a, b) => (map[a]._ts || 0) - (map[b]._ts || 0));
        keys.slice(0, keys.length - CACHE_MAX).forEach(k => { delete map[k]; });
      }
      localStorage.setItem(KEYS.cache, JSON.stringify(map));
    } catch (e) {}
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
  function ensureEnIndexLoaded() {
    const tasks = [
      loadScriptOnce("assets/s4-dict-local-index.js?v=1", "LP_DICT_LOCAL_INDEX", 12000)
    ];
    if (global.__LP_EXPANDED_GLOSS_SRC && !global.LP_VOCAB_EXPANDED_GLOSS) {
      tasks.push(loadScriptOnce(global.__LP_EXPANDED_GLOSS_SRC, "LP_VOCAB_EXPANDED_GLOSS", 15000));
    }
    return Promise.all(tasks);
  }
  function ensureHskBridgeLoaded() {
    return loadScriptOnce("assets/s4-dict-hsk-bridge.js?v=1", "LP_DICT_HSK_BRIDGE", 12000);
  }
  function ensureHskTtsLoaded() {
    return loadScriptOnce("hsk/hsk-tts.js?v=1", "HskTTS");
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
    switchLang: '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>'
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
      .replace(/[^a-z0-9]/gi, "")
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
    if (global.S4UI && typeof global.S4UI.speak === "function") {
      global.S4UI.speak(clean, lang);
      return;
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
    return text.replace(/([A-Za-z][A-Za-z'-]{1,28})/g, (match) => {
      const low = match.toLowerCase();
      const isHl = hlLow === low || hlWords.has(low) || (hlLow.length >= 4 && low.startsWith(hlLow));
      if (EN_SKIP_TAP.has(low)) {
        return isHl ? `<mark class="lp-dict-hl">${esc(match)}</mark>` : esc(match);
      }
      return `<button type="button" class="lp-dict-ex-tok${isHl ? " is-hl" : ""}" data-dict-jump="${esc(match)}" data-dict-lang="en">${esc(match)}</button>`;
    });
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
      relatedWf: []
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

    // 3. Unified Local Index (18,423 entries) & Live Page Data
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
    let rec = bridge.zh ? bridge.zh[zhKey] : null;

    // If user typed Pinyin or English in HSK mode, attempt clean match
    if (!rec && !hasHanzi(term)) {
      const pyClean = stripToneMarks(term);
      if (pyClean.length >= 2) {
        for (const k of Object.keys(bridge.zh)) {
          if (stripToneMarks(bridge.zh[k][0]) === pyClean) { zhKey = k; rec = bridge.zh[k]; break; }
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
  // 7. Tier 4 Online Fallback (Free Dictionary API + Optional Gemini Key)
  // ---------------------------------------------------------------------------
  async function fetchOnlineEnglishEnrichment(term, existing, opts) {
    if (typeof navigator !== "undefined" && navigator.onLine === false) return null;
    const key = normEn(term);
    if (!key) return null;
    const out = {};

    // 7a. Free Dictionary API for single words (IPA, POS, English def, example)
    if (!key.includes(" ") && (!existing.ipa || !existing.defEn || !existing.exEn)) {
      try {
        const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
        const tm = ctl ? setTimeout(() => ctl.abort(), 4500) : null;
        const resp = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(key)}`, ctl ? { signal: ctl.signal } : {});
        if (tm) clearTimeout(tm);
        if (resp.ok) {
          const json = await resp.json();
          const first = Array.isArray(json) && json[0];
          if (first) {
            const ph = (first.phonetics || []).find(p => p && p.text);
            if (ph && ph.text) out.ipa = ph.text;
            const m0 = (first.meanings || [])[0];
            if (m0) {
              if (m0.partOfSpeech) out.pos = "(" + m0.partOfSpeech + ")";
              const d0 = (m0.definitions || [])[0];
              if (d0 && d0.definition) out.defEn = d0.definition;
              const dEx = (m0.definitions || []).find(d => d && d.example);
              if (dEx && dEx.example) out.exEn = dEx.example;
            }
          }
        }
      } catch (e) {}
    }

    // 7b. Optional Gemini Flash-Lite enrichment ONLY if user already configured their Gemini key
    const apiKey = getGeminiKey();
    if (apiKey && (!existing.vi || !existing.exVi)) {
      try {
        const ctxHint = opts && opts.parentWord ? ` (liên quan đến từ "${opts.parentWord}" trong ${opts.course === "toeic" ? "TOEIC" : "IELTS"})` : "";
        const prompt = `Trả về DUY NHẤT 1 JSON hợp lệ (không markdown) cho từ/cụm tiếng Anh "${term}"${ctxHint}: {"pos":"(n)/(v)/(adj)/(phrase)","ipa":"/.../","vi":"nghĩa tiếng Việt ngắn chuẩn xác","ctx":"ngữ cảnh dùng 1 câu ngắn tiếng Việt","exEn":"1 câu ví dụ chuẩn IELTS/TOEIC","exVi":"dịch tiếng Việt câu ví dụ"}`;
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`;
        const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
        const tm = ctl ? setTimeout(() => ctl.abort(), 7000) : null;
        const r = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2, maxOutputTokens: 280 } }),
          signal: ctl ? ctl.signal : undefined
        });
        if (tm) clearTimeout(tm);
        if (r.ok) {
          const j = await r.json();
          const txt = j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts && j.candidates[0].content.parts[0] && j.candidates[0].content.parts[0].text;
          if (txt) {
            const cleaned = txt.replace(/^```json\s*|\s*```$/gi, "").trim();
            const parsed = JSON.parse(cleaned);
            if (parsed && typeof parsed === "object") {
              if (parsed.pos) out.pos = parsed.pos;
              if (parsed.ipa) out.ipa = parsed.ipa;
              if (parsed.vi) out.vi = parsed.vi;
              if (parsed.ctx) out.ctx = parsed.ctx;
              if (parsed.exEn) out.exEn = parsed.exEn;
              if (parsed.exVi) out.exVi = parsed.exVi;
            }
          }
        }
      } catch (e) {}
    }

    if (Object.keys(out).length) {
      saveCacheEntry("en:" + key, out);
      return out;
    }
    return null;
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
          <button type="button" class="lp-dict-close-btn" id="lpDictCloseBtn" aria-label="Đóng từ điển">${dIcon("close", 16)}</button>
        </div>
        <div class="lp-dict-body modal-scroll" id="lpDictBody"></div>
      </div>`;
    document.body.appendChild(bd);

    bd.addEventListener("click", (e) => {
      if (e.target === bd) close();
    });
    bd.querySelector("#lpDictCloseBtn").addEventListener("click", close);
    bd.querySelector("#lpDictBackBtn").addEventListener("click", goBack);
    bd.querySelector("#lpDictSearchForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = bd.querySelector("#lpDictSearchInput");
      const q = inp ? inp.value.trim() : "";
      if (!q) return;
      navigateTo(q, { lang: "auto", course: currentEntry && currentEntry.opts ? currentEntry.opts.course : "" });
    });

    // Event delegation inside body
    const bodyEl = bd.querySelector("#lpDictBody");
    bodyEl.addEventListener("click", (e) => {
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
            contextSentence: ""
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
        if (currentEntry) renderCurrent(false);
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
          if (currentEntry) renderCurrent(false);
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

    const cogHtml = (roots.cognates && roots.cognates.length)
      ? `<div class="lp-dict-cog-row">
          <span class="lp-dict-sub-lbl">Từ cùng gốc:</span>
          ${roots.cognates.map(c => `<button type="button" class="lp-dict-chip is-cog" data-dict-jump="${esc(c)}" data-dict-lang="en">${esc(c)}</button>`).join("")}
        </div>`
      : "";

    return `<section class="lp-dict-sec">
      <div class="lp-dict-sec-hd">${dIcon("layers", 14)}<span>Cấu tạo &amp; Gốc từ (Root / Etymology)</span></div>
      <div class="lp-dict-morph-row">${chain}</div>
      ${roots.logic ? `<p class="lp-dict-root-logic">${esc(roots.logic)}</p>` : ""}
      ${cogHtml}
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

  function renderEnglishHtml(data, hskMatches, crossHskOn, loadingState) {
    const domText = formatDomainBadge(data.domain, false);
    const domBadge = domText ? `<span class="lp-dict-badge is-dom">${esc(domText)}</span>` : "";
    const safeTerm = esc(data.term);
    const cambridgeUrl = `https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(data.key.replace(/\s+/g, "-"))}`;

    const loadingText = loadingState === "local"
      ? "Đang nạp kho từ điển ngoại tuyến..."
      : "Đang tra bổ sung dịch nghĩa &amp; ví dụ trực tuyến...";

    const meaningBlock = data.vi
      ? `<div class="lp-dict-meaning-vi">${esc(data.vi)}</div>${data.defEn ? `<div class="lp-dict-meaning-en">${esc(data.defEn)}</div>` : ""}`
      : (data.defEn
        ? `<div class="lp-dict-meaning-en is-primary">${esc(data.defEn)}</div>`
        : (loadingState
          ? `<div class="lp-dict-loading">${loadingText}</div>`
          : `<div class="lp-dict-empty-note">Chưa có bản dịch riêng cho từ/cụm này trong kho offline. Bạn có thể mở Cambridge Dictionary bên dưới hoặc gắn Gemini Key để tự động dịch và lưu cache.</div>`));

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
        </div>
        <div class="lp-dict-pron-row">
          ${data.ipa ? `<span class="lp-dict-ipa">${esc(data.ipa)}</span>` : ""}
          <button type="button" class="lp-dict-audio-btn" data-dict-speak-en="${safeTerm}" data-dict-accent="uk">${dIcon("volume", 13)} UK</button>
          <button type="button" class="lp-dict-audio-btn" data-dict-speak-en="${safeTerm}" data-dict-accent="us">${dIcon("volume", 13)} US</button>
        </div>
      </div>

      <section class="lp-dict-sec">
        <div class="lp-dict-sec-hd">${dIcon("book", 14)}<span>${data.vi ? "Giải nghĩa tiếng Việt" : (data.defEn ? "Giải nghĩa tiếng Anh" : "Giải nghĩa")}</span></div>
        ${meaningBlock}
      </section>

      ${renderRootsBlockHtml(data.roots)}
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
        ${prefBar}
      </div>
      ${enFirst ? (enSection + exampleSection + charsSection + viSection) : (viSection + enSection + exampleSection + charsSection)}`;
  }

  // Library Context & 1-Click SRS Collector Bar (Rendered only when opened from Library / reading context)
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
        meaningVi: h.vi || "",
        meaningEn: h.en || "",
        hanViet: h.hanViet || "",
        hskLevel: Number(h.level || 0),
        contextSentence: (opts && opts.contextSentence) || "",
        bookId: (opts && opts.bookId) || "",
        bookTitle: (opts && opts.bookTitle) || "",
        chapterIdx: Number((opts && opts.chapterIdx) || 0)
      };
    }
    const d = obj || {};
    const term = d.word || stripPosTag(cleanInput);
    const defaultC = (opts && opts.targetCourse) || ((opts && opts.course === "toeic") ? "toeic" : "ielts");
    return {
      term: term,
      lang: "en",
      targetCourse: defaultC,
      bookCourse: (opts && opts.course) || defaultC,
      phonetic: d.ipa || "",
      pos: d.pos || "",
      meaningVi: d.vi || "",
      meaningEn: d.defEn || "",
      hanViet: "",
      hskLevel: 0,
      contextSentence: (opts && opts.contextSentence) || "",
      bookId: (opts && opts.bookId) || "",
      bookTitle: (opts && opts.bookTitle) || "",
      chapterIdx: Number((opts && opts.chapterIdx) || 0)
    };
  }

  function highlightTermInContext(sentence, term) {
    const safeSent = esc(sentence || "");
    const t = String(term || "").trim();
    if (!safeSent || !t) return safeSent;
    try {
      const escapedRe = t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = hasHanzi(t) ? new RegExp(escapedRe, "g") : new RegExp("\\b" + escapedRe + "\\b", "gi");
      return safeSent.replace(re, (m) => `<mark class="lp-dict-ctx-mark">${m}</mark>`);
    } catch (e) {
      return safeSent;
    }
  }

  function renderLibrarySrsBarHtml(payload, opts) {
    if (!global.LPVocabCollector || !payload) return "";
    if (!opts || (opts.source !== "library" && !opts.bookId && !opts.contextSentence)) return "";

    const col = global.LPVocabCollector;
    const saved = col.findByTerm(payload.term, payload.lang);
    const course = (saved && saved.targetCourse) || payload.targetCourse || col.resolveDefaultCourse(payload.term, opts.course);
    const courseNames = { ielts: "IELTS SRS", hsk: "HSK SRS", toeic: "TOEIC SRS" };
    const ctxHtml = payload.contextSentence
      ? `<div class="lp-dict-lib-ctx">
           <div class="lp-dict-lib-ctx-lbl">Ngữ cảnh trong sách${opts.bookTitle ? " • " + esc(opts.bookTitle) : ""}</div>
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
            ${saved ? ("✓ Đã lưu vào " + esc(courseNames[course] || "SRS") + " • Bỏ lưu") : ("+ Lưu vào " + esc(courseNames[course] || "SRS"))}
          </button>
        </div>
      </div>`;
  }

  // ---------------------------------------------------------------------------
  // 9. Controller: Open / Navigate / Render / Close
  // ---------------------------------------------------------------------------
  async function renderCurrent(allowOnline) {
    if (!currentEntry) return;
    const myToken = ++renderToken;
    const bodyEl = document.getElementById("lpDictBody");
    const inp = document.getElementById("lpDictSearchInput");
    if (!bodyEl) return;

    const { term, opts } = currentEntry;
    const cleanInput = String(term || "").trim();
    if (inp && document.activeElement !== inp) inp.value = stripPosTag(cleanInput);
    updateBackButton();

    const modeLang = (opts && opts.lang && opts.lang !== "auto")
      ? opts.lang
      : (hasHanzi(cleanInput) ? "zh" : ((opts && opts.course === "hsk" && !/^[a-zA-Z\s'-]+$/.test(cleanInput)) ? "zh" : "en"));

    bodyEl.innerHTML = `<div class="lp-dict-loading" style="padding:24px 0;">Đang tra cứu "${esc(stripPosTag(cleanInput))}"...</div>`;

    if (modeLang === "zh") {
      // Progressive Non-Blocking Render for HSK (< 30ms first paint via live opts.hskEntry!)
      const enFirst = getBoolPref(KEYS.hskEnFirst, true);
      const enIdxPromise = ensureEnIndexLoaded();
      const hskPromise = ensureHskBridgeLoaded();
      const fastHsk = resolveHskOffline(cleanInput, opts);
      if (fastHsk) {
        lastResolvedPayload = buildResolvedPayload("zh", fastHsk, cleanInput, opts);
        bodyEl.innerHTML = renderLibrarySrsBarHtml(lastResolvedPayload, opts) + renderHskHtml(fastHsk, enFirst, global.LP_DICT_HSK_BRIDGE);
        bodyEl.scrollTop = 0;
      }
      if (!global.LP_DICT_HSK_BRIDGE) {
        await hskPromise;
        if (myToken !== renderToken) return;
        const fullHsk = resolveHskOffline(cleanInput, opts);
        lastResolvedPayload = buildResolvedPayload("zh", fullHsk, cleanInput, opts);
        bodyEl.innerHTML = renderLibrarySrsBarHtml(lastResolvedPayload, opts) + renderHskHtml(fullHsk, enFirst, global.LP_DICT_HSK_BRIDGE);
        if (!fastHsk) bodyEl.scrollTop = 0;
      }
      if (!global.LP_DICT_LOCAL_INDEX) {
        await enIdxPromise;
        if (myToken !== renderToken) return;
        const hsk2 = resolveHskOffline(cleanInput, opts);
        lastResolvedPayload = buildResolvedPayload("zh", hsk2, cleanInput, opts);
        bodyEl.innerHTML = renderLibrarySrsBarHtml(lastResolvedPayload, opts) + renderHskHtml(hsk2, enFirst, global.LP_DICT_HSK_BRIDGE);
      }
      return;
    }

    // English mode — Progressive Non-Blocking Render (< 40ms first paint!)
    const crossHskOn = getBoolPref(KEYS.crossHsk, false);
    const enIdxPromise = ensureEnIndexLoaded();
    const hskPromise = crossHskOn ? ensureHskBridgeLoaded() : Promise.resolve(false);
    await ensureRootsLoaded();
    if (myToken !== renderToken) return;

    let data = resolveEnglishOffline(cleanInput, opts);
    let hskMatches = crossHskOn ? (global.LP_DICT_HSK_BRIDGE ? resolveHskMatchesForEnglish(cleanInput, opts) : null) : [];
    const needGlossWait = !!(global.__LP_EXPANDED_GLOSS_SRC && !global.LP_VOCAB_EXPANDED_GLOSS);
    const stillLoadingLocal = (!global.LP_DICT_LOCAL_INDEX || needGlossWait) && (!data.vi || !data.exEn);
    lastResolvedPayload = buildResolvedPayload("en", data, cleanInput, opts);
    bodyEl.innerHTML = renderLibrarySrsBarHtml(lastResolvedPayload, opts) + renderEnglishHtml(data, hskMatches, crossHskOn, stillLoadingLocal ? "local" : false);
    bodyEl.scrollTop = 0;

    // Wait for background indexes if needed
    if (!global.LP_DICT_LOCAL_INDEX || needGlossWait || (crossHskOn && !global.LP_DICT_HSK_BRIDGE)) {
      await Promise.all([enIdxPromise, hskPromise]);
      if (myToken !== renderToken) return;
      data = resolveEnglishOffline(cleanInput, opts);
      hskMatches = crossHskOn ? resolveHskMatchesForEnglish(cleanInput, opts) : [];
    }

    const needsOnline = allowOnline && (!data.vi || !data.exEn) && (typeof navigator === "undefined" || navigator.onLine !== false);
    lastResolvedPayload = buildResolvedPayload("en", data, cleanInput, opts);
    bodyEl.innerHTML = renderLibrarySrsBarHtml(lastResolvedPayload, opts) + renderEnglishHtml(data, hskMatches, crossHskOn, needsOnline ? "online" : false);

    if (needsOnline) {
      const online = await fetchOnlineEnglishEnrichment(cleanInput, data, opts);
      if (myToken !== renderToken) return;
      if (online) {
        const merged = Object.assign({}, data);
        if (!merged.pos && online.pos) merged.pos = online.pos;
        if (!merged.ipa && online.ipa) merged.ipa = online.ipa;
        if (!merged.vi && online.vi) merged.vi = online.vi;
        if (!merged.defEn && online.defEn) merged.defEn = online.defEn;
        if (!merged.ctx && online.ctx) merged.ctx = online.ctx;
        if (!merged.exEn && online.exEn) merged.exEn = online.exEn;
        if (!merged.exVi && online.exVi) merged.exVi = online.exVi;
        lastResolvedPayload = buildResolvedPayload("en", merged, cleanInput, opts);
        bodyEl.innerHTML = renderLibrarySrsBarHtml(lastResolvedPayload, opts) + renderEnglishHtml(merged, hskMatches, crossHskOn, false);
      } else {
        lastResolvedPayload = buildResolvedPayload("en", data, cleanInput, opts);
        bodyEl.innerHTML = renderLibrarySrsBarHtml(lastResolvedPayload, opts) + renderEnglishHtml(data, hskMatches, crossHskOn, false);
      }
    }
  }

  function navigateTo(term, opts) {
    if (currentEntry && currentEntry.term && normEn(currentEntry.term) !== normEn(term)) {
      historyStack.push(currentEntry);
      if (historyStack.length > 20) historyStack.shift();
    }
    currentEntry = { term: String(term || "").trim(), opts: opts || {} };
    renderCurrent(true);
  }

  function goBack() {
    if (!historyStack.length) return;
    currentEntry = historyStack.pop();
    renderCurrent(false);
  }

  function open(term, opts) {
    const clean = String(term || "").trim();
    if (!clean) return;
    const bd = ensureModalDom();
    historyStack = [];
    currentEntry = { term: clean, opts: opts || {} };
    isOpen = true;
    bd.classList.add("open");
    document.body.classList.add("lp-dict-open");
    const sheet = bd.querySelector(".lp-dict-sheet");
    const closeBtn = bd.querySelector("#lpDictCloseBtn");
    if (global.S4UI && typeof global.S4UI.keepDialogFocus === "function" && sheet) {
      if (releaseFocus) { try { releaseFocus(); } catch (e) {} }
      releaseFocus = global.S4UI.keepDialogFocus(sheet, closeBtn);
    }
    renderCurrent(true);
  }

  function close() {
    const bd = document.getElementById("lpDictBackdrop");
    if (bd) bd.classList.remove("open");
    document.body.classList.remove("lp-dict-open");
    isOpen = false;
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
    version: "1.0",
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
