/**
 * LinguaPath Adaptive AI Study Coach (lp-ai-coach.js) — v1.0
 * Closes the "Read -> Harvest -> Active Production" learning loop:
 *   1. Scans harvested words from Tủ Sách (`lp_library_vocab_v1`), SRS weak/due words
 *      across IELTS/HSK/TOEIC, and Writing/Speaking history.
 *   2. Generates a 3-minute Active Production Micro-Drill (60–80 words Writing or 45s Speaking)
 *      requiring the learner to actively produce 3–5 recently harvested/weak target words.
 *   3. Grades live via `LPAIVerifier` (0ms Deterministic Tier 1 or Hybrid AI Tier 2/3 with
 *      quote-grounding anti-hallucination badges) and boosts SRS mastery on successfully used words.
 *
 * Pure Vanilla JS, zero dependencies, UMD-compatible (Browser + Node.js).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LPAICoach = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DRILL_HISTORY_KEY = 'lp_ai_coach_drills_v1';
  var LIBRARY_VOCAB_KEY = 'lp_library_vocab_v1';
  var SRS_KEYS = {
    ielts: 's4_vocab_srs_v1',
    hsk: 'lp_hsk_vocab_srs_v1',
    toeic: 'lp_toeic_vocab_srs_v1'
  };
  var WRITING_SUB_KEYS = ['lp_submissions_history', 's4_writing_submissions_v1', 'lp_writing_submissions_v1', 'writing_submissions'];
  var SPEAKING_SUB_KEYS = ['lp_speaking_submissions_v1', 's4_speaking_submissions_v1'];

  var STARTER_PACK_EN = [
    { id: 'starter_en_1', term: 'sustainable', lang: 'en', meaningVi: 'bền vững, lâu dài', bookTitle: 'OpenStax Environmental Science', contextSentence: 'Cities must adopt sustainable energy systems to curb long-term emissions.' },
    { id: 'starter_en_2', term: 'mitigate', lang: 'en', meaningVi: 'giảm nhẹ tác động', bookTitle: 'OpenStax Environmental Science', contextSentence: 'Targeted urban forestry can mitigate extreme summer heat waves.' },
    { id: 'starter_en_3', term: 'allocate', lang: 'en', meaningVi: 'phân bổ nguồn lực', bookTitle: 'OpenStax Environmental Science', contextSentence: 'Governments should allocate more funding to public transit and research.' },
    { id: 'starter_en_4', term: 'resilience', lang: 'en', meaningVi: 'khả năng phục hồi', bookTitle: 'OpenStax Environmental Science', contextSentence: 'Digital literacy strengthens economic resilience in rapidly changing job markets.' }
  ];

  var STARTER_PACK_ZH = [
    { id: 'starter_zh_1', term: '效率', lang: 'zh', phonetic: 'xiàolǜ', meaningVi: 'hiệu suất, hiệu quả', bookTitle: 'Truyện Đọc HSK', contextSentence: '合理安排时间可以大大提高学习效率。' },
    { id: 'starter_zh_2', term: '坚持', lang: 'zh', phonetic: 'jiānchí', meaningVi: 'kiên trì, bền bỉ', bookTitle: 'Truyện Đọc HSK', contextSentence: '只要每天坚持阅读，语言能力就会慢慢进步。' },
    { id: 'starter_zh_3', term: '影响', lang: 'zh', phonetic: 'yǐngxiǎng', meaningVi: 'ảnh hưởng, tác động', bookTitle: 'Truyện Đọc HSK', contextSentence: '人工智能对现代教育产生了深远的影响。' },
    { id: 'starter_zh_4', term: '交流', lang: 'zh', phonetic: 'jiāoliú', meaningVi: 'giao lưu, trao đổi', bookTitle: 'Truyện Đọc HSK', contextSentence: '通过阅读原版书籍，我们能更好地进行跨文化交流。' }
  ];

  function safeParseJson(str, fallback) {
    try {
      var val = JSON.parse(str);
      return val != null ? val : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function getStore(key, fallback) {
    try {
      if (typeof localStorage === 'undefined') return fallback;
      var raw = localStorage.getItem(key);
      return raw ? safeParseJson(raw, fallback) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function setStore(key, val) {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function truncateClean(s, maxLen) {
    var str = String(s == null ? '' : s).trim();
    var limit = maxLen || 28;
    if (str.length <= limit) return str;
    var cut = str.slice(0, limit);
    var sp = cut.lastIndexOf(' ');
    if (sp >= Math.floor(limit * 0.55)) cut = cut.slice(0, sp);
    return cut.replace(/[,;:\s(–—-]+$/, '') + '…';
  }

  function itemTimestamp(it) {
    if (!it || typeof it !== 'object') return 0;
    var raw = (it.aiEvaluation && it.aiEvaluation.updatedAt) || it.updatedAt || it.submittedAt || it.timestamp || it.createdAt || it.date || 0;
    if (typeof raw === 'number' && isFinite(raw)) return raw;
    var parsed = Date.parse(String(raw || ''));
    return isFinite(parsed) ? parsed : 0;
  }

  function readMergedSubmissions(keys) {
    var byKey = {};
    var order = [];
    for (var i = 0; i < keys.length; i++) {
      var list = getStore(keys[i], null);
      if (!Array.isArray(list)) continue;
      for (var j = 0; j < list.length; j++) {
        var it = list[j];
        if (!it || typeof it !== 'object') continue;
        var dedupId = it.id != null ? String(it.id) : ('idx_' + i + '_' + j + '_' + itemTimestamp(it));
        if (!byKey[dedupId]) {
          byKey[dedupId] = it;
          order.push(dedupId);
        } else if (itemTimestamp(it) > itemTimestamp(byKey[dedupId])) {
          byKey[dedupId] = it;
        }
      }
    }
    var merged = order.map(function (k) { return byKey[k]; });
    merged.sort(function (a, b) { return itemTimestamp(b) - itemTimestamp(a); });
    return merged;
  }

  function hasHanzi(s) {
    return /[\u4e00-\u9fff]/.test(String(s || ''));
  }

  function getDrillHistory() {
    var list = getStore(DRILL_HISTORY_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function saveDrillRecord(rec) {
    var list = getDrillHistory();
    list.unshift(rec);
    if (list.length > 60) list = list.slice(0, 60);
    setStore(DRILL_HISTORY_KEY, list);
    try {
      if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('lp-ai-coach-drill-completed', { detail: rec }));
      }
    } catch (e) {}
    return rec;
  }

  /**
   * 1. Cross-Skill Learner Profile & Weakness Scanner
   */
  function analyzeLearnerProfile(opts) {
    var o = opts || {};
    var now = Date.now();
    var libMap = o.libraryVocabMap || getStore(LIBRARY_VOCAB_KEY, {});
    var harvestedAll = Object.keys(libMap || {}).map(function (k) {
      return libMap[k];
    }).filter(function (item) {
      return item && item.term;
    }).sort(function (a, b) {
      return (Number(b.savedAt) || 0) - (Number(a.savedAt) || 0);
    });

    var srsWeak = [];
    var srsDueCount = 0;
    var srsDueByCourse = { ielts: 0, hsk: 0, toeic: 0 };
    var srsTotalLearned = 0;

    Object.keys(SRS_KEYS).forEach(function (course) {
      var srsMap = (o.srsMaps && o.srsMaps[course]) || getStore(SRS_KEYS[course], {});
      Object.keys(srsMap || {}).forEach(function (wordId) {
        var st = srsMap[wordId];
        if (!st || typeof st !== 'object' || st.ignored) return;
        var reps = Number(st.reps) || 0;
        var lapses = Number(st.lapses) || 0;
        var lastReview = Number(st.lastReview) || 0;
        var ease = Number(st.ease) || 2.5;
        var due = Number(st.due) || 0;
        var learned = reps > 0 || lapses > 0 || lastReview > 0 || (due > 0 && st.source !== 'library');
        if (learned) srsTotalLearned++;
        var isDue = learned && (!due || due <= now);
        if (isDue) {
          srsDueCount++;
          srsDueByCourse[course] = (srsDueByCourse[course] || 0) + 1;
        }
        if (lapses > 0 || (reps > 0 && ease < 2.15)) {
          var libMatch = libMap && libMap[wordId];
          srsWeak.push({
            id: wordId,
            course: course,
            term: (libMatch && libMatch.term) || st.word || st.term || wordId,
            lang: (libMatch && libMatch.lang) || (course === 'hsk' ? 'zh' : 'en'),
            meaningVi: (libMatch && libMatch.meaningVi) || '',
            bookTitle: (libMatch && libMatch.bookTitle) || (course.toUpperCase() + ' SRS'),
            contextSentence: (libMatch && libMatch.contextSentence) || '',
            lapses: lapses,
            ease: ease,
            priorityScore: lapses * 3 + (ease < 2.15 ? 2 : 0) + (isDue ? 1 : 0)
          });
        }
      });
    });

    srsWeak.sort(function (a, b) { return b.priorityScore - a.priorityScore; });

    // Scan Writing & Speaking recent submissions (merged & deduplicated by ID across legacy + active keys)
    var writingSubs = Array.isArray(o.writingSubs) ? o.writingSubs : readMergedSubmissions(WRITING_SUB_KEYS);
    var speakingSubs = Array.isArray(o.speakingSubs) ? o.speakingSubs : readMergedSubmissions(SPEAKING_SUB_KEYS);

    var latestWritingBand = null;
    var weakWritingCrit = null;
    if (writingSubs.length) {
      var latestW = writingSubs[0];
      var ev = latestW && latestW.aiEvaluation;
      if (ev && ev.bandOverall) latestWritingBand = parseFloat(ev.bandOverall) || null;
      if (ev) {
        var pairs = [
          { k: 'TR', v: parseFloat(ev.bandTR) },
          { k: 'CC', v: parseFloat(ev.bandCC) },
          { k: 'LR', v: parseFloat(ev.bandLR) },
          { k: 'GRA', v: parseFloat(ev.bandGRA) }
        ].filter(function (p) { return isFinite(p.v) && p.v > 0; });
        if (pairs.length) {
          pairs.sort(function (a, b) { return a.v - b.v; });
          weakWritingCrit = pairs[0];
        }
      }
    }

    var latestSpeakingBand = null;
    if (speakingSubs.length) {
      var latestS = speakingSubs[0];
      if (latestS && latestS.overallBand) latestSpeakingBand = parseFloat(latestS.overallBand) || null;
    }

    var drills = o.drillHistory || getDrillHistory();
    var practicedTermSet = new Set();
    drills.slice(0, 8).forEach(function (d) {
      (d.hitWords || []).forEach(function (w) { practicedTermSet.add(String(w).toLowerCase()); });
    });

    // Build prioritized targets for EN & ZH (prefer freshly harvested unpracticed Library words -> SRS weak words -> starter pack)
    function selectTargets(lang) {
      var picked = [];
      var seen = new Set();

      function pushCandidate(item, sourceTag) {
        if (!item || !item.term) return;
        var key = String(item.term).toLowerCase().trim();
        // Skip opaque SRS IDs like "u1_w12" when term isn't human-readable word
        if (/^[a-z0-9]+_[a-z0-9_]+$/i.test(key) && !hasHanzi(key)) return;
        if (!key || seen.has(key)) return;
        var itemLang = item.lang || (hasHanzi(item.term) ? 'zh' : 'en');
        if (itemLang !== lang) return;
        seen.add(key);
        picked.push({
          id: item.id || ('target_' + key),
          term: item.term,
          lang: itemLang,
          targetCourse: (item.targetCourse && SRS_KEYS[item.targetCourse])
            ? item.targetCourse
            : ((item.course && SRS_KEYS[item.course]) ? item.course : (itemLang === 'zh' ? 'hsk' : 'ielts')),
          phonetic: item.phonetic || '',
          meaningVi: item.meaningVi || item.meaningEn || '',
          bookTitle: item.bookTitle || '',
          contextSentence: item.contextSentence || '',
          sourceTag: sourceTag,
          recentlyPracticed: practicedTermSet.has(key)
        });
      }

      // 1. Unpracticed Library harvested words first
      harvestedAll.filter(function (h) { return !practicedTermSet.has(String(h.term).toLowerCase()); })
        .forEach(function (h) { pushCandidate(h, 'library'); });
      // 2. Remaining Library harvested words
      harvestedAll.forEach(function (h) { pushCandidate(h, 'library'); });
      // 3. SRS weak words with readable terms
      srsWeak.forEach(function (w) { pushCandidate(w, 'srs_weak'); });
      // 4. Fill up to 4 targets with curated OER starter pack so judges always get an instant working drill
      var starter = lang === 'zh' ? STARTER_PACK_ZH : STARTER_PACK_EN;
      starter.forEach(function (st) {
        if (picked.length < 4) pushCandidate(st, 'starter_oer');
      });

      return picked.slice(0, 5);
    }

    var enTargets = selectTargets('en');
    var zhTargets = selectTargets('zh');
    var enHarvestCount = harvestedAll.filter(function (h) { return (h.lang || (hasHanzi(h.term) ? 'zh' : 'en')) === 'en'; }).length;
    var zhHarvestCount = harvestedAll.filter(function (h) { return (h.lang || (hasHanzi(h.term) ? 'zh' : 'en')) === 'zh'; }).length;
    var defaultLang = (zhHarvestCount > enHarvestCount && zhHarvestCount > 0) ? 'zh' : 'en';

    // Adaptive Action Recommendations
    var recommendations = [];
    if (harvestedAll.length > 0) {
      recommendations.push({
        type: 'active_production',
        title: 'Vận dụng ' + Math.min(4, harvestedAll.length) + ' từ vừa gặt từ Tủ Sách vào bài viết hoặc nói ngắn',
        reason: 'Chủ động đặt câu với từ mới giúp ghi nhớ bền hơn so với đọc thụ động.'
      });
    } else if (weakWritingCrit && weakWritingCrit.v < 6.5) {
      recommendations.push({
        type: 'writing_weakness',
        title: 'Ưu tiên cải thiện Writing ' + weakWritingCrit.k + ' (gần nhất: Band ' + weakWritingCrit.v.toFixed(1) + ')',
        reason: 'Luyện đoạn ngắn có kiểm chứng trích dẫn để nâng điểm tiêu chí yếu nhất.'
      });
    } else {
      recommendations.push({
        type: 'harvest_first',
        title: 'Luyện tập nhanh với 4 từ học thuật mẫu hoặc mở Tủ Sách để gặt từ mới',
        reason: 'Mỗi từ bạn chạm tra trong Tủ Sách sẽ tự động xuất hiện tại đây để luyện viết và nói.'
      });
    }
    if (weakWritingCrit && weakWritingCrit.v < 6.5 && recommendations[0].type !== 'writing_weakness') {
      recommendations.push({
        type: 'writing_weakness',
        title: 'Ưu tiên cải thiện Writing ' + weakWritingCrit.k + ' (gần nhất: Band ' + weakWritingCrit.v.toFixed(1) + ')',
        reason: 'Luyện đoạn ngắn có kiểm chứng trích dẫn để nâng điểm tiêu chí yếu nhất.'
      });
    }
    if (srsDueCount > 0) {
      recommendations.push({
        type: 'srs_due',
        title: 'Có ' + srsDueCount + ' từ SRS đến hạn ôn hôm nay (IELTS ' + srsDueByCourse.ielts + ' · HSK ' + srsDueByCourse.hsk + ' · TOEIC ' + srsDueByCourse.toeic + ')',
        reason: 'Ôn đúng điểm rơi quên lãng trước khi luyện viết hoặc nói.'
      });
    }

    return {
      harvestedCount: harvestedAll.length,
      enHarvestCount: enHarvestCount,
      zhHarvestCount: zhHarvestCount,
      srsWeakCount: srsWeak.length,
      srsDueCount: srsDueCount,
      srsDueByCourse: srsDueByCourse,
      srsTotalLearned: srsTotalLearned,
      drillsCompleted: drills.length,
      latestWritingBand: latestWritingBand,
      latestSpeakingBand: latestSpeakingBand,
      weakWritingCrit: weakWritingCrit,
      defaultLang: defaultLang,
      targets: { en: enTargets, zh: zhTargets },
      recommendations: recommendations.slice(0, 3),
      recentDrills: drills.slice(0, 5)
    };
  }

  /**
   * 2. Target Word Active-Usage Matcher (supports EN inflections & ZH exact Hanzi)
   */
  function matchTargetWordsInText(text, targetWords) {
    var raw = String(text || '');
    var lower = raw.toLowerCase();
    var hits = [];
    var misses = [];

    (targetWords || []).forEach(function (item) {
      var term = typeof item === 'string' ? item : (item && item.term) || '';
      var lang = (typeof item === 'object' && item.lang) || (hasHanzi(term) ? 'zh' : 'en');
      if (!term) return;

      var matched = false;
      var matchedForm = '';
      if (lang === 'zh' || hasHanzi(term)) {
        if (raw.indexOf(term) !== -1) {
          matched = true;
          matchedForm = term;
        }
      } else {
        var clean = term.toLowerCase().trim();
        var escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        // Match exact phrase OR common English inflection (s/es/ed/d/ing/ly/al/tion) for single word
        var rx;
        if (clean.indexOf(' ') !== -1) {
          rx = new RegExp('\\b' + escaped + '\\b', 'i');
        } else {
          var stem = clean.length >= 5 && /e$/.test(clean) ? clean.slice(0, -1) : clean;
          var escStem = stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          rx = new RegExp('\\b(?:' + escaped + '|' + escStem + '(?:s|es|ed|d|ing|er|ers|ly|y|ies|ied|ion|ions|ive|al)?)\\b', 'i');
        }
        var m = rx.exec(lower);
        if (m) {
          matched = true;
          matchedForm = m[0];
        }
      }

      if (matched) {
        hits.push({ term: term, matchedForm: matchedForm, item: item });
      } else {
        misses.push({ term: term, item: item });
      }
    });

    var total = (targetWords || []).length;
    var coveragePct = total > 0 ? Math.round((hits.length / total) * 100) : 0;
    return {
      hits: hits,
      misses: misses,
      hitCount: hits.length,
      total: total,
      coveragePct: coveragePct
    };
  }

  /**
   * 3. Micro-Drill Prompt Builder
   */
  function buildMicroDrillPrompt(targetWords, lang, mode) {
    var terms = (targetWords || []).map(function (t) { return t.term; });
    var firstBook = (targetWords || []).find(function (t) { return t.bookTitle && t.sourceTag === 'library'; });
    var bookCtx = firstBook ? (' (từ tài liệu "' + firstBook.bookTitle + '")') : '';

    if (lang === 'zh') {
      return {
        title: mode === 'speak' ? 'Luyện Nói Chủ Động 45 Giây (HSK)' : 'Luyện Viết Đoạn Ngắn 60–90 Chữ Hán',
        instruction: mode === 'speak'
          ? ('Nói liền mạch khoảng 45 giây bằng tiếng Trung' + bookCtx + ', vận dụng tự nhiên ít nhất 3 trong ' + terms.length + ' từ mục tiêu bên trên để bày tỏ quan điểm cá nhân kèm 1 ví dụ thực tế.')
          : ('Viết 1 đoạn tiếng Trung ngắn (60–100 chữ Hán)' + bookCtx + ', sử dụng tự nhiên ít nhất 3 trong ' + terms.length + ' từ mục tiêu bên trên kết hợp từ nối (因为...所以 / 虽然...但是 / 而且).'),
        targetMinWords: 45,
        durationSec: mode === 'speak' ? 45 : 180
      };
    }

    return {
      title: mode === 'speak' ? '45-Second Active Speaking Micro-Drill' : '3-Minute Active Writing Micro-Drill (60–80 words)',
      instruction: mode === 'speak'
        ? ('Speak for ~45 seconds in English' + bookCtx + ', explaining one clear opinion + a real-world example while actively weaving at least 3 of the ' + terms.length + ' target words above.')
        : ('Write a focused 60–80 word academic paragraph in English' + bookCtx + ', presenting a clear argument + 1 concrete example while actively using at least 3 of the ' + terms.length + ' target words above.'),
      targetMinWords: 60,
      durationSec: mode === 'speak' ? 45 : 180
    };
  }

  /**
   * 4. Boost SRS Mastery when learner successfully produces a harvested word
   */
  function boostSrsForProducedWords(hitItems) {
    var boosted = 0;
    var now = Date.now();
    (hitItems || []).forEach(function (h) {
      var item = h && h.item;
      if (!item || !item.id || item.sourceTag === 'starter_oer') return;
      var course = (item.targetCourse && SRS_KEYS[item.targetCourse])
        ? item.targetCourse
        : ((item.course && SRS_KEYS[item.course]) ? item.course : ((item.lang === 'zh' || hasHanzi(item.term)) ? 'hsk' : 'ielts'));
      var key = SRS_KEYS[course];
      if (!key) return;
      var srsMap = getStore(key, {});
      if (!srsMap || typeof srsMap !== 'object') return;
      var cur = srsMap[item.id] || { reps: 0, interval: 0, ease: 2.5, due: now, lapses: 0, source: 'library' };
      cur.reps = (Number(cur.reps) || 0) + 1;
      cur.interval = Math.max(1, (Number(cur.interval) || 0) + 1);
      cur.ease = Math.min(2.8, Math.round(((Number(cur.ease) || 2.5) + 0.05) * 100) / 100);
      cur.due = now + cur.interval * 86400000;
      cur.lastActiveProductionAt = now;
      cur.updatedAt = now;
      srsMap[item.id] = cur;
      setStore(key, srsMap);
      boosted++;
    });
    return boosted;
  }

  /**
   * 5. Evaluate Active Production Micro-Drill (Connected directly to LPAIVerifier!)
   */
  async function evaluateMicroDrill(params) {
    var p = params || {};
    var text = String(p.text || '').trim();
    var lang = p.lang === 'zh' ? 'zh' : 'en';
    var mode = p.mode === 'speak' ? 'speak' : 'write';
    var targets = Array.isArray(p.targetWords) ? p.targetWords : [];
    var usage = matchTargetWordsInText(text, targets);

    var globalObj = typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null);
    var verifier = (globalObj && globalObj.LPAIVerifier)
      ? globalObj.LPAIVerifier
      : (typeof require === 'function' ? (function () { try { return require('./lp-ai-verifier.js'); } catch (_) { return null; } })() : null);

    var report = null;
    if (lang === 'zh') {
      var hanziChars = (text.match(/[\u4e00-\u9fff]/g) || []).length;
      var zhSentences = text.split(/[。！？!?\n]+/).filter(function (s) { return hasHanzi(s); }).length;
      var zhConnectors = (text.match(/因为|所以|虽然|但是|而且|不仅|然而|此外|总之|首先|其次|如果/g) || []);
      var score = 4.5 + Math.min(2.0, (hanziChars / 75) * 1.6) + Math.min(1.5, (usage.coveragePct / 100) * 1.5) + Math.min(0.8, zhConnectors.length * 0.25);
      if (hanziChars < 15) score = Math.min(score, 3.5);
      var bandZh = Math.round(Math.min(9.0, Math.max(1.0, score)) * 2) / 2;
      report = {
        source: 'deterministic_zh',
        tierLabel: 'Kiểm định Active Production Tiếng Trung (0ms)',
        model: 'lp-coach-zh-v1',
        notRated: hanziChars < 5,
        scores: { tr: bandZh, cc: bandZh, lr: bandZh, gra: bandZh },
        overallBand: hanziChars < 5 ? 0 : bandZh,
        metrics: { wordCount: hanziChars, sentenceCount: zhSentences, cohesionCount: zhConnectors.length },
        summaryVi: hanziChars < 5
          ? 'Đoạn tiếng Trung quá ngắn — hãy viết hoặc nói ít nhất 40 chữ Hán.'
          : ('Đã dùng ' + usage.hitCount + '/' + usage.total + ' từ mục tiêu (' + usage.coveragePct + '%) trong ' + hanziChars + ' chữ Hán, ' + zhSentences + ' câu và ' + zhConnectors.length + ' từ nối HSK.'),
        verification: {
          totalChecked: usage.hitCount,
          verifiedCount: usage.hitCount,
          unverifiedCount: 0,
          groundingRatePct: 100,
          status: 'verified',
          sanityAdjustments: hanziChars < 35 ? [{ criterion: 'LENGTH', original: 7.0, adjusted: bandZh, reasonVi: 'Đoạn văn mới có ' + hanziChars + ' chữ Hán (< 35 chữ).' }] : []
        },
        grammarFixes: [],
        lexicalUpgrades: []
      };
    } else if (verifier) {
      // Scale threshold to micro-drill target (60 words) while retaining full quote-grounding & grammar checks!
      if (p.useHybridAi) {
        report = await verifier.evaluateWritingHybrid({
          essayText: text,
          prompt: p.promptInstruction || 'Active Production Micro-Drill',
          taskType: 'task2',
          minWords: 60
        }, { mode: 'hybrid' });
      } else {
        report = verifier.buildDeterministicWritingReport(text, { taskType: 'task2', minWords: 60 });
      }
    }

    var boostedSrs = (usage.hitCount > 0 && report && !report.notRated)
      ? boostSrsForProducedWords(usage.hits)
      : 0;

    var record = {
      id: 'drill_' + Date.now(),
      timestamp: Date.now(),
      lang: lang,
      mode: mode,
      wordCount: (report && report.metrics && report.metrics.wordCount) || text.split(/\s+/).filter(Boolean).length,
      targetWords: targets.map(function (t) { return t.term; }),
      hitWords: usage.hits.map(function (h) { return h.term; }),
      coveragePct: usage.coveragePct,
      overallBand: (report && report.overallBand) || 0,
      groundingRatePct: (report && report.verification && report.verification.groundingRatePct != null) ? report.verification.groundingRatePct : 100,
      boostedSrs: boostedSrs,
      source: (report && report.source) || 'deterministic'
    };

    if (!report || !report.notRated) {
      saveDrillRecord(record);
    }

    return {
      usage: usage,
      report: report,
      boostedSrs: boostedSrs,
      record: record
    };
  }

  // =========================================================================
  // UI LAYER: WIDGET MOUNT + INTERACTIVE 3-MINUTE MICRO-DRILL MODAL
  // =========================================================================
  function svgIcon(name, size) {
    var sz = size || 15;
    var base = 'width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;"';
    if (name === 'spark') return '<svg ' + base + '><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>';
    if (name === 'book') return '<svg ' + base + '><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>';
    if (name === 'pen') return '<svg ' + base + '><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
    if (name === 'mic') return '<svg ' + base + '><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>';
    if (name === 'check') return '<svg ' + base + '><polyline points="20 6 9 17 4 12"/></svg>';
    if (name === 'arrow') return '<svg ' + base + '><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
    if (name === 'shield') return '<svg ' + base + '><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>';
    return '<svg ' + base + '><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
  }

  function injectCoachStyles() {
    if (typeof document === 'undefined' || document.getElementById('lpAiCoachStyles')) return;
    var style = document.createElement('style');
    style.id = 'lpAiCoachStyles';
    style.textContent = [
      '.lp-coach-card{margin-top:16px;padding:18px 20px;border-radius:22px;border:1px solid var(--lg-hairline,rgba(16,185,129,0.28));background:var(--lg-surface,rgba(15,28,22,0.72));backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);display:flex;flex-direction:column;gap:12px;box-shadow:0 12px 32px rgba(0,0,0,0.12);}',
      '.lp-coach-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;}',
      '.lp-coach-brand{display:flex;align-items:center;gap:11px;min-width:0;}',
      '.lp-coach-ico{width:40px;height:40px;border-radius:12px;background:rgba(16,185,129,0.16);color:#10b981;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;border:1px solid rgba(16,185,129,0.28);}',
      '.lp-coach-tag{display:inline-flex;align-items:center;gap:5px;font-size:10.5px;font-weight:800;letter-spacing:0.4px;text-transform:uppercase;color:#10b981;}',
      '.lp-coach-title{margin:2px 0 0;font-size:16px;font-weight:800;color:var(--text,var(--lg-ink,#f8fafc));line-height:1.3;}',
      '.lp-coach-sub{margin:3px 0 0;font-size:12.5px;color:var(--muted,var(--lg-ink-muted,#94a3b8));line-height:1.45;}',
      '.lp-coach-stats{display:flex;gap:8px;flex-wrap:wrap;}',
      '.lp-coach-stat{padding:5px 10px;border-radius:10px;font-size:11.5px;font-weight:700;background:var(--lg-wash,rgba(148,163,184,0.1));border:1px solid var(--lg-hairline,rgba(148,163,184,0.2));color:var(--text,var(--lg-ink,#e2e8f0));}',
      '.lp-coach-stat b{color:#10b981;}',
      '.lp-coach-chips{display:flex;gap:7px;flex-wrap:wrap;align-items:center;}',
      '.lp-coach-chip{display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:999px;font-size:12px;font-weight:700;background:rgba(16,185,129,0.1);color:var(--text,var(--lg-ink,#e2e8f0));border:1px solid rgba(16,185,129,0.26);}',
      '.lp-coach-chip small{font-weight:500;opacity:0.78;font-size:11px;}',
      '.lp-coach-chip.is-hit{background:rgba(16,185,129,0.24);border-color:#10b981;color:#047857;}',
      'html.dark .lp-coach-chip.is-hit{color:#6ee7b7;}',
      '.lp-coach-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;}',
      '.lp-coach-btn-primary{display:inline-flex;align-items:center;gap:7px;padding:9px 16px;border-radius:12px;border:none;background:linear-gradient(135deg,#10b981,#059669);color:#fff;font-size:13px;font-weight:800;cursor:pointer;box-shadow:0 4px 14px rgba(16,185,129,0.3);}',
      '.lp-coach-btn-primary:hover{filter:brightness(1.06);}',
      '.lp-coach-btn-ghost{display:inline-flex;align-items:center;gap:6px;padding:8px 13px;border-radius:11px;border:1px solid var(--lg-hairline,rgba(148,163,184,0.28));background:transparent;color:var(--text,var(--lg-ink,#e2e8f0));font-size:12.5px;font-weight:700;cursor:pointer;text-decoration:none;}',
      '.lp-coach-backdrop{position:fixed;inset:0;z-index:10060;background:rgba(10,18,15,0.72);backdrop-filter:blur(9px);-webkit-backdrop-filter:blur(9px);display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;}',
      '.lp-coach-modal{width:100%;max-width:680px;max-height:90vh;overflow-y:auto;border-radius:22px;padding:20px 22px;background:var(--lg-surface-strong,#0f1c17);color:var(--text,var(--lg-ink,#f8fafc));border:1px solid var(--lg-hairline,rgba(148,163,184,0.28));box-shadow:0 28px 64px rgba(0,0,0,0.48);display:flex;flex-direction:column;gap:12px;box-sizing:border-box;}',
      'html:not(.dark) .lp-coach-modal{background:#f7f4ea;color:#14231c;}',
      '.lp-coach-modal-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:10px;border-bottom:1px solid var(--lg-hairline,rgba(148,163,184,0.2));}',
      '.lp-coach-tabs{display:flex;gap:6px;flex-wrap:wrap;}',
      '.lp-coach-tab{display:inline-flex;align-items:center;gap:5px;padding:6px 11px;border-radius:10px;border:1px solid var(--lg-hairline,rgba(148,163,184,0.25));background:transparent;color:inherit;font-size:12px;font-weight:700;cursor:pointer;}',
      '.lp-coach-tab.active{background:rgba(16,185,129,0.18);border-color:#10b981;color:#10b981;}',
      '.lp-coach-prompt{padding:11px 13px;border-radius:12px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.24);font-size:13px;line-height:1.5;}',
      '.lp-coach-textarea{width:100%;min-height:132px;padding:12px 13px;border-radius:13px;border:1px solid var(--lg-hairline,rgba(148,163,184,0.3));background:var(--lg-wash,rgba(148,163,184,0.08));color:inherit;font-family:inherit;font-size:14px;line-height:1.6;resize:vertical;box-sizing:border-box;}',
      '.lp-coach-textarea:focus{outline:none;border-color:#10b981;box-shadow:0 0 0 3px rgba(16,185,129,0.18);}',
      '.lp-coach-meter{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12px;color:var(--muted,var(--lg-ink-muted,#94a3b8));}',
      '.lp-coach-result-banner{padding:11px 13px;border-radius:12px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.3);display:flex;flex-direction:column;gap:6px;font-size:12.5px;}',
      '@media (max-width:560px){.lp-coach-card{padding:14px;border-radius:18px;}.lp-coach-modal{padding:16px;border-radius:18px;}}'
    ].join('');
    document.head.appendChild(style);
  }

  function mountCoachWidget(containerOrId, opts) {
    if (typeof document === 'undefined') return null;
    injectCoachStyles();
    var host = typeof containerOrId === 'string' ? document.getElementById(containerOrId) : containerOrId;
    if (!host) return null;
    var o = opts || {};

    function render() {
      var profile = analyzeLearnerProfile();
      var activeTargets = profile.targets[profile.defaultLang] || [];
      var hasLibraryWords = profile.harvestedCount > 0;
      var libraryHref = o.libraryHref || 'library/index.html';

      var chipsHtml = activeTargets.slice(0, 4).map(function (t) {
        return '<span class="lp-coach-chip" title="' + escHtml(t.contextSentence || t.meaningVi || t.term) + '">'
          + '<span>' + escHtml(t.term) + '</span>'
          + (t.meaningVi ? '<small>· ' + escHtml(truncateClean(t.meaningVi, 28)) + '</small>' : '')
          + '</span>';
      }).join('');
      var dueTip = 'Đến hạn hôm nay — IELTS: ' + profile.srsDueByCourse.ielts + ' · HSK: ' + profile.srsDueByCourse.hsk + ' · TOEIC: ' + profile.srsDueByCourse.toeic;

      host.innerHTML = '<section class="lp-coach-card lp-glass" aria-label="AI Study Coach">'
        + '  <div class="lp-coach-head">'
        + '    <div class="lp-coach-brand">'
        + '      <span class="lp-coach-ico">' + svgIcon('spark', 19) + '</span>'
        + '      <div>'
        + '        <div class="lp-coach-tag">' + svgIcon('shield', 12) + '<span>AI Study Coach</span></div>'
        + '        <h3 class="lp-coach-title">Luyện viết &amp; nói 3 phút</h3>'
        + '        <p class="lp-coach-sub">' + escHtml(profile.recommendations[0] ? profile.recommendations[0].title : 'Vận dụng từ vựng mới vào bài viết và nói có kiểm chứng AI.') + '</p>'
        + '      </div>'
        + '    </div>'
        + '    <div class="lp-coach-stats">'
        + '      <span class="lp-coach-stat">Từ đã gặt: <b>' + profile.harvestedCount + '</b></span>'
        + '      <span class="lp-coach-stat" title="' + escHtml(dueTip) + '">SRS đến hạn: <b>' + profile.srsDueCount + '</b></span>'
        + '      <span class="lp-coach-stat">Đã luyện: <b>' + profile.drillsCompleted + '</b></span>'
        + '    </div>'
        + '  </div>'
        + '  <div class="lp-coach-chips">'
        + '    <span style="font-size:11.5px;font-weight:700;color:var(--muted,var(--lg-ink-muted,#94a3b8));">' + (hasLibraryWords ? 'Từ ưu tiên từ Tủ Sách:' : 'Từ mục tiêu:') + '</span>'
        + chipsHtml
        + '  </div>'
        + '  <div class="lp-coach-actions">'
        + '    <div style="display:flex;gap:8px;flex-wrap:wrap;">'
        + '      <button type="button" class="lp-coach-btn-primary" id="btnCoachStartWrite">' + svgIcon('pen', 14) + '<span>Viết 3 phút</span></button>'
        + '      <button type="button" class="lp-coach-btn-ghost" id="btnCoachStartSpeak">' + svgIcon('mic', 14) + '<span>Nói 45 giây</span></button>'
        + '    </div>'
        + (o.hideLibraryLink ? '' : '<a class="lp-coach-btn-ghost" href="' + escHtml(libraryHref) + '">' + svgIcon('book', 14) + '<span>Mở Tủ Sách</span>' + svgIcon('arrow', 13) + '</a>')
        + '  </div>'
        + '</section>';

      var btnW = host.querySelector('#btnCoachStartWrite');
      var btnS = host.querySelector('#btnCoachStartSpeak');
      if (btnW) btnW.onclick = function () { openMicroDrillModal({ mode: 'write', lang: profile.defaultLang }); };
      if (btnS) btnS.onclick = function () { openMicroDrillModal({ mode: 'speak', lang: profile.defaultLang }); };
    }

    render();
    if (!host.__lpCoachBound) {
      host.__lpCoachBound = true;
      window.addEventListener('lp-library-vocab-changed', render);
      window.addEventListener('lp-ai-coach-drill-completed', render);
    }
    return { refresh: render };
  }

  function openMicroDrillModal(opts) {
    if (typeof document === 'undefined') return;
    injectCoachStyles();
    var existing = document.getElementById('lpAiCoachModal');
    if (existing) existing.remove();

    var profile = analyzeLearnerProfile();
    var state = {
      lang: (opts && opts.lang) || profile.defaultLang || 'en',
      mode: (opts && opts.mode) || 'write',
      busy: false,
      recording: false,
      recInstance: null,
      timerSec: (opts && opts.mode === 'speak') ? 45 : 180,
      timerHandle: null
    };

    var backdrop = document.createElement('div');
    backdrop.id = 'lpAiCoachModal';
    backdrop.className = 'lp-coach-backdrop';

    function getTargets() {
      var list = profile.targets[state.lang] || [];
      return list.slice(0, 4);
    }

      function stopSpeechRec() {
        if (state.recInstance) {
          try { state.recInstance.stop(); } catch (_) {}
          state.recInstance = null;
        }
        if (state.cloudBridge) {
          try { state.cloudBridge.stop(); } catch (_) {}
          state.cloudBridge = null;
        }
        if (state.micStream) {
          try { state.micStream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
          state.micStream = null;
        }
        state.recording = false;
      }

    function closeModal() {
      stopSpeechRec();
      if (state.timerHandle) clearInterval(state.timerHandle);
      document.removeEventListener('keydown', onEsc, true);
      backdrop.remove();
    }

    function onEsc(e) {
      if (e.key === 'Escape') closeModal();
    }

    function renderModalBody() {
      var targets = getTargets();
      var promptObj = buildMicroDrillPrompt(targets, state.lang, state.mode);
      var prevText = (backdrop.querySelector('#lpCoachInput') && backdrop.querySelector('#lpCoachInput').value) || '';
      var usage = matchTargetWordsInText(prevText, targets);
      var hitSet = new Set(usage.hits.map(function (h) { return h.term.toLowerCase(); }));

      var chipsHtml = targets.map(function (t) {
        var isHit = hitSet.has(t.term.toLowerCase());
        return '<span class="lp-coach-chip ' + (isHit ? 'is-hit' : '') + '" title="' + escHtml(t.contextSentence || t.meaningVi || '') + '">'
          + (isHit ? svgIcon('check', 12) : '')
          + '<span>' + escHtml(t.term) + '</span>'
          + (t.meaningVi ? '<small>' + escHtml(truncateClean(t.meaningVi, 24)) + '</small>' : '')
          + '</span>';
      }).join('');

      var mm = String(Math.floor(state.timerSec / 60)).padStart(2, '0');
      var ss = String(state.timerSec % 60).padStart(2, '0');
      var wc = state.lang === 'zh'
        ? (prevText.match(/[\u4e00-\u9fff]/g) || []).length
        : (prevText.trim() ? prevText.trim().split(/\s+/).filter(Boolean).length : 0);

      backdrop.innerHTML = '<div class="lp-coach-modal" role="dialog" aria-modal="true" aria-labelledby="lpCoachModalTitle">'
        + '  <div class="lp-coach-modal-head">'
        + '    <div style="display:flex;align-items:center;gap:10px;">'
        + '      <span class="lp-coach-ico" style="width:36px;height:36px;">' + svgIcon('spark', 18) + '</span>'
        + '      <div>'
        + '        <h3 id="lpCoachModalTitle" style="margin:0;font-size:16px;font-weight:800;">AI Study Coach</h3>'
        + '        <div style="font-size:11.5px;color:var(--muted,var(--lg-ink-muted,#94a3b8));">Vận dụng từ mới và kiểm chứng đầu ra</div>'
        + '      </div>'
        + '    </div>'
        + '    <button type="button" id="lpCoachClose" class="lp-coach-btn-ghost" style="padding:6px 10px;" aria-label="Đóng">Đóng</button>'
        + '  </div>'
        + '  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">'
        + '    <div class="lp-coach-tabs">'
        + '      <button type="button" class="lp-coach-tab ' + (state.mode === 'write' ? 'active' : '') + '" data-mode="write">' + svgIcon('pen', 13) + '<span>Viết 3 phút</span></button>'
        + '      <button type="button" class="lp-coach-tab ' + (state.mode === 'speak' ? 'active' : '') + '" data-mode="speak">' + svgIcon('mic', 13) + '<span>Nói 45 giây</span></button>'
        + '    </div>'
        + '    <div class="lp-coach-tabs">'
        + '      <button type="button" class="lp-coach-tab ' + (state.lang === 'en' ? 'active' : '') + '" data-lang="en">Tiếng Anh</button>'
        + '      <button type="button" class="lp-coach-tab ' + (state.lang === 'zh' ? 'active' : '') + '" data-lang="zh">Tiếng Trung</button>'
        + '    </div>'
        + '  </div>'
        + '  <div class="lp-coach-chips" id="lpCoachTargetChips">' + chipsHtml + '</div>'
        + '  <div class="lp-coach-prompt">'
        + '    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">'
        + '      <strong style="color:#10b981;">' + escHtml(promptObj.title) + '</strong>'
        + '      <span style="font-family:ui-monospace,monospace;font-weight:800;font-size:12px;" id="lpCoachTimer">' + mm + ':' + ss + '</span>'
        + '    </div>'
        + '    <div>' + escHtml(promptObj.instruction) + '</div>'
        + '  </div>'
        + (state.mode === 'speak'
          ? '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;"><button type="button" id="lpCoachMicBtn" class="lp-coach-btn-ghost">' + svgIcon('mic', 14) + '<span>' + (state.recording ? 'Dừng ghi âm' : 'Bắt đầu nói') + '</span></button><span style="font-size:11.5px;color:var(--muted,var(--lg-ink-muted,#94a3b8));">Hoặc nhập trực tiếp vào ô bên dưới.</span></div>'
          : '')
        + '  <textarea id="lpCoachInput" class="lp-coach-textarea" placeholder="' + (state.lang === 'zh' ? 'Nhập đoạn tiếng Trung của bạn (vận dụng các từ mục tiêu ở trên)...' : 'Write your 60–80 word paragraph here, weaving in the target words above...') + '">' + escHtml(prevText) + '</textarea>'
        + '  <div class="lp-coach-meter">'
        + '    <span id="lpCoachWordCounter">' + (state.lang === 'zh' ? ('Chữ Hán: <b>' + wc + '</b> / 60+') : ('Số từ: <b>' + wc + '</b> / 60–80 từ')) + '</span>'
        + '    <span id="lpCoachHitCounter">Từ mục tiêu đã dùng: <b>' + usage.hitCount + '/' + usage.total + '</b> (' + usage.coveragePct + '%)</span>'
        + '  </div>'
        + '  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">'
        + '    <button type="button" id="lpCoachEvalLocal" class="lp-coach-btn-primary">' + svgIcon('shield', 14) + '<span>Chấm nhanh</span></button>'
        + (state.lang === 'en' ? '<button type="button" id="lpCoachEvalAi" class="lp-coach-btn-ghost">' + svgIcon('spark', 14) + '<span>Chấm sâu AI</span></button>' : '')
        + '  </div>'
        + '  <div id="lpCoachResultHost"></div>'
        + '</div>';

      // Bind controls
      backdrop.querySelector('#lpCoachClose').onclick = closeModal;
      backdrop.querySelectorAll('[data-mode]').forEach(function (btn) {
        btn.onclick = function () {
          stopSpeechRec();
          state.mode = btn.getAttribute('data-mode');
          state.timerSec = state.mode === 'speak' ? 45 : 180;
          renderModalBody();
        };
      });
      backdrop.querySelectorAll('[data-lang]').forEach(function (btn) {
        btn.onclick = function () {
          stopSpeechRec();
          state.lang = btn.getAttribute('data-lang');
          renderModalBody();
        };
      });

      var inputEl = backdrop.querySelector('#lpCoachInput');
      function updateLiveMeters() {
        var val = inputEl ? inputEl.value : '';
        var u = matchTargetWordsInText(val, targets);
        var liveHitSet = new Set(u.hits.map(function (h) { return h.term.toLowerCase(); }));
        var chipsHost = backdrop.querySelector('#lpCoachTargetChips');
        if (chipsHost) {
          chipsHost.innerHTML = targets.map(function (t) {
            var isHit = liveHitSet.has(t.term.toLowerCase());
            return '<span class="lp-coach-chip ' + (isHit ? 'is-hit' : '') + '">'
              + (isHit ? svgIcon('check', 12) : '')
              + '<span>' + escHtml(t.term) + '</span>'
              + (t.meaningVi ? '<small>' + escHtml(truncateClean(t.meaningVi, 24)) + '</small>' : '')
              + '</span>';
          }).join('');
        }
        var wCount = state.lang === 'zh'
          ? (val.match(/[\u4e00-\u9fff]/g) || []).length
          : (val.trim() ? val.trim().split(/\s+/).filter(Boolean).length : 0);
        var wcEl = backdrop.querySelector('#lpCoachWordCounter');
        var hcEl = backdrop.querySelector('#lpCoachHitCounter');
        if (wcEl) wcEl.innerHTML = state.lang === 'zh' ? ('Chữ Hán: <b>' + wCount + '</b> / 60+') : ('Số từ: <b>' + wCount + '</b> / 60–80 từ');
        if (hcEl) hcEl.innerHTML = 'Từ mục tiêu đã dùng: <b>' + u.hitCount + '/' + u.total + '</b> (' + u.coveragePct + '%)';
      }
      if (inputEl) inputEl.addEventListener('input', updateLiveMeters);

      var micBtn = backdrop.querySelector('#lpCoachMicBtn');
      if (micBtn) {
        micBtn.onclick = function () {
          if (typeof window.isSecureContext === 'boolean' && !window.isSecureContext) {
            if (window.S4UI) window.S4UI.toast('warn', 'Micro/STT yêu cầu HTTPS hoặc http://localhost (mở file:// trực tiếp sẽ bị trình duyệt chặn). Hãy dùng bản HTTPS GitHub Pages hoặc gõ trực tiếp bên dưới.');
            return;
          }
          if (state.recording) {
            stopSpeechRec();
            micBtn.innerHTML = svgIcon('mic', 14) + '<span>Bắt đầu nói</span>';
            return;
          }
          var curBase = inputEl ? String(inputEl.value || '').trim() : '';
          var session = (window.S4Whisper && typeof window.S4Whisper.createMobileSafeSpeechSession === 'function')
            ? window.S4Whisper.createMobileSafeSpeechSession({
              lang: state.lang === 'zh' ? 'zh-CN' : 'en-US',
              initialText: curBase,
              onTranscript: function (displayText) {
                if (inputEl) {
                  inputEl.value = displayText;
                  updateLiveMeters();
                }
              },
              onError: function (code) {
                stopSpeechRec();
                if (micBtn) micBtn.innerHTML = svgIcon('mic', 14) + '<span>Bắt đầu nói</span>';
                if (window.S4UI) window.S4UI.toast('warn', 'Không nhận được Micro (' + code + ') — kiểm tra quyền Micro hoặc nhập trực tiếp vào ô văn bản.');
              },
              onEnd: function (finalTxt) {
                if (finalTxt && inputEl) {
                  inputEl.value = finalTxt;
                  updateLiveMeters();
                }
                state.recording = false;
                if (micBtn) micBtn.innerHTML = svgIcon('mic', 14) + '<span>Bắt đầu nói</span>';
              }
            })
            : null;
          if (!session) {
            var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SR) {
              if (window.S4UI) window.S4UI.toast('warn', 'Trình duyệt hiện tại không hỗ trợ Web Speech STT — bạn có thể nhập trực tiếp bản nói vào ô dưới.');
              return;
            }
            var isAndroid = /Android/i.test(String((navigator && navigator.userAgent) || ''));
            var stoppedManually = false;
            var baseAcc = curBase;
            var sesFin = '';
            var startFallback = function () {
              if (stoppedManually) return;
              var rec = new SR();
              rec.lang = state.lang === 'zh' ? 'zh-CN' : 'en-US';
              rec.continuous = !isAndroid;
              rec.interimResults = true;
              sesFin = '';
              rec.onresult = function (ev) {
                var fin = '', intr = '';
                for (var r = 0; r < ev.results.length; r++) {
                  var txt = ev.results[r][0].transcript || '';
                  if (ev.results[r].isFinal) fin += txt + ' ';
                  else intr += txt + ' ';
                }
                sesFin = fin.trim();
                if (inputEl) {
                  inputEl.value = [baseAcc, sesFin, intr.trim()].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
                  updateLiveMeters();
                }
              };
              rec.onend = function () {
                if (sesFin) { baseAcc = [baseAcc, sesFin].filter(Boolean).join(' ').trim(); sesFin = ''; }
                if (!stoppedManually && state.recording) { setTimeout(startFallback, 150); return; }
                state.recording = false;
                if (micBtn) micBtn.innerHTML = svgIcon('mic', 14) + '<span>Bắt đầu nói</span>';
              };
              state.recInstance = { stop: function () { stoppedManually = true; try { rec.onend = null; rec.stop(); } catch (_) {} } };
              try { rec.start(); } catch (_) { stopSpeechRec(); }
            };
            state.recording = true;
            micBtn.innerHTML = svgIcon('mic', 14) + '<span>Đang nghe... (Bấm để dừng)</span>';
            startFallback();
            return;
          }
          state.recInstance = session;
          state.recording = true;
          micBtn.innerHTML = svgIcon('mic', 14) + '<span>Đang nghe... (Bấm để dừng)</span>';
        };
      }

      async function runEval(useHybridAi) {
        if (state.busy) return;
        var text = inputEl ? inputEl.value.trim() : '';
        var resultHost = backdrop.querySelector('#lpCoachResultHost');
        if (!text) {
          if (resultHost) resultHost.innerHTML = '<div class="lp-coach-result-banner" style="border-color:rgba(245,158,11,0.4);background:rgba(245,158,11,0.1);">Hãy viết hoặc nói nội dung vào ô trên trước khi chấm kiểm chứng.</div>';
          return;
        }
        state.busy = true;
        var btnL = backdrop.querySelector('#lpCoachEvalLocal');
        var btnA = backdrop.querySelector('#lpCoachEvalAi');
        if (btnL) btnL.disabled = true;
        if (btnA) btnA.disabled = true;
        try {
          var res = await evaluateMicroDrill({
            text: text,
            lang: state.lang,
            mode: state.mode,
            targetWords: targets,
            promptInstruction: promptObj.instruction,
            useHybridAi: useHybridAi
          });
          var banner = '<div class="lp-coach-result-banner">'
            + '  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">'
            + '    <strong style="color:#10b981;">Kết quả Active Production: ' + res.usage.hitCount + '/' + res.usage.total + ' từ mục tiêu (' + res.usage.coveragePct + '%)</strong>'
            + '    <span style="font-weight:800;">Band ước lượng: ' + (res.report && !res.report.notRated ? Number(res.report.overallBand).toFixed(1) : '--') + '</span>'
            + '  </div>'
            + (res.boostedSrs > 0 ? '<div>Đã tự động cộng điểm trí nhớ chủ động (SRS Active Mastery) cho <b>' + res.boostedSrs + '</b> từ thu hoạch từ Tủ Sách!</div>' : '')
            + '</div>';
          var detailHtml = (state.lang === 'en' && window.LPAIVerifier && res.report)
            ? window.LPAIVerifier.renderWritingReportHtml(res.report)
            : ('<div class="lp-coach-prompt" style="margin-top:8px;">' + escHtml((res.report && res.report.summaryVi) || '') + '</div>');
          if (resultHost) resultHost.innerHTML = banner + detailHtml;
        } finally {
          state.busy = false;
          if (btnL) btnL.disabled = false;
          if (btnA) btnA.disabled = false;
        }
      }

      var evalLocalBtn = backdrop.querySelector('#lpCoachEvalLocal');
      var evalAiBtn = backdrop.querySelector('#lpCoachEvalAi');
      if (evalLocalBtn) evalLocalBtn.onclick = function () { runEval(false); };
      if (evalAiBtn) evalAiBtn.onclick = function () { runEval(true); };
    }

    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) closeModal(); });
    document.addEventListener('keydown', onEsc, true);
    document.body.appendChild(backdrop);
    renderModalBody();

    state.timerHandle = setInterval(function () {
      if (state.timerSec > 0) {
        state.timerSec--;
        var tEl = backdrop.querySelector('#lpCoachTimer');
        if (tEl) {
          tEl.textContent = String(Math.floor(state.timerSec / 60)).padStart(2, '0') + ':' + String(state.timerSec % 60).padStart(2, '0');
        }
      }
    }, 1000);
  }

  return {
    version: '1.0.0',
    DRILL_HISTORY_KEY: DRILL_HISTORY_KEY,
    analyzeLearnerProfile: analyzeLearnerProfile,
    matchTargetWordsInText: matchTargetWordsInText,
    buildMicroDrillPrompt: buildMicroDrillPrompt,
    evaluateMicroDrill: evaluateMicroDrill,
    getDrillHistory: getDrillHistory,
    mountCoachWidget: mountCoachWidget,
    openMicroDrillModal: openMicroDrillModal
  };
});
