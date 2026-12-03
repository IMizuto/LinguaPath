/**
 * LinguaPath — Library SRS Vocabulary Collector (lp-vocab-collector.js)
 * - Captures EN (IELTS / TOEIC) and ZH (HSK) words tapped while reading in /library/.
 * - Preserves the exact source sentence (`contextSentence`) and book metadata for contextual SRS review.
 * - Stores harvested entries in `localStorage["lp_library_vocab_v1"]` (cloud-sync ready map)
 *   and connects cleanly with IELTS (`s4_vocab_srs_v1`), HSK (`lp_hsk_vocab_srs_v1`), and TOEIC (`lp_toeic_vocab_srs_v1`).
 */
(function (global) {
  "use strict";

  const STORAGE_KEY = "lp_library_vocab_v1";
  const COURSE_SRS_KEYS = {
    ielts: "s4_vocab_srs_v1",
    hsk: "lp_hsk_vocab_srs_v1",
    toeic: "lp_toeic_vocab_srs_v1"
  };

  function hasHanzi(s) {
    return /[\u4e00-\u9fff]/.test(String(s || ""));
  }

  function normalizeHskLevel(val) {
    if (String(val == null ? "" : val).trim().toLowerCase() === "3m") return "3m";
    const n = Number(val);
    return (n >= 1 && n <= 6) ? Math.floor(n) : 0;
  }

  function normalizeTerm(term, lang) {
    const raw = String(term || "").trim();
    if (!raw) return "";
    if (lang === "zh" || hasHanzi(raw)) {
      return raw.replace(/[^\u4e00-\u9fff]/g, "").trim() || raw;
    }
    return raw.toLowerCase().replace(/^[^a-z]+|[^a-z'-]+$/gi, "");
  }

  function makeStableId(course, term, lang) {
    const norm = normalizeTerm(term, lang);
    if (lang === "zh" || hasHanzi(norm)) {
      let hex = "";
      for (let i = 0; i < norm.length; i++) {
        hex += norm.charCodeAt(i).toString(16);
      }
      return "libw_hsk_" + (hex || Date.now().toString(36));
    }
    const slug = norm.replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 48);
    return "libw_" + (course === "toeic" ? "toeic" : "ielts") + "_" + (slug || Date.now().toString(36));
  }

  function loadMap() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      if (raw && typeof raw === "object" && !Array.isArray(raw)) return raw;
    } catch (e) {}
    return {};
  }

  function saveMap(map) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(map || {}));
    } catch (e) {}
  }

  function notify(action, entry) {
    try {
      global.dispatchEvent(new CustomEvent("lp-library-vocab-changed", {
        detail: { action: action, entry: entry || null, total: count() }
      }));
    } catch (e) {}
  }

  function resolveDefaultCourse(term, bookCourse) {
    const zh = hasHanzi(term);
    if (zh) return "hsk";
    if (bookCourse === "toeic") return "toeic";
    return "ielts";
  }

  function seedCourseSrsRecord(entry) {
    if (!entry || !entry.id) return;
    const srsKey = COURSE_SRS_KEYS[entry.targetCourse];
    if (!srsKey) return;
    try {
      const srs = JSON.parse(localStorage.getItem(srsKey) || "{}");
      if (!srs || typeof srs !== "object") return;
      if (!srs[entry.id]) {
        srs[entry.id] = {
          reps: 0,
          interval: 0,
          ease: 2.5,
          due: Date.now(),
          lapses: 0,
          source: "library",
          updatedAt: Date.now()
        };
        localStorage.setItem(srsKey, JSON.stringify(srs));
      }
    } catch (e) {}
  }

  function removeCourseSrsRecord(id, course) {
    const srsKey = COURSE_SRS_KEYS[course];
    if (!srsKey || !id) return;
    try {
      const srs = JSON.parse(localStorage.getItem(srsKey) || "{}");
      if (srs && Object.prototype.hasOwnProperty.call(srs, id)) {
        delete srs[id];
        localStorage.setItem(srsKey, JSON.stringify(srs));
      }
    } catch (e) {}
  }

  function enrichFromOfflineDicts(term, lang) {
    const out = {
      phonetic: "",
      pos: "",
      meaningVi: "",
      meaningEn: "",
      hanViet: "",
      hskLevel: 0
    };
    const norm = normalizeTerm(term, lang);
    if (!norm) return out;

    if (lang === "zh" || hasHanzi(norm)) {
      const bridge = global.LP_DICT_HSK_BRIDGE && global.LP_DICT_HSK_BRIDGE.zh;
      const hit = bridge && bridge[norm];
      if (Array.isArray(hit)) {
        out.phonetic = hit[0] || "";
        out.hskLevel = normalizeHskLevel(hit[1]);
        out.hanViet = hit[4] || "";
        out.pos = hit[5] || "";
        out.meaningEn = hit[6] || "";
        out.meaningVi = hit[7] || "";
      }
      return out;
    }

    const idx = global.LP_DICT_LOCAL_INDEX;
    const eHit = idx && (idx[norm] || idx[norm.replace(/s$/, "")] || idx[norm.replace(/ed$/, "")] || idx[norm.replace(/ing$/, "")]);
    if (eHit) {
      if (Array.isArray(eHit)) {
        out.pos = eHit[0] || "";
        out.phonetic = eHit[1] || "";
        out.meaningVi = eHit[2] || "";
        out.meaningEn = "";
      } else if (typeof eHit === "object") {
        out.phonetic = eHit.ipa || eHit.phonetic || "";
        out.pos = eHit.pos || "";
        out.meaningVi = eHit.vi || eHit.meaning || "";
        out.meaningEn = eHit.en || eHit.defEn || "";
      }
    }
    return out;
  }

  function findByTerm(term, lang) {
    const isZh = lang === "zh" || hasHanzi(term);
    const targetNorm = normalizeTerm(term, isZh ? "zh" : "en");
    if (!targetNorm) return null;
    const map = loadMap();
    const keys = Object.keys(map);
    for (let i = 0; i < keys.length; i++) {
      const item = map[keys[i]];
      if (!item) continue;
      if (normalizeTerm(item.term, item.lang) === targetNorm) return item;
    }
    return null;
  }

  function saveWord(payload) {
    const rawTerm = String((payload && payload.term) || "").trim();
    if (!rawTerm) return null;
    const lang = (payload && payload.lang) || (hasHanzi(rawTerm) ? "zh" : "en");
    const targetCourse = (payload && payload.targetCourse && COURSE_SRS_KEYS[payload.targetCourse])
      ? payload.targetCourse
      : resolveDefaultCourse(rawTerm, payload && payload.bookCourse);

    const enriched = enrichFromOfflineDicts(rawTerm, lang);
    const existing = findByTerm(rawTerm, lang);
    const map = loadMap();

    // If user changed targetCourse of an existing word, migrate cleanly
    const id = makeStableId(targetCourse, rawTerm, lang);
    if (existing && existing.id && existing.id !== id) {
      delete map[existing.id];
      removeCourseSrsRecord(existing.id, existing.targetCourse);
    }

    const now = Date.now();
    const entry = {
      id: id,
      term: lang === "zh" ? normalizeTerm(rawTerm, "zh") : rawTerm,
      norm: normalizeTerm(rawTerm, lang),
      lang: lang,
      targetCourse: targetCourse,
      phonetic: (payload && payload.phonetic) || enriched.phonetic || (existing && existing.phonetic) || "",
      pos: (payload && payload.pos) || enriched.pos || (existing && existing.pos) || "",
      meaningVi: (payload && payload.meaningVi) || enriched.meaningVi || (existing && existing.meaningVi) || "",
      meaningEn: (payload && payload.meaningEn) || enriched.meaningEn || (existing && existing.meaningEn) || "",
      hanViet: (payload && payload.hanViet) || enriched.hanViet || (existing && existing.hanViet) || "",
      hskLevel: normalizeHskLevel((payload && payload.hskLevel) || enriched.hskLevel || (existing && existing.hskLevel) || 0),
      contextSentence: String((payload && payload.contextSentence) || (existing && existing.contextSentence) || "").slice(0, 320),
      bookId: (payload && payload.bookId) || (existing && existing.bookId) || "",
      bookTitle: (payload && payload.bookTitle) || (existing && existing.bookTitle) || "",
      chapterIdx: Number((payload && payload.chapterIdx != null ? payload.chapterIdx : (existing && existing.chapterIdx)) || 0),
      savedAt: (existing && existing.savedAt) || now,
      updatedAt: now
    };

    map[id] = entry;
    saveMap(map);
    seedCourseSrsRecord(entry);
    notify("save", entry);
    return entry;
  }

  function removeWord(idOrTerm) {
    const map = loadMap();
    if (map[idOrTerm]) {
      const removed = map[idOrTerm];
      delete map[idOrTerm];
      saveMap(map);
      removeCourseSrsRecord(removed.id, removed.targetCourse);
      notify("remove", removed);
      return true;
    }
    const found = findByTerm(idOrTerm);
    if (found && map[found.id]) {
      delete map[found.id];
      saveMap(map);
      removeCourseSrsRecord(found.id, found.targetCourse);
      notify("remove", found);
      return true;
    }
    return false;
  }

  function listAll() {
    const map = loadMap();
    return Object.keys(map)
      .map((k) => map[k])
      .filter(Boolean)
      .sort((a, b) => Number(b.savedAt || 0) - Number(a.savedAt || 0));
  }

  function listByBook(bookId) {
    if (!bookId) return listAll();
    return listAll().filter((x) => x.bookId === bookId);
  }

  function listByCourse(course) {
    if (!course || course === "all") return listAll();
    return listAll().filter((x) => x.targetCourse === course);
  }

  function getSavedNormSet() {
    const set = new Set();
    const map = loadMap();
    Object.keys(map).forEach((k) => {
      const item = map[k];
      if (item) set.add(item.norm || normalizeTerm(item.term, item.lang));
    });
    return set;
  }

  function count() {
    return Object.keys(loadMap()).length;
  }

  global.LPVocabCollector = {
    STORAGE_KEY: STORAGE_KEY,
    COURSE_SRS_KEYS: COURSE_SRS_KEYS,
    hasHanzi: hasHanzi,
    normalizeTerm: normalizeTerm,
    resolveDefaultCourse: resolveDefaultCourse,
    findByTerm: findByTerm,
    isSaved: (term, lang) => Boolean(findByTerm(term, lang)),
    saveWord: saveWord,
    removeWord: removeWord,
    listAll: listAll,
    listByBook: listByBook,
    listByCourse: listByCourse,
    getSavedNormSet: getSavedNormSet,
    count: count
  };
})(window);
