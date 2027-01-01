/**
 * LinguaPath — Custom Vocab Auto-Enrich (2-Tier) & Image OCR (2 Modes)
 * - Tier 1 (Offline, 0đ, instant): built-in decks, S4Dict gloss/index/HSK bridge, optional Free Dictionary API (EN).
 * - Tier 2 (AI batch): fills ONLY missing fields, marks them in `aiFields`, supports BYOK / Proxy / Copy-Prompt fallback.
 * - Image OCR: local Canvas JPEG compression (<= 1280px, < 400 KB), zero image persistence (Luật 91/2025/QH15).
 * - Dual-mode IIFE (Browser global `LPVocabCustom` + Node CommonJS).
 */
(function (global) {
  "use strict";

  const VERSION = "1.0.0";
  const DEFAULT_PROXY_URL = "https://linguapath-ai-proxy.hoangtheanh398.workers.dev";
  const MAX_IMAGE_BYTES = 450 * 1024;
  const TARGET_IMAGE_BYTES = 390 * 1024;
  const DEFAULT_MAX_DIM = 1280;
  const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

  const ENRICHABLE_FIELDS = [
    "phonetic", "pos", "meaningVi", "meaningEn",
    "example", "exampleVi", "trad", "hanViet", "note", "topic"
  ];

  /* -------------------- Shared Store / Storage helpers -------------------- */

  function getStore() {
    if (global && global.LPVocabStore) return global.LPVocabStore;
    if (typeof require === "function") {
      try { return require("./lp-vocab-store.js"); } catch (e) {}
    }
    return null;
  }

  function hasHanzi(s) {
    return /[\u4e00-\u9fff]/.test(String(s || ""));
  }

  function normKey(term, lang) {
    const store = getStore();
    if (store && typeof store.normalizeTermKey === "function") {
      return store.normalizeTermKey(term, lang);
    }
    const raw = String(term || "").trim();
    if (!raw) return "";
    if (lang === "zh" || hasHanzi(raw)) {
      return raw.replace(/[^\u4e00-\u9fff]/g, "").trim() || raw;
    }
    return raw.toLowerCase().replace(/\s+/g, " ");
  }

  function defaultStorage() {
    try {
      if (typeof localStorage !== "undefined" && localStorage) return localStorage;
    } catch (e) {}
    return null;
  }

  function readStorageStr(key, storage) {
    const st = storage || defaultStorage();
    if (!st || typeof st.getItem !== "function") return "";
    try { return String(st.getItem(key) || "").trim(); } catch (e) { return ""; }
  }

  function uniqStrings(arr) {
    const out = [];
    const seen = new Set();
    if (!Array.isArray(arr)) return out;
    for (let i = 0; i < arr.length; i++) {
      const s = String(arr[i] || "").trim();
      if (!s || seen.has(s)) continue;
      seen.add(s);
      out.push(s);
    }
    return out;
  }

  function getLangLabel(lang, langName) {
    if (langName && String(langName).trim()) return String(langName).trim();
    const map = {
      en: "Tiếng Anh",
      zh: "Tiếng Trung",
      ja: "Tiếng Nhật",
      ko: "Tiếng Hàn",
      fr: "Tiếng Pháp",
      de: "Tiếng Đức",
      es: "Tiếng Tây Ban Nha",
      ru: "Tiếng Nga",
      th: "Tiếng Thái"
    };
    const code = String(lang || "en").toLowerCase();
    return map[code] || code.toUpperCase();
  }

  function phoneticGuideForLang(lang) {
    const code = String(lang || "en").toLowerCase();
    if (code === "en") return "IPA chuẩn có dấu /.../ (ví dụ /ɪˈfem.ər.əl/)";
    if (code === "zh") return "Pinyin có dấu thanh điệu (ví dụ xué xí); kèm trad (phồn thể) và hanViet (âm Hán–Việt)";
    if (code === "ja") return "Hiragana kèm Romaji (ví dụ たべる · taberu)";
    if (code === "ko") return "Romanization chuẩn (ví dụ haeng-bok)";
    return "Phiên âm IPA chuẩn hoặc cách đọc phổ biến nhất";
  }

  /* -------------------- AI Availability & Lazy Loader -------------------- */

  function getAiAvailability(storage) {
    const verifier = global && global.LPAIVerifier;
    let apiKey = "";
    let proxyUrl = DEFAULT_PROXY_URL;
    let judgePasskey = "";
    let model = "gemini-2.5-flash";
    let baseUrl = "";

    if (verifier && typeof verifier.getConfig === "function") {
      try {
        const cfg = verifier.getConfig() || {};
        apiKey = String(cfg.apiKey || "").trim();
        proxyUrl = String(cfg.proxyUrl || DEFAULT_PROXY_URL).trim();
        judgePasskey = String(cfg.judgePasskey || "").trim();
        model = String(cfg.model || model).trim() || model;
        baseUrl = String(cfg.baseUrl || "").trim();
      } catch (e) {}
    } else {
      apiKey = readStorageStr("lp_speaking_gemini_key_v1", storage) || readStorageStr("lp_ai_api_key_v1", storage);
      proxyUrl = readStorageStr("lp_ai_proxy_url_v1", storage) || DEFAULT_PROXY_URL;
      judgePasskey = readStorageStr("lp_ai_judge_passkey_v1", storage);
      model = readStorageStr("lp_ai_verifier_model_v1", storage) || model;
      baseUrl = readStorageStr("lp_ai_base_url_v1", storage);
    }

    const cleanProxy = proxyUrl.replace(/\/+$/, "");
    const defaultClean = DEFAULT_PROXY_URL.replace(/\/+$/, "");
    const hasByok = Boolean(apiKey);
    const hasProxy = Boolean(cleanProxy && (judgePasskey || cleanProxy !== defaultClean));
    const canCallAi = hasByok || hasProxy;

    let modeLabel = "Chưa cấu hình AI (dùng Offline / Copy Prompt)";
    if (hasByok && hasProxy) modeLabel = "BYOK (" + model + ") + Proxy dự phòng";
    else if (hasByok) modeLabel = "BYOK (" + model + ")";
    else if (hasProxy) modeLabel = "Proxy AI";

    return {
      hasByok: hasByok,
      hasProxy: hasProxy,
      canCallAi: canCallAi,
      model: model,
      baseUrl: baseUrl,
      modeLabel: modeLabel
    };
  }

  async function ensureAiVerifierLoaded(basePrefix) {
    if (global && global.LPAIVerifier && typeof global.LPAIVerifier.callLlmJson === "function") {
      return global.LPAIVerifier;
    }
    const store = getStore();
    if (!store || typeof store.loadScriptOnce !== "function") return null;
    const prefix = String(basePrefix != null ? basePrefix : "../");
    const normPrefix = prefix && !prefix.endsWith("/") ? (prefix + "/") : prefix;
    try {
      await store.loadScriptOnce(normPrefix + "assets/lp-ai-verifier.js?v=28");
    } catch (e) {
      return null;
    }
    return (global && global.LPAIVerifier) || null;
  }

  /* -------------------- Tier 1: Offline Auto-Enrich -------------------- */

  function buildBuiltInIndex(builtInWords) {
    const priority = { ielts_core: 1, hsk_core: 1, toeic_core: 2, ielts_speaking_vocab: 3 };
    const idx = new Map();
    const list = Array.isArray(builtInWords) ? builtInWords : [];
    for (let i = 0; i < list.length; i++) {
      const bw = list[i];
      if (!bw || !bw.id || !bw.word) continue;
      const lang = String(bw.lang || (hasHanzi(bw.word) ? "zh" : "en")).toLowerCase();
      const k = lang + "::" + normKey(bw.word, lang);
      if (!k || k.endsWith("::")) continue;
      const cur = idx.get(k);
      if (!cur) {
        idx.set(k, bw);
      } else {
        const curP = priority[cur.deckId] || 9;
        const newP = priority[bw.deckId] || 9;
        if (newP < curP) idx.set(k, bw);
      }
    }
    return idx;
  }

  function lookupOfflineGloss(term, lang, opts) {
    const o = opts || {};
    const clean = String(term || "").trim();
    if (!clean) return null;
    const code = String(lang || (hasHanzi(clean) ? "zh" : "en")).toLowerCase();

    if (typeof o.offlineLookup === "function") {
      try {
        const customHit = o.offlineLookup(clean, code);
        if (customHit && typeof customHit === "object") return customHit;
      } catch (e) {}
    }

    const key = normKey(clean, code);
    const own = function (obj, k) {
      return obj && typeof obj === "object" && Object.prototype.hasOwnProperty.call(obj, k) ? obj[k] : null;
    };

    if (code === "en") {
      // 1. Expanded gloss (matches s4-word-dict.js format)
      const gloss = global && global.LP_VOCAB_EXPANDED_GLOSS;
      if (gloss) {
        const gHit = own(gloss.collocs, key) || own(gloss.words, key);
        if (gHit) {
          if (Array.isArray(gHit)) {
            return {
              pos: gHit[0] || "",
              phonetic: gHit[1] || "",
              meaningVi: gHit[2] || "",
              example: gHit[4] || "",
              exampleVi: gHit[5] || ""
            };
          }
          return {
            pos: gHit.pos || "",
            phonetic: gHit.ipa || gHit.phonetic || "",
            meaningVi: gHit.vi || gHit.meaningVi || "",
            meaningEn: gHit.defEn || gHit.meaningEn || "",
            example: gHit.exEn || gHit.example || "",
            exampleVi: gHit.exVi || gHit.exampleVi || ""
          };
        }
      }
      // 2. Local chunked dictionary index (LP_DICT_LOCAL_INDEX / LP_DICT_SPEAKING_FALLBACK)
      const enIdx = (global && (global.LP_DICT_LOCAL_INDEX || global.LP_EN_DICT_INDEX)) || null;
      const row = own(enIdx, key) || own(global && global.LP_DICT_SPEAKING_FALLBACK, key);
      if (row) {
        if (Array.isArray(row)) {
          return {
            pos: row[0] || "",
            phonetic: row[1] || "",
            meaningVi: row[2] || "",
            example: row[3] || "",
            exampleVi: row[4] || ""
          };
        }
        return {
          pos: row.pos || "",
          phonetic: row.ipa || row.phonetic || "",
          meaningVi: row.vi || row.meaningVi || "",
          meaningEn: row.defEn || row.meaningEn || "",
          example: row.exEn || row.example || "",
          exampleVi: row.exVi || row.exampleVi || ""
        };
      }
      return null;
    }

    if (code === "zh") {
      const bridge = (global && (global.LP_DICT_HSK_BRIDGE || global.LP_HSK_DICT_BRIDGE)) || null;
      if (bridge && bridge.zh) {
        const rec = own(bridge.zh, clean.replace(/\s+/g, "")) || own(bridge.zh, key);
        if (rec) {
          if (Array.isArray(rec)) {
            return {
              phonetic: rec[0] || "",
              hanViet: rec[4] || "",
              pos: rec[5] || "",
              meaningEn: rec[6] || "",
              meaningVi: rec[7] || "",
              example: rec[8] || "",
              exampleVi: rec[11] || "",
              trad: rec[12] || ""
            };
          }
          return {
            phonetic: rec.pinyin || rec.phonetic || "",
            hanViet: rec.hanViet || "",
            pos: rec.pos || "",
            meaningEn: rec.defEn || rec.meaningEn || "",
            meaningVi: rec.defVi || rec.meaningVi || "",
            example: rec.exZ || rec.example || "",
            exampleVi: rec.exV || rec.exampleVi || "",
            trad: rec.trad || ""
          };
        }
      }
      if (bridge && bridge.charMap && clean.length === 1) {
        const cm = own(bridge.charMap, clean);
        if (Array.isArray(cm)) {
          return {
            phonetic: cm[0] || "",
            hanViet: cm[2] || "",
            meaningEn: cm[3] || ""
          };
        }
      }
    }

    return null;
  }

  async function fetchFreeDictionaryEn(term, opts) {
    const o = opts || {};
    const clean = String(term || "").trim();
    if (!/^[a-zA-Z][a-zA-Z'-]{1,30}$/.test(clean)) return null;
    const fetchFn = o.fetchFn || (typeof global.fetch === "function" ? global.fetch.bind(global) : null);
    if (!fetchFn) return null;
    const timeoutMs = Number(o.timeoutMs) || 4000;
    const ctl = typeof AbortController === "function" ? new AbortController() : null;
    const timer = ctl ? setTimeout(function () { ctl.abort(); }, timeoutMs) : null;
    try {
      const url = "https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(clean.toLowerCase());
      const res = await fetchFn(url, { signal: ctl ? ctl.signal : undefined });
      if (!res || !res.ok) return null;
      const json = await res.json();
      const entry = Array.isArray(json) ? json[0] : null;
      if (!entry) return null;
      let phonetic = String(entry.phonetic || "").trim();
      if (!phonetic && Array.isArray(entry.phonetics)) {
        const found = entry.phonetics.find(function (p) { return p && p.text; });
        if (found) phonetic = String(found.text).trim();
      }
      const meaning = Array.isArray(entry.meanings) ? entry.meanings[0] : null;
      const pos = meaning ? String(meaning.partOfSpeech || "").trim() : "";
      const def = meaning && Array.isArray(meaning.definitions) ? meaning.definitions[0] : null;
      const meaningEn = def ? String(def.definition || "").trim() : "";
      const example = def ? String(def.example || "").trim() : "";
      if (!phonetic && !meaningEn && !example) return null;
      return { phonetic: phonetic, pos: pos, meaningEn: meaningEn, example: example };
    } catch (e) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function fillEmptyFields(target, sourceObj, opts) {
    const o = opts || {};
    const trackAi = Boolean(o.markAsAi);
    const filled = [];
    if (!sourceObj || typeof sourceObj !== "object") return filled;
    const aiSet = new Set(Array.isArray(target.aiFields) ? target.aiFields : []);

    ENRICHABLE_FIELDS.forEach(function (field) {
      const cur = String(target[field] || "").trim();
      const cand = String(sourceObj[field] || "").trim();
      if (!cur && cand) {
        target[field] = cand;
        filled.push(field);
        if (trackAi) aiSet.add(field);
      }
    });

    if (trackAi) target.aiFields = Array.from(aiSet);
    return filled;
  }

  function addSource(target, tag) {
    const list = uniqStrings(target.enrichSources || []);
    if (tag && list.indexOf(tag) === -1) list.push(tag);
    target.enrichSources = list;
  }

  async function enrichItemOffline(item, opts) {
    const o = opts || {};
    const out = Object.assign({}, item || {});
    out.term = String(out.term || out.word || "").trim();
    if (!out.term) return out;
    out.lang = String(out.lang || o.lang || (hasHanzi(out.term) ? "zh" : "en")).toLowerCase();
    out.aiFields = uniqStrings(out.aiFields || []);
    out.enrichSources = uniqStrings(out.enrichSources || []);

    // 1. Match built-in LinguaPath decks (attaches linkedRef + MP3 audio + fills empty fields)
    const idx = o.builtInIndex || (Array.isArray(o.builtInWords) ? buildBuiltInIndex(o.builtInWords) : null);
    if (idx) {
      const hit = idx.get(out.lang + "::" + normKey(out.term, out.lang));
      if (hit) {
        const store = getStore();
        const meta = store && typeof store.getDeckMeta === "function" ? store.getDeckMeta(hit.deckId) : null;
        if (!out.linkedRef) {
          out.linkedRef = {
            deckId: hit.deckId,
            wordId: hit.id,
            srsKey: hit.srsKey,
            daysKey: hit.daysKey || (meta ? meta.daysKey : "")
          };
        }
        if (!out.localUkAudio && hit.localUkAudio) out.localUkAudio = hit.localUkAudio;
        if (!out.localUsAudio && hit.localUsAudio) out.localUsAudio = hit.localUsAudio;
        if (!out.matchedDeckId) out.matchedDeckId = hit.deckId;
        if (!out.matchedDeckTitle) out.matchedDeckTitle = meta ? meta.shortTitle : hit.deckId;

        let ex = "";
        let exVi = "";
        if (Array.isArray(hit.examples) && hit.examples.length) {
          const parts = String(hit.examples[0] || "").split("\n");
          ex = (parts[0] || "").trim();
          exVi = (parts[1] || "").trim();
        }
        const filled = fillEmptyFields(out, {
          phonetic: out.lang === "zh" ? hit.pinyin : hit.ipa,
          pos: hit.pos,
          meaningVi: hit.defVi,
          meaningEn: hit.defEn,
          example: ex,
          exampleVi: exVi,
          trad: hit.trad,
          hanViet: hit.hanViet
        });
        if ((!Array.isArray(out.col) || !out.col.length) && Array.isArray(hit.col) && hit.col.length) out.col = hit.col.slice();
        if ((!Array.isArray(out.syn) || !out.syn.length) && Array.isArray(hit.syn) && hit.syn.length) out.syn = hit.syn.slice();
        if (filled.length || out.linkedRef) addSource(out, "builtin");
      }
    }

    // 2. Offline S4Dict gloss/index/HSK bridge
    if (!out.meaningVi || !out.phonetic || !out.example || (out.lang === "zh" && !out.hanViet)) {
      const gloss = lookupOfflineGloss(out.term, out.lang, o);
      if (gloss) {
        const filled = fillEmptyFields(out, gloss);
        if (filled.length) addSource(out, "s4dict");
      }
    }

    // 3. Optional Free Dictionary API (English single words only)
    if (o.allowFreeDict === true && out.lang === "en" && (!out.phonetic || !out.meaningEn)) {
      const fd = await fetchFreeDictionaryEn(out.term, o);
      if (fd) {
        const filled = fillEmptyFields(out, fd);
        if (filled.length) addSource(out, "freedict");
      }
    }

    return out;
  }

  function getMissingFields(item) {
    if (!item || typeof item !== "object") return ["meaningVi", "phonetic", "pos", "example", "exampleVi"];
    const lang = String(item.lang || (hasHanzi(item.term || item.word) ? "zh" : "en")).toLowerCase();
    const required = ["meaningVi", "phonetic", "pos", "example", "exampleVi"];
    if (lang === "zh") required.push("hanViet");
    else if (lang === "en") required.push("meaningEn");
    return required.filter(function (f) {
      return !String(item[f] || "").trim();
    });
  }

  function needsAiEnrich(item, opts) {
    const o = opts || {};
    if (!item || !String(item.term || item.word || "").trim()) return false;
    const missing = getMissingFields(item);
    if (o.strict === true) return missing.length > 0;
    return !String(item.meaningVi || "").trim()
      || !String(item.phonetic || "").trim()
      || !String(item.example || "").trim();
  }

  /* -------------------- Tier 2: AI Batch Enrichment -------------------- */

  function buildEnrichPrompt(items, lang, langName) {
    const code = String(lang || "en").toLowerCase();
    const label = getLangLabel(code, langName);
    const guide = phoneticGuideForLang(code);
    const list = (Array.isArray(items) ? items : []).map(function (it) {
      const row = {
        term: String(it.term || it.word || "").trim(),
        missing: getMissingFields(it)
      };
      if (it.pos) row.pos = String(it.pos).trim();
      if (it.meaningVi) row.meaningVi = String(it.meaningVi).trim();
      if (it.phonetic) row.phonetic = String(it.phonetic).trim();
      return row;
    }).filter(function (r) { return r.term; });

    const systemPrompt = "Bạn là biên tập viên từ điển " + label + " cho người Việt. " +
      "Nhiệm vụ: bổ sung chính xác các trường còn thiếu cho từng từ trong danh sách (giữ nguyên term). " +
      "Quy tắc phiên âm cho " + label + ": " + guide + ". " +
      "Ví dụ ngắn gọn, tự nhiên ở trình độ giao tiếp/học thuật. " +
      "CHỈ trả về JSON hợp lệ theo mẫu, không thêm giải thích hay markdown.";

    const schemaHint = '{"items":[{"term":"","phonetic":"","pos":"","meaningVi":"","meaningEn":"","example":"","exampleVi":"","trad":"","hanViet":"","note":""}]}';
    const userPrompt = "Ngôn ngữ: " + label + " (" + code + ").\n" +
      "Danh sách cần bổ sung (chỉ điền rõ những trường còn thiếu):\n" +
      JSON.stringify(list) + "\n" +
      "Trả JSON đúng mẫu: " + schemaHint;

    return {
      systemPrompt: systemPrompt,
      userPrompt: userPrompt,
      copyablePrompt: systemPrompt + "\n\n" + userPrompt
    };
  }

  function stripFencesAndRepair(rawText) {
    let text = String(rawText || "")
      .replace(/<think>[\s\S]*?<\/think>/gi, "")
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    return text;
  }

  function tryParseJsonLoose(candidate) {
    if (!candidate) return null;
    try {
      return JSON.parse(candidate);
    } catch (e) {
      try {
        return JSON.parse(candidate.replace(/,\s*([}\]])/g, "$1"));
      } catch (e2) {
        return null;
      }
    }
  }

  function parseAiVocabResponse(rawText, fallbackLang) {
    const clean = stripFencesAndRepair(rawText);
    if (!clean) return [];
    let parsed = tryParseJsonLoose(clean);

    if (!parsed) {
      const objStart = clean.indexOf("{");
      const objEnd = clean.lastIndexOf("}");
      const arrStart = clean.indexOf("[");
      const arrEnd = clean.lastIndexOf("]");
      const pickArrFirst = arrStart >= 0 && arrEnd > arrStart && (objStart < 0 || arrStart < objStart);
      if (pickArrFirst) {
        parsed = tryParseJsonLoose(clean.slice(arrStart, arrEnd + 1));
      }
      if (!parsed && objStart >= 0 && objEnd > objStart) {
        parsed = tryParseJsonLoose(clean.slice(objStart, objEnd + 1));
      }
      if (!parsed && arrStart >= 0 && arrEnd > arrStart) {
        parsed = tryParseJsonLoose(clean.slice(arrStart, arrEnd + 1));
      }
    }

    let rawList = [];
    if (Array.isArray(parsed)) {
      rawList = parsed;
    } else if (parsed && typeof parsed === "object") {
      if (Array.isArray(parsed.items)) rawList = parsed.items;
      else if (Array.isArray(parsed.words)) rawList = parsed.words;
      else if (Array.isArray(parsed.vocab)) rawList = parsed.vocab;
      else if (Array.isArray(parsed.data)) rawList = parsed.data;
    }
    if (!rawList.length) return [];

    const out = [];
    for (let i = 0; i < rawList.length; i++) {
      const r = rawList[i];
      if (!r || typeof r !== "object") continue;
      const term = String(r.term || r.word || "").trim();
      if (!term) continue;
      const lang = String(r.lang || fallbackLang || (hasHanzi(term) ? "zh" : "en")).toLowerCase();
      const fromImg = Array.isArray(r.fromImage) ? r.fromImage : (Array.isArray(r.fromImageFields) ? r.fromImageFields : []);
      out.push({
        term: term,
        phonetic: String(r.phonetic || r.ipa || r.pinyin || "").trim(),
        pos: String(r.pos || r.type || "").trim(),
        meaningVi: String(r.meaningVi || r.meaning_vi || r.defVi || r.meaning || "").trim(),
        meaningEn: String(r.meaningEn || r.meaning_en || r.defEn || "").trim(),
        example: String(r.example || r.ex || "").trim(),
        exampleVi: String(r.exampleVi || r.example_vi || r.exVi || "").trim(),
        trad: String(r.trad || "").trim(),
        hanViet: String(r.hanViet || r.han_viet || "").trim(),
        note: String(r.note || r.trap || "").trim(),
        topic: String(r.topic || "").trim(),
        lang: lang,
        fromImageFields: uniqStrings(fromImg)
      });
    }
    return out;
  }

  function mergeAiIntoItem(item, aiRec) {
    const out = Object.assign({}, item || {});
    out.aiFields = uniqStrings(out.aiFields || []);
    out.enrichSources = uniqStrings(out.enrichSources || []);
    const filled = fillEmptyFields(out, aiRec, { markAsAi: true });
    if (filled.length) addSource(out, "ai");
    return { item: out, filled: filled };
  }

  async function defaultCallLlm(params) {
    const verifier = global && global.LPAIVerifier;
    if (!verifier || typeof verifier.callLlmJson !== "function") {
      throw new Error("NO_AI_VERIFIER");
    }
    return verifier.callLlmJson(params);
  }

  async function enrichBatchWithAi(items, opts) {
    const o = opts || {};
    const list = Array.isArray(items) ? items : [];
    const defaultLang = String(o.lang || "en").toLowerCase();
    const batchSize = Math.max(1, Math.min(40, Number(o.batchSize) || 15));
    const builtInIndex = o.builtInIndex || (Array.isArray(o.builtInWords) ? buildBuiltInIndex(o.builtInWords) : null);

    // Tier 1: offline first unless skipped
    const working = [];
    for (let i = 0; i < list.length; i++) {
      if (o.skipOffline) {
        const copy = Object.assign({}, list[i]);
        copy.lang = String(copy.lang || defaultLang).toLowerCase();
        copy.aiFields = uniqStrings(copy.aiFields || []);
        copy.enrichSources = uniqStrings(copy.enrichSources || []);
        working.push(copy);
      } else {
        working.push(await enrichItemOffline(list[i], {
          lang: defaultLang,
          builtInIndex: builtInIndex,
          offlineLookup: o.offlineLookup,
          allowFreeDict: Boolean(o.allowFreeDict),
          fetchFn: o.fetchFn
        }));
      }
    }

    const pendingIdx = [];
    for (let i = 0; i < working.length; i++) {
      if (needsAiEnrich(working[i], { strict: o.strict })) {
        pendingIdx.push(i);
      }
    }

    if (!pendingIdx.length) {
      return { items: working, enrichedCount: 0, aiUsed: false, needsFallback: false, fallbackPrompt: "" };
    }

    const pendingItems = pendingIdx.map(function (idx) { return working[idx]; });
    const fullPrompt = buildEnrichPrompt(pendingItems, defaultLang, o.langName);

    const hasCustomCaller = typeof o.callLlm === "function";
    const avail = hasCustomCaller ? { canCallAi: true } : getAiAvailability(o.storage);
    if (!avail.canCallAi) {
      return {
        items: working,
        enrichedCount: 0,
        aiUsed: false,
        needsFallback: true,
        fallbackPrompt: fullPrompt.copyablePrompt,
        error: "Chưa cấu hình API key hoặc Proxy AI"
      };
    }

    const callFn = hasCustomCaller ? o.callLlm : defaultCallLlm;
    const totalBatches = Math.ceil(pendingIdx.length / batchSize);
    let enrichedCount = 0;
    let lastError = "";
    let anySuccess = false;

    for (let b = 0; b < totalBatches; b++) {
      const sliceIndices = pendingIdx.slice(b * batchSize, (b + 1) * batchSize);
      const sliceItems = sliceIndices.map(function (idx) { return working[idx]; });
      const prompt = buildEnrichPrompt(sliceItems, defaultLang, o.langName);
      try {
        const res = await callFn({
          action: "vocab_enrich",
          systemPrompt: prompt.systemPrompt,
          userPrompt: prompt.userPrompt,
          temperature: 0.2,
          maxOutputTokens: 3200,
          timeoutMs: 45000
        });
        const rawText = res && typeof res === "object" ? String(res.rawText || res.text || "") : String(res || "");
        const parsed = parseAiVocabResponse(rawText, defaultLang);
        if (parsed.length) {
          anySuccess = true;
          const byKey = {};
          parsed.forEach(function (rec) {
            const k = normKey(rec.term, rec.lang || defaultLang);
            if (k && !byKey[k]) byKey[k] = rec;
          });
          for (let j = 0; j < sliceIndices.length; j++) {
            const wIdx = sliceIndices[j];
            const k = normKey(working[wIdx].term, working[wIdx].lang || defaultLang);
            const match = byKey[k] || (parsed.length === sliceItems.length ? parsed[j] : null);
            if (match) {
              const merged = mergeAiIntoItem(working[wIdx], match);
              working[wIdx] = merged.item;
              if (merged.filled.length) enrichedCount++;
            }
          }
        }
      } catch (err) {
        lastError = (err && err.message) ? String(err.message) : "Lỗi gọi AI bổ sung từ";
      }
      if (typeof o.onProgress === "function") {
        try {
          o.onProgress({
            done: Math.min(pendingIdx.length, (b + 1) * batchSize),
            total: pendingIdx.length,
            batchIndex: b + 1,
            totalBatches: totalBatches
          });
        } catch (e) {}
      }
    }

    return {
      items: working,
      enrichedCount: enrichedCount,
      aiUsed: anySuccess,
      needsFallback: !anySuccess && Boolean(lastError),
      fallbackPrompt: fullPrompt.copyablePrompt,
      error: lastError || ""
    };
  }

  /* -------------------- Image Compression (Zero Persistence) -------------------- */

  function computeResizeDimensions(width, height, maxDim) {
    const w = Math.max(1, Number(width) || 1);
    const h = Math.max(1, Number(height) || 1);
    const limit = Math.max(64, Number(maxDim) || DEFAULT_MAX_DIM);
    if (w <= limit && h <= limit) return { width: Math.round(w), height: Math.round(h) };
    const ratio = w >= h ? (limit / w) : (limit / h);
    return {
      width: Math.max(1, Math.round(w * ratio)),
      height: Math.max(1, Math.round(h * ratio))
    };
  }

  function estimateBase64Bytes(b64) {
    const clean = String(b64 || "").replace(/^data:[^;]+;base64,/i, "").replace(/\s+/g, "");
    if (!clean) return 0;
    const pad = clean.endsWith("==") ? 2 : (clean.endsWith("=") ? 1 : 0);
    return Math.max(0, Math.floor((clean.length * 3) / 4) - pad);
  }

  function validateImagePayload(imagePayload) {
    if (!imagePayload || typeof imagePayload !== "object") {
      return { ok: false, error: "Thiếu dữ liệu ảnh" };
    }
    const mimeType = String(imagePayload.mimeType || "").split(";")[0].trim().toLowerCase();
    if (!ALLOWED_IMAGE_MIME.has(mimeType)) {
      return { ok: false, error: "Định dạng ảnh không hỗ trợ (chỉ nhận JPEG, PNG, WebP)" };
    }
    const base64 = String(imagePayload.base64 || "").replace(/^data:[^;]+;base64,/i, "").replace(/\s+/g, "");
    if (!base64) {
      return { ok: false, error: "Dữ liệu ảnh trống" };
    }
    const bytes = estimateBase64Bytes(base64);
    if (bytes > MAX_IMAGE_BYTES) {
      return { ok: false, error: "Ảnh vượt giới hạn 450 KB sau khi nén" };
    }
    return { ok: true, mimeType: mimeType, base64: base64, byteLength: bytes };
  }

  async function loadDrawableImage(fileOrBlob) {
    if (typeof createImageBitmap === "function") {
      try {
        const bmp = await createImageBitmap(fileOrBlob);
        return {
          img: bmp,
          width: bmp.width,
          height: bmp.height,
          cleanup: function () { if (typeof bmp.close === "function") bmp.close(); }
        };
      } catch (e) {}
    }
    if (typeof Image === "undefined" || typeof URL === "undefined") {
      throw new Error("Trình duyệt không hỗ trợ xử lý ảnh cục bộ");
    }
    const objUrl = URL.createObjectURL(fileOrBlob);
    try {
      const img = await new Promise(function (resolve, reject) {
        const el = new Image();
        el.onload = function () { resolve(el); };
        el.onerror = function () { reject(new Error("Không thể đọc ảnh đã chọn")); };
        el.src = objUrl;
      });
      return {
        img: img,
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        cleanup: function () { URL.revokeObjectURL(objUrl); }
      };
    } catch (err) {
      URL.revokeObjectURL(objUrl);
      throw err;
    }
  }

  async function compressImageToJpeg(fileOrBlob, opts) {
    if (typeof document === "undefined") {
      throw new Error("compressImageToJpeg requires a browser DOM");
    }
    if (!fileOrBlob || !/^image\//i.test(String(fileOrBlob.type || "image/"))) {
      throw new Error("Tệp đã chọn không phải hình ảnh");
    }
    const o = opts || {};
    const targetBytes = Number(o.targetBytes) || TARGET_IMAGE_BYTES;
    const maxBytes = Number(o.maxBytes) || MAX_IMAGE_BYTES;
    const dimsToTry = [Number(o.maxDim) || DEFAULT_MAX_DIM, 1024, 880];
    const qualities = [0.82, 0.72, 0.60, 0.50];

    const drawable = await loadDrawableImage(fileOrBlob);
    try {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Không khởi tạo được Canvas");

      let best = null;
      for (let di = 0; di < dimsToTry.length; di++) {
        const dim = computeResizeDimensions(drawable.width, drawable.height, dimsToTry[di]);
        canvas.width = dim.width;
        canvas.height = dim.height;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, dim.width, dim.height);
        ctx.drawImage(drawable.img, 0, 0, dim.width, dim.height);

        for (let qi = 0; qi < qualities.length; qi++) {
          const dataUrl = canvas.toDataURL("image/jpeg", qualities[qi]);
          const base64 = dataUrl.replace(/^data:image\/jpeg;base64,/i, "");
          const byteLength = estimateBase64Bytes(base64);
          best = {
            mimeType: "image/jpeg",
            base64: base64,
            dataUrl: dataUrl,
            width: dim.width,
            height: dim.height,
            byteLength: byteLength
          };
          if (byteLength <= targetBytes) return best;
        }
      }
      if (best && best.byteLength <= maxBytes) return best;
      throw new Error("Không thể nén ảnh xuống dưới 450 KB. Hãy chụp gần hơn hoặc cắt bớt viền.");
    } finally {
      drawable.cleanup();
    }
  }

  /* -------------------- Image OCR (2 Modes) & Copy-Prompt Fallback -------------------- */

  function buildOcrPrompt(opts) {
    const o = opts || {};
    const mode = o.mode === "passage" ? "passage" : "list";
    const lang = String(o.lang || "en").toLowerCase();
    const label = getLangLabel(lang, o.langName);
    const guide = phoneticGuideForLang(lang);
    const maxItems = Math.max(5, Math.min(50, Number(o.maxItems) || (mode === "passage" ? 20 : 40)));

    const modeInstruction = mode === "passage"
      ? ("Chế độ TRANG SÁCH / ĐOẠN VĂN: trích xuất 8–" + maxItems + " từ vựng, cụm từ hoặc collocation đáng học nhất từ đoạn văn trên ảnh (bỏ từ quá cơ bản như a/the/is/go). Dùng câu ngắn từ ngữ cảnh trong ảnh làm example khi có thể.")
      : ("Chế độ DANH SÁCH / BẢNG TỪ: trích xuất toàn bộ các mục từ vựng/ghi chú xuất hiện trong ảnh (tối đa " + maxItems + " từ). Giữ nguyên tuyệt đối từ & nghĩa người dùng đã viết/in trên ảnh.");

    const systemPrompt = "Bạn là công cụ OCR và biên tập viên từ điển " + label + " cho người Việt. " +
      modeInstruction + " " +
      "Với mỗi mục, TỰ BỔ SUNG các trường còn thiếu trên ảnh: nghĩa tiếng Việt (meaningVi), nghĩa tiếng Anh ngắn (meaningEn nếu hợp lý), phiên âm (phonetic: " + guide + "), loại từ (pos), câu ví dụ ngắn tự nhiên (example) kèm dịch tiếng Việt (exampleVi), và trad/hanViet nếu là tiếng Trung. " +
      "Đưa tên các trường được đọc trực tiếp từ ảnh vào mảng `fromImage` (ví dụ `[\"term\",\"meaningVi\"]`), để phân biệt với trường do AI tự bổ sung. " +
      "Không trích xuất thông tin cá nhân (tên riêng, SĐT, CCCD, email, địa chỉ). " +
      "CHỈ trả về JSON hợp lệ, không markdown hay giải thích ngoài JSON.";

    const userPrompt = "Ngôn ngữ học: " + label + " (" + lang + ").\n" +
      "Chế độ: " + mode + ".\n" +
      "Trả JSON đúng mẫu: {\"items\":[{\"term\":\"\",\"phonetic\":\"\",\"pos\":\"\",\"meaningVi\":\"\",\"meaningEn\":\"\",\"example\":\"\",\"exampleVi\":\"\",\"trad\":\"\",\"hanViet\":\"\",\"note\":\"\",\"fromImage\":[\"term\"]}]}";

    return {
      mode: mode,
      systemPrompt: systemPrompt,
      userPrompt: userPrompt,
      copyablePrompt: systemPrompt + "\n\n" + userPrompt + "\n(Đính kèm ảnh trang sách / bảng từ vựng của bạn vào tin nhắn này)"
    };
  }

  function decorateOcrItems(parsed, opts) {
    const o = opts || {};
    const sourceTag = String(o.source || "ocr");
    const defaultLang = String(o.lang || "en").toLowerCase();
    return parsed.map(function (rec) {
      const fromSet = new Set(Array.isArray(rec.fromImageFields) ? rec.fromImageFields : ["term"]);
      fromSet.add("term");
      const aiFields = [];
      ENRICHABLE_FIELDS.forEach(function (f) {
        if (String(rec[f] || "").trim() && !fromSet.has(f)) {
          aiFields.push(f);
        }
      });
      return {
        term: rec.term,
        phonetic: rec.phonetic || "",
        pos: rec.pos || "",
        meaningVi: rec.meaningVi || "",
        meaningEn: rec.meaningEn || "",
        example: rec.example || "",
        exampleVi: rec.exampleVi || "",
        trad: rec.trad || "",
        hanViet: rec.hanViet || "",
        note: rec.note || "",
        topic: rec.topic || "",
        lang: rec.lang || defaultLang,
        source: sourceTag,
        fromImageFields: Array.from(fromSet),
        aiFields: aiFields,
        enrichSources: ["ocr"]
      };
    });
  }

  async function postProcessImportedItems(items, opts) {
    const o = opts || {};
    const store = getStore();
    const defaultLang = String(o.lang || "en").toLowerCase();
    let out = Array.isArray(items) ? items.slice() : [];
    const builtInIndex = o.builtInIndex || (Array.isArray(o.builtInWords) ? buildBuiltInIndex(o.builtInWords) : null);

    if (builtInIndex || o.offlineLookup) {
      const enriched = [];
      for (let i = 0; i < out.length; i++) {
        enriched.push(await enrichItemOffline(out[i], {
          lang: defaultLang,
          builtInIndex: builtInIndex,
          offlineLookup: o.offlineLookup,
          allowFreeDict: false
        }));
      }
      out = enriched;
    }

    if (store && typeof store.findDuplicatesForImport === "function" && (o.deckId || Array.isArray(o.builtInWords))) {
      out = store.findDuplicatesForImport(out, {
        deckId: o.deckId || "",
        lang: defaultLang,
        builtInWords: o.builtInWords || []
      }, o.storage);
    }
    return out;
  }

  async function extractVocabFromImage(imagePayload, opts) {
    const o = opts || {};
    const lang = String(o.lang || "en").toLowerCase();
    const prompt = buildOcrPrompt({ mode: o.mode, lang: lang, langName: o.langName, maxItems: o.maxItems });

    const valid = validateImagePayload(imagePayload);
    if (!valid.ok) {
      return { ok: false, needsFallback: false, items: [], mode: prompt.mode, fallbackPrompt: prompt.copyablePrompt, error: valid.error };
    }

    const hasCustomCaller = typeof o.callLlm === "function";
    const avail = hasCustomCaller ? { canCallAi: true } : getAiAvailability(o.storage);
    if (!avail.canCallAi) {
      return {
        ok: false,
        needsFallback: true,
        items: [],
        mode: prompt.mode,
        fallbackPrompt: prompt.copyablePrompt,
        error: "Chưa cấu hình API key hoặc Proxy AI"
      };
    }

    const callFn = hasCustomCaller ? o.callLlm : defaultCallLlm;
    try {
      const res = await callFn({
        action: "vocab_ocr",
        systemPrompt: prompt.systemPrompt,
        userPrompt: prompt.userPrompt,
        chartImage: { mimeType: valid.mimeType, base64: valid.base64 },
        temperature: 0.15,
        maxOutputTokens: 3600,
        timeoutMs: 45000
      });
      const rawText = res && typeof res === "object" ? String(res.rawText || res.text || "") : String(res || "");
      const parsed = parseAiVocabResponse(rawText, lang);
      if (!parsed.length) {
        return {
          ok: false,
          needsFallback: true,
          items: [],
          mode: prompt.mode,
          fallbackPrompt: prompt.copyablePrompt,
          error: "Không trích xuất được từ vựng từ ảnh. Hãy thử chụp rõ hơn hoặc dùng Copy Prompt."
        };
      }
      let items = decorateOcrItems(parsed, { source: "ocr", lang: lang });
      items = await postProcessImportedItems(items, o);
      return {
        ok: true,
        items: items,
        mode: prompt.mode,
        model: res && res.model ? res.model : "",
        tier: res && res.tier ? res.tier : "",
        visionUsed: res && res.visionUsed !== undefined ? Boolean(res.visionUsed) : true,
        fallbackPrompt: prompt.copyablePrompt
      };
    } catch (err) {
      return {
        ok: false,
        needsFallback: true,
        items: [],
        mode: prompt.mode,
        fallbackPrompt: prompt.copyablePrompt,
        error: (err && err.message) ? String(err.message) : "Lỗi quét ảnh AI"
      };
    }
  }

  async function parsePastedAiJson(rawText, opts) {
    const o = opts || {};
    const lang = String(o.lang || "en").toLowerCase();
    const parsed = parseAiVocabResponse(rawText, lang);
    if (!parsed.length) {
      return { ok: false, items: [], error: "Không tìm thấy JSON danh sách từ hợp lệ." };
    }
    let items = decorateOcrItems(parsed, { source: o.source || "ocr_paste", lang: lang });
    items = await postProcessImportedItems(items, o);
    return { ok: true, items: items };
  }

  const api = {
    version: VERSION,
    DEFAULT_PROXY_URL: DEFAULT_PROXY_URL,
    MAX_IMAGE_BYTES: MAX_IMAGE_BYTES,
    TARGET_IMAGE_BYTES: TARGET_IMAGE_BYTES,
    DEFAULT_MAX_DIM: DEFAULT_MAX_DIM,
    getAiAvailability: getAiAvailability,
    ensureAiVerifierLoaded: ensureAiVerifierLoaded,
    buildBuiltInIndex: buildBuiltInIndex,
    lookupOfflineGloss: lookupOfflineGloss,
    fetchFreeDictionaryEn: fetchFreeDictionaryEn,
    enrichItemOffline: enrichItemOffline,
    getMissingFields: getMissingFields,
    needsAiEnrich: needsAiEnrich,
    buildEnrichPrompt: buildEnrichPrompt,
    parseAiVocabResponse: parseAiVocabResponse,
    mergeAiIntoItem: mergeAiIntoItem,
    enrichBatchWithAi: enrichBatchWithAi,
    computeResizeDimensions: computeResizeDimensions,
    estimateBase64Bytes: estimateBase64Bytes,
    validateImagePayload: validateImagePayload,
    compressImageToJpeg: compressImageToJpeg,
    buildOcrPrompt: buildOcrPrompt,
    extractVocabFromImage: extractVocabFromImage,
    parsePastedAiJson: parsePastedAiJson
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  if (global) {
    global.LPVocabCustom = api;
  }
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
