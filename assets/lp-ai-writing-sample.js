/**
 * LinguaPath AI Output Verification Layer — Writing Sample Generator Module
 * Simon Band 8.0-8.5 Writing Sample Generator, Task 1 conclusion guard, Task 2 auto-expand & LRU 30 cache.
 * Requires: assets/lp-ai-verifier.js (Core Facade)
 * Pure Vanilla JS, zero external dependencies, UMD-compatible (Browser + Node.js).
 */
(function (root, register) {
  if (typeof module === 'object' && module.exports) {
    module.exports = register;
  } else if (root && root.LPAIVerifier && typeof root.LPAIVerifier._registerModule === 'function') {
    register(root.LPAIVerifier);
  }
})(typeof self !== 'undefined' ? self : this, function (verifier) {
  'use strict';
  if (!verifier || typeof verifier._registerModule !== 'function') return verifier;
  return verifier._registerModule('writing-sample', function (deps) {
    var DEFAULT_GEMINI_MODEL = deps.DEFAULT_GEMINI_MODEL;
    var callLlmJson = deps.callLlmJson;
    var canUseProxy = deps.canUseProxy;
    var compressChartImageToBase64 = deps.compressChartImageToBase64;
    var formatFriendlyErrorVi = deps.formatFriendlyErrorVi;
    var getConfig = deps.getConfig;
    var getTokenBudgetSummary = deps.getTokenBudgetSummary;
    var parseJsonLenient = deps.parseJsonLenient;

  // =========================================================================
  // STANDALONE SIMON BAND 8.0-8.5 WRITING SAMPLE GENERATOR + LRU CACHE (30)
  // =========================================================================
  var WRITING_SAMPLE_CACHE_KEY = 'lp_writing_ai_samples_v1';
  var WRITING_SAMPLE_CACHE_MAX = 30;

  function hashFnv1aHex(input) {
    var s = String(input || '');
    var h1 = 0x811c9dc5;
    var h2 = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= (c + (i & 255));
      h2 = Math.imul(h2, 0x01000193);
    }
    return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
  }

  function resolveWritingSampleTaskType(payload) {
    var p = payload || {};
    var raw = String(p.taskType || '').trim().toLowerCase();
    if (raw === 'task1') return 'task1';
    if (raw === 'task2') return 'task2';
    return Number(p.minWords) === 150 ? 'task1' : 'task2';
  }

  function getWritingSampleMinWords(taskType, customMinWords) {
    var resolved = taskType === 'task1' ? 'task1' : 'task2';
    var floor = resolved === 'task1' ? 150 : 250;
    var num = Number(customMinWords);
    if (Number.isFinite(num) && num >= floor) {
      return Math.ceil(num);
    }
    return floor;
  }

  function getWritingSampleTargets(taskType, customMinWords) {
    var resolved = taskType === 'task1' ? 'task1' : 'task2';
    var isTask1 = resolved === 'task1';
    var minWords = getWritingSampleMinWords(resolved, customMinWords);
    var targetMin = Math.max(isTask1 ? 175 : 280, minWords + (isTask1 ? 20 : 30));
    var targetMax = Math.max(targetMin + 30, minWords + (isTask1 ? 50 : 65));
    var hardFloor = Math.max(minWords + 10, Math.min(targetMin - 15, minWords + (isTask1 ? 10 : 15)));
    return {
      minWords: minWords,
      hardFloor: hardFloor,
      targetMin: targetMin,
      targetMax: targetMax,
      targetRange: targetMin + '-' + targetMax
    };
  }

  function buildWritingSampleCacheKey(payload) {
    var p = payload || {};
    var taskType = resolveWritingSampleTaskType(p);
    var isTask1 = taskType === 'task1';
    var normPrompt = String(p.prompt || p.title || '').trim().toLowerCase().replace(/\s+/g, ' ');
    var imgSig = '';
    if (isTask1) {
      if (p.chartImageUrl) {
        imgSig = String(p.chartImageUrl).trim();
      } else if (p.chartImage && p.chartImage.base64) {
        var b64 = String(p.chartImage.base64);
        imgSig = 'b64:' + b64.length + ':' + hashFnv1aHex(b64);
      }
    }
    return 'ws_' + taskType + '_' + hashFnv1aHex(taskType + '|' + normPrompt + '|' + imgSig);
  }

  function readWritingSampleCacheStore() {
    try {
      if (typeof localStorage === 'undefined') return { version: 1, entries: {} };
      var raw = localStorage.getItem(WRITING_SAMPLE_CACHE_KEY);
      if (!raw) return { version: 1, entries: {} };
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.entries && typeof parsed.entries === 'object') {
        return { version: 1, entries: parsed.entries };
      }
    } catch (e) {}
    return { version: 1, entries: {} };
  }

  function pruneWritingSampleEntries(entries, maxCount) {
    var limit = Math.max(1, Number(maxCount) || WRITING_SAMPLE_CACHE_MAX);
    var keys = Object.keys(entries || {});
    if (keys.length <= limit) return entries;
    keys.sort(function (a, b) {
      var ta = Number((entries[a] && entries[a].lastAccessedAt) || (entries[a] && entries[a].updatedAt) || 0);
      var tb = Number((entries[b] && entries[b].lastAccessedAt) || (entries[b] && entries[b].updatedAt) || 0);
      return tb - ta;
    });
    var next = {};
    for (var i = 0; i < limit && i < keys.length; i++) {
      next[keys[i]] = entries[keys[i]];
    }
    return next;
  }

  function writeWritingSampleCacheStore(store) {
    try {
      if (typeof localStorage === 'undefined') return false;
      var safeEntries = pruneWritingSampleEntries((store && store.entries) || {}, WRITING_SAMPLE_CACHE_MAX);
      localStorage.setItem(WRITING_SAMPLE_CACHE_KEY, JSON.stringify({ version: 1, entries: safeEntries }));
      return true;
    } catch (e) {
      try {
        if (typeof localStorage === 'undefined') return false;
        var half = Math.max(1, Math.floor(WRITING_SAMPLE_CACHE_MAX / 2));
        var trimmed = pruneWritingSampleEntries((store && store.entries) || {}, half);
        localStorage.setItem(WRITING_SAMPLE_CACHE_KEY, JSON.stringify({ version: 1, entries: trimmed }));
        return true;
      } catch (e2) {
        return false;
      }
    }
  }

  function resolveSampleCacheKey(keyOrPayload) {
    if (typeof keyOrPayload === 'string') return keyOrPayload.trim();
    return buildWritingSampleCacheKey(keyOrPayload || {});
  }

  function getCachedWritingSample(keyOrPayload, opts) {
    var o = opts || {};
    var key = resolveSampleCacheKey(keyOrPayload);
    if (!key) return null;
    var store = readWritingSampleCacheStore();
    var entry = store.entries[key];
    if (!entry || !entry.data) return null;

    var inferredType = (keyOrPayload && typeof keyOrPayload === 'object')
      ? resolveWritingSampleTaskType(keyOrPayload)
      : ((/^ws_task1_/.test(key) || entry.data.taskType === 'task1') ? 'task1' : 'task2');
    var customMin = (keyOrPayload && typeof keyOrPayload === 'object') ? keyOrPayload.minWords : entry.data.minWords;
    var minWords = getWritingSampleMinWords(inferredType, customMin);
    var paras = Array.isArray(entry.data.paragraphs) ? entry.data.paragraphs : [];
    var renderedText = paras.length
      ? paras.map(function (para) { return String((para && (para.en || para.text || para.content)) || '').trim(); }).filter(Boolean).join('\n\n')
      : String(entry.data.fullText || '').trim();
    var actualWords = countSampleWords(renderedText);

    if (actualWords <= 0 || (o.allowUnderLength !== true && actualWords < minWords)) {
      delete store.entries[key];
      writeWritingSampleCacheStore(store);
      return null;
    }

    entry.lastAccessedAt = Date.now();
    store.entries[key] = entry;
    writeWritingSampleCacheStore(store);
    return Object.assign({}, entry.data, {
      cacheKey: key,
      fullText: renderedText,
      wordCount: actualWords,
      minWords: minWords,
      meetsMinWords: actualWords >= minWords,
      underLengthWarning: actualWords < minWords,
      shortfallWords: Math.max(0, minWords - actualWords),
      fromCache: true
    });
  }

  function removeCachedWritingSample(keyOrPayload) {
    var key = resolveSampleCacheKey(keyOrPayload);
    if (!key) return false;
    var store = readWritingSampleCacheStore();
    if (!store.entries || !store.entries[key]) return false;
    delete store.entries[key];
    return writeWritingSampleCacheStore(store);
  }

  function saveCachedWritingSample(keyOrPayload, sampleObj) {
    var key = resolveSampleCacheKey(keyOrPayload);
    if (!key || !sampleObj || typeof sampleObj !== 'object') return false;
    var store = readWritingSampleCacheStore();
    var now = Date.now();
    store.entries[key] = {
      key: key,
      updatedAt: now,
      lastAccessedAt: now,
      data: Object.assign({}, sampleObj, { cacheKey: key })
    };
    store.entries = pruneWritingSampleEntries(store.entries, WRITING_SAMPLE_CACHE_MAX);
    return writeWritingSampleCacheStore(store);
  }

  function buildWritingSampleSystemPrompt(taskType, opts) {
    var o = opts || {};
    var resolvedType = taskType === 'task1' ? 'task1' : 'task2';
    var isTask1 = resolvedType === 'task1';
    var hasChartImage = Boolean(o.hasChartImage);
    var tgt = getWritingSampleTargets(resolvedType, o.minWords);
    var t2BodyTarget = tgt.minWords > 250
      ? Math.round((tgt.targetMin - 85) / 2) + '-' + Math.round((tgt.targetMax - 90) / 2)
      : '95-115';
    var t1BodyTarget = tgt.minWords > 150
      ? Math.round((tgt.targetMin - 75) / 2) + '-' + Math.round((tgt.targetMax - 80) / 2)
      : '55-65';

    var taskRules = isTask1
      ? [
          'TASK: IELTS Academic Writing Task 1 (Simon IELTS Band 8.0-8.5 standard).',
          'TARGET LENGTH: ' + tgt.targetRange + ' English words total (MANDATORY HARD FLOOR: AT LEAST ' + tgt.hardFloor + ' English words — NEVER under ' + tgt.minWords + ' words).',
          'STYLE: Write in the authentic Simon IELTS style — crystal-clear, natural, concise, factual academic English without flowery/memorised filler.',
          'STRUCTURE & WORD BUDGET (EXACTLY 4 paragraphs):',
          '1. role="intro", labelVi="Mở bài (Paraphrase)" (25-35 words): 1-2 sentences paraphrasing what the chart/diagram/map shows (mentioning categories, units, timeframe).',
          '2. role="overview", labelVi="Tổng quan (Overview)" (40-50 words): 2 clear sentences starting with "Overall, ..." highlighting the 2-3 most prominent trends/differences/stages with NO detailed figures.',
          '3. role="body1", labelVi="Thân bài 1 (Chi tiết nhóm 1)" (' + t1BodyTarget + ' words): well-grouped factual comparisons/stages with accurate figures and dates.',
          '4. role="body2", labelVi="Thân bài 2 (Chi tiết nhóm 2)" (' + t1BodyTarget + ' words): remaining grouped comparisons/stages with accurate figures and dates.',
          'CRITICAL TASK 1 RULES: NEVER include a 5th conclusion paragraph, personal opinion, or emotional/speculative closing (e.g. "In conclusion...", "demonstrates the importance..."). End strictly after the final factual detail.',
          hasChartImage
            ? 'VISION RULE: Inspect the attached chart/diagram/map image directly. Use ONLY exact labels, units, stage counts, arrow directions, and values visible on the image; never invent numbers.'
            : 'DATA RULE: Rely strictly on the facts, timeframe, and categories provided in the prompt without inventing out-of-scope speculation.'
        ].join(' ')
      : [
          'TASK: IELTS Writing Task 2 (Simon IELTS Band 8.0-8.5 standard).',
          'TARGET LENGTH: ' + tgt.targetRange + ' English words total (MANDATORY HARD FLOOR: AT LEAST ' + tgt.hardFloor + ' English words — an IELTS Task 2 essay under ' + tgt.minWords + ' words FAILS Task Response penalty).',
          'STYLE: Write in the authentic Simon IELTS style — clear topic sentences, direct position, well-developed arguments with concrete examples, natural academic collocations, and zero robotic clichés.',
          'STRUCTURE & WORD BUDGET (EXACTLY 4 paragraphs — hit each paragraph target so total >= ' + tgt.targetMin + ' words):',
          '1. role="intro", labelVi="Mở bài (Introduction)" (40-50 words): 2 sentences (neutral topic context + clear thesis/direct answer to every part of the prompt).',
          '2. role="body1", labelVi="Thân bài 1 (Body 1)" (' + t2BodyTarget + ' words): 4-5 well-developed sentences — topic sentence, clear cause-effect explanation, one concrete specific example, and closing mini-result.',
          '3. role="body2", labelVi="Thân bài 2 (Body 2)" (' + t2BodyTarget + ' words): 4-5 well-developed sentences — second main argument/viewpoint with nuanced reasoning and a concrete real-world example.',
          '4. role="conclusion", labelVi="Kết bài (Conclusion)" (35-45 words): 2 sentences starting with "In conclusion, ..." summarising the main points and restating your position clearly without new ideas.'
        ].join(' ');

    var schema = '{"targetBand":"8.0–8.5","approachNoteVi":"1-2 concise Vietnamese sentences explaining why this 4-paragraph Simon structure scores Band 8.0+","paragraphs":[{"role":"' + (isTask1 ? 'intro|overview|body1|body2' : 'intro|body1|body2|conclusion') + '","labelVi":"Vietnamese role label","en":"English paragraph text","vi":"Natural accurate Vietnamese translation of this paragraph"}],"keyPhrases":[{"phrase":"exact academic collocation/phrase from the essay","pos":"(n/v/adj/phrase)","band":"8.0","meaningVi":"concise Vietnamese meaning","noteVi":"1 short usage/grammar note in Vietnamese","exampleEn":"concise natural example sentence <= 15 words"}]}';

    return [
      'You are Simon, a Senior Certified IELTS Examiner writing a clean Band 8.0-8.5 model essay.',
      taskRules,
      'Before returning JSON, verify that the sum of English words across the 4 "en" paragraphs hits the TARGET LENGTH.',
      'Include 5-6 genuinely useful high-value academic collocations/phrases actually used in your English paragraphs inside keyPhrases.',
      'Use single quotes (\'...\') inside Vietnamese strings instead of unescaped double quotes.',
      'Respond ONLY with valid JSON matching this exact schema:',
      schema
    ].join(' ');
  }

  function buildWritingSampleExpandSystemPrompt(taskType, minWords, currentWordCount, opts) {
    var o = opts || {};
    var resolvedType = taskType === 'task1' ? 'task1' : 'task2';
    var isTask1 = resolvedType === 'task1';
    var tgt = getWritingSampleTargets(resolvedType, minWords);
    var cur = Math.max(0, Number(currentWordCount) || 0);
    var hardTarget = 'AT LEAST ' + Math.max(tgt.minWords + (isTask1 ? 15 : 20), tgt.hardFloor);
    var bodyHint = isTask1
      ? 'Expand body1 and body2 with exact comparisons/groupings from the data. NEVER invent numbers and NEVER add a 5th conclusion paragraph.'
      : ('Deepen body1 (' + (tgt.minWords > 250 ? Math.round((tgt.targetMin - 85) / 2) + '-' + Math.round((tgt.targetMax - 90) / 2) : '95-115') + ' words) and body2 (' + (tgt.minWords > 250 ? Math.round((tgt.targetMin - 85) / 2) + '-' + Math.round((tgt.targetMax - 90) / 2) : '95-115') + ' words) with sharper cause-effect reasoning and concrete specific examples in clean Simon style (no fluff).');
    var hasChartImage = Boolean(o.hasChartImage);
    var schema = '{"targetBand":"8.0–8.5","approachNoteVi":"1-2 concise Vietnamese sentences","paragraphs":[{"role":"' + (isTask1 ? 'intro|overview|body1|body2' : 'intro|body1|body2|conclusion') + '","labelVi":"Vietnamese role label","en":"Expanded English paragraph text","vi":"Updated Vietnamese translation matching the expanded English paragraph"}],"keyPhrases":[{"phrase":"exact academic collocation/phrase from the essay","pos":"(n/v/adj/phrase)","band":"8.0","meaningVi":"concise Vietnamese meaning","noteVi":"1 short usage/grammar note in Vietnamese","exampleEn":"concise natural example sentence <= 15 words"}]}';

    return [
      'You are Simon, a Senior Certified IELTS Examiner revising a Band 8.0-8.5 ' + (isTask1 ? 'Task 1' : 'Task 2') + ' draft.',
      'CRITICAL LENGTH FIX: The previous draft only contained ' + cur + ' English words, which is BELOW the mandatory IELTS minimum of ' + tgt.minWords + ' words.',
      'Expand and deepen the essay so the English paragraphs reach ' + tgt.targetRange + ' words total (' + hardTarget + ' words — NEVER under ' + tgt.minWords + ' words).',
      isTask1
        ? ('KEEP STRICTLY 4 PARAGRAPHS (intro -> overview -> body1 -> body2). ' + bodyHint)
        : ('KEEP STRICTLY 4 PARAGRAPHS (intro -> body1 -> body2 -> conclusion). ' + bodyHint),
      hasChartImage ? 'Stay 100% faithful to the attached chart/diagram image.' : '',
      'Update each paragraph\'s "vi" translation accurately and keep 5-6 academic keyPhrases actually present in the expanded English essay.',
      'Use single quotes (\'...\') inside Vietnamese strings instead of unescaped double quotes.',
      'Respond ONLY with valid JSON matching this exact schema:',
      schema
    ].filter(Boolean).join(' ');
  }

  function buildWritingSampleCopyPrompt(payload) {
    var p = payload || {};
    var taskType = resolveWritingSampleTaskType(p);
    var isTask1 = taskType === 'task1';
    var tgt = getWritingSampleTargets(taskType, p.minWords);
    var promptText = String(p.prompt || p.title || '').trim();
    var hasChart = Boolean(isTask1 && (p.chartImageUrl || p.chartImage || (Array.isArray(p.images) && p.images.length)));

    var lines = [
      'Hãy đóng vai thầy Simon (cựu giám khảo IELTS), viết MỘT bài mẫu độc lập chuẩn Band 8.0–8.5 cho đề IELTS Academic ' + (isTask1 ? 'Writing Task 1' : 'Writing Task 2') + ' dưới đây.',
      'Phong cách yêu cầu: văn phong tự nhiên, súc tích, lập luận/gom số liệu rõ ràng, không dùng từ đao to búa lớn sáo rỗng.',
      '',
      '=== ĐỀ BÀI ===',
      promptText || '(Xem đề bài hoặc ảnh biểu đồ đính kèm)',
      '',
      '=== YÊU CẦU CẤU TRÚC & ĐẦU RA ===',
      isTask1
        ? (hasChart ? '0. (Nếu có hình biểu đồ đính kèm, hãy đọc kỹ trục, đơn vị, nhãn và số liệu thực tế trên hình trước khi viết.)' : '')
        : '',
      isTask1
        ? ('1. Độ dài tối thiểu ≥ ' + tgt.minWords + ' từ (mục tiêu ' + tgt.targetMin + '–' + tgt.targetMax + ' từ), chia đúng 4 đoạn có nhãn vai trò: Mở bài (Paraphrase) → Tổng quan (Overview bắt đầu bằng "Overall, ...") → Thân bài 1 → Thân bài 2. TUYỆT ĐỐI KHÔNG viết đoạn kết luận cảm tính hay suy đoán ngoài biểu đồ.')
        : ('1. Độ dài BẮT BUỘC tối thiểu ≥ ' + tgt.minWords + ' từ (mục tiêu ' + tgt.targetMin + '–' + tgt.targetMax + ' từ), chia đúng 4 đoạn có nhãn vai trò: Mở bài (Introduction) → Thân bài 1 (Body 1) → Thân bài 2 (Body 2) → Kết bài (Conclusion).'),
      '2. Kèm bản dịch tiếng Việt tự nhiên ngay dưới từng đoạn.',
      '3. Trích xuất 5–6 cụm từ/collocations học thuật đắt giá có trong bài mẫu (kèm từ loại, nghĩa tiếng Việt và lưu ý cách dùng ngắn).'
    ];
    return lines.filter(Boolean).join('\n');
  }

  function countSampleWords(text) {
    var tokens = String(text || '').trim().match(/[A-Za-z0-9]+(?:[',’.-][A-Za-z0-9]+)*/g);
    return tokens ? tokens.length : 0;
  }

  function getDefaultSampleRoleMeta(taskType, idx, total) {
    if (taskType === 'task1') {
      var t1 = [
        { role: 'intro', labelVi: 'Mở bài (Paraphrase)' },
        { role: 'overview', labelVi: 'Tổng quan (Overview)' },
        { role: 'body1', labelVi: 'Thân bài 1 (Chi tiết nhóm 1)' },
        { role: 'body2', labelVi: 'Thân bài 2 (Chi tiết nhóm 2)' }
      ];
      return t1[idx] || { role: 'body' + Math.max(1, idx - 1), labelVi: 'Thân bài ' + Math.max(1, idx - 1) };
    }
    if (idx === total - 1 && total >= 3) {
      return { role: 'conclusion', labelVi: 'Kết bài (Conclusion)' };
    }
    var t2 = [
      { role: 'intro', labelVi: 'Mở bài (Introduction)' },
      { role: 'body1', labelVi: 'Thân bài 1 (Body 1)' },
      { role: 'body2', labelVi: 'Thân bài 2 (Body 2)' },
      { role: 'conclusion', labelVi: 'Kết bài (Conclusion)' }
    ];
    return t2[idx] || { role: 'body' + idx, labelVi: 'Thân bài ' + idx };
  }

  function isTask1SpeculativeConclusionPara(para, index, totalCount) {
    if (!para || totalCount < 3) return false;
    var en = String(para.en || '').trim();
    var role = String(para.role || '').toLowerCase();
    var label = String(para.labelVi || '').toLowerCase();
    var looksLikeClosingOverview = /^overall,\s+(?:the|this\s+(?:diagram|chart|graph|process|cycle|table|map)|there\s+are|it\s+is\s+clear)/i.test(en);
    var hasSpeculativeEnding = /\b(in conclusion|to conclude|to sum up|in summary|all things considered|overall,?\s+this\s+highlights|demonstrates the importance|highlights the (?:complex|fascinating)|preserving the delicate balance|vital to protect|crucial for (?:our|its|human|future)|we must preserve)\b/i.test(en);
    var hasConcreteData = /\d+%|\b(?:19|20)\d{2}\b|\b\d+(?:\.\d+)?\b/.test(en);
    var explicitlyConclusion = role === 'conclusion' || /\b(?:kết bài|kết luận|conclusion)\b/.test(label);

    if (looksLikeClosingOverview && !explicitlyConclusion) return false;
    if (index >= 4 && (explicitlyConclusion || hasSpeculativeEnding || !hasConcreteData)) return true;
    if (explicitlyConclusion && (hasSpeculativeEnding || !hasConcreteData)) return true;
    if (hasSpeculativeEnding && !/\d+%|\b(?:19|20)\d{2}\b/.test(en)) return true;
    return false;
  }

  function parseWritingSampleResult(rawInput, opts) {
    var o = opts || {};
    var taskType = resolveWritingSampleTaskType(o);
    var isTask1 = taskType === 'task1';
    var minWords = getWritingSampleMinWords(taskType, o.minWords);
    var parsed = rawInput;
    if (typeof rawInput === 'string') {
      parsed = parseJsonLenient(rawInput);
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Dữ liệu bài mẫu AI không phải đối tượng JSON hợp lệ.');
    }

    var rawParas = Array.isArray(parsed.paragraphs) ? parsed.paragraphs : [];
    if (!rawParas.length) {
      var fallbackEssay = String(parsed.fullEssay || parsed.essay || parsed.sampleText || '').trim();
      if (fallbackEssay) {
        rawParas = fallbackEssay.split(/\r?\n\s*\r?\n+/).map(function (seg) {
          return { en: seg.trim(), vi: '' };
        }).filter(function (item) { return Boolean(item.en); });
      }
    }

    var paragraphs = [];
    for (var i = 0; i < rawParas.length; i++) {
      var item = rawParas[i];
      if (typeof item === 'string') {
        var strEn = item.trim();
        if (!strEn) continue;
        var defMeta = getDefaultSampleRoleMeta(taskType, paragraphs.length, rawParas.length);
        paragraphs.push({
          role: defMeta.role,
          labelVi: defMeta.labelVi,
          en: strEn,
          vi: ''
        });
        continue;
      }
      if (!item || typeof item !== 'object') continue;
      var enText = String(item.en || item.text || item.content || '').trim();
      if (!enText) continue;
      var meta = getDefaultSampleRoleMeta(taskType, paragraphs.length, rawParas.length);
      paragraphs.push({
        role: String(item.role || meta.role).trim().toLowerCase(),
        labelVi: String(item.labelVi || item.label || meta.labelVi).trim(),
        en: enText,
        vi: String(item.vi || item.translationVi || '').trim()
      });
    }

    var guardApplied = false;
    if (isTask1 && paragraphs.length >= 3) {
      while (paragraphs.length >= 3 && isTask1SpeculativeConclusionPara(paragraphs[paragraphs.length - 1], paragraphs.length - 1, paragraphs.length)) {
        paragraphs.pop();
        guardApplied = true;
      }
      for (var ti = 0; ti < paragraphs.length; ti++) {
        if (paragraphs[ti].role === 'conclusion') {
          var repairedMeta = getDefaultSampleRoleMeta('task1', ti, paragraphs.length);
          paragraphs[ti].role = repairedMeta.role;
          paragraphs[ti].labelVi = repairedMeta.labelVi;
          guardApplied = true;
        }
      }
    }

    var fullText = paragraphs.map(function (p) { return p.en; }).join('\n\n');
    var wordCount = countSampleWords(fullText);
    if (paragraphs.length < 2 || wordCount < 40) {
      throw new Error('Bài mẫu AI trả về quá ngắn hoặc thiếu cấu trúc đoạn.');
    }

    var rawPhrases = Array.isArray(parsed.keyPhrases)
      ? parsed.keyPhrases
      : (Array.isArray(parsed.vocabTable) ? parsed.vocabTable : []);
    var seenPhrases = {};
    var keyPhrases = [];
    for (var ki = 0; ki < rawPhrases.length && keyPhrases.length < 6; ki++) {
      var kp = rawPhrases[ki];
      if (!kp || typeof kp !== 'object') continue;
      var phrase = String(kp.phrase || kp.word || kp.term || '').trim();
      if (!phrase) continue;
      var dedupeKey = phrase.toLowerCase();
      if (seenPhrases[dedupeKey]) continue;
      seenPhrases[dedupeKey] = true;
      keyPhrases.push({
        phrase: phrase,
        pos: String(kp.pos || '').trim(),
        band: String(kp.band || '8.0').trim(),
        meaningVi: String(kp.meaningVi || kp.vi || '').trim(),
        noteVi: String(kp.noteVi || kp.note || '').trim(),
        exampleEn: String(kp.exampleEn || kp.example || '').trim()
      });
    }

    var meetsMinWords = wordCount >= minWords;
    var shortfallWords = Math.max(0, minWords - wordCount);

    return {
      schemaVersion: 1,
      source: 'ai_simon_sample',
      taskType: taskType,
      minWords: minWords,
      targetBand: String(parsed.targetBand || '8.0–8.5').trim(),
      approachNoteVi: String(parsed.approachNoteVi || '').trim(),
      paragraphs: paragraphs,
      fullText: fullText,
      wordCount: wordCount,
      meetsMinWords: meetsMinWords,
      underLengthWarning: !meetsMinWords,
      shortfallWords: shortfallWords,
      keyPhrases: keyPhrases,
      model: o.model || parsed.model || DEFAULT_GEMINI_MODEL,
      tier: o.tier || 'llm',
      tierLabel: o.tierLabel || 'Bài mẫu AI · chuẩn Simon Band 8.0–8.5',
      visionUsed: Boolean(o.visionUsed),
      guardApplied: guardApplied,
      generatedAt: Date.now()
    };
  }

  function mergeSampleUsage(u1, u2) {
    if (!u1) return u2 || null;
    if (!u2) return u1 || null;
    return Object.assign({}, u2, {
      promptTokens: (Number(u1.promptTokens) || 0) + (Number(u2.promptTokens) || 0),
      completionTokens: (Number(u1.completionTokens) || 0) + (Number(u2.completionTokens) || 0),
      totalTokens: (Number(u1.totalTokens) || 0) + (Number(u2.totalTokens) || 0)
    });
  }

  async function generateWritingSample(payload, opts) {
    var p = payload || {};
    var o = opts || {};
    var taskType = resolveWritingSampleTaskType(p);
    var isTask1 = taskType === 'task1';
    var targets = getWritingSampleTargets(taskType, p.minWords);
    var minWords = targets.minWords;
    var promptText = String(p.prompt || p.title || '').trim();

    if (!o.forceRefresh) {
      var cached = getCachedWritingSample(p);
      if (cached) {
        return Object.assign({}, cached, { fromCache: true });
      }
    }

    var cfg = getConfig();
    var effectiveApiKey = String(o.apiKey !== undefined ? o.apiKey : (cfg.apiKey || '')).trim();
    var effectiveProxyUrl = String(o.proxyUrl !== undefined ? o.proxyUrl : (cfg.proxyUrl || '')).trim();
    var effectiveJudge = String(o.judgePasskey !== undefined ? o.judgePasskey : (cfg.judgePasskey || '')).trim();
    var effectiveBaseUrl = String(o.baseUrl !== undefined ? o.baseUrl : (cfg.baseUrl || '')).trim();
    var effectiveModel = o.model || cfg.model;

    var proxyAllowed = canUseProxy(effectiveProxyUrl, effectiveJudge);
    if (!effectiveApiKey && !proxyAllowed) {
      var noCredErr = new Error('Chưa có API Key cá nhân (BYOK) hoặc Passkey để tạo bài mẫu AI.');
      noCredErr.code = 'NO_KEY_OR_PROXY';
      throw noCredErr;
    }

    var chartImage = null;
    var remoteChartUrl = '';
    if (isTask1) {
      if (p.chartImage && p.chartImage.base64 && p.chartImage.mimeType) {
        chartImage = { mimeType: p.chartImage.mimeType, base64: p.chartImage.base64 };
      } else if (p.chartImageUrl) {
        chartImage = await compressChartImageToBase64(p.chartImageUrl);
        if (!chartImage && /^https:\/\//i.test(String(p.chartImageUrl).trim())) {
          remoteChartUrl = String(p.chartImageUrl).trim();
        }
      }
    }

    var hasChartSource = Boolean(chartImage || remoteChartUrl);
    var sysPrompt = buildWritingSampleSystemPrompt(taskType, {
      hasChartImage: hasChartSource,
      minWords: minWords
    });
    var userPromptObj = {
      taskType: isTask1 ? 'IELTS Academic Writing Task 1' : 'IELTS Writing Task 2',
      requiredMinWords: minWords,
      targetWordRange: targets.targetRange,
      title: String(p.title || '').slice(0, 240),
      chartType: String(p.chartType || '').slice(0, 120),
      questionType: String(p.questionType || '').slice(0, 120),
      hasChartImageAttached: hasChartSource,
      prompt: promptText.slice(0, 2400)
    };

    var net = await callLlmJson({
      action: 'writing_sample',
      apiKey: effectiveApiKey,
      proxyUrl: effectiveProxyUrl,
      judgePasskey: effectiveJudge,
      baseUrl: effectiveBaseUrl,
      model: effectiveModel,
      chartImage: chartImage,
      chartImageUrl: !chartImage ? remoteChartUrl : '',
      systemPrompt: sysPrompt,
      userPrompt: JSON.stringify(userPromptObj),
      temperature: 0.3,
      maxOutputTokens: isTask1 ? 3000 : 3600,
      timeoutMs: Number(o.timeoutMs) || 48000
    });

    var result = parseWritingSampleResult(net.rawText, {
      taskType: taskType,
      minWords: minWords,
      model: net.model || effectiveModel,
      tier: net.tier,
      tierLabel: net.tierLabel,
      visionUsed: Boolean(net.visionUsed)
    });
    var mergedUsage = net.usage || null;
    var latestTokenBudget = net.tokenBudget || null;
    var expandedRetryUsed = false;
    var expandRetryFailed = false;
    var expandRetryError = '';
    var expandRetryErrorCode = '';
    var initialWordCount = result.wordCount;

    if (!result.meetsMinWords && o.autoExpand !== false) {
      expandedRetryUsed = true;
      try {
        var expandSys = buildWritingSampleExpandSystemPrompt(taskType, minWords, result.wordCount, {
          hasChartImage: hasChartSource
        });
        var expandUser = JSON.stringify({
          taskType: userPromptObj.taskType,
          requiredMinWords: minWords,
          targetWordRange: userPromptObj.targetWordRange,
          currentWordCount: result.wordCount,
          shortfallWords: result.shortfallWords,
          prompt: userPromptObj.prompt,
          draftParagraphs: result.paragraphs
        });
        var expandNet = await callLlmJson({
          action: 'writing_sample',
          apiKey: effectiveApiKey,
          proxyUrl: effectiveProxyUrl,
          judgePasskey: effectiveJudge,
          baseUrl: effectiveBaseUrl,
          model: effectiveModel,
          chartImage: chartImage,
          chartImageUrl: !chartImage ? remoteChartUrl : '',
          systemPrompt: expandSys,
          userPrompt: expandUser,
          temperature: 0.32,
          maxOutputTokens: isTask1 ? 3200 : 3800,
          timeoutMs: Number(o.timeoutMs) || 52000
        });
        mergedUsage = mergeSampleUsage(mergedUsage, expandNet.usage || null);
        if (expandNet.tokenBudget) latestTokenBudget = expandNet.tokenBudget;
        var expandedResult = parseWritingSampleResult(expandNet.rawText, {
          taskType: taskType,
          minWords: minWords,
          model: expandNet.model || effectiveModel,
          tier: expandNet.tier,
          tierLabel: expandNet.tierLabel,
          visionUsed: Boolean(expandNet.visionUsed || result.visionUsed)
        });
        if (expandedResult.wordCount > result.wordCount) {
          result = expandedResult;
        }
      } catch (expandErr) {
        expandRetryFailed = true;
        expandRetryErrorCode = String((expandErr && expandErr.code) || '');
        expandRetryError = formatFriendlyErrorVi(expandErr);
      }
    }

    result.expandedRetryUsed = expandedRetryUsed;
    result.expandRetryFailed = expandRetryFailed;
    result.expandRetryError = expandRetryError;
    result.expandRetryErrorCode = expandRetryErrorCode;
    result.initialWordCount = initialWordCount;

    if (result.meetsMinWords) {
      saveCachedWritingSample(p, result);
    }
    // Bỏ qua thao tác ghi nếu bài vẫn dưới sàn để không xóa bản đạt chuẩn trước đó (nếu có).

    return Object.assign({}, result, {
      cacheKey: buildWritingSampleCacheKey(p),
      fromCache: false,
      usage: mergedUsage,
      tokenBudget: latestTokenBudget || getTokenBudgetSummary(Object.assign({}, cfg, {
        apiKey: effectiveApiKey,
        proxyUrl: effectiveProxyUrl,
        judgePasskey: effectiveJudge,
        model: effectiveModel
      }))
    });
  }


    return {
      WRITING_SAMPLE_CACHE_KEY: WRITING_SAMPLE_CACHE_KEY,
      WRITING_SAMPLE_CACHE_MAX: WRITING_SAMPLE_CACHE_MAX,
      resolveWritingSampleTaskType: resolveWritingSampleTaskType,
      getWritingSampleMinWords: getWritingSampleMinWords,
      buildWritingSampleCacheKey: buildWritingSampleCacheKey,
      getCachedWritingSample: getCachedWritingSample,
      removeCachedWritingSample: removeCachedWritingSample,
      saveCachedWritingSample: saveCachedWritingSample,
      buildWritingSampleSystemPrompt: buildWritingSampleSystemPrompt,
      buildWritingSampleExpandSystemPrompt: buildWritingSampleExpandSystemPrompt,
      buildWritingSampleCopyPrompt: buildWritingSampleCopyPrompt,
      parseWritingSampleResult: parseWritingSampleResult,
      generateWritingSample: generateWritingSample
    };
  });
});
