/**
 * LinguaPath — Unified Language-First Vocabulary Store (lp-vocab-store.js)
 * - Unifies EN (IELTS Core, TOEIC, Speaking Vocab & Idioms, Library EN, Listening/Reading stats)
 *   and ZH (HSK 1–6 & 3.0 Modern, Library ZH) plus custom user decks (ready for Phase 2).
 * - Preserves 100% of legacy localStorage SRS & day-log keys with zero data loss.
 * - Matches SM-2 formula in s4-vocab-engine.js / ielts/vocab / hsk/vocab (quality: 0..3).
 * - 100% Zero-PII, Local-First, offline-capable IIFE (Browser + Node CommonJS).
 */
(function (global) {
  "use strict";

  const VERSION = "1.1.0";

  const STORAGE_KEYS = {
    libraryVocab: "lp_library_vocab_v1",
    customDecks: "lp_custom_decks_v1",
    customVocab: "lp_custom_vocab_v1",
    customSrs: "lp_custom_vocab_srs_v1",
    customDays: "lp_custom_vocab_days_v1",
    hubPrefs: "lp_vocab_hub_prefs_v1"
  };

  const SRS_KEYS = {
    ielts_core: { srs: "s4_vocab_srs_v1", days: "s4_vocab_days_v2" },
    toeic_core: { srs: "lp_toeic_vocab_srs_v1", days: "lp_toeic_vocab_days_v1" },
    ielts_speaking_vocab: { srs: "lp_speaking_vocab_srs_v1", days: "lp_speaking_vocab_days_v1" },
    hsk_core: { srs: "lp_hsk_vocab_srs_v1", days: "lp_hsk_vocab_days_v1" },
    custom: { srs: "lp_custom_vocab_srs_v1", days: "lp_custom_vocab_days_v1" },
    // Auxiliary EN skill SRS keys counted in Option A ("1 source, 2 doors")
    ielts_listening: { srs: "s4_listening_srs_v1", days: "s4_listening_days_v1" },
    ielts_reading: { srs: "s4_reading_srs_v1", days: "s4_reading_days_v1" }
  };

  const COURSE_TO_SRS = {
    ielts: SRS_KEYS.ielts_core,
    toeic: SRS_KEYS.toeic_core,
    hsk: SRS_KEYS.hsk_core
  };

  const DECK_DIRS = {
    ielts_core: "ielts/vocab/",
    toeic_core: "toeic/vocab/",
    ielts_speaking_vocab: "ielts/speaking/",
    hsk_core: "hsk/vocab/"
  };

  const LANGUAGES = [
    {
      id: "en",
      code: "en",
      name: "Tiếng Anh",
      shortName: "EN",
      nativeName: "English",
      ttsLocale: "en-US",
      accent: "#2563eb",
      description: "IELTS Core, TOEIC, Speaking Idioms, Tủ sách & Từ tự tạo"
    },
    {
      id: "zh",
      code: "zh",
      name: "Tiếng Trung",
      shortName: "ZH",
      nativeName: "中文",
      ttsLocale: "zh-CN",
      accent: "#dc2626",
      description: "HSK 1–6 & HSK 3.0 Hiện đại, Tủ sách & Từ tự tạo"
    }
  ];

  const LANGUAGE_PRESETS = [
    { id: "ja", code: "ja", name: "Tiếng Nhật", shortName: "JA", nativeName: "日本語", ttsLocale: "ja-JP", accent: "#e11d48", description: "Bộ từ tiếng Nhật cá nhân" },
    { id: "ko", code: "ko", name: "Tiếng Hàn", shortName: "KO", nativeName: "한국어", ttsLocale: "ko-KR", accent: "#7c3aed", description: "Bộ từ tiếng Hàn cá nhân" },
    { id: "fr", code: "fr", name: "Tiếng Pháp", shortName: "FR", nativeName: "Français", ttsLocale: "fr-FR", accent: "#2563eb", description: "Bộ từ tiếng Pháp cá nhân" },
    { id: "de", code: "de", name: "Tiếng Đức", shortName: "DE", nativeName: "Deutsch", ttsLocale: "de-DE", accent: "#ca8a04", description: "Bộ từ tiếng Đức cá nhân" },
    { id: "es", code: "es", name: "Tiếng Tây Ban Nha", shortName: "ES", nativeName: "Español", ttsLocale: "es-ES", accent: "#ea580c", description: "Bộ từ tiếng Tây Ban Nha cá nhân" },
    { id: "ru", code: "ru", name: "Tiếng Nga", shortName: "RU", nativeName: "Русский", ttsLocale: "ru-RU", accent: "#0284c7", description: "Bộ từ tiếng Nga cá nhân" },
    { id: "th", code: "th", name: "Tiếng Thái", shortName: "TH", nativeName: "ไทย", ttsLocale: "th-TH", accent: "#0d9488", description: "Bộ từ tiếng Thái cá nhân" }
  ];

  const LANGUAGE_PRESET_MAP = {};
  LANGUAGE_PRESETS.forEach(function (l) { LANGUAGE_PRESET_MAP[l.code] = l; });

  const BUILT_IN_DECKS = [
    {
      id: "ielts_core",
      lang: "en",
      title: "IELTS Academic Core",
      shortTitle: "IELTS Core",
      tag: "26 chủ đề • Band 4.0–8.0+",
      description: "Từ vựng học thuật IELTS kèm collocations, âm thanh UK/US.",
      catalogCount: 2206,
      srsKey: SRS_KEYS.ielts_core.srs,
      daysKey: SRS_KEYS.ielts_core.days,
      accent: "#2563eb",
      legacyHref: "ielts/vocab/index.html"
    },
    {
      id: "toeic_core",
      lang: "en",
      title: "TOEIC 0–990",
      shortTitle: "TOEIC",
      tag: "4 chặng • 40 cặp dễ nhầm",
      description: "Part 1, Barron's 600, Hackers, ETS & cụm từ công sở.",
      catalogCount: 3470,
      srsKey: SRS_KEYS.toeic_core.srs,
      daysKey: SRS_KEYS.toeic_core.days,
      accent: "#d97706",
      legacyHref: "toeic/vocab/index.html"
    },
    {
      id: "ielts_speaking_vocab",
      lang: "en",
      title: "Speaking Vocab & Idioms",
      shortTitle: "Speaking Idioms",
      tag: "88 bộ • Band 7.0–9.0",
      description: "Collocations, idioms & cụm diễn đạt tự nhiên từ kho Speaking.",
      catalogCount: 9214,
      srsKey: SRS_KEYS.ielts_speaking_vocab.srs,
      daysKey: SRS_KEYS.ielts_speaking_vocab.days,
      accent: "#7c3aed",
      legacyHref: "ielts/speaking/index.html"
    },
    {
      id: "library_en",
      lang: "en",
      title: "Tủ Sách & Bài Học (EN)",
      shortTitle: "Thu hoạch EN",
      tag: "Từ đọc sách & bài viết",
      description: "Các từ tiếng Anh đã lưu khi đọc sách hoặc luyện tập.",
      catalogCount: 0,
      srsKey: SRS_KEYS.ielts_core.srs,
      daysKey: SRS_KEYS.ielts_core.days,
      accent: "#059669",
      legacyHref: "library/index.html",
      isDynamic: true
    },
    {
      id: "hsk_core",
      lang: "zh",
      title: "HSK 1–6 & 3.0 Hiện đại",
      shortTitle: "HSK",
      tag: "5,112 + 100 từ mới • Hán–Việt",
      description: "Pinyin, nghĩa Hán–Việt, bộ thủ, tập viết nét & câu ví dụ.",
      catalogCount: 5212,
      srsKey: SRS_KEYS.hsk_core.srs,
      daysKey: SRS_KEYS.hsk_core.days,
      accent: "#dc2626",
      legacyHref: "hsk/vocab/index.html"
    },
    {
      id: "library_zh",
      lang: "zh",
      title: "Tủ Sách & Bài Học (ZH)",
      shortTitle: "Thu hoạch ZH",
      tag: "Từ đọc sách & truyện Trung",
      description: "Các từ tiếng Trung đã lưu khi đọc trong Tủ Sách.",
      catalogCount: 0,
      srsKey: SRS_KEYS.hsk_core.srs,
      daysKey: SRS_KEYS.hsk_core.days,
      accent: "#059669",
      legacyHref: "library/index.html",
      isDynamic: true
    }
  ];

  const BUILT_IN_DECK_MAP = {};
  BUILT_IN_DECKS.forEach(function (d) { BUILT_IN_DECK_MAP[d.id] = d; });

  const DEFAULT_PREFS = {
    lang: "en",
    deckId: "all",
    dailyNewLimit: 20,
    reviewCap: 100,
    queueOrder: "mix",
    autoAudio: true
  };

  /* -------------------- Utility helpers -------------------- */

  function hasHanzi(s) {
    return /[\u4e00-\u9fff]/.test(String(s || ""));
  }

  function stripHtml(s) {
    return String(s || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  }

  function localDateStr(dateObj) {
    const d = dateObj instanceof Date ? dateObj : new Date(dateObj || Date.now());
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function getTodayStr(nowMs) {
    return localDateStr(new Date(typeof nowMs === "number" ? nowMs : Date.now()));
  }

  function defaultStorage() {
    try {
      if (typeof global !== "undefined" && global.localStorage) return global.localStorage;
    } catch (e) {}
    return null;
  }

  function readJson(key, fallback, storage) {
    const st = storage || defaultStorage();
    if (!st || !key) return fallback;
    try {
      const raw = st.getItem(key);
      if (raw == null || raw === "") return fallback;
      const parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, value, storage) {
    const st = storage || defaultStorage();
    if (!st || !key) return false;
    try {
      st.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function normalizeBasePrefix(basePrefix) {
    if (basePrefix == null) return "../";
    const s = String(basePrefix);
    if (!s) return "";
    return s.endsWith("/") ? s : (s + "/");
  }

  function resolvePosixPath(baseDir, relPath) {
    const joined = (baseDir ? (baseDir.replace(/\/+$/, "") + "/") : "") + relPath;
    const parts = joined.split("/");
    const stack = [];
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (!p || p === ".") continue;
      if (p === "..") {
        if (stack.length && stack[stack.length - 1] !== "..") stack.pop();
        else stack.push("..");
      } else {
        stack.push(p);
      }
    }
    return stack.join("/");
  }

  /**
   * Resolves media paths from any legacy deck into a path relative to the caller page
   * (default basePrefix="../" for /vocab/index.html).
   */
  function resolveMediaPath(rawPath, deckId, basePrefix) {
    const raw = String(rawPath || "").trim();
    if (!raw) return "";
    if (/^(https?:)?\/\//i.test(raw) || raw.startsWith("data:") || raw.startsWith("blob:")) {
      return raw;
    }
    const prefix = normalizeBasePrefix(basePrefix);
    let cleaned = raw.replace(/\\/g, "/").replace(/^\.\//, "");

    if (cleaned.startsWith("/")) {
      return cleaned;
    }

    if (cleaned.startsWith("../../")) {
      return prefix + cleaned.slice(6);
    }

    const deckDir = DECK_DIRS[deckId] || "";
    if (cleaned.startsWith("../")) {
      const repoRel = resolvePosixPath(deckDir, cleaned);
      return prefix + repoRel;
    }

    if (deckDir) {
      return prefix + deckDir + cleaned;
    }

    return prefix + cleaned;
  }

  function normalizeTermKey(term, lang) {
    const raw = String(term || "").trim();
    if (!raw) return "";
    if (lang === "zh" || hasHanzi(raw)) {
      return raw.replace(/[^\u4e00-\u9fff]/g, "").trim() || raw;
    }
    return raw.toLowerCase().replace(/\s+/g, " ");
  }

  function ensureStringArray(val) {
    if (!Array.isArray(val)) return [];
    const out = [];
    for (let i = 0; i < val.length; i++) {
      const s = String(val[i] == null ? "" : val[i]).trim();
      if (s) out.push(s);
    }
    return out;
  }

  function getDeckMeta(deckId) {
    return BUILT_IN_DECK_MAP[deckId] || null;
  }

  function getBuiltInDecks(lang) {
    if (!lang) return BUILT_IN_DECKS.slice();
    return BUILT_IN_DECKS.filter(function (d) { return d.lang === lang; });
  }

  function slugifyCode(str, fallback) {
    const s = String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "d")
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "_")
      .replace(/^_+|_+$/g, "");
    return s || (fallback !== undefined ? fallback : "custom");
  }

  function normalizeLangCode(code) {
    const raw = String(code || "").trim();
    if (!raw) return "";
    return slugifyCode(raw, "").replace(/_/g, "-").slice(0, 24);
  }

  function readCustomDecksMap(storage) {
    const raw = readJson(STORAGE_KEYS.customDecks, {}, storage);
    const out = {};
    if (Array.isArray(raw)) {
      for (let i = 0; i < raw.length; i++) {
        const d = raw[i];
        if (d && d.id) out[String(d.id)] = Object.assign({}, d);
      }
      return out;
    }
    if (raw && typeof raw === "object") {
      Object.keys(raw).forEach(function (k) {
        const d = raw[k];
        if (d && typeof d === "object") {
          const id = String(d.id || k);
          if (id) out[id] = Object.assign({}, d, { id: id });
        }
      });
    }
    return out;
  }

  function writeCustomDecksMap(map, storage) {
    return writeJson(STORAGE_KEYS.customDecks, (map && typeof map === "object" && !Array.isArray(map)) ? map : {}, storage);
  }

  function normalizeDeckOutput(d) {
    const lang = String(d.lang || "en").toLowerCase();
    const meta = (d.langMeta && typeof d.langMeta === "object") ? Object.assign({}, d.langMeta) : null;
    const title = String(d.name || d.title || "Bộ từ cá nhân").trim() || "Bộ từ cá nhân";
    return {
      id: String(d.id),
      lang: lang,
      title: title,
      shortTitle: String(d.shortTitle || title),
      tag: String(d.tag || "Bộ từ cá nhân"),
      description: String(d.description || ""),
      srsKey: SRS_KEYS.custom.srs,
      daysKey: SRS_KEYS.custom.days,
      accent: String(d.color || d.accent || "#0ea5e9"),
      langMeta: meta,
      isCustom: true,
      createdAt: Number(d.createdAt || 0),
      updatedAt: Number(d.updatedAt || 0)
    };
  }

  function getCustomDecks(lang, storage) {
    const map = readCustomDecksMap(storage);
    const filterLang = lang ? String(lang).toLowerCase() : "";
    return Object.keys(map).map(function (k) {
      return map[k];
    }).filter(function (d) {
      if (!d || !d.id) return false;
      if (filterLang && String(d.lang || "en").toLowerCase() !== filterLang) return false;
      return true;
    }).map(normalizeDeckOutput).sort(function (a, b) {
      if (a.createdAt && b.createdAt && a.createdAt !== b.createdAt) return a.createdAt - b.createdAt;
      return a.title.localeCompare(b.title);
    });
  }

  function getLanguages(storage) {
    const byId = {};
    const out = LANGUAGES.map(function (l) {
      const copy = Object.assign({}, l);
      byId[copy.id] = copy;
      return copy;
    });

    function registerLang(codeRaw, meta) {
      const code = normalizeLangCode(codeRaw);
      if (!code) return;
      const preset = LANGUAGE_PRESET_MAP[code] || null;
      const m = (meta && typeof meta === "object") ? meta : null;
      if (byId[code]) {
        if (byId[code].isCustom && m) {
          if (m.name && byId[code].name === code.toUpperCase()) byId[code].name = String(m.name);
          if (m.nativeName && byId[code].nativeName === code.toUpperCase()) byId[code].nativeName = String(m.nativeName);
          if (m.shortName && byId[code].shortName === code.toUpperCase()) byId[code].shortName = String(m.shortName);
          if (m.ttsLocale && !byId[code].ttsLocale) byId[code].ttsLocale = String(m.ttsLocale);
          if (m.accent && byId[code].accent === "#0ea5e9") byId[code].accent = String(m.accent);
        }
        return;
      }
      const fallbackName = preset ? preset.name : code.toUpperCase();
      const entry = {
        id: code,
        code: code,
        name: String((m && m.name) || fallbackName),
        shortName: String((m && m.shortName) || (preset ? preset.shortName : code.toUpperCase().slice(0, 3))),
        nativeName: String((m && m.nativeName) || (preset ? preset.nativeName : fallbackName)),
        ttsLocale: String((m && m.ttsLocale) || (preset ? preset.ttsLocale : code)),
        accent: String((m && m.accent) || (preset ? preset.accent : "#0ea5e9")),
        description: String((m && m.description) || (preset ? preset.description : "Bộ từ cá nhân")),
        isCustom: true
      };
      byId[code] = entry;
      out.push(entry);
    }

    const customDecks = getCustomDecks(null, storage);
    customDecks.forEach(function (d) {
      if (d.lang) registerLang(d.lang, d.langMeta);
    });

    const customVocabMap = readCustomVocabMap(storage);
    Object.keys(customVocabMap).forEach(function (k) {
      const item = customVocabMap[k];
      if (item && item.lang) registerLang(item.lang, null);
    });

    return out;
  }

  function createCustomDeck(input, storage) {
    const src = (input && typeof input === "object") ? input : {};
    const name = String(src.name || src.title || "").trim().slice(0, 80);
    if (!name) throw new Error("Tên bộ từ không được để trống");
    const lang = normalizeLangCode(src.lang || "en") || "en";
    const preset = LANGUAGE_PRESET_MAP[lang] || null;
    const now = typeof src.nowMs === "number" ? src.nowMs : Date.now();
    const map = readCustomDecksMap(storage);

    let id = String(src.id || "").trim();
    if (!id) {
      const slug = slugifyCode(name, "deck").slice(0, 24);
      const rand = Math.random().toString(36).slice(2, 6);
      id = "cdeck_" + lang + "_" + slug + "_" + now.toString(36).slice(-4) + rand;
      while (map[id]) {
        id = "cdeck_" + lang + "_" + slug + "_" + Math.random().toString(36).slice(2, 8);
      }
    }

    const langMeta = (src.langMeta && typeof src.langMeta === "object")
      ? Object.assign({}, src.langMeta)
      : (preset ? {
          name: preset.name,
          shortName: preset.shortName,
          nativeName: preset.nativeName,
          ttsLocale: preset.ttsLocale,
          accent: preset.accent
        } : null);

    const record = {
      id: id,
      lang: lang,
      name: name,
      title: name,
      shortTitle: String(src.shortTitle || name).trim().slice(0, 40) || name,
      tag: String(src.tag || "Bộ từ cá nhân").trim().slice(0, 60) || "Bộ từ cá nhân",
      description: String(src.description || "").trim().slice(0, 240),
      color: String(src.color || src.accent || (preset ? preset.accent : "#0ea5e9")).trim() || "#0ea5e9",
      langMeta: langMeta,
      createdAt: Number(src.createdAt || now),
      updatedAt: now
    };
    map[id] = record;
    writeCustomDecksMap(map, storage);
    return normalizeDeckOutput(record);
  }

  function updateCustomDeck(deckId, patch, storage) {
    const id = String(deckId || "").trim();
    if (!id) return null;
    const map = readCustomDecksMap(storage);
    const existing = map[id];
    if (!existing) return null;
    const p = (patch && typeof patch === "object") ? patch : {};
    const next = Object.assign({}, existing);
    if (p.name !== undefined || p.title !== undefined) {
      const nextName = String(p.name !== undefined ? p.name : p.title).trim().slice(0, 80);
      if (!nextName) throw new Error("Tên bộ từ không được để trống");
      next.name = nextName;
      next.title = nextName;
      if (p.shortTitle === undefined) next.shortTitle = nextName.slice(0, 40);
    }
    if (p.shortTitle !== undefined) next.shortTitle = String(p.shortTitle || next.name).trim().slice(0, 40);
    if (p.color !== undefined || p.accent !== undefined) {
      next.color = String(p.color !== undefined ? p.color : p.accent).trim() || "#0ea5e9";
    }
    if (p.description !== undefined) next.description = String(p.description || "").trim().slice(0, 240);
    if (p.tag !== undefined) next.tag = String(p.tag || "Bộ từ cá nhân").trim().slice(0, 60);
    if (p.langMeta !== undefined && p.langMeta && typeof p.langMeta === "object") {
      next.langMeta = Object.assign({}, existing.langMeta || {}, p.langMeta);
    }
    next.updatedAt = typeof p.nowMs === "number" ? p.nowMs : Date.now();
    map[id] = next;
    writeCustomDecksMap(map, storage);
    return normalizeDeckOutput(next);
  }

  function deleteCustomDeck(deckId, opts, storage) {
    const id = String(deckId || "").trim();
    if (!id) return { ok: false, deckId: "", removedWordCount: 0, movedWordCount: 0 };
    const o = (opts && typeof opts === "object") ? opts : {};
    const map = readCustomDecksMap(storage);
    const existed = !!map[id];
    if (existed) {
      delete map[id];
      writeCustomDecksMap(map, storage);
    }

    const moveTo = String(o.moveWordsToDeckId || "").trim();
    const vocabMap = readCustomVocabMap(storage);
    const customSrs = readSrsMap(SRS_KEYS.custom.srs, storage);
    let removedWordCount = 0;
    let movedWordCount = 0;
    let vocabChanged = false;
    let srsChanged = false;
    const now = typeof o.nowMs === "number" ? o.nowMs : Date.now();

    Object.keys(vocabMap).forEach(function (wid) {
      const item = vocabMap[wid];
      if (!item || String(item.deckId || "") !== id) return;
      if (moveTo && moveTo !== id) {
        vocabMap[wid] = Object.assign({}, item, { deckId: moveTo, updatedAt: now });
        movedWordCount++;
        vocabChanged = true;
      } else {
        const linked = normalizeLinkedRef(item.linkedRef);
        delete vocabMap[wid];
        removedWordCount++;
        vocabChanged = true;
        if (!linked && Object.prototype.hasOwnProperty.call(customSrs, wid)) {
          delete customSrs[wid];
          srsChanged = true;
        }
      }
    });

    if (vocabChanged) writeCustomVocabMap(vocabMap, storage);
    if (srsChanged) writeSrsMap(SRS_KEYS.custom.srs, customSrs, storage);
    return { ok: existed || removedWordCount > 0 || movedWordCount > 0, deckId: id, removedWordCount: removedWordCount, movedWordCount: movedWordCount };
  }

  function ensureCustomLanguage(langSpec, storage) {
    let spec = {};
    if (typeof langSpec === "string") {
      spec = { code: langSpec };
    } else if (langSpec && typeof langSpec === "object") {
      spec = Object.assign({}, langSpec);
    }
    let code = normalizeLangCode(spec.code || spec.id || "");
    if (!code && spec.name) {
      code = slugifyCode(spec.name, "lang").replace(/_/g, "-").slice(0, 16);
      if (code === "en" || code === "zh") code = "custom-" + code;
    }
    if (!code) throw new Error("Mã hoặc tên ngôn ngữ không hợp lệ");

    const builtInLang = LANGUAGES.find(function (l) { return l.id === code; });
    const preset = LANGUAGE_PRESET_MAP[code] || null;
    const name = String(spec.name || (builtInLang ? builtInLang.name : (preset ? preset.name : code.toUpperCase()))).trim().slice(0, 40);
    const shortName = String(spec.shortName || (builtInLang ? builtInLang.shortName : (preset ? preset.shortName : code.toUpperCase().slice(0, 3)))).trim().slice(0, 6);
    const nativeName = String(spec.nativeName || (builtInLang ? builtInLang.nativeName : (preset ? preset.nativeName : name))).trim().slice(0, 40);
    const ttsLocale = String(spec.ttsLocale || (builtInLang ? builtInLang.ttsLocale : (preset ? preset.ttsLocale : code))).trim().slice(0, 20);
    const accent = String(spec.accent || (builtInLang ? builtInLang.accent : (preset ? preset.accent : "#0ea5e9"))).trim();

    const langObj = {
      id: code,
      code: code,
      name: name,
      shortName: shortName,
      nativeName: nativeName,
      ttsLocale: ttsLocale,
      accent: accent,
      description: String(spec.description || (preset ? preset.description : ("Bộ từ " + name + " cá nhân"))).trim(),
      isCustom: !builtInLang
    };

    const existing = getCustomDecks(code, storage);
    if (existing.length > 0) {
      return { lang: langObj, deck: existing[0], created: false };
    }

    const deck = createCustomDeck({
      lang: code,
      name: String(spec.defaultDeckName || ("Từ vựng " + name)),
      color: accent,
      description: langObj.description,
      langMeta: {
        name: name,
        shortName: shortName,
        nativeName: nativeName,
        ttsLocale: ttsLocale,
        accent: accent
      }
    }, storage);
    return { lang: langObj, deck: deck, created: true };
  }

  function readCustomVocabMap(storage) {
    const raw = readJson(STORAGE_KEYS.customVocab, {}, storage);
    if (raw && typeof raw === "object" && !Array.isArray(raw)) return raw;
    return {};
  }

  function writeCustomVocabMap(map, storage) {
    return writeJson(STORAGE_KEYS.customVocab, (map && typeof map === "object" && !Array.isArray(map)) ? map : {}, storage);
  }

  function readPrefs(storage) {
    const raw = readJson(STORAGE_KEYS.hubPrefs, {}, storage);
    const merged = Object.assign({}, DEFAULT_PREFS, raw && typeof raw === "object" ? raw : {});
    if (!["mix", "due_first", "new_first"].includes(merged.queueOrder)) merged.queueOrder = "mix";
    merged.dailyNewLimit = Math.max(1, Math.min(200, Number(merged.dailyNewLimit) || 20));
    merged.reviewCap = Math.max(1, Math.min(500, Number(merged.reviewCap) || 100));
    merged.autoAudio = merged.autoAudio !== false;
    return merged;
  }

  function writePrefs(patch, storage) {
    const next = Object.assign({}, readPrefs(storage), patch || {});
    writeJson(STORAGE_KEYS.hubPrefs, next, storage);
    return next;
  }

  /* -------------------- Word Normalizers (Adapters) -------------------- */

  function normalizeIeltsWord(raw, opts) {
    if (!raw || raw.id == null) return null;
    const o = opts || {};
    const basePrefix = o.basePrefix != null ? o.basePrefix : "../";
    const word = String(raw.word || "").trim();
    if (!word) return null;

    const cmap = o.collocationsMap || (typeof global !== "undefined" ? global.LINGUAPATH_VOCAB_COLLOCATIONS : null) || null;
    const cEntry = cmap && cmap[word.toLowerCase()];

    const col = ensureStringArray(raw.col || raw.collocations);
    const mergedCol = col.length ? col : (cEntry ? ensureStringArray(cEntry.collocations) : []);
    const syn = ensureStringArray(raw.syn || raw.synonyms);
    const mergedSyn = syn.length ? syn : (cEntry ? ensureStringArray(cEntry.synonyms) : []);
    const wf = ensureStringArray(raw.wf || raw.wordFamily);
    const mergedWf = wf.length ? wf : (cEntry ? ensureStringArray(cEntry.wordFamily) : []);

    const defVi = String(raw.defVi || raw.vi || raw.defRaw || "").trim();
    const defEn = String(raw.defEn || raw.en || "").trim();

    return {
      id: String(raw.id),
      deckId: "ielts_core",
      lang: "en",
      srsKey: SRS_KEYS.ielts_core.srs,
      daysKey: SRS_KEYS.ielts_core.days,
      topic: String(raw.topic || "Tổng hợp"),
      level: raw.level != null ? raw.level : null,
      word: word,
      norm: normalizeTermKey(word, "en"),
      pos: String(raw.pos || "").trim(),
      ipa: String(raw.ipa || "").trim(),
      pinyin: "",
      pinyinNum: "",
      hanViet: "",
      radical: "",
      trad: "",
      defVi: defVi,
      defEn: defEn,
      defRaw: String(raw.defRaw || (defVi + (defEn ? ("\n" + defEn) : ""))).trim(),
      examples: ensureStringArray(raw.examples),
      col: mergedCol,
      syn: mergedSyn,
      wf: mergedWf,
      trap: String(raw.trap || (cEntry && cEntry.confusable) || "").trim(),
      books: [],
      localUkAudio: resolveMediaPath(raw.localUkAudio || raw.ukAudio || "", "ielts_core", basePrefix),
      localUsAudio: resolveMediaPath(raw.localUsAudio || raw.usAudio || "", "ielts_core", basePrefix),
      source: "ielts_core"
    };
  }

  function normalizeToeicWord(raw, fallbackLevel, opts) {
    if (!raw || raw.id == null) return null;
    const o = opts || {};
    const basePrefix = o.basePrefix != null ? o.basePrefix : "../";
    const word = String(raw.word || "").trim();
    if (!word) return null;

    const lv = Number(raw.level || fallbackLevel || 1);
    const defVi = String(raw.defVi || raw.vi || "").trim();
    const defEn = String(raw.defEn || raw.en || "").trim();

    return {
      id: String(raw.id),
      deckId: "toeic_core",
      lang: "en",
      srsKey: SRS_KEYS.toeic_core.srs,
      daysKey: SRS_KEYS.toeic_core.days,
      topic: String(raw.topic || "Tổng hợp"),
      level: lv,
      word: word,
      norm: normalizeTermKey(word, "en"),
      pos: String(raw.pos || "").trim(),
      ipa: String(raw.ipa || "").trim(),
      pinyin: "",
      pinyinNum: "",
      hanViet: "",
      radical: "",
      trad: "",
      defVi: defVi || String(raw.defRaw || "").trim(),
      defEn: defEn,
      defRaw: String(raw.defRaw || (defVi + (defEn ? ("\n" + defEn) : ""))).trim(),
      examples: ensureStringArray(raw.examples),
      col: ensureStringArray(raw.col || raw.collocations),
      syn: ensureStringArray(raw.syn || raw.synonyms),
      wf: ensureStringArray(raw.wf || raw.wordFamily),
      trap: String(raw.trap || "").trim(),
      books: ensureStringArray(raw.books),
      localUkAudio: resolveMediaPath(raw.localUkAudio || raw.ukAudio || "", "toeic_core", basePrefix),
      localUsAudio: resolveMediaPath(raw.localUsAudio || raw.usAudio || "", "toeic_core", basePrefix),
      source: "toeic_core"
    };
  }

  function normalizeHskWord(raw, opts) {
    if (!raw || raw.id == null) return null;
    const o = opts || {};
    const word = String(raw.word || "").trim();
    if (!word) return null;

    const id = String(raw.id);
    const exExtraMap = o.exExtraMap || (typeof global !== "undefined" ? global.LP_HSK_VOCAB_EX_EXTRA : null) || {};
    const exViMap = o.exViMap || (typeof global !== "undefined" ? global.LP_HSK_VOCAB_EX_VI : null) || {};

    let exObj = (raw.ex && typeof raw.ex === "object") ? Object.assign({}, raw.ex) : null;
    if (!exObj && exExtraMap[id]) exObj = Object.assign({}, exExtraMap[id]);
    if (exObj && !exObj.v && exViMap[id] && exViMap[id].v) {
      exObj.v = exViMap[id].v;
    }

    const examples = [];
    if (exObj && exObj.z) {
      examples.push(String(exObj.z) + (exObj.p ? ("\n" + exObj.p) : "") + (exObj.v ? ("\n" + exObj.v) : (exObj.e ? ("\n" + exObj.e) : "")));
    } else if (Array.isArray(raw.examples)) {
      ensureStringArray(raw.examples).forEach(function (item) { examples.push(item); });
    }

    const rawLevel = raw.level;
    const levelVal = String(rawLevel == null ? "" : rawLevel).trim().toLowerCase() === "3m"
      ? "3m"
      : (Number(rawLevel) >= 1 && Number(rawLevel) <= 6 ? Math.floor(Number(rawLevel)) : 0);

    return {
      id: id,
      deckId: "hsk_core",
      lang: "zh",
      srsKey: SRS_KEYS.hsk_core.srs,
      daysKey: SRS_KEYS.hsk_core.days,
      topic: String(raw.topic || (levelVal === "3m" ? "HSK 3.0 Hiện đại" : ("HSK " + (levelVal || 1)))),
      level: levelVal,
      hsk3: Number(raw.hsk3 || 0) || 0,
      word: word,
      norm: normalizeTermKey(word, "zh"),
      trad: String(raw.trad || "").trim(),
      pos: String(raw.pos || "").trim(),
      ipa: "",
      pinyin: String(raw.pinyin || "").trim(),
      pinyinNum: String(raw.pinyinNum || "").trim(),
      hanViet: String(raw.hanViet || "").trim(),
      radical: String(raw.radical || "").trim(),
      defVi: String(raw.defVi || raw.vi || raw.defEn || "").trim(),
      defEn: String(raw.defEn || raw.en || "").trim(),
      defRaw: String(raw.defVi || raw.defEn || "").trim(),
      ex: exObj,
      examples: examples,
      col: [],
      syn: [],
      wf: [],
      trap: "",
      books: [],
      localUkAudio: "",
      localUsAudio: "",
      source: levelVal === "3m" ? "hsk3_modern" : "hsk_core"
    };
  }

  function normalizeSpeakingVocabWord(raw, lesson, opts) {
    if (!raw || raw.id == null) return null;
    const o = opts || {};
    const basePrefix = o.basePrefix != null ? o.basePrefix : "../";
    const word = String(raw.word || raw.term || "").trim();
    if (!word) return null;

    const audio = resolveMediaPath(raw.audioUrl || raw.ukAudio || "", "ielts_speaking_vocab", basePrefix);
    const usAudio = resolveMediaPath(raw.usAudio || "", "ielts_speaking_vocab", basePrefix);
    const topicTitle = (lesson && (lesson.cleanTitle || lesson.title)) || raw.topic || "Speaking Vocab & Idioms";

    return {
      id: String(raw.id),
      deckId: "ielts_speaking_vocab",
      lang: "en",
      srsKey: SRS_KEYS.ielts_speaking_vocab.srs,
      daysKey: SRS_KEYS.ielts_speaking_vocab.days,
      topic: String(topicTitle),
      lessonId: lesson && lesson.id ? String(lesson.id) : "",
      group: lesson && lesson.group ? String(lesson.group) : "",
      level: null,
      word: word,
      norm: normalizeTermKey(word, "en"),
      pos: String(raw.pos || "").trim(),
      ipa: String(raw.ipa || "").trim(),
      pinyin: "",
      pinyinNum: "",
      hanViet: "",
      radical: "",
      trad: "",
      defVi: String(raw.defVi || raw.vi || raw.defEn || raw.en || "").trim(),
      defEn: String(raw.defEn || raw.en || "").trim(),
      defRaw: String(raw.defVi || raw.vi || raw.defEn || raw.en || "").trim(),
      examples: ensureStringArray(raw.examples),
      col: [],
      syn: [],
      wf: [],
      trap: "",
      books: [],
      localUkAudio: audio,
      localUsAudio: usAudio,
      source: "ielts_speaking_vocab"
    };
  }

  /**
   * Parses window.STUDY4_SPEAKING_DATA through SpeakingParser to guarantee
   * exact `sv_<hash>` SRS ID parity with lp_speaking_vocab_srs_v1.
   */
  function normalizeSpeakingVocabData(speakingData, opts) {
    const o = opts || {};
    const parser = o.SpeakingParser || (typeof global !== "undefined" ? global.SpeakingParser : null);
    if (!speakingData || !parser || typeof parser.init !== "function") {
      return { words: [], lessons: [] };
    }
    const parsed = parser.init(speakingData);
    const allLessons = (parsed && Array.isArray(parsed.lessons)) ? parsed.lessons : [];
    const vocabLessons = allLessons.filter(function (ls) {
      return ls && ls.unitId === "u_1" && ls.type === "vocab_srs";
    });
    const words = [];
    const seen = new Set();
    vocabLessons.forEach(function (ls) {
      (ls.vocabList || []).forEach(function (item) {
        const norm = normalizeSpeakingVocabWord(item, ls, o);
        if (!norm || seen.has(norm.id)) return;
        seen.add(norm.id);
        words.push(norm);
      });
    });
    return {
      words: words,
      lessons: vocabLessons.map(function (ls) {
        return {
          id: String(ls.id),
          title: String(ls.cleanTitle || ls.title || ""),
          group: String(ls.group || ""),
          wordCount: Number(ls.wordCount || (ls.vocabList ? ls.vocabList.length : 0))
        };
      })
    };
  }

  function normalizeLibraryWords(libMap, langFilter) {
    const map = (libMap && typeof libMap === "object" && !Array.isArray(libMap)) ? libMap : {};
    const out = [];
    Object.keys(map).forEach(function (k) {
      const item = map[k];
      if (!item || !item.id) return;
      const term = String(item.term || item.word || "").trim();
      if (!term) return;
      const lang = item.lang || (hasHanzi(term) ? "zh" : "en");
      if (langFilter && lang !== langFilter) return;

      const course = item.targetCourse && COURSE_TO_SRS[item.targetCourse]
        ? item.targetCourse
        : (lang === "zh" ? "hsk" : "ielts");
      const pair = COURSE_TO_SRS[course];
      const deckId = lang === "zh" ? "library_zh" : "library_en";
      const ex = item.contextSentence ? [String(item.contextSentence).trim()] : [];

      out.push({
        id: String(item.id),
        deckId: deckId,
        lang: lang,
        targetCourse: course,
        srsKey: pair.srs,
        daysKey: pair.days,
        topic: item.bookTitle ? ("Sách: " + String(item.bookTitle)) : "Tủ Sách & Tài Liệu",
        level: item.hskLevel || null,
        word: term,
        norm: normalizeTermKey(term, lang),
        trad: "",
        pos: String(item.pos || "").trim(),
        ipa: lang === "zh" ? "" : String(item.phonetic || "").trim(),
        pinyin: lang === "zh" ? String(item.phonetic || "").trim() : "",
        pinyinNum: "",
        hanViet: String(item.hanViet || "").trim(),
        radical: "",
        defVi: String(item.meaningVi || item.meaningEn || "(Từ thu hoạch từ Tủ Sách)").trim(),
        defEn: String(item.meaningEn || "").trim(),
        defRaw: String(item.meaningVi || item.meaningEn || "").trim(),
        examples: ex,
        col: [],
        syn: [],
        wf: [],
        trap: "",
        books: [],
        localUkAudio: "",
        localUsAudio: "",
        bookTitle: String(item.bookTitle || ""),
        source: "library"
      });
    });
    return out;
  }

  function normalizeLinkedRef(raw) {
    if (!raw || typeof raw !== "object") return null;
    const srsKey = String(raw.srsKey || "").trim();
    const wordId = String(raw.wordId || "").trim();
    if (!srsKey || !wordId) return null;
    const deckId = String(raw.deckId || "").trim();
    const meta = deckId ? BUILT_IN_DECK_MAP[deckId] : null;
    const daysKey = String(raw.daysKey || (meta ? meta.daysKey : "") || "").trim();
    return {
      deckId: deckId,
      wordId: wordId,
      srsKey: srsKey,
      daysKey: daysKey
    };
  }

  function normalizeOneCustomWord(item) {
    if (!item || !item.id) return null;
    const word = String(item.term || item.word || "").trim();
    if (!word) return null;
    const lang = normalizeLangCode(item.lang || (hasHanzi(word) ? "zh" : "en")) || "en";
    const linkedRef = normalizeLinkedRef(item.linkedRef);

    let ex = [];
    if (Array.isArray(item.examples) && item.examples.length) {
      ex = ensureStringArray(item.examples);
    } else if (item.example) {
      const exStr = String(item.example).trim();
      const exVi = String(item.exampleVi || "").trim();
      ex = [exVi && exStr.indexOf("\n") === -1 ? (exStr + "\n" + exVi) : exStr];
    }

    const srsKey = linkedRef ? linkedRef.srsKey : SRS_KEYS.custom.srs;
    const daysKey = linkedRef ? linkedRef.daysKey : SRS_KEYS.custom.days;

    return {
      id: String(item.id),
      deckId: String(item.deckId || ("custom_" + lang)),
      lang: lang,
      srsKey: srsKey,
      daysKey: daysKey,
      topic: String(item.topic || "Bộ từ cá nhân"),
      level: null,
      word: word,
      norm: normalizeTermKey(word, lang),
      trad: String(item.trad || "").trim(),
      pos: String(item.pos || "").trim(),
      ipa: lang === "zh" ? "" : String(item.phonetic || item.ipa || "").trim(),
      pinyin: lang === "zh" ? String(item.phonetic || item.pinyin || "").trim() : "",
      pinyinNum: String(item.pinyinNum || "").trim(),
      hanViet: String(item.hanViet || "").trim(),
      radical: String(item.radical || "").trim(),
      defVi: String(item.meaningVi || item.defVi || item.meaningEn || "").trim(),
      defEn: String(item.meaningEn || item.defEn || "").trim(),
      defRaw: String(item.meaningVi || item.defVi || item.meaningEn || "").trim(),
      example: String(item.example || "").trim(),
      exampleVi: String(item.exampleVi || "").trim(),
      examples: ex,
      col: ensureStringArray(item.col),
      syn: ensureStringArray(item.syn),
      wf: ensureStringArray(item.wf),
      note: String(item.note || item.trap || "").trim(),
      trap: String(item.note || item.trap || "").trim(),
      books: [],
      localUkAudio: String(item.localUkAudio || "").trim(),
      localUsAudio: String(item.localUsAudio || "").trim(),
      linkedRef: linkedRef,
      aiFields: ensureStringArray(item.aiFields),
      source: String(item.source || "manual"),
      createdAt: Number(item.createdAt || 0),
      updatedAt: Number(item.updatedAt || 0)
    };
  }

  function normalizeCustomWords(customMap, langFilter) {
    const map = (customMap && typeof customMap === "object" && !Array.isArray(customMap)) ? customMap : {};
    const filter = langFilter ? normalizeLangCode(langFilter) : "";
    const out = [];
    Object.keys(map).forEach(function (k) {
      const w = normalizeOneCustomWord(map[k]);
      if (!w) return;
      if (filter && w.lang !== filter) return;
      out.push(w);
    });
    return out;
  }

  function buildCustomWordRaw(input, existing, nowMs) {
    const src = (input && typeof input === "object") ? input : {};
    const ex = existing && typeof existing === "object" ? existing : null;
    const term = String(src.term !== undefined ? src.term : (src.word !== undefined ? src.word : (ex ? ex.term : ""))).trim();
    if (!term) return null;
    const lang = normalizeLangCode(src.lang || (ex && ex.lang) || (hasHanzi(term) ? "zh" : "en")) || "en";
    const deckId = String(src.deckId || (ex && ex.deckId) || ("custom_" + lang)).trim();
    const phoneticVal = src.phonetic !== undefined ? src.phonetic : (src.ipa !== undefined ? src.ipa : src.pinyin);
    const meaningViVal = src.meaningVi !== undefined ? src.meaningVi : src.defVi;
    const meaningEnVal = src.meaningEn !== undefined ? src.meaningEn : src.defEn;
    const noteVal = src.note !== undefined ? src.note : src.trap;

    const pickStr = function (nextVal, oldVal) {
      if (nextVal === undefined || nextVal === null) return String(oldVal || "").trim();
      return String(nextVal).trim();
    };
    const pickArr = function (nextVal, oldVal) {
      if (nextVal === undefined || nextVal === null) return ensureStringArray(oldVal);
      if (Array.isArray(nextVal)) return ensureStringArray(nextVal);
      if (typeof nextVal === "string") {
        return nextVal.split(/[,;\n]/).map(function (s) { return s.trim(); }).filter(Boolean);
      }
      return ensureStringArray(oldVal);
    };

    const linked = src.linkedRef !== undefined
      ? normalizeLinkedRef(src.linkedRef)
      : (ex ? normalizeLinkedRef(ex.linkedRef) : null);

    let aiFields = pickArr(src.aiFields, ex ? ex.aiFields : []);
    if (!aiFields.length && ex && Array.isArray(ex.aiFields)) aiFields = ensureStringArray(ex.aiFields);

    const id = String((ex && ex.id) || src.id || ("cw_" + lang + "_" + nowMs.toString(36) + "_" + Math.random().toString(36).slice(2, 7)));

    const rec = {
      id: id,
      deckId: deckId,
      lang: lang,
      term: term,
      phonetic: pickStr(phoneticVal, ex && ex.phonetic),
      pos: pickStr(src.pos, ex && ex.pos),
      meaningVi: pickStr(meaningViVal, ex && ex.meaningVi),
      meaningEn: pickStr(meaningEnVal, ex && ex.meaningEn),
      example: pickStr(src.example, ex && ex.example),
      exampleVi: pickStr(src.exampleVi, ex && ex.exampleVi),
      examples: Array.isArray(src.examples) ? ensureStringArray(src.examples) : (ex ? ensureStringArray(ex.examples) : []),
      note: pickStr(noteVal, ex && ex.note),
      trad: pickStr(src.trad, ex && ex.trad),
      hanViet: pickStr(src.hanViet, ex && ex.hanViet),
      radical: pickStr(src.radical, ex && ex.radical),
      pinyinNum: pickStr(src.pinyinNum, ex && ex.pinyinNum),
      topic: pickStr(src.topic, (ex && ex.topic) || "Bộ từ cá nhân") || "Bộ từ cá nhân",
      col: pickArr(src.col, ex && ex.col),
      syn: pickArr(src.syn, ex && ex.syn),
      wf: pickArr(src.wf, ex && ex.wf),
      localUkAudio: pickStr(src.localUkAudio, ex && ex.localUkAudio),
      localUsAudio: pickStr(src.localUsAudio, ex && ex.localUsAudio),
      linkedRef: linked,
      aiFields: Array.from(new Set(aiFields)),
      source: pickStr(src.source, (ex && ex.source) || "manual") || "manual",
      createdAt: Number((ex && ex.createdAt) || src.createdAt || nowMs),
      updatedAt: nowMs
    };
    return rec;
  }

  function mergeEmptyIntoRaw(existing, incoming, nowMs) {
    const out = Object.assign({}, existing);
    const strFields = ["phonetic", "pos", "meaningVi", "meaningEn", "example", "exampleVi", "note", "trad", "hanViet", "radical", "pinyinNum", "localUkAudio", "localUsAudio"];
    const nextAi = new Set(ensureStringArray(existing.aiFields));
    const inAi = new Set(ensureStringArray(incoming.aiFields));

    strFields.forEach(function (f) {
      const cur = String(existing[f] || "").trim();
      const cand = String(incoming[f] || "").trim();
      if (!cur && cand) {
        out[f] = cand;
        if (inAi.has(f)) nextAi.add(f);
      }
    });
    if ((!out.topic || out.topic === "Bộ từ cá nhân") && incoming.topic && incoming.topic !== "Bộ từ cá nhân") {
      out.topic = incoming.topic;
    }
    ["col", "syn", "wf", "examples"].forEach(function (f) {
      const cur = ensureStringArray(existing[f]);
      const cand = ensureStringArray(incoming[f]);
      if (!cur.length && cand.length) {
        out[f] = cand;
        if (inAi.has(f)) nextAi.add(f);
      }
    });
    if (!normalizeLinkedRef(existing.linkedRef) && normalizeLinkedRef(incoming.linkedRef)) {
      out.linkedRef = normalizeLinkedRef(incoming.linkedRef);
    }
    out.aiFields = Array.from(nextAi);
    out.updatedAt = nowMs;
    return out;
  }

  function upsertCustomWord(input, opts, storage) {
    const o = (opts && typeof opts === "object") ? opts : {};
    const now = typeof o.nowMs === "number" ? o.nowMs : Date.now();
    const vocabMap = readCustomVocabMap(storage);
    const idHint = input && input.id ? String(input.id).trim() : "";
    const existing = idHint && vocabMap[idHint] ? vocabMap[idHint] : null;
    const built = buildCustomWordRaw(input, o.mergeEmptyOnly ? null : existing, now);
    if (!built) throw new Error("Từ vựng không được để trống");

    let saved;
    let created = false;
    let updated = false;
    if (existing && o.mergeEmptyOnly) {
      saved = mergeEmptyIntoRaw(existing, built, now);
      updated = true;
    } else if (existing) {
      saved = built;
      updated = true;
    } else {
      saved = built;
      created = true;
    }
    vocabMap[saved.id] = saved;
    writeCustomVocabMap(vocabMap, storage);
    return {
      word: normalizeOneCustomWord(saved),
      raw: saved,
      created: created,
      updated: updated
    };
  }

  function upsertCustomWordsBatch(items, opts, storage) {
    const o = (opts && typeof opts === "object") ? opts : {};
    const now = typeof o.nowMs === "number" ? o.nowMs : Date.now();
    const list = Array.isArray(items) ? items : [];
    const vocabMap = readCustomVocabMap(storage);
    let added = 0;
    let merged = 0;
    let skipped = 0;
    const words = [];
    let dirty = false;

    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (!item || typeof item !== "object") { skipped++; continue; }
      if (item.selected === false || item.importAction === "skip") { skipped++; continue; }
      const term = String(item.term || item.word || "").trim();
      if (!term) { skipped++; continue; }

      const action = item.importAction || (item.existingId && o.defaultMerge ? "merge" : "add");
      const targetId = action === "merge" && item.existingId ? String(item.existingId).trim() : "";
      const existing = targetId && vocabMap[targetId] ? vocabMap[targetId] : null;

      if (action === "merge" && existing) {
        const incoming = buildCustomWordRaw(Object.assign({}, item, { id: existing.id, deckId: existing.deckId }), null, now);
        if (!incoming) { skipped++; continue; }
        const saved = mergeEmptyIntoRaw(existing, incoming, now);
        vocabMap[saved.id] = saved;
        merged++;
        dirty = true;
        words.push(normalizeOneCustomWord(saved));
      } else {
        const deckId = String(item.deckId || o.deckId || ("custom_" + (normalizeLangCode(item.lang || o.lang || (hasHanzi(term) ? "zh" : "en")) || "en")));
        const lang = normalizeLangCode(item.lang || o.lang || (hasHanzi(term) ? "zh" : "en")) || "en";
        const newInput = Object.assign({}, item, { id: "", deckId: deckId, lang: lang });
        const saved = buildCustomWordRaw(newInput, null, now);
        if (!saved) { skipped++; continue; }
        vocabMap[saved.id] = saved;
        added++;
        dirty = true;
        words.push(normalizeOneCustomWord(saved));
      }
    }

    if (dirty) writeCustomVocabMap(vocabMap, storage);
    return { added: added, merged: merged, skipped: skipped, words: words };
  }

  function deleteCustomWord(wordId, storage) {
    const id = String(wordId || "").trim();
    if (!id) return false;
    const vocabMap = readCustomVocabMap(storage);
    if (!Object.prototype.hasOwnProperty.call(vocabMap, id)) return false;
    delete vocabMap[id];
    writeCustomVocabMap(vocabMap, storage);

    // Only delete the card's own key inside lp_custom_vocab_srs_v1 (never touch built-in SRS)
    const customSrs = readSrsMap(SRS_KEYS.custom.srs, storage);
    if (Object.prototype.hasOwnProperty.call(customSrs, id)) {
      delete customSrs[id];
      writeSrsMap(SRS_KEYS.custom.srs, customSrs, storage);
    }
    return true;
  }

  /* -------------------- Duplicate Detection & Import Linking -------------------- */

  function findDuplicatesForImport(candidates, opts, storage) {
    const o = (opts && typeof opts === "object") ? opts : {};
    const deckId = String(o.deckId || "").trim();
    const defaultLang = normalizeLangCode(o.lang || "en") || "en";
    const list = Array.isArray(candidates) ? candidates : [];

    const allCustom = normalizeCustomWords(readCustomVocabMap(storage));
    const sameDeckMap = {};
    const otherCustomMap = {};
    for (let i = 0; i < allCustom.length; i++) {
      const w = allCustom[i];
      if (w.lang !== defaultLang && !o.matchCrossLang) continue;
      const k = w.norm || normalizeTermKey(w.word, w.lang);
      if (!k) continue;
      if (deckId && w.deckId === deckId) {
        if (!sameDeckMap[k]) sameDeckMap[k] = w;
      } else {
        if (!otherCustomMap[k]) otherCustomMap[k] = w;
      }
    }

    const builtInPriority = { ielts_core: 1, hsk_core: 1, toeic_core: 2, ielts_speaking_vocab: 3 };
    const builtInMap = {};
    const builtInWords = Array.isArray(o.builtInWords) ? o.builtInWords : [];
    for (let i = 0; i < builtInWords.length; i++) {
      const bw = builtInWords[i];
      if (!bw || !bw.id || !bw.word) continue;
      const lang = normalizeLangCode(bw.lang || defaultLang) || defaultLang;
      if (lang !== defaultLang && !o.matchCrossLang) continue;
      const k = bw.norm || normalizeTermKey(bw.word, lang);
      if (!k) continue;
      const cur = builtInMap[k];
      if (!cur) {
        builtInMap[k] = bw;
      } else {
        const curP = builtInPriority[cur.deckId] || 9;
        const newP = builtInPriority[bw.deckId] || 9;
        if (newP < curP) builtInMap[k] = bw;
      }
    }

    const seenInBatch = new Set();
    return list.map(function (rawItem) {
      const item = Object.assign({}, rawItem);
      const term = String(item.term || item.word || "").trim();
      const lang = normalizeLangCode(item.lang || defaultLang) || defaultLang;
      const key = normalizeTermKey(term, lang);
      item.lang = lang;

      if (!key) {
        item.dupStatus = "invalid";
        item.selected = false;
        return item;
      }

      if (seenInBatch.has(key)) {
        item.dupStatus = "batch_dup";
        item.selected = false;
        item.importAction = "skip";
        return item;
      }
      seenInBatch.add(key);

      if (sameDeckMap[key]) {
        const existing = sameDeckMap[key];
        item.dupStatus = "same_deck";
        item.selected = false;
        item.importAction = "skip";
        item.existingId = existing.id;
        item.existingWord = existing;
        return item;
      }

      if (builtInMap[key]) {
        const b = builtInMap[key];
        item.dupStatus = "builtin_match";
        item.selected = true;
        item.importAction = "add";
        item.linkedRef = {
          deckId: b.deckId,
          wordId: b.id,
          srsKey: b.srsKey,
          daysKey: b.daysKey || (BUILT_IN_DECK_MAP[b.deckId] ? BUILT_IN_DECK_MAP[b.deckId].daysKey : "")
        };
        if (!item.localUkAudio && b.localUkAudio) item.localUkAudio = b.localUkAudio;
        if (!item.localUsAudio && b.localUsAudio) item.localUsAudio = b.localUsAudio;
        if (!item.phonetic) item.phonetic = (lang === "zh" ? b.pinyin : b.ipa) || "";
        if (!item.pos && b.pos) item.pos = b.pos;
        if (!item.meaningVi && b.defVi) item.meaningVi = b.defVi;
        if (!item.meaningEn && b.defEn) item.meaningEn = b.defEn;
        if (!item.trad && b.trad) item.trad = b.trad;
        if (!item.hanViet && b.hanViet) item.hanViet = b.hanViet;
        if (!item.example && Array.isArray(b.examples) && b.examples.length) {
          const exParts = String(b.examples[0] || "").split("\n");
          item.example = (exParts[0] || "").trim();
          if (!item.exampleVi && exParts[1]) item.exampleVi = exParts[1].trim();
        }
        if ((!Array.isArray(item.col) || !item.col.length) && Array.isArray(b.col) && b.col.length) item.col = b.col.slice();
        if ((!Array.isArray(item.syn) || !item.syn.length) && Array.isArray(b.syn) && b.syn.length) item.syn = b.syn.slice();
        item.matchedDeckId = b.deckId;
        item.matchedDeckTitle = BUILT_IN_DECK_MAP[b.deckId] ? BUILT_IN_DECK_MAP[b.deckId].shortTitle : b.deckId;
        return item;
      }

      if (otherCustomMap[key]) {
        const oc = otherCustomMap[key];
        item.dupStatus = "other_custom";
        item.selected = true;
        item.importAction = "add";
        item.existingId = oc.id;
        item.existingWord = oc;
        return item;
      }

      item.dupStatus = "new";
      item.selected = true;
      item.importAction = "add";
      return item;
    });
  }

  /* -------------------- CSV & Bulk Text Parser / Exporter -------------------- */

  function detectCsvDelimiter(text) {
    const sample = String(text || "").split(/\r?\n/).slice(0, 5).join("\n");
    const counts = { "\t": 0, ",": 0, ";": 0 };
    let inQuotes = false;
    for (let i = 0; i < sample.length; i++) {
      const ch = sample[i];
      if (ch === '"') {
        if (inQuotes && sample[i + 1] === '"') { i++; continue; }
        inQuotes = !inQuotes;
      } else if (!inQuotes && Object.prototype.hasOwnProperty.call(counts, ch)) {
        counts[ch]++;
      }
    }
    if (counts["\t"] > 0 && counts["\t"] >= counts[","] && counts["\t"] >= counts[";"]) return "\t";
    if (counts[";"] > counts[","] && counts[";"] > 0) return ";";
    return ",";
  }

  function parseCsvRows(rawText, delimiter) {
    const text = String(rawText || "").replace(/^\uFEFF/, "");
    if (!text.trim()) return [];
    const delim = delimiter || detectCsvDelimiter(text);
    const rows = [];
    let row = [];
    let cell = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') {
            cell += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          cell += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === delim) {
          row.push(cell);
          cell = "";
        } else if (ch === "\r") {
          if (text[i + 1] === "\n") i++;
          row.push(cell);
          rows.push(row);
          row = [];
          cell = "";
        } else if (ch === "\n") {
          row.push(cell);
          rows.push(row);
          row = [];
          cell = "";
        } else {
          cell += ch;
        }
      }
    }
    if (cell.length > 0 || row.length > 0) {
      row.push(cell);
      rows.push(row);
    }
    return rows.filter(function (r) {
      return r.some(function (c) { return String(c || "").trim() !== ""; });
    });
  }

  const HEADER_ALIASES = {
    term: ["term", "word", "vocab", "vocabulary", "tu", "tu vung", "từ", "từ vựng", "hanzi", "kanji", "hangul", "front", "expression"],
    phonetic: ["phonetic", "ipa", "pinyin", "pronunciation", "phien am", "phiên âm", "reading", "romaji"],
    pos: ["pos", "type", "part_of_speech", "part of speech", "loai tu", "loại từ", "word_type"],
    meaningVi: ["meaning_vi", "meaning", "def_vi", "def", "definition", "nghia", "nghĩa", "nghia tieng viet", "vietnamese", "back", "translation"],
    meaningEn: ["meaning_en", "def_en", "english_meaning", "definition_en", "en_def"],
    example: ["example", "examples", "vi du", "ví dụ", "sentence", "ex"],
    exampleVi: ["example_vi", "vi du dich", "ví dụ dịch", "ex_vi", "example_translation"],
    note: ["note", "notes", "ghi chu", "ghi chú", "trap", "memo", "hint"],
    trad: ["trad", "traditional", "phon the", "phồn thể"],
    hanViet: ["han_viet", "hanviet", "han viet", "hán việt", "sino_viet"],
    topic: ["topic", "category", "tag", "chu de", "chủ đề"]
  };

  function matchHeaderField(headerCell) {
    const norm = String(headerCell || "")
      .replace(/^\uFEFF/, "")
      .trim()
      .toLowerCase()
      .replace(/[\s\-]+/g, "_");
    const normSpace = norm.replace(/_/g, " ");
    const fields = Object.keys(HEADER_ALIASES);
    for (let i = 0; i < fields.length; i++) {
      const f = fields[i];
      const aliases = HEADER_ALIASES[f];
      for (let j = 0; j < aliases.length; j++) {
        if (norm === aliases[j] || normSpace === aliases[j]) return f;
      }
    }
    return "";
  }

  function extractTermDecorations(rawTerm) {
    let s = String(rawTerm || "").trim();
    let phonetic = "";
    let pos = "";
    // Strip leading bullets / numbering: "1. ", "1) ", "- ", "• ", "* "
    s = s.replace(/^\s*(?:\d+[.)]\s+|[-•*]\s+)/, "").trim();
    // Extract /ipa/ or [phonetic]
    const ipaMatch = s.match(/(\/[^\/\r\n]{1,64}\/|\[[^\[\]\r\n]{1,64}\])/);
    if (ipaMatch) {
      phonetic = ipaMatch[1].trim();
      s = (s.slice(0, ipaMatch.index) + " " + s.slice(ipaMatch.index + ipaMatch[0].length)).trim();
    }
    // Extract (n), (v), (adj), (adv), (n.), (v.), (phr.), (idiom), etc.
    const posMatch = s.match(/\((n|v|adj|adv|prep|conj|pron|interj|det|phr|idiom|n\.|v\.|adj\.|adv\.|phr\.|np|vp|noun|verb|adjective|adverb)(?:\s*\/\s*[a-z.]+)*\)/i);
    if (posMatch) {
      pos = posMatch[1].replace(/\.$/, "").toLowerCase();
      s = (s.slice(0, posMatch.index) + " " + s.slice(posMatch.index + posMatch[0].length)).trim();
    }
    s = s.replace(/\s+/g, " ").trim();
    return { term: s, phonetic: phonetic, pos: pos };
  }

  function parseBulkVocabText(rawText, opts) {
    const o = (opts && typeof opts === "object") ? opts : {};
    const defaultLang = normalizeLangCode(o.lang || "") || "";
    const cleaned = String(rawText || "").replace(/^\uFEFF/, "");
    if (!cleaned.trim()) return [];

    const nonCommentLines = cleaned.split(/\r?\n/).filter(function (ln) {
      const t = ln.trim();
      return t && t.charAt(0) !== "#";
    });
    if (!nonCommentLines.length) return [];

    // 1. Detect CSV/TSV with header row
    const delim = detectCsvDelimiter(nonCommentLines.join("\n"));
    const firstRowHasDelim = nonCommentLines[0].indexOf(delim) !== -1;
    if (firstRowHasDelim) {
      const rows = parseCsvRows(nonCommentLines.join("\n"), delim);
      if (rows.length >= 1) {
        const mapped = rows[0].map(matchHeaderField);
        const recognizedCount = mapped.filter(Boolean).length;
        if (recognizedCount >= 2 || (recognizedCount >= 1 && mapped.indexOf("term") !== -1 && rows.length > 1)) {
          const out = [];
          for (let r = 1; r < rows.length; r++) {
            const cols = rows[r];
            const rec = {
              term: "", phonetic: "", pos: "", meaningVi: "", meaningEn: "",
              example: "", exampleVi: "", note: "", trad: "", hanViet: "", topic: "", lang: defaultLang
            };
            for (let c = 0; c < cols.length; c++) {
              const f = mapped[c];
              if (!f) continue;
              rec[f] = String(cols[c] || "").trim();
            }
            if (!rec.term) continue;
            if (!rec.lang) rec.lang = hasHanzi(rec.term) ? "zh" : "en";
            out.push(rec);
          }
          return out;
        }
      }
    }

    // 2. Check headerless quoted CSV (only if first line clearly uses commas/semicolons & quotes or consistent multi-col)
    if (!o.forceFreeform && delim === "," && nonCommentLines[0].indexOf('"') !== -1) {
      const rows = parseCsvRows(nonCommentLines.join("\n"), ",");
      if (rows.length && rows[0].length >= 2) {
        return rows.map(function (cols) {
          const dec = extractTermDecorations(cols[0]);
          const term = dec.term || String(cols[0] || "").trim();
          if (!term) return null;
          return {
            term: term,
            phonetic: dec.phonetic || "",
            pos: dec.pos || "",
            meaningVi: String(cols[1] || "").trim(),
            meaningEn: String(cols[2] || "").trim(),
            example: String(cols[3] || "").trim(),
            exampleVi: String(cols[4] || "").trim(),
            note: String(cols[5] || "").trim(),
            trad: "", hanViet: "", topic: "",
            lang: defaultLang || (hasHanzi(term) ? "zh" : "en")
          };
        }).filter(Boolean);
      }
    }

    // 3. Freeform line-by-line parsing
    const results = [];
    for (let i = 0; i < nonCommentLines.length; i++) {
      const line = nonCommentLines[i].trim();
      if (!line) continue;

      let term = "";
      let phonetic = "";
      let pos = "";
      let meaningVi = "";
      let example = "";
      let note = "";

      if (line.indexOf("\t") !== -1) {
        const parts = line.split("\t").map(function (p) { return p.trim(); });
        const dec = extractTermDecorations(parts[0]);
        term = dec.term;
        phonetic = dec.phonetic;
        pos = dec.pos;
        const rest = parts.slice(1).filter(Boolean);
        for (let r = 0; r < rest.length; r++) {
          const val = rest[r];
          if (!phonetic && (/^\/[^\/]+\/$/.test(val) || /^\[[^\]]+\]$/.test(val))) {
            phonetic = val;
          } else if (!pos && /^\((n|v|adj|adv|prep|conj|pron|phr|idiom)\.?$/i.test(val.replace(/\)$/, ""))) {
            pos = val.replace(/[().]/g, "").toLowerCase();
          } else if (!meaningVi) {
            meaningVi = val;
          } else if (!example) {
            example = val;
          } else if (!note) {
            note = val;
          }
        }
      } else {
        // Split by common separators (keep hyphenated words like "well-being" intact)
        const sepMatch = line.match(/\s+(?:—|–|-|:|\||=)\s+|\s*[:|]\s+/);
        if (sepMatch) {
          const left = line.slice(0, sepMatch.index).trim();
          const right = line.slice(sepMatch.index + sepMatch[0].length).trim();
          const dec = extractTermDecorations(left);
          term = dec.term;
          phonetic = dec.phonetic;
          pos = dec.pos;
          meaningVi = right;
        } else {
          const dec = extractTermDecorations(line);
          term = dec.term;
          phonetic = dec.phonetic;
          pos = dec.pos;
        }
      }

      if (!term) continue;
      results.push({
        term: term,
        phonetic: phonetic,
        pos: pos,
        meaningVi: meaningVi,
        meaningEn: "",
        example: example,
        exampleVi: "",
        note: note,
        trad: "",
        hanViet: "",
        topic: "",
        lang: defaultLang || (hasHanzi(term) ? "zh" : "en")
      });
    }
    return results;
  }

  function csvEscape(val) {
    const s = String(val == null ? "" : val);
    if (/[",\r\n]/.test(s)) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  function exportCustomDeckCsv(words, opts) {
    const o = (opts && typeof opts === "object") ? opts : {};
    const list = Array.isArray(words) ? words : [];
    const header = ["term", "phonetic", "pos", "meaning_vi", "meaning_en", "example", "example_vi", "note", "trad", "han_viet", "topic"];
    const lines = [header.join(",")];
    for (let i = 0; i < list.length; i++) {
      const w = list[i];
      if (!w) continue;
      const term = w.term || w.word || "";
      const phonetic = w.phonetic || w.pinyin || w.ipa || "";
      const meaningVi = w.meaningVi || w.defVi || "";
      const meaningEn = w.meaningEn || w.defEn || "";
      let example = w.example || "";
      let exampleVi = w.exampleVi || "";
      if (!example && Array.isArray(w.examples) && w.examples.length) {
        const parts = String(w.examples[0] || "").split("\n");
        example = (parts[0] || "").trim();
        if (!exampleVi && parts[1]) exampleVi = parts[1].trim();
      }
      const row = [
        term, phonetic, w.pos || "", meaningVi, meaningEn,
        example, exampleVi, w.note || w.trap || "", w.trad || "", w.hanViet || "", w.topic || ""
      ];
      lines.push(row.map(csvEscape).join(","));
    }
    const body = lines.join("\r\n");
    return o.bom === false ? body : ("\uFEFF" + body);
  }

  /* -------------------- SRS (SM-2 parity with existing engines) -------------------- */

  function dueAt(days, nowMs) {
    const d = new Date(typeof nowMs === "number" ? nowMs : Date.now());
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + Math.max(1, Math.round(days)));
    return d.getTime();
  }

  function applyFuzz(interval, noFuzz) {
    if (noFuzz || interval < 7) return interval;
    return Math.round(interval * (0.92 + Math.random() * 0.16));
  }

  /**
   * Computes next SM-2 record.
   * quality: 0 (Quên), 1 (Khó), 2 (Tốt), 3 (Dễ).
   */
  function computeNextSrs(prevRecord, quality, opts) {
    const o = opts || {};
    const now = typeof o.nowMs === "number" ? o.nowMs : Date.now();
    const today = getTodayStr(now);
    const relearned = !!o.relearned;
    const noFuzz = !!o.noFuzz;

    let st = (prevRecord && typeof prevRecord === "object" && !prevRecord.ignored)
      ? Object.assign({}, prevRecord)
      : { reps: 0, interval: 0, ease: 2.5, due: 0, lapses: 0, firstLearnedDate: today };

    if (!st.firstLearnedDate) st.firstLearnedDate = today;
    st.ignored = false;

    const q = Math.max(0, Math.min(3, Math.floor(Number(quality) || 0)));
    if (q === 0) {
      st.reps = 0;
      st.lapses = (Number(st.lapses) || 0) + 1;
      st.ease = Math.max(1.3, (Number(st.ease) || 2.5) - 0.2);
      if (relearned) {
        st.interval = 1;
        st.due = dueAt(1, now);
      } else {
        st.interval = 0;
        st.due = now + 10 * 60 * 1000;
      }
    } else {
      st.reps = (Number(st.reps) || 0) + 1;
      st.ease = Number(st.ease) || 2.5;
      const prevInt = Number(st.interval) || 0;
      if (q === 1) {
        st.reps = Math.max(1, st.reps - 1);
        st.interval = prevInt < 1 ? 1 : Math.min(14, Math.max(1, Math.round(prevInt * 0.5)));
        st.ease = Math.max(1.3, st.ease - 0.15);
      } else if (q === 2) {
        st.interval = st.reps === 1
          ? 1
          : (st.reps === 2 ? 3 : Math.max((prevInt || 1) + 1, Math.round((prevInt || 1) * st.ease)));
      } else {
        st.interval = st.reps === 1
          ? 4
          : (st.reps === 2 ? 7 : Math.max((prevInt || 1) + 2, Math.round((prevInt || 1) * st.ease * 1.3)));
        st.ease = Math.min(3, st.ease + 0.15);
      }
      st.interval = Math.min(365, applyFuzz(st.interval, noFuzz));
      st.due = dueAt(st.interval, now);
    }

    st.lastReview = now;
    st.updatedAt = now;
    return st;
  }

  function isLearnedRecord(st) {
    if (!st || typeof st !== "object" || Array.isArray(st) || st.ignored) return false;
    return Boolean(Number(st.reps || 0) > 0 || Number(st.lapses || 0) > 0 || st.lastReview || (st.due && st.source !== "library"));
  }

  function isDueRecord(st, nowMs) {
    if (!isLearnedRecord(st)) return false;
    const now = typeof nowMs === "number" ? nowMs : Date.now();
    return !st.due || now >= Number(st.due);
  }

  function isMasteredRecord(st, nowMs) {
    if (!isLearnedRecord(st) || isDueRecord(st, nowMs)) return false;
    return Number(st.interval || 0) >= 7;
  }

  function readSrsMap(srsKey, storage) {
    const raw = readJson(srsKey, {}, storage);
    return (raw && typeof raw === "object" && !Array.isArray(raw)) ? raw : {};
  }

  function writeSrsMap(srsKey, map, storage) {
    return writeJson(srsKey, map || {}, storage);
  }

  function resolveWordSrsTarget(word) {
    const linked = word && normalizeLinkedRef(word.linkedRef);
    if (linked) {
      return {
        srs: linked.srsKey,
        days: linked.daysKey,
        recordId: linked.wordId,
        isLinked: true
      };
    }
    if (word && word.srsKey) {
      return {
        srs: word.srsKey,
        days: word.daysKey || "",
        recordId: String(word.id || ""),
        isLinked: false
      };
    }
    const meta = word && word.deckId ? BUILT_IN_DECK_MAP[word.deckId] : null;
    if (meta) {
      return {
        srs: meta.srsKey,
        days: meta.daysKey,
        recordId: String(word.id || ""),
        isLinked: false
      };
    }
    return {
      srs: SRS_KEYS.custom.srs,
      days: SRS_KEYS.custom.days,
      recordId: String((word && word.id) || ""),
      isLinked: false
    };
  }

  function resolveWordSrsKeys(word) {
    return resolveWordSrsTarget(word);
  }

  function getWordSrs(word, storage) {
    if (!word || !word.id) return null;
    const target = resolveWordSrsTarget(word);
    const map = readSrsMap(target.srs, storage);
    return map[target.recordId] || null;
  }

  function dispatchSrsEvent(detail) {
    try {
      if (typeof global !== "undefined" && typeof global.dispatchEvent === "function" && typeof CustomEvent === "function") {
        global.dispatchEvent(new CustomEvent("lp-vocab-srs-updated", { detail: detail }));
      }
    } catch (e) {}
  }

  function recordReview(word, quality, opts) {
    if (!word || !word.id) return null;
    const o = opts || {};
    const storage = o.storage || defaultStorage();
    const now = typeof o.nowMs === "number" ? o.nowMs : Date.now();
    const target = resolveWordSrsTarget(word);

    const map = readSrsMap(target.srs, storage);
    const next = computeNextSrs(map[target.recordId], quality, {
      nowMs: now,
      relearned: o.relearned,
      noFuzz: o.noFuzz
    });
    map[target.recordId] = next;
    writeSrsMap(target.srs, map, storage);

    if (target.days) {
      const today = getTodayStr(now);
      const days = readJson(target.days, {}, storage);
      const safeDays = (days && typeof days === "object" && !Array.isArray(days)) ? days : {};
      const arr = Array.isArray(safeDays[today]) ? safeDays[today] : [];
      if (!arr.includes(target.recordId)) arr.push(target.recordId);
      safeDays[today] = arr;
      writeJson(target.days, safeDays, storage);
    }

    dispatchSrsEvent({
      wordId: word.id,
      srsRecordId: target.recordId,
      deckId: word.deckId || "",
      lang: word.lang || "",
      srsKey: target.srs,
      quality: quality,
      record: next
    });
    return next;
  }

  function setWordIgnored(word, ignored, opts) {
    if (!word || !word.id) return null;
    const o = opts || {};
    const storage = o.storage || defaultStorage();
    const now = typeof o.nowMs === "number" ? o.nowMs : Date.now();
    const target = resolveWordSrsTarget(word);
    const map = readSrsMap(target.srs, storage);
    const prev = (map[target.recordId] && typeof map[target.recordId] === "object")
      ? Object.assign({}, map[target.recordId])
      : { reps: 0, interval: 0, ease: 2.5, due: 0, lapses: 0 };
    prev.ignored = Boolean(ignored);
    prev.updatedAt = now;
    map[target.recordId] = prev;
    writeSrsMap(target.srs, map, storage);
    dispatchSrsEvent({
      wordId: word.id,
      srsRecordId: target.recordId,
      deckId: word.deckId || "",
      srsKey: target.srs,
      ignored: prev.ignored
    });
    return prev;
  }

  /* -------------------- Storage-only Stats (Fast for Home & Hub) -------------------- */

  function countSrsMap(map, nowMs, opts) {
    const o = opts || {};
    const excludeSet = o.excludeSet || null;
    const keyRegex = o.keyRegex || null;
    const maxNumericIdx = typeof o.maxNumericIdx === "number" ? o.maxNumericIdx : null;
    const includeIdSet = o.includeIdSet || null;
    const src = (map && typeof map === "object" && !Array.isArray(map)) ? map : {};

    let learned = 0;
    let due = 0;
    let mastered = 0;
    let ignored = 0;
    const keys = Object.keys(src);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (excludeSet && excludeSet.has(k)) continue;
      if (includeIdSet && !includeIdSet.has(k)) continue;
      if (keyRegex && !keyRegex.test(k)) continue;
      if (maxNumericIdx != null && /^w_(0|[1-9]\d*)$/.test(k) && Number(k.slice(2)) >= maxNumericIdx) continue;
      const st = src[k];
      if (!st || typeof st !== "object" || Array.isArray(st)) continue;
      if (st.ignored) { ignored++; continue; }
      if (isLearnedRecord(st)) {
        learned++;
        if (isDueRecord(st, nowMs)) due++;
        else if (isMasteredRecord(st, nowMs)) mastered++;
      }
    }
    return { learned: learned, due: due, mastered: mastered, ignored: ignored };
  }

  function countLibraryBucket(libMap, srsMapsByKey, lang, nowMs) {
    const words = normalizeLibraryWords(libMap, lang);
    let learned = 0;
    let due = 0;
    let mastered = 0;
    let ignored = 0;
    const ids = new Set();
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      ids.add(w.id);
      const map = srsMapsByKey[w.srsKey] || {};
      const st = map[w.id];
      if (st && st.ignored) { ignored++; continue; }
      if (isLearnedRecord(st)) {
        learned++;
        if (isDueRecord(st, nowMs)) due++;
        else if (isMasteredRecord(st, nowMs)) mastered++;
      }
    }
    return { totalCatalog: words.length, learned: learned, due: due, mastered: mastered, ignored: ignored, ids: ids };
  }

  function computeDeckStats(deckId, nowMs, storage) {
    const now = typeof nowMs === "number" ? nowMs : Date.now();
    const st = storage || defaultStorage();
    const libMap = readJson(STORAGE_KEYS.libraryVocab, {}, st);

    if (deckId === "ielts_core") {
      const map = readSrsMap(SRS_KEYS.ielts_core.srs, st);
      const libEn = countLibraryBucket(libMap, { [SRS_KEYS.ielts_core.srs]: map }, "en", now);
      const c = countSrsMap(map, now, { excludeSet: libEn.ids, maxNumericIdx: 2206 });
      return Object.assign({ deckId: deckId, lang: "en", totalCatalog: 2206 }, c);
    }
    if (deckId === "toeic_core") {
      const map = readSrsMap(SRS_KEYS.toeic_core.srs, st);
      const libEn = countLibraryBucket(libMap, { [SRS_KEYS.toeic_core.srs]: map }, "en", now);
      const c = countSrsMap(map, now, { excludeSet: libEn.ids });
      return Object.assign({ deckId: deckId, lang: "en", totalCatalog: 3470 }, c);
    }
    if (deckId === "ielts_speaking_vocab") {
      const map = readSrsMap(SRS_KEYS.ielts_speaking_vocab.srs, st);
      const c = countSrsMap(map, now);
      return Object.assign({ deckId: deckId, lang: "en", totalCatalog: 9214 }, c);
    }
    if (deckId === "hsk_core") {
      const map = readSrsMap(SRS_KEYS.hsk_core.srs, st);
      const libZh = countLibraryBucket(libMap, { [SRS_KEYS.hsk_core.srs]: map }, "zh", now);
      const c = countSrsMap(map, now, { excludeSet: libZh.ids });
      return Object.assign({ deckId: deckId, lang: "zh", totalCatalog: 5212 }, c);
    }
    if (deckId === "library_en" || deckId === "library_zh") {
      const lang = deckId === "library_zh" ? "zh" : "en";
      const srsMaps = {
        [SRS_KEYS.ielts_core.srs]: readSrsMap(SRS_KEYS.ielts_core.srs, st),
        [SRS_KEYS.toeic_core.srs]: readSrsMap(SRS_KEYS.toeic_core.srs, st),
        [SRS_KEYS.hsk_core.srs]: readSrsMap(SRS_KEYS.hsk_core.srs, st)
      };
      const lib = countLibraryBucket(libMap, srsMaps, lang, now);
      return {
        deckId: deckId,
        lang: lang,
        totalCatalog: lib.totalCatalog,
        learned: lib.learned,
        due: lib.due,
        mastered: lib.mastered,
        ignored: lib.ignored || 0
      };
    }

    // Custom deck (resolves linkedRef targets directly)
    const customMap = readCustomVocabMap(st);
    const words = normalizeCustomWords(customMap).filter(function (w) { return w.deckId === deckId; });
    const srsCache = {};
    let learned = 0, due = 0, mastered = 0, ignored = 0, linkedCount = 0;
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const target = resolveWordSrsTarget(w);
      if (target.isLinked) linkedCount++;
      if (!Object.prototype.hasOwnProperty.call(srsCache, target.srs)) {
        srsCache[target.srs] = readSrsMap(target.srs, st);
      }
      const rec = srsCache[target.srs][target.recordId];
      if (!rec || typeof rec !== "object") continue;
      if (rec.ignored) { ignored++; continue; }
      if (isLearnedRecord(rec)) {
        learned++;
        if (isDueRecord(rec, now)) due++;
        else if (isMasteredRecord(rec, now)) mastered++;
      }
    }
    let lang = words[0] ? words[0].lang : "";
    if (!lang) {
      const deckRec = readCustomDecksMap(st)[deckId];
      lang = deckRec && deckRec.lang ? String(deckRec.lang).toLowerCase() : "en";
    }
    return {
      deckId: deckId,
      lang: lang,
      totalCatalog: words.length,
      learned: learned,
      due: due,
      mastered: mastered,
      ignored: ignored,
      linkedCount: linkedCount
    };
  }

  function computeLanguageStats(lang, nowMs, storage) {
    const now = typeof nowMs === "number" ? nowMs : Date.now();
    const st = storage || defaultStorage();
    const libMap = readJson(STORAGE_KEYS.libraryVocab, {}, st);
    const customMap = readCustomVocabMap(st);
    const byDeck = {};

    let learned = 0;
    let due = 0;
    let mastered = 0;
    let ignored = 0;
    let totalCatalog = 0;

    function addDeckStat(key, stat) {
      byDeck[key] = stat;
      learned += stat.learned || 0;
      due += stat.due || 0;
      mastered += stat.mastered || 0;
      ignored += stat.ignored || 0;
      totalCatalog += stat.totalCatalog || 0;
    }

    if (lang === "en") {
      const ieltsMap = readSrsMap(SRS_KEYS.ielts_core.srs, st);
      const toeicMap = readSrsMap(SRS_KEYS.toeic_core.srs, st);
      const spMap = readSrsMap(SRS_KEYS.ielts_speaking_vocab.srs, st);
      const lisMap = readSrsMap(SRS_KEYS.ielts_listening.srs, st);
      const readMap = readSrsMap(SRS_KEYS.ielts_reading.srs, st);

      const libEn = countLibraryBucket(libMap, {
        [SRS_KEYS.ielts_core.srs]: ieltsMap,
        [SRS_KEYS.toeic_core.srs]: toeicMap
      }, "en", now);

      addDeckStat("ielts_core", Object.assign({ totalCatalog: 2206 }, countSrsMap(ieltsMap, now, { excludeSet: libEn.ids, maxNumericIdx: 2206 })));
      addDeckStat("toeic_core", Object.assign({ totalCatalog: 3470 }, countSrsMap(toeicMap, now, { excludeSet: libEn.ids })));
      addDeckStat("ielts_speaking_vocab", Object.assign({ totalCatalog: 9214 }, countSrsMap(spMap, now)));
      addDeckStat("library_en", { totalCatalog: libEn.totalCatalog, learned: libEn.learned, due: libEn.due, mastered: libEn.mastered, ignored: libEn.ignored || 0 });
      // Auxiliary Option A skill SRS
      addDeckStat("ielts_listening", Object.assign({ totalCatalog: 2176, auxiliary: true }, countSrsMap(lisMap, now)));
      addDeckStat("ielts_reading", Object.assign({ totalCatalog: 2969, auxiliary: true }, countSrsMap(readMap, now)));
    } else if (lang === "zh") {
      const hskMap = readSrsMap(SRS_KEYS.hsk_core.srs, st);
      const libZh = countLibraryBucket(libMap, {
        [SRS_KEYS.hsk_core.srs]: hskMap
      }, "zh", now);
      addDeckStat("hsk_core", Object.assign({ totalCatalog: 5212 }, countSrsMap(hskMap, now, { excludeSet: libZh.ids })));
      addDeckStat("library_zh", { totalCatalog: libZh.totalCatalog, learned: libZh.learned, due: libZh.due, mastered: libZh.mastered, ignored: libZh.ignored || 0 });
    }

    const customWords = normalizeCustomWords(customMap, lang);
    if (customWords.length) {
      const srsCache = {};
      let cLearned = 0, cDue = 0, cMastered = 0, cIgnored = 0, linkedCount = 0;
      let nonLinkedCatalog = 0;
      for (let i = 0; i < customWords.length; i++) {
        const w = customWords[i];
        const target = resolveWordSrsTarget(w);
        const linkedMeta = w.linkedRef && w.linkedRef.deckId ? BUILT_IN_DECK_MAP[w.linkedRef.deckId] : null;
        const linkedToSameLangBuiltIn = Boolean(target.isLinked && linkedMeta && linkedMeta.lang === lang);
        if (linkedToSameLangBuiltIn) {
          linkedCount++;
          continue; // Avoid double-counting with built-in deck of same language
        }
        nonLinkedCatalog++;
        if (!Object.prototype.hasOwnProperty.call(srsCache, target.srs)) {
          srsCache[target.srs] = readSrsMap(target.srs, st);
        }
        const rec = srsCache[target.srs][target.recordId];
        if (!rec || typeof rec !== "object") continue;
        if (rec.ignored) { cIgnored++; continue; }
        if (isLearnedRecord(rec)) {
          cLearned++;
          if (isDueRecord(rec, now)) cDue++;
          else if (isMasteredRecord(rec, now)) cMastered++;
        }
      }
      addDeckStat("custom", {
        totalCatalog: nonLinkedCatalog,
        learned: cLearned,
        due: cDue,
        mastered: cMastered,
        ignored: cIgnored,
        linkedCount: linkedCount
      });
    } else {
      byDeck.custom = { totalCatalog: 0, learned: 0, due: 0, mastered: 0, ignored: 0, linkedCount: 0 };
    }

    return {
      lang: lang,
      learned: learned,
      due: due,
      mastered: mastered,
      ignored: ignored,
      totalCatalog: totalCatalog,
      byDeck: byDeck
    };
  }

  /* -------------------- Queue Builder & Search -------------------- */

  function countNewLearnedToday(srsKeysList, nowMs, storage, opts) {
    const today = getTodayStr(nowMs);
    const filterLang = opts && opts.lang ? String(opts.lang).toLowerCase() : "";
    let allowedCustomIds = null;
    if (filterLang && Array.isArray(srsKeysList) && srsKeysList.indexOf(STORAGE_KEYS.customSrs) >= 0) {
      const customMap = readCustomVocabMap(storage);
      allowedCustomIds = new Set();
      Object.keys(customMap).forEach(function (cid) {
        const rec = customMap[cid];
        if (rec && String(rec.lang || "").toLowerCase() === filterLang) allowedCustomIds.add(cid);
      });
    }
    let count = 0;
    const uniqueKeys = Array.from(new Set(srsKeysList || []));
    uniqueKeys.forEach(function (k) {
      const map = readSrsMap(k, storage);
      const isCustom = k === STORAGE_KEYS.customSrs && allowedCustomIds !== null;
      const keys = Object.keys(map);
      for (let i = 0; i < keys.length; i++) {
        const id = keys[i];
        if (isCustom && !allowedCustomIds.has(id)) continue;
        const st = map[id];
        if (st && !st.ignored && st.firstLearnedDate === today) count++;
      }
    });
    return count;
  }

  function interleaveArrays(a, b) {
    const out = [];
    let i = 0;
    let j = 0;
    while (i < a.length || j < b.length) {
      if (i < a.length) out.push(a[i++]);
      if (j < b.length) out.push(b[j++]);
    }
    return out;
  }

  function buildStudyQueue(words, options, nowMs, storage) {
    const o = options || {};
    const now = typeof nowMs === "number" ? nowMs : Date.now();
    const st = storage || defaultStorage();
    const mode = o.mode || "mix"; // due | new | mix | all
    const queueOrder = o.queueOrder || "mix"; // mix | due_first | new_first
    const reviewCap = Math.max(1, Number(o.reviewCap) || 100);
    const dailyNewLimit = Math.max(0, o.dailyNewLimit != null ? Number(o.dailyNewLimit) : 20);
    const deckFilter = o.deckId && o.deckId !== "all" ? String(o.deckId) : "";
    const deckIdsSet = Array.isArray(o.deckIds) && o.deckIds.length ? new Set(o.deckIds.map(String)) : null;
    const topicFilter = o.topic && o.topic !== "all" ? String(o.topic) : "";
    const levelFilter = o.level != null && o.level !== "all" ? String(o.level) : "";

    const src = Array.isArray(words) ? words : [];
    const srsCache = {};
    const srsKeysSeen = [];

    function getMap(key) {
      if (!Object.prototype.hasOwnProperty.call(srsCache, key)) {
        srsCache[key] = readSrsMap(key, st);
        srsKeysSeen.push(key);
      }
      return srsCache[key];
    }

    const filtered = [];
    for (let i = 0; i < src.length; i++) {
      const w = src[i];
      if (!w || !w.id) continue;
      if (deckFilter && w.deckId !== deckFilter) continue;
      if (deckIdsSet && !deckIdsSet.has(w.deckId)) continue;
      if (topicFilter && w.topic !== topicFilter) continue;
      if (levelFilter && String(w.level) !== levelFilter) continue;
      filtered.push(w);
    }

    // Deduplicate by resolved SRS target (preferring built-in / non-linked original)
    const deduped = [];
    const targetIdx = {};
    for (let i = 0; i < filtered.length; i++) {
      const w = filtered[i];
      const target = resolveWordSrsTarget(w);
      const tKey = target.srs + "::" + target.recordId;
      if (!Object.prototype.hasOwnProperty.call(targetIdx, tKey)) {
        targetIdx[tKey] = deduped.length;
        deduped.push({ word: w, target: target });
      } else if (!target.isLinked && deduped[targetIdx[tKey]].target.isLinked) {
        deduped[targetIdx[tKey]] = { word: w, target: target };
      }
    }

    if (mode === "all") {
      return deduped.map(function (x) { return x.word; }).slice(0, Number(o.limit) || reviewCap);
    }

    const dueList = [];
    const newList = [];
    for (let i = 0; i < deduped.length; i++) {
      const w = deduped[i].word;
      const target = deduped[i].target;
      const rec = getMap(target.srs)[target.recordId];
      if (rec && rec.ignored) continue;
      if (!isLearnedRecord(rec)) {
        newList.push({ word: w, due: 0 });
      } else if (isDueRecord(rec, now)) {
        dueList.push({ word: w, due: Number(rec.due || 0) });
      }
    }

    // Oldest overdue words first
    dueList.sort(function (a, b) { return a.due - b.due; });
    const dueWords = dueList.map(function (x) { return x.word; });
    const newWords = newList.map(function (x) { return x.word; });

    let inferredLang = o.lang ? String(o.lang).toLowerCase() : "";
    if (!inferredLang && filtered.length) {
      const firstLang = filtered[0] && filtered[0].lang ? String(filtered[0].lang).toLowerCase() : "";
      if (firstLang && filtered.every(function (w) { return String(w.lang || "").toLowerCase() === firstLang; })) {
        inferredLang = firstLang;
      }
    }
    const learnedToday = o.ignoreDailyQuota ? 0 : countNewLearnedToday(srsKeysSeen, now, st, inferredLang ? { lang: inferredLang } : null);
    const remainingNew = o.ignoreDailyQuota ? dailyNewLimit : Math.max(0, dailyNewLimit - learnedToday);

    if (mode === "due") {
      return dueWords.slice(0, reviewCap);
    }
    if (mode === "new") {
      return newWords.slice(0, remainingNew);
    }

    // mode === "mix"
    const cappedDue = dueWords.slice(0, reviewCap);
    const cappedNew = newWords.slice(0, Math.min(remainingNew, Math.max(0, reviewCap)));
    let combined;
    if (queueOrder === "due_first") combined = cappedDue.concat(cappedNew);
    else if (queueOrder === "new_first") combined = cappedNew.concat(cappedDue);
    else combined = interleaveArrays(cappedDue, cappedNew);

    return combined.slice(0, reviewCap);
  }

  function searchWords(words, query, limit) {
    const q = String(query || "").trim().toLowerCase();
    const src = Array.isArray(words) ? words : [];
    const max = Math.max(1, Number(limit) || 100);
    if (!q) return src.slice(0, max);
    const out = [];
    for (let i = 0; i < src.length && out.length < max; i++) {
      const w = src[i];
      if (!w) continue;
      const hay = [
        w.word, w.trad, w.pinyin, w.pinyinNum, w.hanViet,
        w.defVi, w.defEn, w.topic, (w.col || []).join(" "),
        Array.isArray(w.examples) ? w.examples.map(stripHtml).join(" ") : ""
      ].join(" ").toLowerCase();
      if (hay.includes(q)) out.push(w);
    }
    return out;
  }

  /* -------------------- Browser Lazy Loader -------------------- */

  const _scriptPromises = {};
  const _deckCache = {};

  function loadScriptOnce(src) {
    if (typeof document === "undefined") {
      return Promise.reject(new Error("loadScriptOnce requires a browser DOM"));
    }
    if (_scriptPromises[src]) return _scriptPromises[src];
    _scriptPromises[src] = new Promise(function (resolve, reject) {
      const el = document.createElement("script");
      el.src = src;
      el.async = true;
      el.onload = function () { resolve(src); };
      el.onerror = function () {
        delete _scriptPromises[src];
        reject(new Error("Failed to load script: " + src));
      };
      document.head.appendChild(el);
    });
    return _scriptPromises[src];
  }

  async function loadDeck(deckId, opts) {
    const o = opts || {};
    const prefix = normalizeBasePrefix(o.basePrefix != null ? o.basePrefix : "../");
    const force = !!o.force;

    if (!force && deckId !== "library_en" && deckId !== "library_zh" && _deckCache[deckId]) {
      return _deckCache[deckId];
    }

    if (deckId === "library_en" || deckId === "library_zh") {
      const lang = deckId === "library_zh" ? "zh" : "en";
      const words = normalizeLibraryWords(readJson(STORAGE_KEYS.libraryVocab, {}, o.storage), lang);
      return { deckId: deckId, lang: lang, words: words };
    }

    if (deckId === "ielts_core") {
      const p = (async function () {
        await loadScriptOnce(prefix + "ielts/vocab/vocab_data.js");
        await loadScriptOnce(prefix + "ielts/vocab/vocab_expansion_v2.js?v=1");
        try {
          await loadScriptOnce(prefix + "ielts/vocab/vocab_collocations.js?v=1");
        } catch (e) {}
        const raw = global.LINGUAPATH_VOCAB_DATA || global.STUDY4_VOCAB_DATA || [];
        const words = raw.map(function (item) {
          return normalizeIeltsWord(item, { basePrefix: prefix });
        }).filter(Boolean);
        return { deckId: deckId, lang: "en", words: words };
      })();
      _deckCache[deckId] = p;
      return p;
    }

    if (deckId === "toeic_core") {
      const levels = Array.isArray(o.levels) && o.levels.length ? o.levels : [1, 2, 3, 4];
      const p = (async function () {
        await loadScriptOnce(prefix + "toeic/vocab/data/vocab_manifest.js?v=2");
        try {
          await loadScriptOnce(prefix + "toeic/vocab/data/confusables_data.js?v=1");
        } catch (e) {}
        const words = [];
        const seen = new Set();
        for (let i = 0; i < levels.length; i++) {
          const lv = Number(levels[i]);
          if (!(lv >= 1 && lv <= 4)) continue;
          await loadScriptOnce(prefix + "toeic/vocab/data/vocab_u_" + lv + ".js?v=2");
          const chunk = (global.__LP_TOEIC_VOCAB_CHUNKS && global.__LP_TOEIC_VOCAB_CHUNKS[lv]) || [];
          for (let j = 0; j < chunk.length; j++) {
            const w = normalizeToeicWord(chunk[j], lv, { basePrefix: prefix });
            if (!w || seen.has(w.id)) continue;
            seen.add(w.id);
            words.push(w);
          }
        }
        return {
          deckId: deckId,
          lang: "en",
          words: words,
          confusables: global.LP_TOEIC_CONFUSABLES || []
        };
      })();
      _deckCache[deckId] = p;
      return p;
    }

    if (deckId === "hsk_core") {
      const p = (async function () {
        await loadScriptOnce(prefix + "hsk/vocab/vocab_data.js?v=4");
        await loadScriptOnce(prefix + "hsk/vocab/vocab_hsk3_modern.js?v=1");
        try {
          await loadScriptOnce(prefix + "hsk/vocab/vocab_examples_vi.js?v=1");
        } catch (e) {}
        const rawBase = Array.isArray(global.LP_HSK_VOCAB_DATA) ? global.LP_HSK_VOCAB_DATA : [];
        const rawModern = Array.isArray(global.LP_HSK3_MODERN_VOCAB) ? global.LP_HSK3_MODERN_VOCAB : [];
        const words = rawBase.concat(rawModern).map(function (item) {
          return normalizeHskWord(item);
        }).filter(Boolean);
        return { deckId: deckId, lang: "zh", words: words };
      })();
      _deckCache[deckId] = p;
      return p;
    }

    if (deckId === "ielts_speaking_vocab") {
      const p = (async function () {
        await loadScriptOnce(prefix + "ielts/speaking/speaking_parser.js?v=8");
        await loadScriptOnce(prefix + "ielts/speaking/speaking_data.js?v=1");
        const out = normalizeSpeakingVocabData(global.STUDY4_SPEAKING_DATA, {
          basePrefix: prefix,
          SpeakingParser: global.SpeakingParser
        });
        return {
          deckId: deckId,
          lang: "en",
          words: out.words,
          lessons: out.lessons
        };
      })();
      _deckCache[deckId] = p;
      return p;
    }

    // Fallback: custom deck stored locally
    const customWords = normalizeCustomWords(readCustomVocabMap(o.storage))
      .filter(function (w) { return w.deckId === deckId; });
    const deckRec = readCustomDecksMap(o.storage)[deckId];
    return {
      deckId: deckId,
      lang: customWords[0] ? customWords[0].lang : (deckRec && deckRec.lang ? String(deckRec.lang).toLowerCase() : "en"),
      words: customWords
    };
  }

  function clearLoaderCache() {
    Object.keys(_deckCache).forEach(function (k) { delete _deckCache[k]; });
  }

  const api = {
    version: VERSION,
    STORAGE_KEYS: STORAGE_KEYS,
    SRS_KEYS: SRS_KEYS,
    LANGUAGES: LANGUAGES,
    LANGUAGE_PRESETS: LANGUAGE_PRESETS,
    BUILT_IN_DECKS: BUILT_IN_DECKS,
    DEFAULT_PREFS: DEFAULT_PREFS,
    hasHanzi: hasHanzi,
    stripHtml: stripHtml,
    getTodayStr: getTodayStr,
    readJson: readJson,
    writeJson: writeJson,
    resolveMediaPath: resolveMediaPath,
    normalizeTermKey: normalizeTermKey,
    getDeckMeta: getDeckMeta,
    getBuiltInDecks: getBuiltInDecks,
    readCustomDecksMap: readCustomDecksMap,
    writeCustomDecksMap: writeCustomDecksMap,
    getCustomDecks: getCustomDecks,
    createCustomDeck: createCustomDeck,
    updateCustomDeck: updateCustomDeck,
    deleteCustomDeck: deleteCustomDeck,
    ensureCustomLanguage: ensureCustomLanguage,
    getLanguages: getLanguages,
    readPrefs: readPrefs,
    writePrefs: writePrefs,
    readCustomVocabMap: readCustomVocabMap,
    writeCustomVocabMap: writeCustomVocabMap,
    upsertCustomWord: upsertCustomWord,
    upsertCustomWordsBatch: upsertCustomWordsBatch,
    deleteCustomWord: deleteCustomWord,
    findDuplicatesForImport: findDuplicatesForImport,
    parseCsvRows: parseCsvRows,
    parseBulkVocabText: parseBulkVocabText,
    exportCustomDeckCsv: exportCustomDeckCsv,
    normalizeIeltsWord: normalizeIeltsWord,
    normalizeToeicWord: normalizeToeicWord,
    normalizeHskWord: normalizeHskWord,
    normalizeSpeakingVocabWord: normalizeSpeakingVocabWord,
    normalizeSpeakingVocabData: normalizeSpeakingVocabData,
    normalizeLibraryWords: normalizeLibraryWords,
    normalizeCustomWords: normalizeCustomWords,
    dueAt: dueAt,
    computeNextSrs: computeNextSrs,
    isLearnedRecord: isLearnedRecord,
    isDueRecord: isDueRecord,
    isMasteredRecord: isMasteredRecord,
    resolveWordSrsTarget: resolveWordSrsTarget,
    readSrsMap: readSrsMap,
    writeSrsMap: writeSrsMap,
    getWordSrs: getWordSrs,
    recordReview: recordReview,
    setWordIgnored: setWordIgnored,
    computeDeckStats: computeDeckStats,
    computeLanguageStats: computeLanguageStats,
    countNewLearnedToday: countNewLearnedToday,
    buildStudyQueue: buildStudyQueue,
    searchWords: searchWords,
    loadScriptOnce: loadScriptOnce,
    loadDeck: loadDeck,
    clearLoaderCache: clearLoaderCache
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  if (global) {
    global.LPVocabStore = api;
  }
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
