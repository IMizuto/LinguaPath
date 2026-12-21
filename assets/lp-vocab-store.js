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

  const VERSION = "1.0.0";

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
      accent: "#2563eb",
      description: "IELTS Core, TOEIC, Speaking Idioms, Tủ sách & Từ tự tạo"
    },
    {
      id: "zh",
      code: "zh",
      name: "Tiếng Trung",
      shortName: "ZH",
      nativeName: "中文",
      accent: "#dc2626",
      description: "HSK 1–6 & HSK 3.0 Hiện đại, Tủ sách & Từ tự tạo"
    }
  ];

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

  function getCustomDecks(lang, storage) {
    const raw = readJson(STORAGE_KEYS.customDecks, [], storage);
    const list = Array.isArray(raw) ? raw : (raw && typeof raw === "object" ? Object.values(raw) : []);
    return list.filter(function (d) {
      if (!d || !d.id) return false;
      if (lang && String(d.lang || "en") !== lang) return false;
      return true;
    }).map(function (d) {
      return {
        id: String(d.id),
        lang: String(d.lang || "en"),
        title: String(d.name || d.title || "Bộ từ cá nhân"),
        shortTitle: String(d.name || d.title || "Tự tạo"),
        tag: String(d.tag || "Bộ từ cá nhân"),
        description: String(d.description || ""),
        srsKey: SRS_KEYS.custom.srs,
        daysKey: SRS_KEYS.custom.days,
        accent: String(d.color || "#0ea5e9"),
        isCustom: true,
        createdAt: Number(d.createdAt || 0),
        updatedAt: Number(d.updatedAt || 0)
      };
    });
  }

  function getLanguages(storage) {
    const map = {};
    const out = LANGUAGES.map(function (l) {
      map[l.id] = true;
      return Object.assign({}, l);
    });
    const customDecks = getCustomDecks(null, storage);
    customDecks.forEach(function (d) {
      if (d.lang && !map[d.lang]) {
        map[d.lang] = true;
        out.push({
          id: d.lang,
          code: d.lang,
          name: d.lang.toUpperCase(),
          shortName: d.lang.toUpperCase(),
          nativeName: d.lang.toUpperCase(),
          accent: "#0ea5e9",
          description: "Bộ từ cá nhân",
          isCustom: true
        });
      }
    });
    return out;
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

  function normalizeCustomWords(customMap, langFilter) {
    const map = (customMap && typeof customMap === "object" && !Array.isArray(customMap)) ? customMap : {};
    const out = [];
    Object.keys(map).forEach(function (k) {
      const item = map[k];
      if (!item || !item.id) return;
      const word = String(item.term || item.word || "").trim();
      if (!word) return;
      const lang = String(item.lang || (hasHanzi(word) ? "zh" : "en"));
      if (langFilter && lang !== langFilter) return;

      const ex = item.example
        ? [String(item.example).trim() + (item.exampleVi ? ("\n" + String(item.exampleVi).trim()) : "")]
        : ensureStringArray(item.examples);

      out.push({
        id: String(item.id),
        deckId: String(item.deckId || ("custom_" + lang)),
        lang: lang,
        srsKey: SRS_KEYS.custom.srs,
        daysKey: SRS_KEYS.custom.days,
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
        examples: ex,
        col: ensureStringArray(item.col),
        syn: ensureStringArray(item.syn),
        wf: ensureStringArray(item.wf),
        trap: String(item.note || item.trap || "").trim(),
        books: [],
        localUkAudio: String(item.localUkAudio || "").trim(),
        localUsAudio: String(item.localUsAudio || "").trim(),
        linkedRef: item.linkedRef || null,
        source: String(item.source || "manual")
      });
    });
    return out;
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
    return Boolean(Number(st.reps || 0) > 0 || st.due || st.lastReview);
  }

  function isDueRecord(st, nowMs) {
    if (!st || typeof st !== "object" || Array.isArray(st) || st.ignored) return false;
    const now = typeof nowMs === "number" ? nowMs : Date.now();
    return Number(st.reps || 0) > 0 && (!st.due || now >= Number(st.due));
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

  function resolveWordSrsKeys(word) {
    if (word && word.srsKey) {
      return { srs: word.srsKey, days: word.daysKey || "" };
    }
    const meta = word && word.deckId ? BUILT_IN_DECK_MAP[word.deckId] : null;
    if (meta) return { srs: meta.srsKey, days: meta.daysKey };
    return { srs: SRS_KEYS.custom.srs, days: SRS_KEYS.custom.days };
  }

  function getWordSrs(word, storage) {
    if (!word || !word.id) return null;
    const keys = resolveWordSrsKeys(word);
    const map = readSrsMap(keys.srs, storage);
    return map[word.id] || null;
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
    const keys = resolveWordSrsKeys(word);

    const map = readSrsMap(keys.srs, storage);
    const next = computeNextSrs(map[word.id], quality, {
      nowMs: now,
      relearned: o.relearned,
      noFuzz: o.noFuzz
    });
    map[word.id] = next;
    writeSrsMap(keys.srs, map, storage);

    if (keys.days) {
      const today = getTodayStr(now);
      const days = readJson(keys.days, {}, storage);
      const safeDays = (days && typeof days === "object" && !Array.isArray(days)) ? days : {};
      const arr = Array.isArray(safeDays[today]) ? safeDays[today] : [];
      if (!arr.includes(word.id)) arr.push(word.id);
      safeDays[today] = arr;
      writeJson(keys.days, safeDays, storage);
    }

    dispatchSrsEvent({
      wordId: word.id,
      deckId: word.deckId || "",
      lang: word.lang || "",
      srsKey: keys.srs,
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
    const keys = resolveWordSrsKeys(word);
    const map = readSrsMap(keys.srs, storage);
    const prev = (map[word.id] && typeof map[word.id] === "object") ? Object.assign({}, map[word.id]) : { reps: 0, interval: 0, ease: 2.5, due: 0, lapses: 0 };
    prev.ignored = Boolean(ignored);
    prev.updatedAt = now;
    map[word.id] = prev;
    writeSrsMap(keys.srs, map, storage);
    dispatchSrsEvent({ wordId: word.id, deckId: word.deckId || "", srsKey: keys.srs, ignored: prev.ignored });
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
    const ids = new Set();
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      ids.add(w.id);
      const map = srsMapsByKey[w.srsKey] || {};
      const st = map[w.id];
      if (isLearnedRecord(st)) {
        learned++;
        if (isDueRecord(st, nowMs)) due++;
        else if (isMasteredRecord(st, nowMs)) mastered++;
      }
    }
    return { totalCatalog: words.length, learned: learned, due: due, mastered: mastered, ids: ids };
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
        ignored: 0
      };
    }

    // Custom deck
    const customMap = readJson(STORAGE_KEYS.customVocab, {}, st);
    const customSrs = readSrsMap(SRS_KEYS.custom.srs, st);
    const words = normalizeCustomWords(customMap).filter(function (w) { return w.deckId === deckId; });
    const idSet = new Set(words.map(function (w) { return w.id; }));
    const c = countSrsMap(customSrs, now, { includeIdSet: idSet });
    const lang = words[0] ? words[0].lang : "en";
    return Object.assign({ deckId: deckId, lang: lang, totalCatalog: words.length }, c);
  }

  function computeLanguageStats(lang, nowMs, storage) {
    const now = typeof nowMs === "number" ? nowMs : Date.now();
    const st = storage || defaultStorage();
    const libMap = readJson(STORAGE_KEYS.libraryVocab, {}, st);
    const customMap = readJson(STORAGE_KEYS.customVocab, {}, st);
    const customSrs = readSrsMap(SRS_KEYS.custom.srs, st);
    const byDeck = {};

    let learned = 0;
    let due = 0;
    let mastered = 0;
    let totalCatalog = 0;

    function addDeckStat(key, stat) {
      byDeck[key] = stat;
      learned += stat.learned || 0;
      due += stat.due || 0;
      mastered += stat.mastered || 0;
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
      addDeckStat("library_en", { totalCatalog: libEn.totalCatalog, learned: libEn.learned, due: libEn.due, mastered: libEn.mastered, ignored: 0 });
      // Auxiliary Option A skill SRS
      addDeckStat("ielts_listening", Object.assign({ totalCatalog: 2176, auxiliary: true }, countSrsMap(lisMap, now)));
      addDeckStat("ielts_reading", Object.assign({ totalCatalog: 2969, auxiliary: true }, countSrsMap(readMap, now)));
    } else if (lang === "zh") {
      const hskMap = readSrsMap(SRS_KEYS.hsk_core.srs, st);
      const libZh = countLibraryBucket(libMap, {
        [SRS_KEYS.hsk_core.srs]: hskMap
      }, "zh", now);
      addDeckStat("hsk_core", Object.assign({ totalCatalog: 5212 }, countSrsMap(hskMap, now, { excludeSet: libZh.ids })));
      addDeckStat("library_zh", { totalCatalog: libZh.totalCatalog, learned: libZh.learned, due: libZh.due, mastered: libZh.mastered, ignored: 0 });
    }

    const customWords = normalizeCustomWords(customMap, lang);
    if (customWords.length) {
      const idSet = new Set(customWords.map(function (w) { return w.id; }));
      addDeckStat("custom", Object.assign({ totalCatalog: customWords.length }, countSrsMap(customSrs, now, { includeIdSet: idSet })));
    } else {
      byDeck.custom = { totalCatalog: 0, learned: 0, due: 0, mastered: 0, ignored: 0 };
    }

    return {
      lang: lang,
      learned: learned,
      due: due,
      mastered: mastered,
      totalCatalog: totalCatalog,
      byDeck: byDeck
    };
  }

  /* -------------------- Queue Builder & Search -------------------- */

  function countNewLearnedToday(srsKeysList, nowMs, storage) {
    const today = getTodayStr(nowMs);
    let count = 0;
    const uniqueKeys = Array.from(new Set(srsKeysList || []));
    uniqueKeys.forEach(function (k) {
      const map = readSrsMap(k, storage);
      const keys = Object.keys(map);
      for (let i = 0; i < keys.length; i++) {
        const st = map[keys[i]];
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

    if (mode === "all") {
      return filtered.slice(0, Number(o.limit) || reviewCap);
    }

    const dueList = [];
    const newList = [];
    for (let i = 0; i < filtered.length; i++) {
      const w = filtered[i];
      const keys = resolveWordSrsKeys(w);
      const rec = getMap(keys.srs)[w.id];
      if (rec && rec.ignored) continue;
      if (!rec || !Number(rec.reps || 0)) {
        newList.push({ word: w, due: 0 });
      } else if (isDueRecord(rec, now)) {
        dueList.push({ word: w, due: Number(rec.due || 0) });
      }
    }

    // Oldest overdue words first
    dueList.sort(function (a, b) { return a.due - b.due; });
    const dueWords = dueList.map(function (x) { return x.word; });
    const newWords = newList.map(function (x) { return x.word; });

    const learnedToday = o.ignoreDailyQuota ? 0 : countNewLearnedToday(srsKeysSeen, now, st);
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
        w.defVi, w.defEn, w.topic, (w.col || []).join(" ")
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
    const customWords = normalizeCustomWords(readJson(STORAGE_KEYS.customVocab, {}, o.storage))
      .filter(function (w) { return w.deckId === deckId; });
    return {
      deckId: deckId,
      lang: customWords[0] ? customWords[0].lang : "en",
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
    getCustomDecks: getCustomDecks,
    getLanguages: getLanguages,
    readPrefs: readPrefs,
    writePrefs: writePrefs,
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
    readSrsMap: readSrsMap,
    writeSrsMap: writeSrsMap,
    getWordSrs: getWordSrs,
    recordReview: recordReview,
    setWordIgnored: setWordIgnored,
    computeDeckStats: computeDeckStats,
    computeLanguageStats: computeLanguageStats,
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
