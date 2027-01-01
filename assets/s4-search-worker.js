/* LinguaPath Global Search Web Worker (Off-Main-Thread Indexing + WASM/JS Fuzzy Search) */
(function (workerScope) {
  "use strict";

  var siteRoot = "";
  var initialized = false;
  var loading = false;
  var loadedAll = false;
  var doneCount = 0;
  var totalSteps = 5;

  var DEFAULTS = {
    limitAll: 20,
    limitPerBucketInAll: 6,
    limitSingleTab: 35
  };

  var store = {
    lessons: [],
    ieltsVocab: { ready: false, count: 0, index: null },
    toeicVocab: { ready: false, count: 0, index: null },
    hskVocab: { ready: false, count: 0, index: null },
    grammar: { ready: false, count: 0, index: null },
    ted: { ready: false, count: 0, index: null },
    aiDict: { ready: false, count: 0, index: null }
  };

  function stripHtmlToText(raw) {
    if (raw == null) return "";
    return String(raw)
      .replace(/<\s*(br|\/p|\/div|\/li|\/tr|\/h[1-6])\b[^>]*>/gi, " ")
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  }

  function normalizeLessonText(text) {
    return String(text || "").normalize("NFD").toLowerCase().replace(/\p{M}+/gu, "")
      .replace(/đ/g, "d").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  }

  function releaseGlobal(names) {
    for (var i = 0; i < names.length; i++) {
      var k = names[i];
      try { delete workerScope[k]; } catch (e) {}
      try { workerScope[k] = undefined; } catch (e2) {}
    }
  }

  function safeImport(relPaths) {
    for (var i = 0; i < relPaths.length; i++) {
      try {
        var url = new URL(relPaths[i], siteRoot).href;
        workerScope.importScripts(url);
      } catch (e) {}
    }
  }

  function getCountsSnapshot() {
    return {
      ieltsVocab: store.ieltsVocab.count,
      toeicVocab: store.toeicVocab.count,
      hskVocab: store.hskVocab.count,
      grammar: store.grammar.count,
      ted: store.ted.count,
      aiDict: store.aiDict.count
    };
  }

  function emitProgress() {
    workerScope.postMessage({
      type: "progress",
      doneCount: doneCount,
      totalSteps: totalSteps,
      loadedAll: loadedAll,
      counts: getCountsSnapshot()
    });
  }

  function buildIeltsVocabStore() {
    if (store.ieltsVocab.ready || !workerScope.S4SearchEngine) return;
    var rawBase = workerScope.STUDY4_VOCAB_DATA || workerScope.LINGUAPATH_VOCAB_DATA || [];
    var rawExp = (workerScope.LP_VOCAB_EXPANSION_V2 && Array.isArray(workerScope.LP_VOCAB_EXPANSION_V2.items))
      ? workerScope.LP_VOCAB_EXPANSION_V2.items
      : [];
    var raw = rawBase.concat(rawExp);
    var seenIds = Object.create(null);
    var slim = [];
    for (var i = 0; i < raw.length; i++) {
      var v = raw[i] || {};
      var vid = v.id || ("w_" + i);
      if (seenIds[vid]) continue;
      seenIds[vid] = true;
      var exArr = Array.isArray(v.examples) ? v.examples : [];
      var exParts = [];
      for (var j = 0; j < exArr.length; j++) {
        var cleaned = stripHtmlToText(exArr[j]).replace(/\(=Dịch:\s*/gi, "").replace(/\)\s*$/g, "");
        if (cleaned) exParts.push(cleaned);
      }
      slim.push({
        kind: "ielts_vocab",
        id: vid,
        word: v.word || "",
        pos: v.pos || "",
        ipa: v.ipa || "",
        defVi: v.defVi || v.defRaw || "",
        defEn: v.defEn || "",
        topic: v.topic || "",
        exPlain: exParts.join(" • ")
      });
    }
    releaseGlobal(["STUDY4_VOCAB_DATA", "LINGUAPATH_VOCAB_DATA", "LP_VOCAB_EXPANSION_V2"]);
    store.ieltsVocab.count = slim.length;
    store.ieltsVocab.index = workerScope.S4SearchEngine.createIndex(slim, {
      lazy: true,
      fields: [
        { name: "word", get: function (it) { return it.word; }, weight: 2.3 },
        { name: "defVi", get: function (it) { return it.defVi || it.defEn; }, weight: 1.4 },
        { name: "defEn", get: function (it) { return it.defEn; }, weight: 1.1 },
        { name: "topic", get: function (it) { return it.topic; }, weight: 0.9 },
        { name: "exPlain", get: function (it) { return it.exPlain; }, weight: 0.75 }
      ]
    });
    store.ieltsVocab.ready = true;
  }

  function buildToeicVocabStore() {
    if (store.toeicVocab.ready || !workerScope.S4SearchEngine) return;
    var chunks = (workerScope.__LP_TOEIC_VOCAB_CHUNKS && typeof workerScope.__LP_TOEIC_VOCAB_CHUNKS === "object")
      ? workerScope.__LP_TOEIC_VOCAB_CHUNKS
      : {};
    var raw = [];
    var legacyKeys = ["LP_TOEIC_VOCAB_U1", "LP_TOEIC_VOCAB_U2", "LP_TOEIC_VOCAB_U3", "LP_TOEIC_VOCAB_U4"];
    for (var lv = 1; lv <= 4; lv++) {
      var part = Array.isArray(chunks[lv]) ? chunks[lv]
        : (Array.isArray(chunks[String(lv)]) ? chunks[String(lv)]
        : (Array.isArray(workerScope[legacyKeys[lv - 1]]) ? workerScope[legacyKeys[lv - 1]] : []));
      for (var p = 0; p < part.length; p++) raw.push(part[p]);
    }
    var slim = new Array(raw.length);
    for (var i = 0; i < raw.length; i++) {
      var v = raw[i] || {};
      slim[i] = {
        kind: "toeic_vocab",
        id: v.id || ("toeic_" + i),
        level: Number(v.level) || 1,
        word: v.word || "",
        pos: v.pos || "",
        ipa: v.ipa || "",
        defVi: v.defVi || "",
        defEn: v.defEn || "",
        topic: v.topic || "",
        trap: v.trap || ""
      };
    }
    releaseGlobal(["__LP_TOEIC_VOCAB_CHUNKS", "LP_TOEIC_VOCAB_U1", "LP_TOEIC_VOCAB_U2", "LP_TOEIC_VOCAB_U3", "LP_TOEIC_VOCAB_U4"]);
    store.toeicVocab.count = slim.length;
    store.toeicVocab.index = workerScope.S4SearchEngine.createIndex(slim, {
      lazy: true,
      fields: [
        { name: "word", get: function (it) { return it.word; }, weight: 2.3 },
        { name: "defVi", get: function (it) { return it.defVi || it.defEn; }, weight: 1.4 },
        { name: "defEn", get: function (it) { return it.defEn; }, weight: 1.1 },
        { name: "topic", get: function (it) { return it.topic; }, weight: 0.9 },
        { name: "trap", get: function (it) { return it.trap; }, weight: 0.8 }
      ]
    });
    store.toeicVocab.ready = true;
  }

  function buildHskVocabStore() {
    if (store.hskVocab.ready || !workerScope.S4SearchEngine) return;
    var rawBase = Array.isArray(workerScope.LP_HSK_VOCAB_DATA) ? workerScope.LP_HSK_VOCAB_DATA : [];
    var rawModern = Array.isArray(workerScope.LP_HSK3_MODERN_VOCAB) ? workerScope.LP_HSK3_MODERN_VOCAB : [];
    var raw = rawBase.concat(rawModern);
    var seenIds = Object.create(null);
    var slim = [];
    for (var i = 0; i < raw.length; i++) {
      var w = raw[i] || {};
      var wid = w.id || ("hsk_" + i);
      if (seenIds[wid]) continue;
      seenIds[wid] = true;
      var exObj = (w.ex && typeof w.ex === "object") ? w.ex : null;
      var exText = exObj ? [exObj.z || "", exObj.p || "", exObj.v || exObj.e || ""].join(" ").trim() : "";
      var lvVal = String(w.level) === "3m" ? "3m" : (Number(w.level) || 1);
      slim.push({
        kind: "hsk_vocab",
        id: wid,
        level: lvVal,
        word: w.word || "",
        trad: w.trad || "",
        pinyin: w.pinyin || "",
        pinyinNum: w.pinyinNum || "",
        hanViet: w.hanViet || "",
        defVi: w.defVi || "",
        defEn: w.defEn || "",
        radical: w.radical || "",
        exText: exText
      });
    }
    releaseGlobal(["LP_HSK_VOCAB_DATA", "LP_HSK3_MODERN_VOCAB"]);
    store.hskVocab.count = slim.length;
    store.hskVocab.index = workerScope.S4SearchEngine.createIndex(slim, {
      lazy: true,
      fields: [
        { name: "word", get: function (it) { return [it.word, it.trad]; }, weight: 2.5 },
        { name: "pinyin", get: function (it) { return [it.pinyin, it.pinyinNum]; }, weight: 2.0, pinyin: true },
        { name: "hanViet", get: function (it) { return it.hanViet; }, weight: 1.5 },
        { name: "defVi", get: function (it) { return it.defVi; }, weight: 1.35 },
        { name: "defEn", get: function (it) { return it.defEn; }, weight: 1.0 },
        { name: "radical", get: function (it) { return it.radical; }, weight: 0.8 },
        { name: "exText", get: function (it) { return it.exText; }, weight: 0.7 }
      ]
    });
    store.hskVocab.ready = true;
  }

  function buildGrammarStore() {
    if (store.grammar.ready || !workerScope.S4SearchEngine) return;
    var rawIeltsBase = (Array.isArray(workerScope.__LP_GRAMMAR_MANIFEST) && workerScope.__LP_GRAMMAR_MANIFEST.length)
      ? workerScope.__LP_GRAMMAR_MANIFEST
      : (workerScope.STUDY4_GRAMMAR_DATA || workerScope.LINGUAPATH_GRAMMAR_DATA || []);
    var rawIeltsV2 = (workerScope.LP_GRAMMAR_FRAMEWORK_V2 && Array.isArray(workerScope.LP_GRAMMAR_FRAMEWORK_V2.items))
      ? workerScope.LP_GRAMMAR_FRAMEWORK_V2.items
      : [];
    var rawIelts = rawIeltsBase.concat(rawIeltsV2);
    var rawHskBase = Array.isArray(workerScope.LP_HSK_GRAMMAR_DATA) ? workerScope.LP_HSK_GRAMMAR_DATA : [];
    var rawHskAdv = Array.isArray(workerScope.LP_HSK_GRAMMAR_ADV_DATA) ? workerScope.LP_HSK_GRAMMAR_ADV_DATA : [];
    var rawHsk = rawHskBase.concat(rawHskAdv);
    var rawMw = Array.isArray(workerScope.LP_HSK_MEASURE_WORDS) ? workerScope.LP_HSK_MEASURE_WORDS : [];
    var rawToeic1 = Array.isArray(workerScope.__LP_TOEIC_GRAMMAR_P1) ? workerScope.__LP_TOEIC_GRAMMAR_P1 : [];
    var rawToeic2 = Array.isArray(workerScope.__LP_TOEIC_GRAMMAR_P2) ? workerScope.__LP_TOEIC_GRAMMAR_P2 : [];
    var rawToeic = rawToeic1.concat(rawToeic2);
    var slim = [];
    var seenIeltsIds = Object.create(null);
    for (var i = 0; i < rawIelts.length; i++) {
      var g = rawIelts[i] || {};
      var gid = g.id || ("item_" + (i + 1));
      if (seenIeltsIds[gid]) continue;
      seenIeltsIds[gid] = true;
      var noteTxt = g.notesHtml ? stripHtmlToText(g.notesHtml).slice(0, 1200) : "";
      slim.push({
        kind: "ielts_grammar",
        id: gid,
        index: g.index || (i + 1),
        unitTitle: String(g.unitTitle || "").replace("[Grammar] ", ""),
        sectionName: g.sectionName || "",
        title: g.title || "",
        isPractice: Boolean(g.isPractice),
        summaryText: noteTxt
      });
    }
    var seenHskIds = Object.create(null);
    for (var j = 0; j < rawHsk.length; j++) {
      var h = rawHsk[j] || {};
      var hid = h.id || ("hsk_g_" + j);
      if (seenHskIds[hid]) continue;
      seenHskIds[hid] = true;
      var exArr = Array.isArray(h.examples) ? h.examples : [];
      var exTxt = exArr.map(function (e) {
        return [e.zh || "", e.py || "", e.vi || ""].join(" ");
      }).join(" ").trim();
      slim.push({
        kind: "hsk_grammar",
        id: hid,
        level: Number(h.level) || 1,
        category: h.category || "",
        title: h.title || "",
        formula: h.formula || "",
        summary: h.summary || "",
        exText: exTxt
      });
    }
    var seenMwIds = Object.create(null);
    for (var m = 0; m < rawMw.length; m++) {
      var mw = rawMw[m] || {};
      var mwid = mw.id || ("mw_" + (m + 1));
      if (seenMwIds[mwid]) continue;
      seenMwIds[mwid] = true;
      var nounsArr = Array.isArray(mw.nouns) ? mw.nouns : [];
      var mwEx = (mw.ex && typeof mw.ex === "object") ? mw.ex : null;
      var mwExTxt = mwEx ? [mwEx.zh || "", mwEx.py || "", mwEx.vi || ""].join(" ").trim() : "";
      slim.push({
        kind: "hsk_mw",
        id: mwid,
        level: Number(mw.level) || 1,
        mw: mw.mw || "",
        pinyin: mw.pinyin || "",
        hv: mw.hv || "",
        category: mw.category || "",
        meaning: mw.meaning || "",
        nounsText: nounsArr.join(" • "),
        exText: mwExTxt,
        note: mw.note || ""
      });
    }
    var seenToeicIds = Object.create(null);
    for (var t = 0; t < rawToeic.length; t++) {
      var tg = rawToeic[t] || {};
      var tgid = tg.id || ("tg_" + (t + 1));
      if (seenToeicIds[tgid]) continue;
      seenToeicIds[tgid] = true;
      slim.push({
        kind: "toeic_grammar",
        subKind: "toeic_grammar",
        id: tgid,
        order: Number(tg.order) || (t + 1),
        level: Number(tg.level) || 1,
        unitTitle: tg.unitTitle || "",
        category: tg.category || "",
        partTag: tg.partTag || "",
        title: tg.title || "",
        formula: tg.formula || "",
        summary: tg.summary || "",
        speedTip: tg.speedTip || ""
      });
    }
    releaseGlobal([
      "__LP_GRAMMAR_MANIFEST",
      "STUDY4_GRAMMAR_DATA",
      "LINGUAPATH_GRAMMAR_DATA",
      "LP_GRAMMAR_FRAMEWORK_V2",
      "LP_HSK_GRAMMAR_DATA",
      "LP_HSK_GRAMMAR_ADV_DATA",
      "LP_HSK_MEASURE_WORDS",
      "LP_HSK_MEASURE_QUIZ",
      "__LP_TOEIC_GRAMMAR_P1",
      "__LP_TOEIC_GRAMMAR_P2"
    ]);
    store.grammar.count = slim.length;
    store.grammar.index = workerScope.S4SearchEngine.createIndex(slim, {
      lazy: true,
      fields: [
        {
          name: "title",
          get: function (it) {
            if (it.kind === "ielts_grammar") return [it.title, it.sectionName, it.unitTitle];
            if (it.kind === "hsk_mw") return it.mw;
            if (it.kind === "toeic_grammar" || it.subKind === "toeic_grammar") return [it.title, it.partTag, it.category, "TOEIC Chặng " + it.level];
            return [it.title, "HSK " + it.level];
          },
          weight: 2.4
        },
        {
          name: "pinyin",
          get: function (it) { return it.kind === "hsk_mw" ? [it.pinyin, it.hv] : ""; },
          weight: 2.0,
          pinyin: true
        },
        {
          name: "formula",
          get: function (it) {
            if (it.kind === "hsk_grammar") return it.formula;
            if (it.kind === "hsk_mw") return [it.meaning, it.category, "HSK " + it.level];
            if (it.kind === "toeic_grammar" || it.subKind === "toeic_grammar") return [it.formula, it.category, it.partTag];
            return it.sectionName;
          },
          weight: 1.6
        },
        {
          name: "body",
          get: function (it) {
            if (it.kind === "ielts_grammar") return it.summaryText;
            if (it.kind === "hsk_mw") return [it.nounsText, it.exText, it.note];
            if (it.kind === "toeic_grammar" || it.subKind === "toeic_grammar") return [it.summary, it.speedTip, it.unitTitle];
            return [it.summary, it.exText];
          },
          weight: 1.1
        }
      ]
    });
    store.grammar.ready = true;
  }

  function buildTedStore() {
    if (store.ted.ready || !workerScope.S4SearchEngine) return;
    var raw = (Array.isArray(workerScope.__LP_TED_MANIFEST) && workerScope.__LP_TED_MANIFEST.length)
      ? workerScope.__LP_TED_MANIFEST
      : (Array.isArray(workerScope.STUDY4_TED_DATA) ? workerScope.STUDY4_TED_DATA : []);
    var slim = [];
    for (var i = 0; i < raw.length; i++) {
      var t = raw[i] || {};
      slim.push({
        kind: "ted",
        id: t.id || ("ted_" + (i + 1)),
        index: t.index != null ? t.index : (i + 1),
        title: t.title || "",
        unit: t.unit || "",
        podOffsetMs: Number(t.podOffsetMs) || 0
      });
    }
    releaseGlobal(["__LP_TED_MANIFEST", "STUDY4_TED_DATA"]);
    store.ted.count = slim.length;
    store.ted.index = workerScope.S4SearchEngine.createIndex(slim, {
      lazy: true,
      fields: [
        { name: "title", get: function (it) { return it.title; }, weight: 2.5 },
        { name: "unit", get: function (it) { return it.unit; }, weight: 1.2 }
      ]
    });
    store.ted.ready = true;
  }

  function loadAiDictAsync() {
    if (store.aiDict.ready || !workerScope.S4SearchEngine || typeof fetch !== "function") return;
    try {
      var url = new URL("assets/packs/ai-dictionary/ai-dict-gloss.json?v=1", siteRoot).href;
      fetch(url).then(function (res) {
        return res && res.ok ? res.json() : null;
      }).then(function (json) {
        if (!json || !Array.isArray(json.terms) || store.aiDict.ready) return;
        var slim = json.terms.map(function (t) {
          return {
            kind: "ai_dict",
            slug: t.slug || "",
            level: t.level || "beginner",
            enTitle: t.enTitle || t.slug || "",
            viTitle: t.viTitle || "",
            enSummary: t.enSummary || "",
            viSummary: t.viSummary || "",
            aliasesText: Array.isArray(t.aliases) ? t.aliases.join(" • ") : ""
          };
        });
        store.aiDict.count = slim.length;
        store.aiDict.index = workerScope.S4SearchEngine.createIndex(slim, {
          lazy: true,
          fields: [
            { name: "enTitle", get: function (it) { return it.enTitle; }, weight: 2.4 },
            { name: "aliasesText", get: function (it) { return it.aliasesText; }, weight: 2.2 },
            { name: "viTitle", get: function (it) { return it.viTitle; }, weight: 2.0 },
            { name: "viSummary", get: function (it) { return it.viSummary; }, weight: 1.3 },
            { name: "enSummary", get: function (it) { return it.enSummary; }, weight: 1.1 },
            { name: "level", get: function (it) { return it.level; }, weight: 0.6 }
          ]
        });
        store.aiDict.ready = true;
        emitProgress();
      }).catch(function () {});
    } catch (e) {}
  }

  function queryBucket(bucketKey, q, limit, selectedCourse, libraryBooks) {
    if (bucketKey === "lessons") {
      var key = normalizeLessonText(q);
      if (key.length < 2) return [];
      var baseLessons = store.lessons.slice();
      baseLessons.push({
        title: "Tủ Sách & Tài Liệu (Đọc EPUB / PDF / Truyện Anh–Trung)",
        aliases: ["tu sach", "tai lieu", "doc sach", "library", "epub", "pdf", "truyen", "book reader"],
        course: "library",
        section: "Tủ Sách & Tài Liệu",
        href: "library/index.html"
      });
      if (Array.isArray(libraryBooks)) {
        for (var lb = 0; lb < libraryBooks.length; lb++) {
          var bk = libraryBooks[lb];
          if (!bk || !bk.id || !bk.title) continue;
          baseLessons.push({
            title: bk.title,
            aliases: [bk.author || "", bk.course || "", "tu sach", "library"].filter(Boolean),
            course: bk.course || "library",
            section: "Tủ Sách • " + String(bk.course || "Sách").toUpperCase(),
            href: "library/index.html?book=" + encodeURIComponent(bk.id)
          });
        }
      }
      var matched = [];
      for (var i = 0; i < baseLessons.length; i++) {
        var item = baseLessons[i];
        var title = normalizeLessonText(item.title);
        var aliases = Array.isArray(item.aliases) ? item.aliases.map(normalizeLessonText).filter(Boolean) : [];
        var exact = title === key || aliases.some(function (alias) { return alias === key; });
        var score = exact ? 1400
          : title.startsWith(key + " ") ? 1250
          : title.includes(key) ? 950
          : aliases.some(function (alias) { return alias.startsWith(key + " "); }) ? 900
          : aliases.some(function (alias) { return alias.includes(key); }) ? 820
          : 0;
        if (score) {
          matched.push({ bucket: "lessons", item: item, normScore: score + (item.course === selectedCourse ? 40 : 0) });
        }
      }
      matched.sort(function (a, b) { return b.normScore - a.normScore; });
      return matched.slice(0, limit);
    }
    if (bucketKey === "ielts_vocab" && store.ieltsVocab.ready) {
      return store.ieltsVocab.index.search(q, { limit: limit }).map(function (h) {
        return { bucket: "ielts_vocab", item: h.item, rawScore: h.score, normScore: Math.min(1000, Math.round(h.score / 2.3)), matchedSubIdx: -1 };
      });
    }
    if (bucketKey === "toeic_vocab" && store.toeicVocab.ready) {
      return store.toeicVocab.index.search(q, { limit: limit }).map(function (h) {
        return { bucket: "toeic_vocab", item: h.item, rawScore: h.score, normScore: Math.min(1000, Math.round(h.score / 2.3)), matchedSubIdx: -1 };
      });
    }
    if (bucketKey === "hsk_vocab" && store.hskVocab.ready) {
      return store.hskVocab.index.search(q, { limit: limit }).map(function (h) {
        return { bucket: "hsk_vocab", item: h.item, rawScore: h.score, normScore: Math.min(1000, Math.round(h.score / 2.5)), matchedSubIdx: -1 };
      });
    }
    if (bucketKey === "grammar" && store.grammar.ready) {
      return store.grammar.index.search(q, { limit: limit }).map(function (h) {
        return { bucket: "grammar", item: h.item, rawScore: h.score, normScore: Math.min(1000, Math.round(h.score / 2.4)), matchedSubIdx: -1 };
      });
    }
    if (bucketKey === "ted" && store.ted.ready) {
      return store.ted.index.search(q, { limit: limit }).map(function (h) {
        return { bucket: "ted", item: h.item, rawScore: h.score, normScore: Math.min(1000, Math.round(h.score / 2.4)), matchedSubIdx: -1 };
      });
    }
    if (bucketKey === "ai_dict" && store.aiDict.ready) {
      return store.aiDict.index.search(q, { limit: limit }).map(function (h) {
        return { bucket: "ai_dict", item: h.item, rawScore: h.score, normScore: Math.min(1000, Math.round(h.score / 2.2)), matchedSubIdx: -1 };
      });
    }
    return [];
  }

  function runSearch(q, tab, selectedCourse, libraryBooks) {
    var trimmed = String(q || "").trim();
    if (!trimmed) {
      return {
        items: [],
        counts: { all: 0, lessons: 0, ielts_vocab: 0, toeic_vocab: 0, hsk_vocab: 0, grammar: 0, ted: 0, ai_dict: 0 },
        elapsedMs: 0
      };
    }
    var t0 = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
    var targetTab = tab || "all";

    if (targetTab !== "all") {
      var list = queryBucket(targetTab, trimmed, DEFAULTS.limitSingleTab, selectedCourse, libraryBooks);
      var countsSingle = { all: list.length, lessons: 0, ielts_vocab: 0, toeic_vocab: 0, hsk_vocab: 0, grammar: 0, ted: 0, ai_dict: 0 };
      countsSingle[targetTab] = list.length;
      var t1s = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
      return { items: list, counts: countsSingle, elapsedMs: Math.max(0.1, t1s - t0) };
    }

    var bLessons = queryBucket("lessons", trimmed, DEFAULTS.limitPerBucketInAll, selectedCourse, libraryBooks);
    var bIelts = queryBucket("ielts_vocab", trimmed, DEFAULTS.limitPerBucketInAll, selectedCourse, libraryBooks);
    var bToeic = queryBucket("toeic_vocab", trimmed, DEFAULTS.limitPerBucketInAll, selectedCourse, libraryBooks);
    var bHsk = queryBucket("hsk_vocab", trimmed, DEFAULTS.limitPerBucketInAll, selectedCourse, libraryBooks);
    var bGram = queryBucket("grammar", trimmed, DEFAULTS.limitPerBucketInAll, selectedCourse, libraryBooks);
    var bTed = queryBucket("ted", trimmed, DEFAULTS.limitPerBucketInAll, selectedCourse, libraryBooks);
    var bAiDict = queryBucket("ai_dict", trimmed, DEFAULTS.limitPerBucketInAll, selectedCourse, libraryBooks);

    var buckets = [bLessons, bIelts, bToeic, bHsk, bGram, bTed, bAiDict];
    var topLeads = [];
    var rest = [];
    for (var b = 0; b < buckets.length; b++) {
      var arr = buckets[b];
      if (!arr.length) continue;
      if (arr[0].normScore >= 550) topLeads.push(arr[0]);
      else rest.push(arr[0]);
      for (var k = 1; k < arr.length; k++) rest.push(arr[k]);
    }
    topLeads.sort(function (a, b) { return b.normScore - a.normScore; });
    rest.sort(function (a, b) { return b.normScore - a.normScore; });

    var merged = topLeads.concat(rest).slice(0, DEFAULTS.limitAll);
    var t1 = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
    return {
      items: merged,
      counts: {
        all: bLessons.length + bIelts.length + bToeic.length + bHsk.length + bGram.length + bTed.length + bAiDict.length,
        lessons: bLessons.length,
        ielts_vocab: bIelts.length,
        toeic_vocab: bToeic.length,
        hsk_vocab: bHsk.length,
        grammar: bGram.length,
        ted: bTed.length,
        ai_dict: bAiDict.length
      },
      elapsedMs: Math.max(0.1, t1 - t0)
    };
  }

  function loadAllStages() {
    if (loading || loadedAll) return;
    loading = true;
    // Allow incoming search messages between stages via setTimeout(0)
    try {
      // Compatibility alias because some data files reference `window.*`
      if (typeof workerScope.window === "undefined") workerScope.window = workerScope;
      safeImport(["assets/s4-search-engine.js?v=1", "assets/s4-lesson-search-data.js?v=2"]);
      if (Array.isArray(workerScope.LP_LESSON_SEARCH_DATA)) {
        store.lessons = workerScope.LP_LESSON_SEARCH_DATA.slice();
        releaseGlobal(["LP_LESSON_SEARCH_DATA"]);
      }
      if (!workerScope.S4SearchEngine) {
        throw new Error("Không tải được bộ tìm kiếm trong Worker.");
      }
      if (typeof workerScope.S4SearchEngine.initWasm === "function") {
        workerScope.S4SearchEngine.initWasm(new URL("assets/s4-core.wasm?v=1", siteRoot).href).catch(function () {});
      }
      loadAiDictAsync();
      initialized = true;
      emitProgress();
    } catch (err) {
      loading = false;
      workerScope.postMessage({ type: "error", message: (err && err.message) || "Worker init failed" });
      return;
    }

    var stages = [
      function () {
        safeImport(["ielts/vocab/vocab_data.js", "ielts/vocab/vocab_expansion_v2.js?v=1"]);
        buildIeltsVocabStore();
        doneCount = 1;
        emitProgress();
      },
      function () {
        safeImport([
          "toeic/vocab/data/vocab_u_1.js?v=2",
          "toeic/vocab/data/vocab_u_2.js?v=2",
          "toeic/vocab/data/vocab_u_3.js?v=2",
          "toeic/vocab/data/vocab_u_4.js?v=2"
        ]);
        buildToeicVocabStore();
        doneCount = 2;
        emitProgress();
      },
      function () {
        safeImport(["hsk/vocab/vocab_data.js?v=4", "hsk/vocab/vocab_hsk3_modern.js?v=1"]);
        buildHskVocabStore();
        doneCount = 3;
        emitProgress();
      },
      function () {
        safeImport([
          "ielts/grammar/data/manifest.js?v=1",
          "ielts/grammar/grammar_framework_v2.js?v=1",
          "hsk/grammar/grammar_data.js?v=3",
          "hsk/grammar/grammar_data_adv.js?v=2",
          "hsk/grammar/measure_words_data.js?v=2",
          "toeic/grammar/data/grammar_part1.js?v=2",
          "toeic/grammar/data/grammar_part2.js?v=2"
        ]);
        buildGrammarStore();
        doneCount = 4;
        emitProgress();
      },
      function () {
        safeImport(["tedtalks/data/manifest.js?v=1"]);
        buildTedStore();
        doneCount = 5;
        loadedAll = true;
        loading = false;
        emitProgress();
      }
    ];

    function nextStage(idx) {
      if (idx >= stages.length) return;
      setTimeout(function () {
        try {
          stages[idx]();
          nextStage(idx + 1);
        } catch (err) {
          loading = false;
          workerScope.postMessage({ type: "error", message: (err && err.message) || "Lỗi nạp dữ liệu Worker" });
        }
      }, 0);
    }
    nextStage(0);
  }

  workerScope.addEventListener("message", function (event) {
    var msg = event && event.data;
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "init") {
      if (msg.siteRoot) siteRoot = String(msg.siteRoot);
      if (!initialized && !loading) loadAllStages();
      else emitProgress();
      return;
    }
    if (msg.type === "search") {
      var res = runSearch(msg.query, msg.tab, msg.selectedCourse, msg.libraryBooks);
      workerScope.postMessage({
        type: "results",
        reqId: msg.reqId,
        query: msg.query,
        tab: msg.tab,
        items: res.items,
        counts: res.counts,
        elapsedMs: res.elapsedMs
      });
    }
  });
})(self);
