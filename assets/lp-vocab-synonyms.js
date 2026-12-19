/* LinguaPath — Shared Synonym & Confusable-Meaning Guard (Zero-PII, Offline-First)
 * Prevents synonyms / overlapping Vietnamese definitions / homophone Pinyin from colliding
 * in Quiz distractors, Match boards, and Cloze checks across IELTS, TOEIC, HSK, and L/R/S.
 */
(function (root) {
  "use strict";

  const GENERIC_VI_SCAFFOLD = new Set([
    "có thể", "làm cho", "thuộc về", "liên quan đến", "dùng để", "một cách",
    "mang tính", "có tính", "chỉ sự", "tạo thành", "dùng sau", "dùng trước",
    "để chỉ", "hậu tố", "tiền tố", "có nghĩa là", "tức là", "gọi là",
    "nói về", "trở nên", "làm ra", "đưa ra", "đặt ra", "làm việc", "sử dụng"
  ]);

  const VI_STOPWORDS = new Set([
    "của", "và", "hoặc", "hay", "một", "các", "những", "sự", "việc", "cái",
    "người", "bị", "được", "để", "cho", "với", "trong", "về", "từ", "theo",
    "như", "khi", "là", "có", "ở", "tại", "ra", "vào", "lên", "xuống",
    "đến", "tới", "làm", "đi", "lại", "này", "đó", "kia", "rất", "đã",
    "đang", "sẽ", "không", "chưa", "chỉ", "hơn", "nhất", "cùng", "cũng",
    "bằng", "qua", "bởi", "vì", "nên", "mà", "thì", "nhưng", "tuy", "nếu",
    "cách", "thứ", "điều", "chỗ", "nơi", "lúc", "loại", "mọi", "tất", "cả"
  ]);

  const GENERIC_EN_CLAUSES = new Set([
    "to be", "to do", "to make", "to have", "to get", "to go", "to come",
    "to take", "to give", "to use", "to put", "to see", "to say", "to tell",
    "to become", "to seem", "to feel", "to look", "to keep", "to let",
    "something", "someone", "somebody", "anything", "anyone"
  ]);

  const JUNK_VI_CLAUSES = new Set([
    "v.v", "vv", "etc", "vd", "n", "v", "adj", "adv", "prep", "conj", "pron", "int", "phr"
  ]);

  const REGISTER_RE = /^\s*\((?:formal|informal|approving|disapproving|old-fashioned|literary|humorous|specialist|slang|spoken|written|uk|us|br|am|especially[^)]*|usually[^)]*|often[^)]*|sometimes[^)]*|plural|singular|fig\.?|figurative|countable|uncountable)\)\s*/gi;

  const SVG_COMPARE = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3h5v5"/><path d="M8 3H3v5"/><path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3"/><path d="m15 9 6-6"/></svg>';
  const SVG_PAUSE = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';
  const SVG_ARROW_RIGHT = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
  const SVG_INFO = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>';

  const CJK_RE = /[\u3400-\u4dbf\u4e00-\u9fff]/;

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normSpaces(s) {
    return String(s == null ? "" : s).normalize("NFC").replace(/\s+/g, " ").trim();
  }

  function normWord(s) {
    return normSpaces(String(s == null ? "" : s).toLowerCase().replace(/[’‘`]/g, "'"));
  }

  function normPinyin(s) {
    return normSpaces(String(s == null ? "" : s).toLowerCase().replace(/[’‘`]/g, "'"));
  }

  function stripToneMarksBasic(s) {
    return String(s == null ? "" : s)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/ü/gi, "u")
      .replace(/ǖ|ǘ|ǚ|ǜ/gi, "u")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  }

  function getViDef(item) {
    if (!item) return "";
    if (item.defVi) return normSpaces(item.defVi);
    const raw = String(item.defRaw || "");
    if (!raw) return "";
    const parts = raw.split(/\r?\n/);
    const viLines = [];
    for (let i = 0; i < parts.length; i++) {
      const line = parts[i].trim();
      if (!line) continue;
      if (line.startsWith("=")) break;
      viLines.push(line);
      if (viLines.length >= 2) break;
    }
    return normSpaces(viLines.join("; "));
  }

  function stripLeadingPosAndParens(s) {
    let txt = String(s || "").replace(/^\s*(?:\([^)]{1,14}\)|\[[^\]]{1,14}\])\s*/g, "");
    const noParens = txt.replace(/\([^)]*\)|\[[^\]]*\]/g, " ");
    const cleaned = normSpaces(noParens);
    return cleaned || normSpaces(txt);
  }

  function normalizeClauseText(s) {
    return normSpaces(
      String(s || "")
        .normalize("NFC")
        .toLowerCase()
        .replace(/[’‘]/g, "'")
        .replace(/[^\p{L}\p{N}\s'-]/gu, " ")
        .replace(/^-+|-+$/g, "")
    );
  }

  function extractViClauses(viDef) {
    if (!viDef) return [];
    const prepared = stripLeadingPosAndParens(viDef);
    const rawPieces = prepared.split(/[;,\n\/•|]+/);
    const out = [];
    const seen = new Set();
    for (let i = 0; i < rawPieces.length; i++) {
      const c = normalizeClauseText(rawPieces[i]);
      if (!c || seen.has(c)) continue;
      if (JUNK_VI_CLAUSES.has(c) || GENERIC_VI_SCAFFOLD.has(c)) continue;
      if (c.length < 2 && !CJK_RE.test(c)) continue;
      seen.add(c);
      out.push(c);
    }
    return out;
  }

  function normDefVi(itemOrStr) {
    const raw = typeof itemOrStr === "string" ? itemOrStr : getViDef(itemOrStr);
    if (!raw) return "";
    return normalizeClauseText(stripLeadingPosAndParens(raw));
  }

  function extractViTokens(viDef) {
    const norm = normalizeClauseText(stripLeadingPosAndParens(viDef));
    if (!norm) return new Set();
    const parts = norm.split(/\s+/);
    const out = new Set();
    for (let i = 0; i < parts.length; i++) {
      const t = parts[i];
      if (!t || VI_STOPWORDS.has(t)) continue;
      if (t.length < 2 && !CJK_RE.test(t)) continue;
      out.add(t);
    }
    return out;
  }

  function extractEnGlossRaw(item) {
    if (!item) return "";
    if (item.defEn) return normSpaces(item.defEn);
    const raw = String(item.defRaw || "");
    if (!raw) return "";
    const lines = raw.split(/\r?\n/);
    const eqLines = [];
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.startsWith("=")) {
        eqLines.push(line.replace(/^=+\s*/, "").trim());
      }
    }
    return normSpaces(eqLines.join("; "));
  }

  function normalizeEnClause(s) {
    let t = String(s || "").replace(REGISTER_RE, "").trim();
    t = t.replace(/\([^)]*\)/g, " ");
    t = t.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9\s'-]/g, " ");
    t = normSpaces(t);
    return t;
  }

  function extractEnClauses(enGloss) {
    if (!enGloss) return [];
    const pieces = String(enGloss).split(/[;,]|\bor\b/i);
    const out = [];
    const seen = new Set();
    for (let i = 0; i < pieces.length; i++) {
      const c = normalizeEnClause(pieces[i]);
      if (!c || c.length < 6 || seen.has(c)) continue;
      if (GENERIC_EN_CLAUSES.has(c)) continue;
      const wc = c.split(/\s+/).filter(Boolean).length;
      if (wc < 2) continue;
      // Avoid ultra-generic 2-word stubs like "to help", "a person", "in order"
      if (wc === 2 && /^(?:to|a|an|the|in|of|for)\s+\w+$/i.test(c)) continue;
      seen.add(c);
      out.push(c);
    }
    return out;
  }

  function getExplicitSynonyms(item, collocationsMap) {
    const out = new Set();
    if (!item) return out;
    const wNorm = normWord(item.word);
    if (Array.isArray(item.synonyms)) {
      for (let i = 0; i < item.synonyms.length; i++) {
        const s = normWord(item.synonyms[i]);
        if (s && s !== wNorm) out.add(s);
      }
    }
    if (collocationsMap && wNorm) {
      const info = collocationsMap[wNorm];
      if (info && Array.isArray(info.synonyms)) {
        for (let i = 0; i < info.synonyms.length; i++) {
          const s = normWord(info.synonyms[i]);
          if (s && s !== wNorm) out.add(s);
        }
      }
    }
    return out;
  }

  function getCollocationsList(item, collocationsMap) {
    const wNorm = normWord(item && item.word);
    if (collocationsMap && wNorm && collocationsMap[wNorm] && Array.isArray(collocationsMap[wNorm].collocations)) {
      return collocationsMap[wNorm].collocations;
    }
    if (item && Array.isArray(item.collocations)) return item.collocations;
    return [];
  }

  function truncateAtWord(text, maxLen) {
    const s = normSpaces(text);
    if (!s || s.length <= maxLen) return s;
    const slice = s.slice(0, maxLen);
    const sp = slice.lastIndexOf(" ");
    if (sp >= Math.floor(maxLen * 0.6)) return slice.slice(0, sp).replace(/[,;:\-–—]+$/, "") + "…";
    return slice.replace(/[,;:\-–—]+$/, "") + "…";
  }

  function getCollocKeyCount(collocationsMap) {
    if (!collocationsMap || typeof collocationsMap !== "object") return 0;
    try { return Object.keys(collocationsMap).length; } catch (e) { return 0; }
  }

  // Profile cache keyed by item object when no extra collocations are needed;
  // explicitSyns are computed dynamically when collocationsMap changes.
  const baseProfileCache = new WeakMap();

  function getBaseProfile(item) {
    if (!item || typeof item !== "object") {
      return {
        id: "", wordNorm: "", posNorm: "", pinyinNorm: "",
        viDef: "", defViNorm: "", viClauses: [], viTokens: new Set(),
        enGloss: "", enClauses: [], hanVietNorm: ""
      };
    }
    const cached = baseProfileCache.get(item);
    const rawKey = String(item.defVi || "") + "|" + String(item.defRaw || "") + "|" + String(item.defEn || "") + "|" + String(item.word || "") + "|" + String(item.pinyin || "");
    if (cached && cached._rawKey === rawKey) return cached;

    const viDef = getViDef(item);
    const enGloss = extractEnGlossRaw(item);
    const prof = {
      _rawKey: rawKey,
      id: item.id != null ? String(item.id) : "",
      wordNorm: normWord(item.word),
      posNorm: normSpaces(String(item.pos || "").toLowerCase().replace(/[()[\]]/g, "")),
      pinyinNorm: normPinyin(item.pinyin),
      viDef,
      defViNorm: normDefVi(viDef),
      viClauses: extractViClauses(viDef),
      viTokens: extractViTokens(viDef),
      enGloss,
      enClauses: extractEnClauses(enGloss),
      hanVietNorm: normalizeClauseText(item.hanViet || "")
    };
    baseProfileCache.set(item, prof);
    return prof;
  }

  function getProfile(item, opts) {
    const base = getBaseProfile(item);
    const collocationsMap = opts && opts.collocationsMap;
    return {
      id: base.id,
      wordNorm: base.wordNorm,
      posNorm: base.posNorm,
      pinyinNorm: base.pinyinNorm,
      viDef: base.viDef,
      defViNorm: base.defViNorm,
      viClauses: base.viClauses,
      viTokens: base.viTokens,
      enGloss: base.enGloss,
      enClauses: base.enClauses,
      hanVietNorm: base.hanVietNorm,
      explicitSyns: getExplicitSynonyms(item, collocationsMap)
    };
  }

  function phraseInsideClause(shortC, longC) {
    if (!shortC || !longC || shortC === longC) return false;
    if (shortC.length < 5) return false;
    if (GENERIC_VI_SCAFFOLD.has(shortC)) return false;
    const wordsCount = shortC.split(/\s+/).filter(Boolean).length;
    if (wordsCount < 2) return false;
    const idx = longC.indexOf(shortC);
    if (idx === -1) return false;
    const before = idx === 0 ? " " : longC[idx - 1];
    const after = (idx + shortC.length >= longC.length) ? " " : longC[idx + shortC.length];
    return /\s/.test(before) && /\s/.test(after);
  }

  function jaccardSets(a, b) {
    if (!a.size || !b.size) return 0;
    let inter = 0;
    const small = a.size <= b.size ? a : b;
    const big = a.size <= b.size ? b : a;
    small.forEach(tok => { if (big.has(tok)) inter++; });
    if (!inter) return 0;
    return inter / (a.size + b.size - inter);
  }

  function areConfusable(a, b, opts) {
    if (!a || !b) return { confusable: false, reason: null };
    if (a === b) return { confusable: true, reason: "same_id" };
    if (a.id != null && b.id != null && String(a.id) === String(b.id)) {
      return { confusable: true, reason: "same_id" };
    }
    const o = opts || {};
    const excludeSameWord = o.excludeSameWord !== false;
    const excludeSamePinyin = !!o.excludeSamePinyin;
    const cmap = o.collocationsMap;

    const pa = getBaseProfile(a);
    const pb = getBaseProfile(b);

    // Tier 1: exact same word / homophone pinyin
    if (excludeSameWord && pa.wordNorm && pa.wordNorm === pb.wordNorm) {
      return { confusable: true, reason: "same_word" };
    }
    if (excludeSamePinyin && pa.pinyinNorm && pa.pinyinNorm === pb.pinyinNorm) {
      return { confusable: true, reason: "same_pinyin" };
    }

    // Tier 2: explicit declared synonyms (bidirectional)
    if (pa.wordNorm && pb.wordNorm) {
      const sa = getExplicitSynonyms(a, cmap);
      if (sa.has(pb.wordNorm)) return { confusable: true, reason: "explicit_syn" };
      const sb = getExplicitSynonyms(b, cmap);
      if (sb.has(pa.wordNorm)) return { confusable: true, reason: "explicit_syn" };
    }

    // Tier 3: Vietnamese definition equivalence & overlap
    if (pa.defViNorm && pb.defViNorm && pa.defViNorm === pb.defViNorm) {
      return { confusable: true, reason: "exact_vi" };
    }

    if (pa.viClauses.length && pb.viClauses.length) {
      const setB = new Set(pb.viClauses);
      for (let i = 0; i < pa.viClauses.length; i++) {
        if (setB.has(pa.viClauses[i])) return { confusable: true, reason: "vi_clause" };
      }
      for (let i = 0; i < pa.viClauses.length; i++) {
        const ca = pa.viClauses[i];
        for (let j = 0; j < pb.viClauses.length; j++) {
          const cb = pb.viClauses[j];
          if (ca.length <= cb.length ? phraseInsideClause(ca, cb) : phraseInsideClause(cb, ca)) {
            return { confusable: true, reason: "vi_phrase" };
          }
        }
      }
    }

    if (pa.viTokens.size >= 2 && pb.viTokens.size >= 2) {
      if (jaccardSets(pa.viTokens, pb.viTokens) >= 0.6) {
        return { confusable: true, reason: "vi_overlap" };
      }
    }

    // Tier 4: shared English gloss clause (e.g. "to tell a story")
    if (pa.enClauses.length && pb.enClauses.length) {
      const enB = new Set(pb.enClauses);
      for (let i = 0; i < pa.enClauses.length; i++) {
        if (enB.has(pa.enClauses[i])) return { confusable: true, reason: "en_gloss" };
      }
    }

    return { confusable: false, reason: null };
  }

  function shuffleCopy(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }

  function pickSafeDistractors(target, pool, count, opts) {
    const want = typeof count === "number" && count > 0 ? count : 3;
    const o = opts || {};
    const samePosRatio = typeof o.samePosRatio === "number" ? o.samePosRatio : 0.7;
    const srcPool = Array.isArray(pool) ? pool : [];
    const fallbackPool = Array.isArray(o.fallbackPool) ? o.fallbackPool : null;
    if (!target || !srcPool.length) return [];

    const out = [];
    const usedIds = new Set([target.id != null ? String(target.id) : "__target__"]);
    const targetWordNorm = normWord(target.word);
    const targetPos = normSpaces(String(target.pos || "").toLowerCase());
    const wantSamePos = !!targetPos && Math.random() < samePosRatio;

    function isSafeAgainstAll(c) {
      if (!c) return false;
      const cid = c.id != null ? String(c.id) : null;
      if (cid !== null && usedIds.has(cid)) return false;
      if (areConfusable(target, c, o).confusable) return false;
      for (let i = 0; i < out.length; i++) {
        if (areConfusable(out[i], c, o).confusable) return false;
      }
      return true;
    }

    function takeFromPool(list, requireSamePos, strict) {
      if (!list || !list.length || out.length >= want) return;
      // Fast random sampling first for large pools
      const sampleCap = Math.min(list.length, 90);
      for (let s = 0; s < sampleCap && out.length < want; s++) {
        const c = list[Math.floor(Math.random() * list.length)];
        if (!c) continue;
        const cid = c.id != null ? String(c.id) : null;
        if (cid !== null && usedIds.has(cid)) continue;
        if (requireSamePos && normSpaces(String(c.pos || "").toLowerCase()) !== targetPos) continue;
        if (strict) {
          if (!isSafeAgainstAll(c)) continue;
        } else {
          if (targetWordNorm && normWord(c.word) === targetWordNorm) continue;
          if (out.some(x => normWord(x.word) === normWord(c.word))) continue;
        }
        if (cid !== null) usedIds.add(cid);
        out.push(c);
      }
      if (out.length >= want) return;
      // Deterministic shuffled full scan if pool is small or crowded
      const ordered = shuffleCopy(list);
      for (let i = 0; i < ordered.length && out.length < want; i++) {
        const c = ordered[i];
        if (!c) continue;
        const cid = c.id != null ? String(c.id) : null;
        if (cid !== null && usedIds.has(cid)) continue;
        if (requireSamePos && normSpaces(String(c.pos || "").toLowerCase()) !== targetPos) continue;
        if (strict) {
          if (!isSafeAgainstAll(c)) continue;
        } else {
          if (targetWordNorm && normWord(c.word) === targetWordNorm) continue;
          if (out.some(x => normWord(x.word) === normWord(c.word))) continue;
        }
        if (cid !== null) usedIds.add(cid);
        out.push(c);
      }
    }

    // Pass 1: same POS, strict
    if (wantSamePos) takeFromPool(srcPool, true, true);
    // Pass 2: any POS, strict
    takeFromPool(srcPool, false, true);
    // Pass 3: fallback pool, strict
    if (fallbackPool && fallbackPool !== srcPool) takeFromPool(fallbackPool, false, true);
    // Pass 4: emergency relax meaning (still block same id & same word)
    takeFromPool(srcPool, false, false);
    if (fallbackPool && fallbackPool !== srcPool) takeFromPool(fallbackPool, false, false);

    return out;
  }

  function maskWordInPhrase(phrase, word) {
    const p = normSpaces(phrase);
    const w = normSpaces(word);
    if (!p || !w) return p;
    const esc = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp("\\b" + esc + "\\w*\\b", "gi");
    const masked = p.replace(re, "___");
    return masked !== p ? masked : "";
  }

  function uniqueEnSnippet(item, peers, maxLen) {
    const p = getBaseProfile(item);
    if (!p.enGloss) return "";
    const peerEnClauses = new Set();
    for (let i = 0; i < peers.length; i++) {
      const pp = getBaseProfile(peers[i]);
      for (let j = 0; j < pp.enClauses.length; j++) peerEnClauses.add(pp.enClauses[j]);
    }
    // Keep original casing & register tag like (formal) when choosing a distinguishing clause
    const rawParts = p.enGloss.split(/[;,]+/).map(normSpaces).filter(Boolean);
    const distinctParts = [];
    for (let i = 0; i < rawParts.length; i++) {
      const part = rawParts[i];
      // Split "or" only if it leaves something distinct
      const subParts = part.split(/\s+or\s+/i).map(normSpaces).filter(Boolean);
      const keptSub = subParts.filter(sp => {
        const norm = normalizeEnClause(sp);
        return norm && !peerEnClauses.has(norm);
      });
      if (keptSub.length) distinctParts.push(keptSub.join(" / "));
    }
    const chosen = distinctParts.length ? distinctParts[0] : rawParts[0];
    return truncateAtWord(chosen || "", maxLen);
  }

  function buildDisambiguationCue(item, peers, opts) {
    const o = opts || {};
    const lang = o.lang || (item && CJK_RE.test(String(item.word || "")) ? "zh" : "en");
    const cmap = o.collocationsMap;
    const p = getBaseProfile(item);

    if (lang === "zh") {
      // 1. Prefer Hán-Việt if distinct
      const hv = normSpaces(item.hanViet || "");
      if (hv) {
        const allPeerHv = new Set(peers.map(pr => normalizeClauseText(pr.hanViet || "")));
        if (!allPeerHv.has(p.hanVietNorm)) return "Hán-Việt: " + truncateAtWord(hv, 26);
      }
      // 2. Distinct English gloss
      const enCue = uniqueEnSnippet(item, peers, 38);
      if (enCue) return enCue;
      // 3. Distinct POS
      if (item.pos) {
        const peerPos = new Set(peers.map(pr => getBaseProfile(pr).posNorm));
        if (!peerPos.has(p.posNorm)) return normSpaces(item.pos);
      }
      // 4. Fallback: character count + first pinyin letter
      const py = normSpaces(item.pinyin || "");
      const len = String(item.word || "").length;
      if (py) return len + " chữ · Pinyin: " + py[0] + "…";
      return len ? (len + " chữ Hán") : "";
    }

    // English (IELTS / TOEIC / s4-vocab-engine)
    // 1. Distinct English gloss snippet (preserves register like (formal))
    const enCue = uniqueEnSnippet(item, peers, 42);
    if (enCue) {
      const peerEnSnips = new Set(peers.map(pr => normalizeEnClause(uniqueEnSnippet(pr, [item], 42))));
      if (!peerEnSnips.has(normalizeEnClause(enCue))) return enCue;
    }
    // 2. Masked collocation cue (doesn't reveal the word directly!)
    const colls = getCollocationsList(item, cmap);
    for (let i = 0; i < colls.length; i++) {
      const masked = maskWordInPhrase(colls[i], item.word);
      if (masked && masked.length <= 42) return "Cụm: " + masked;
    }
    // 3. Distinct POS
    if (item.pos) {
      const peerPos = new Set(peers.map(pr => getBaseProfile(pr).posNorm));
      if (!peerPos.has(p.posNorm)) return normSpaces(item.pos);
    }
    // 4. Fallback: first letter + length (only if peers actually differ)
    const w = normSpaces(item.word || "");
    if (w) return "Bắt đầu: " + w[0] + "… (" + w.length + " ký tự)";
    return "";
  }

  function pickSafeMatchBatch(queue, maxPairs, opts) {
    const cap = typeof maxPairs === "number" && maxPairs > 0 ? maxPairs : 6;
    const o = opts || {};
    const maxDefLen = typeof o.maxDefLen === "number" && o.maxDefLen > 0 ? o.maxDefLen : 75;
    const src = Array.isArray(queue) ? queue : [];
    const windowSize = Math.min(src.length, Math.max(cap * 6, 40));

    const selected = [];
    const skipped = [];
    const usedIds = new Set();

    // First pass: prefer non-confusable words from front window
    for (let i = 0; i < windowSize && selected.length < cap; i++) {
      const w = src[i];
      if (!w) continue;
      const wid = w.id != null ? String(w.id) : ("__idx_" + i);
      if (usedIds.has(wid)) continue;
      let collides = false;
      for (let j = 0; j < selected.length; j++) {
        if (areConfusable(w, selected[j], o).confusable) { collides = true; break; }
      }
      if (collides) {
        skipped.push(w);
      } else {
        usedIds.add(wid);
        selected.push(w);
      }
    }

    // Second pass: if remaining words are scarce (end of lesson), fill from skipped
    for (let i = 0; i < skipped.length && selected.length < cap; i++) {
      const w = skipped[i];
      const wid = w.id != null ? String(w.id) : "";
      if (wid && usedIds.has(wid)) continue;
      if (wid) usedIds.add(wid);
      selected.push(w);
    }

    // Detect collisions among selected items (either confusable OR identical visible text)
    const displayDefById = {};
    const cuesById = {};
    const defKeyById = {};
    let hasCollisions = false;

    for (let i = 0; i < selected.length; i++) {
      const w = selected[i];
      const wid = String(w.id != null ? w.id : i);
      displayDefById[wid] = truncateAtWord(getViDef(w), maxDefLen);
    }

    for (let i = 0; i < selected.length; i++) {
      const w = selected[i];
      const wid = String(w.id != null ? w.id : i);
      const dispW = normalizeClauseText(displayDefById[wid]);
      const peers = [];
      for (let j = 0; j < selected.length; j++) {
        if (i === j) continue;
        const other = selected[j];
        const oid = String(other.id != null ? other.id : j);
        const dispO = normalizeClauseText(displayDefById[oid]);
        if ((dispW && dispW === dispO) || areConfusable(w, other, o).confusable) {
          peers.push(other);
        }
      }
      if (peers.length) {
        hasCollisions = true;
        cuesById[wid] = buildDisambiguationCue(w, peers, o);
      } else {
        cuesById[wid] = "";
      }
      const cueNorm = normalizeClauseText(cuesById[wid]);
      defKeyById[wid] = (dispW || normWord(w.word)) + "|" + cueNorm;
    }

    return {
      items: selected,
      cuesById,
      defKeyById,
      displayDefById,
      hasCollisions
    };
  }

  function englishStemVariants(wordNorm) {
    const out = new Set([wordNorm]);
    if (!wordNorm || wordNorm.includes(" ") || wordNorm.length < 4) return out;
    if (wordNorm.endsWith("ing") && wordNorm.length > 5) {
      const base = wordNorm.slice(0, -3);
      out.add(base);
      out.add(base + "e");
    }
    if (wordNorm.endsWith("ied") && wordNorm.length > 4) {
      out.add(wordNorm.slice(0, -3) + "y");
    } else if (wordNorm.endsWith("ed") && wordNorm.length > 4) {
      out.add(wordNorm.slice(0, -2));
      out.add(wordNorm.slice(0, -1));
    }
    if (wordNorm.endsWith("ies") && wordNorm.length > 4) {
      out.add(wordNorm.slice(0, -3) + "y");
    } else if (wordNorm.endsWith("es") && wordNorm.length > 4) {
      out.add(wordNorm.slice(0, -2));
      out.add(wordNorm.slice(0, -1));
    } else if (wordNorm.endsWith("s") && !wordNorm.endsWith("ss") && wordNorm.length > 3) {
      out.add(wordNorm.slice(0, -1));
    }
    return out;
  }

  function checkClozeSynonym(rawInput, target, pool, opts) {
    const no = { isSynonym: false, matchedWord: "", hintText: "" };
    if (!rawInput || !target) return no;
    const o = opts || {};
    const lang = o.lang || (CJK_RE.test(String(target.word || "")) ? "zh" : "en");
    const cmap = o.collocationsMap;
    const srcPool = Array.isArray(pool) ? pool : [];
    const targetWordNorm = normWord(target.word);

    if (lang === "zh") {
      const raw = String(rawInput).trim();
      if (!raw) return no;
      const stripFn = typeof o.stripDiacriticsFn === "function" ? o.stripDiacriticsFn : stripToneMarksBasic;
      const rawNormPy = stripFn(raw);
      const rawNormPyU = rawNormPy.replace(/v/g, "u");
      const targetPyNorm = stripFn(target.pinyin || "");

      let matched = null;
      for (let i = 0; i < srcPool.length; i++) {
        const w = srcPool[i];
        if (!w || w.id === target.id) continue;
        if (normWord(w.word) === targetWordNorm) continue;
        const hitHanzi = raw === w.word || (w.trad && raw === w.trad);
        let hitPy = false;
        if (!hitHanzi && rawNormPy && rawNormPy.length >= 2) {
          const wPy = stripFn(w.pinyin || "");
          const wPyU = wPy.replace(/v/g, "u");
          const wNum = stripFn(String(w.pinyinNum || "").replace(/[1-5]/g, ""));
          const wNumU = wNum.replace(/v/g, "u");
          // Skip if it's actually the target's own pinyin
          if (rawNormPy !== targetPyNorm && (rawNormPy === wPy || rawNormPyU === wPyU || rawNormPy === wNum || rawNormPyU === wNumU)) {
            hitPy = true;
          }
        }
        if (!hitHanzi && !hitPy) continue;
        if (areConfusable(target, w, { collocationsMap: cmap }).confusable) {
          matched = w;
          break;
        }
      }
      if (!matched) return no;
      const len = String(target.word || "").length;
      const hvHint = target.hanViet ? `Hán-Việt «${target.hanViet}»` : "";
      const pyFirst = target.pinyin ? `Pinyin bắt đầu «${String(target.pinyin)[0]}…»` : "";
      const targetHint = [len ? `${len} chữ Hán` : "", hvHint || pyFirst].filter(Boolean).join(", ");
      return {
        isSynonym: true,
        matchedWord: matched.word,
        hintText: `Gần đúng — «${matched.word}» (${matched.pinyin || ""}) là từ đồng nghĩa! Câu này cần từ ${targetHint}. Hãy gõ lại (không bị trừ SRS).`
      };
    }

    // English
    const inpNorm = normWord(rawInput);
    if (!inpNorm || inpNorm === targetWordNorm) return no;
    const variants = englishStemVariants(inpNorm);
    const explicitSyns = getExplicitSynonyms(target, cmap);
    let matchedWord = "";

    variants.forEach(v => {
      if (!matchedWord && v !== targetWordNorm && explicitSyns.has(v)) matchedWord = v;
    });

    if (!matchedWord) {
      for (let i = 0; i < srcPool.length; i++) {
        const w = srcPool[i];
        if (!w || w.id === target.id) continue;
        const wn = normWord(w.word);
        if (!wn || wn === targetWordNorm) continue;
        if (!variants.has(wn)) continue;
        if (areConfusable(target, w, { collocationsMap: cmap }).confusable) {
          matchedWord = w.word;
          break;
        }
      }
    }

    if (!matchedWord) return no;
    const tw = normSpaces(target.word || "");
    const first = tw ? tw[0] : "";
    const hint = `Gần đúng — «${matchedWord}» là từ đồng nghĩa! Câu này cần từ bắt đầu bằng «${first}…» (${tw.length} ký tự). Hãy gõ lại (không bị trừ SRS).`;
    return { isSynonym: true, matchedWord, hintText: hint };
  }

  // Inverted index cache per pool array for fast O(1) lookup on large vocab lists (5k+ HSK)
  const indexCache = new WeakMap();

  function getOrBuildPoolIndex(pool, collocationsMap) {
    if (!Array.isArray(pool) || !pool.length) return null;
    const ckCount = getCollocKeyCount(collocationsMap);
    const cached = indexCache.get(pool);
    if (cached && cached.len === pool.length && cached.ckCount === ckCount && cached.cmapRef === collocationsMap) {
      return cached;
    }

    const byWord = new Map();
    const byDefVi = new Map();
    const byViClause = new Map();
    const byEnClause = new Map();
    const reverseExplicit = new Map();

    function pushMap(map, key, item) {
      if (!key) return;
      let arr = map.get(key);
      if (!arr) { arr = []; map.set(key, arr); }
      arr.push(item);
    }

    for (let i = 0; i < pool.length; i++) {
      const item = pool[i];
      if (!item) continue;
      const p = getBaseProfile(item);
      if (p.wordNorm) pushMap(byWord, p.wordNorm, item);
      if (p.defViNorm) pushMap(byDefVi, p.defViNorm, item);
      for (let j = 0; j < p.viClauses.length; j++) pushMap(byViClause, p.viClauses[j], item);
      for (let j = 0; j < p.enClauses.length; j++) pushMap(byEnClause, p.enClauses[j], item);
      const syns = getExplicitSynonyms(item, collocationsMap);
      syns.forEach(s => pushMap(reverseExplicit, s, item));
    }

    const idx = { len: pool.length, ckCount, cmapRef: collocationsMap, byWord, byDefVi, byViClause, byEnClause, reverseExplicit };
    indexCache.set(pool, idx);
    return idx;
  }

  function findSynonymsInPool(target, pool, opts) {
    if (!target || !Array.isArray(pool) || !pool.length) return [];
    const o = opts || {};
    const maxPeers = typeof o.maxPeers === "number" && o.maxPeers > 0 ? o.maxPeers : 3;
    const cmap = o.collocationsMap;
    const idx = getOrBuildPoolIndex(pool, cmap);
    if (!idx) return [];

    const pt = getBaseProfile(target);
    const candidates = new Set();
    const addAll = arr => { if (arr) for (let i = 0; i < arr.length; i++) candidates.add(arr[i]); };

    // Explicit synonyms forward & reverse
    const targetSyns = getExplicitSynonyms(target, cmap);
    targetSyns.forEach(s => addAll(idx.byWord.get(s)));
    if (pt.wordNorm) addAll(idx.reverseExplicit.get(pt.wordNorm));

    // Exact Vietnamese definition & clauses
    if (pt.defViNorm) addAll(idx.byDefVi.get(pt.defViNorm));
    for (let i = 0; i < pt.viClauses.length; i++) addAll(idx.byViClause.get(pt.viClauses[i]));

    // Shared English gloss clauses
    for (let i = 0; i < pt.enClauses.length; i++) addAll(idx.byEnClause.get(pt.enClauses[i]));

    const reasonRank = { explicit_syn: 4, exact_vi: 3, vi_clause: 2, en_gloss: 2, vi_phrase: 1, vi_overlap: 1 };
    const seenWords = new Set([pt.wordNorm]);
    const scored = [];

    candidates.forEach(c => {
      if (!c || c === target) return;
      if (target.id != null && c.id != null && String(target.id) === String(c.id)) return;
      const pc = getBaseProfile(c);
      if (!pc.wordNorm || seenWords.has(pc.wordNorm)) return;
      const check = areConfusable(target, c, { collocationsMap: cmap });
      if (!check.confusable || check.reason === "same_word" || check.reason === "same_id") return;
      seenWords.add(pc.wordNorm);

      let score = (reasonRank[check.reason] || 1) * 10;
      if (target.topic && c.topic && target.topic === c.topic) score += 8;
      if (target.level != null && c.level != null && target.level === c.level) score += 4;
      if (pt.posNorm && pc.posNorm && pt.posNorm === pc.posNorm) score += 5;
      if (pt.defViNorm && pc.defViNorm && pt.defViNorm === pc.defViNorm) score += 6;
      if (targetSyns.has(pc.wordNorm)) score += 6;
      scored.push({ item: c, reason: check.reason, score });
    });

    scored.sort((a, b) => b.score - a.score || normWord(a.item.word).localeCompare(normWord(b.item.word)));
    return scored.slice(0, maxPeers);
  }

  function formatNuance(item, targetItem, opts) {
    const o = opts || {};
    const lang = o.lang || (item && CJK_RE.test(String(item.word || "")) ? "zh" : "en");
    const cmap = o.collocationsMap;
    const p = getBaseProfile(item);
    const pt = targetItem ? getBaseProfile(targetItem) : null;

    if (lang === "zh") {
      const parts = [];
      if (item.pinyin) parts.push(normSpaces(item.pinyin));
      if (item.hanViet) parts.push("HV: " + normSpaces(item.hanViet));
      if (p.enGloss) parts.push(truncateAtWord(p.enGloss, 68));
      else if (p.viDef && (!pt || p.defViNorm !== pt.defViNorm || item === targetItem)) {
        parts.push(truncateAtWord(p.viDef, 68));
      }
      return parts.join(" · ") || p.viDef;
    }

    // English
    const enShort = p.enGloss ? truncateAtWord(p.enGloss, 92) : "";
    const viDiff = p.viDef && pt && item !== targetItem && p.defViNorm !== pt.defViNorm
      ? truncateAtWord(p.viDef, 52)
      : "";
    if (viDiff && enShort) return `${viDiff} · ${enShort}`;
    if (enShort) return enShort;
    const colls = getCollocationsList(item, cmap);
    if (colls.length) return "Cụm hay gặp: " + truncateAtWord(colls[0], 64);
    return truncateAtWord(p.viDef, 80);
  }

  function ensureStyles() {
    if (typeof document === "undefined" || !document.head) return;
    if (document.getElementById("lpVocabSynStyles")) return;
    const style = document.createElement("style");
    style.id = "lpVocabSynStyles";
    style.textContent = `
      .lp-syn-box {
        margin-top: 10px;
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid rgba(180, 120, 20, 0.28);
        background: rgba(245, 158, 11, 0.08);
        color: var(--text, #1e293b);
        text-align: left;
        font-size: 13px;
        line-height: 1.45;
        transition: border-color 0.18s ease, background 0.18s ease;
        max-width: 100%;
        box-sizing: border-box;
      }
      .lp-syn-box.is-compact { padding: 9px 11px; font-size: 12.5px; }
      .lp-syn-box.is-holdable { cursor: pointer; }
      .lp-syn-box.is-held {
        border-color: var(--primary, #2563eb);
        background: rgba(37, 99, 235, 0.07);
        cursor: default;
      }
      .lp-syn-hd {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 7px;
      }
      .lp-syn-title {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-weight: 800;
        font-size: 11.5px;
        text-transform: uppercase;
        letter-spacing: 0.03em;
        color: #b45309;
      }
      .lp-syn-box.is-held .lp-syn-title { color: var(--primary, #2563eb); }
      .lp-syn-actions { display: inline-flex; align-items: center; gap: 6px; }
      .lp-syn-hold-btn,
      .lp-syn-next-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        border: 1px solid rgba(180, 120, 20, 0.35);
        background: var(--card, #fff);
        color: var(--text, #1e293b);
        min-height: 28px;
        line-height: 1.2;
      }
      .lp-syn-next-btn {
        display: none;
        background: var(--primary, #2563eb);
        color: #fff;
        border-color: var(--primary, #2563eb);
      }
      .lp-syn-box.is-held .lp-syn-hold-btn { display: none; }
      .lp-syn-box.is-held .lp-syn-next-btn { display: inline-flex; }
      .lp-syn-list { display: flex; flex-direction: column; gap: 6px; }
      .lp-syn-row {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: 4px 8px;
        align-items: baseline;
        padding: 5px 8px;
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.58);
        border: 1px solid rgba(15, 23, 42, 0.06);
      }
      .lp-syn-row.is-target {
        background: rgba(37, 99, 235, 0.08);
        border-color: rgba(37, 99, 235, 0.22);
      }
      .lp-syn-word-wrap {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        white-space: nowrap;
      }
      .lp-syn-word {
        font-weight: 800;
        color: var(--text, #0f172a);
        background: none;
        border: none;
        padding: 0;
        font: inherit;
        font-weight: 800;
        cursor: pointer;
        text-decoration: none;
      }
      button.lp-syn-word:hover { text-decoration: underline; color: var(--primary, #2563eb); }
      .lp-syn-badge {
        font-size: 10px;
        font-weight: 800;
        padding: 1px 5px;
        border-radius: 999px;
        background: var(--primary, #2563eb);
        color: #fff;
        letter-spacing: 0.02em;
      }
      .lp-syn-nuance {
        color: var(--muted, #475569);
        font-size: 12px;
        overflow-wrap: anywhere;
        min-width: 0;
      }
      .lp-match-cue {
        margin-top: 4px;
        padding-top: 3px;
        border-top: 1px dashed rgba(100, 116, 139, 0.35);
        font-size: 11px;
        line-height: 1.25;
        color: var(--muted, #64748b);
        font-weight: 600;
        overflow-wrap: anywhere;
      }
      .lp-cloze-syn-hint {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 12px;
        border-radius: 10px;
        background: rgba(245, 158, 11, 0.14);
        border: 1px solid rgba(180, 120, 20, 0.38);
        color: #92400e;
        font-weight: 700;
        font-size: 13px;
        line-height: 1.4;
        text-align: left;
        max-width: 100%;
        box-sizing: border-box;
      }
      .text-input.syn-hint,
      .spell-input.syn-hint {
        border-color: #d97706 !important;
        box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.2) !important;
      }
      [data-theme="dark"] .lp-syn-box,
      .dark .lp-syn-box,
      body.dark .lp-syn-box,
      html.dark .lp-syn-box {
        background: rgba(245, 158, 11, 0.11);
        border-color: rgba(251, 191, 36, 0.3);
        color: var(--text, #f1f5f9);
      }
      [data-theme="dark"] .lp-syn-box.is-held,
      .dark .lp-syn-box.is-held,
      body.dark .lp-syn-box.is-held,
      html.dark .lp-syn-box.is-held {
        background: rgba(96, 165, 250, 0.13);
        border-color: rgba(96, 165, 250, 0.55);
      }
      [data-theme="dark"] .lp-syn-title,
      .dark .lp-syn-title,
      body.dark .lp-syn-title,
      html.dark .lp-syn-title { color: #fbbf24; }
      [data-theme="dark"] .lp-syn-box.is-held .lp-syn-title,
      .dark .lp-syn-box.is-held .lp-syn-title,
      body.dark .lp-syn-box.is-held .lp-syn-title,
      html.dark .lp-syn-box.is-held .lp-syn-title { color: #93c5fd; }
      [data-theme="dark"] .lp-syn-row,
      .dark .lp-syn-row,
      body.dark .lp-syn-row,
      html.dark .lp-syn-row {
        background: rgba(15, 23, 42, 0.45);
        border-color: rgba(148, 163, 184, 0.16);
      }
      [data-theme="dark"] .lp-syn-row.is-target,
      .dark .lp-syn-row.is-target,
      body.dark .lp-syn-row.is-target,
      html.dark .lp-syn-row.is-target {
        background: rgba(59, 130, 246, 0.18);
        border-color: rgba(96, 165, 250, 0.35);
      }
      [data-theme="dark"] .lp-syn-nuance,
      .dark .lp-syn-nuance,
      body.dark .lp-syn-nuance,
      html.dark .lp-syn-nuance { color: var(--muted, #cbd5e1); }
      [data-theme="dark"] .lp-syn-hold-btn,
      .dark .lp-syn-hold-btn,
      body.dark .lp-syn-hold-btn,
      html.dark .lp-syn-hold-btn {
        background: rgba(15, 23, 42, 0.72);
        border-color: rgba(251, 191, 36, 0.35);
        color: #f8fafc;
      }
      [data-theme="dark"] .lp-cloze-syn-hint,
      .dark .lp-cloze-syn-hint,
      body.dark .lp-cloze-syn-hint,
      html.dark .lp-cloze-syn-hint {
        background: rgba(245, 158, 11, 0.16);
        border-color: rgba(251, 191, 36, 0.42);
        color: #fde68a;
      }
      @media (max-width: 640px) {
        .lp-syn-row { grid-template-columns: minmax(0, 1fr); gap: 2px; }
        .lp-syn-hold-btn,
        .lp-syn-next-btn { min-height: 44px; padding: 8px 14px; font-size: 12.5px; }
      }
      @media (prefers-reduced-motion: reduce) {
        .lp-syn-box { transition: none; }
      }
    `;
    document.head.appendChild(style);
  }

  function renderContrastBoxHtml(target, pool, opts) {
    ensureStyles();
    const o = opts || {};
    const peers = findSynonymsInPool(target, pool, {
      collocationsMap: o.collocationsMap,
      maxPeers: o.maxPeers || 3
    });
    if (!peers.length) return "";

    const lang = o.lang || (CJK_RE.test(String(target.word || "")) ? "zh" : "en");
    const compact = !!o.compact;
    const showHoldBtn = !!o.showHoldBtn;
    const enableDict = !!o.enableDictTrigger;
    const course = o.course ? String(o.course) : "";
    const holdExpr = o.holdCallbackExpr ? String(o.holdCallbackExpr) : "";
    const nextExpr = o.continueCallbackExpr ? String(o.continueCallbackExpr) : "";

    function wordEl(item) {
      const wTxt = escHtml(item.word || "");
      if (enableDict) {
        const dictAttrs = lang === "zh"
          ? `data-dict-term="${wTxt}" data-dict-lang="zh" data-hsk-id="${escHtml(item.id || "")}"`
          : `data-dict-term="${wTxt}" data-dict-kind="syn"${course ? ` data-dict-course="${escHtml(course)}"` : ""}`;
        return `<button type="button" class="lp-syn-word lp-dict-trigger" ${dictAttrs} onclick="event.stopPropagation()" title="Chạm để tra từ điển">${wTxt}</button>`;
      }
      return `<span class="lp-syn-word">${wTxt}</span>`;
    }

    const rows = [
      { item: target, isTarget: true },
      ...peers.map(p => ({ item: p.item, isTarget: false }))
    ];

    const rowsHtml = rows.map(r => {
      const nuance = formatNuance(r.item, target, { lang, collocationsMap: o.collocationsMap });
      return `<div class="lp-syn-row${r.isTarget ? " is-target" : ""}">
        <span class="lp-syn-word-wrap">${wordEl(r.item)}${r.isTarget ? `<span class="lp-syn-badge">Từ này</span>` : ""}</span>
        <span class="lp-syn-nuance">${escHtml(nuance)}</span>
      </div>`;
    }).join("");

    const holdActions = showHoldBtn && holdExpr
      ? `<span class="lp-syn-actions">
          <button type="button" class="lp-syn-hold-btn" onclick="${escHtml(holdExpr)}">${SVG_PAUSE}<span>Giữ xem</span></button>
          ${nextExpr ? `<button type="button" class="lp-syn-next-btn" onclick="event.stopPropagation();${escHtml(nextExpr)}"><span>Tiếp tục</span>${SVG_ARROW_RIGHT}</button>` : ""}
        </span>`
      : "";

    const boxClick = (showHoldBtn && holdExpr) ? ` onclick="${escHtml(holdExpr)}"` : "";
    const title = compact ? "Phân biệt nhanh" : "Phân biệt từ đồng nghĩa";

    return `<div class="lp-syn-box${compact ? " is-compact" : ""}${showHoldBtn && holdExpr ? " is-holdable" : ""}"${boxClick}>
      <div class="lp-syn-hd">
        <span class="lp-syn-title">${SVG_COMPARE}<span>${title}</span></span>
        ${holdActions}
      </div>
      <div class="lp-syn-list">${rowsHtml}</div>
    </div>`;
  }

  function renderClozeHintHtml(hintText) {
    ensureStyles();
    if (!hintText) return "";
    return `<span class="lp-cloze-syn-hint">${SVG_INFO}<span>${escHtml(hintText)}</span></span>`;
  }

  const api = {
    version: "1.0.0",
    ensureStyles,
    normWord,
    normPinyin,
    getViDef,
    normDefVi,
    extractViClauses,
    extractEnClauses,
    getProfile,
    areConfusable,
    pickSafeDistractors,
    pickSafeMatchBatch,
    buildDisambiguationCue,
    checkClozeSynonym,
    findSynonymsInPool,
    formatNuance,
    renderContrastBoxHtml,
    renderClozeHintHtml
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.LPVocabSynonyms = api;
    if (typeof document !== "undefined" && document.readyState !== "loading") {
      ensureStyles();
    } else if (typeof document !== "undefined") {
      document.addEventListener("DOMContentLoaded", ensureStyles, { once: true });
    }
  }
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
