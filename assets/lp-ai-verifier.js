/**
 * LinguaPath AI Output Verification Layer (LPAIVerifier) — Core Facade v2.3.0
 * 3-Tier Hybrid Architecture (Zero-PII / Local-First):
 *   - Core (this file): Config, Fail-Closed Proxy, Quota/Token Budget, LLM transport,
 *     JSON repair, Quote-Grounding, shared UI helpers, and submodule registry.
 *   - Optional submodules (loaded per page in browser; auto-required on Node.js):
 *       assets/lp-ai-ielts.js          (IELTS Writing & Speaking rubric/graders/HTML)
 *       assets/lp-ai-writing-sample.js (Simon Band 8.0-8.5 sample generator & LRU 30)
 *       assets/lp-ai-exams.js          (TOEIC SW, HSK Writing 5-6, HSKK graders/HTML)
 *
 * Pure Vanilla JS, zero external dependencies, UMD-compatible (Browser + Node.js).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    var api = factory();
    var subModules = ['./lp-ai-ielts.js', './lp-ai-writing-sample.js', './lp-ai-exams.js'];
    for (var i = 0; i < subModules.length; i++) {
      var rel = subModules[i];
      var registerMod = null;
      try {
        registerMod = require(rel);
      } catch (err) {
        if (!err || err.code !== 'MODULE_NOT_FOUND') throw err;
      }
      if (typeof registerMod === 'function') registerMod(api);
    }
    module.exports = api;
  } else {
    root.LPAIVerifier = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var STORAGE_KEYS = {
    apiKey: 'lp_speaking_gemini_key_v1',
    proxyUrl: 'lp_ai_proxy_url_v1',
    judgePasskey: 'lp_ai_judge_passkey_v1',
    model: 'lp_ai_verifier_model_v1',
    baseUrl: 'lp_ai_base_url_v1',
    quotaCache: 'lp_ai_quota_cache_v1',
    byokUsage: 'lp_ai_byok_usage_v1',
    byokDailyTokenBudget: 'lp_ai_byok_daily_tokens_v1'
  };
  var DEFAULT_WRITING_TOKENS_AVG = 4800;
  var DEFAULT_SAMPLE_TOKENS_AVG = 2400;
  var DEFAULT_PROXY_DAILY_NEURONS = 10000;
  var DEFAULT_PROXY_DAILY_TOKENS_REF = 184615;

  var DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';
  var DEFAULT_OPENAI_MODEL = 'gpt-4o-mini';
  var GEMINI_FALLBACK_CHAIN = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-3.5-flash-lite'];
  var MODEL_PRESETS = [
    { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Mặc định)', provider: 'gemini' },
    { id: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash-Lite (Nhanh)', provider: 'gemini' },
    { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro (Chuyên sâu)', provider: 'gemini' },
    { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite', provider: 'gemini' },
    { id: 'gpt-4o-mini', label: 'GPT-4o Mini (OpenAI / OpenRouter)', provider: 'openai' },
    { id: 'gpt-4.1-mini', label: 'GPT-4.1 Mini (OpenAI / OpenRouter)', provider: 'openai' }
  ];
  var DEFAULT_PROXY_URL = 'https://linguapath-ai-proxy.hoangtheanh398.workers.dev';

  function normalizeProxyUrl(url) {
    return String(url || '').trim().replace(/\/+$/, '');
  }

  function isSafeAiBaseUrl(url) {
    var s = String(url || '').trim();
    if (!s) return false;
    return /^https:\/\//i.test(s) || /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/i.test(s);
  }

  function canUseProxy(proxyUrl, judgePasskey) {
    var cleanUrl = normalizeProxyUrl(proxyUrl);
    if (!cleanUrl) return false;
    if (String(judgePasskey || '').trim()) return true;
    return cleanUrl !== normalizeProxyUrl(DEFAULT_PROXY_URL);
  }


  function stripThinkingTags(rawText) {
    return String(rawText || '')
      .replace(/<(?:think|thought)>[\s\S]*?<\/(?:think|thought)>/gi, '')
      .trim();
  }

  function cleanSummaryVi(rawText) {
    return String(rawText || '')
      .replace(/^\s*(?:Sentence|Câu)\s*1\s*[:.\-\u2013]\s*/i, '')
      .replace(/\s*(?:Sentence|Câu)\s*2\s*[:.\-\u2013]\s*/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeForMatch(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[\u2018\u2019\u201A\u2032`]/g, "'")
      .replace(/[\u201C\u201D\u201E]/g, '"')
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/[^a-z0-9'\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function tokenizeNorm(text) {
    var norm = normalizeForMatch(text);
    return norm ? norm.split(' ').filter(Boolean) : [];
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    var prev = new Array(b.length + 1);
    var curr = new Array(b.length + 1);
    for (var j = 0; j <= b.length; j++) prev[j] = j;
    for (var i = 1; i <= a.length; i++) {
      curr[0] = i;
      for (var k = 1; k <= b.length; k++) {
        var cost = a.charCodeAt(i - 1) === b.charCodeAt(k - 1) ? 0 : 1;
        curr[k] = Math.min(prev[k] + 1, curr[k - 1] + 1, prev[k - 1] + cost);
      }
      var tmp = prev; prev = curr; curr = tmp;
    }
    return prev[b.length];
  }

  function isAdvisoryLabel(quote) {
    var s = String(quote || '').trim();
    if (!s) return true;
    return /^\(.*\)$/.test(s) || /^(gợi ý|thiếu|chưa dùng|general|n\/a|none|missing)/i.test(s);
  }

  /**
   * Anti-Hallucination Quote Grounding & Exact Offset Locator.
   * Verifies whether a quoted phrase exists in the learner's essay/transcript and returns { start, end }.
   */
  function extractTokensWithOffsets(sourceText) {
    var src = String(sourceText || '');
    var rx = /[A-Za-z0-9]+(?:['\u2018\u2019\u2032`-][A-Za-z0-9]+)*/g;
    var tokens = [];
    var m;
    while ((m = rx.exec(src)) !== null) {
      tokens.push({
        raw: m[0],
        norm: m[0].toLowerCase().replace(/[\u2018\u2019\u2032`]/g, "'").replace(/[\u2013\u2014]/g, '-'),
        start: m.index,
        end: m.index + m[0].length
      });
    }
    return tokens;
  }

  function locateQuoteInSource(quote, sourceText) {
    var rawQuote = String(quote || '').trim().replace(/^["'\u201C\u2018]+|["'\u201D\u2019]+$/g, '').trim();
    if (isAdvisoryLabel(rawQuote)) {
      return {
        quote: rawQuote,
        verified: true,
        isAdvisory: true,
        matchType: 'advisory',
        similarity: 1.0,
        matchedSpan: '',
        start: -1,
        end: -1
      };
    }

    var srcStr = String(sourceText || '');
    if (!srcStr.trim() || !rawQuote) {
      return {
        quote: rawQuote,
        verified: false,
        isAdvisory: false,
        matchType: 'unverified_hallucination',
        similarity: 0,
        matchedSpan: '',
        start: -1,
        end: -1
      };
    }

    // 1. Direct case-insensitive substring match with exact offsets
    var lowerSrc = srcStr.toLowerCase();
    var lowerQ = rawQuote.toLowerCase();
    var directIdx = lowerQ.length >= 2 ? lowerSrc.indexOf(lowerQ) : -1;
    if (directIdx !== -1) {
      var prevCh = directIdx > 0 ? lowerSrc.charAt(directIdx - 1) : '';
      var nextCh = directIdx + rawQuote.length < lowerSrc.length ? lowerSrc.charAt(directIdx + rawQuote.length) : '';
      var qStartsWord = /[a-z0-9]/.test(lowerQ.charAt(0));
      var qEndsWord = /[a-z0-9]/.test(lowerQ.charAt(lowerQ.length - 1));
      var boundaryOk = (!qStartsWord || !/[a-z0-9]/.test(prevCh)) && (!qEndsWord || !/[a-z0-9]/.test(nextCh));
      if (boundaryOk) {
        return {
          quote: rawQuote,
          verified: true,
          isAdvisory: false,
          matchType: 'exact',
          similarity: 1.0,
          matchedSpan: srcStr.slice(directIdx, directIdx + rawQuote.length),
          start: directIdx,
          end: directIdx + rawQuote.length
        };
      }
    }

    // 1b. CJK (Hanzi) punctuation-insensitive match & fuzzy window
    if (/[\u4e00-\u9fff\u3400-\u4dbf]/.test(rawQuote)) {
      var cjkMap = [];
      var srcCompact = '';
      for (var ci = 0; ci < srcStr.length; ci++) {
        var ch = srcStr.charAt(ci);
        if (/[\u4e00-\u9fff\u3400-\u4dbfA-Za-z0-9]/.test(ch)) {
          cjkMap.push(ci);
          srcCompact += ch.toLowerCase();
        }
      }
      var qCompact = rawQuote.replace(/[^\u4e00-\u9fff\u3400-\u4dbfA-Za-z0-9]/g, '').toLowerCase();
      if (qCompact.length >= 2 && srcCompact.length >= qCompact.length) {
        var cjkIdx = srcCompact.indexOf(qCompact);
        if (cjkIdx !== -1) {
          var sOffCjk = cjkMap[cjkIdx];
          var eOffCjk = cjkMap[cjkIdx + qCompact.length - 1] + 1;
          return {
            quote: rawQuote,
            verified: true,
            isAdvisory: false,
            matchType: 'exact',
            similarity: 1.0,
            matchedSpan: srcStr.slice(sOffCjk, eOffCjk),
            start: sOffCjk,
            end: eOffCjk
          };
        }
        if (qCompact.length >= 4) {
          var bestCjkSim = 0;
          var bestCjkStart = -1;
          var bestCjkEnd = -1;
          for (var cs = 0; cs <= srcCompact.length - qCompact.length; cs++) {
            var win = srcCompact.slice(cs, cs + qCompact.length);
            var cjkSim = 1 - (levenshtein(qCompact, win) / qCompact.length);
            if (cjkSim > bestCjkSim) {
              bestCjkSim = cjkSim;
              bestCjkStart = cjkMap[cs];
              bestCjkEnd = cjkMap[cs + qCompact.length - 1] + 1;
            }
          }
          if (bestCjkSim >= 0.85 && bestCjkStart !== -1) {
            return {
              quote: rawQuote,
              verified: true,
              isAdvisory: false,
              matchType: 'fuzzy',
              similarity: Math.round(bestCjkSim * 100) / 100,
              matchedSpan: srcStr.slice(bestCjkStart, bestCjkEnd),
              start: bestCjkStart,
              end: bestCjkEnd
            };
          }
        }
      }
      return {
        quote: rawQuote,
        verified: false,
        isAdvisory: false,
        matchType: 'unverified_hallucination',
        similarity: 0,
        matchedSpan: '',
        start: -1,
        end: -1
      };
    }

    var normSrc = normalizeForMatch(srcStr);
    var normQ = normalizeForMatch(rawQuote);
    var qTokens = tokenizeNorm(rawQuote);
    var srcTokens = extractTokensWithOffsets(srcStr);
    if (!normSrc || !normQ || !qTokens.length || !srcTokens.length) {
      return {
        quote: rawQuote,
        verified: false,
        isAdvisory: false,
        matchType: 'unverified_hallucination',
        similarity: 0,
        matchedSpan: '',
        start: -1,
        end: -1
      };
    }

    // 2. Token-offset normalized exact sequence match
    if (srcTokens.length >= qTokens.length) {
      for (var ti = 0; ti <= srcTokens.length - qTokens.length; ti++) {
        var seqOk = true;
        for (var tj = 0; tj < qTokens.length; tj++) {
          if (srcTokens[ti + tj].norm !== qTokens[tj]) {
            seqOk = false;
            break;
          }
        }
        if (seqOk) {
          var sOff = srcTokens[ti].start;
          var eOff = srcTokens[ti + qTokens.length - 1].end;
          return {
            quote: rawQuote,
            verified: true,
            isAdvisory: false,
            matchType: 'exact',
            similarity: 1.0,
            matchedSpan: srcStr.slice(sOff, eOff),
            start: sOff,
            end: eOff
          };
        }
      }
    }

    // 3. Single-token near-exact match (for minor typo/stem normalization, >= 0.88 similarity)
    if (qTokens.length === 1) {
      var bestSingle = 0;
      var bestTok = null;
      var qt = qTokens[0];
      for (var s = 0; s < srcTokens.length; s++) {
        var st = srcTokens[s].norm;
        var maxLen = Math.max(qt.length, st.length);
        if (!maxLen) continue;
        var sim = 1 - (levenshtein(qt, st) / maxLen);
        if (sim > bestSingle) {
          bestSingle = sim;
          bestTok = srcTokens[s];
        }
      }
      var okSingle = bestSingle >= 0.88 && bestTok;
      return {
        quote: rawQuote,
        verified: Boolean(okSingle),
        isAdvisory: false,
        matchType: okSingle ? 'fuzzy' : 'unverified_hallucination',
        similarity: Math.round(bestSingle * 100) / 100,
        matchedSpan: okSingle ? srcStr.slice(bestTok.start, bestTok.end) : '',
        start: okSingle ? bestTok.start : -1,
        end: okSingle ? bestTok.end : -1
      };
    }

    // 4. Multi-token sliding window similarity (>= 0.88 threshold)
    var bestSim = 0;
    var bestStart = -1;
    var bestEnd = -1;
    var winSizes = [qTokens.length];
    if (qTokens.length > 2) winSizes.push(qTokens.length - 1);
    if (qTokens.length + 1 <= srcTokens.length) winSizes.push(qTokens.length + 1);

    for (var wIdx = 0; wIdx < winSizes.length; wIdx++) {
      var wSize = winSizes[wIdx];
      if (wSize <= 0 || wSize > srcTokens.length) continue;
      for (var start = 0; start <= srcTokens.length - wSize; start++) {
        var slice = srcTokens.slice(start, start + wSize);
        var freq = {};
        for (var a = 0; a < slice.length; a++) freq[slice[a].norm] = (freq[slice[a].norm] || 0) + 1;
        var hits = 0;
        for (var b = 0; b < qTokens.length; b++) {
          var tok = qTokens[b];
          if (freq[tok] > 0) {
            hits++;
            freq[tok]--;
          }
        }
        var dice = (2 * hits) / (qTokens.length + slice.length);
        var simScore = dice;
        if (dice >= 0.5) {
          var candStr = slice.map(function (item) { return item.norm; }).join(' ');
          var maxC = Math.max(normQ.length, candStr.length);
          var charSim = maxC ? (1 - levenshtein(normQ, candStr) / maxC) : 0;
          simScore = Math.max(dice, charSim);
        }
        if (simScore > bestSim) {
          bestSim = simScore;
          bestStart = slice[0].start;
          bestEnd = slice[slice.length - 1].end;
        }
      }
    }

    var verified = bestSim >= 0.88 && bestStart !== -1;
    return {
      quote: rawQuote,
      verified: verified,
      isAdvisory: false,
      matchType: verified ? 'fuzzy' : 'unverified_hallucination',
      similarity: Math.round(bestSim * 100) / 100,
      matchedSpan: verified ? srcStr.slice(bestStart, bestEnd) : '',
      start: verified ? bestStart : -1,
      end: verified ? bestEnd : -1
    };
  }

  function verifyQuoteInSource(quote, sourceText) {
    return locateQuoteInSource(quote, sourceText);
  }


  function isPhraseAlreadyInEssay(phrase, sourceText) {
    var p = String(phrase || '').trim();
    if (!p || !sourceText) return false;
    var normPhrase = normalizeForMatch(p);
    var normEssay = normalizeForMatch(sourceText);
    if (!normPhrase || !normEssay) return false;
    var escaped = normPhrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp('(?:^|\\s)' + escaped + '(?:\\s|$)', 'i').test(normEssay)) {
      return true;
    }
    var chk = locateQuoteInSource(p, sourceText);
    return Boolean(chk && chk.verified && (chk.matchType === 'exact' || chk.matchType === 'normalized_punct'));
  }

  function normalizeGeminiModel(rawModel) {
    var m = String(rawModel || '').trim().replace(/^models\//i, '');
    if (!m) return DEFAULT_GEMINI_MODEL;
    if (/^[a-zA-Z0-9._:/-]{2,80}$/.test(m)) return m;
    return DEFAULT_GEMINI_MODEL;
  }

  // Config helpers (safe in both Browser & Node)
  function getConfig() {
    var cfg = { apiKey: '', proxyUrl: DEFAULT_PROXY_URL, judgePasskey: '', model: DEFAULT_GEMINI_MODEL, baseUrl: '', byokDailyTokenBudget: 0 };
    try {
      if (typeof localStorage !== 'undefined') {
        cfg.apiKey = String(localStorage.getItem(STORAGE_KEYS.apiKey) || '').trim();
        var storedProxy = localStorage.getItem(STORAGE_KEYS.proxyUrl);
        cfg.proxyUrl = storedProxy !== null ? String(storedProxy).trim() : DEFAULT_PROXY_URL;
        cfg.judgePasskey = String(localStorage.getItem(STORAGE_KEYS.judgePasskey) || '').trim();
        var rawM = String(localStorage.getItem(STORAGE_KEYS.model) || '').trim();
        cfg.model = normalizeGeminiModel(rawM);
        var rawBase = String(localStorage.getItem(STORAGE_KEYS.baseUrl) || '').trim();
        cfg.baseUrl = isSafeAiBaseUrl(rawBase) ? normalizeProxyUrl(rawBase) : '';
        var rawByokBudget = Number(String(localStorage.getItem(STORAGE_KEYS.byokDailyTokenBudget) || '').trim());
        cfg.byokDailyTokenBudget = (Number.isFinite(rawByokBudget) && rawByokBudget >= 1000) ? Math.round(rawByokBudget) : 0;
      }
    } catch (e) {}
    return cfg;
  }

  function saveConfig(partial) {
    try {
      if (typeof localStorage === 'undefined' || !partial) return;
      if (partial.apiKey !== undefined) {
        if (partial.apiKey) localStorage.setItem(STORAGE_KEYS.apiKey, String(partial.apiKey).trim());
        else localStorage.removeItem(STORAGE_KEYS.apiKey);
      }
      if (partial.proxyUrl !== undefined) {
        if (partial.proxyUrl) localStorage.setItem(STORAGE_KEYS.proxyUrl, String(partial.proxyUrl).trim());
        else localStorage.removeItem(STORAGE_KEYS.proxyUrl);
      }
      if (partial.judgePasskey !== undefined) {
        if (partial.judgePasskey) localStorage.setItem(STORAGE_KEYS.judgePasskey, String(partial.judgePasskey).trim());
        else localStorage.removeItem(STORAGE_KEYS.judgePasskey);
      }
      if (partial.model !== undefined) {
        var cleanModel = String(partial.model || '').trim();
        if (cleanModel) localStorage.setItem(STORAGE_KEYS.model, normalizeGeminiModel(cleanModel));
        else localStorage.removeItem(STORAGE_KEYS.model);
      }
      if (partial.baseUrl !== undefined) {
        var cleanBase = String(partial.baseUrl || '').trim();
        if (cleanBase && isSafeAiBaseUrl(cleanBase)) localStorage.setItem(STORAGE_KEYS.baseUrl, normalizeProxyUrl(cleanBase));
        else localStorage.removeItem(STORAGE_KEYS.baseUrl);
      }
      if (partial.byokDailyTokenBudget !== undefined) {
        var bNum = Number(String(partial.byokDailyTokenBudget || '').trim());
        if (Number.isFinite(bNum) && bNum >= 1000) {
          localStorage.setItem(STORAGE_KEYS.byokDailyTokenBudget, String(Math.round(bNum)));
        } else {
          localStorage.removeItem(STORAGE_KEYS.byokDailyTokenBudget);
        }
      }
    } catch (e) {}
  }

  function getAiConnectionMode(cfgOverride) {
    var cfg = cfgOverride || getConfig();
    var hasKey = Boolean(String(cfg.apiKey || '').trim());
    var hasProxy = canUseProxy(cfg.proxyUrl, cfg.judgePasskey);
    if (hasKey) {
      return {
        mode: 'byok',
        labelVi: 'BYOK · Không giới hạn',
        detailVi: 'Đang dùng API Key cá nhân lưu trên thiết bị (' + (cfg.model || DEFAULT_GEMINI_MODEL) + ').',
        canCallAi: true
      };
    }
    if (hasProxy) {
      return {
        mode: 'proxy',
        labelVi: 'Proxy Cá nhân',
        detailVi: 'Kết nối qua Proxy AI riêng đã xác thực Passkey.',
        canCallAi: true
      };
    }
    return {
      mode: 'offline',
      labelVi: 'Offline 0ms · Zero-PII',
      detailVi: 'Đang chấm định lượng 0ms trên thiết bị. Dán API Key cá nhân (BYOK) hoặc Passkey trong Cài đặt để bật chấm sâu AI.',
      canCallAi: false
    };
  }

  function formatFriendlyErrorVi(err) {
    if (!err) return 'Không thể kết nối AI lúc này, đang dùng kết quả chấm định lượng 0ms trên thiết bị.';
    var raw = typeof err === 'string' ? err : String(err.message || err.code || '');
    var status = typeof err === 'object' && err.status ? Number(err.status) : 0;
    var code = typeof err === 'object' && err.code ? String(err.code) : '';
    if (code === 'PASSKEY_REQUIRED' || status === 403 || /PASSKEY_REQUIRED|Personal AI Passkey/i.test(raw)) {
      return 'Proxy AI riêng đang bật khóa Passkey (Zero-PII). Hãy nhập API Key cá nhân (BYOK) hoặc Passkey trong Cài đặt AI để bật chấm sâu AI.';
    }
    if (raw === 'NO_KEY_OR_PROXY' || raw === 'NO_PROXY_CONFIGURED') {
      return 'Chưa cấu hình API Key cá nhân (BYOK) hoặc Passkey. Đang dùng kết quả chấm định lượng 0ms trên thiết bị (Zero-PII).';
    }
    if (status === 401 || /API_KEY_INVALID|API key not valid|incorrect api key|invalid_api_key/i.test(raw)) {
      return 'API Key không hợp lệ hoặc đã hết hạn. Vui lòng kiểm tra lại khóa trong Cài đặt AI.';
    }
    if (status === 429 || /rate limit|quota|resource_exhausted/i.test(raw)) {
      return 'AI tạm chạm giới hạn tần suất (429). Vui lòng đợi ít phút, đổi model dự phòng hoặc dùng nút Copy Prompt.';
    }
    if (status === 502 || status === 503 || /LLM_FAILED|AI_UNAVAILABLE/i.test(raw)) {
      return 'Máy chủ AI tạm bận hoặc phản hồi không ổn định. Hệ thống đã tự giữ kết quả chấm 0ms để bạn không mất bài.';
    }
    if (/timeout|aborted|Hết thời gian/i.test(raw)) {
      return 'Kết nối AI quá thời gian chờ. Hãy kiểm tra mạng hoặc thử lại với model nhanh hơn (vd: gemini-2.5-flash-lite).';
    }
    if (/Invalid JSON/i.test(raw)) {
      return 'AI trả về định dạng chưa chuẩn JSON. Hãy thử chấm lại hoặc đổi model trong Cài đặt AI.';
    }
    if (/Failed to fetch|NetworkError|Load failed/i.test(raw)) {
      return 'Không thể kết nối mạng tới nhà cung cấp AI (kiểm tra kết nối Internet hoặc Base URL).';
    }
    return raw;
  }

  function getUtcDayStamp(dateObj) {
    return (dateObj || new Date()).toISOString().slice(0, 10);
  }

  function getUtcResetIso(dayUtc) {
    var ms = Date.parse(dayUtc + 'T00:00:00Z');
    return Number.isFinite(ms) ? new Date(ms + 86400000).toISOString() : new Date(Date.now() + 86400000).toISOString();
  }

  function safeIntOrNull(n) {
    return Number.isSafeInteger(n) && n >= 0 ? n : null;
  }

  function formatCompactTokenCount(tokens) {
    var n = Math.max(0, Math.round(Number(tokens) || 0));
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 10000) return Math.round(n / 1000) + 'k';
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return String(n);
  }

  function formatResetTimeVnLabel(resetIso) {
    var ms = Date.parse(String(resetIso || ''));
    if (!Number.isFinite(ms)) return '07:00 VN (00:00 UTC)';
    var vnMs = ms + 7 * 3600000;
    var d = new Date(vnMs);
    var hh = String(d.getUTCHours()).padStart(2, '0');
    var mm = String(d.getUTCMinutes()).padStart(2, '0');
    return hh + ':' + mm + ' VN (00:00 UTC)';
  }

  function extractClientUsage(raw, promptChars, completionChars) {
    var r = (raw && typeof raw === 'object') ? raw : {};
    var p = safeIntOrNull(r.prompt_tokens != null ? r.prompt_tokens : r.promptTokenCount);
    var c = safeIntOrNull(r.completion_tokens != null ? r.completion_tokens : r.candidatesTokenCount);
    var t = safeIntOrNull(r.total_tokens != null ? r.total_tokens : r.totalTokenCount);
    var h = safeIntOrNull(r.thoughtsTokenCount) || 0;
    var estimated = false;
    if (c != null) c += h;
    if (p == null && c != null && t != null) p = Math.max(0, t - c);
    if (c == null && p != null && t != null) c = Math.max(0, t - p);
    if (p == null) {
      estimated = true;
      p = Math.ceil(Math.max(0, Number(promptChars) || 0) / 4);
      if (t != null) p = Math.min(p, t);
    }
    if (c == null) {
      estimated = true;
      c = t == null ? Math.ceil(Math.max(0, Number(completionChars) || 0) / 4) : Math.max(0, t - p);
    }
    var total = t != null ? Math.max(t, p + c) : (p + c);
    return {
      promptTokens: p,
      completionTokens: c,
      totalTokens: total,
      source: estimated ? (t == null ? 'estimated' : 'mixed') : 'upstream'
    };
  }

  function getByokDailyUsage(nowDate) {
    var day = getUtcDayStamp(nowDate);
    var base = {
      dayUtc: day,
      usedTokens: 0,
      usedPromptTokens: 0,
      usedCompletionTokens: 0,
      calls: 0,
      avgTokensPerWriting: DEFAULT_WRITING_TOKENS_AVG,
      avgTokensPerSample: DEFAULT_SAMPLE_TOKENS_AVG,
      lastCallTokens: 0,
      lastModel: '',
      updatedAt: null
    };
    try {
      if (typeof localStorage === 'undefined') return base;
      var raw = localStorage.getItem(STORAGE_KEYS.byokUsage);
      if (!raw) return base;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      if (parsed.dayUtc !== day) {
        return {
          dayUtc: day,
          usedTokens: 0,
          usedPromptTokens: 0,
          usedCompletionTokens: 0,
          calls: 0,
          avgTokensPerWriting: Math.max(400, safeIntOrNull(parsed.avgTokensPerWriting) || DEFAULT_WRITING_TOKENS_AVG),
          avgTokensPerSample: Math.max(300, safeIntOrNull(parsed.avgTokensPerSample) || DEFAULT_SAMPLE_TOKENS_AVG),
          lastCallTokens: 0,
          lastModel: '',
          updatedAt: null
        };
      }
      return {
        dayUtc: day,
        usedTokens: safeIntOrNull(parsed.usedTokens) || 0,
        usedPromptTokens: safeIntOrNull(parsed.usedPromptTokens) || 0,
        usedCompletionTokens: safeIntOrNull(parsed.usedCompletionTokens) || 0,
        calls: safeIntOrNull(parsed.calls) || 0,
        avgTokensPerWriting: Math.max(400, safeIntOrNull(parsed.avgTokensPerWriting) || DEFAULT_WRITING_TOKENS_AVG),
        avgTokensPerSample: Math.max(300, safeIntOrNull(parsed.avgTokensPerSample) || DEFAULT_SAMPLE_TOKENS_AVG),
        lastCallTokens: safeIntOrNull(parsed.lastCallTokens) || 0,
        lastModel: String(parsed.lastModel || '').slice(0, 80),
        updatedAt: parsed.updatedAt || null
      };
    } catch (e) {
      return base;
    }
  }

  function saveByokDailyUsageState(state) {
    try {
      if (typeof localStorage === 'undefined' || !state || typeof state !== 'object') return;
      state.updatedAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.byokUsage, JSON.stringify(state));
    } catch (e) {}
  }

  function applyByokEma(state, action, tokens) {
    var cleanTok = safeIntOrNull(tokens);
    if (!cleanTok || cleanTok <= 0) return false;
    var key = action === 'writing_grade'
      ? 'avgTokensPerWriting'
      : ((action === 'writing_sample' || action === 'speaking_grade' || action === 'exam_grade') ? 'avgTokensPerSample' : null);
    if (!key) return false;
    var minVal = key === 'avgTokensPerWriting' ? 400 : 300;
    state[key] = Math.max(minVal, Math.round(0.75 * state[key] + 0.25 * cleanTok));
    return true;
  }

  function recordByokTokenUsage(action, model, usage, opts) {
    if (!usage || typeof usage !== 'object') return getByokDailyUsage();
    var o = opts || {};
    var state = getByokDailyUsage();
    var pTok = safeIntOrNull(usage.promptTokens) || 0;
    var cTok = safeIntOrNull(usage.completionTokens) || 0;
    var tTok = safeIntOrNull(usage.totalTokens);
    if (tTok == null) tTok = pTok + cTok;
    state.usedPromptTokens += pTok;
    state.usedCompletionTokens += cTok;
    state.usedTokens += tTok;
    state.calls += 1;
    state.lastCallTokens = tTok;
    if (model) state.lastModel = String(model).trim().slice(0, 80);
    if (!o.skipEma) {
      applyByokEma(state, action, tTok);
    }
    saveByokDailyUsageState(state);
    return state;
  }

  function updateByokActionAvg(action, tokens) {
    var state = getByokDailyUsage();
    if (applyByokEma(state, action, tokens)) {
      saveByokDailyUsageState(state);
    }
    return state;
  }

  function resetByokDailyUsage() {
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(STORAGE_KEYS.byokUsage);
    } catch (e) {}
    return getByokDailyUsage();
  }

  function resolveByokDefaultDailyBudget(cfg) {
    var explicit = Number(cfg && cfg.byokDailyTokenBudget);
    if (Number.isFinite(explicit) && explicit >= 1000) return Math.round(explicit);
    try {
      if (typeof localStorage !== 'undefined') {
        var raw = String(localStorage.getItem(STORAGE_KEYS.byokDailyTokenBudget) || '').trim();
        var storedNum = Number(raw);
        if (/^\d+$/.test(raw) && Number.isFinite(storedNum) && storedNum >= 1000) return Math.round(storedNum);
      }
    } catch (e) {}
    var key = String((cfg && cfg.apiKey) || '').trim();
    var mdl = String((cfg && cfg.model) || '').toLowerCase();
    var base = String((cfg && cfg.baseUrl) || '').toLowerCase();
    var isGroq = /^gsk_/i.test(key) || /api\.groq\.com/i.test(base);
    var isOpenRouter = /^sk-or-/i.test(key) || /openrouter\.ai/i.test(base);
    var isGeminiPro = !isOpenRouter && /gemini.*pro/i.test(mdl);
    return (isGroq || isGeminiPro) ? 100000 : 250000;
  }

  function getCachedQuotaStatus() {
    try {
      if (typeof localStorage === 'undefined') return null;
      var raw = localStorage.getItem(STORAGE_KEYS.quotaCache);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object') ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function saveCachedQuotaStatus(data) {
    try {
      if (typeof localStorage === 'undefined' || !data || typeof data !== 'object') return;
      localStorage.setItem(STORAGE_KEYS.quotaCache, JSON.stringify(data));
    } catch (e) {}
  }

  function mergeCachedWritingQuota(writingQuota) {
    if (!writingQuota || typeof writingQuota !== 'object') return;
    var prev = getCachedQuotaStatus() || { ok: true, judgeMode: false, quotas: {} };
    var nextQuotas = Object.assign({}, prev.quotas || {}, { writing: writingQuota });
    saveCachedQuotaStatus(Object.assign({}, prev, {
      ok: true,
      judgeMode: Boolean(prev.judgeMode),
      quotas: nextQuotas,
      fetchedAt: Date.now()
    }));
  }

  function mergeCachedTokenBudget(tokenBudget) {
    if (!tokenBudget || typeof tokenBudget !== 'object') return;
    var prev = getCachedQuotaStatus() || { ok: true, judgeMode: false, quotas: {} };
    saveCachedQuotaStatus(Object.assign({}, prev, {
      ok: true,
      tokenBudget: tokenBudget,
      tokenBudgetDayUtc: tokenBudget.dayUtc || getUtcDayStamp(),
      fetchedAt: Date.now()
    }));
  }

  function getTokenBudgetSummary(cfgOverride) {
    var cfg = Object.assign({}, getConfig(), cfgOverride || {});
    var conn = getAiConnectionMode(cfg);
    var mode = conn.mode === 'byok' ? 'byok' : (conn.mode === 'proxy' ? 'proxy' : 'offline');
    var day = getUtcDayStamp();
    var resetAt = getUtcResetIso(day);
    var resetVn = formatResetTimeVnLabel(resetAt);

    if (mode === 'offline') {
      return {
        mode: 'offline',
        dayUtc: day,
        resetAt: resetAt,
        usedTokens: 0,
        dailyTokenBudget: 0,
        remainingTokensEst: 0,
        usedNeurons: 0,
        dailyNeuronBudget: 0,
        remainingNeurons: 0,
        avgTokensPerWriting: DEFAULT_WRITING_TOKENS_AVG,
        avgTokensPerSample: DEFAULT_SAMPLE_TOKENS_AVG,
        estWritingLeft: 0,
        estSampleOrSpeakingLeft: 0,
        lastCallTokens: 0,
        hasEstimate: false,
        synced: false,
        pillTextVi: 'Offline 0ms · Zero-PII',
        detailVi: conn.detailVi
      };
    }

    if (mode === 'byok') {
      var byok = getByokDailyUsage();
      var limitTok = resolveByokDefaultDailyBudget(cfg);
      var remTok = Math.max(0, limitTok - byok.usedTokens);
      var avgW = Math.max(400, byok.avgTokensPerWriting || DEFAULT_WRITING_TOKENS_AVG);
      var avgS = Math.max(300, byok.avgTokensPerSample || DEFAULT_SAMPLE_TOKENS_AVG);
      var estW = Math.floor(remTok / avgW);
      var estS = Math.floor(remTok / avgS);
      return {
        mode: 'byok',
        dayUtc: day,
        resetAt: resetAt,
        usedTokens: byok.usedTokens,
        dailyTokenBudget: limitTok,
        remainingTokensEst: remTok,
        usedNeurons: 0,
        dailyNeuronBudget: 0,
        remainingNeurons: 0,
        avgTokensPerWriting: avgW,
        avgTokensPerSample: avgS,
        estWritingLeft: estW,
        estSampleOrSpeakingLeft: estS,
        lastCallTokens: byok.lastCallTokens,
        hasEstimate: true,
        synced: true,
        pillTextVi: 'BYOK · ~' + estW + ' bài nữa · ' + formatCompactTokenCount(remTok) + ' tok',
        detailVi: 'Đã dùng ' + byok.usedTokens.toLocaleString('en-US') + ' / ' + limitTok.toLocaleString('en-US')
          + ' tok hôm nay (TB ~' + avgW.toLocaleString('en-US') + ' tok/bài Writing). Ước lượng còn ~' + estW
          + ' bài chấm Writing hoặc ~' + estS + ' lượt bài mẫu/Speaking trước khi reset lúc ' + resetVn + '.'
      };
    }

    var cache = getCachedQuotaStatus() || {};
    var tb = (cache.tokenBudget && typeof cache.tokenBudget === 'object') ? cache.tokenBudget : null;
    var tbDay = tb ? (tb.dayUtc || cache.tokenBudgetDayUtc || '') : '';
    var hasTodayTb = Boolean(tb && tbDay === day);
    if (hasTodayTb) {
      var avgWProxy = Math.max(400, Math.round(Number(tb.avgTokensPerWriting) || DEFAULT_WRITING_TOKENS_AVG));
      var avgSProxy = Math.max(300, Math.round(Number(tb.avgTokensPerSample) || DEFAULT_SAMPLE_TOKENS_AVG));
      var usedTokP = safeIntOrNull(tb.usedTokens) || 0;
      var remTokP = safeIntOrNull(tb.remainingTokensEst);
      var limitTokP = safeIntOrNull(tb.dailyTokenBudgetEst);
      if (remTokP == null && limitTokP != null) remTokP = Math.max(0, limitTokP - usedTokP);
      var estWP = safeIntOrNull(tb.estWritingLeft);
      if (estWP == null && remTokP != null) estWP = Math.floor(remTokP / avgWProxy);
      var estSP = safeIntOrNull(tb.estSampleOrSpeakingLeft);
      if (estSP == null && remTokP != null) estSP = Math.floor(remTokP / avgSProxy);
      var neuronStr = (safeIntOrNull(tb.dailyNeuronBudget) && safeIntOrNull(tb.remainingNeurons) != null)
        ? (' (' + Number(tb.remainingNeurons).toLocaleString('en-US') + '/' + Number(tb.dailyNeuronBudget).toLocaleString('en-US') + ' Neurons)')
        : '';
      return {
        mode: 'proxy',
        dayUtc: day,
        resetAt: tb.resetAt || resetAt,
        usedTokens: usedTokP,
        dailyTokenBudget: limitTokP || DEFAULT_PROXY_DAILY_TOKENS_REF,
        remainingTokensEst: remTokP != null ? remTokP : DEFAULT_PROXY_DAILY_TOKENS_REF,
        usedNeurons: safeIntOrNull(tb.usedNeurons) || 0,
        dailyNeuronBudget: safeIntOrNull(tb.dailyNeuronBudget) || DEFAULT_PROXY_DAILY_NEURONS,
        remainingNeurons: safeIntOrNull(tb.remainingNeurons) != null ? tb.remainingNeurons : DEFAULT_PROXY_DAILY_NEURONS,
        avgTokensPerWriting: avgWProxy,
        avgTokensPerSample: avgSProxy,
        estWritingLeft: estWP != null ? estWP : 0,
        estSampleOrSpeakingLeft: estSP != null ? estSP : 0,
        lastCallTokens: safeIntOrNull(tb.lastCallTokens) || 0,
        hasEstimate: true,
        synced: true,
        pillTextVi: '~' + (estWP != null ? estWP : 0) + ' bài nữa · ~' + formatCompactTokenCount(remTokP != null ? remTokP : 0) + ' tok',
        detailVi: 'Proxy Cá nhân đã dùng ' + usedTokP.toLocaleString('en-US') + ' tok hôm nay · Ước còn ~'
          + formatCompactTokenCount(remTokP != null ? remTokP : 0) + ' tok' + neuronStr
          + ' (~' + (estWP != null ? estWP : 0) + ' bài Writing hoặc ~' + (estSP != null ? estSP : 0)
          + ' lượt bài mẫu/Speaking; TB ~' + avgWProxy.toLocaleString('en-US') + ' tok/bài). Reset lúc ' + formatResetTimeVnLabel(tb.resetAt || resetAt) + '.'
      };
    }

    var fallbackLeftW = Math.floor(DEFAULT_PROXY_DAILY_TOKENS_REF / DEFAULT_WRITING_TOKENS_AVG);
    var fallbackLeftS = Math.floor(DEFAULT_PROXY_DAILY_TOKENS_REF / DEFAULT_SAMPLE_TOKENS_AVG);
    return {
      mode: 'proxy',
      dayUtc: day,
      resetAt: resetAt,
      usedTokens: 0,
      dailyTokenBudget: DEFAULT_PROXY_DAILY_TOKENS_REF,
      remainingTokensEst: DEFAULT_PROXY_DAILY_TOKENS_REF,
      usedNeurons: 0,
      dailyNeuronBudget: DEFAULT_PROXY_DAILY_NEURONS,
      remainingNeurons: DEFAULT_PROXY_DAILY_NEURONS,
      avgTokensPerWriting: DEFAULT_WRITING_TOKENS_AVG,
      avgTokensPerSample: DEFAULT_SAMPLE_TOKENS_AVG,
      estWritingLeft: fallbackLeftW,
      estSampleOrSpeakingLeft: fallbackLeftS,
      lastCallTokens: 0,
      hasEstimate: true,
      synced: false,
      pillTextVi: 'Proxy · ~' + fallbackLeftW + ' bài/ngày (~185k tok)',
      detailVi: 'Proxy Cá nhân (Passkey): mốc Free Tier ~10.000 Neurons (~185k token/ngày ≈ ~' + fallbackLeftW
        + ' bài Writing hoặc ~' + fallbackLeftS + ' bài mẫu). Hệ thống sẽ cập nhật số chính xác sau lượt gọi đầu tiên hoặc khi bấm Kiểm tra kết nối.'
    };
  }

  async function fetchProxyQuotaStatus(opts) {
    var o = opts || {};
    var cfg = getConfig();
    var proxyUrl = String(o.proxyUrl !== undefined ? o.proxyUrl : (cfg.proxyUrl || '')).trim();
    var judgePasskey = String(o.judgePasskey !== undefined ? o.judgePasskey : (cfg.judgePasskey || '')).trim();
    if (!canUseProxy(proxyUrl, judgePasskey) || typeof fetch !== 'function') {
      return null;
    }
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, Number(o.timeoutMs) || 6000) : null;
    try {
      var headers = { 'Content-Type': 'application/json', 'X-LP-Action': 'quota_status' };
      if (judgePasskey) headers['X-LP-Judge-Passkey'] = judgePasskey;
      var res = await fetch(proxyUrl, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ action: 'quota_status' }),
        signal: controller ? controller.signal : undefined
      });
      if (!res.ok) return getCachedQuotaStatus();
      var data = await res.json().catch(function () { return null; });
      if (!data || !data.quotas) return getCachedQuotaStatus();
      var record = {
        ok: true,
        judgeMode: Boolean(data.judgeMode),
        quotas: data.quotas,
        tokenBudget: data.tokenBudget || null,
        tokenBudgetDayUtc: (data.tokenBudget && data.tokenBudget.dayUtc) ? data.tokenBudget.dayUtc : getUtcDayStamp(),
        fetchedAt: Date.now()
      };
      saveCachedQuotaStatus(record);
      return record;
    } catch (e) {
      return getCachedQuotaStatus();
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function compressChartImageToBase64(imageSrc, opts) {
    var o = opts || {};
    var src = String(imageSrc || '').trim();
    var maxBytes = Number(o.maxBytes) || (380 * 1024);
    if (!src) return null;

    var dataMatch = src.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/i);
    if (dataMatch) {
      var cleanExisting = dataMatch[2].replace(/\s+/g, '');
      var estBytes = Math.floor((cleanExisting.length * 3) / 4);
      if (estBytes > 0 && estBytes <= maxBytes) {
        return { mimeType: dataMatch[1].toLowerCase(), base64: cleanExisting };
      }
    }

    if (typeof document === 'undefined' || typeof Image === 'undefined') return null;

    var objectUrl = '';
    try {
      var loadSrc = src;
      if (typeof fetch === 'function' && !/^data:/i.test(src) && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        try {
          var imgRes = await fetch(src, { mode: 'cors' });
          if (imgRes.ok) {
            var blob = await imgRes.blob();
            objectUrl = URL.createObjectURL(blob);
            loadSrc = objectUrl;
          }
        } catch (fetchErr) {
          // Fallback to Image element directly below
        }
      }

      var img = await new Promise(function (resolve, reject) {
        var el = new Image();
        if (!/^data:|^blob:/i.test(loadSrc)) el.crossOrigin = 'anonymous';
        el.onload = function () { resolve(el); };
        el.onerror = function () { reject(new Error('Image load failed')); };
        el.src = loadSrc;
      });

      var w0 = img.naturalWidth || img.width || 0;
      var h0 = img.naturalHeight || img.height || 0;
      if (!w0 || !h0) return null;

      var attempts = [
        { maxDim: Number(o.maxDim) || 1024, quality: 0.82 },
        { maxDim: 768, quality: 0.65 },
        { maxDim: 640, quality: 0.55 }
      ];
      for (var ai = 0; ai < attempts.length; ai++) {
        var maxDim = attempts[ai].maxDim;
        var quality = attempts[ai].quality;
        var scale = Math.min(1, maxDim / Math.max(w0, h0));
        var w = Math.max(1, Math.round(w0 * scale));
        var h = Math.max(1, Math.round(h0 * scale));
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext('2d');
        if (!ctx) return null;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        var outUrl = '';
        try { outUrl = canvas.toDataURL('image/webp', quality); } catch (e) {}
        if (!/^data:image\/webp/i.test(outUrl)) {
          try { outUrl = canvas.toDataURL('image/jpeg', quality); } catch (e2) { outUrl = ''; }
        }
        var outMatch = outUrl.match(/^data:(image\/(?:webp|jpeg|png));base64,(.+)$/i);
        if (outMatch) {
          var b64 = outMatch[2].replace(/\s+/g, '');
          var approx = Math.floor((b64.length * 3) / 4);
          if (approx <= maxBytes || ai === attempts.length - 1) {
            return approx <= maxBytes ? { mimeType: outMatch[1].toLowerCase(), base64: b64 } : null;
          }
        }
      }
      return null;
    } catch (err) {
      return null;
    } finally {
      if (objectUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
        try { URL.revokeObjectURL(objectUrl); } catch (e) {}
      }
    }
  }

  /**
   * Tier 2/3 Network Caller:
   *   - If BYOK apiKey is set: try BYOK (with Gemini model fallback chain), and if BYOK fails/429/404 ->
   *     AUTOMATICALLY FAIL OVER to Tier 2 Cloudflare Workers AI Proxy before ever falling back to Offline!
   *   - If no apiKey is set: call Tier 2 Cloudflare Workers AI Proxy directly (Zero-Key Judge Mode).
   */
  async function callLlmJson(params) {
    var p = params || {};
    var cfg = getConfig();
    var proxyUrl = String(p.proxyUrl !== undefined ? p.proxyUrl : (cfg.proxyUrl || '')).trim();
    var judgePasskey = String(p.judgePasskey || cfg.judgePasskey || '').trim();
    if (!canUseProxy(proxyUrl, judgePasskey)) proxyUrl = '';
    var apiKey = String(p.apiKey !== undefined ? p.apiKey : (cfg.apiKey || '')).trim();
    var customBaseUrl = String(p.baseUrl !== undefined ? p.baseUrl : (cfg.baseUrl || '')).trim();
    var model = normalizeGeminiModel(p.model || cfg.model || DEFAULT_GEMINI_MODEL);
    var defaultTimeout = (p.action === 'writing_grade' || p.action === 'writing_sample' || p.action === 'speaking_grade' || p.action === 'exam_grade')
      ? (p.pipeline === 'v2' ? 120000 : 48000)
      : 28000;
    var timeoutMs = Number(p.timeoutMs) || defaultTimeout;
    var validChartImage = (p.chartImage && p.chartImage.base64 && p.chartImage.mimeType)
      ? { mimeType: String(p.chartImage.mimeType), base64: String(p.chartImage.base64) }
      : null;
    var onProgress = typeof p.onProgress === 'function' ? p.onProgress : null;
    var emitProgress = function (evt) {
      if (!onProgress || !evt) return;
      try { onProgress(evt); } catch (_) {}
    };

    if (typeof fetch !== 'function') {
      throw new Error('Môi trường không hỗ trợ fetch.');
    }

    async function invokeProxy(signal, failoverNote) {
      if (!proxyUrl) throw new Error('NO_PROXY_CONFIGURED');
      var headers = { 'Content-Type': 'application/json' };
      if (judgePasskey) headers['X-LP-Judge-Passkey'] = judgePasskey;
      if (p.action) headers['X-LP-Action'] = String(p.action);
      var payloadObj = {
        model: model,
        liveTurn: Boolean(p.liveTurn),
        systemPrompt: p.systemPrompt || '',
        userPrompt: p.userPrompt || '',
        temperature: p.temperature != null ? p.temperature : 0.25,
        maxOutputTokens: p.maxOutputTokens || 2048
      };
      if (p.action) payloadObj.action = String(p.action);
      if (validChartImage) payloadObj.chartImage = validChartImage;
      else if (p.chartImageUrl && /^https:\/\//i.test(String(p.chartImageUrl).trim())) {
        payloadObj.chartImageUrl = String(p.chartImageUrl).trim();
      }
      if (p.pipeline) payloadObj.pipeline = String(p.pipeline);
      if (p.stages && typeof p.stages === 'object') payloadObj.stages = p.stages;
      if (p.streamProgress) payloadObj.streamProgress = true;

      var reqBody = JSON.stringify(payloadObj);
      var pRes = null;
      var lastNetErr = null;
      for (var attempt = 0; attempt < 2; attempt++) {
        try {
          pRes = await fetch(proxyUrl, {
            method: 'POST',
            headers: headers,
            body: reqBody,
            signal: signal
          });
          lastNetErr = null;
          break;
        } catch (netErr) {
          lastNetErr = netErr;
          if ((signal && signal.aborted) || attempt === 1) throw netErr;
          await new Promise(function (r) { setTimeout(r, 260); });
        }
      }
      if (lastNetErr) throw lastNetErr;

      if (!pRes.ok) {
        var errData = await pRes.json().catch(function () { return {}; });
        var proxyErr = new Error(errData.error || ('Proxy HTTP ' + pRes.status));
        proxyErr.status = pRes.status;
        proxyErr.code = errData.code || '';
        proxyErr.quota = errData.quota || null;
        var retryHdr = pRes.headers && typeof pRes.headers.get === 'function' ? pRes.headers.get('Retry-After') : '';
        proxyErr.retryAfterSec = Number(retryHdr) || (errData.quota && Number(errData.quota.retryAfterSec)) || 0;
        if (p.action === 'writing_grade' && errData.quota) {
          mergeCachedWritingQuota(errData.quota);
        }
        throw proxyErr;
      }

      var pData = null;
      var resCt = (pRes.headers && typeof pRes.headers.get === 'function')
        ? String(pRes.headers.get('Content-Type') || '').toLowerCase()
        : '';
      if (resCt.indexOf('ndjson') !== -1 && pRes.body && typeof pRes.body.getReader === 'function') {
        var reader = pRes.body.getReader();
        var decoder = typeof TextDecoder === 'function' ? new TextDecoder() : null;
        var buf = '';
        while (true) {
          var rd = await reader.read();
          if (rd.done) break;
          if (rd.value) {
            buf += decoder ? decoder.decode(rd.value, { stream: true }) : String(rd.value);
            var lines = buf.split('\n');
            buf = lines.pop() || '';
            for (var li = 0; li < lines.length; li++) {
              var line = lines[li].trim();
              if (!line) continue;
              var evt = null;
              try { evt = JSON.parse(line); } catch (_) { evt = null; }
              if (!evt || typeof evt !== 'object') continue;
              if (evt.type === 'progress' || evt.type === 'chart' || evt.type === 'scored') {
                emitProgress(evt);
              } else if (evt.type === 'result') {
                pData = evt.data || {};
              } else if (evt.type === 'error') {
                var stErr = new Error(evt.error || 'Proxy inference failed');
                stErr.code = evt.code || 'LLM_FAILED';
                throw stErr;
              }
            }
          }
        }
        if (decoder) buf += decoder.decode();
        var tail = buf.trim();
        if (tail) {
          try {
            var tailEvt = JSON.parse(tail);
            if (tailEvt && tailEvt.type === 'result') pData = tailEvt.data || {};
            else if (tailEvt && tailEvt.type === 'error') throw new Error(tailEvt.error || 'Proxy inference failed');
          } catch (tailErr) {
            if (tailErr && tailErr.message && tailErr.message !== 'Unexpected end of JSON input') throw tailErr;
          }
        }
        if (!pData) throw new Error('Stream ended without final grading result');
      } else {
        pData = await pRes.json().catch(function () { return {}; });
      }

      if (p.action === 'writing_grade' && pData.quota) {
        mergeCachedWritingQuota(pData.quota);
      }
      if (pData.tokenBudget) {
        mergeCachedTokenBudget(pData.tokenBudget);
      }
      var pText = String(pData.text || pData.content || '');
      var proxyUsage = pData.usage || extractClientUsage(null, (p.systemPrompt || '').length + (p.userPrompt || '').length, pText.length);
      return {
        rawText: pText,
        tier: 'proxy',
        tierLabel: failoverNote
          ? 'Tầng 2 · Judge Proxy AI (Tự động chuyển dự phòng từ BYOK)'
          : 'Tầng 2 · Judge Proxy AI + Lớp Kiểm Chứng',
        model: pData.model || model,
        provider: pData.provider || 'proxy',
        visionUsed: Boolean(pData.visionUsed),
        quota: pData.quota || null,
        tokenBudget: pData.tokenBudget || null,
        usage: proxyUsage,
        remainingQuota: pData.remainingQuota
      };
    }

    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, timeoutMs) : null;

    try {
      // Zero-Key Mode -> Tier 2 Cloudflare Worker Proxy directly
      if (!apiKey) {
        if (proxyUrl) {
          return await invokeProxy(controller ? controller.signal : undefined, false);
        }
        throw new Error('NO_KEY_OR_PROXY');
      }

      // Tier 3 BYOK (with automatic failover to Tier 2 Cloudflare Proxy on any error!)
      try {
        var multiModalUserContent = validChartImage
          ? [
              { type: 'text', text: p.userPrompt || '' },
              { type: 'image_url', image_url: { url: 'data:' + validChartImage.mimeType + ';base64,' + validChartImage.base64 } }
            ]
          : (p.userPrompt || '');

        var hasCustomBase = isSafeAiBaseUrl(customBaseUrl);
        var isOpenAiKey = /^(sk-|gsk_)/i.test(apiKey) || (!/^(AIza|AQ\.)/i.test(apiKey) && hasCustomBase);

        // Tier 3A/3B: OpenAI-compatible BYOK (OpenRouter, Groq, OpenAI, Custom Base URL)
        if (isOpenAiKey) {
          var endpointBase = hasCustomBase
            ? normalizeProxyUrl(customBaseUrl).replace(/\/chat\/completions$/i, '')
            : (/^gsk_/i.test(apiKey)
              ? 'https://api.groq.com/openai/v1'
              : (/^sk-or-/i.test(apiKey) ? 'https://openrouter.ai/api/v1' : 'https://api.openai.com/v1'));
          var isOpenRouter = /openrouter\.ai/i.test(endpointBase) || /^sk-or-/i.test(apiKey);
          var isGroq = /api\.groq\.com/i.test(endpointBase) || /^gsk_/i.test(apiKey);
          var compatModel = model;
          if (isOpenRouter) {
            if (compatModel.indexOf('/') === -1) {
              compatModel = /^gpt-/i.test(compatModel) ? ('openai/' + compatModel) : ('google/' + compatModel);
            }
          } else if (isGroq) {
            if (/^(gemini-|gpt-)/i.test(compatModel)) compatModel = 'llama-3.3-70b-versatile';
          } else if (!hasCustomBase && /^gemini-/i.test(compatModel)) {
            compatModel = DEFAULT_OPENAI_MODEL;
          }
          var compatHeaders = {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + apiKey
          };
          if (isOpenRouter) {
            compatHeaders['HTTP-Referer'] = (typeof location !== 'undefined' && location.origin && location.origin !== 'null') ? location.origin : 'https://imizuto.github.io';
            compatHeaders['X-Title'] = 'LinguaPath AI Verifier';
          }
          var oaRes = await fetch(endpointBase + '/chat/completions', {
            method: 'POST',
            headers: compatHeaders,
            body: JSON.stringify({
              model: compatModel,
              temperature: p.temperature != null ? p.temperature : 0.25,
              max_tokens: p.maxOutputTokens || 2048,
              response_format: { type: 'json_object' },
              messages: [
                { role: 'system', content: p.systemPrompt || '' },
                { role: 'user', content: multiModalUserContent }
              ]
            }),
            signal: controller ? controller.signal : undefined
          });
          var oaJson = await oaRes.json().catch(function () { return {}; });
          if (!oaRes.ok) {
            var oaErr = new Error((oaJson.error && oaJson.error.message) || ('OpenAI/Compatible HTTP ' + oaRes.status));
            oaErr.status = oaRes.status;
            throw oaErr;
          }
          var oaText = oaJson.choices && oaJson.choices[0] && oaJson.choices[0].message ? oaJson.choices[0].message.content : '';
          var oaRawStr = String(oaText || '');
          var oaPromptChars = String(p.systemPrompt || '').length + String(p.userPrompt || '').length;
          var oaUsage = extractClientUsage(oaJson.usage, oaPromptChars, oaRawStr.length);
          recordByokTokenUsage(p.action, compatModel, oaUsage, { skipEma: Boolean(p.skipEma) });
          var tierTag = isOpenRouter ? 'byok_openrouter' : (isGroq ? 'byok_groq' : 'byok_openai');
          var tierTitle = isOpenRouter
            ? 'AI Examiner (OpenRouter) + Kiểm chứng trích dẫn'
            : (isGroq ? 'AI Examiner (Groq) + Kiểm chứng trích dẫn' : 'AI Examiner (BYOK) + Kiểm chứng trích dẫn');
          return {
            rawText: oaRawStr,
            tier: tierTag,
            tierLabel: tierTitle,
            model: compatModel,
            visionUsed: Boolean(validChartImage),
            quota: null,
            usage: oaUsage
          };
        }

        // Tier 3C: Google Gemini BYOK (API key via header, never in URL)
        var candidates = [/gemini-/i.test(model) ? model : DEFAULT_GEMINI_MODEL];
        for (var ci = 0; ci < GEMINI_FALLBACK_CHAIN.length; ci++) {
          if (candidates.indexOf(GEMINI_FALLBACK_CHAIN[ci]) === -1) candidates.push(GEMINI_FALLBACK_CHAIN[ci]);
        }
        var gemParts = [{ text: p.userPrompt || '' }];
        if (validChartImage) {
          gemParts.push({ inlineData: { mimeType: validChartImage.mimeType, data: validChartImage.base64 } });
        }
        var lastGeminiErr = null;
        for (var gi = 0; gi < candidates.length; gi++) {
          var gModel = candidates[gi];
          var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(gModel) + ':generateContent';
          var gRes = await fetch(url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey
            },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: p.systemPrompt || '' }] },
              contents: [{ role: 'user', parts: gemParts }],
              generationConfig: {
                temperature: p.temperature != null ? p.temperature : 0.25,
                maxOutputTokens: p.maxOutputTokens || 2048,
                responseMimeType: 'application/json'
              }
            }),
            signal: controller ? controller.signal : undefined
          });
          var gJson = await gRes.json().catch(function () { return {}; });
          if (gRes.ok) {
            var gText = '';
            if (gJson.candidates && gJson.candidates[0] && gJson.candidates[0].content && Array.isArray(gJson.candidates[0].content.parts)) {
              gText = gJson.candidates[0].content.parts.map(function (pt) { return (pt && pt.text && !pt.thought) ? pt.text : ''; }).join('\n');
            }
            if (gText) {
              var gRawStr = String(gText);
              var gPromptChars = String(p.systemPrompt || '').length + String(p.userPrompt || '').length;
              var gUsage = extractClientUsage(gJson.usageMetadata, gPromptChars, gRawStr.length);
              recordByokTokenUsage(p.action, gModel, gUsage, { skipEma: Boolean(p.skipEma) });
              return {
                rawText: gRawStr,
                tier: 'byok_gemini',
                tierLabel: 'Tầng 3 · BYOK Gemini + Lớp Kiểm Chứng',
                model: gModel,
                visionUsed: Boolean(validChartImage),
                quota: null,
                usage: gUsage
              };
            }
          }
          lastGeminiErr = new Error((gJson.error && gJson.error.message) || ('Gemini HTTP ' + gRes.status));
          lastGeminiErr.status = gRes.status;
          // Stop trying other models if key itself is invalid
          if ((gRes.status === 400 || gRes.status === 401 || gRes.status === 403) && /API_KEY_INVALID|API key not valid|PERMISSION_DENIED/i.test(lastGeminiErr.message)) break;
        }
        throw lastGeminiErr || new Error('Gemini BYOK failed');
      } catch (byokErr) {
        // Automatic seamless failover to Tier 2 Cloudflare Workers AI Proxy only when allowed!
        if (proxyUrl && canUseProxy(proxyUrl, judgePasskey) && !(controller && controller.signal && controller.signal.aborted)) {
          return await invokeProxy(controller ? controller.signal : undefined, true);
        }
        throw byokErr;
      }
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function repairJsonString(str) {
    var s = String(str || '');
    // Fix unescaped newlines/tabs inside JSON string literals and strip trailing commas before } or ]
    var out = '';
    var inStr = false;
    var esc = false;
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (esc) {
        out += ch;
        esc = false;
        continue;
      }
      if (ch === '\\') {
        out += ch;
        esc = true;
        continue;
      }
      if (ch === '"') {
        inStr = !inStr;
        out += ch;
        continue;
      }
      if (inStr) {
        if (ch === '\n') out += '\\n';
        else if (ch === '\r') out += '\\r';
        else if (ch === '\t') out += '\\t';
        else out += ch;
      } else {
        out += ch;
      }
    }
    return out.replace(/,\s*([}\]])/g, '$1');
  }

  function parseJsonLenient(rawText) {
    var cleaned = stripThinkingTags(rawText).replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    try {
      return JSON.parse(cleaned);
    } catch (_) {
      var s = cleaned.indexOf('{');
      var e = cleaned.lastIndexOf('}');
      var slice = (s !== -1 && e > s) ? cleaned.slice(s, e + 1) : cleaned;
      try {
        return JSON.parse(slice);
      } catch (_2) {
        try {
          return JSON.parse(repairJsonString(slice));
        } catch (_3) {
          throw new Error('Invalid JSON response');
        }
      }
    }
  }

  async function testAiConnection(cfgOverride) {
    var cfg = Object.assign({}, getConfig(), cfgOverride || {});
    var started = Date.now();
    var hasKey = Boolean(String(cfg.apiKey || '').trim());
    var hasProxy = canUseProxy(cfg.proxyUrl, cfg.judgePasskey);
    if (!hasKey && !hasProxy) {
      return {
        ok: false,
        mode: 'offline',
        messageVi: 'Chưa có API Key cá nhân (BYOK) hoặc Passkey. Hệ thống đang chạy chế độ Offline 0ms (Zero-PII).'
      };
    }
    try {
      if (hasKey) {
        var res = await callLlmJson({
          apiKey: cfg.apiKey,
          proxyUrl: '',
          judgePasskey: '',
          model: cfg.model,
          baseUrl: cfg.baseUrl,
          systemPrompt: 'Respond ONLY with valid JSON: {"ok":true}',
          userPrompt: 'Ping',
          temperature: 0,
          maxOutputTokens: 48,
          timeoutMs: 14000
        });
        parseJsonLenient(res.rawText);
        return {
          ok: true,
          mode: 'byok',
          model: res.model || cfg.model,
          latencyMs: Date.now() - started,
          messageVi: 'Kết nối BYOK thành công (' + (res.model || cfg.model) + ', ' + (Date.now() - started) + 'ms).'
        };
      }
      var headers = { 'Content-Type': 'application/json', 'X-LP-Action': 'quota_status' };
      if (cfg.judgePasskey) headers['X-LP-Judge-Passkey'] = cfg.judgePasskey;
      var qRes = await fetch(normalizeProxyUrl(cfg.proxyUrl), {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ action: 'quota_status' })
      });
      var qJson = await qRes.json().catch(function () { return {}; });
      if (!qRes.ok) {
        var err = new Error(qJson.error || ('Proxy HTTP ' + qRes.status));
        err.status = qRes.status;
        err.code = qJson.code || '';
        throw err;
      }
      return {
        ok: true,
        mode: 'proxy',
        judgeMode: Boolean(qJson.judgeMode),
        quota: qJson.quotas || null,
        latencyMs: Date.now() - started,
        messageVi: 'Kết nối Proxy AI thành công (' + (Date.now() - started) + 'ms).'
      };
    } catch (err) {
      return {
        ok: false,
        mode: hasKey ? 'byok' : 'proxy',
        latencyMs: Date.now() - started,
        messageVi: formatFriendlyErrorVi(err)
      };
    }
  }


  /**
   * Shared SVG Icon Helper (Zero raw emojis)
   */
  function svgIcon(name, size) {
    var sz = size || 14;
    var base = 'width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;"';
    if (name === 'shield-check') return '<svg ' + base + '><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>';
    if (name === 'alert') return '<svg ' + base + '><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
    if (name === 'check') return '<svg ' + base + '><polyline points="20 6 9 17 4 12"/></svg>';
    if (name === 'copy') return '<svg ' + base + '><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
    if (name === 'volume') return '<svg ' + base + '><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
    if (name === 'sliders') return '<svg ' + base + '><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>';
    return '<svg ' + base + '><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>';
  }

  function renderQuoteBadgeHtml(item) {
    if (!item) return '';
    if (item.isAdvisory) {
      return '<span class="lp-v-badge lp-v-advisory" title="Gợi ý mở rộng tổng quát">' + svgIcon('info', 11) + '<span>Gợi ý mở rộng</span></span>';
    }
    if (item.verified) {
      var lbl = item.matchType === 'fuzzy'
        ? ('Xác thực trích dẫn (' + Math.round((item.similarity || 0.9) * 100) + '%)')
        : 'Trích dẫn xác thực từ bài làm';
      return '<span class="lp-v-badge lp-v-ok" title="Đã đối khớp trực tiếp với nguyên văn bài làm">' + svgIcon('check', 11) + '<span>' + lbl + '</span></span>';
    }
    return '<span class="lp-v-badge lp-v-warn" title="Không tìm thấy cụm từ này trong nguyên văn bài làm — cần người học tự kiểm tra lại">' + svgIcon('alert', 11) + '<span>Cảnh báo trích dẫn lệch</span></span>';
  }

  function injectSharedStyles() {
    if (typeof document === 'undefined' || document.getElementById('lpAiVerifierStyles')) return;
    var style = document.createElement('style');
    style.id = 'lpAiVerifierStyles';
    style.textContent = [
      '.lp-v-report{margin-top:12px;display:flex;flex-direction:column;gap:10px;}',
      '.lp-v-tier-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;}',
      '.lp-v-tier-tag{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font-size:11.5px;font-weight:700;background:rgba(16,185,129,0.14);color:#10b981;border:1px solid rgba(16,185,129,0.28);}',
      '.lp-v-model-tag{font-size:11px;font-family:ui-monospace,monospace;color:var(--muted,var(--lg-ink-muted,#94a3b8));}',
      '.lp-v-fallback-note{display:flex;align-items:center;gap:7px;padding:8px 10px;border-radius:10px;font-size:12px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.28);color:#d97706;}',
      'html.dark .lp-v-fallback-note{color:#fbbf24;}',
      '.lp-v-strip{padding:11px 13px;border-radius:12px;border:1px solid rgba(16,185,129,0.28);background:rgba(16,185,129,0.06);display:flex;flex-direction:column;gap:8px;}',
      '.lp-v-strip.lp-v-tone-warn{border-color:rgba(245,158,11,0.38);background:rgba(245,158,11,0.08);}',
      '.lp-v-strip.lp-v-tone-danger{border-color:rgba(239,68,68,0.4);background:rgba(239,68,68,0.08);}',
      '.lp-v-strip-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;}',
      '.lp-v-strip-title{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:800;color:var(--text,var(--lg-ink,#e2e8f0));}',
      '.lp-v-pill{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:700;}',
      '.lp-v-pill-ok{background:rgba(16,185,129,0.16);color:#059669;}',
      'html.dark .lp-v-pill-ok{color:#34d399;}',
      '.lp-v-pill-warn{background:rgba(245,158,11,0.18);color:#b45309;}',
      'html.dark .lp-v-pill-warn{color:#fbbf24;}',
      '.lp-v-pill-danger{background:rgba(239,68,68,0.18);color:#dc2626;}',
      'html.dark .lp-v-pill-danger{color:#f87171;}',
      '.lp-v-metrics-row{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:12px;color:var(--muted,var(--lg-ink-muted,#64748b));}',
      '.lp-v-metrics-row b{color:var(--text,var(--lg-ink,#0f172a));}',
      '.lp-v-sanity-box{padding:7px 10px;border-radius:9px;font-size:12px;line-height:1.45;}',
      '.lp-v-sanity-ok{display:flex;align-items:center;gap:6px;background:rgba(16,185,129,0.1);color:#047857;}',
      'html.dark .lp-v-sanity-ok{color:#6ee7b7;}',
      '.lp-v-sanity-capped{background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.32);color:#92400e;}',
      'html.dark .lp-v-sanity-capped{color:#fde68a;}',
      '.lp-v-sanity-title{display:flex;align-items:center;gap:6px;font-weight:700;margin-bottom:4px;}',
      '.lp-v-sanity-capped ul{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:2px;}',
      '.lp-v-summary{font-size:13px;line-height:1.55;color:var(--text,var(--lg-ink,#1e293b));padding:9px 12px;border-radius:10px;background:var(--bg-soft,var(--lg-wash,rgba(148,163,184,0.08)));border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.2)));}',
      '.lp-v-crit-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;}',
      '.lp-v-crit-box{padding:9px 11px;border-radius:10px;background:var(--bg-soft,var(--lg-wash,rgba(148,163,184,0.07)));border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.18)));font-size:12px;line-height:1.45;}',
      '.lp-v-crit-box b{display:block;margin-bottom:3px;color:var(--primary,#10b981);}',
      '.lp-v-crit-box p{margin:0;color:var(--text,var(--lg-ink,#334155));}',
      '.lp-v-lists-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;}',
      '.lp-v-list-card{padding:11px 12px;border-radius:11px;background:var(--bg-soft,var(--lg-wash,rgba(148,163,184,0.06)));border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.2)));}',
      '.lp-v-list-card h5{margin:0 0 8px;font-size:12.5px;font-weight:800;color:var(--text,var(--lg-ink,#1e293b));}',
      '.lp-v-items{display:flex;flex-direction:column;gap:7px;}',
      '.lp-v-item{padding:8px 10px;border-radius:9px;background:var(--card,rgba(255,255,255,0.04));border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.16)));}',
      '.lp-v-item.is-flagged{border-color:rgba(239,68,68,0.45);background:rgba(239,68,68,0.07);}',
      '.lp-v-item-top{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;flex-wrap:wrap;}',
      '.lp-v-diff{font-size:12.5px;line-height:1.4;}',
      '.lp-v-orig{color:#e11d48;text-decoration:line-through;text-decoration-color:rgba(225,29,72,0.45);}',
      'html.dark .lp-v-orig{color:#fda4af;}',
      '.lp-v-arrow{margin:0 5px;color:var(--muted,#94a3b8);}',
      '.lp-v-fix{color:#059669;}',
      'html.dark .lp-v-fix{color:#34d399;}',
      '.lp-v-note{margin-top:4px;font-size:11.5px;color:var(--muted,var(--lg-ink-muted,#64748b));line-height:1.4;}',
      '.lp-v-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:700;white-space:nowrap;}',
      '.lp-v-ok{background:rgba(16,185,129,0.14);color:#059669;border:1px solid rgba(16,185,129,0.28);}',
      'html.dark .lp-v-ok{color:#34d399;}',
      '.lp-v-warn{background:rgba(239,68,68,0.16);color:#dc2626;border:1px solid rgba(239,68,68,0.34);}',
      'html.dark .lp-v-warn{color:#f87171;}',
      '.lp-v-advisory{background:rgba(59,130,246,0.14);color:#2563eb;border:1px solid rgba(59,130,246,0.26);}',
      'html.dark .lp-v-advisory{color:#60a5fa;}',
      '.lp-u-shell{margin-top:12px;display:flex;flex-direction:column;gap:10px;}',
      '.lp-u-hero{display:grid;grid-template-columns:165px minmax(0,1fr);gap:12px;padding:13px 15px;border-radius:14px;border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.24)));background:var(--bg-soft,var(--lg-wash,rgba(148,163,184,0.08)));}',
      '.lp-u-score-col{display:flex;flex-direction:column;justify-content:center;padding-right:12px;border-right:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.2)));}',
      '.lp-u-kicker{font-size:10.5px;font-weight:800;letter-spacing:0.45px;text-transform:uppercase;color:var(--muted,var(--lg-ink-muted,#64748b));}',
      '.lp-u-score{font-size:28px;font-weight:900;line-height:1.15;color:var(--primary,var(--lg-accent,#10b981));margin:3px 0;}',
      '.lp-u-level{font-size:12px;font-weight:700;color:var(--text,var(--lg-ink,#1e293b));}',
      '.lp-u-meta-col{display:flex;flex-direction:column;gap:8px;min-width:0;}',
      '.lp-u-badges{display:flex;flex-wrap:wrap;gap:6px;align-items:center;}',
      '.lp-u-tabs{display:flex;gap:6px;overflow-x:auto;flex-wrap:nowrap;padding-bottom:4px;scroll-snap-type:x proximity;}',
      '.lp-u-tab{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:7px 12px;border-radius:11px;border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.22)));background:var(--bg-soft,var(--lg-wash,rgba(148,163,184,0.06)));color:var(--text,var(--lg-ink,#1e293b));font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap;flex-shrink:0;scroll-snap-align:start;transition:border-color 0.15s ease,background 0.15s ease;}',
      '.lp-u-tab.active{border-color:var(--primary,var(--lg-accent,#10b981));background:rgba(16,185,129,0.13);}',
      '.lp-u-tab-sc{padding:2px 7px;border-radius:999px;font-size:11px;font-weight:800;background:rgba(148,163,184,0.18);}',
      '.lp-u-tab.active .lp-u-tab-sc{background:var(--primary,var(--lg-accent,#10b981));color:#ffffff;}',
      '.lp-u-panel{padding:13px 14px;border-radius:13px;border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.22)));background:var(--bg-soft,var(--lg-wash,rgba(148,163,184,0.06)));display:flex;flex-direction:column;gap:10px;}',
      '.lp-u-panel-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;}',
      '.lp-u-panel-head h4{margin:0;font-size:14.5px;font-weight:800;color:var(--text,var(--lg-ink,#1e293b));}',
      '.lp-u-tip{padding:9px 11px;border-radius:10px;border-left:3px solid var(--primary,var(--lg-accent,#10b981));background:rgba(16,185,129,0.08);font-size:12.5px;line-height:1.5;color:var(--text,var(--lg-ink,#1e293b));}',
      '.lp-u-vocab-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;}',
      '.lp-u-vocab-card{padding:9px 11px;border-radius:10px;border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.2)));background:var(--card,rgba(255,255,255,0.04));display:flex;flex-direction:column;gap:4px;font-size:12px;}',
      '.lp-u-btn{display:inline-flex;align-items:center;gap:5px;min-height:36px;padding:5px 10px;border-radius:9px;border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.26)));background:var(--card,rgba(255,255,255,0.06));color:var(--text,var(--lg-ink,#1e293b));font-size:12px;font-weight:700;cursor:pointer;text-decoration:none;}',
      '.lp-u-btn.is-active,.lp-u-btn.is-saved{border-color:var(--primary,var(--lg-accent,#10b981));background:rgba(16,185,129,0.15);color:#059669;}',
      'html.dark .lp-u-btn.is-active,html.dark .lp-u-btn.is-saved{color:#34d399;}',
      '.lp-u-sample-box{padding:11px 13px;border-radius:11px;border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.22)));background:var(--card,rgba(255,255,255,0.04));font-size:13.5px;line-height:1.7;white-space:pre-line;overflow-wrap:anywhere;}',
      '.lp-u-compare{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}',
      '.lp-u-compare-col{padding:10px 12px;border-radius:10px;border:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.2)));background:var(--card,rgba(255,255,255,0.04));font-size:12.8px;line-height:1.65;white-space:pre-line;overflow-wrap:anywhere;}',
      '.lp-u-compare-col.is-up{border-color:rgba(16,185,129,0.38);background:rgba(16,185,129,0.07);}',
      '@media (max-width:768px){.lp-u-hero{grid-template-columns:minmax(0,1fr);}.lp-u-score-col{border-right:none;border-bottom:1px solid var(--border,var(--lg-hairline,rgba(148,163,184,0.2)));padding-right:0;padding-bottom:8px;}.lp-u-compare{grid-template-columns:minmax(0,1fr);}.lp-u-btn{min-height:44px;}}'
    ].join('');
    document.head.appendChild(style);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', injectSharedStyles);
    } else {
      injectSharedStyles();
    }
  }

  var internalDeps = {
    DEFAULT_GEMINI_MODEL: DEFAULT_GEMINI_MODEL,
    callLlmJson: callLlmJson,
    canUseProxy: canUseProxy,
    cleanSummaryVi: cleanSummaryVi,
    compressChartImageToBase64: compressChartImageToBase64,
    escHtml: escHtml,
    formatFriendlyErrorVi: formatFriendlyErrorVi,
    getConfig: getConfig,
    getTokenBudgetSummary: getTokenBudgetSummary,
    isPhraseAlreadyInEssay: isPhraseAlreadyInEssay,
    locateQuoteInSource: locateQuoteInSource,
    normalizeForMatch: normalizeForMatch,
    parseJsonLenient: parseJsonLenient,
    renderQuoteBadgeHtml: renderQuoteBadgeHtml,
    safeIntOrNull: safeIntOrNull,
    svgIcon: svgIcon,
    updateByokActionAvg: updateByokActionAvg,
    verifyQuoteInSource: verifyQuoteInSource
  };

  var api = {
    version: '2.3.0',
    STORAGE_KEYS: STORAGE_KEYS,
    DEFAULT_GEMINI_MODEL: DEFAULT_GEMINI_MODEL,
    DEFAULT_OPENAI_MODEL: DEFAULT_OPENAI_MODEL,
    MODEL_PRESETS: MODEL_PRESETS,
    normalizeGeminiModel: normalizeGeminiModel,
    canUseProxy: canUseProxy,
    isSafeAiBaseUrl: isSafeAiBaseUrl,
    getAiConnectionMode: getAiConnectionMode,
    formatFriendlyErrorVi: formatFriendlyErrorVi,
    testAiConnection: testAiConnection,
    parseJsonLenient: parseJsonLenient,
    stripThinkingTags: stripThinkingTags,
    cleanSummaryVi: cleanSummaryVi,
    normalizeForMatch: normalizeForMatch,
    locateQuoteInSource: locateQuoteInSource,
    verifyQuoteInSource: verifyQuoteInSource,
    callLlmJson: callLlmJson,
    compressChartImageToBase64: compressChartImageToBase64,
    fetchProxyQuotaStatus: fetchProxyQuotaStatus,
    getCachedQuotaStatus: getCachedQuotaStatus,
    extractClientUsage: extractClientUsage,
    getByokDailyUsage: getByokDailyUsage,
    recordByokTokenUsage: recordByokTokenUsage,
    updateByokActionAvg: updateByokActionAvg,
    resetByokDailyUsage: resetByokDailyUsage,
    getTokenBudgetSummary: getTokenBudgetSummary,
    getConfig: getConfig,
    saveConfig: saveConfig,
    renderQuoteBadgeHtml: renderQuoteBadgeHtml,
    injectSharedStyles: injectSharedStyles
  };

  var loadedModules = {};
  Object.defineProperty(api, '_registerModule', {
    enumerable: false,
    configurable: false,
    writable: false,
    value: function (name, modFactory) {
      var modName = String(name || '').trim();
      if (!modName || typeof modFactory !== 'function') return api;
      if (loadedModules[modName]) return api;
      var modExports = modFactory(internalDeps, api);
      if (modExports && typeof modExports === 'object') {
        Object.assign(api, modExports);
      }
      loadedModules[modName] = true;
      return api;
    }
  });
  Object.defineProperty(api, '_loadedModules', {
    enumerable: false,
    configurable: false,
    get: function () {
      return Object.keys(loadedModules);
    }
  });

  return api;
});
