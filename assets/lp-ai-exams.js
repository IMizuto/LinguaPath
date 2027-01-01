/**
 * LinguaPath AI Output Verification Layer — Unified Exam Graders Module
 * TOEIC SW (0-200), HSK Writing 5-6 (0-100), HSKK Speaking (0-100) & Unified Report HTML.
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
  return verifier._registerModule('exams', function (deps) {
    var DEFAULT_GEMINI_MODEL = deps.DEFAULT_GEMINI_MODEL;
    var callLlmJson = deps.callLlmJson;
    var canUseProxy = deps.canUseProxy;
    var cleanSummaryVi = deps.cleanSummaryVi;
    var escHtml = deps.escHtml;
    var formatFriendlyErrorVi = deps.formatFriendlyErrorVi;
    var getConfig = deps.getConfig;
    var isPhraseAlreadyInEssay = deps.isPhraseAlreadyInEssay;
    var locateQuoteInSource = deps.locateQuoteInSource;
    var parseJsonLenient = deps.parseJsonLenient;
    var renderQuoteBadgeHtml = deps.renderQuoteBadgeHtml;
    var svgIcon = deps.svgIcon;

  // =========================================================================
  // TOEIC Speaking & Writing + HSK Writing (5-6) + HSKK Unified AI Graders
  // =========================================================================
  function countHanziChars(text) {
    var m = String(text || '').match(/[\u4e00-\u9fff\u3400-\u4dbf]/g);
    return m ? m.length : 0;
  }

  function countEnWords(text) {
    var m = String(text || '').trim().match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g);
    return m ? m.length : 0;
  }

  function clampNum(v, minV, maxV) {
    var n = Number(v);
    if (!isFinite(n)) return minV;
    return Math.max(minV, Math.min(maxV, n));
  }

  function roundEtsScore200(pctOrVal, isAlready200) {
    var raw = isAlready200 ? Number(pctOrVal) : (Number(pctOrVal) * 2);
    if (!isFinite(raw)) return 20;
    var rounded = Math.round(raw / 10) * 10;
    return Math.max(20, Math.min(200, rounded));
  }

  function toeicProficiencyLabel(score200, skill) {
    var s = Number(score200) || 0;
    if (skill === 'speaking') {
      if (s >= 190) return 'Level 8 · Rất xuất sắc';
      if (s >= 160) return 'Level 7 · Lưu loát, chuyên nghiệp';
      if (s >= 130) return 'Level 6 · Giao tiếp tốt nơi công sở';
      if (s >= 110) return 'Level 5 · Cơ bản, đôi lúc ngắt quãng';
      return 'Level 1–4 · Cần củng cố phản xạ';
    }
    if (s >= 190) return 'Level 9 · Viết học thuật/công sở xuất sắc';
    if (s >= 170) return 'Level 8 · Rõ ràng, chuẩn xác';
    if (s >= 140) return 'Level 7 · Mạch lạc, đạt chuẩn văn phòng';
    if (s >= 110) return 'Level 6 · Đủ ý nhưng còn lỗi diễn đạt';
    return 'Level 1–5 · Cần rèn câu & cấu trúc';
  }

  function hskScoreLabel(score100) {
    var s = Number(score100) || 0;
    if (s >= 90) return 'Xuất sắc (优)';
    if (s >= 75) return 'Khá giỏi (良)';
    if (s >= 60) return 'Đạt chuẩn HSK (合格)';
    return 'Cần luyện thêm (待提高)';
  }

  function verifyUnifiedExamOutput(rawText, sourceText, cfgSpec) {
    var parsed = typeof rawText === 'string' ? parseJsonLenient(rawText) : rawText;
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Invalid JSON response');
    }
    var src = String(sourceText || '');
    var verifiedCount = 0;
    var unverifiedCount = 0;
    var advisoryCount = 0;

    function verifyList(list, keys, maxLen) {
      if (!Array.isArray(list)) return [];
      return list.slice(0, maxLen).map(function (it) {
        if (!it || typeof it !== 'object') return null;
        var quote = '';
        for (var i = 0; i < keys.length; i++) {
          if (it[keys[i]] && String(it[keys[i]]).trim()) {
            quote = String(it[keys[i]]).trim();
            break;
          }
        }
        var chk = locateQuoteInSource(quote, src);
        if (chk.isAdvisory) advisoryCount++;
        else if (chk.verified) verifiedCount++;
        else unverifiedCount++;
        return Object.assign({}, it, {
          evidenceQuote: quote,
          fix: String(it.fix || it.corrected || it.upgrade || '').trim(),
          reasonVi: String(it.reasonVi || it.noteVi || '').trim(),
          howToFixVi: String(it.howToFixVi || '').trim(),
          verified: chk.verified,
          isAdvisory: chk.isAdvisory,
          matchType: chk.matchType,
          similarity: chk.similarity,
          matchedSpan: chk.matchedSpan,
          start: chk.start,
          end: chk.end
        });
      }).filter(Boolean);
    }

    var rawCritScores = (parsed.criteriaScores && typeof parsed.criteriaScores === 'object') ? parsed.criteriaScores : (parsed.scores || {});
    var rawCritFb = (parsed.criteriaFeedback && typeof parsed.criteriaFeedback === 'object') ? parsed.criteriaFeedback : {};
    var rawCritTips = (parsed.nextBandTips && typeof parsed.nextBandTips === 'object') ? parsed.nextBandTips : {};
    var rawCritIssues = (parsed.criteriaIssues && typeof parsed.criteriaIssues === 'object') ? parsed.criteriaIssues : {};

    var criteria = cfgSpec.criteriaDefs.map(function (def) {
      var rawSc = rawCritScores[def.key] != null ? Number(rawCritScores[def.key]) : def.fallbackScore;
      var sc = Math.round(clampNum(rawSc, 0, def.max) * 10) / 10;
      var iss = verifyList(rawCritIssues[def.key] || [], ['evidenceQuote', 'original', 'quote', 'from'], 5);
      return {
        key: def.key,
        label: def.label,
        score: sc,
        max: def.max,
        feedbackVi: String(rawCritFb[def.key] || def.fallbackFb || '').trim(),
        nextTipVi: String(rawCritTips[def.key] || def.fallbackTip || '').trim(),
        issues: iss
      };
    });

    var sentenceUpgrades = verifyList(parsed.sentenceUpgrades || [], ['evidenceQuote', 'original', 'from'], 5).map(function (su) {
      return {
        evidenceQuote: su.evidenceQuote,
        upgradedSentence: String(su.upgradedSentence || su.upgraded || su.fix || '').trim(),
        techniqueVi: String(su.techniqueVi || su.noteVi || '').trim(),
        verified: su.verified,
        isAdvisory: su.isAdvisory,
        matchType: su.matchType,
        similarity: su.similarity,
        matchedSpan: su.matchedSpan,
        start: su.start,
        end: su.end
      };
    });

    var filteredDuplicateVocabCount = 0;
    var vocabTable = Array.isArray(parsed.vocabTable)
      ? parsed.vocabTable.slice(0, 10).map(function (v) {
        if (!v || typeof v !== 'object') return null;
        var word = String(v.word || v.term || '').trim();
        if (!word) return null;
        var alreadyUsed = /[\u4e00-\u9fff]/.test(word)
          ? (src.indexOf(word) !== -1)
          : isPhraseAlreadyInEssay(word, src);
        if (alreadyUsed) {
          filteredDuplicateVocabCount++;
          return null;
        }
        return {
          word: word,
          pinyin: String(v.pinyin || v.py || '').trim(),
          pos: String(v.pos || '').trim(),
          band: String(v.band || v.level || cfgSpec.targetBandLabel || '').trim(),
          meaningVi: String(v.meaningVi || v.meaning || '').trim(),
          replaceFrom: String(v.replaceFrom || v.from || '').trim(),
          exampleEn: String(v.exampleEn || v.exampleZh || v.example || '').trim()
        };
      }).filter(Boolean).slice(0, 8)
      : [];

    var totalChecked = verifiedCount + unverifiedCount;
    var groundingRatePct = totalChecked > 0 ? Math.round((verifiedCount / totalChecked) * 100) : 100;
    var status = unverifiedCount === 0 ? 'verified' : (groundingRatePct >= 60 ? 'partial_warning' : 'flagged');

    var scoreNumeric = cfgSpec.computeFinalScore(parsed, criteria);
    var sanityAdjustments = [];
    if (typeof cfgSpec.applySanity === 'function') {
      scoreNumeric = cfgSpec.applySanity(scoreNumeric, criteria, sanityAdjustments);
    }

    return {
      schemaVersion: 2,
      exam: cfgSpec.exam,
      skill: cfgSpec.skill,
      notRated: false,
      sourceText: src,
      scoreNumeric: scoreNumeric,
      maxScore: cfgSpec.maxScore,
      scoreDisplay: String(scoreNumeric) + '/' + String(cfgSpec.maxScore),
      levelLabel: cfgSpec.labelForScore(scoreNumeric),
      summaryVi: cleanSummaryVi(parsed.summaryVi || cfgSpec.defaultSummaryVi),
      criteria: criteria,
      sentenceUpgrades: sentenceUpgrades,
      vocabTable: vocabTable,
      upgradedSample: String(parsed.upgradedSample || parsed.improvedSample || parsed.upgradedEssay || '').trim(),
      upgradedSamplePy: String(parsed.upgradedSamplePy || parsed.pinyin || '').trim(),
      upgradedSampleVi: String(parsed.upgradedSampleVi || parsed.translationVi || '').trim(),
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 4) : [],
      improvements: Array.isArray(parsed.improvements) ? parsed.improvements.slice(0, 4) : [],
      verification: {
        totalChecked: totalChecked,
        verifiedCount: verifiedCount,
        unverifiedCount: unverifiedCount,
        advisoryCount: advisoryCount,
        groundingRatePct: groundingRatePct,
        status: status,
        sanityAdjustments: sanityAdjustments,
        sanityPassed: sanityAdjustments.length === 0,
        filteredDuplicateVocabCount: filteredDuplicateVocabCount
      },
      source: cfgSpec.source || 'llm_verified',
      tierLabel: cfgSpec.tierLabel || 'AI Examiner + Kiểm chứng trích dẫn',
      model: cfgSpec.model || DEFAULT_GEMINI_MODEL,
      quota: cfgSpec.quota || null,
      fallbackReason: '',
      gradedAt: Date.now()
    };
  }

  function buildToeicSwCombinedText(payload) {
    var p = payload || {};
    if (Array.isArray(p.items) && p.items.length) {
      return p.items.map(function (it, idx) {
        var txt = String(it.userText || it.transcript || '').trim();
        if (!txt) return '';
        var tag = it.code || ('Q' + (idx + 1));
        return '[' + tag + '] ' + txt;
      }).filter(Boolean).join('\n\n');
    }
    return String(p.userText || p.essayText || '').trim();
  }

  function buildDeterministicToeicSwReport(payload) {
    var p = payload || {};
    var skill = p.skill === 'speaking' ? 'speaking' : 'writing';
    var combined = buildToeicSwCombinedText(p);
    var wc = countEnWords(combined);
    if (wc === 0) {
      return {
        schemaVersion: 2,
        exam: 'toeic_sw',
        skill: skill,
        notRated: true,
        sourceText: '',
        scoreNumeric: 0,
        maxScore: 200,
        scoreDisplay: '--/200',
        levelLabel: 'Chưa có bài làm',
        summaryVi: skill === 'speaking'
          ? 'Chưa có transcript/bài nói TOEIC Speaking để chấm điểm.'
          : 'Chưa có nội dung TOEIC Writing để chấm điểm.',
        criteria: [],
        sentenceUpgrades: [],
        vocabTable: [],
        upgradedSample: '',
        strengths: [],
        improvements: ['Nhập hoặc ghi âm câu trả lời trước khi chấm điểm.'],
        verification: { totalChecked: 0, verifiedCount: 0, unverifiedCount: 0, advisoryCount: 0, groundingRatePct: 100, status: 'verified', sanityAdjustments: [], sanityPassed: true },
        source: 'deterministic',
        tierLabel: 'Tầng 1 · Định lượng ETS 0ms (Zero-PII)',
        model: 'lp-ets-deterministic-v1',
        fallbackReason: '',
        gradedAt: Date.now()
      };
    }
    var base200 = p.localScore200 ? roundEtsScore200(p.localScore200, true) : roundEtsScore200(Math.min(85, 30 + wc * 0.7), false);
    var sanityAdjustments = [];
    var isShortComplex = wc < 12 && p.taskType !== 'wr_q15' && p.taskType !== 'sp_q12';
    if (isShortComplex && base200 > 80) {
      sanityAdjustments.push({
        criterion: 'ETS 0–200',
        original: base200,
        adjusted: 80,
        reasonVi: 'Bài làm mới có ' + wc + ' từ (< 12 từ) — giới hạn trần điểm ETS tối đa 80/200.'
      });
      base200 = 80;
    }
    var critScale = Math.round(((base200 / 200) * 5) * 10) / 10;
    var defs = skill === 'speaking'
      ? [
          { key: 'task', label: 'Đáp ứng yêu cầu & Ý chính', score: critScale, max: 5, feedbackVi: 'Đánh giá mức độ trả lời đúng trọng tâm câu hỏi/tranh/bảng biểu ETS.', nextTipVi: 'Nêu trực tiếp ý chính trong 1–2 câu đầu, tránh vòng vo.', issues: [] },
          { key: 'fluency', label: 'Độ lưu loát & Mạch lạc', score: critScale, max: 5, feedbackVi: 'Ghi nhận ' + wc + ' từ trong phần trả lời.', nextTipVi: 'Giữ nhịp nói đều và thêm từ nối chuyển ý (In addition, Therefore).', issues: [] },
          { key: 'vocab', label: 'Từ vựng & Diễn đạt công sở', score: critScale, max: 5, feedbackVi: 'Cần từ khóa đúng ngữ cảnh doanh nghiệp TOEIC.', nextTipVi: 'Ưu tiên collocations công sở (schedule a meeting, address the issue).', issues: [] },
          { key: 'grammar', label: 'Ngữ pháp & Phát âm (transcript)', score: critScale, max: 5, feedbackVi: 'Kiểm tra thì động từ, giới từ và độ rõ ràng của câu.', nextTipVi: 'Dùng câu phức gọn và đọc rõ âm cuối (-s/-ed) khi thu âm.', issues: [] }
        ]
      : [
          { key: 'task', label: 'Hoàn thành nhiệm vụ & Từ khóa', score: critScale, max: 5, feedbackVi: 'Kiểm tra đủ nhiệm vụ đề bài và từ khóa yêu cầu.', nextTipVi: 'Đối chiếu từng gạch đầu dòng của đề email/luận để không sót ý.', issues: [] },
          { key: 'grammar', label: 'Ngữ pháp & Chính tả', score: critScale, max: 5, feedbackVi: 'Kiểm tra cấu trúc câu, dấu câu và chia động từ.', nextTipVi: 'Kiểm tra kỹ hòa hợp chủ-vị và viết hoa/dấu kết câu.', issues: [] },
          { key: 'vocab', label: 'Từ vựng & Văn phong công sở', score: critScale, max: 5, feedbackVi: 'Cần văn phong lịch sự, chuyên nghiệp chuẩn ETS.', nextTipVi: 'Thay từ thông tục bằng cụm trang trọng (assist, clarify, appreciate).', issues: [] },
          { key: 'org', label: 'Tổ chức ý & Liên kết đoạn', score: critScale, max: 5, feedbackVi: 'Phân đoạn rõ Mở – Thân – Kết giúp dễ theo dõi.', nextTipVi: 'Mỗi đoạn triển khai 1 ý chính kèm 1 ví dụ công sở cụ thể.', issues: [] }
        ];
    return {
      schemaVersion: 2,
      exam: 'toeic_sw',
      skill: skill,
      notRated: false,
      sourceText: combined,
      scoreNumeric: base200,
      maxScore: 200,
      scoreDisplay: base200 + '/200',
      levelLabel: toeicProficiencyLabel(base200, skill),
      summaryVi: p.localSummary || ('Ước lượng định lượng TOEIC ' + (skill === 'speaking' ? 'Speaking' : 'Writing') + ': ' + base200 + '/200 (' + wc + ' từ).'),
      criteria: defs,
      sentenceUpgrades: [],
      vocabTable: [],
      upgradedSample: '',
      strengths: ['Đã hoàn thành ' + wc + ' từ nội dung tiếng Anh.'],
      improvements: ['Bấm Chấm sâu AI hoặc dùng Copy Prompt để nhận sửa lỗi trích dẫn chi tiết theo từng câu.'],
      verification: { totalChecked: 0, verifiedCount: 0, unverifiedCount: 0, advisoryCount: 0, groundingRatePct: 100, status: 'verified', sanityAdjustments: sanityAdjustments, sanityPassed: sanityAdjustments.length === 0 },
      source: 'deterministic',
      tierLabel: 'Tầng 1 · Định lượng ETS 0ms (Zero-PII)',
      model: 'lp-ets-deterministic-v1',
      fallbackReason: '',
      gradedAt: Date.now()
    };
  }

  function buildToeicSwCopyPrompt(payload) {
    var p = payload || {};
    var skill = p.skill === 'speaking' ? 'TOEIC Speaking' : 'TOEIC Writing';
    var combined = buildToeicSwCombinedText(p);
    var itemsBlock = Array.isArray(p.items) && p.items.length
      ? p.items.map(function (it, i) {
          return '--- Mục ' + (it.code || ('#' + (i + 1))) + ' ---\nĐề: ' + (it.prompt || '') + '\nBài làm: ' + (it.userText || it.transcript || '(Chưa làm)');
        }).join('\n\n')
      : ('Đề: ' + (p.prompt || p.title || '') + '\nBài làm:\n' + (combined || '(Chưa làm)'));
    return [
      'Hãy đóng vai Giám khảo ETS chính thức chấm bài ' + skill + ' theo thang điểm 0–200 (bội số 10).',
      'Bộ đề: ' + (p.title || skill),
      '',
      itemsBlock,
      '',
      '=== YÊU CẦU CHẤM ĐIỂM ===',
      '1. Điểm tổng quy đổi 0–200 (bội số 10) + mức Proficiency Level ETS.',
      '2. Điểm 4 tiêu chí (thang 0–5): Hoàn thành yêu cầu, Ngữ pháp & Chính tả, Từ vựng công sở, Tổ chức ý / Độ lưu loát.',
      "3. Trích dẫn NGUYÊN VĂN cụm cần sửa theo mẫu 'trích dẫn gốc' -> 'bản sửa' + giải thích ngắn bằng tiếng Việt.",
      '4. Đề xuất 4–6 collocations công sở (kèm nghĩa Việt) và 1 bài sửa mẫu hoàn chỉnh đạt mức 180–200/200.'
    ].join('\n');
  }

  async function evaluateToeicSwHybrid(payload, opts) {
    var p = payload || {};
    var o = opts || {};
    var skill = p.skill === 'speaking' ? 'speaking' : 'writing';
    var localRep = buildDeterministicToeicSwReport(p);
    if (o.mode === 'local' || localRep.notRated) return localRep;

    var cfg = getConfig();
    var apiKey = String(o.apiKey !== undefined ? o.apiKey : (cfg.apiKey || '')).trim();
    var proxyUrl = String(o.proxyUrl !== undefined ? o.proxyUrl : (cfg.proxyUrl || '')).trim();
    var judgePasskey = String(o.judgePasskey !== undefined ? o.judgePasskey : (cfg.judgePasskey || '')).trim();
    var model = o.model || cfg.model;
    if (!apiKey && !canUseProxy(proxyUrl, judgePasskey)) {
      return Object.assign({}, localRep, {
        fallbackReason: 'Chưa cấu hình API Key cá nhân (BYOK) hoặc Passkey. Đang hiển thị kết quả chấm định lượng 0ms (Zero-PII).'
      });
    }

    var critKeys = skill === 'speaking' ? ['task', 'fluency', 'vocab', 'grammar'] : ['task', 'grammar', 'vocab', 'org'];
    var sysPrompt = [
      'You are an Official ETS Certified ' + (skill === 'speaking' ? 'TOEIC Speaking' : 'TOEIC Writing') + ' Rater.',
      'Score on ETS 0-200 scale (integer multiple of 10, 20 to 200) and score the 4 criteria (' + critKeys.join(', ') + ') on 0.0-5.0 scale.',
      'ANTI-HALLUCINATION: Every evidenceQuote in criteriaIssues and sentenceUpgrades MUST be copied VERBATIM from the candidate response text.',
      'Do NOT include words already used in the candidate response inside vocabTable.',
      'Respond ONLY in valid JSON with exact keys:',
      '{"score200":150,"criteriaScores":{"' + critKeys[0] + '":4.0,"' + critKeys[1] + '":3.5,"' + critKeys[2] + '":4.0,"' + critKeys[3] + '":3.5},"summaryVi":"2 concise Vietnamese sentences","criteriaFeedback":{"' + critKeys[0] + '":"Vietnamese","' + critKeys[1] + '":"Vietnamese","' + critKeys[2] + '":"Vietnamese","' + critKeys[3] + '":"Vietnamese"},"nextBandTips":{"' + critKeys[0] + '":"1 Vietnamese tip","' + critKeys[1] + '":"...","' + critKeys[2] + '":"...","' + critKeys[3] + '":"..."},"criteriaIssues":{"' + critKeys[0] + '":[{"evidenceQuote":"exact phrase","fix":"better phrase","reasonVi":"Vietnamese","howToFixVi":"Vietnamese"}],"' + critKeys[1] + '":[],"' + critKeys[2] + '":[],"' + critKeys[3] + '":[]},"sentenceUpgrades":[{"evidenceQuote":"exact sentence","upgradedSentence":"Band 180-200 version","techniqueVi":"Vietnamese"}],"vocabTable":[{"word":"office collocation","pos":"(phrase)","band":"180+","meaningVi":"Vietnamese","replaceFrom":"simpler word","exampleEn":"concise business sentence"}],"upgradedSample":"Complete Band 180-200 sample response","strengths":["Vietnamese"],"improvements":["Vietnamese"]}'
    ].join(' ');

    var userPrompt = JSON.stringify({
      exam: 'TOEIC_' + skill.toUpperCase(),
      title: String(p.title || '').slice(0, 240),
      taskType: p.taskType || '',
      items: Array.isArray(p.items)
        ? p.items.slice(0, 12).map(function (it) {
            return {
              code: it.code || '',
              prompt: String(it.prompt || '').slice(0, 500),
              keywords: Array.isArray(it.keywords) ? it.keywords.slice(0, 6) : [],
              candidateResponse: String(it.userText || it.transcript || '').slice(0, 1800)
            };
          })
        : [{ prompt: String(p.prompt || '').slice(0, 800), candidateResponse: localRep.sourceText.slice(0, 4500) }]
    });

    try {
      var net = await callLlmJson({
        action: 'exam_grade',
        apiKey: apiKey,
        proxyUrl: proxyUrl,
        judgePasskey: judgePasskey,
        model: model,
        systemPrompt: sysPrompt,
        userPrompt: userPrompt,
        temperature: 0.25,
        maxOutputTokens: 3000,
        timeoutMs: 42000
      });
      var wc = countEnWords(localRep.sourceText);
      var defs = localRep.criteria.map(function (c) {
        return { key: c.key, label: c.label, max: 5, fallbackScore: c.score, fallbackFb: c.feedbackVi, fallbackTip: c.nextTipVi };
      });
      return verifyUnifiedExamOutput(net.rawText, localRep.sourceText, {
        exam: 'toeic_sw',
        skill: skill,
        maxScore: 200,
        targetBandLabel: '180+',
        defaultSummaryVi: localRep.summaryVi,
        criteriaDefs: defs,
        computeFinalScore: function (parsed, criteria) {
          if (parsed.score200 != null && isFinite(Number(parsed.score200))) {
            return roundEtsScore200(parsed.score200, true);
          }
          var avg5 = criteria.reduce(function (a, c) { return a + c.score; }, 0) / Math.max(1, criteria.length);
          return roundEtsScore200((avg5 / 5) * 100, false);
        },
        applySanity: function (score200, _criteria, adjs) {
          if (wc < 12 && p.taskType !== 'wr_q15' && p.taskType !== 'sp_q12' && score200 > 80) {
            adjs.push({
              criterion: 'ETS 0–200',
              original: score200,
              adjusted: 80,
              reasonVi: 'Bài làm quá ngắn (' + wc + ' từ < 12 từ) → áp trần ETS tối đa 80/200.'
            });
            return 80;
          }
          return score200;
        },
        labelForScore: function (sc) { return toeicProficiencyLabel(sc, skill); },
        source: net.tier,
        tierLabel: net.tierLabel,
        model: net.model,
        quota: net.quota
      });
    } catch (err) {
      return Object.assign({}, localRep, {
        source: 'deterministic_fallback',
        tierLabel: 'Tầng 1 · Dự phòng Định lượng 0ms',
        fallbackReason: formatFriendlyErrorVi(err)
      });
    }
  }

  function buildDeterministicHskWritingReport(payload) {
    var p = payload || {};
    var essay = String(p.essayText || '').trim();
    var hanziCount = countHanziChars(essay);
    var target = Number(p.targetChars) || (Number(p.level) === 6 ? 400 : 80);
    if (hanziCount < 5) {
      return {
        schemaVersion: 2,
        exam: 'hsk_writing',
        skill: 'writing',
        notRated: true,
        sourceText: essay,
        scoreNumeric: 0,
        maxScore: 100,
        scoreDisplay: '--/100',
        levelLabel: 'Chưa đủ dữ liệu',
        summaryVi: 'Bài viết mới có ' + hanziCount + ' chữ Hán — hãy viết ít nhất 5 chữ Hán để chấm điểm.',
        criteria: [],
        sentenceUpgrades: [],
        vocabTable: [],
        upgradedSample: '',
        upgradedSamplePy: '',
        upgradedSampleVi: '',
        strengths: [],
        improvements: ['Viết khoảng ~' + target + ' chữ Hán đúng trọng tâm đề HSK ' + (p.level || 5) + '.'],
        verification: { totalChecked: 0, verifiedCount: 0, unverifiedCount: 0, advisoryCount: 0, groundingRatePct: 100, status: 'verified', sanityAdjustments: [], sanityPassed: true },
        source: 'deterministic',
        tierLabel: 'Tầng 1 · Định lượng HSK 0ms (Zero-PII)',
        model: 'lp-hsk-deterministic-v1',
        fallbackReason: '',
        gradedAt: Date.now()
      };
    }

    var kws = Array.isArray(p.keywords) ? p.keywords : [];
    var kwHits = kws.filter(function (k) {
      var zh = typeof k === 'string' ? k : (k && k.zh);
      return zh && essay.indexOf(zh) !== -1;
    }).length;
    var lenRatio = Math.min(1.05, hanziCount / Math.max(20, target));
    var hasCjkPunc = /[，。！？、；：]/.test(essay);
    var paras = essay.split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean).length;

    var cContent = Math.round(clampNum(10 + lenRatio * 11 + (paras >= 2 ? 2 : 0), 5, 23));
    var cVocab = Math.round(clampNum(11 + (kws.length ? (kwHits / kws.length) * 11 : lenRatio * 10), 5, 23));
    var cGrammar = Math.round(clampNum(12 + lenRatio * 9 + (hasCjkPunc ? 2 : 0), 5, 23));
    var cHanzi = Math.round(clampNum(11 + (hasCjkPunc ? 4 : 0) + Math.min(7, lenRatio * 7), 5, 23));
    var total = cContent + cVocab + cGrammar + cHanzi;
    var sanityAdjustments = [];
    if (hanziCount < 15 && total > 30) {
      sanityAdjustments.push({ criterion: 'HSK 0–100', original: total, adjusted: 30, reasonVi: 'Bài mới có ' + hanziCount + ' chữ Hán (< 15 chữ) → áp trần tối đa 30/100.' });
      total = 30;
    } else if (hanziCount < Math.round(target * 0.35) && total > 55) {
      sanityAdjustments.push({ criterion: 'HSK 0–100', original: total, adjusted: 55, reasonVi: 'Số chữ Hán (' + hanziCount + '/' + target + ') dưới 35% yêu cầu → áp trần tối đa 55/100.' });
      total = 55;
    }

    return {
      schemaVersion: 2,
      exam: 'hsk_writing',
      skill: 'writing',
      notRated: false,
      sourceText: essay,
      scoreNumeric: total,
      maxScore: 100,
      scoreDisplay: total + '/100',
      levelLabel: hskScoreLabel(total),
      summaryVi: 'Ước lượng định lượng HSK ' + (p.level || 5) + ': ' + total + '/100 (' + hanziCount + '/' + target + ' chữ Hán' + (kws.length ? ', dùng ' + kwHits + '/' + kws.length + ' từ khóa' : '') + ').',
      criteria: [
        { key: 'content', label: 'Nội dung & Đáp ứng đề', score: cContent, max: 25, feedbackVi: 'Dung lượng ' + hanziCount + '/' + target + ' chữ Hán, ' + paras + ' đoạn.', nextTipVi: Number(p.level) === 6 ? 'Tóm tắt đủ mở đầu – diễn biến – kết quả từ bài gốc, không thêm bình luận cá nhân.' : 'Triển khai đủ nguyên nhân, chi tiết minh họa và kết đoạn gọn.', issues: [] },
        { key: 'vocab', label: 'Từ vựng & Từ khóa HSK', score: cVocab, max: 25, feedbackVi: kws.length ? ('Đã lồng ghép ' + kwHits + '/' + kws.length + ' từ khóa gợi ý.') : 'Đo lường độ phủ từ vựng theo ngữ cảnh.', nextTipVi: 'Kết hợp thêm kết cấu liên từ HSK 5–6 (不仅…而且…, 尽管…但是…).', issues: [] },
        { key: 'grammar', label: 'Ngữ pháp & Bệnh cú (病句)', score: cGrammar, max: 25, feedbackVi: 'Kiểm tra trật tự câu chữ 把/被, bổ ngữ kết quả và định ngữ.', nextTipVi: 'Bấm Chấm sâu AI để phát hiện và sửa chi tiết các lỗi bệnh cú (病句).', issues: [] },
        { key: 'hanzi', label: 'Chữ Hán, Dấu câu & Bố cục', score: cHanzi, max: 25, feedbackVi: hasCjkPunc ? 'Có sử dụng dấu câu tiếng Trung chuẩn.' : 'Nên dùng dấu câu tiếng Trung đầy đủ (，。！？).', nextTipVi: 'Tách đoạn rõ ràng và tránh lặp một liên từ đầu câu nhiều lần.', issues: [] }
      ],
      sentenceUpgrades: [],
      vocabTable: [],
      upgradedSample: '',
      upgradedSamplePy: '',
      upgradedSampleVi: '',
      strengths: ['Đã viết ' + hanziCount + ' chữ Hán (' + paras + ' đoạn).'],
      improvements: ['Dùng Chấm sâu AI hoặc Copy Prompt để AI rà lỗi bệnh cú (病句) và viết lại mẫu kèm Pinyin.'],
      verification: { totalChecked: 0, verifiedCount: 0, unverifiedCount: 0, advisoryCount: 0, groundingRatePct: 100, status: 'verified', sanityAdjustments: sanityAdjustments, sanityPassed: sanityAdjustments.length === 0 },
      source: 'deterministic',
      tierLabel: 'Tầng 1 · Định lượng HSK 0ms (Zero-PII)',
      model: 'lp-hsk-deterministic-v1',
      fallbackReason: '',
      gradedAt: Date.now()
    };
  }

  function buildHskWritingCopyPrompt(payload) {
    var p = payload || {};
    var level = Number(p.level) || 5;
    var kws = Array.isArray(p.keywords) ? p.keywords.map(function (k) { return typeof k === 'string' ? k : (k && k.zh); }).filter(Boolean) : [];
    return [
      'Hãy đóng vai Giám khảo HSK ' + level + ' chính thức, chấm bài viết tiếng Trung theo thang 0–100 (4 tiêu chí mỗi mục 25 điểm).',
      'Đề bài: ' + (p.title || ''),
      p.instruction ? ('Yêu cầu: ' + p.instruction) : '',
      kws.length ? ('Từ khóa bắt buộc: ' + kws.join('、')) : '',
      p.sceneDesc ? ('Mô tả tranh: ' + p.sceneDesc) : '',
      p.sourceText ? ('Bài văn gốc cần tóm tắt (HSK 6):\n' + p.sourceText) : '',
      '',
      '=== BÀI VIẾT CỦA TÔI ===',
      String(p.essayText || '').trim() || '(Chưa nhập bài làm)',
      '',
      '=== YÊU CẦU CHẤM CHI TIẾT ===',
      '1. Chấm 4 tiêu chí (mỗi tiêu chí /25): Nội dung & Đáp ứng đề, Từ vựng & Từ khóa, Ngữ pháp & Sửa bệnh cú (病句), Chữ Hán & Dấu câu.',
      "2. Trích dẫn NGUYÊN VĂN câu/cụm tiếng Trung mắc bệnh cú theo mẫu 'cụm gốc' -> 'câu sửa tự nhiên' + giải thích bằng tiếng Việt.",
      '3. Gợi ý 4–6 từ vựng/cấu trúc HSK ' + level + ' nâng cao (kèm Pinyin + nghĩa Việt) và 1 bài viết lại chuẩn HSK ' + level + ' kèm Pinyin + dịch tiếng Việt.'
    ].filter(Boolean).join('\n');
  }

  async function evaluateHskWritingHybrid(payload, opts) {
    var p = payload || {};
    var o = opts || {};
    var localRep = buildDeterministicHskWritingReport(p);
    if (o.mode === 'local' || localRep.notRated) return localRep;

    var cfg = getConfig();
    var apiKey = String(o.apiKey !== undefined ? o.apiKey : (cfg.apiKey || '')).trim();
    var proxyUrl = String(o.proxyUrl !== undefined ? o.proxyUrl : (cfg.proxyUrl || '')).trim();
    var judgePasskey = String(o.judgePasskey !== undefined ? o.judgePasskey : (cfg.judgePasskey || '')).trim();
    var model = o.model || cfg.model;
    if (!apiKey && !canUseProxy(proxyUrl, judgePasskey)) {
      return Object.assign({}, localRep, {
        fallbackReason: 'Chưa cấu hình API Key cá nhân (BYOK) hoặc Passkey. Đang hiển thị kết quả chấm định lượng 0ms (Zero-PII).'
      });
    }

    var level = Number(p.level) || 5;
    var target = Number(p.targetChars) || (level === 6 ? 400 : 80);
    var hanziCount = countHanziChars(p.essayText);
    var sysPrompt = [
      'You are an Official HSK ' + level + ' Writing Examiner grading on a 0-100 scale (4 criteria, 25 points each: content, vocab, grammar, hanzi).',
      level === 6 ? 'For HSK 6 summary (缩写), verify factual faithfulness to sourceText and penalize personal opinions or missed key plot points.' : 'For HSK 5 writing, check required keywords/picture accuracy and idiomatic phrasing.',
      'ANTI-HALLUCINATION: Every evidenceQuote in criteriaIssues and sentenceUpgrades MUST be copied VERBATIM in Chinese characters from studentEssay.',
      'Explain flaws clearly in Vietnamese, diagnose 病句 (grammar/collocation errors), and provide upgradedSample (Chinese), upgradedSamplePy (Pinyin with tone marks), and upgradedSampleVi (Vietnamese translation).',
      'Respond ONLY in valid JSON with exact keys:',
      '{"totalScore":78,"criteriaScores":{"content":20,"vocab":19,"grammar":19,"hanzi":20},"summaryVi":"2 concise Vietnamese sentences","criteriaFeedback":{"content":"Vietnamese","vocab":"Vietnamese","grammar":"Vietnamese","hanzi":"Vietnamese"},"nextBandTips":{"content":"1 Vietnamese tip","vocab":"...","grammar":"...","hanzi":"..."},"criteriaIssues":{"content":[{"evidenceQuote":"原文句子","fix":"修改后句子","reasonVi":"Vietnamese","howToFixVi":"Vietnamese"}],"vocab":[],"grammar":[],"hanzi":[]},"sentenceUpgrades":[{"evidenceQuote":"原文句子","upgradedSentence":"地道高分句","techniqueVi":"Vietnamese"}],"vocabTable":[{"word":"高级词汇","pinyin":"gāojí cíhuì","pos":"(n/v/adj)","band":"HSK ' + level + '","meaningVi":"Vietnamese","replaceFrom":"简单词","exampleEn":"中文例句"}],"upgradedSample":"Complete HSK ' + level + ' model essay in Chinese","upgradedSamplePy":"Full Pinyin with tone marks","upgradedSampleVi":"Full Vietnamese translation","strengths":["Vietnamese"],"improvements":["Vietnamese"]}'
    ].join(' ');

    var userPrompt = JSON.stringify({
      exam: 'HSK_' + level + '_WRITING',
      title: String(p.title || '').slice(0, 200),
      instruction: String(p.instruction || '').slice(0, 400),
      targetHanzi: target,
      actualHanzi: hanziCount,
      keywords: Array.isArray(p.keywords) ? p.keywords.slice(0, 8).map(function (k) { return typeof k === 'string' ? k : (k && k.zh); }).filter(Boolean) : [],
      sceneDesc: String(p.sceneDesc || '').slice(0, 600),
      sourceText: String(p.sourceText || '').slice(0, 2200),
      studentEssay: String(p.essayText || '').slice(0, 3500)
    });

    try {
      var net = await callLlmJson({
        action: 'exam_grade',
        apiKey: apiKey,
        proxyUrl: proxyUrl,
        judgePasskey: judgePasskey,
        model: model,
        systemPrompt: sysPrompt,
        userPrompt: userPrompt,
        temperature: 0.25,
        maxOutputTokens: 3200,
        timeoutMs: 42000
      });
      var defs = localRep.criteria.map(function (c) {
        return { key: c.key, label: c.label, max: 25, fallbackScore: c.score, fallbackFb: c.feedbackVi, fallbackTip: c.nextTipVi };
      });
      return verifyUnifiedExamOutput(net.rawText, localRep.sourceText, {
        exam: 'hsk_writing',
        skill: 'writing',
        maxScore: 100,
        targetBandLabel: 'HSK ' + level,
        defaultSummaryVi: localRep.summaryVi,
        criteriaDefs: defs,
        computeFinalScore: function (_parsed, criteria) {
          var sum = Math.round(criteria.reduce(function (a, c) { return a + c.score; }, 0));
          return Math.max(0, Math.min(100, sum));
        },
        applySanity: function (score, _criteria, adjs) {
          if (hanziCount < 15 && score > 30) {
            adjs.push({ criterion: 'HSK 0–100', original: score, adjusted: 30, reasonVi: 'Bài mới có ' + hanziCount + ' chữ Hán (< 15 chữ) → áp trần tối đa 30/100.' });
            return 30;
          }
          if (hanziCount < Math.round(target * 0.35) && score > 55) {
            adjs.push({ criterion: 'HSK 0–100', original: score, adjusted: 55, reasonVi: 'Số chữ Hán (' + hanziCount + '/' + target + ') dưới 35% chuẩn → áp trần tối đa 55/100.' });
            return 55;
          }
          return score;
        },
        labelForScore: hskScoreLabel,
        source: net.tier,
        tierLabel: net.tierLabel,
        model: net.model,
        quota: net.quota
      });
    } catch (err) {
      return Object.assign({}, localRep, {
        source: 'deterministic_fallback',
        tierLabel: 'Tầng 1 · Dự phòng Định lượng 0ms',
        fallbackReason: formatFriendlyErrorVi(err)
      });
    }
  }

  function buildDeterministicHskSpeakingReport(payload) {
    var p = payload || {};
    var transcript = String(p.transcriptZh || p.transcript || '').trim();
    var hanziCount = countHanziChars(transcript);
    if (hanziCount < 3) {
      return {
        schemaVersion: 2,
        exam: 'hsk_speaking',
        skill: 'speaking',
        notRated: true,
        sourceText: transcript,
        scoreNumeric: 0,
        maxScore: 100,
        scoreDisplay: '--/100',
        levelLabel: 'Chưa có transcript',
        summaryVi: 'Chưa có transcript tiếng Trung đủ dài để chấm HSKK — hãy thu âm (zh-CN) hoặc gõ trực tiếp bài nói của bạn.',
        criteria: [],
        sentenceUpgrades: [],
        vocabTable: [],
        upgradedSample: '',
        upgradedSamplePy: '',
        upgradedSampleVi: '',
        strengths: [],
        improvements: ['Thu âm hoặc gõ câu trả lời tiếng Trung vào ô transcript trước khi chấm điểm.'],
        verification: { totalChecked: 0, verifiedCount: 0, unverifiedCount: 0, advisoryCount: 0, groundingRatePct: 100, status: 'verified', sanityAdjustments: [], sanityPassed: true },
        source: 'deterministic',
        tierLabel: 'Tầng 1 · Định lượng HSKK 0ms (Zero-PII)',
        model: 'lp-hskk-deterministic-v1',
        fallbackReason: '',
        gradedAt: Date.now()
      };
    }

    var kws = Array.isArray(p.keyVocab) ? p.keyVocab : [];
    var kwHits = kws.filter(function (w) { return w && transcript.indexOf(String(w).trim()) !== -1; }).length;
    var targetMin = p.level === 'Cao cấp' ? 90 : (p.level === 'Trung cấp' ? 50 : 25);
    var lenRatio = Math.min(1.05, hanziCount / targetMin);
    var cContent = Math.round(clampNum(11 + lenRatio * 11, 6, 23));
    var cFluency = Math.round(clampNum(12 + lenRatio * 10, 6, 23));
    var cVocab = Math.round(clampNum(11 + (kws.length ? (kwHits / kws.length) * 11 : lenRatio * 10), 6, 23));
    var cGrammar = Math.round(clampNum(12 + lenRatio * 9, 6, 23));
    var total = cContent + cFluency + cVocab + cGrammar;
    var sanityAdjustments = [];
    if (hanziCount < 8 && total > 40) {
      sanityAdjustments.push({ criterion: 'HSKK 0–100', original: total, adjusted: 40, reasonVi: 'Transcript mới có ' + hanziCount + ' chữ Hán (< 8 chữ) → áp trần tối đa 40/100.' });
      total = 40;
    }

    return {
      schemaVersion: 2,
      exam: 'hsk_speaking',
      skill: 'speaking',
      notRated: false,
      sourceText: transcript,
      scoreNumeric: total,
      maxScore: 100,
      scoreDisplay: total + '/100',
      levelLabel: hskScoreLabel(total),
      summaryVi: 'Ước lượng HSKK ' + (p.level || '') + ' từ transcript: ' + total + '/100 (' + hanziCount + ' chữ Hán' + (kws.length ? ', dùng ' + kwHits + '/' + kws.length + ' từ gợi ý' : '') + '). Lưu ý: thanh điệu thực tế cần kiểm tra bằng tai nghe hoặc bài mẫu.',
      criteria: [
        { key: 'content', label: 'Nội dung & Độ đầy đủ ý', score: cContent, max: 25, feedbackVi: 'Ghi nhận ' + hanziCount + ' chữ Hán trả lời đúng chủ đề.', nextTipVi: 'Mở rộng thêm nguyên nhân, ví dụ hoặc cảm nghĩ cá nhân ở cuối câu trả lời.', issues: [] },
        { key: 'fluency', label: 'Độ trôi chảy & Mạch lạc', score: cFluency, max: 25, feedbackVi: 'Dựa trên độ liền mạch và liên kết câu trong transcript.', nextTipVi: 'Sử dụng liên từ khẩu ngữ tự nhiên (首先…其次…最后…, 其实…).', issues: [] },
        { key: 'vocab', label: 'Từ vựng khẩu ngữ HSKK', score: cVocab, max: 25, feedbackVi: kws.length ? ('Đã dùng ' + kwHits + '/' + kws.length + ' từ khóa gợi ý.') : 'Đánh giá độ phong phú từ vựng.', nextTipVi: 'Thay từ lặp đơn giản bằng cụm diễn đạt tự nhiên hơn.', issues: [] },
        { key: 'grammar', label: 'Ngữ pháp & Diễn đạt tự nhiên', score: cGrammar, max: 25, feedbackVi: 'Kiểm tra trật tự ngữ pháp khẩu ngữ (chưa đánh giá thanh điệu âm thanh từ văn bản thuần).', nextTipVi: 'Bấm Chấm sâu AI để rà lỗi khẩu ngữ và lấy câu nói mẫu kèm Pinyin.', issues: [] }
      ],
      sentenceUpgrades: [],
      vocabTable: [],
      upgradedSample: '',
      upgradedSamplePy: '',
      upgradedSampleVi: '',
      strengths: ['Đã ghi nhận ' + hanziCount + ' chữ Hán cho phần thi HSKK.'],
      improvements: ['Dùng Chấm sâu AI hoặc Copy Prompt để nhận sửa lỗi khẩu ngữ & mẫu câu kèm Pinyin.'],
      verification: { totalChecked: 0, verifiedCount: 0, unverifiedCount: 0, advisoryCount: 0, groundingRatePct: 100, status: 'verified', sanityAdjustments: sanityAdjustments, sanityPassed: sanityAdjustments.length === 0 },
      source: 'deterministic',
      tierLabel: 'Tầng 1 · Định lượng HSKK 0ms (Zero-PII)',
      model: 'lp-hskk-deterministic-v1',
      fallbackReason: '',
      gradedAt: Date.now()
    };
  }

  function buildHskSpeakingCopyPrompt(payload) {
    var p = payload || {};
    var kws = Array.isArray(p.keyVocab) ? p.keyVocab.filter(Boolean) : [];
    return [
      'Hãy đóng vai Giám khảo HSKK (' + (p.level || 'Trung cấp') + ') chấm phần thi khẩu ngữ tiếng Trung theo thang 0–100 (4 tiêu chí mỗi mục 25 điểm).',
      'Đề bài: ' + (p.title || ''),
      p.promptZh ? ('Câu hỏi tiếng Trung: ' + p.promptZh) : '',
      p.promptVi ? ('Nghĩa tiếng Việt: ' + p.promptVi) : '',
      p.listenPassageZh ? ('Đoạn văn gốc (听后复述): ' + p.listenPassageZh) : '',
      kws.length ? ('Từ khóa gợi ý: ' + kws.join('、')) : '',
      '',
      '=== TRANSCRIPT BÀI NÓI CỦA TÔI ===',
      String(p.transcriptZh || p.transcript || '').trim() || '(Chưa nhập transcript)',
      '',
      '=== YÊU CẦU CHẤM CHI TIẾT ===',
      '1. Điểm 4 tiêu chí (/25 mỗi mục): Nội dung & Đầy đủ ý, Trôi chảy & Mạch lạc, Từ vựng HSKK, Ngữ pháp khẩu ngữ (lưu ý thanh điệu chưa chấm qua audio).',
      "2. Trích dẫn NGUYÊN VĂN cụm tiếng Trung cần sửa theo mẫu 'cụm gốc' -> 'cách nói tự nhiên' + giải thích bằng tiếng Việt.",
      '3. Đề xuất 4–6 cụm từ khẩu ngữ hay (kèm Pinyin + nghĩa Việt) và 1 câu trả lời mẫu HSKK hoàn chỉnh kèm Pinyin + dịch Việt.'
    ].filter(Boolean).join('\n');
  }

  async function evaluateHskSpeakingHybrid(payload, opts) {
    var p = payload || {};
    var o = opts || {};
    var localRep = buildDeterministicHskSpeakingReport(p);
    if (o.mode === 'local' || localRep.notRated) return localRep;

    var cfg = getConfig();
    var apiKey = String(o.apiKey !== undefined ? o.apiKey : (cfg.apiKey || '')).trim();
    var proxyUrl = String(o.proxyUrl !== undefined ? o.proxyUrl : (cfg.proxyUrl || '')).trim();
    var judgePasskey = String(o.judgePasskey !== undefined ? o.judgePasskey : (cfg.judgePasskey || '')).trim();
    var model = o.model || cfg.model;
    if (!apiKey && !canUseProxy(proxyUrl, judgePasskey)) {
      return Object.assign({}, localRep, {
        fallbackReason: 'Chưa cấu hình API Key cá nhân (BYOK) hoặc Passkey. Đang hiển thị kết quả chấm định lượng 0ms (Zero-PII).'
      });
    }

    var hanziCount = countHanziChars(localRep.sourceText);
    var sysPrompt = [
      'You are an Official HSKK (' + (p.level || 'Trung cấp') + ') Speaking Examiner grading a candidate Chinese transcript on a 0-100 scale (4 criteria, 25 points each: content, fluency, vocab, grammar).',
      'Note: Since only text transcript is provided (no audio), state clearly in grammar/summary that tones/pronunciation cannot be acoustically graded.',
      'ANTI-HALLUCINATION: Every evidenceQuote MUST be copied VERBATIM in Chinese characters from studentTranscript.',
      'Respond ONLY in valid JSON with exact keys:',
      '{"totalScore":80,"criteriaScores":{"content":20,"fluency":20,"vocab":20,"grammar":20},"summaryVi":"2 concise Vietnamese sentences","criteriaFeedback":{"content":"Vietnamese","fluency":"Vietnamese","vocab":"Vietnamese","grammar":"Vietnamese"},"nextBandTips":{"content":"1 Vietnamese tip","fluency":"...","vocab":"...","grammar":"..."},"criteriaIssues":{"content":[{"evidenceQuote":"原文句子","fix":"自然口语表达","reasonVi":"Vietnamese","howToFixVi":"Vietnamese"}],"fluency":[],"vocab":[],"grammar":[]},"sentenceUpgrades":[{"evidenceQuote":"原文句子","upgradedSentence":"地道口语句子","techniqueVi":"Vietnamese"}],"vocabTable":[{"word":"口语表达","pinyin":"kǒuyǔ biǎodá","pos":"(phrase)","band":"HSKK","meaningVi":"Vietnamese","replaceFrom":"简单词","exampleEn":"中文口语例句"}],"upgradedSample":"Natural HSKK sample answer in Chinese","upgradedSamplePy":"Full Pinyin with tone marks","upgradedSampleVi":"Full Vietnamese translation","strengths":["Vietnamese"],"improvements":["Vietnamese"]}'
    ].join(' ');

    var userPrompt = JSON.stringify({
      exam: 'HSKK_' + String(p.level || 'Trung cấp'),
      part: p.part || '',
      title: String(p.title || '').slice(0, 200),
      promptZh: String(p.promptZh || '').slice(0, 400),
      listenPassageZh: String(p.listenPassageZh || '').slice(0, 1200),
      keyVocab: Array.isArray(p.keyVocab) ? p.keyVocab.slice(0, 8) : [],
      studentTranscript: localRep.sourceText.slice(0, 3000)
    });

    try {
      var net = await callLlmJson({
        action: 'exam_grade',
        apiKey: apiKey,
        proxyUrl: proxyUrl,
        judgePasskey: judgePasskey,
        model: model,
        systemPrompt: sysPrompt,
        userPrompt: userPrompt,
        temperature: 0.25,
        maxOutputTokens: 3200,
        timeoutMs: 42000
      });
      var defs = localRep.criteria.map(function (c) {
        return { key: c.key, label: c.label, max: 25, fallbackScore: c.score, fallbackFb: c.feedbackVi, fallbackTip: c.nextTipVi };
      });
      return verifyUnifiedExamOutput(net.rawText, localRep.sourceText, {
        exam: 'hsk_speaking',
        skill: 'speaking',
        maxScore: 100,
        targetBandLabel: 'HSKK',
        defaultSummaryVi: localRep.summaryVi,
        criteriaDefs: defs,
        computeFinalScore: function (_parsed, criteria) {
          var sum = Math.round(criteria.reduce(function (a, c) { return a + c.score; }, 0));
          return Math.max(0, Math.min(100, sum));
        },
        applySanity: function (score, _criteria, adjs) {
          if (hanziCount < 8 && score > 40) {
            adjs.push({ criterion: 'HSKK 0–100', original: score, adjusted: 40, reasonVi: 'Transcript quá ngắn (' + hanziCount + ' chữ Hán < 8 chữ) → áp trần tối đa 40/100.' });
            return 40;
          }
          return score;
        },
        labelForScore: hskScoreLabel,
        source: net.tier,
        tierLabel: net.tierLabel,
        model: net.model,
        quota: net.quota
      });
    } catch (err) {
      return Object.assign({}, localRep, {
        source: 'deterministic_fallback',
        tierLabel: 'Tầng 1 · Dự phòng Định lượng 0ms',
        fallbackReason: formatFriendlyErrorVi(err)
      });
    }
  }

  var UNIFIED_PANELS = Object.create(null);
  var UNIFIED_UI_STATE = Object.create(null);

  function renderUnifiedPanelInner(panelId) {
    var entry = UNIFIED_PANELS[panelId];
    if (!entry || !entry.report) return '';
    var rep = entry.report;
    var opts = entry.opts || {};
    var ui = UNIFIED_UI_STATE[panelId] || { tab: (rep.criteria && rep.criteria[0] ? rep.criteria[0].key : 'upgrade'), compareMode: false };
    var activeTab = ui.tab || 'upgrade';
    var v = rep.verification || { totalChecked: 0, verifiedCount: 0, unverifiedCount: 0, groundingRatePct: 100, status: 'verified', sanityAdjustments: [] };
    var isOk = v.status === 'verified';
    var pillCls = isOk ? 'lp-v-pill-ok' : (v.status === 'partial_warning' ? 'lp-v-pill-warn' : 'lp-v-pill-danger');
    var groundText = v.totalChecked > 0
      ? ('Xác thực trích dẫn: ' + v.verifiedCount + '/' + v.totalChecked + ' (' + v.groundingRatePct + '%)')
      : 'Khớp nguyên văn 100%';
    var settingsHref = opts.settingsHref || '../../settings/index.html#sec-account';

    var fallbackBanner = rep.fallbackReason
      ? '<div class="lp-v-fallback-note" style="flex-wrap:wrap;justify-content:space-between;gap:8px;">'
        + '  <span style="display:inline-flex;align-items:center;gap:6px;flex:1;min-width:190px;">' + svgIcon('info', 13) + '<span>' + escHtml(rep.fallbackReason) + '</span></span>'
        + '  <span style="display:inline-flex;gap:6px;flex-wrap:wrap;">'
        + '    <a class="lp-u-btn" href="' + escHtml(settingsHref) + '">Cấu hình AI</a>'
        + (opts.onCopyPromptFn ? ('<button type="button" class="lp-u-btn" onclick="' + escHtml(opts.onCopyPromptFn) + '">Copy Prompt</button>') : '')
        + '  </span>'
        + '</div>'
      : '';

    var sanityBox = (Array.isArray(v.sanityAdjustments) && v.sanityAdjustments.length)
      ? '<div class="lp-v-sanity-box lp-v-sanity-capped"><div class="lp-v-sanity-title">' + svgIcon('sliders', 13) + '<span>Band Sanity Guard:</span></div><ul>'
        + v.sanityAdjustments.map(function (a) { return '<li><b>' + escHtml(a.criterion) + ':</b> ' + escHtml(a.original) + ' → <b>' + escHtml(a.adjusted) + '</b> — ' + escHtml(a.reasonVi) + '</li>'; }).join('')
        + '</ul></div>'
      : '';

    var heroHtml = ''
      + '<div class="lp-u-hero">'
      + '  <div class="lp-u-score-col">'
      + '    <div class="lp-u-kicker">ĐIỂM ƯỚC LƯỢNG</div>'
      + '    <div class="lp-u-score">' + escHtml(rep.scoreDisplay || '--') + '</div>'
      + '    <div class="lp-u-level">' + escHtml(rep.levelLabel || '') + '</div>'
      + '  </div>'
      + '  <div class="lp-u-meta-col">'
      + '    <div class="lp-u-badges">'
      + '      <span class="lp-v-tier-tag">' + svgIcon('shield-check', 12) + '<span>' + escHtml(rep.tierLabel || 'Kiểm định AI') + '</span></span>'
      + '      <span class="lp-v-pill ' + pillCls + '">' + escHtml(groundText) + '</span>'
      + '      <span class="lp-v-model-tag">' + escHtml(rep.model || '') + '</span>'
      + '    </div>'
      + '    <div class="lp-v-summary">' + escHtml(rep.summaryVi || '') + '</div>'
      + '    ' + sanityBox
      + '  </div>'
      + '</div>';

    if (rep.notRated) {
      return '<div class="lp-u-shell" id="lpUBox_' + escHtml(panelId) + '">' + fallbackBanner + heroHtml + '</div>';
    }

    var tabs = (rep.criteria || []).map(function (c) {
      return { key: c.key, label: c.label, badge: c.score + '/' + c.max };
    });
    tabs.push({ key: 'upgrade', label: 'Nâng cấp & Bài mẫu', badge: String((rep.vocabTable || []).length || 'Mẫu') });

    var tabsHtml = '<div class="lp-u-tabs" role="tablist">'
      + tabs.map(function (t) {
        var act = activeTab === t.key;
        return '<button type="button" role="tab" aria-selected="' + (act ? 'true' : 'false') + '" class="lp-u-tab' + (act ? ' active' : '') + '" data-lp-u-act="tab" data-lp-u-panel="' + escHtml(panelId) + '" data-lp-u-key="' + escHtml(t.key) + '">'
          + '<span>' + escHtml(t.label) + '</span>'
          + '<span class="lp-u-tab-sc">' + escHtml(t.badge) + '</span>'
          + '</button>';
      }).join('')
      + '</div>';

    var bodyHtml = '';
    if (activeTab === 'upgrade') {
      var sentsHtml = (rep.sentenceUpgrades || []).length
        ? '<div><b style="font-size:12.5px;">1. Nâng cấp câu yếu</b><div class="lp-v-items" style="margin-top:6px;">'
          + rep.sentenceUpgrades.map(function (su) {
            return '<div class="lp-v-item ' + (su.verified === false ? 'is-flagged' : '') + '">'
              + '<div class="lp-v-item-top"><div class="lp-v-diff"><span class="lp-v-orig">' + escHtml(su.evidenceQuote || '') + '</span><span class="lp-v-arrow">→</span><b class="lp-v-fix">' + escHtml(su.upgradedSentence || '') + '</b></div>' + renderQuoteBadgeHtml(su) + '</div>'
              + (su.techniqueVi ? '<div class="lp-v-note">' + escHtml(su.techniqueVi) + '</div>' : '')
              + '</div>';
          }).join('') + '</div></div>'
        : '';

      var vocabHtml = (rep.vocabTable || []).length
        ? '<div><b style="font-size:12.5px;">2. Từ vựng &amp; Cấu trúc gợi ý (Lưu SRS)</b><div class="lp-u-vocab-grid" style="margin-top:6px;">'
          + rep.vocabTable.map(function (vb, idx) {
            return '<div class="lp-u-vocab-card">'
              + '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;">'
              + '  <div><b style="font-size:13.5px;">' + escHtml(vb.word) + '</b>' + (vb.pinyin ? ' <span style="color:var(--primary,#10b981);">(' + escHtml(vb.pinyin) + ')</span>' : '') + (vb.pos ? ' <span style="opacity:0.75;">' + escHtml(vb.pos) + '</span>' : '') + '</div>'
              + '  <button type="button" class="lp-u-btn" data-lp-u-act="save-vocab" data-lp-u-panel="' + escHtml(panelId) + '" data-lp-u-idx="' + idx + '">+ Lưu SRS</button>'
              + '</div>'
              + (vb.meaningVi ? '<div>' + escHtml(vb.meaningVi) + '</div>' : '')
              + (vb.replaceFrom ? '<div style="opacity:0.75;">Thay cho: “' + escHtml(vb.replaceFrom) + '”</div>' : '')
              + (vb.exampleEn ? '<div style="font-style:italic;opacity:0.85;">“' + escHtml(vb.exampleEn) + '”</div>' : '')
              + '</div>';
          }).join('') + '</div></div>'
        : '';

      var sampleHtml = rep.upgradedSample
        ? '<div>'
          + '<div class="lp-u-panel-head" style="margin-bottom:6px;">'
          + '  <b style="font-size:12.5px;">3. Bài mẫu nâng cấp chuẩn mực</b>'
          + '  <div style="display:flex;gap:6px;flex-wrap:wrap;">'
          + '    <button type="button" class="lp-u-btn' + (ui.compareMode ? ' is-active' : '') + '" data-lp-u-act="toggle-compare" data-lp-u-panel="' + escHtml(panelId) + '">' + (ui.compareMode ? 'Xem bài mẫu' : 'So sánh Gốc ↔ Nâng cấp') + '</button>'
          + '    <button type="button" class="lp-u-btn" data-lp-u-act="copy-sample" data-lp-u-panel="' + escHtml(panelId) + '">' + svgIcon('copy', 13) + '<span>Sao chép</span></button>'
          + (opts.canSpeak !== false ? ('<button type="button" class="lp-u-btn" data-lp-u-act="speak-sample" data-lp-u-panel="' + escHtml(panelId) + '">' + svgIcon('volume', 13) + '<span>Nghe mẫu</span></button>') : '')
          + '  </div>'
          + '</div>'
          + (ui.compareMode
            ? '<div class="lp-u-compare">'
              + '<div class="lp-u-compare-col"><b style="display:block;font-size:11px;margin-bottom:4px;opacity:0.75;">BÀI CỦA BẠN</b>' + escHtml(rep.sourceText || '') + '</div>'
              + '<div class="lp-u-compare-col is-up"><b style="display:block;font-size:11px;margin-bottom:4px;color:var(--primary,#10b981);">BÀI MẪU NÂNG CẤP</b>' + escHtml(rep.upgradedSample) + (rep.upgradedSamplePy ? ('\n\nPinyin: ' + escHtml(rep.upgradedSamplePy)) : '') + (rep.upgradedSampleVi ? ('\n\nDịch Việt: ' + escHtml(rep.upgradedSampleVi)) : '') + '</div>'
              + '</div>'
            : '<div class="lp-u-sample-box">' + escHtml(rep.upgradedSample)
              + (rep.upgradedSamplePy ? ('<div style="margin-top:8px;font-size:12.5px;color:var(--primary,#10b981);"><b>Pinyin:</b> ' + escHtml(rep.upgradedSamplePy) + '</div>') : '')
              + (rep.upgradedSampleVi ? ('<div style="margin-top:6px;font-size:12.5px;opacity:0.82;"><b>Dịch nghĩa:</b> ' + escHtml(rep.upgradedSampleVi) + '</div>') : '')
              + '</div>')
          + '</div>'
        : '';

      bodyHtml = '<div class="lp-u-panel">'
        + ((sentsHtml || vocabHtml || sampleHtml) ? (sentsHtml + vocabHtml + sampleHtml) : '<div class="lp-v-summary">Bấm <b>Chấm sâu AI</b> để nhận phân tích nâng cấp từng câu yếu, từ vựng chuyên sâu và bài mẫu hoàn chỉnh.</div>')
        + '</div>';
    } else {
      var curCrit = (rep.criteria || []).filter(function (c) { return c.key === activeTab; })[0] || (rep.criteria || [])[0];
      if (curCrit) {
        var issHtml = (curCrit.issues && curCrit.issues.length)
          ? '<div class="lp-v-items">' + curCrit.issues.map(function (it) {
              return '<div class="lp-v-item ' + (it.verified === false ? 'is-flagged' : '') + '">'
                + '<div class="lp-v-item-top"><div class="lp-v-diff"><span class="lp-v-orig">' + escHtml(it.evidenceQuote || '') + '</span>' + (it.fix ? '<span class="lp-v-arrow">→</span><b class="lp-v-fix">' + escHtml(it.fix) + '</b>' : '') + '</div>' + renderQuoteBadgeHtml(it) + '</div>'
                + (it.reasonVi ? '<div class="lp-v-note">' + escHtml(it.reasonVi) + '</div>' : '')
                + (it.howToFixVi ? '<div class="lp-v-note"><b>Cách sửa:</b> ' + escHtml(it.howToFixVi) + '</div>' : '')
                + '</div>';
            }).join('') + '</div>'
          : '<div class="lp-v-note">Chưa phát hiện lỗi trích xuất ở tiêu chí này — giữ vững cấu trúc hiện tại.</div>';

        bodyHtml = '<div class="lp-u-panel">'
          + '<div class="lp-u-panel-head"><h4>' + escHtml(curCrit.label) + '</h4><span class="lp-v-pill lp-v-pill-ok">' + escHtml(curCrit.score + '/' + curCrit.max) + '</span></div>'
          + (curCrit.feedbackVi ? '<div style="font-size:13px;line-height:1.55;">' + escHtml(curCrit.feedbackVi) + '</div>' : '')
          + issHtml
          + (curCrit.nextTipVi ? '<div class="lp-u-tip"><b>Mẹo tăng điểm:</b> ' + escHtml(curCrit.nextTipVi) + '</div>' : '')
          + '</div>';
      }
    }

    return '<div class="lp-u-shell" id="lpUBox_' + escHtml(panelId) + '">' + fallbackBanner + heroHtml + tabsHtml + bodyHtml + '</div>';
  }

  var unifiedDelegationBound = false;
  function ensureUnifiedClickDelegation() {
    if (unifiedDelegationBound || typeof document === 'undefined' || !document.addEventListener) return;
    unifiedDelegationBound = true;
    document.addEventListener('click', function (ev) {
      var btn = ev && ev.target && ev.target.closest ? ev.target.closest('[data-lp-u-act]') : null;
      if (!btn) return;
      var act = btn.getAttribute('data-lp-u-act') || '';
      var panelId = btn.getAttribute('data-lp-u-panel') || '';
      if (!panelId) return;
      if (act === 'tab') {
        _switchUnifiedTab(panelId, btn.getAttribute('data-lp-u-key') || '');
      } else if (act === 'save-vocab') {
        _saveUnifiedVocab(panelId, Number(btn.getAttribute('data-lp-u-idx')), btn);
      } else if (act === 'toggle-compare') {
        _toggleUnifiedCompare(panelId);
      } else if (act === 'copy-sample') {
        _copyUnifiedSample(panelId);
      } else if (act === 'speak-sample') {
        _speakUnifiedText(panelId);
      }
    });
  }

  function renderUnifiedExamReportHtml(report, opts) {
    if (!report) return '';
    ensureUnifiedClickDelegation();
    var o = opts || {};
    var panelId = String(o.panelId || ('u_' + (report.exam || 'exam')));
    UNIFIED_PANELS[panelId] = { report: report, opts: o };
    if (!UNIFIED_UI_STATE[panelId] || o.defaultTab) {
      var firstWithIssues = (report.criteria || []).find(function (c) { return c.issues && c.issues.length; });
      UNIFIED_UI_STATE[panelId] = {
        tab: o.defaultTab || (firstWithIssues ? firstWithIssues.key : ((report.criteria && report.criteria[0]) ? report.criteria[0].key : 'upgrade')),
        compareMode: Boolean(UNIFIED_UI_STATE[panelId] && UNIFIED_UI_STATE[panelId].compareMode)
      };
    } else if (o.resetTab) {
      var firstIss = (report.criteria || []).find(function (c) { return c.issues && c.issues.length; });
      UNIFIED_UI_STATE[panelId].tab = firstIss ? firstIss.key : ((report.criteria && report.criteria[0]) ? report.criteria[0].key : 'upgrade');
    }
    return renderUnifiedPanelInner(panelId);
  }

  function _switchUnifiedTab(panelId, tabKey) {
    if (!UNIFIED_UI_STATE[panelId]) UNIFIED_UI_STATE[panelId] = { tab: tabKey, compareMode: false };
    UNIFIED_UI_STATE[panelId].tab = tabKey;
    var el = typeof document !== 'undefined' ? document.getElementById('lpUBox_' + panelId) : null;
    if (el && el.parentNode) el.outerHTML = renderUnifiedPanelInner(panelId);
  }

  function _toggleUnifiedCompare(panelId) {
    if (!UNIFIED_UI_STATE[panelId]) UNIFIED_UI_STATE[panelId] = { tab: 'upgrade', compareMode: false };
    UNIFIED_UI_STATE[panelId].compareMode = !UNIFIED_UI_STATE[panelId].compareMode;
    var el = typeof document !== 'undefined' ? document.getElementById('lpUBox_' + panelId) : null;
    if (el && el.parentNode) el.outerHTML = renderUnifiedPanelInner(panelId);
  }

  function _copyUnifiedSample(panelId) {
    var entry = UNIFIED_PANELS[panelId];
    var txt = entry && entry.report && entry.report.upgradedSample ? String(entry.report.upgradedSample).trim() : '';
    if (!txt || typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(txt).then(function () {
      if (typeof window !== 'undefined' && window.S4UI && window.S4UI.toast) {
        window.S4UI.toast('success', 'Đã sao chép bài mẫu nâng cấp vào bộ nhớ tạm.');
      }
    }).catch(function () {});
  }

  function _speakUnifiedText(panelId) {
    var entry = UNIFIED_PANELS[panelId];
    var txt = entry && entry.report && entry.report.upgradedSample ? String(entry.report.upgradedSample).trim() : '';
    if (!txt) return;
    if (entry.opts && typeof entry.opts.onSpeak === 'function') {
      entry.opts.onSpeak(txt);
      return;
    }
    if (typeof window !== 'undefined' && window.S4UI && window.S4UI.speakEnglish && entry.report.exam === 'toeic_sw') {
      window.S4UI.speakEnglish(txt);
      return;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(txt);
        u.lang = entry.report.exam === 'toeic_sw' ? 'en-US' : 'zh-CN';
        window.speechSynthesis.speak(u);
      } catch (_) {}
    }
  }

  function _saveUnifiedVocab(panelId, idx, btnEl) {
    var entry = UNIFIED_PANELS[panelId];
    var item = entry && entry.report && Array.isArray(entry.report.vocabTable) ? entry.report.vocabTable[idx] : null;
    if (!item || !item.word) return;
    var isHsk = entry.report.exam === 'hsk_writing' || entry.report.exam === 'hsk_speaking';
    var collector = typeof window !== 'undefined' ? window.LPVocabCollector : null;
    if (collector && typeof collector.saveWord === 'function') {
      var saved = collector.saveWord({
        term: item.word,
        phonetic: item.pinyin || '',
        pinyin: item.pinyin || '',
        lang: isHsk ? 'zh' : 'en',
        targetCourse: isHsk ? 'hsk' : 'toeic',
        pos: item.pos || '',
        meaningVi: item.meaningVi || '',
        contextSentence: item.exampleEn || '',
        source: isHsk ? 'HSK AI Grader' : 'TOEIC SW AI Grader'
      });
      if (saved && btnEl) {
        btnEl.classList.add('is-saved');
        btnEl.textContent = 'Đã lưu SRS';
      }
      if (typeof window !== 'undefined' && window.S4UI && window.S4UI.toast) {
        window.S4UI.toast(saved ? 'success' : 'warn', saved ? ('Đã lưu “' + item.word + '” vào kho SRS.') : 'Không thể lưu từ này.');
      }
    } else if (typeof window !== 'undefined' && window.S4UI && window.S4UI.toast) {
      window.S4UI.toast('warn', 'Kho từ vựng SRS chưa sẵn sàng trên trang này.');
    }
  }

    return {
      buildDeterministicToeicSwReport: buildDeterministicToeicSwReport,
      buildToeicSwCopyPrompt: buildToeicSwCopyPrompt,
      evaluateToeicSwHybrid: evaluateToeicSwHybrid,
      buildDeterministicHskWritingReport: buildDeterministicHskWritingReport,
      buildHskWritingCopyPrompt: buildHskWritingCopyPrompt,
      evaluateHskWritingHybrid: evaluateHskWritingHybrid,
      buildDeterministicHskSpeakingReport: buildDeterministicHskSpeakingReport,
      buildHskSpeakingCopyPrompt: buildHskSpeakingCopyPrompt,
      evaluateHskSpeakingHybrid: evaluateHskSpeakingHybrid,
      renderUnifiedExamReportHtml: renderUnifiedExamReportHtml,
      _switchUnifiedTab: _switchUnifiedTab,
      _toggleUnifiedCompare: _toggleUnifiedCompare,
      _copyUnifiedSample: _copyUnifiedSample,
      _speakUnifiedText: _speakUnifiedText,
      _saveUnifiedVocab: _saveUnifiedVocab
    };
  });
});
