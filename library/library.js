/**
 * LinguaPath — Tủ Sách & Tài Liệu Controller (library.js v3)
 * - Bookshelf view (IndexedDB), Multi-format upload/paste modal, Auto/Manual Language & Course selection.
 * - Full-Screen Immersive Reader (Apple Books / Kindle / Readwise / WeRead style):
 *   100vw x 100vh text-only canvas, single-tap chrome toggle, 4 full-bleed paper themes,
 *   Aa appearance popover, slide-out TOC drawer, Scroll & Horizontal Paged modes, browser Fullscreen API.
 * - Step 2 Smart Reader Integration:
 *   Tap-to-lookup EN & ZH words via LPDict/S4Dict, Longest-Match HSK + Intl.Segmenter("zh") segmentation,
 *   toggleable Pinyin <ruby> (Off / HSK 3+ / All), AWL & HSK underlines, 1-click 2-way SRS collector & Book Vocab Drawer.
 */
(function () {
  "use strict";

  const DB = window.LPLibraryDB;
  const Parsers = window.LPLibraryParsers;
  const PREFS_KEY = "lp_library_reader_prefs_v2";
  const SHELF_PREFS_KEY = "lp_library_shelf_prefs_v1";
  const SAMPLES_SEEDED_KEY = "lp_library_samples_seeded_v1";
  const HINT_SEEN_KEY = "lp_library_tap_hint_v1";
  const VOCAB_KEY = "lp_library_vocab_v1";
  const PWA_CACHE_PREFIX = "lp-free-";
  const PWA_SHELL_PREFIX = PWA_CACHE_PREFIX + "shell-v";
  const PWA_SHELL_FALLBACK = PWA_SHELL_PREFIX + "222";
  const PWA_OFFLINE_CACHE = PWA_CACHE_PREFIX + "offline-v1";
  const PWA_WHISPER_CACHE = PWA_CACHE_PREFIX + "whisper-v1";
  const PWA_OWNED_LEGACY_CACHES = new Set([]);
  const PWA_SHARED_LEGACY_SHELLS = new Set(["linguapath-cache-v167"]);
  const PWA_SHARED_LEGACY_OFFLINE = "linguapath-offline-packs-v1";
  const PWA_SHARED_LEGACY_WHISPER = new Set(["lp-whisper-runtime-v1", "transformers-cache"]);
  const PWA_CORE_ASSETS = [
    "./index.html", "./manifest.json", "./icon-192.png",
    "./assets/s4-ui.css", "./assets/s4-ui.js", "./auth.js",
    "./assets/ghibli/ghibli-theme.css", "./assets/ghibli/ghibli-theme.js",
    "./assets/s4-word-dict.js", "./assets/lp-vocab-collector.js", "./assets/s4-offline.js",
    "./settings/index.html",
    "./library/index.html", "./library/library.css", "./library/tokens-parchment.css",
    "./library/library-collections.js", "./library/library-tts.js", "./library/library-translate.js", "./library/library.js",
    "./assets/lp-library-db.js", "./assets/lp-library-parsers.js"
  ];

  const COVER_PALETTES = {
    ielts: "linear-gradient(135deg, #1d4ed8, #0f766e)",
    hsk: "linear-gradient(135deg, #b91c1c, #d97706)",
    toeic: "linear-gradient(135deg, #b45309, #0284c7)",
    bilingual: "linear-gradient(135deg, #6d28d9, #0f766e)"
  };

  const COURSE_LABELS = {
    ielts: "IELTS",
    hsk: "HSK Tiếng Trung",
    toeic: "TOEIC",
    bilingual: "Song ngữ"
  };

  const WIDTH_MAP = {
    narrow: "560px",
    medium: "680px",
    wide: "840px",
    full: "none"
  };

  const PAPER_META = {
    white: { hex: "#ffffff", dark: false },
    ivory: { hex: "#faf6ee", dark: false },
    sepia: { hex: "#efe4cd", dark: false },
    sage: { hex: "#e1ece3", dark: false },
    slate: { hex: "#1c2128", dark: true },
    midnight: { hex: "#0f172a", dark: true },
    amoled: { hex: "#050709", dark: true }
  };
  const DARK_PAPERS = new Set(["slate", "midnight", "amoled"]);

  // Curated high-value IELTS/Academic AWL highlight stems for subtle reading cues
  const AWL_WORDS = new Set([
    "urbanization", "fundamentally", "transformed", "permeable", "metropolitan", "significantly",
    "radiation", "disparity", "phenomenon", "empirical", "observations", "consequently",
    "municipal", "unprecedented", "accelerates", "emissions", "exacerbates", "respiratory",
    "vulnerable", "mitigation", "infrastructure", "evapotranspiration", "ambient", "resilience",
    "biodiversity", "subsidize", "ecological", "sustainable", "methodology", "hypothesis",
    "paradigm", "correlation", "prevalence", "fluctuation", "conservation", "legislation",
    "contemporary", "synthesis", "cognitive", "demographic", "socioeconomic", "theoretical",
    "inevitable", "substantial", "deteriorate", "allocate", "implement", "comprehensive",
    "innovation", "efficiency", "productivity", "procurement", "reimbursement", "subsidiary",
    "compliance", "incentive", "persuasive", "coherent", "profound", "intricate", "magnificent",
    "cascading", "treasures", "sacrificed", "chronicle", "instigated", "depreciate"
  ]);

  let books = [];
  let activeFilter = "all";
  let searchQuery = "";
  let shelfPrefs = (() => {
    const d = { view: "grid", sort: "recent" };
    try {
      const o = JSON.parse(localStorage.getItem(SHELF_PREFS_KEY));
      if (o && typeof o === "object") {
        if (o.view === "list" || o.view === "grid") d.view = o.view;
        if (["recent", "title", "progress", "size"].includes(o.sort)) d.sort = o.sort;
      }
    } catch (e) {}
    return d;
  })();
  let shelfCoverUrls = [];
  let activeBook = null;
  let activeChapterIdx = 0;
  let activeChapterData = null;
  let activeChapterParagraphs = [];
  let activeChapterCues = null;
  let activeBookBookmarks = [];
  let activeReaderAssetUrls = new Map();
  let tocGalleryUrls = [];
  let pendingParsedFile = null;
  let activeParseController = null;
  let parseSessionSeq = 0;
  let pendingRawFile = null;
  let selectedImageMode = "optimized";
  let replaceBookId = null;
  let previewCoverUrl = "";
  let activeAddTab = "file";
  let scrollSaveTimer = null;
  let restoreScrollTimer = null;
  let chapterReady = false;
  let chapterNavSeq = 0;
  let progressWriteSeq = 0;

  function cancelRestoreScrollTimer() {
    if (restoreScrollTimer) {
      clearTimeout(restoreScrollTimer);
      restoreScrollTimer = null;
    }
  }
  let hintTimer = null;
  let chromeIntroTimer = null;
  let hskBridgePromise = null;
  let whisperPromise = null;
  let zhSegmenter = null;
  let highlightObserver = null;
  let wakeLockSentinel = null;

  // Reader UI state
  let chromeVisible = false;
  let aaOpen = false;
  let activeAaTab = "theme";
  let tocOpen = false;
  let activeTocTab = "chapters";
  let tocChapterFilter = "";
  let vocabOpen = false;
  let moreMenuOpen = false;
  let searchBarOpen = false;
  let lightboxList = [];
  let lightboxIdx = 0;
  let lightboxZoomed = false;
  let lightboxUrl = "";
  let lightboxSessionId = 0;
  let audioDockOpen = false;
  let activeAudioTab = "player";
  let activeAudioUrl = "";
  let audioLoadSessionId = 0;
  let wakeLockSessionId = 0;
  let abPointA = null;
  let abPointB = null;
  const AUDIO_RATES = [0.75, 1.0, 1.25, 1.5];
  let audioRateIdx = 1;
  let ttsPlaying = false;
  let ttsSessionId = 0;
  let shadowRecording = false;
  let shadowRecorder = null;
  let shadowMediaStream = null;
  let shadowSessionId = 0;
  let shadowChunks = [];
  let vocabScope = "book";
  let pagedIdx = 0;
  let pagedTotal = 1;
  let pagedStride = 0;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchIgnoreSwipe = false;

  try {
    if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
      zhSegmenter = new Intl.Segmenter("zh", { granularity: "word" });
    }
  } catch (e) {}

  function createDefaultReaderPrefs() {
    const isDarkHost = document.documentElement.classList.contains("dark");
    return {
      scheme: "auto",
      paper: isDarkHost ? "amoled" : "ivory",
      lastLightPaper: "ivory",
      lastDarkPaper: "amoled",
      customColors: false,
      customBg: "#faf6ee",
      customInk: "#241e16",
      dim: 0,
      warmth: 0,
      fontSize: 19,
      font: "serif",
      lineHeight: 1.85,
      paraGap: 0.95,
      weight: "400",
      align: "left",
      indent: false,
      width: "medium",
      mode: "scroll",
      tapMode: "smart",
      pinyin: "hsk3",
      highlight: true,
      pageMarks: true,
      dimImgs: true,
      wakeLock: false
    };
  }

  let readerPrefs = (() => {
    const defaults = createDefaultReaderPrefs();
    try {
      const o = JSON.parse(localStorage.getItem(PREFS_KEY));
      if (o && typeof o === "object") {
        if (o.paper === "paper") o.paper = "ivory";
        const merged = Object.assign(defaults, o);
        if (merged.paper && PAPER_META[merged.paper]) {
          if (DARK_PAPERS.has(merged.paper)) merged.lastDarkPaper = merged.paper;
          else merged.lastLightPaper = merged.paper;
        } else {
          merged.paper = defaults.paper;
        }
        return merged;
      }
    } catch (e) {}
    return defaults;
  })();

  function savePrefs() {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(readerPrefs)); } catch (e) {}
  }

  function hexToRgb(hex) {
    const clean = String(hex || "").trim().replace(/^#/, "");
    const full = clean.length === 3
      ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
      : clean.slice(0, 6);
    if (!/^[0-9a-fA-F]{6}$/.test(full)) return { r: 250, g: 246, b: 238 };
    const n = parseInt(full, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function relLuminance(rgb) {
    const toLin = (c) => {
      const v = c / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLin(rgb.r) + 0.7152 * toLin(rgb.g) + 0.0722 * toLin(rgb.b);
  }

  function contrastRatio(bgHex, inkHex) {
    const l1 = relLuminance(hexToRgb(bgHex));
    const l2 = relLuminance(hexToRgb(inkHex));
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  function getEffectiveDarkPaper(prefs) {
    const p = prefs || readerPrefs;
    if (p.customColors) {
      return relLuminance(hexToRgb(p.customBg)) < 0.28;
    }
    return DARK_PAPERS.has(p.paper);
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fmtBytes(bytes) {
    const n = Number(bytes || 0);
    if (n < 1024) return n + " B";
    if (n < 1048576) return (n / 1024).toFixed(1) + " KB";
    return (n / 1048576).toFixed(1) + " MB";
  }

  function countHarvestedWords() {
    if (window.LPVocabCollector) return window.LPVocabCollector.count();
    try {
      const raw = JSON.parse(localStorage.getItem(VOCAB_KEY) || "{}");
      if (Array.isArray(raw)) return raw.length;
      if (raw && typeof raw === "object") return Object.keys(raw).length;
    } catch (e) {}
    return 0;
  }

  function getEl(id) { return document.getElementById(id); }

  function isReaderOpen() {
    const rv = getEl("readerView");
    return Boolean(rv && !rv.classList.contains("hidden"));
  }

  function hasHanzi(s) {
    return /[\u4e00-\u9fff]/.test(String(s || ""));
  }

  // Lazy-load HSK Bridge once when reading Chinese or Bilingual books
  function ensureHskBridgeForReader() {
    if (window.LP_DICT_HSK_BRIDGE && window.LP_DICT_HSK_BRIDGE.zh) {
      return Promise.resolve(true);
    }
    if (hskBridgePromise) return hskBridgePromise;
    if (window.S4Dict && typeof window.S4Dict.ensureHskBridgeLoaded === "function") {
      hskBridgePromise = window.S4Dict.ensureHskBridgeLoaded();
      hskBridgePromise.then((ok) => { if (!ok) hskBridgePromise = null; });
      return hskBridgePromise;
    }
    hskBridgePromise = new Promise((resolve) => {
      try {
        const s = document.createElement("script");
        s.src = "../assets/s4-dict-hsk-bridge.js?v=1";
        s.async = true;
        s.onload = () => resolve(Boolean(window.LP_DICT_HSK_BRIDGE));
        s.onerror = () => { hskBridgePromise = null; resolve(false); };
        document.head.appendChild(s);
      } catch (e) {
        hskBridgePromise = null;
        resolve(false);
      }
    });
    return hskBridgePromise;
  }

  // ---------------------------------------------------------------------------
  // Smart EN + ZH Tokenizer (Longest-Match HSK + Intl.Segmenter + Pinyin Ruby)
  // ---------------------------------------------------------------------------
  function segmentChineseRun(runText) {
    const bridge = window.LP_DICT_HSK_BRIDGE && window.LP_DICT_HSK_BRIDGE.zh;
    const out = [];
    let i = 0;
    const len = runText.length;

    while (i < len) {
      let matched = null;
      if (bridge) {
        const maxTry = Math.min(4, len - i);
        for (let l = maxTry; l >= 2; l--) {
          const cand = runText.slice(i, i + l);
          if (bridge[cand]) {
            matched = { text: cand, entry: bridge[cand] };
            break;
          }
        }
      }

      if (matched) {
        out.push(matched);
        i += matched.text.length;
        continue;
      }

      // Try Intl.Segmenter for multi-char non-HSK words
      if (zhSegmenter) {
        let segWord = "";
        const iter = zhSegmenter.segment(runText.slice(i, i + 12));
        for (const seg of iter) {
          segWord = seg.segment;
          break;
        }
        if (segWord && segWord.length >= 2) {
          const hit = bridge && bridge[segWord];
          out.push({ text: segWord, entry: hit || null });
          i += segWord.length;
          continue;
        }
      }

      const ch = runText[i];
      out.push({ text: ch, entry: (bridge && bridge[ch]) || null });
      i += 1;
    }

    return out;
  }

  function renderChineseTokenHtml(tok, savedSet, pinyinMode) {
    const w = tok.text;
    const entry = tok.entry;
    const py = Array.isArray(entry) ? (entry[0] || "") : "";
    const lvl = Array.isArray(entry) ? Number(entry[1] || 0) : 0;
    const isSaved = savedSet.has(w);
    const isAdv = lvl >= 4;

    let cls = "lp-word-tok is-zh";
    if (isAdv) cls += " is-hsk-adv";
    if (isSaved) cls += " is-saved";

    const showPy = Boolean(py) && (pinyinMode === "all" || (pinyinMode === "hsk3" && (lvl >= 3 || isSaved)));
    const inner = showPy
      ? `<ruby class="lp-zh-ruby">${esc(w)}<rt>${esc(py)}</rt></ruby>`
      : esc(w);

    return `<span class="${cls}" data-dict-word="${esc(w)}" data-dict-lang="zh" data-norm="${esc(w)}">${inner}</span>`;
  }

  function tokenizeParagraphHtml(rawPara, paraIdx, savedSet, pinyinMode) {
    // Split into Chinese Hanzi runs, English words, or other characters/punctuation
    const re = /([\u4e00-\u9fff]+|\p{Script=Latin}[\p{Script=Latin}\p{M}'-]*)/gu;
    let html = "";
    let last = 0;
    let m;

    while ((m = re.exec(rawPara)) !== null) {
      if (m.index > last) {
        html += esc(rawPara.slice(last, m.index)).replace(/\n/g, "<br>");
      }
      const chunk = m[0];
      const offset = m.index;

      if (hasHanzi(chunk)) {
        const segs = segmentChineseRun(chunk);
        let segOff = offset;
        for (let i = 0; i < segs.length; i++) {
          const tHtml = renderChineseTokenHtml(segs[i], savedSet, pinyinMode);
          html += tHtml.replace("<span ", `<span data-pidx="${paraIdx}" data-off="${segOff}" `);
          segOff += segs[i].text.length;
        }
      } else {
        const cleanWord = chunk.replace(/^['-]+|['-]+$/g, "");
        const norm = cleanWord.toLowerCase();
        if (cleanWord.length >= 2) {
          let cls = "lp-word-tok is-en";
          if (AWL_WORDS.has(norm)) cls += " is-awl";
          if (savedSet.has(norm)) cls += " is-saved";
          html += `<span class="${cls}" data-dict-word="${esc(cleanWord)}" data-dict-lang="en" data-norm="${esc(norm)}" data-pidx="${paraIdx}" data-off="${offset}">${esc(chunk)}</span>`;
        } else {
          html += esc(chunk);
        }
      }

      last = re.lastIndex;
    }

    if (last < rawPara.length) {
      html += esc(rawPara.slice(last)).replace(/\n/g, "<br>");
    }
    return html;
  }

  function extractSentenceAt(paraText, offset) {
    const s = String(paraText || "");
    if (!s) return "";
    const pos = Math.max(0, Math.min(s.length - 1, Number(offset || 0)));
    const stopRe = /[.!?。！？\n]/;

    let start = pos;
    while (start > 0 && !stopRe.test(s[start - 1])) start--;
    let end = pos;
    while (end < s.length && !stopRe.test(s[end])) end++;
    if (end < s.length && stopRe.test(s[end])) end++;

    const sentence = s.slice(start, end).replace(/\s+/g, " ").trim();
    if (sentence.length > 260) {
      const lo = Math.max(0, pos - 110);
      const hi = Math.min(s.length, pos + 130);
      return s.slice(lo, hi).replace(/\s+/g, " ").trim();
    }
    return sentence;
  }

  function refreshSavedHighlightsInDom() {
    const savedSet = window.LPVocabCollector ? window.LPVocabCollector.getSavedNormSet() : new Set();
    document.querySelectorAll("#readerContent .lp-word-tok").forEach((el) => {
      const norm = el.getAttribute("data-norm") || "";
      el.classList.toggle("is-saved", savedSet.has(norm));
    });
    if (savedSet.size > 0) {
      document.querySelectorAll("#readerContent [data-hl-done='1']").forEach((el) => {
        delete el.dataset.hlDone;
      });
      if (typeof scheduleVisibleBlockHighlights === "function") {
        scheduleVisibleBlockHighlights();
      }
    }
    updateVocabCounterUi();
  }

  function updateVocabCounterUi() {
    const badge = getEl("readerVocabCount");
    const shelfStat = getEl("statWordsCount");
    if (window.LPVocabCollector) {
      const bookCnt = activeBook ? window.LPVocabCollector.listByBook(activeBook.id).length : 0;
      const totalCnt = window.LPVocabCollector.count();
      if (badge) badge.textContent = String(bookCnt || totalCnt);
      if (shelfStat) shelfStat.textContent = String(totalCnt);
    }
  }

  // ---------------------------------------------------------------------------
  // Reader Preferences, Theme / Dimmer / Contrast & Panel State
  // ---------------------------------------------------------------------------
  function syncQuickThemeButton(isDarkPaper) {
    const btn = getEl("btnReaderThemeQuick");
    if (!btn) return;
    btn.title = isDarkPaper ? "Chuyển nhanh sang nền Sáng" : "Chuyển nhanh sang nền Tối";
    btn.setAttribute("aria-label", btn.title);
    btn.innerHTML = isDarkPaper
      ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-14.93 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m18 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>'
      : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  }

  async function syncWakeLock() {
    const mySess = ++wakeLockSessionId;
    const want = Boolean(readerPrefs.wakeLock) && isReaderOpen() && !document.hidden;
    if (!want) {
      if (wakeLockSentinel) {
        const old = wakeLockSentinel;
        wakeLockSentinel = null;
        try { await old.release(); } catch (e) {}
      }
      return;
    }
    if (wakeLockSentinel || !("wakeLock" in navigator) || !navigator.wakeLock) return;
    try {
      const sent = await navigator.wakeLock.request("screen");
      if (mySess !== wakeLockSessionId || !readerPrefs.wakeLock || !isReaderOpen() || document.hidden) {
        try { await sent.release(); } catch (e) {}
        return;
      }
      wakeLockSentinel = sent;
      sent.addEventListener("release", () => {
        if (wakeLockSentinel === sent) wakeLockSentinel = null;
      });
    } catch (e) {}
  }

  function captureVisibleAnchor(modeOverride) {
    const vp = getEl("readerViewport");
    const bodyEl = getEl("readerContent");
    const stage = getEl("readerView");
    if (!vp || !bodyEl || !isReaderOpen()) return null;
    const blocks = bodyEl.querySelectorAll("[data-pidx]:not(.lp-word-tok)");
    if (!blocks.length) return null;

    const activeMode = modeOverride || (stage && stage.getAttribute("data-mode")) || readerPrefs.mode || "scroll";
    if (activeMode === "paged") {
      const canvas = getEl("readerCanvas");
      if (!canvas) return null;
      const cr = canvas.getBoundingClientRect();
      for (let i = 0; i < blocks.length; i++) {
        const blk = blocks[i];
        const br = blk.getBoundingClientRect();
        if (br.width > 0 && br.height > 0 && br.right > cr.left + 4 && br.left < cr.right - 4 && br.bottom >= cr.top + 4) {
          let fragRatio = 0;
          let fragStartRatio = 0;
          let fragIdx = 0;
          let fragCount = 1;
          if (typeof blk.getClientRects === "function") {
            const rects = Array.from(blk.getClientRects()).filter((r) => r.width > 0 && r.height > 0);
            if (rects.length > 1) {
              fragCount = rects.length;
              const visIdx = rects.findIndex((r) => r.right > cr.left + 4 && r.left < cr.right - 4 && r.bottom >= cr.top + 4);
              if (visIdx >= 0) {
                fragIdx = visIdx;
                fragRatio = visIdx / (rects.length - 1);
                let totalFragH = 0;
                let beforeFragH = 0;
                for (let j = 0; j < rects.length; j++) {
                  const h = Math.max(0, Number(rects[j].height || 0));
                  totalFragH += h;
                  if (j < visIdx) beforeFragH += h;
                }
                fragStartRatio = totalFragH > 0 ? (beforeFragH / totalFragH) : (visIdx / rects.length);
              }
            }
          }
          return { pidx: blk.getAttribute("data-pidx"), topOffset: br.top - cr.top, fragRatio, fragStartRatio, fragIdx, fragCount };
        }
      }
      return null;
    }

    const vpRect = vp.getBoundingClientRect();
    for (let i = 0; i < blocks.length; i++) {
      const br = blocks[i].getBoundingClientRect();
      if (br.height > 0 && br.bottom >= vpRect.top + 8) {
        let fragRatio = 0;
        const scrolledInto = Math.max(0, vpRect.top - br.top);
        if (scrolledInto > 0 && br.height > vpRect.height) {
          fragRatio = Math.max(0, Math.min(1, scrolledInto / Math.max(1, br.height - vpRect.height)));
        }
        return { pidx: blocks[i].getAttribute("data-pidx"), topOffset: br.top - vpRect.top, fragRatio };
      }
    }
    return null;
  }

  function applyReaderPrefs() {
    const stage = getEl("readerView");
    if (!stage) return;

    // Preserve visible reading anchor across mode/font/spacing/rotation changes
    const vp = getEl("readerViewport");
    const prevMode = stage.getAttribute("data-mode") || readerPrefs.mode || "scroll";
    const savedAnchor = isReaderOpen() ? captureVisibleAnchor(prevMode) : null;

    const size = Math.max(13, Math.min(34, Number(readerPrefs.fontSize || 19)));
    readerPrefs.fontSize = size;
    const lh = Math.max(1.35, Math.min(2.4, Number(readerPrefs.lineHeight || 1.85)));
    readerPrefs.lineHeight = Math.round(lh * 100) / 100;
    const paraGap = Math.max(0.3, Math.min(1.6, Number(readerPrefs.paraGap != null ? readerPrefs.paraGap : 0.95)));
    readerPrefs.paraGap = Math.round(paraGap * 100) / 100;
    const dimPct = Math.max(0, Math.min(60, Number(readerPrefs.dim || 0)));
    const warmthPct = Math.max(0, Math.min(70, Number(readerPrefs.warmth || 0)));
    readerPrefs.dim = dimPct;
    readerPrefs.warmth = warmthPct;

    let paper = PAPER_META[readerPrefs.paper] ? readerPrefs.paper : (readerPrefs.paper === "paper" ? "ivory" : "ivory");
    const scheme = ["auto", "light", "dark"].includes(readerPrefs.scheme) ? readerPrefs.scheme : "auto";
    readerPrefs.scheme = scheme;
    if (!readerPrefs.customColors && scheme === "auto") {
      const osDark = document.documentElement.classList.contains("dark") ||
        (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
      if (osDark && !DARK_PAPERS.has(paper)) {
        paper = PAPER_META[readerPrefs.lastDarkPaper] ? readerPrefs.lastDarkPaper : "amoled";
      } else if (!osDark && DARK_PAPERS.has(paper)) {
        paper = PAPER_META[readerPrefs.lastLightPaper] ? readerPrefs.lastLightPaper : "ivory";
      }
    }
    readerPrefs.paper = paper;

    const font = ["serif", "book", "sans", "round", "cjk", "mono"].includes(readerPrefs.font) ? readerPrefs.font : "serif";
    const weight = ["400", "500", "600"].includes(String(readerPrefs.weight)) ? String(readerPrefs.weight) : "400";
    const align = readerPrefs.align === "justify" ? "justify" : "left";
    const indent = Boolean(readerPrefs.indent);
    const widthKey = WIDTH_MAP[readerPrefs.width] ? readerPrefs.width : "medium";
    const mode = readerPrefs.mode === "paged" ? "paged" : "scroll";
    const tapMode = readerPrefs.tapMode === "kindle" ? "kindle" : "smart";
    const pinyin = ["off", "hsk3", "all"].includes(readerPrefs.pinyin) ? readerPrefs.pinyin : "hsk3";
    const hl = readerPrefs.highlight !== false;
    const pageMarks = readerPrefs.pageMarks !== false;
    const dimImgs = readerPrefs.dimImgs !== false;
    const isCustom = Boolean(readerPrefs.customColors);
    const isDark = isCustom
      ? relLuminance(hexToRgb(readerPrefs.customBg)) < 0.28
      : DARK_PAPERS.has(paper);

    stage.setAttribute("data-paper", paper);
    stage.setAttribute("data-font", font);
    stage.setAttribute("data-mode", mode);
    stage.setAttribute("data-pinyin", pinyin);
    stage.setAttribute("data-hl", hl ? "1" : "0");
    stage.setAttribute("data-is-dark", isDark ? "1" : "0");
    stage.setAttribute("data-page-marks", pageMarks ? "1" : "0");
    stage.setAttribute("data-dim-imgs", dimImgs ? "1" : "0");
    stage.style.setProperty("--r-size", size + "px");
    stage.style.setProperty("--r-lh", String(readerPrefs.lineHeight));
    stage.style.setProperty("--r-para-gap", readerPrefs.paraGap + "em");
    stage.style.setProperty("--r-weight", weight);
    stage.style.setProperty("--r-align", align);
    stage.style.setProperty("--r-indent", indent ? "1.6em" : "0em");
    stage.style.setProperty("--r-measure", WIDTH_MAP[widthKey]);

    const warnEl = getEl("readerContrastWarn");
    if (isCustom) {
      const bg = readerPrefs.customBg || "#faf6ee";
      const ink = readerPrefs.customInk || "#241e16";
      const rgb = hexToRgb(bg);
      stage.style.setProperty("--r-bg", bg);
      stage.style.setProperty("--r-ink", ink);
      stage.style.setProperty("--r-panel", bg);
      stage.style.setProperty("--r-chrome", `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.94)`);
      stage.style.setProperty("--r-muted", isDark ? "rgba(226, 232, 240, 0.72)" : "rgba(51, 65, 85, 0.72)");
      stage.style.setProperty("--r-surface", isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(15, 23, 42, 0.07)");
      stage.style.setProperty("--r-border", isDark ? "rgba(255, 255, 255, 0.14)" : "rgba(15, 23, 42, 0.14)");
      if (warnEl) {
        const ratio = contrastRatio(bg, ink);
        if (ratio < 4.5) {
          warnEl.textContent = `Độ tương phản thấp (${ratio.toFixed(1)}:1 < 4.5:1)`;
          warnEl.classList.remove("hidden");
        } else {
          warnEl.classList.add("hidden");
        }
      }
    } else {
      ["--r-bg", "--r-ink", "--r-panel", "--r-chrome", "--r-muted", "--r-surface", "--r-border"].forEach((k) => {
        stage.style.removeProperty(k);
      });
      if (warnEl) warnEl.classList.add("hidden");
    }

    // Dimmer & Night Warmth overlay (independent layer, zero layout cost)
    const dimOverlay = getEl("readerDimOverlay");
    if (dimOverlay) {
      const dAlpha = (dimPct / 100).toFixed(3);
      const wAlpha = ((warmthPct / 100) * 0.34).toFixed(3);
      if (dimPct <= 0 && warmthPct <= 0) {
        dimOverlay.style.background = "transparent";
      } else {
        dimOverlay.style.background = `linear-gradient(rgba(0,0,0,${dAlpha}), rgba(0,0,0,${dAlpha})), rgba(255, 174, 66, ${wAlpha})`;
      }
    }

    if (isReaderOpen()) {
      const metaTheme = getEl("metaThemeColor");
      const themeHex = isCustom
        ? (readerPrefs.customBg || "#faf6ee")
        : ((PAPER_META[paper] && PAPER_META[paper].hex) || "#faf6ee");
      if (metaTheme && themeHex) metaTheme.setAttribute("content", themeHex);
    }

    syncQuickThemeButton(isDark);

    const setVal = (id, text) => { const el = getEl(id); if (el) el.textContent = text; };
    const setValInput = (id, val) => { const el = getEl(id); if (el) el.value = String(val); };
    const setCheck = (id, checked) => { const el = getEl(id); if (el) el.checked = Boolean(checked); };

    setVal("readerFontSizeVal", size + "px");
    setValInput("readerFontSlider", size);
    setVal("readerLhVal", readerPrefs.lineHeight.toFixed(2).replace(/0$/, ""));
    setValInput("readerLhSlider", readerPrefs.lineHeight);
    setVal("readerParaGapVal", readerPrefs.paraGap.toFixed(2).replace(/0$/, "") + "em");
    setValInput("readerParaGapSlider", readerPrefs.paraGap);
    setVal("readerDimVal", dimPct + "%");
    setValInput("readerDimSlider", dimPct);
    setVal("readerWarmthVal", warmthPct + "%");
    setValInput("readerWarmthSlider", warmthPct);
    setCheck("readerCustomColorToggle", isCustom);
    setValInput("readerCustomBg", readerPrefs.customBg || "#faf6ee");
    setValInput("readerCustomInk", readerPrefs.customInk || "#241e16");
    setCheck("readerIndentToggle", indent);
    setCheck("readerHighlightToggle", hl);
    setCheck("readerPageMarksToggle", pageMarks);
    setCheck("readerDimImagesToggle", dimImgs);
    setCheck("readerWakeLockToggle", Boolean(readerPrefs.wakeLock));

    document.querySelectorAll("#readerSchemeRow [data-scheme]").forEach((b) => {
      b.classList.toggle("active", b.dataset.scheme === scheme);
    });
    document.querySelectorAll("#readerPaperRow [data-paper]").forEach((b) => {
      b.classList.toggle("active", !isCustom && b.dataset.paper === paper);
    });
    document.querySelectorAll("#readerFontFamilyRow [data-font]").forEach((b) => {
      b.classList.toggle("active", b.dataset.font === font);
    });
    document.querySelectorAll("#readerWeightRow [data-weight]").forEach((b) => {
      b.classList.toggle("active", b.dataset.weight === weight);
    });
    document.querySelectorAll("#readerAlignRow [data-align]").forEach((b) => {
      b.classList.toggle("active", b.dataset.align === align);
    });
    document.querySelectorAll("#readerModeRow [data-read-mode]").forEach((b) => {
      b.classList.toggle("active", b.dataset.readMode === mode);
    });
    document.querySelectorAll("#readerWidthRow [data-width]").forEach((b) => {
      b.classList.toggle("active", b.dataset.width === widthKey);
    });
    document.querySelectorAll("#readerTapModeRow [data-tap-mode]").forEach((b) => {
      b.classList.toggle("active", b.dataset.tapMode === tapMode);
    });
    document.querySelectorAll("#readerPinyinRow [data-pinyin]").forEach((b) => {
      b.classList.toggle("active", b.dataset.pinyin === pinyin);
    });

    const pySec = getEl("readerPinyinSection");
    if (pySec && activeBook) {
      const isZhBook = activeBook.course === "hsk" || activeBook.course === "bilingual" || activeBook.detectedLang === "zh" || activeBook.detectedLang === "bilingual";
      pySec.classList.toggle("hidden", !isZhBook);
    }

    if (isReaderOpen()) {
      if (mode === "paged") {
        layoutPagedTrack(false, savedAnchor || null);
      } else {
        unwrapPagedTrack();
        if (savedAnchor && savedAnchor.pidx !== null && vp) {
          const elAfter = vp.querySelector(`#readerContent [data-pidx="${savedAnchor.pidx}"]:not(.lp-word-tok)`);
          if (elAfter) {
            const vpRect = vp.getBoundingClientRect();
            const elRect = elAfter.getBoundingClientRect();
            let extraFragOffset = 0;
            if (prevMode === "paged" && elRect.height > 0) {
              const hasStart = savedAnchor.fragStartRatio !== undefined && savedAnchor.fragStartRatio !== null;
              const startFrac = hasStart
                ? Number(savedAnchor.fragStartRatio)
                : (Number(savedAnchor.fragCount || 0) > 1
                    ? (Number(savedAnchor.fragIdx || 0) / Number(savedAnchor.fragCount))
                    : Number(savedAnchor.fragRatio || 0));
              if (startFrac > 0) {
                const maxExtra = Math.max(0, elRect.height - Math.min(elRect.height, 24));
                extraFragOffset = Math.min(maxExtra, Math.round(elRect.height * Math.max(0, Math.min(1, startFrac))));
              }
            }
            const wantOffset = prevMode === "paged" ? 24 : savedAnchor.topOffset;
            const delta = (elRect.top + extraFragOffset - vpRect.top) - wantOffset;
            if (Math.abs(delta) > 2) vp.scrollTop += delta;
          }
        }
        updateReadingIndicators();
      }
      syncWakeLock();
    }
  }

  function setChromeVisible(show) {
    chromeVisible = Boolean(show);
    clearTimeout(chromeIntroTimer);
    const stage = getEl("readerView");
    const topbar = getEl("readerTopbar");
    const bottombar = getEl("readerBottombar");
    if (stage) stage.classList.toggle("chrome-open", chromeVisible);
    if (topbar) topbar.setAttribute("aria-hidden", chromeVisible ? "false" : "true");
    if (bottombar) bottombar.setAttribute("aria-hidden", chromeVisible ? "false" : "true");
    if (!chromeVisible) {
      setAaOpen(false);
      setMoreMenuOpen(false);
    }
  }

  function setMoreMenuOpen(open) {
    moreMenuOpen = Boolean(open);
    window.S4UI?.notifyBackState?.();
    const menu = getEl("readerMoreMenu");
    const btn = getEl("btnToggleMoreMenu");
    if (menu) menu.classList.toggle("hidden", !moreMenuOpen);
    if (btn) btn.setAttribute("aria-expanded", moreMenuOpen ? "true" : "false");
    if (moreMenuOpen) {
      setAaOpen(false);
    }
  }

  function setSearchBarOpen(open) {
    searchBarOpen = Boolean(open);
    window.S4UI?.notifyBackState?.();
    const bar = getEl("readerSearchBar");
    if (bar) bar.classList.toggle("hidden", !searchBarOpen);
    if (searchBarOpen) {
      setMoreMenuOpen(false);
      setAaOpen(false);
      const inp = getEl("readerBookSearchInput");
      if (inp) setTimeout(() => { inp.focus(); inp.select(); }, 30);
    }
  }

  function setAaTab(tab) {
    activeAaTab = ["theme", "type", "study"].includes(tab) ? tab : "theme";
    document.querySelectorAll("[data-aa-tab]").forEach((b) => {
      b.classList.toggle("active", b.dataset.aaTab === activeAaTab);
    });
    const panes = {
      theme: getEl("aaPaneTheme"),
      type: getEl("aaPaneType"),
      study: getEl("aaPaneStudy")
    };
    Object.keys(panes).forEach((k) => {
      if (panes[k]) panes[k].classList.toggle("hidden", k !== activeAaTab);
    });
  }

  function setAaOpen(open) {
    aaOpen = Boolean(open);
    window.S4UI?.notifyBackState?.();
    const panel = getEl("readerAaPanel");
    const btn = getEl("btnToggleAa");
    if (panel) panel.classList.toggle("hidden", !aaOpen);
    if (btn) btn.setAttribute("aria-expanded", aaOpen ? "true" : "false");
    if (aaOpen) {
      setAaTab(activeAaTab);
      setMoreMenuOpen(false);
      setTocOpen(false);
      setVocabOpen(false);
    }
  }

  function revokeTocGalleryUrls() {
    if (!tocGalleryUrls.length) return;
    tocGalleryUrls.forEach((u) => { try { URL.revokeObjectURL(u); } catch (e) {} });
    tocGalleryUrls = [];
  }

  function setTocTab(tab) {
    activeTocTab = ["chapters", "pages", "illus", "bookmarks"].includes(tab) ? tab : "chapters";
    document.querySelectorAll("[data-toc-tab]").forEach((b) => {
      b.classList.toggle("active", b.dataset.tocTab === activeTocTab);
    });
    const panes = {
      chapters: getEl("tocPaneChapters"),
      pages: getEl("tocPanePages"),
      illus: getEl("tocPaneIllus"),
      bookmarks: getEl("tocPaneBookmarks")
    };
    Object.keys(panes).forEach((k) => {
      if (panes[k]) panes[k].classList.toggle("hidden", k !== activeTocTab);
    });
    if (tocOpen) renderTocDrawer();
  }

  function setTocOpen(open) {
    tocOpen = Boolean(open);
    window.S4UI?.notifyBackState?.();
    const drawer = getEl("readerTocDrawer");
    const backdrop = getEl("readerTocBackdrop");
    if (drawer) drawer.classList.toggle("hidden", !tocOpen);
    if (backdrop) backdrop.classList.toggle("hidden", !tocOpen);
    if (tocOpen) {
      setAaOpen(false);
      setVocabOpen(false);
      setMoreMenuOpen(false);
      renderTocDrawer();
    } else {
      revokeTocGalleryUrls();
    }
  }

  function setVocabOpen(open) {
    vocabOpen = Boolean(open);
    window.S4UI?.notifyBackState?.();
    const drawer = getEl("readerVocabDrawer");
    const backdrop = getEl("readerVocabBackdrop");
    if (drawer) drawer.classList.toggle("hidden", !vocabOpen);
    if (backdrop) backdrop.classList.toggle("hidden", !vocabOpen);
    if (vocabOpen) {
      setAaOpen(false);
      setTocOpen(false);
      setMoreMenuOpen(false);
      renderVocabDrawerList();
    }
  }

  function renderVocabDrawerList() {
    const listEl = getEl("readerVocabList");
    const metaEl = getEl("vocabDrawerMeta");
    if (!listEl || !window.LPVocabCollector) return;

    const items = (vocabScope === "book" && activeBook)
      ? window.LPVocabCollector.listByBook(activeBook.id)
      : window.LPVocabCollector.listAll();

    if (metaEl) {
      metaEl.textContent = items.length
        ? `${items.length} từ đã thu hoạch • Tự động nối vào hàng đợi SRS`
        : "Chạm vào bất kỳ từ nào trong trang đọc để tra và lưu SRS";
    }

    if (!items.length) {
      listEl.innerHTML = `<div style="padding:26px 14px;text-align:center;font-size:13px;color:var(--r-muted);line-height:1.6;">Chưa có từ vựng nào được lưu.<br>Hãy <strong>chạm trực tiếp vào bất kỳ từ tiếng Anh hoặc chữ Hán</strong> nào trong trang sách để tra từ điển và bấm <strong>+ Lưu vào SRS</strong>.</div>`;
      return;
    }

    listEl.innerHTML = items.map((item) => {
      const cLabel = (COURSE_LABELS[item.targetCourse] || "SRS");
      const meaning = item.meaningVi || item.meaningEn || "(Chạm vào từ để xem chi tiết)";
      const ctx = item.contextSentence
        ? `<div class="lp-r-vocab-ctx">“${esc(item.contextSentence)}”</div>`
        : "";
      return `
        <div class="lp-r-vocab-item">
          <div class="lp-r-vocab-item-top">
            <div>
              <button type="button" class="lp-r-vocab-term" data-v-open="${esc(item.id)}">${esc(item.term)}</button>
              ${item.phonetic ? `<span class="lp-r-vocab-phon">${esc(item.phonetic)}</span>` : ""}
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <span class="lp-r-course-pill">${esc(cLabel)}</span>
              <button type="button" class="lp-r-vocab-del" data-v-del="${esc(item.id)}" title="Bỏ lưu">Xóa</button>
            </div>
          </div>
          <div class="lp-r-vocab-meaning">${esc(meaning)}</div>
          ${ctx}
        </div>`;
    }).join("");
  }

  function showTapHintOnce() {
    try {
      if (localStorage.getItem(HINT_SEEN_KEY) === "1") return;
      localStorage.setItem(HINT_SEEN_KEY, "1");
    } catch (e) {}
    const el = getEl("readerTapHint");
    if (!el) return;
    el.classList.remove("hidden");
    el.style.opacity = "1";
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => {
      el.style.opacity = "0";
      setTimeout(() => el.classList.add("hidden"), 380);
    }, 2800);
  }

  // ---------------------------------------------------------------------------
  // Paginated Horizontal Layout Engine
  // ---------------------------------------------------------------------------
  function unwrapPagedTrack() {
    const canvas = getEl("readerCanvas");
    if (!canvas) return;
    const track = canvas.querySelector(".lp-r-paged-track");
    if (!track) return;
    while (track.firstChild) {
      canvas.insertBefore(track.firstChild, track);
    }
    track.remove();
  }

  function layoutPagedTrack(resetToStart, targetAnchor) {
    const canvas = getEl("readerCanvas");
    if (!canvas) return;

    if (readerPrefs.mode !== "paged") {
      unwrapPagedTrack();
      pagedIdx = 0;
      pagedTotal = 1;
      updateReadingIndicators();
      return;
    }

    let track = canvas.querySelector(".lp-r-paged-track");
    if (!track) {
      track = document.createElement("div");
      track.className = "lp-r-paged-track";
      const chHead = canvas.querySelector(".lp-r-ch-head");
      const body = getEl("readerContent");
      if (chHead) track.appendChild(chHead);
      if (body) track.appendChild(body);
      canvas.insertBefore(track, canvas.firstChild);
    }

    const vp = getEl("readerViewport");
    if (vp && vp.scrollTop) vp.scrollTop = 0;

    const cw = Math.max(260, Math.floor(canvas.clientWidth));
    const gap = 48;
    pagedStride = cw + gap;
    const prevTrans = track.style.transition;
    track.style.transition = "none";
    track.style.columnWidth = cw + "px";
    track.style.columnGap = gap + "px";
    track.style.transform = "translateX(0px)";
    void track.offsetWidth;

    const targetPidx = (targetAnchor && typeof targetAnchor === "object") ? targetAnchor.pidx : targetAnchor;
    const targetFragRatio = (targetAnchor && typeof targetAnchor === "object") ? Math.max(0, Math.min(1, Number(targetAnchor.fragRatio || 0))) : 0;
    const targetFragIdx = (targetAnchor && typeof targetAnchor === "object" && Number.isInteger(targetAnchor.fragIdx)) ? targetAnchor.fragIdx : -1;
    const targetFragCount = (targetAnchor && typeof targetAnchor === "object" && Number.isInteger(targetAnchor.fragCount)) ? targetAnchor.fragCount : 0;
    const totalScrollW = track.scrollWidth;
    pagedTotal = Math.max(1, Math.round((totalScrollW + gap) / pagedStride));
    if (resetToStart) {
      pagedIdx = 0;
    } else if (targetPidx !== null && targetPidx !== undefined && pagedStride > 0) {
      const anchorEl = canvas.querySelector(`#readerContent [data-pidx="${targetPidx}"]:not(.lp-word-tok)`);
      if (anchorEl) {
        const rects = typeof anchorEl.getClientRects === "function"
          ? Array.from(anchorEl.getClientRects()).filter((r) => r.width > 0 && r.height > 0)
          : [];
        let pickIdx = 0;
        if (rects.length > 1) {
          if (targetFragIdx >= 0 && targetFragCount === rects.length) {
            pickIdx = Math.max(0, Math.min(rects.length - 1, targetFragIdx));
          } else {
            pickIdx = Math.max(0, Math.min(rects.length - 1, Math.round(targetFragRatio * (rects.length - 1))));
          }
        }
        const pickRect = rects.length > 0 ? rects[pickIdx] : anchorEl.getBoundingClientRect();
        const col = Math.floor((pickRect.left - canvas.getBoundingClientRect().left + 4) / pagedStride);
        pagedIdx = Math.max(0, Math.min(pagedTotal - 1, col));
      } else {
        pagedIdx = Math.max(0, Math.min(pagedTotal - 1, pagedIdx));
      }
    } else {
      pagedIdx = Math.max(0, Math.min(pagedTotal - 1, pagedIdx));
    }

    track.style.transform = `translateX(${-pagedIdx * pagedStride}px)`;
    void track.offsetWidth;
    track.style.transition = prevTrans;
    updateReadingIndicators();
  }

  async function goPageOrChapter(delta) {
    if (!activeBook) return;
    const totalCh = Math.max(1, Number(activeBook.chapterCount || 1));

    if (readerPrefs.mode === "paged") {
      const nextP = pagedIdx + delta;
      if (nextP >= 0 && nextP < pagedTotal) {
        pagedIdx = nextP;
        const track = document.querySelector("#readerCanvas .lp-r-paged-track");
        if (track) track.style.transform = `translateX(${-pagedIdx * pagedStride}px)`;
        updateReadingIndicators();
        persistReadingProgress();
        return;
      }
      if (delta > 0 && activeChapterIdx < totalCh - 1) {
        activeChapterIdx++;
        await renderActiveChapter(false, false);
      } else if (delta < 0 && activeChapterIdx > 0) {
        activeChapterIdx--;
        await renderActiveChapter(false, true);
      }
      return;
    }

    if (delta > 0 && activeChapterIdx < totalCh - 1) {
      activeChapterIdx++;
      await renderActiveChapter(false, false);
    } else if (delta < 0 && activeChapterIdx > 0) {
      activeChapterIdx--;
      await renderActiveChapter(false, false);
    }
  }

  function getCurrentBookmarkMatch() {
    if (!activeBookBookmarks || !activeBookBookmarks.length) return null;
    const chBms = activeBookBookmarks.filter((b) => Number(b.chapterIdx) === Number(activeChapterIdx));
    if (!chBms.length) return null;
    let curPct = 0;
    let tol = 0.005;
    if (readerPrefs.mode === "paged") {
      curPct = pagedTotal > 1 ? pagedIdx / (pagedTotal - 1) : 0;
      tol = pagedTotal > 1 ? (0.5 / (pagedTotal - 1)) : 0.005;
    } else {
      const vp = getEl("readerViewport");
      if (vp) {
        const maxS = Math.max(1, vp.scrollHeight - vp.clientHeight);
        curPct = Math.max(0, Math.min(1, vp.scrollTop / maxS));
        tol = Math.min(0.01, Math.max(0.0005, (Number(vp.clientHeight || 0) * 0.35) / maxS));
      }
    }
    let best = null;
    let bestDiff = Infinity;
    for (let i = 0; i < chBms.length; i++) {
      const diff = Math.abs(Number(chBms[i].scrollPct || 0) - curPct);
      if (diff <= tol && diff < bestDiff) {
        best = chBms[i];
        bestDiff = diff;
      }
    }
    return best;
  }

  function updateBookmarkButtonUi() {
    const lbl = getEl("btnBookmarkLabel");
    const btn = getEl("btnToggleBookmark");
    const match = getCurrentBookmarkMatch();
    if (lbl) lbl.textContent = match ? "Bỏ đánh dấu trang" : "Đánh dấu trang này";
    if (btn) btn.classList.toggle("is-active", Boolean(match));
  }

  function findVisiblePrintPageLabel() {
    const vp = getEl("readerViewport");
    const bodyEl = getEl("readerContent");
    if (!vp || !bodyEl) return "";
    const markers = bodyEl.querySelectorAll(".lp-page-marker[data-page]");
    if (!markers.length) {
      const arr = activeChapterData && Array.isArray(activeChapterData.pageLabels) ? activeChapterData.pageLabels : null;
      return arr && arr.length ? arr[0] : "";
    }
    if (readerPrefs.mode === "paged") {
      const canvas = getEl("readerCanvas");
      const cr = canvas ? canvas.getBoundingClientRect() : vp.getBoundingClientRect();
      let best = "";
      for (let i = 0; i < markers.length; i++) {
        const r = markers[i].getBoundingClientRect();
        if (r.left >= cr.right - 4) break;
        if (r.left < cr.left - 4 || r.top <= cr.bottom) {
          best = markers[i].getAttribute("data-page") || best;
        }
      }
      if (best) return best;
      const firstRect = markers[0].getBoundingClientRect();
      if (firstRect.left >= cr.right - 4) return "";
      return markers[0].getAttribute("data-page") || "";
    }
    const vpTop = vp.getBoundingClientRect().top + 80;
    let best = "";
    for (let i = 0; i < markers.length; i++) {
      const r = markers[i].getBoundingClientRect();
      if (r.top <= vpTop) best = markers[i].getAttribute("data-page") || best;
      else break;
    }
    return best || (markers[0].getAttribute("data-page") || "");
  }

  function updateReadingIndicators() {
    if (!activeBook) return;
    const totalCh = Math.max(1, Number(activeBook.chapterCount || 1));
    const titles = Array.isArray(activeBook.chapterTitles) ? activeBook.chapterTitles : [];
    const curTitle = (activeChapterData && activeChapterData.title) || titles[activeChapterIdx] || ("Chương " + (activeChapterIdx + 1));
    const printPage = findVisiblePrintPageLabel();
    const printTxt = printPage ? `Tr. ${printPage} • ` : "";

    let inChapterFrac = 0;
    let posText = `${printTxt}${activeChapterIdx + 1} / ${totalCh}`;

    if (readerPrefs.mode === "paged") {
      inChapterFrac = pagedTotal > 1 ? pagedIdx / (pagedTotal - 1) : 1;
      posText = pagedTotal > 1
        ? `${printTxt}Mặt ${pagedIdx + 1}/${pagedTotal} • Ch. ${activeChapterIdx + 1}/${totalCh}`
        : `${printTxt}Chương ${activeChapterIdx + 1} / ${totalCh}`;
    } else {
      const vp = getEl("readerViewport");
      if (vp) {
        const maxScroll = Math.max(0, vp.scrollHeight - vp.clientHeight);
        inChapterFrac = maxScroll > 0 ? Math.max(0, Math.min(1, vp.scrollTop / maxScroll)) : 1;
      }
      const overallPct = Math.round(((activeChapterIdx + inChapterFrac) / totalCh) * 100);
      posText = `${printTxt}${activeChapterIdx + 1}/${totalCh} • ${Math.min(100, Math.max(0, overallPct))}%`;
    }

    const overallRatio = Math.max(0, Math.min(1, (activeChapterIdx + inChapterFrac) / totalCh));
    const ambCh = getEl("readerAmbientChapter");
    const ambPos = getEl("readerAmbientPos");
    const progFill = getEl("readerProgressFill");
    const bottomCh = getEl("readerBottomChapter");
    const pageInd = getEl("readerPageInd");
    const scrubber = getEl("readerChapterScrubber");
    const btnPrev = getEl("btnPrevChapter");
    const btnNext = getEl("btnNextChapter");
    const btnEndPrev = getEl("btnEndPrev");
    const btnEndNext = getEl("btnEndNext");

    if (ambCh) ambCh.textContent = curTitle;
    if (ambPos) ambPos.textContent = posText;
    if (progFill) progFill.style.width = Math.round(overallRatio * 100) + "%";
    if (bottomCh) bottomCh.textContent = curTitle;
    if (pageInd) pageInd.textContent = printPage ? `Tr. ${printPage} (${activeChapterIdx + 1}/${totalCh})` : `${activeChapterIdx + 1} / ${totalCh}`;
    if (scrubber) {
      scrubber.max = String(Math.max(0, totalCh - 1));
      scrubber.value = String(activeChapterIdx);
    }

    const atStart = activeChapterIdx <= 0 && (readerPrefs.mode !== "paged" || pagedIdx <= 0);
    const atEnd = activeChapterIdx >= totalCh - 1 && (readerPrefs.mode !== "paged" || pagedIdx >= pagedTotal - 1);
    if (btnPrev) btnPrev.disabled = atStart;
    if (btnNext) btnNext.disabled = atEnd;
    if (btnEndPrev) btnEndPrev.disabled = activeChapterIdx <= 0;
    if (btnEndNext) btnEndNext.disabled = activeChapterIdx >= totalCh - 1;
    updateBookmarkButtonUi();
  }

  function computeCurrentScrollPct() {
    if (readerPrefs.mode === "paged") {
      return pagedTotal > 1 ? pagedIdx / (pagedTotal - 1) : 0;
    }
    const vp = getEl("readerViewport");
    if (!vp) return 0;
    const maxScroll = Math.max(1, vp.scrollHeight - vp.clientHeight);
    return Math.max(0, Math.min(1, vp.scrollTop / maxScroll));
  }

  function persistReadingProgress(immediate) {
    if (!activeBook || !isReaderOpen() || !chapterReady) return;
    const snapBookId = activeBook.id;
    const snapChapter = activeChapterIdx;
    const snapNavSeq = chapterNavSeq;
    const myProgSeq = ++progressWriteSeq;
    const snapPct = computeCurrentScrollPct();
    const flush = () => {
      if (immediate !== true && (!activeBook || activeBook.id !== snapBookId || activeChapterIdx !== snapChapter || snapNavSeq !== chapterNavSeq)) {
        return;
      }
      DB.updateBook(snapBookId, {
        currentChapter: snapChapter,
        scrollPct: snapPct,
        lastReadAt: Date.now()
      }).then((u) => {
        if (u && activeBook && activeBook.id === snapBookId && myProgSeq === progressWriteSeq && snapNavSeq === chapterNavSeq) {
          activeBook = u;
        }
      }).catch(() => {});
    };
    clearTimeout(scrollSaveTimer);
    scrollSaveTimer = null;
    if (immediate === true) {
      flush();
      return;
    }
    scrollSaveTimer = setTimeout(flush, 450);
  }

  // ---------------------------------------------------------------------------
  // Bookshelf View (v4: 2:3 Covers, Hero Continue Reading, Grid/List & Sort)
  // ---------------------------------------------------------------------------
  const GROUP_LABELS = { front: "Mở đầu", body: "Chính văn", back: "Phụ lục" };

  function saveShelfPrefs() {
    try { localStorage.setItem(SHELF_PREFS_KEY, JSON.stringify(shelfPrefs)); } catch (e) {}
  }

  function revokeShelfCoverUrls() {
    for (let i = 0; i < shelfCoverUrls.length; i++) {
      try { URL.revokeObjectURL(shelfCoverUrls[i]); } catch (e) {}
    }
    shelfCoverUrls = [];
  }

  function revokePreviewCoverUrl() {
    if (previewCoverUrl) {
      try { URL.revokeObjectURL(previewCoverUrl); } catch (e) {}
      previewCoverUrl = "";
    }
  }

  function makeBookCoverThumbUrl(book) {
    if (book && book.coverThumbBlob && typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
      try {
        const u = URL.createObjectURL(book.coverThumbBlob);
        shelfCoverUrls.push(u);
        return u;
      } catch (e) {}
    }
    return "";
  }

  function getFilteredAndSortedBooks() {
    const q = searchQuery.trim().toLowerCase();
    const colsApi = window.LPLibraryCollections;
    let baseList = colsApi && typeof colsApi.filterBooks === "function" ? colsApi.filterBooks(books) : books.slice();
    const filtered = baseList.filter((b) => {
      if (activeFilter !== "all" && b.course !== activeFilter) return false;
      if (q) {
        const tagStr = Array.isArray(b.tags) ? b.tags.join(" ") : "";
        const hay = ((b.title || "") + " " + (b.author || "") + " " + (b.levelBadge || "") + " " + tagStr).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (colsApi && colsApi.getActiveMode() === "series" && colsApi.getActiveSeriesId()) {
      return filtered;
    }

    const sortKey = shelfPrefs.sort || "recent";
    filtered.sort((a, b) => {
      if (sortKey === "title") {
        return String(a.title || "").localeCompare(String(b.title || ""), "vi");
      }
      if (sortKey === "progress") {
        const dp = Number(b.progressPct || 0) - Number(a.progressPct || 0);
        if (dp !== 0) return dp;
      }
      if (sortKey === "size") {
        const ds = Number(b.byteSize || 0) - Number(a.byteSize || 0);
        if (ds !== 0) return ds;
      }
      return Number(b.lastReadAt || b.createdAt || 0) - Number(a.lastReadAt || a.createdAt || 0);
    });
    return filtered;
  }

  function syncShelfControlsUi() {
    const sortSel = getEl("shelfSortSelect");
    if (sortSel) sortSel.value = shelfPrefs.sort || "recent";
    document.querySelectorAll("[data-shelf-view]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.shelfView === (shelfPrefs.view || "grid"));
    });
    const grid = getEl("bookGrid");
    if (grid) grid.classList.toggle("is-list", shelfPrefs.view === "list");
  }

  function renderContinueHero() {
    const hero = getEl("continueHeroSection");
    if (!hero) return;
    if (activeFilter !== "all" || searchQuery.trim()) {
      hero.classList.add("hidden");
      hero.innerHTML = "";
      return;
    }
    // Prefer the most recently read book that has progress > 0 or user-imported EPUB/PDF
    const sorted = books.slice().sort((a, b) => Number(b.lastReadAt || 0) - Number(a.lastReadAt || 0));
    const candidate = sorted.find((b) => Number(b.progressPct || 0) > 0 || Number(b.currentChapter || 0) > 0 || !b.isSample) || null;
    if (!candidate) {
      hero.classList.add("hidden");
      hero.innerHTML = "";
      return;
    }

    const course = candidate.course || "ielts";
    const bg = candidate.coverColor || COVER_PALETTES[course] || COVER_PALETTES.ielts;
    const coverUrl = makeBookCoverThumbUrl(candidate);
    const chIdx = Math.max(0, Math.min((candidate.chapterCount || 1) - 1, Number(candidate.currentChapter || 0)));
    const chTitle = (Array.isArray(candidate.chapterTitles) && candidate.chapterTitles[chIdx])
      ? candidate.chapterTitles[chIdx]
      : ("Chương " + (chIdx + 1));
    const pct = Math.max(0, Math.min(100, Number(candidate.progressPct || 0)));

    hero.classList.remove("hidden");
    hero.innerHTML = `
      <div class="lp-hero-cover-wrap" style="background:${esc(bg)};">
        ${coverUrl ? `<img src="${esc(coverUrl)}" alt="${esc(candidate.title)}" loading="lazy">` : ""}
      </div>
      <div class="lp-hero-info">
        <div class="lp-hero-eyebrow">
          <span>Tiếp tục đọc</span>
          <span class="lp-course-tag is-${esc(course)}">${esc(COURSE_LABELS[course] || "IELTS")}</span>
        </div>
        <h2 class="lp-hero-title">${esc(candidate.title)}</h2>
        <div class="lp-hero-sub">${esc(chTitle)} • ${chIdx + 1}/${candidate.chapterCount || 1} chương${candidate.imageCount ? ` • ${candidate.imageCount} ảnh` : ""}</div>
        <div class="lp-hero-prog-row">
          <div class="lp-prog-track"><div class="lp-prog-bar" style="width:${pct}%;"></div></div>
          <span>${pct}%</span>
        </div>
      </div>
      <div class="lp-hero-cta">
        <button type="button" class="lp-lib-btn lp-lib-btn-primary" data-hero-open="${esc(candidate.id)}">Đọc tiếp ngay</button>
      </div>`;
  }

  async function seedStarterSamples(force) {
    if (!force && localStorage.getItem(SAMPLES_SEEDED_KEY) === "1") return;
    const existing = await DB.listBooks();
    if (!force && existing.length > 0) {
      localStorage.setItem(SAMPLES_SEEDED_KEY, "1");
      return;
    }
    const existingIds = new Set(existing.map((b) => b.id));
    for (let i = 0; i < Parsers.STARTER_SAMPLES.length; i++) {
      const s = Parsers.STARTER_SAMPLES[i];
      if (!existingIds.has(s.id)) {
        await DB.saveBookWithChapters(s, s.chapters);
      }
    }
    localStorage.setItem(SAMPLES_SEEDED_KEY, "1");
  }

  async function refreshShelf() {
    books = await DB.listBooks();
    const statBooks = getEl("statBooksCount");
    const statWords = getEl("statWordsCount");
    const statStorage = getEl("statStorage");
    if (statBooks) statBooks.textContent = String(books.length);
    if (statWords) statWords.textContent = String(countHarvestedWords());
    if (statStorage && typeof DB.measureLibraryBytes === "function") {
      DB.measureLibraryBytes().then((info) => {
        const bytes = Number(info && info.totalBytes) || 0;
        statStorage.textContent = "Tủ sách: " + (bytes > 0 ? fmtBytes(bytes) : "0 KB");
      }).catch(() => {
        statStorage.textContent = "Tủ sách: Sẵn sàng";
      });
    }
    if (window.LPLibraryCollections && typeof window.LPLibraryCollections.loadCollections === "function") {
      await window.LPLibraryCollections.loadCollections();
    }
    renderBookGrid();
  }

  function renderBookGrid() {
    const grid = getEl("bookGrid");
    if (!grid) return;
    revokeShelfCoverUrls();
    syncShelfControlsUi();
    renderContinueHero();

    const colsApi = window.LPLibraryCollections;
    if (colsApi && typeof colsApi.syncTabsUi === "function") colsApi.syncTabsUi();
    if (colsApi && typeof colsApi.renderActiveSeriesBanner === "function") colsApi.renderActiveSeriesBanner();
    if (colsApi && colsApi.getActiveMode() === "series" && !colsApi.getActiveSeriesId()) {
      colsApi.renderSeriesOverview(grid, books);
      return;
    }

    const filtered = getFilteredAndSortedBooks();

    if (!filtered.length) {
      const mode = colsApi ? colsApi.getActiveMode() : "all";
      const hasFilters = activeFilter !== "all" || Boolean(searchQuery.trim()) || (mode !== "all" && mode !== "series");
      const emptyMsg = mode === "favorites"
        ? "Chưa có sách Yêu thích nào. Bấm biểu tượng trái tim trên bìa sách để lưu vào đây."
        : mode === "reading"
          ? "Chưa có sách nào ở trạng thái Đang đọc."
          : mode === "done"
            ? "Chưa có sách nào đánh dấu Đã xong."
            : "Không có sách hoặc tài liệu khớp từ khóa hay bộ lọc.";
      grid.innerHTML = hasFilters
        ? `<div class="lp-empty-shelf">
            <p>${esc(emptyMsg)}</p>
            <button type="button" class="lp-lib-btn lp-lib-btn-primary" id="btnEmptyReset">Về tab Tất cả</button>
          </div>`
        : `<div class="lp-empty-shelf">
            <p>Tủ Sách đang trống. Thêm EPUB, PDF, DOCX, HTML, FB2, RTF, JSON, CSV, CBZ, TXT hoặc dán văn bản để đọc.</p>
            <button type="button" class="lp-lib-btn lp-lib-btn-primary" id="btnEmptyAdd">Thêm sách / tài liệu</button>
          </div>`;
      getEl("btnEmptyAdd")?.addEventListener("click", () => openAddModal());
      getEl("btnEmptyReset")?.addEventListener("click", () => {
        activeFilter = "all";
        document.querySelectorAll("#courseFilters [data-filter]").forEach(btn => {
          btn.classList.toggle("active", btn.dataset.filter === "all");
        });
        searchQuery = "";
        const search = getEl("shelfSearchInput");
        if (search) search.value = "";
        if (colsApi && typeof colsApi.setActiveMode === "function") colsApi.setActiveMode("all");
        else renderBookGrid();
        search?.focus();
      });
      return;
    }

    grid.innerHTML = filtered.map((b) => {
      const course = b.course || "ielts";
      const label = COURSE_LABELS[course] || "IELTS";
      const bg = b.coverColor || COVER_PALETTES[course] || COVER_PALETTES.ielts;
      const pct = Math.max(0, Math.min(100, Number(b.progressPct || 0)));
      const wordsTxt = Number(b.wordCount || 0).toLocaleString("en-US") + (course === "hsk" ? " chữ" : " từ");
      const chTxt = `${Math.min(b.chapterCount || 1, Number(b.currentChapter || 0) + 1)}/${b.chapterCount || 1} chương`;
      const imgCount = Number(b.imageCount || 0);
      const sizeTxt = Number(b.byteSize || 0) > 0 ? fmtBytes(b.byteSize) : "";
      const coverUrl = makeBookCoverThumbUrl(b);
      const subParts = [chTxt, wordsTxt];
      if (imgCount > 0) subParts.push(imgCount + " ảnh");
      if (sizeTxt) subParts.push(sizeTxt);
      const isFav = Boolean(b.isFavorite);
      const readStatus = colsApi ? colsApi.getReadStatus(b) : (pct >= 98 ? "done" : (pct > 0 ? "reading" : "unread"));
      const readStatusLbl = colsApi ? colsApi.statusLabel(readStatus) : (readStatus === "done" ? "Đã xong" : (readStatus === "reading" ? "Đang đọc" : "Chưa đọc"));
      const seriesName = (colsApi && b.seriesId) ? colsApi.getCollectionName(b.seriesId) : "";

      return `
        <article class="lp-book-card" data-book-id="${esc(b.id)}">
          <div class="lp-book-cover ${coverUrl ? "has-img" : ""}" style="background:${esc(bg)};" data-act="open" data-id="${esc(b.id)}">
            ${coverUrl ? `<img class="lp-book-cover-img" src="${esc(coverUrl)}" alt="${esc(b.title)}" loading="lazy">` : ""}
            <button type="button" class="ps-fav-btn ${isFav ? "is-fav" : ""}" data-act="fav" data-id="${esc(b.id)}" title="${isFav ? "Bỏ Yêu thích" : "Thêm vào Yêu thích"}" aria-label="${isFav ? "Bỏ Yêu thích" : "Thêm vào Yêu thích"}" aria-pressed="${isFav ? "true" : "false"}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="${isFav ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
            </button>
            <div class="lp-book-cover-top">
              <span class="lp-course-tag is-${esc(course)}">${esc(label)}</span>
              <span class="lp-format-pill">${esc(b.format || "txt")}${b.hasAudio ? " + MP3" : ""}</span>
            </div>
            <div class="lp-book-cover-foot">
              <h3 title="${esc(b.title)}">${esc(b.title)}</h3>
              <div class="lp-book-author">${esc(b.author || b.sourceNote || "Tài liệu cá nhân")}</div>
            </div>
            <div class="lp-book-cover-prog"><div style="width:${pct}%;"></div></div>
          </div>
          <div class="lp-book-body">
            <h4 class="lp-book-card-title" title="${esc(b.title)}">${esc(b.title)}</h4>
            <div class="lp-book-meta">
              <span>${esc(subParts.join(" • "))}</span>
              <span>${pct}%</span>
            </div>
            <div class="ps-card-badges">
              <button type="button" class="ps-status-pill is-${esc(readStatus)}" data-act="status" data-id="${esc(b.id)}" title="Bấm để đổi trạng thái đọc">${esc(readStatusLbl)}</button>
              ${seriesName ? `<button type="button" class="ps-series-tag" data-act="series-open" data-id="${esc(b.seriesId)}" title="Mở Bộ sách">${esc(seriesName)}${b.seriesOrder ? ` #${b.seriesOrder}` : ""}</button>` : ""}
            </div>
            <div class="lp-book-badges-sub">${esc(b.author ? (b.author + " • ") : "")}${esc(b.levelBadge || label)}</div>
            <div class="lp-book-actions">
              <button type="button" class="lp-lib-btn lp-lib-btn-primary" data-act="open" data-id="${esc(b.id)}">${pct > 0 ? "Đọc tiếp" : "Đọc ngay"}</button>
              <button type="button" class="lp-lib-btn lp-lib-btn-icon" data-act="book-series" data-id="${esc(b.id)}" title="Gán vào Bộ sách / Series" aria-label="Gán vào Bộ sách">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M12 7v6"/><path d="M9 10h6"/></svg>
              </button>
              ${!b.isSample ? `
              <button type="button" class="lp-lib-btn lp-lib-btn-icon" data-act="reimport" data-id="${esc(b.id)}" title="Nhập lại tệp EPUB/PDF giữ nguyên tiến độ & từ SRS" aria-label="Nhập lại tệp sách">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>
              </button>` : ""}
              <button type="button" class="lp-lib-btn lp-lib-btn-icon lp-lib-btn-danger" data-act="delete" data-id="${esc(b.id)}" title="Xóa khỏi Tủ Sách" aria-label="Xóa sách">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
              </button>
            </div>
          </div>
        </article>`;
    }).join("");
  }

  // ---------------------------------------------------------------------------
  // Open / Render / Close Full-Screen Reader
  // ---------------------------------------------------------------------------
  function renderTocChapters() {
    const list = getEl("readerTocList");
    if (!list || !activeBook) return;
    const total = Math.max(1, Number(activeBook.chapterCount || 1));
    const tocItems = Array.isArray(activeBook.toc) && activeBook.toc.length
      ? activeBook.toc
      : (Array.isArray(activeBook.chapterTitles) && activeBook.chapterTitles.length
          ? activeBook.chapterTitles
          : Array.from({ length: total }, (_, i) => "Chương " + (i + 1))
        ).map((t, i) => ({ id: "ch-" + i, title: t, chapterIdx: i, level: 0, group: "" }));

    const filter = String(tocChapterFilter || "").trim().toLowerCase();
    let html = "";
    let lastGroup = "__none__";
    let matchedCount = 0;

    for (let i = 0; i < tocItems.length; i++) {
      const item = tocItems[i];
      const title = String(item.title || ("Chương " + (i + 1)));
      const sub = String(item.subtitle || "");
      const grp = String(item.group || "");
      if (filter && !title.toLowerCase().includes(filter) && !sub.toLowerCase().includes(filter) && !grp.toLowerCase().includes(filter)) {
        continue;
      }
      matchedCount++;
      if (!filter && grp && grp !== lastGroup) {
        html += `<div class="lp-r-toc-group-lbl">${esc(grp)}</div>`;
        lastGroup = grp;
      }
      const chIdx = Math.max(0, Number(item.chapterIdx || 0));
      const isCur = chIdx === activeChapterIdx;
      const metaBits = [];
      if (item.pageRange) metaBits.push("Tr. " + item.pageRange);
      if (item.wordCount > 0) metaBits.push("~" + Math.max(1, Math.round(item.wordCount / 220)) + " phút");
      if (item.imageCount > 0) metaBits.push(item.imageCount + " ảnh");
      if (sub) metaBits.unshift(sub);

      const indentPx = Math.min(2, Math.max(0, Number(item.level || 0))) * 14;
      const anchorAttr = item.anchor ? ` data-toc-anchor="${esc(item.anchor)}"` : "";

      html += `
        <button type="button" class="lp-r-toc-item ${isCur ? "active" : ""}" data-toc-idx="${chIdx}"${anchorAttr} style="${indentPx ? "padding-left:" + (10 + indentPx) + "px;" : ""}">
          <span class="lp-r-toc-item-main">
            <span class="lp-r-toc-item-title">${esc(title)}</span>
            ${metaBits.length ? `<span class="lp-r-toc-item-sub">${esc(metaBits.join(" • "))}</span>` : ""}
          </span>
          <span class="lp-r-toc-num">${item.pageRange ? esc("p." + String(item.pageRange).split(/[–-]/)[0]) : (chIdx + 1)}</span>
        </button>`;
    }

    if (!matchedCount) {
      list.innerHTML = `<div style="padding:22px 12px;text-align:center;font-size:12.5px;color:var(--r-muted);">Không có chương nào khớp “${esc(tocChapterFilter)}”.</div>`;
      return;
    }
    list.innerHTML = html;
  }

  function renderTocPages() {
    const list = getEl("readerTocPageList");
    if (!list || !activeBook) return;
    const pages = Array.isArray(activeBook.pageMap) ? activeBook.pageMap : [];
    if (!pages.length) {
      list.innerHTML = `<div style="padding:24px 12px;text-align:center;font-size:12.5px;color:var(--r-muted);line-height:1.5;">Sách này chưa có bảng đánh số trang in gốc (<em>page-list</em>). Hãy dùng thanh trượt hoặc mục Chương.</div>`;
      return;
    }
    const curPage = findVisiblePrintPageLabel();
    list.innerHTML = `<div class="lp-r-page-grid">${pages.map((p) => {
      const lbl = String(p.label || "");
      const isCur = curPage && lbl.toLowerCase() === curPage.toLowerCase();
      return `<button type="button" class="lp-r-page-chip ${isCur ? "active" : ""}" data-page-ch="${Number(p.chapterIdx || 0)}" data-page-anchor="${esc(p.anchor || "")}" data-page-label="${esc(lbl)}">${esc(lbl)}</button>`;
    }).join("")}</div>`;
  }

  function renderTocIllus() {
    const list = getEl("readerTocIllusList");
    if (!list || !activeBook) return;
    revokeTocGalleryUrls();
    const illus = Array.isArray(activeBook.illustrations) ? activeBook.illustrations : [];
    if (!illus.length) {
      list.innerHTML = `<div style="padding:24px 12px;text-align:center;font-size:12.5px;color:var(--r-muted);line-height:1.5;">Sách này không có hình minh họa (hoặc đang dùng chế độ Chỉ chữ).</div>`;
      return;
    }
    const chTitles = Array.isArray(activeBook.chapterTitles) ? activeBook.chapterTitles : [];
    list.innerHTML = `<div class="lp-r-illus-grid">${illus.map((item, idx) => {
      const lbl = item.pageLabel ? ("Tr. " + item.pageLabel) : ("Ch. " + (Number(item.chapterIdx || 0) + 1));
      const chName = chTitles[item.chapterIdx] || ("Chương " + (Number(item.chapterIdx || 0) + 1));
      return `
        <div class="lp-r-illus-card">
          <div class="lp-r-illus-thumb" data-illus-idx="${idx}" title="${esc(item.alt || chName)}">
            <img alt="${esc(item.alt || lbl)}" data-illus-asset="${esc(item.assetId)}" loading="lazy">
          </div>
          <div class="lp-r-illus-foot">
            <span>${esc(lbl)}</span>
            <span>#${idx + 1}</span>
          </div>
        </div>`;
    }).join("")}</div>`;

    const bookSnap = activeBook.id;
    const urlMap = new Map();
    illus.forEach((item) => {
      if (!item.assetId || typeof DB.getAssetBlob !== "function") return;
      if (urlMap.has(item.assetId)) {
        const u = urlMap.get(item.assetId);
        list.querySelectorAll(`img[data-illus-asset="${CSS.escape(item.assetId)}"]`).forEach((img) => { img.src = u; });
        return;
      }
      urlMap.set(item.assetId, null);
      DB.getAssetBlob(bookSnap, item.assetId).then((blob) => {
        if (!blob || !tocOpen || !activeBook || activeBook.id !== bookSnap) return;
        const u = URL.createObjectURL(blob);
        tocGalleryUrls.push(u);
        urlMap.set(item.assetId, u);
        list.querySelectorAll(`img[data-illus-asset="${CSS.escape(item.assetId)}"]`).forEach((img) => { img.src = u; });
      }).catch(() => {});
    });
  }

  function renderTocBookmarks() {
    const list = getEl("readerTocBookmarkList");
    if (!list || !activeBook) return;
    if (!activeBookBookmarks.length) {
      list.innerHTML = `<div style="padding:24px 12px;text-align:center;font-size:12.5px;color:var(--r-muted);line-height:1.5;">Chưa có dấu trang nào.<br>Nhấn <strong>+ Đánh dấu vị trí này</strong> để lưu nhanh trang đang đọc.</div>`;
      return;
    }
    const chTitles = Array.isArray(activeBook.chapterTitles) ? activeBook.chapterTitles : [];
    list.innerHTML = activeBookBookmarks.map((bm) => {
      const chName = chTitles[bm.chapterIdx] || ("Chương " + (Number(bm.chapterIdx || 0) + 1));
      const pTxt = bm.pageLabel ? `Tr. ${bm.pageLabel} • ` : "";
      const pctTxt = Math.round(Number(bm.scrollPct || 0) * 100) + "%";
      return `
        <div class="lp-r-toc-item" style="gap:6px;">
          <button type="button" data-bm-jump="${esc(bm.id)}" style="flex:1 1 auto;min-width:0;border:none;background:transparent;color:inherit;text-align:left;cursor:pointer;padding:0;">
            <span class="lp-r-toc-item-main">
              <span class="lp-r-toc-item-title">${esc(bm.label || chName)}</span>
              <span class="lp-r-toc-item-sub">${esc(pTxt + chName + " • " + pctTxt)}</span>
              ${bm.excerpt ? `<span class="lp-r-toc-item-sub" style="opacity:.8;">“${esc(bm.excerpt)}”</span>` : ""}
            </span>
          </button>
          <button type="button" class="lp-r-vocab-del" data-bm-del="${esc(bm.id)}" title="Xóa dấu trang">Xóa</button>
        </div>`;
    }).join("");
  }

  function renderTocDrawer() {
    if (!activeBook) return;
    const tTitle = getEl("tocBookTitle");
    const tMeta = getEl("tocBookMeta");
    const total = Math.max(1, Number(activeBook.chapterCount || 1));
    const pageCount = Array.isArray(activeBook.pageMap) ? activeBook.pageMap.length : 0;
    const illusCount = Array.isArray(activeBook.illustrations) ? activeBook.illustrations.length : 0;

    if (tTitle) tTitle.textContent = activeBook.title || "Mục lục";
    const metaParts = [`${total} chương`];
    if (pageCount > 0) metaParts.push(`${pageCount} trang`);
    if (illusCount > 0) metaParts.push(`${illusCount} ảnh`);
    if (activeBook.author) metaParts.push(activeBook.author);
    if (tMeta) tMeta.textContent = metaParts.join(" • ");

    if (activeTocTab === "chapters") renderTocChapters();
    else if (activeTocTab === "pages") renderTocPages();
    else if (activeTocTab === "illus") renderTocIllus();
    else renderTocBookmarks();
  }

  function renderTocList() {
    renderTocDrawer();
  }

  async function addCurrentBookmark() {
    if (!activeBook || !chapterReady || !isReaderOpen()) return;
    const snapBookId = activeBook.id;
    let nextList = null;
    let curPct = 0;
    if (readerPrefs.mode === "paged") {
      curPct = pagedTotal > 1 ? pagedIdx / (pagedTotal - 1) : 0;
    } else {
      const vp = getEl("readerViewport");
      if (vp) {
        const maxS = Math.max(1, vp.scrollHeight - vp.clientHeight);
        curPct = Math.max(0, Math.min(1, vp.scrollTop / maxS));
      }
    }
    const printPage = findVisiblePrintPageLabel();
    const chTitle = (activeChapterData && activeChapterData.title)
      || (activeBook.chapterTitles && activeBook.chapterTitles[activeChapterIdx])
      || ("Chương " + (activeChapterIdx + 1));
    const excerpt = String(activeChapterParagraphs[Math.min(activeChapterParagraphs.length - 1, Math.floor(curPct * activeChapterParagraphs.length))] || "").slice(0, 76);
    const bm = {
      id: "bm_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      chapterIdx: activeChapterIdx,
      scrollPct: Math.round(curPct * 1e6) / 1e6,
      pageLabel: printPage,
      label: (printPage ? ("Tr. " + printPage + " — ") : "") + chTitle,
      excerpt,
      createdAt: Date.now()
    };
    if (typeof DB.addBookmark === "function") {
      nextList = await DB.addBookmark(snapBookId, bm);
    } else {
      const localNext = [bm].concat(activeBookBookmarks);
      if (typeof DB.saveBookmarks === "function") await DB.saveBookmarks(snapBookId, localNext);
      nextList = localNext;
    }
    if (!activeBook || activeBook.id !== snapBookId) return;
    if (Array.isArray(nextList)) activeBookBookmarks = nextList;
    updateBookmarkButtonUi();
    if (tocOpen && activeTocTab === "bookmarks") renderTocBookmarks();
  }

  async function toggleCurrentBookmark() {
    if (!activeBook || !chapterReady || !isReaderOpen()) return;
    const snapBookId = activeBook.id;
    const existing = getCurrentBookmarkMatch();
    if (!existing) {
      await addCurrentBookmark();
      return;
    }
    let nextList = null;
    if (typeof DB.removeBookmark === "function") {
      nextList = await DB.removeBookmark(snapBookId, existing.id);
    } else {
      const localNext = activeBookBookmarks.filter((b) => b.id !== existing.id);
      if (typeof DB.saveBookmarks === "function") await DB.saveBookmarks(snapBookId, localNext);
      nextList = localNext;
    }
    if (!activeBook || activeBook.id !== snapBookId) return;
    if (Array.isArray(nextList)) activeBookBookmarks = nextList;
    updateBookmarkButtonUi();
    if (tocOpen && activeTocTab === "bookmarks") renderTocBookmarks();
  }

  async function jumpToPrintPage(rawQuery) {
    if (!activeBook) return false;
    const q = String(rawQuery || "").trim().toLowerCase();
    if (!q) return false;
    const pages = Array.isArray(activeBook.pageMap) ? activeBook.pageMap : [];
    let hit = pages.find((p) => String(p.label || "").toLowerCase() === q);
    if (!hit && /^\d+$/.test(q)) {
      const targetNum = parseInt(q, 10);
      hit = pages.find((p) => /^\d+$/.test(String(p.label || "")) && parseInt(p.label, 10) >= targetNum);
    }
    if (!hit) return false;
    activeChapterIdx = Math.max(0, Number(hit.chapterIdx || 0));
    setTocOpen(false);
    setChromeVisible(false);
    await renderActiveChapter(false, false, hit.anchor || ("lp-page-" + hit.label), null);
    return true;
  }

  function closeLightbox() {
    lightboxSessionId++;
    const lb = getEl("readerLightbox");
    const stage = getEl("lightboxStage");
    const img = getEl("lightboxImg");
    if (lb) lb.classList.add("hidden");
    window.S4UI?.notifyBackState?.();
    if (stage) stage.classList.remove("is-zoomed");
    if (img) img.removeAttribute("src");
    if (lightboxUrl) {
      try { URL.revokeObjectURL(lightboxUrl); } catch (e) {}
      lightboxUrl = "";
    }
    lightboxZoomed = false;
  }

  async function renderLightboxFrame() {
    const mySess = ++lightboxSessionId;
    const lb = getEl("readerLightbox");
    const meta = getEl("lightboxMeta");
    const stage = getEl("lightboxStage");
    const img = getEl("lightboxImg");
    const cap = getEl("lightboxCaption");
    const zoomBtn = getEl("btnLightboxZoom");
    const prevBtn = getEl("btnLightboxPrev");
    const nextBtn = getEl("btnLightboxNext");
    if (!lb || !img || !lightboxList.length || !activeBook) return;

    lightboxIdx = Math.max(0, Math.min(lightboxList.length - 1, lightboxIdx));
    const item = lightboxList[lightboxIdx];
    const chTitles = Array.isArray(activeBook.chapterTitles) ? activeBook.chapterTitles : [];
    const chTitle = chTitles[item.chapterIdx] || ("Chương " + (Number(item.chapterIdx || 0) + 1));

    if (meta) {
      meta.textContent = `Ảnh ${lightboxIdx + 1} / ${lightboxList.length}` + (item.pageLabel ? ` • Tr. ${item.pageLabel}` : "");
    }
    if (cap) {
      cap.textContent = item.alt ? `${item.alt} (${chTitle})` : chTitle;
    }
    if (prevBtn) prevBtn.disabled = lightboxIdx <= 0;
    if (nextBtn) nextBtn.disabled = lightboxIdx >= lightboxList.length - 1;
    if (stage) stage.classList.toggle("is-zoomed", lightboxZoomed);
    if (zoomBtn) zoomBtn.textContent = lightboxZoomed ? "1×" : "1.65×";

    if (lightboxUrl) {
      try { URL.revokeObjectURL(lightboxUrl); } catch (e) {}
      lightboxUrl = "";
    }
    const bookSnapId = activeBook.id;
    if (item.assetId && typeof DB.getAssetBlob === "function") {
      const blob = await DB.getAssetBlob(bookSnapId, item.assetId);
      if (mySess !== lightboxSessionId || !activeBook || activeBook.id !== bookSnapId || lb.classList.contains("hidden")) return;
      if (blob) {
        lightboxUrl = URL.createObjectURL(blob);
        img.src = lightboxUrl;
        img.alt = item.alt || chTitle;
      }
    }
  }

  async function openLightboxAt(idx) {
    if (!activeBook) return;
    const illus = Array.isArray(activeBook.illustrations) ? activeBook.illustrations : [];
    if (!illus.length) return;
    lightboxList = illus;
    lightboxIdx = Math.max(0, Math.min(illus.length - 1, Number(idx || 0)));
    lightboxZoomed = false;
    const lb = getEl("readerLightbox");
    if (lb) lb.classList.remove("hidden");
    window.S4UI?.notifyBackState?.();
    await renderLightboxFrame();
  }

  async function openLightboxFromAsset(assetId, fallbackSrc) {
    if (!activeBook) return;
    const illus = Array.isArray(activeBook.illustrations) ? activeBook.illustrations : [];
    let idx = illus.findIndex((it) => it.assetId === assetId && Number(it.chapterIdx) === activeChapterIdx);
    if (idx < 0) idx = illus.findIndex((it) => it.assetId === assetId);
    if (idx >= 0) {
      await openLightboxAt(idx);
      return;
    }
    if (!fallbackSrc) return;
    lightboxSessionId++;
    if (lightboxUrl) {
      try { URL.revokeObjectURL(lightboxUrl); } catch (e) {}
      lightboxUrl = "";
    }
    lightboxList = [{ assetId, chapterIdx: activeChapterIdx, pageLabel: "", alt: "Minh họa" }];
    lightboxIdx = 0;
    lightboxZoomed = false;
    const lb = getEl("readerLightbox");
    const img = getEl("lightboxImg");
    const meta = getEl("lightboxMeta");
    if (lb) lb.classList.remove("hidden");
    window.S4UI?.notifyBackState?.();
    if (img) img.src = fallbackSrc;
    if (meta) meta.textContent = "Hình minh họa";
  }

  function findCaseInsensitiveRawRange(src, query, wantOcc) {
    const raw = String(src || "");
    const ql = String(query || "").trim().toLowerCase();
    if (!raw || !ql) return null;
    const lower = raw.toLowerCase();
    const want = Math.max(0, Number(wantOcc || 0));
    let seen = 0;
    let pos = lower.indexOf(ql);
    let hitPos = -1;
    while (pos !== -1) {
      if (seen === want) {
        hitPos = pos;
        break;
      }
      seen++;
      pos = lower.indexOf(ql, pos + ql.length);
    }
    if (hitPos < 0) return null;
    const hitEnd = hitPos + ql.length;
    if (lower.length === raw.length) {
      return { start: hitPos, end: hitEnd };
    }
    const lowerToRawStart = [];
    const lowerToRawEnd = [];
    for (let i = 0; i < raw.length; ) {
      const cp = raw.codePointAt(i);
      const rawStep = cp > 0xFFFF ? 2 : 1;
      const lowLen = raw.slice(i, i + rawStep).toLowerCase().length;
      for (let k = 0; k < lowLen; k++) {
        lowerToRawStart.push(i);
        lowerToRawEnd.push(i + rawStep);
      }
      i += rawStep;
    }
    if (lowerToRawStart.length === lower.length) {
      return {
        start: lowerToRawStart[hitPos],
        end: lowerToRawEnd[hitEnd - 1]
      };
    }
    return {
      start: Math.max(0, Math.min(raw.length, hitPos)),
      end: Math.max(0, Math.min(raw.length, hitEnd))
    };
  }

  function highlightQueryHtml(excerpt, q, matchStart, matchEnd) {
    const src = String(excerpt || "");
    if (Number.isInteger(matchStart) && Number.isInteger(matchEnd) && matchStart >= 0 && matchEnd > matchStart && matchEnd <= src.length) {
      return esc(src.slice(0, matchStart)) + "<mark>" + esc(src.slice(matchStart, matchEnd)) + "</mark>" + esc(src.slice(matchEnd));
    }
    const hit = findCaseInsensitiveRawRange(src, q, 0);
    if (!hit) return esc(src);
    return esc(src.slice(0, hit.start)) + "<mark>" + esc(src.slice(hit.start, hit.end)) + "</mark>" + esc(src.slice(hit.end));
  }

  async function runInBookSearch() {
    if (!activeBook) return;
    const inp = getEl("readerBookSearchInput");
    const resEl = getEl("readerBookSearchResults");
    if (!inp || !resEl) return;
    const q = String(inp.value || "").trim();
    resEl.classList.remove("hidden");
    if (q.length < 2) {
      resEl.innerHTML = `<div style="font-size:12px;color:var(--r-muted);padding:4px 2px;">Nhập ít nhất 2 ký tự để tìm toàn sách.</div>`;
      return;
    }
    resEl.innerHTML = `<div style="font-size:12px;color:var(--r-muted);padding:4px 2px;">Đang tìm kiếm...</div>`;
    const hits = typeof DB.searchBookChapters === "function"
      ? await DB.searchBookChapters(activeBook.id, q, { limit: 40, maxPerChapter: 5 })
      : [];
    if (!hits.length) {
      resEl.innerHTML = `<div style="font-size:12px;color:var(--r-muted);padding:4px 2px;">Không tìm thấy “${esc(q)}” trong sách.</div>`;
      return;
    }
    resEl.innerHTML = hits.map((h) => `
      <button type="button" class="lp-r-search-hit" data-search-ch="${h.chapterIdx}" data-search-q="${esc(q)}" data-search-offset="${Number(h.offset || 0)}">
        <div class="lp-r-search-hit-ch">${esc(h.chapterTitle)}</div>
        <div class="lp-r-search-hit-txt">${highlightQueryHtml(h.excerpt, q, h.excerptMatchStart, h.excerptMatchEnd)}</div>
      </button>`).join("");
  }

  function updateReaderCourseBadge() {
    if (!activeBook) return;
    const c = activeBook.course || "ielts";
    const badge = getEl("readerCourseBadge");
    if (badge) badge.textContent = COURSE_LABELS[c] || "IELTS";
    const sel = getEl("readerCourseSelect");
    if (sel) sel.value = c;
  }

  function fmtAudioSec(sec) {
    const s = Math.max(0, Math.floor(Number(sec || 0)));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ":" + (r < 10 ? "0" + r : r);
  }

  function revokeChapterAssetUrls() {
    if (highlightObserver) {
      try { highlightObserver.disconnect(); } catch (e) {}
      highlightObserver = null;
    }
    if (activeReaderAssetUrls && activeReaderAssetUrls.size) {
      activeReaderAssetUrls.forEach((u) => {
        try { URL.revokeObjectURL(u); } catch (e) {}
      });
      activeReaderAssetUrls.clear();
    }
  }

  function highlightTextNode(textNode, blockIdx, savedSet, pyMode, hlEnabled) {
    const raw = textNode.nodeValue || "";
    if (!raw || !raw.trim()) return;
    const hasZh = hasHanzi(raw);
    const hasWord = /\p{Script=Latin}[\p{M}\p{Script=Latin}]/u.test(raw);
    if (!hasZh && !hasWord) return;

    // Zero-Bloat rule: plain English words remain plain TextNodes!
    // Only wrap Chinese runs (for HSK ruby/tap) and English words that are saved or AWL highlights.
    const re = /([\u4e00-\u9fff]+|\p{Script=Latin}[\p{Script=Latin}\p{M}'-]*)/gu;
    let match;
    const parts = [];
    let last = 0;
    let wrappedAny = false;

    while ((match = re.exec(raw)) !== null) {
      const chunk = match[0];
      const offset = match.index;
      if (hasHanzi(chunk)) {
        if (offset > last) parts.push(document.createTextNode(raw.slice(last, offset)));
        const segs = segmentChineseRun(chunk);
        let segOff = offset;
        for (let i = 0; i < segs.length; i++) {
          const w = segs[i].text;
          const entry = segs[i].entry;
          const py = Array.isArray(entry) ? (entry[0] || "") : "";
          const lvl = Array.isArray(entry) ? Number(entry[1] || 0) : 0;
          const isSaved = savedSet.has(w);
          const span = document.createElement("span");
          span.className = "lp-word-tok is-zh" + (lvl >= 4 ? " is-hsk-adv" : "") + (isSaved ? " is-saved" : "");
          span.setAttribute("data-dict-word", w);
          span.setAttribute("data-dict-lang", "zh");
          span.setAttribute("data-norm", w);
          span.setAttribute("data-pidx", String(blockIdx));
          span.setAttribute("data-off", String(segOff));
          if (py && (pyMode === "all" || (pyMode === "hsk3" && (lvl >= 3 || isSaved)))) {
            const ruby = document.createElement("ruby");
            ruby.className = "lp-zh-ruby";
            ruby.appendChild(document.createTextNode(w));
            const rt = document.createElement("rt");
            rt.textContent = py;
            ruby.appendChild(rt);
            span.appendChild(ruby);
          } else {
            span.textContent = w;
          }
          parts.push(span);
          segOff += w.length;
        }
        last = re.lastIndex;
        wrappedAny = true;
      } else {
        const cleanWord = chunk.replace(/^['-]+|['-]+$/g, "");
        const norm = cleanWord.toLowerCase();
        const shouldWrap = cleanWord.length >= 2 && (savedSet.has(norm) || (hlEnabled && AWL_WORDS.has(norm)));
        if (shouldWrap) {
          if (offset > last) parts.push(document.createTextNode(raw.slice(last, offset)));
          const span = document.createElement("span");
          span.className = "lp-word-tok is-en" + (AWL_WORDS.has(norm) ? " is-awl" : "") + (savedSet.has(norm) ? " is-saved" : "");
          span.setAttribute("data-dict-word", cleanWord);
          span.setAttribute("data-dict-lang", "en");
          span.setAttribute("data-norm", norm);
          span.setAttribute("data-pidx", String(blockIdx));
          span.setAttribute("data-off", String(offset));
          span.textContent = chunk;
          parts.push(span);
          last = re.lastIndex;
          wrappedAny = true;
        }
      }
    }

    if (!wrappedAny) return;
    if (last < raw.length) parts.push(document.createTextNode(raw.slice(last)));
    const frag = document.createDocumentFragment();
    for (let i = 0; i < parts.length; i++) frag.appendChild(parts[i]);
    if (textNode.parentNode) textNode.parentNode.replaceChild(frag, textNode);
  }

  function highlightBlockNode(el) {
    if (!el || el.dataset.hlDone === "1") return;
    el.dataset.hlDone = "1";
    const blockIdx = Number(el.getAttribute("data-pidx") || 0);
    const savedSet = window.LPVocabCollector ? window.LPVocabCollector.getSavedNormSet() : new Set();
    const pyMode = readerPrefs.pinyin || "hsk3";
    const hlEnabled = readerPrefs.highlight !== false;

    const textNodes = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (p.closest(".lp-word-tok, .lp-search-focus-mark, .lp-cue-jump, .lp-page-marker, .lp-ep-caption, button, script, style, rt")) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let cur;
    while ((cur = walker.nextNode())) textNodes.push(cur);
    for (let i = 0; i < textNodes.length; i++) {
      highlightTextNode(textNodes[i], blockIdx, savedSet, pyMode, hlEnabled);
    }
  }

  function scheduleVisibleBlockHighlights() {
    const bodyEl = getEl("readerContent");
    if (!bodyEl) return;
    const blocks = bodyEl.querySelectorAll("[data-pidx]");
    if (!blocks.length) return;

    // Immediately highlight first 16 blocks for zero-flash paint
    const immediateLimit = Math.min(16, blocks.length);
    for (let i = 0; i < immediateLimit; i++) {
      highlightBlockNode(blocks[i]);
    }
    if (blocks.length <= immediateLimit) return;

    if (typeof IntersectionObserver !== "function") {
      for (let i = immediateLimit; i < blocks.length; i++) highlightBlockNode(blocks[i]);
      return;
    }

    if (highlightObserver) {
      try { highlightObserver.disconnect(); } catch (e) {}
    }
    const vp = getEl("readerViewport");
    highlightObserver = new IntersectionObserver((entries) => {
      for (let i = 0; i < entries.length; i++) {
        if (!entries[i].isIntersecting) continue;
        highlightBlockNode(entries[i].target);
        highlightObserver.unobserve(entries[i].target);
      }
    }, { root: readerPrefs.mode === "paged" ? null : vp, rootMargin: "420px 0px" });

    for (let i = immediateLimit; i < blocks.length; i++) {
      if (blocks[i].dataset.hlDone !== "1") highlightObserver.observe(blocks[i]);
    }
  }

  function hydrateChapterAssets(bodyEl) {
    if (!bodyEl || !activeBook || typeof DB.getAssetBlob !== "function") return;
    const imgs = bodyEl.querySelectorAll("img[data-lp-asset], img[data-asset-id]");
    if (!imgs.length) return;

    const bookSnap = activeBook.id;
    const chSnap = activeChapterIdx;
    const grouped = new Map();
    imgs.forEach((img) => {
      const aid = img.getAttribute("data-lp-asset") || img.getAttribute("data-asset-id");
      if (!aid) return;
      if (!grouped.has(aid)) grouped.set(aid, []);
      grouped.get(aid).push(img);
    });

    let relayoutTimer = null;
    const onImgLoaded = () => {
      if (readerPrefs.mode !== "paged") return;
      clearTimeout(relayoutTimer);
      relayoutTimer = setTimeout(() => layoutPagedTrack(false), 60);
    };

    grouped.forEach((imgEls, aid) => {
      const applyUrl = (url) => {
        imgEls.forEach((img) => {
          img.onload = onImgLoaded;
          img.src = url;
        });
      };
      if (activeReaderAssetUrls.has(aid)) {
        applyUrl(activeReaderAssetUrls.get(aid));
        return;
      }
      DB.getAssetBlob(bookSnap, aid).then((blob) => {
        if (!blob || !activeBook || activeBook.id !== bookSnap || activeChapterIdx !== chSnap || !isReaderOpen()) return;
        let url = activeReaderAssetUrls.get(aid);
        if (!url) {
          url = URL.createObjectURL(blob);
          activeReaderAssetUrls.set(aid, url);
        }
        applyUrl(url);
      }).catch(() => {});
    });
  }

  function renderChapterContentDom() {
    const bodyEl = getEl("readerContent");
    if (!bodyEl) return;
    revokeChapterAssetUrls();

    const cues = Array.isArray(activeChapterCues) ? activeChapterCues : null;
    const richHtml = activeChapterData && activeChapterData.html ? String(activeChapterData.html).trim() : "";

    if (richHtml && !cues) {
      bodyEl.innerHTML = richHtml;
      const blocks = bodyEl.querySelectorAll("p, h1, h2, h3, h4, blockquote, li, td, figcaption");
      let pIdx = 0;
      const extractedParas = [];
      blocks.forEach((el) => {
        if (el.closest(".lp-ep-caption") && el.tagName !== "FIGCAPTION") return;
        const txt = String(el.textContent || "").replace(/\s+/g, " ").trim();
        if (!txt) return;
        el.setAttribute("data-pidx", String(pIdx));
        if (el.tagName === "P") el.setAttribute("data-para-idx", String(pIdx));
        extractedParas.push(txt);
        pIdx++;
      });
      if (extractedParas.length) activeChapterParagraphs = extractedParas;
      hydrateChapterAssets(bodyEl);
      scheduleVisibleBlockHighlights();
      window.LPLibraryTts?.onChapterRendered?.();
      window.LPLibraryTranslate?.loadCachedForCurrentChapter?.();
      return;
    }

    bodyEl.innerHTML = activeChapterParagraphs.length
      ? activeChapterParagraphs.map((p, idx) => {
          const cue = cues && cues[idx];
          const cueBtn = cue
            ? `<button type="button" class="lp-cue-jump" data-cue-start="${Number(cue.start || 0).toFixed(2)}" title="Phát từ ${fmtAudioSec(cue.start)}">${fmtAudioSec(cue.start)}</button>`
            : "";
          return `<p data-para-idx="${idx}" data-pidx="${idx}">${cueBtn}${esc(p).replace(/\n/g, "<br>")}</p>`;
        }).join("")
      : `<p style="color:var(--r-muted);">(Chương này không có nội dung văn bản)</p>`;

    scheduleVisibleBlockHighlights();
    window.LPLibraryTts?.onChapterRendered?.();
    window.LPLibraryTranslate?.loadCachedForCurrentChapter?.();
  }

  // ---------------------------------------------------------------------------
  // Step 4: Audiobook Player, A-B Loop, SRT Sync & Whisper Shadowing STT
  // ---------------------------------------------------------------------------
  const stagedBooks = new Map();
  const stageWaiters = new Map();
  let bookAudio = null;
  let bookNativeState = null;
  let bookNativeStarted = false;
  let bookAudioPreparing = false;
  let bookStartMs = 0;

  window.addEventListener("lp-native-audio-staged", ({detail}) => {
    const waiter = stageWaiters.get(detail?.stagedId);
    if (waiter && waiter.action === detail.action) waiter.finish(detail.ok);
  });

  function stageStep(id, action, ...args) {
    return new Promise((resolve, reject) => {
      function finish(ok) {
        clearTimeout(timer);
        stageWaiters.delete(id);
        if (ok) resolve();
        else reject(new Error("Không lưu được tệp âm thanh trên thiết bị."));
      }
      const timer = setTimeout(() => finish(false), 30000);
      stageWaiters.set(id, {action, finish});
      try { window.AndroidMedia[action](id, ...args); } catch (e) { finish(false); }
    });
  }

  function ensureBookAudioStaged(bookId, blob, fileName) {
    const key = JSON.stringify([bookId, blob.size]);
    if (stagedBooks.has(key)) return stagedBooks.get(key);
    const upload = (async () => {
      if (!blob.size || blob.size > 60 * 1024 * 1024) throw new Error("Tệp âm thanh phải có dung lượng tối đa 60 MB.");
      const id = "book_" + Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(16)).join("_");
      await stageStep(id, "stageAudioBegin", fileName.split(".").pop());
      const step = 192 * 1024;
      for (let offset = 0; offset < blob.size; offset += step) {
        const bytes = new Uint8Array(await blob.slice(offset, offset + step).arrayBuffer());
        let binary = "";
        for (let i = 0; i < bytes.length; i += 8192) {
          binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
        }
        await stageStep(id, "stageAudioChunk", btoa(binary));
      }
      await stageStep(id, "stageAudioFinish");
      return id;
    })().catch(error => { stagedBooks.delete(key); throw error; });
    stagedBooks.set(key, upload);
    return upload;
  }

  function usesNativeBook() {
    return bookAudio && window.AndroidMedia?.isAvailable?.();
  }

  async function playNativeBook() {
    if (bookAudioPreparing || !usesNativeBook()) return;
    if (bookNativeStarted && !bookNativeState?.error) {
      window.AndroidMedia.resume();
      return;
    }
    const source = bookAudio;
    bookAudioPreparing = true;
    try {
      const stagedId = await ensureBookAudioStaged(source.id, source.blob, source.name);
      if (bookAudio !== source || !isReaderOpen()) return;
      getEl("readerHtmlAudio").pause();
      bookNativeStarted = true;
      window.AndroidMedia.playStaged({id: "book:" + source.id, stagedId, title: activeBook.title,
        subtitle: source.name, startMs: bookStartMs, rate: AUDIO_RATES[audioRateIdx], allowSkip: false});
      if (abPointA !== null && abPointB !== null) window.AndroidMedia.setAbLoop(abPointA * 1000, abPointB * 1000);
    } catch (err) {
      if (source === bookAudio) showStorageToast("warning", err.message);
    } finally {
      if (source === bookAudio) bookAudioPreparing = false;
    }
  }

  function stopChapterTts() {
    if (ttsPlaying || window.AndroidMedia?.ttsState?.playing) window.AndroidMedia?.ttsStop?.();
    ttsSessionId++;
    ttsPlaying = false;
    try { if (window.S4UI && typeof window.S4UI.stopEnglish === "function") window.S4UI.stopEnglish(); } catch (e) {}
    try { if (window.HskTTS && typeof window.HskTTS.stop === "function") window.HskTTS.stop(); } catch (e) {}
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    const btn = getEl("btnChapterTts");
    if (btn) btn.textContent = "Nghe đọc chương (TTS)";
  }

  function clearAbLoop() {
    if (bookNativeStarted) window.AndroidMedia.clearAbLoop();
    abPointA = null;
    abPointB = null;
    updateAbLoopUi();
  }

  function updateAbLoopUi() {
    const btn = getEl("btnAudioAbLoop");
    const st = getEl("audioAbStatus");
    if (!btn || !st) return;
    if (abPointA !== null && abPointB !== null) {
      btn.textContent = "Tắt lặp A–B";
      btn.classList.add("is-active");
      st.textContent = `Đang lặp đoạn A (${fmtAudioSec(abPointA)}) → B (${fmtAudioSec(abPointB)})`;
      st.classList.remove("hidden");
    } else if (abPointA !== null) {
      btn.textContent = "Đặt điểm B";
      btn.classList.add("is-active");
      st.textContent = `Đã đặt điểm A (${fmtAudioSec(abPointA)}) — Bấm lại nút để đặt điểm B`;
      st.classList.remove("hidden");
    } else {
      btn.textContent = "Lặp A–B";
      btn.classList.remove("is-active");
      st.classList.add("hidden");
      st.textContent = "";
    }
  }

  function releaseBookAudioObjectUrl() {
    audioLoadSessionId++;
    if (bookNativeStarted) window.AndroidMedia.stop();
    bookAudio = bookNativeState = null;
    bookNativeStarted = bookAudioPreparing = false;
    bookStartMs = 0;
    const audio = getEl("readerHtmlAudio");
    if (audio) {
      try { audio.pause(); } catch (e) {}
      audio.removeAttribute("src");
      try { audio.load(); } catch (e) {}
    }
    if (activeAudioUrl) {
      try { URL.revokeObjectURL(activeAudioUrl); } catch (e) {}
      activeAudioUrl = "";
    }
    clearAbLoop();
    const playBtn = getEl("btnAudioPlayPause");
    if (playBtn) playBtn.textContent = "Phát";
  }

  async function loadBookAudioForReader(bookId) {
    releaseBookAudioObjectUrl();
    const mySess = ++audioLoadSessionId;
    const emptyBox = getEl("audioEmptyBox");
    const readyBox = getEl("audioReadyBox");
    const nameEl = getEl("readerAudioFileName");
    if (!bookId) return;
    try {
      const ann = await DB.getAnnotations(bookId);
      if (mySess !== audioLoadSessionId || !activeBook || activeBook.id !== bookId || !isReaderOpen()) return;
      if (ann && ann.audioBlob) {
        bookAudio = {id: bookId, blob: ann.audioBlob, name: ann.audioName || "audiobook.mp3"};
        const audio = getEl("readerHtmlAudio");
        if (usesNativeBook()) {
          const saved = window.AndroidMedia.currentState;
          if (saved?.id === "book:" + bookId && !saved.stopped) {
            window.dispatchEvent(new CustomEvent("lp-native-media-state", {detail: saved}));
          }
        } else if (audio) {
          activeAudioUrl = URL.createObjectURL(ann.audioBlob);
          audio.src = activeAudioUrl;
          audio.playbackRate = AUDIO_RATES[audioRateIdx] || 1.0;
        }
        if (nameEl) nameEl.textContent = ann.audioName || "audiobook.mp3";
        if (emptyBox) emptyBox.classList.add("hidden");
        if (readyBox) readyBox.classList.remove("hidden");
        return;
      }
    } catch (e) {}
    if (mySess !== audioLoadSessionId) return;
    if (emptyBox) emptyBox.classList.remove("hidden");
    if (readyBox) readyBox.classList.add("hidden");
  }

  function setAudioDockOpen(open) {
    audioDockOpen = Boolean(open);
    window.S4UI?.notifyBackState?.();
    const dock = getEl("readerAudioDock");
    const btn = getEl("btnToggleAudioDock");
    if (dock) dock.classList.toggle("hidden", !audioDockOpen);
    if (btn) btn.setAttribute("aria-expanded", audioDockOpen ? "true" : "false");
    if (audioDockOpen) {
      setAaOpen(false);
      setTocOpen(false);
      setVocabOpen(false);
      refreshShadowingParaList();
    }
  }

  function switchAudioTab(tabName) {
    activeAudioTab = tabName === "shadow" ? "shadow" : "player";
    document.querySelectorAll("[data-audio-tab]").forEach((b) => {
      b.classList.toggle("active", b.dataset.audioTab === activeAudioTab);
    });
    const p1 = getEl("audioPanePlayer");
    const p2 = getEl("audioPaneShadow");
    if (p1) p1.classList.toggle("hidden", activeAudioTab !== "player");
    if (p2) p2.classList.toggle("hidden", activeAudioTab !== "shadow");
    if (activeAudioTab === "shadow") refreshShadowingParaList();
  }

  function refreshShadowingParaList() {
    const sel = getEl("shadowParaSelect");
    const box = getEl("shadowTargetText");
    if (!sel || !box) return;
    const paras = activeChapterParagraphs.length ? activeChapterParagraphs : ["(Không có đoạn văn)"];
    sel.innerHTML = paras.map((p, idx) => `<option value="${idx}">Đoạn ${idx + 1}</option>`).join("");
    sel.value = "0";
    box.textContent = paras[0] || "";
    const resBox = getEl("shadowResultBox");
    if (resBox) resBox.classList.add("hidden");
  }

  function ensureWhisperLoaded() {
    if (window.S4Whisper) return Promise.resolve(true);
    if (whisperPromise) return whisperPromise;
    whisperPromise = new Promise((resolve) => {
      try {
        const s = document.createElement("script");
        s.src = "../assets/s4-whisper.js?v=10";
        s.async = true;
        s.onload = () => resolve(Boolean(window.S4Whisper));
        s.onerror = () => { whisperPromise = null; resolve(false); };
        document.head.appendChild(s);
      } catch (e) {
        whisperPromise = null;
        resolve(false);
      }
    });
    return whisperPromise;
  }

  function evaluateShadowingMatch(targetText, spokenText) {
    const tgt = String(targetText || "").trim();
    const spk = String(spokenText || "").trim();
    const isZh = hasHanzi(tgt);
    if (isZh) {
      const tChars = tgt.match(/[\u4e00-\u9fff]/g) || [];
      const sSet = new Set(spk.match(/[\u4e00-\u9fff]/g) || []);
      let hits = 0;
      const html = tChars.map((ch) => {
        if (sSet.has(ch)) { hits++; return `<span class="lp-sh-hit">${esc(ch)}</span>`; }
        return `<span class="lp-sh-miss">${esc(ch)}</span>`;
      }).join("");
      const pct = tChars.length ? Math.round((hits / tChars.length) * 100) : 0;
      return { accuracy: pct, hits, total: tChars.length, html };
    }
    const tWords = tgt.match(/[A-Za-z][A-Za-z'-]*/g) || [];
    const sWords = new Set((spk.toLowerCase().match(/[a-z][a-z'-]*/g) || []));
    let hits = 0;
    const html = tWords.map((w) => {
      const ok = sWords.has(w.toLowerCase());
      if (ok) hits++;
      return `<span class="${ok ? "lp-sh-hit" : "lp-sh-miss"}">${esc(w)}</span>`;
    }).join(" ");
    const pct = tWords.length ? Math.round((hits / tWords.length) * 100) : 0;
    return { accuracy: pct, hits, total: tWords.length, html };
  }

  function splitTtsChunks(text, maxLen = 190) {
    const chunks = [];
    let current = "";
    const sentences = text.match(/[^.!?。！？\n]*[.!?。！？]+|[^.!?。！？\n]+/g) || [];
    for (const sentence of sentences) {
      let rest = sentence.trim();
      if (!rest) continue;
      if (current && current.length + 1 + rest.length <= maxLen) {
        current += " " + rest;
        continue;
      }
      if (current) chunks.push(current);
      while (rest.length > maxLen) {
        const prefix = rest.slice(0, maxLen);
        const boundary = /[,;:，；：][^,;:，；：]*$/.exec(prefix) || /\s\S*$/.exec(prefix);
        const cut = boundary ? boundary.index + 1 : maxLen;
        chunks.push(rest.slice(0, cut).trim());
        rest = rest.slice(cut).trimStart();
      }
      current = rest;
    }
    if (current) chunks.push(current);
    return chunks;
  }

  async function speakTextSmart(text, onFinished) {
    const clean = String(text || "").trim();
    const onEnd = () => {
      if (onFinished) {
        const finish = onFinished;
        onFinished = null;
        finish();
      }
    };
    if (!clean) return onEnd();
    const isZh = hasHanzi(clean);
    try {
      if (isZh && window.HskTTS && typeof window.HskTTS.speak === "function") {
        await window.HskTTS.speak(clean);
      } else if (!isZh && window.S4UI && typeof window.S4UI.speakEnglish === "function") {
        const ok = await window.S4UI.speakEnglish(clean, { lang: "en-US", rate: AUDIO_RATES[audioRateIdx] || 0.95, onEnd });
        if (ok !== false) return;
      } else if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = isZh ? "zh-CN" : "en-US";
        u.rate = AUDIO_RATES[audioRateIdx] || 1.0;
        u.onend = onEnd;
        u.onerror = onEnd;
        window.speechSynthesis.speak(u);
        return;
      }
    } catch (e) {}
    onEnd();
  }

  function speakChapterQueue(chunks, idx, sessionId) {
    speakTextSmart(chunks[idx], () => {
      if (sessionId !== ttsSessionId || !ttsPlaying) return;
      if (idx + 1 < chunks.length) speakChapterQueue(chunks, idx + 1, sessionId);
      else stopChapterTts();
    });
  }

  function stopShadowMediaCleanup() {
    shadowSessionId++;
    shadowRecording = false;
    if (shadowRecorder) {
      try { shadowRecorder.ondataavailable = null; shadowRecorder.onstop = null; shadowRecorder.onerror = null; } catch (e) {}
      try { if (shadowRecorder.state !== "inactive") shadowRecorder.stop(); } catch (e) {}
      shadowRecorder = null;
    }
    if (shadowMediaStream) {
      try { shadowMediaStream.getTracks().forEach((t) => t.stop()); } catch (e) {}
      shadowMediaStream = null;
    }
    shadowChunks = [];
    const btn = getEl("btnShadowRecord");
    if (btn) {
      btn.textContent = "Bắt đầu ghi âm";
      btn.disabled = false;
      btn.classList.remove("is-recording");
    }
  }

  function stopAndCollectShadowBlob(recorder, chunksRef) {
    const targetChunks = Array.isArray(chunksRef) ? chunksRef : shadowChunks;
    return new Promise((resolve) => {
      if (!recorder) return resolve(null);
      const mime = recorder._lpPreferredMime || recorder.mimeType || "audio/webm";
      if (recorder.state === "inactive") {
        return resolve(targetChunks.length ? new Blob(targetChunks, { type: mime }) : null);
      }
      let settled = false;
      const finish = (explicitBlob) => {
        if (settled) return;
        settled = true;
        if (explicitBlob instanceof Blob) return resolve(explicitBlob);
        resolve(targetChunks.length ? new Blob(targetChunks, { type: mime }) : null);
      };
      const timer = setTimeout(() => finish(null), 2500);
      recorder.onstop = () => { clearTimeout(timer); finish(null); };
      recorder.onerror = () => { clearTimeout(timer); finish(null); };
      try {
        const maybeP = recorder.stop();
        if (maybeP && typeof maybeP.then === "function") {
          maybeP.then((b) => { if (b instanceof Blob) { clearTimeout(timer); finish(b); } }).catch(() => {});
        }
      } catch (e) {
        clearTimeout(timer);
        finish(null);
      }
    });
  }

  async function toggleShadowRecording() {
    const btn = getEl("btnShadowRecord");
    const resBox = getEl("shadowResultBox");
    const targetText = (getEl("shadowTargetText") && getEl("shadowTargetText").textContent) || "";
    if (!targetText || targetText === "—") return;

    if (shadowRecording) {
      shadowRecording = false;
      const mySess = shadowSessionId;
      const rec = shadowRecorder;
      const stream = shadowMediaStream;
      const chunksSnap = shadowChunks;
      if (btn) { btn.textContent = "Đang nhận diện giọng nói..."; btn.classList.remove("is-recording"); btn.disabled = true; }
      try {
        const blob = await stopAndCollectShadowBlob(rec, chunksSnap);
        if (stream) { try { stream.getTracks().forEach((t) => t.stop()); } catch (e) {} }
        if (shadowRecorder === rec) shadowRecorder = null;
        if (shadowMediaStream === stream) shadowMediaStream = null;
        if (shadowChunks === chunksSnap) shadowChunks = [];
        if (mySess !== shadowSessionId || !isReaderOpen()) return;
        if (!blob) throw new Error("Không thu được dữ liệu âm thanh.");

        const lang = hasHanzi(targetText) ? "zh" : "en";
        const res = await window.S4Whisper.transcribeBlob(blob, {
          language: lang,
          onProgress: (p) => {
            if (mySess === shadowSessionId && resBox) {
              resBox.classList.remove("hidden");
              resBox.textContent = "Đang chạy Whisper On-Device... " + (p && p.status ? p.status : "");
            }
          }
        });
        if (mySess !== shadowSessionId || !isReaderOpen()) return;
        const spoken = (res && res.transcript) ? String(res.transcript).trim() : "";
        if (!spoken) {
          if (resBox) {
            resBox.classList.remove("hidden");
            resBox.innerHTML = `<div style="color:#d97706;font-weight:700;">Chưa nghe rõ giọng đọc. Hãy thử nói to, rõ hơn gần micro.</div>`;
          }
        } else {
          const ev = evaluateShadowingMatch(targetText, spoken);
          if (resBox) {
            resBox.classList.remove("hidden");
            resBox.innerHTML = `
              <div style="font-weight:800;margin-bottom:5px;">Độ khớp Shadowing: <span style="color:var(--r-accent);">${ev.accuracy}%</span> (${ev.hits}/${ev.total})</div>
              <div style="margin-bottom:6px;">${ev.html}</div>
              <div style="font-size:11.5px;color:var(--r-muted);">Bạn đã đọc: “${esc(spoken)}”</div>`;
          }
        }
      } catch (e) {
        if (mySess === shadowSessionId && resBox) {
          resBox.classList.remove("hidden");
          resBox.innerHTML = `<div style="color:#dc2626;font-weight:700;">${esc((e && e.message) || "Không thể chấm âm thanh.")}</div>`;
        }
      } finally {
        if (mySess === shadowSessionId && btn) {
          btn.textContent = "Bắt đầu ghi âm"; btn.disabled = false; btn.classList.remove("is-recording");
        }
      }
      return;
    }

    // Start recording via S4Whisper (collecting MediaRecorder dataavailable chunks)
    const mySess = ++shadowSessionId;
    if (btn) { btn.textContent = "Đang khởi tạo micro..."; btn.disabled = true; }
    try {
      const ok = await ensureWhisperLoaded();
      if (mySess !== shadowSessionId || !isReaderOpen()) return;
      if (!ok || !window.S4Whisper) throw new Error("Không thể tải bộ nhận diện giọng nói S4Whisper.");
      const stream = await window.S4Whisper.acquireVoiceStream();
      if (mySess !== shadowSessionId || !isReaderOpen()) {
        try { stream.getTracks().forEach((t) => t.stop()); } catch (e) {}
        return;
      }
      shadowMediaStream = stream;
      const sessionChunks = [];
      shadowChunks = sessionChunks;
      const rec = window.S4Whisper.createVoiceRecorder(stream);
      rec.ondataavailable = (ev) => {
        if (ev && ev.data && ev.data.size > 0) sessionChunks.push(ev.data);
      };
      shadowRecorder = rec;
      rec.start();
      shadowRecording = true;
      if (btn) {
        btn.disabled = false;
        btn.textContent = "Dừng & Chấm điểm";
        btn.classList.add("is-recording");
      }
      if (resBox) {
        resBox.classList.remove("hidden");
        resBox.textContent = "Đang ghi âm... Hãy đọc to đoạn văn mẫu phía trên rồi bấm Dừng & Chấm điểm.";
      }
    } catch (e) {
      if (mySess !== shadowSessionId) return;
      if (shadowMediaStream) { try { shadowMediaStream.getTracks().forEach((t) => t.stop()); } catch (err) {} shadowMediaStream = null; }
      shadowRecorder = null;
      shadowChunks = [];
      if (btn) { btn.disabled = false; btn.textContent = "Bắt đầu ghi âm"; btn.classList.remove("is-recording"); }
      if (resBox) {
        resBox.classList.remove("hidden");
        resBox.innerHTML = `<div style="color:#dc2626;font-weight:700;">Không thể truy cập micro: ${esc((e && e.message) || "Vui lòng cấp quyền Micro trên trình duyệt.")}</div>`;
      }
    }
  }

  window.LPLibraryShadowing = { evaluateShadowingMatch };

  function extractWordFromTextOffset(str, offset) {
    const s = String(str || "");
    if (!s) return null;
    const clamped = Math.max(0, Math.min(s.length - 1, Number(offset || 0)));
    let idx = clamped;
    const isWordCh = (ch) => /[\p{Script=Latin}\p{M}0-9'\-\u4e00-\u9fff]/u.test(ch);
    if (!isWordCh(s[idx]) && idx > 0 && isWordCh(s[idx - 1])) idx--;
    if (!isWordCh(s[idx])) return null;

    if (hasHanzi(s[idx])) {
      let lo = idx;
      let hi = idx + 1;
      while (lo > 0 && hasHanzi(s[lo - 1]) && idx - lo < 4) lo--;
      while (hi < s.length && hasHanzi(s[hi]) && hi - idx < 4) hi++;
      const segs = segmentChineseRun(s.slice(lo, hi));
      let cur = lo;
      for (let i = 0; i < segs.length; i++) {
        const w = segs[i].text;
        if (idx >= cur && idx < cur + w.length) {
          return { word: w, lang: "zh", start: cur, end: cur + w.length };
        }
        cur += w.length;
      }
      return { word: s[idx], lang: "zh", start: idx, end: idx + 1 };
    }

    let lo = idx;
    let hi = idx + 1;
    while (lo > 0 && /[\p{Script=Latin}\p{M}'\-]/u.test(s[lo - 1])) lo--;
    while (hi < s.length && /[\p{Script=Latin}\p{M}'\-]/u.test(s[hi])) hi++;
    const raw = s.slice(lo, hi);
    const clean = raw.replace(/^['-]+|['-]+$/g, "");
    if (!/\p{Script=Latin}[\p{M}\p{Script=Latin}]/u.test(clean)) return null;
    const leadTrim = raw.indexOf(clean);
    return {
      word: clean,
      lang: "en",
      start: lo + Math.max(0, leadTrim),
      end: lo + Math.max(0, leadTrim) + clean.length
    };
  }

  function findOccurrenceIndexAtOffset(rawText, query, offset) {
    const ql = String(query || "").trim().toLowerCase();
    const targetOff = Number(offset);
    if (!ql || !Number.isFinite(targetOff) || targetOff <= 0) return 0;
    const lower = String(rawText || "").toLowerCase();
    let occ = 0;
    let pos = lower.indexOf(ql);
    while (pos !== -1 && pos < targetOff) {
      occ++;
      pos = lower.indexOf(ql, pos + ql.length);
    }
    return occ;
  }

  function clearSearchFocusMarks(rootEl) {
    const scope = rootEl || getEl("readerContent");
    if (!scope || typeof scope.querySelectorAll !== "function") return;
    scope.querySelectorAll("mark.lp-search-focus-mark").forEach((mk) => {
      const parent = mk.parentNode;
      if (!parent) return;
      while (mk.firstChild) parent.insertBefore(mk.firstChild, mk);
      parent.removeChild(mk);
      if (typeof parent.normalize === "function") parent.normalize();
    });
    scope.querySelectorAll(".lp-search-focus-block").forEach((el) => {
      el.classList.remove("lp-search-focus-block");
    });
  }

  function resolveSearchOccurrenceMatch(blocks, query, targetOcc) {
    const ql = String(query || "").trim().toLowerCase();
    if (!ql || !blocks || !blocks.length) return null;
    const want = Math.max(0, Number(targetOcc || 0));
    let seen = 0;
    let lastMatch = null;
    for (let i = 0; i < blocks.length; i++) {
      const rawTxt = (blocks[i] && blocks[i].nodeType === 1 && blocks[i].childNodes && blocks[i].childNodes.length)
        ? extractBlockTextAndNodeOffset(blocks[i]).text
        : blocks[i].textContent;
      const txt = String(rawTxt || "").toLowerCase();
      let pos = txt.indexOf(ql);
      let inBlock = 0;
      while (pos !== -1) {
        lastMatch = { block: blocks[i], occInBlock: inBlock };
        if (seen === want) return lastMatch;
        seen++;
        inBlock++;
        pos = txt.indexOf(ql, pos + ql.length);
      }
    }
    return lastMatch;
  }

  function resolveSearchOccurrenceBlock(blocks, query, targetOcc) {
    const hit = resolveSearchOccurrenceMatch(blocks, query, targetOcc);
    return hit ? hit.block : null;
  }

  function applySearchFocusMark(blockEl, query, occInBlock) {
    if (!blockEl) return null;
    const rootEl = getEl("readerContent") || blockEl.parentNode;
    clearSearchFocusMarks(rootEl);
    const ql = String(query || "").trim().toLowerCase();
    if (!ql) {
      blockEl.classList.add("lp-search-focus-block");
      return blockEl;
    }

    const want = Math.max(0, Number(occInBlock || 0));
    const segments = [];
    let fullText = "";
    const collectSegments = (n) => {
      if (!n) return;
      if (n.nodeType === 3) {
        const val = String(n.nodeValue || "");
        if (!val) return;
        const start = fullText.length;
        fullText += val;
        segments.push({ node: n, start, end: fullText.length });
        return;
      }
      if (n.nodeType === 1) {
        const tag = String(n.tagName || "").toUpperCase();
        if (tag === "BR") { fullText += "\n"; return; }
        if (tag === "RT" || tag === "RP" || tag === "SCRIPT" || tag === "STYLE" || tag === "BUTTON") return;
        const cls = typeof n.className === "string"
          ? n.className
          : (n.getAttribute ? String(n.getAttribute("class") || "") : "");
        if (cls && /\b(?:lp-cue-jump|lp-page-marker)\b/.test(cls)) return;
        const ch = n.childNodes || [];
        for (let i = 0; i < ch.length; i++) collectSegments(ch[i]);
      }
    };
    collectSegments(blockEl);

    const range = findCaseInsensitiveRawRange(fullText, query, want);
    const mStart = range ? range.start : -1;
    const mEnd = range ? range.end : -1;

    if (mStart >= 0) {
      const overlapping = segments.filter((s) => s.end > mStart && s.start < mEnd);
      let firstMark = null;
      for (let i = overlapping.length - 1; i >= 0; i--) {
        const seg = overlapping[i];
        const relStart = Math.max(0, mStart - seg.start);
        const relEnd = Math.min(seg.end - seg.start, mEnd - seg.start);
        if (relEnd <= relStart || !seg.node.parentNode) continue;
        const afterStart = relStart > 0 ? seg.node.splitText(relStart) : seg.node;
        const spanLen = relEnd - relStart;
        if (afterStart.nodeValue.length > spanLen) {
          afterStart.splitText(spanLen);
        }
        const mk = document.createElement("mark");
        mk.className = "lp-search-focus-mark";
        afterStart.parentNode.insertBefore(mk, afterStart);
        mk.appendChild(afterStart);
        firstMark = mk;
      }
      if (firstMark) return firstMark;
    }

    blockEl.classList.add("lp-search-focus-block");
    return blockEl;
  }

  function extractBlockTextAndNodeOffset(blockEl, targetNode) {
    if (!blockEl) return { text: "", offset: 0 };
    const parts = [];
    let totalLen = 0;
    let foundOffset = -1;
    const walk = (n) => {
      if (!n) return;
      if (n === targetNode && foundOffset < 0) foundOffset = totalLen;
      if (n.nodeType === 3) {
        const val = String(n.nodeValue || "");
        parts.push(val);
        totalLen += val.length;
        return;
      }
      if (n.nodeType === 1) {
        const tag = String(n.tagName || "").toUpperCase();
        if (tag === "BR") { parts.push("\n"); totalLen += 1; return; }
        if (tag === "RT" || tag === "RP" || tag === "SCRIPT" || tag === "STYLE" || tag === "BUTTON") return;
        const cls = typeof n.className === "string"
          ? n.className
          : (n.getAttribute ? String(n.getAttribute("class") || "") : "");
        if (cls && /\b(?:lp-cue-jump|lp-page-marker)\b/.test(cls)) return;
        const ch = n.childNodes || [];
        for (let i = 0; i < ch.length; i++) walk(ch[i]);
      }
    };
    walk(blockEl);
    return {
      text: parts.join(""),
      offset: foundOffset >= 0 ? foundOffset : 0
    };
  }

  window.LPLibraryReaderUtils = {
    contrastRatio,
    getEffectiveDarkPaper,
    extractWordFromTextOffset,
    extractBlockTextAndNodeOffset,
    highlightTextNode,
    scheduleVisibleBlockHighlights,
    findOccurrenceIndexAtOffset,
    resolveSearchOccurrenceBlock,
    resolveSearchOccurrenceMatch,
    applySearchFocusMark,
    highlightQueryHtml
  };

  async function openBook(bookId) {
    chapterReady = false;
    cancelRestoreScrollTimer();
    clearTimeout(scrollSaveTimer);
    scrollSaveTimer = null;
    const openNavSeq = ++chapterNavSeq;
    progressWriteSeq++;
    const book = await DB.getBook(bookId);
    if (!book || openNavSeq !== chapterNavSeq) return;
    const fetchedBookmarks = typeof DB.getBookmarks === "function" ? await DB.getBookmarks(book.id) : [];
    if (openNavSeq !== chapterNavSeq) return;
    revokeShelfCoverUrls();
    activeBook = book;
    activeChapterIdx = Math.max(0, Math.min((book.chapterCount || 1) - 1, Number(book.currentChapter || 0)));
    activeBookBookmarks = Array.isArray(fetchedBookmarks) ? fetchedBookmarks : [];

    document.body.classList.add("lp-reading-active");
    getEl("readerView").classList.remove("hidden");
    window.S4UI?.notifyBackState?.();
    setChromeVisible(false);
    setAaOpen(false);
    setTocOpen(false);
    setVocabOpen(false);
    setMoreMenuOpen(false);
    setSearchBarOpen(false);
    closeLightbox();
    setAudioDockOpen(false);
    applyReaderPrefs();

    const bookTitleEl = getEl("readerBookTitle");
    if (bookTitleEl) bookTitleEl.textContent = book.title || "Đọc sách";
    updateReaderCourseBadge();
    updateVocabCounterUi();
    renderTocDrawer();
    await loadBookAudioForReader(book.id);
    if (openNavSeq !== chapterNavSeq || !activeBook || activeBook.id !== book.id || !isReaderOpen()) return;

    await renderActiveChapter(true, false);
    if (!activeBook || activeBook.id !== book.id || !isReaderOpen()) return;
    showTapHintOnce();
    const vp = getEl("readerViewport");
    if (vp) vp.focus({ preventScroll: true });
    syncWakeLock();
  }

  async function renderActiveChapter(restoreScroll, jumpToLastPage, targetAnchor, targetSearchQuery, targetSearchOffset) {
    if (!activeBook) return;
    chapterReady = false;
    cancelRestoreScrollTimer();
    clearTimeout(scrollSaveTimer);
    scrollSaveTimer = null;
    const snapNavSeq = ++chapterNavSeq;
    progressWriteSeq++;
    const snapBookId = activeBook.id;
    const snapChIdx = activeChapterIdx;
    const ch = await DB.getChapter(snapBookId, snapChIdx);
    if (!activeBook || activeBook.id !== snapBookId || activeChapterIdx !== snapChIdx || snapNavSeq !== chapterNavSeq || !isReaderOpen()) return;
    activeChapterData = ch || null;
    const titleEl = getEl("readerChapterTitle");
    const groupMetaEl = getEl("readerChapterGroupMeta");
    const vp = getEl("readerViewport");

    if (titleEl) titleEl.textContent = (ch && ch.title) || ("Chương " + (activeChapterIdx + 1));
    if (groupMetaEl) {
      const metaParts = [];
      if (ch && ch.group) metaParts.push(ch.group);
      if (ch && ch.pageRange) metaParts.push("Trang " + ch.pageRange);
      if (ch && ch.wordCount > 0) metaParts.push("~" + Math.max(1, Math.round(ch.wordCount / 220)) + " phút đọc");
      groupMetaEl.textContent = metaParts.join(" • ");
      groupMetaEl.classList.toggle("hidden", metaParts.length === 0);
    }

    const rawText = (ch && ch.text) ? ch.text : "";
    activeChapterCues = (ch && Array.isArray(ch.cues) && ch.cues.length) ? ch.cues : null;
    activeChapterParagraphs = activeChapterCues
      ? activeChapterCues.map((c) => String(c.text || "").trim()).filter(Boolean)
      : rawText.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
    if (audioDockOpen) refreshShadowingParaList();

    // If chapter has Chinese characters & HSK bridge isn't loaded yet, render immediately then enrich with HSK segmentation + Pinyin
    const needZhBridge = hasHanzi(rawText) && !(window.LP_DICT_HSK_BRIDGE && window.LP_DICT_HSK_BRIDGE.zh);
    renderChapterContentDom();

    renderTocDrawer();

    const targetRestorePct = restoreScroll ? Math.max(0, Math.min(1, Number(activeBook.scrollPct || 0))) : 0;
    const updatedBook = await DB.updateBook(snapBookId, {
      currentChapter: snapChIdx,
      scrollPct: targetRestorePct,
      hasReadingPosition: true,
      lastReadAt: Date.now()
    });
    if (!activeBook || activeBook.id !== snapBookId || snapNavSeq !== chapterNavSeq || !isReaderOpen()) return;
    if (updatedBook) activeBook = updatedBook;

    const findAnchorElement = () => {
      const bodyEl = getEl("readerContent");
      if (!bodyEl) return null;
      if (targetAnchor) {
        const cleanId = String(targetAnchor).replace(/^#/, "");
        let found = bodyEl.querySelector(`[id="${CSS.escape(cleanId)}"]`);
        if (!found && cleanId.startsWith("lp-page-")) {
          const pgLbl = cleanId.slice(8);
          found = bodyEl.querySelector(`.lp-page-marker[data-page="${CSS.escape(pgLbl)}"]`);
        }
        if (!found) {
          found = bodyEl.querySelector(`[data-lp-asset="${CSS.escape(cleanId)}"], [data-asset-id="${CSS.escape(cleanId)}"]`);
        }
        if (found) return found;
      }
      if (targetSearchQuery) {
        const ql = String(targetSearchQuery).trim().toLowerCase();
        if (ql) {
          const blocks = bodyEl.querySelectorAll("[data-pidx]:not(.lp-word-tok)");
          const targetOcc = findOccurrenceIndexAtOffset(ch && ch.text, ql, targetSearchOffset);
          const hit = resolveSearchOccurrenceMatch(blocks, ql, targetOcc);
          if (hit && hit.block) {
            const markEl = applySearchFocusMark(hit.block, targetSearchQuery, hit.occInBlock);
            return markEl || hit.block;
          }
        }
      }
      return null;
    };

    if (readerPrefs.mode === "paged") {
      layoutPagedTrack(true);
      const anchorEl = findAnchorElement();
      if (anchorEl) {
        const canvas = getEl("readerCanvas");
        if (canvas && pagedStride > 0) {
          const offsetLeft = anchorEl.getBoundingClientRect().left - canvas.getBoundingClientRect().left;
          const jumpPage = Math.max(0, Math.min(pagedTotal - 1, Math.floor(offsetLeft / pagedStride)));
          pagedIdx = jumpPage;
        }
      } else if (jumpToLastPage) {
        pagedIdx = Math.max(0, pagedTotal - 1);
      } else if (restoreScroll && targetRestorePct > 0) {
        pagedIdx = Math.min(pagedTotal - 1, Math.round(targetRestorePct * (pagedTotal - 1)));
      }
      const track = document.querySelector("#readerCanvas .lp-r-paged-track");
      if (track) track.style.transform = `translateX(${-pagedIdx * pagedStride}px)`;
      chapterReady = true;
    } else if (vp) {
      const anchorEl = findAnchorElement();
      if (anchorEl) {
        restoreScrollTimer = setTimeout(() => {
          restoreScrollTimer = null;
          if (!activeBook || activeBook.id !== snapBookId || activeChapterIdx !== snapChIdx || snapNavSeq !== chapterNavSeq || !isReaderOpen()) return;
          anchorEl.scrollIntoView({ behavior: "smooth", block: "center" });
          chapterReady = true;
          updateReadingIndicators();
        }, 45);
      } else if (restoreScroll && targetRestorePct > 0) {
        restoreScrollTimer = setTimeout(() => {
          restoreScrollTimer = null;
          if (!activeBook || activeBook.id !== snapBookId || activeChapterIdx !== snapChIdx || snapNavSeq !== chapterNavSeq || !isReaderOpen()) return;
          const maxScroll = Math.max(0, vp.scrollHeight - vp.clientHeight);
          vp.scrollTop = Math.round(maxScroll * targetRestorePct);
          chapterReady = true;
          updateReadingIndicators();
        }, 40);
      } else {
        vp.scrollTop = 0;
        chapterReady = true;
      }
    } else {
      chapterReady = true;
    }

    updateReadingIndicators();

    if (needZhBridge) {
      const bookIdSnap = activeBook.id;
      const chSnap = activeChapterIdx;
      ensureHskBridgeForReader().then((ok) => {
        if (!ok || !activeBook || activeBook.id !== bookIdSnap || activeChapterIdx !== chSnap || snapNavSeq !== chapterNavSeq || !isReaderOpen()) return;
        const keepTop = vp ? vp.scrollTop : 0;
        renderChapterContentDom();
        if (readerPrefs.mode === "paged") layoutPagedTrack(false);
        else if (vp) vp.scrollTop = keepTop;
      });
    }
  }

  function closeReader() {
    persistReadingProgress(true);
    chapterReady = false;
    cancelRestoreScrollTimer();
    clearTimeout(scrollSaveTimer);
    scrollSaveTimer = null;
    chapterNavSeq++;
    progressWriteSeq++;
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    activeBook = null;
    activeChapterData = null;
    activeBookBookmarks = [];
    stopChapterTts();
    window.LPLibraryTts?.stop?.(false);
    window.LPLibraryTranslate?.setPanelOpen?.(false);
    stopShadowMediaCleanup();
    releaseBookAudioObjectUrl();
    revokeChapterAssetUrls();
    revokeTocGalleryUrls();
    closeLightbox();
    setChromeVisible(false);
    setAaOpen(false);
    setTocOpen(false);
    setVocabOpen(false);
    setMoreMenuOpen(false);
    setSearchBarOpen(false);
    setAudioDockOpen(false);
    getEl("readerView").classList.add("hidden");
    window.S4UI?.notifyBackState?.();
    document.body.classList.remove("lp-reading-active");
    syncWakeLock();
    try {
      const isDark = document.documentElement.classList.contains("dark");
      const isGhibli = document.documentElement.classList.contains("theme-ghibli");
      const mt = getEl("metaThemeColor");
      if (mt) mt.setAttribute("content", isDark ? (isGhibli ? "#0d1813" : "#0b1120") : (isGhibli ? "#efe8d5" : "#eaf1fb"));
    } catch (e) {}
    refreshShelf();
  }

  function toggleBrowserFullscreen() {
    const stage = getEl("readerView");
    if (!stage) return;
    if (!document.fullscreenElement) {
      if (stage.requestFullscreen) stage.requestFullscreen().catch(() => {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  function openDictLookupWord(word, lang, paraText, offInPara) {
    const dict = window.LPDict || window.S4Dict;
    if (!dict || !activeBook || !word) return;
    const contextSentence = extractSentenceAt(paraText, offInPara);
    const bookCourse = activeBook.course || "ielts";
    const targetCourse = lang === "zh"
      ? "hsk"
      : (bookCourse === "toeic" ? "toeic" : "ielts");

    dict.open(word, {
      source: "library",
      lang: lang,
      course: targetCourse,
      targetCourse: targetCourse,
      bookId: activeBook.id,
      bookTitle: activeBook.title || "",
      chapterIdx: activeChapterIdx,
      contextSentence: contextSentence
    });
  }

  // Open Dictionary for a tapped word token in the book (without toggling reader chrome!)
  function openDictForWordToken(tokEl) {
    if (!tokEl || !activeBook) return;
    const word = tokEl.getAttribute("data-dict-word") || tokEl.textContent || "";
    const lang = tokEl.getAttribute("data-dict-lang") || (hasHanzi(word) ? "zh" : "en");
    const pIdx = Number(tokEl.getAttribute("data-pidx") || 0);
    const blockEl = tokEl.parentElement ? tokEl.parentElement.closest("[data-pidx]:not(.lp-word-tok)") : null;
    if (blockEl) {
      const resolved = extractBlockTextAndNodeOffset(blockEl, tokEl);
      openDictLookupWord(word, lang, resolved.text || activeChapterParagraphs[pIdx] || "", resolved.offset);
      return;
    }
    const off = Number(tokEl.getAttribute("data-off") || 0);
    const paraText = activeChapterParagraphs[pIdx] || "";
    openDictLookupWord(word, lang, paraText, off);
  }

  // Zero-Bloat word resolution using native caretPositionFromPoint / caretRangeFromPoint
  function openDictAtPoint(ev) {
    const bodyEl = getEl("readerContent");
    if (!bodyEl || !activeBook) return false;

    let textNode = null;
    let charOffset = 0;
    try {
      if (typeof document.caretPositionFromPoint === "function") {
        const pos = document.caretPositionFromPoint(ev.clientX, ev.clientY);
        if (pos) {
          textNode = pos.offsetNode;
          charOffset = pos.offset;
        }
      } else if (typeof document.caretRangeFromPoint === "function") {
        const range = document.caretRangeFromPoint(ev.clientX, ev.clientY);
        if (range) {
          textNode = range.startContainer;
          charOffset = range.startOffset;
        }
      }
    } catch (e) {}

    if (!textNode || textNode.nodeType !== 3 || !bodyEl.contains(textNode)) return false;
    const parentEl = textNode.parentElement;
    if (!parentEl || parentEl.closest(".lp-ep-caption, .lp-cue-jump, .lp-page-marker, button, a")) {
      return false;
    }

    const found = extractWordFromTextOffset(textNode.nodeValue, charOffset);
    if (!found) return false;

    // Verify tap actually landed near the word bounding rect (prevents margin taps triggering last word)
    try {
      const r = document.createRange();
      r.setStart(textNode, found.start);
      r.setEnd(textNode, found.end);
      const rect = r.getBoundingClientRect();
      if (!rect || (rect.width <= 0 && rect.height <= 0)) return false;
      const pad = 14;
      if (ev.clientX < rect.left - pad || ev.clientX > rect.right + pad ||
          ev.clientY < rect.top - pad || ev.clientY > rect.bottom + pad) {
        return false;
      }
    } catch (e) {}

    const blockEl = parentEl.closest("[data-pidx]:not(.lp-word-tok)");
    const resolved = blockEl ? extractBlockTextAndNodeOffset(blockEl, textNode) : null;
    const blockText = (resolved && resolved.text) || (blockEl && blockEl.textContent) || textNode.nodeValue || "";
    const globalOff = resolved ? (resolved.offset + found.start) : found.start;

    openDictLookupWord(found.word, found.lang, blockText, globalOff);
    return true;
  }

  // Single-Tap Handler on Full-Screen Reading Surface
  function onReaderViewportClick(ev) {
    if (!isReaderOpen()) return;
    // Ignore if user dragged to highlight/select text
    const sel = window.getSelection && window.getSelection();
    if (sel && String(sel.toString() || "").trim().length > 0) return;

    // 1. If a drawer/popover/menu is open, first tap closes it cleanly
    if (moreMenuOpen) {
      setMoreMenuOpen(false);
      return;
    }
    if (aaOpen) {
      setAaOpen(false);
      return;
    }
    if (tocOpen) {
      setTocOpen(false);
      return;
    }
    if (vocabOpen) {
      setVocabOpen(false);
      return;
    }

    // 2. Ignore clicks on buttons/links/inputs inside reading area
    if (ev.target.closest("button, a, input, select, .lp-r-end-nav")) {
      return;
    }

    // 3. Tapping an EPUB illustration opens fullscreen Lightbox Zoom
    const imgEl = ev.target.closest("img.lp-ep-img");
    if (imgEl) {
      const aid = imgEl.getAttribute("data-lp-asset") || imgEl.getAttribute("data-asset-id") || "";
      openLightboxFromAsset(aid, imgEl.currentSrc || imgEl.src || "");
      return;
    }

    const vp = getEl("readerViewport");
    const rect = vp ? vp.getBoundingClientRect() : { left: 0, width: window.innerWidth || 390 };
    const relX = (ev.clientX - rect.left) / Math.max(1, rect.width);

    // 4. Tap-zone vs Smart-word-lookup behavior
    if (!chromeVisible) {
      if (readerPrefs.tapMode === "kindle") {
        if (relX <= 0.25) {
          if (readerPrefs.mode === "paged") goPageOrChapter(-1);
          else if (vp) vp.scrollBy({ top: -Math.round(vp.clientHeight * 0.85), behavior: "smooth" });
          return;
        }
        if (relX >= 0.75) {
          if (readerPrefs.mode === "paged") goPageOrChapter(1);
          else if (vp) vp.scrollBy({ top: Math.round(vp.clientHeight * 0.85), behavior: "smooth" });
          return;
        }
        setChromeVisible(true);
        return;
      }

      // Smart mode: highlighted tokens or native caret word hit opens Dictionary
      const wordTok = ev.target.closest(".lp-word-tok");
      if (wordTok) {
        openDictForWordToken(wordTok);
        return;
      }
      if (openDictAtPoint(ev)) {
        return;
      }

      // Outer 22% edges in Paged mode turn page when not hitting a word
      if (readerPrefs.mode === "paged") {
        if (relX <= 0.22) { goPageOrChapter(-1); return; }
        if (relX >= 0.78) { goPageOrChapter(1); return; }
      }
    }

    // 5. Blank margin/whitespace tap (or tap while chrome open) toggles chrome
    setChromeVisible(!chromeVisible);
  }

  // ---------------------------------------------------------------------------
  // Add / Reimport Book Modal (Upload File or Paste Text + Cover, Image Mode & TOC Preview)
  // ---------------------------------------------------------------------------
  function showAddError(msg) {
    const el = getEl("addBookError");
    if (!el) return;
    if (!msg) { el.classList.add("hidden"); el.textContent = ""; return; }
    el.textContent = msg;
    el.classList.remove("hidden");
  }

  function syncImageModeButtons() {
    document.querySelectorAll("[data-img-mode]").forEach((b) => {
      b.classList.toggle("active", b.dataset.imgMode === selectedImageMode);
    });
  }

  function showDetectPreview(parsed, isFile) {
    const box = getEl("detectPreviewBox");
    const badge = getEl("detectBadgeText");
    const sub = getEl("detectStatsText");
    const pillsEl = getEl("detectDetailPills");
    const coverBox = getEl("addCoverPreview");
    const imgModeWrap = getEl("addImageModeWrap");
    const tocBox = getEl("addTocPreviewBox");
    const tocSummary = getEl("addTocPreviewSummary");
    const tocList = getEl("addTocPreviewList");
    if (!box || !parsed) return;

    box.classList.remove("hidden");
    badge.textContent = parsed.levelBadge || COURSE_LABELS[parsed.detectedCourse] || "Tiếng Anh";

    const chapters = Array.isArray(parsed.chapters) ? parsed.chapters : [];
    const st = parsed.stats || {};
    const epStats = parsed.epubStats || null;
    sub.textContent = `Đã chia thành ${chapters.length} chương/phần • Chữ Hán: ${st.cjkCount || 0} • Từ Latin: ${st.enCount || 0}`;

    // Detail pills (chapters, images, pages, estimated stored size)
    if (pillsEl) {
      const pills = [];
      pills.push(`${chapters.length} chương`);
      if (parsed.imageCount > 0) pills.push(`${parsed.imageCount} ảnh minh họa`);
      if (epStats && epStats.pageCount > 0) pills.push(`${epStats.pageCount} trang in`);
      if (epStats && epStats.finalAssetsBytes > 0) {
        const rawNote = epStats.rawAssetsBytes > epStats.finalAssetsBytes * 1.15
          ? ` (gốc ${fmtBytes(epStats.rawAssetsBytes)})`
          : "";
        pills.push(`Ảnh: ${fmtBytes(epStats.finalAssetsBytes)}${rawNote}`);
      } else if (parsed.format === "epub" && selectedImageMode === "text-only") {
        pills.push("Chế độ Chỉ chữ");
      }
      pillsEl.innerHTML = pills.map((p) => `<span class="lp-detect-pill">${esc(p)}</span>`).join("");
    }

    // Cover thumbnail preview
    revokePreviewCoverUrl();
    if (coverBox) {
      if (parsed.coverThumbBlob && typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
        previewCoverUrl = URL.createObjectURL(parsed.coverThumbBlob);
        coverBox.innerHTML = `<img src="${esc(previewCoverUrl)}" alt="Ảnh bìa">`;
        coverBox.classList.remove("hidden");
      } else {
        coverBox.innerHTML = "";
        coverBox.classList.add("hidden");
      }
    }

    // Image mode picker only for EPUB uploads
    if (imgModeWrap) {
      const showImgMode = Boolean(isFile && parsed.format === "epub");
      imgModeWrap.classList.toggle("hidden", !showImgMode);
      syncImageModeButtons();
    }

    // TOC Preview Accordion
    if (tocBox && tocList && tocSummary) {
      const tocArr = (Array.isArray(parsed.toc) && parsed.toc.length)
        ? parsed.toc
        : chapters.map((c, idx) => ({
            title: c.title || ("Chương " + (idx + 1)),
            group: c.group || "body",
            level: 0,
            pageRange: c.pageRange || "",
            imageCount: 0
          }));
      if (tocArr.length >= 2 || (tocArr[0] && tocArr[0].imageCount > 0)) {
        tocBox.classList.remove("hidden");
        tocSummary.textContent = `Xem trước Mục lục (${tocArr.length} mục${parsed.imageCount ? ` • ${parsed.imageCount} ảnh` : ""})`;
        tocList.innerHTML = tocArr.map((t, idx) => {
          const grp = GROUP_LABELS[t.group] || "";
          const metaParts = [];
          if (grp && t.group !== "body") metaParts.push(grp);
          if (t.pageRange) metaParts.push("tr. " + t.pageRange);
          if (t.imageCount > 0) metaParts.push(t.imageCount + " ảnh");
          const pad = Math.min(28, Number(t.level || 0) * 12);
          return `
            <div class="lp-toc-prev-item" style="padding-left:${8 + pad}px;">
              <span class="lp-toc-prev-title">${idx + 1}. ${esc(t.title)}</span>
              <span class="lp-toc-prev-meta">${esc(metaParts.join(" • ") || ("#" + (idx + 1)))}</span>
            </div>`;
        }).join("");
      } else {
        tocBox.classList.add("hidden");
        tocList.innerHTML = "";
      }
    }
  }

  function openAddModal(targetBookId) {
    pendingParsedFile = null;
    pendingRawFile = null;
    replaceBookId = (typeof targetBookId === "string" && targetBookId) ? targetBookId : null;
    const existing = replaceBookId ? books.find((b) => b.id === replaceBookId) : null;
    selectedImageMode = (existing && ["optimized", "original", "text-only"].includes(existing.imageMode))
      ? existing.imageMode
      : "optimized";
    activeAddTab = "file";
    showAddError("");
    revokePreviewCoverUrl();

    getEl("bookFileInput").value = "";
    const audioInp = getEl("bookAudioInput");
    if (audioInp) audioInp.value = "";
    getEl("pasteContentInput").value = "";
    getEl("bookTitleInput").value = existing ? (existing.title || "") : "";
    getEl("bookAuthorInput").value = existing ? (existing.author || "") : "";
    getEl("bookCourseSelect").value = existing ? (existing.langMode || existing.course || "auto") : "auto";
    getEl("detectPreviewBox").classList.add("hidden");
    const parseWrap = getEl("fileParseWrap");
    if (parseWrap) parseWrap.classList.add("hidden");
    const bar = getEl("fileParseBar");
    if (bar) bar.style.width = "0%";

    const titleEl = getEl("addModalTitle");
    const banner = getEl("reimportBanner");
    const bannerTxt = getEl("reimportBannerText");
    const confirmBtn = getEl("btnConfirmAddBook");
    if (existing) {
      if (titleEl) titleEl.textContent = "Nhập lại Tệp & Sửa Lỗi Chương / Ảnh";
      if (banner) banner.classList.remove("hidden");
      if (bannerTxt) bannerTxt.textContent = `Đang cập nhật "${existing.title}" — từ vựng SRS, dấu trang & tiến độ đọc được giữ nguyên.`;
      if (confirmBtn) confirmBtn.textContent = "Cập nhật sách này";
    } else {
      if (titleEl) titleEl.textContent = "Thêm Sách, Truyện hoặc Tài liệu";
      if (banner) banner.classList.add("hidden");
      if (confirmBtn) confirmBtn.textContent = "Lưu vào Tủ Sách";
    }

    syncImageModeButtons();
    switchAddTab("file");
    getEl("addBookModal").classList.remove("hidden");
    window.S4UI?.notifyBackState?.();
  }

  function cancelActiveFileParse(silent) {
    ++parseSessionSeq;
    if (activeParseController) {
      activeParseController.abort();
      activeParseController = null;
      getEl("fileParseWrap").classList.add("hidden");
      pendingRawFile = null;
      getEl("bookFileInput").value = "";
    }
    getEl("btnCancelParse").classList.add("hidden");
    if (!silent) showAddError("");
  }

  function closeAddModal() {
    clearTimeout(pasteDetectTimer);
    cancelActiveFileParse(true);
    pendingRawFile = null;
    pendingParsedFile = null;
    getEl("bookFileInput").value = "";
    revokePreviewCoverUrl();
    getEl("addBookModal").classList.add("hidden");
    window.S4UI?.notifyBackState?.();
  }

  function switchAddTab(tabName) {
    cancelActiveFileParse(true);
    clearTimeout(pasteDetectTimer);
    activeAddTab = tabName;
    document.querySelectorAll("[data-add-tab]").forEach((b) => {
      b.classList.toggle("active", b.dataset.addTab === tabName);
    });
    getEl("addTabFile").classList.toggle("hidden", tabName !== "file");
    getEl("addTabPaste").classList.toggle("hidden", tabName !== "paste");
    showAddError("");
  }

  async function handleFileSelected(file, preserveMetaInputs) {
    if (!file) return;
    cancelActiveFileParse(true);
    const mySeq = ++parseSessionSeq;
    const ctrl = new AbortController();
    activeParseController = ctrl;
    pendingRawFile = file;
    getEl("btnCancelParse").classList.remove("hidden");
    getEl("detectPreviewBox").classList.add("hidden");
    revokePreviewCoverUrl();
    showAddError("");
    const wrapEl = getEl("fileParseWrap");
    const statusEl = getEl("fileParseStatus");
    const barEl = getEl("fileParseBar");
    if (wrapEl) wrapEl.classList.remove("hidden");
    if (barEl) barEl.style.width = "10%";
    statusEl.textContent = "Đang đọc và phân tích tệp " + file.name + "...";
    pendingParsedFile = null;
    try {
      const parsed = await Parsers.parseUploadedFile(file, {
        imageMode: selectedImageMode,
        signal: ctrl.signal,
        onProgress: (cur, total, label) => {
          if (mySeq !== parseSessionSeq) return;
          const pct = total > 0 ? Math.max(8, Math.min(96, Math.round((cur / total) * 100))) : 50;
          if (barEl) barEl.style.width = pct + "%";
          statusEl.textContent = label || `Đang xử lý ${cur}/${total}...`;
        }
      });
      if (mySeq !== parseSessionSeq) return;
      pendingParsedFile = parsed;
      if (barEl) barEl.style.width = "100%";
      const imgSummary = parsed.imageCount ? ` • ${parsed.imageCount} ảnh` : "";
      statusEl.textContent = `Đã đọc xong "${file.name}" (${parsed.chapters.length} chương/phần${imgSummary}).`;
      if (!preserveMetaInputs) {
        if (!replaceBookId || !getEl("bookTitleInput").value.trim()) {
          if (!getEl("bookTitleInput").value.trim()) getEl("bookTitleInput").value = parsed.title;
        }
        if (!getEl("bookAuthorInput").value.trim() && parsed.author) {
          getEl("bookAuthorInput").value = parsed.author;
        }
      }
      showDetectPreview(parsed, true);
    } catch (e) {
      if (mySeq !== parseSessionSeq) return;
      if (wrapEl) wrapEl.classList.add("hidden");
      if (e?.name === "AbortError") return;
      showAddError((e && e.message) ? e.message : "Không thể đọc tệp này.");
    } finally {
      if (mySeq === parseSessionSeq) {
        activeParseController = null;
        getEl("btnCancelParse").classList.add("hidden");
      }
    }
  }

  let pasteDetectTimer = null;
  function onPasteInput() {
    clearTimeout(pasteDetectTimer);
    pasteDetectTimer = setTimeout(() => {
      const txt = getEl("pasteContentInput").value.trim();
      if (txt.length < 20) {
        getEl("detectPreviewBox").classList.add("hidden");
        return;
      }
      const parsed = Parsers.parsePastedText(getEl("bookTitleInput").value || "Bài đọc mới", txt);
      showDetectPreview(parsed, false);
    }, 250);
  }

  async function confirmSaveBook() {
    showAddError("");
    const btn = getEl("btnConfirmAddBook");
    const chosenMode = getEl("bookCourseSelect").value || "auto";
    const titleInp = getEl("bookTitleInput").value.trim();
    const authorInp = getEl("bookAuthorInput").value.trim();

    let payload = null;
    if (activeAddTab === "file") {
      if (!pendingParsedFile) {
        return showAddError("Vui lòng chọn tệp sách/tài liệu trước khi lưu.");
      }
      payload = pendingParsedFile;
    } else {
      const rawTxt = getEl("pasteContentInput").value.trim();
      if (rawTxt.length < 10) {
        return showAddError("Vui lòng dán nội dung văn bản (tối thiểu 10 ký tự).");
      }
      payload = Parsers.parsePastedText(titleInp || "Bài đọc mới", rawTxt, authorInp);
    }

    const finalCourse = chosenMode === "auto" ? (payload.detectedCourse || "ielts") : chosenMode;
    const finalTitle = titleInp || payload.title || "Tài liệu mới";

    btn.disabled = true;
    btn.textContent = "Đang lưu...";
    try {
      const audioInp = getEl("bookAudioInput");
      const audioFile = audioInp && audioInp.files && audioInp.files[0] ? audioInp.files[0] : null;
      const metaPayload = {
        title: finalTitle,
        author: authorInp || payload.author || "",
        publisher: payload.publisher || "",
        description: payload.description || "",
        format: payload.format || "txt",
        sourceNote: "Tài liệu cá nhân (Lưu trên máy)",
        isSample: false,
        coverColor: COVER_PALETTES[finalCourse] || COVER_PALETTES.ielts,
        coverThumbBlob: payload.coverThumbBlob || null,
        coverAssetId: payload.coverAssetId || "",
        imageMode: payload.imageMode || selectedImageMode || "optimized",
        toc: payload.toc || null,
        pageMap: payload.pageMap || null,
        illustrations: payload.illustrations || null,
        langMode: chosenMode,
        detectedLang: payload.detectedLang || "en",
        detectedCourse: payload.detectedCourse || "ielts",
        course: finalCourse,
        hasAudio: Boolean(audioFile),
        audioBlob: audioFile || null,
        audioName: audioFile ? audioFile.name : "",
        levelBadge: chosenMode === "auto"
          ? payload.levelBadge
          : COURSE_LABELS[finalCourse]
      };

      const saved = (replaceBookId && typeof DB.replaceBookContent === "function")
        ? await DB.replaceBookContent(replaceBookId, metaPayload, payload.chapters, payload.assets || [])
        : await DB.saveBookWithChapters(metaPayload, payload.chapters, payload.assets || []);

      if (saved && saved.id && Array.isArray(payload.initialTranslations) && payload.initialTranslations.length && typeof DB.saveChapterTranslation === "function") {
        for (let ti = 0; ti < payload.initialTranslations.length; ti++) {
          const tr = payload.initialTranslations[ti];
          await DB.saveChapterTranslation({
            bookId: saved.id,
            chapterIndex: tr.chapterIndex || 0,
            targetLang: tr.targetLang || "vi",
            source: "import-" + (payload.format || "file"),
            paragraphs: tr.paragraphs || []
          }).catch(() => {});
        }
      }

      closeAddModal();
      await refreshShelf();
      if (saved && saved.id) await openBook(saved.id);
    } catch (e) {
      showAddError((e && e.message) ? e.message : "Không thể lưu tài liệu lên máy.");
    } finally {
      btn.disabled = false;
      btn.textContent = replaceBookId ? "Cập nhật sách này" : "Lưu vào Tủ Sách";
    }
  }

  // ---------------------------------------------------------------------------
  // Storage & PWA Cache Manager Modal
  // ---------------------------------------------------------------------------
  function pwaScopeBase() {
    try { return new URL("../", location.href).href; } catch (e) { return ""; }
  }

  function pwaCanonicalKey(rawUrl) {
    try {
      const u = new URL(rawUrl, pwaScopeBase() || location.href);
      u.hash = "";
      u.search = "";
      if (u.pathname.endsWith("/")) u.pathname += "index.html";
      return u.href;
    } catch (e) {
      return String(rawUrl || "");
    }
  }

  let pwaCoreKeyCache = null;
  function pwaCoreKeySet() {
    if (!pwaCoreKeyCache) {
      const base = pwaScopeBase() || location.href;
      pwaCoreKeyCache = new Set(PWA_CORE_ASSETS.map((a) => pwaCanonicalKey(new URL(a, base).href)));
    }
    return pwaCoreKeyCache;
  }

  function resolveActiveShellCache(keys) {
    let bestKey = PWA_SHELL_FALLBACK;
    let bestVer = -1;
    if (Array.isArray(keys)) {
      for (let i = 0; i < keys.length; i++) {
        const k = String(keys[i] || "");
        if (!k.startsWith(PWA_SHELL_PREFIX)) continue;
        const ver = Number.parseInt(k.slice(PWA_SHELL_PREFIX.length), 10);
        if (Number.isFinite(ver) && ver > bestVer) {
          bestVer = ver;
          bestKey = k;
        }
      }
    }
    return bestKey;
  }

  function pwaIsOwnedLegacy(k, activeShellCache) {
    const activeShell = activeShellCache || PWA_SHELL_FALLBACK;
    return PWA_OWNED_LEGACY_CACHES.has(k)
      || (k.startsWith(PWA_CACHE_PREFIX) && k !== activeShell && k !== PWA_OFFLINE_CACHE && k !== PWA_WHISPER_CACHE);
  }

  async function measureRespBytesFallback(resp) {
    if (!resp) return 0;
    const rawSz = resp.headers ? (resp.headers.get("X-LP-Byte-Size") ?? resp.headers.get("Content-Length")) : null;
    const stamped = (rawSz !== null && String(rawSz).trim() !== "") ? Number(rawSz) : NaN;
    if (Number.isFinite(stamped) && stamped >= 0) return stamped;
    try { return (await resp.clone().blob()).size || 0; } catch (e) { return 0; }
  }

  async function directCacheStatsFallback() {
    const empty = {
      shell: { count: 0, bytes: 0 },
      runtime: { count: 0, bytes: 0 },
      offline: { count: 0, bytes: 0 },
      whisper: { count: 0, bytes: 0 },
      legacy: { count: 0, bytes: 0 }
    };
    if (typeof caches === "undefined") return empty;
    try {
      const keys = await caches.keys();
      const activeShell = resolveActiveShellCache(keys);
      const coreKeys = pwaCoreKeySet();
      const scopeBase = pwaScopeBase();
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        if (k === activeShell) {
          const cache = await caches.open(k);
          const reqs = await cache.keys();
          for (let j = 0; j < reqs.length; j++) {
            const resp = await cache.match(reqs[j]);
            const sz = await measureRespBytesFallback(resp);
            const bucket = coreKeys.has(pwaCanonicalKey(reqs[j].url)) ? "shell" : "runtime";
            empty[bucket].count += 1;
            empty[bucket].bytes += sz;
          }
          continue;
        }
        const directBucket = (k === PWA_OFFLINE_CACHE) ? "offline"
          : (k === PWA_WHISPER_CACHE) ? "whisper"
          : pwaIsOwnedLegacy(k, activeShell) ? "legacy"
          : null;
        if (directBucket) {
          const cache = await caches.open(k);
          const reqs = await cache.keys();
          for (let j = 0; j < reqs.length; j++) {
            empty[directBucket].count += 1;
            empty[directBucket].bytes += await measureRespBytesFallback(await cache.match(reqs[j]));
          }
        } else if ((k === PWA_SHARED_LEGACY_OFFLINE || PWA_SHARED_LEGACY_SHELLS.has(k)) && scopeBase) {
          const cache = await caches.open(k);
          const reqs = await cache.keys();
          for (let j = 0; j < reqs.length; j++) {
            if (!String(reqs[j].url || "").startsWith(scopeBase)) continue;
            empty.legacy.count += 1;
            empty.legacy.bytes += await measureRespBytesFallback(await cache.match(reqs[j]));
          }
        }
      }
    } catch (e) {}
    return empty;
  }

  async function directClearCacheFallback(target) {
    let failedCount = 0;
    if (typeof caches !== "undefined") {
      try {
        const keys = await caches.keys();
        const activeShell = resolveActiveShellCache(keys);
        const coreKeys = pwaCoreKeySet();
        const scopeBase = pwaScopeBase();

        const safeDeleteBucket = async (name) => {
          try {
            await caches.delete(name);
          } catch (e) {
            failedCount++;
          }
        };

        const clearRuntimeFallback = async () => {
          if (!keys.includes(activeShell)) return;
          const cache = await caches.open(activeShell);
          const reqs = await cache.keys();
          for (let i = 0; i < reqs.length; i++) {
            if (!coreKeys.has(pwaCanonicalKey(reqs[i].url))) {
              try {
                await cache.delete(reqs[i]);
              } catch (e) {
                failedCount++;
              }
            }
          }
        };

        const cleanScopedBucketFallback = async (bucketName) => {
          if (!keys.includes(bucketName) || !scopeBase) return;
          const cache = await caches.open(bucketName);
          const reqs = await cache.keys();
          for (let i = 0; i < reqs.length; i++) {
            if (String(reqs[i].url || "").startsWith(scopeBase)) {
              try {
                await cache.delete(reqs[i]);
              } catch (e) {
                failedCount++;
              }
            }
          }
          const left = await cache.keys();
          if (!left.length) await safeDeleteBucket(bucketName);
        };

        const cleanSharedOfflineFallback = async (migrateToOwned) => {
          if (!keys.includes(PWA_SHARED_LEGACY_OFFLINE) || !scopeBase) return;
          const cache = await caches.open(PWA_SHARED_LEGACY_OFFLINE);
          const reqs = await cache.keys();
          const ownedOffline = migrateToOwned ? await caches.open(PWA_OFFLINE_CACHE) : null;
          for (let i = 0; i < reqs.length; i++) {
            const req = reqs[i];
            if (!String(req.url || "").startsWith(scopeBase)) continue;
            let canDeleteSource = !migrateToOwned;
            if (migrateToOwned && ownedOffline) {
              try {
                const canonical = pwaCanonicalKey(req.url);
                const already = await ownedOffline.match(canonical);
                if (already) {
                  canDeleteSource = true;
                } else {
                  const resp = await cache.match(req);
                  if (!resp || !resp.ok || resp.status !== 200) {
                    canDeleteSource = true;
                  } else {
                    await ownedOffline.put(canonical, resp.clone());
                    canDeleteSource = true;
                  }
                }
              } catch (e) {
                canDeleteSource = false;
                failedCount++;
              }
            }
            if (canDeleteSource) {
              try {
                await cache.delete(req);
              } catch (e) {
                failedCount++;
              }
            }
          }
          const left = await cache.keys();
          if (!left.length) await safeDeleteBucket(PWA_SHARED_LEGACY_OFFLINE);
        };

        const cleanSharedBucketsFallback = async (migrateOffline) => {
          for (const name of PWA_SHARED_LEGACY_SHELLS) {
            await cleanScopedBucketFallback(name);
          }
          await cleanSharedOfflineFallback(Boolean(migrateOffline));
        };

        if (target === "runtime") {
          await clearRuntimeFallback();
        } else if (target === "offline") {
          if (keys.includes(PWA_OFFLINE_CACHE)) await safeDeleteBucket(PWA_OFFLINE_CACHE);
          await cleanSharedOfflineFallback(false);
        } else if (target === "whisper") {
          if (keys.includes(PWA_WHISPER_CACHE)) await safeDeleteBucket(PWA_WHISPER_CACHE);
        } else if (target === "legacy") {
          await Promise.all(keys.filter((k) => pwaIsOwnedLegacy(k, activeShell)).map((k) => safeDeleteBucket(k)));
          await cleanSharedBucketsFallback(true);
        } else if (target === "all-temp") {
          await clearRuntimeFallback();
          await Promise.all(keys.filter((k) => pwaIsOwnedLegacy(k, activeShell)).map((k) => safeDeleteBucket(k)));
          await cleanSharedBucketsFallback(true);
        } else if (target === "all-caches") {
          await clearRuntimeFallback();
          await Promise.all(
            keys.filter((k) => k === PWA_OFFLINE_CACHE || k === PWA_WHISPER_CACHE || pwaIsOwnedLegacy(k, activeShell)).map((k) => safeDeleteBucket(k))
          );
          await cleanSharedBucketsFallback(false);
        }
      } catch (e) {
        failedCount++;
      }
    }
    return {
      ok: failedCount === 0,
      failedCount,
      stats: await directCacheStatsFallback()
    };
  }

  async function askSwCache(type, extra) {
    if ("serviceWorker" in navigator) {
      try {
        const reg = await navigator.serviceWorker.getRegistration();
        const expectedSwUrl = new URL("../sw.js", location.href).href;
        const activeW = reg && reg.active && reg.active.scriptURL === expectedSwUrl ? reg.active : null;
        const ctrlW = navigator.serviceWorker.controller && navigator.serviceWorker.controller.scriptURL === expectedSwUrl
          ? navigator.serviceWorker.controller : null;
        const worker = ctrlW || activeW;
        if (worker && typeof worker.postMessage === "function") {
          const res = await new Promise((resolve, reject) => {
            const ch = new MessageChannel();
            const timer = setTimeout(() => {
              try { ch.port1.close(); } catch (e) {}
              reject(new Error("SW cache timeout"));
            }, 8000);
            ch.port1.onmessage = ({ data }) => {
              clearTimeout(timer);
              try { ch.port1.close(); } catch (e) {}
              if (data && data.error) reject(new Error(data.error));
              else resolve(data);
            };
            worker.postMessage(Object.assign({ type }, extra || {}), [ch.port2]);
          });
          if (type === "lp-clear-cache" && res && res.stats) {
            return { ok: res.ok !== false, failedCount: Number(res.failedCount || 0), stats: res.stats };
          }
          if (res && res.stats) return res.stats;
        }
      } catch (e) {}
    }
    return type === "lp-clear-cache"
      ? await directClearCacheFallback(extra && extra.target)
      : await directCacheStatsFallback();
  }

  function showStorageToast(tone, msg) {
    if (window.S4UI && typeof window.S4UI.toast === "function") {
      window.S4UI.toast(tone, msg);
    }
  }

  async function renderStorageModal() {
    const listEl = getEl("storageBreakdownList");
    const totalEl = getEl("storageTotalVal");
    const barEl = getEl("storageStackedBar");
    const noteEl = getEl("storageOriginNote");
    if (!listEl) return;

    listEl.innerHTML = `<div style="padding:18px;text-align:center;font-size:13px;color:var(--lib-muted);">Đang đo dung lượng thực tế...</div>`;

    const [libInfo, dictInfo, swStats, est] = await Promise.all([
      typeof DB.measureLibraryBytes === "function" ? DB.measureLibraryBytes().catch(() => ({ booksCount: 0, totalBytes: 0, assetBytes: 0, audioBytes: 0 })) : Promise.resolve({ booksCount: 0, totalBytes: 0, assetBytes: 0, audioBytes: 0 }),
      typeof DB.measureDictCacheBytes === "function" ? DB.measureDictCacheBytes().catch(() => ({ count: 0, bytes: 0 })) : Promise.resolve({ count: 0, bytes: 0 }),
      askSwCache("lp-cache-stats"),
      DB.estimateStorageUsage()
    ]);

    const tempBytes = Number((swStats.shell && swStats.shell.bytes) || 0)
      + Number((swStats.runtime && swStats.runtime.bytes) || 0)
      + Number((swStats.legacy && swStats.legacy.bytes) || 0);
    const offlineBytes = Number((swStats.offline && swStats.offline.bytes) || 0);
    const whisperBytes = Number((swStats.whisper && swStats.whisper.bytes) || 0);
    const dictBytes = Number(dictInfo.bytes || 0);
    const libBytes = Number(libInfo.totalBytes || 0);
    const managedTotal = libBytes + tempBytes + offlineBytes + whisperBytes + dictBytes;

    if (totalEl) totalEl.textContent = fmtBytes(managedTotal);

    const rows = [
      {
        key: "books",
        color: "#10b981",
        title: `Tủ sách cá nhân (${libInfo.booksCount || 0} cuốn)`,
        sub: `Chữ: ${fmtBytes(libInfo.textBytes || 0)} • Ảnh: ${fmtBytes(libInfo.assetBytes || 0)} • Audio: ${fmtBytes(libInfo.audioBytes || 0)}`,
        bytes: libBytes,
        protected: true
      },
      {
        key: "temp",
        color: "#3b82f6",
        title: "Bộ nhớ đệm tạm (App Shell & Runtime)",
        sub: `Shell (${swStats.shell ? swStats.shell.count : 0}) + Runtime (${swStats.runtime ? swStats.runtime.count : 0}/100, trần 25 MB)` + (swStats.legacy && swStats.legacy.bytes ? ` + Cache cũ (${fmtBytes(swStats.legacy.bytes)})` : ""),
        bytes: tempBytes,
        action: "all-temp",
        actionLabel: "Dọn tạm",
        canClear: (Number((swStats.runtime && swStats.runtime.bytes) || 0) + Number((swStats.legacy && swStats.legacy.bytes) || 0)) > 0
      },
      {
        key: "offline",
        color: "#f59e0b",
        title: "Gói học Offline đã tải",
        sub: `${swStats.offline ? swStats.offline.count : 0} tệp bài học lưu ngoại tuyến`,
        bytes: offlineBytes,
        action: "offline",
        actionLabel: "Xóa gói",
        canClear: offlineBytes > 0 || Boolean(swStats.offline && swStats.offline.count > 0)
      },
      {
        key: "whisper",
        color: "#8b5cf6",
        title: "Mô hình giọng nói Whisper AI",
        sub: `${swStats.whisper ? swStats.whisper.count : 0} tệp mô hình nhận diện phát âm`,
        bytes: whisperBytes,
        action: "whisper",
        actionLabel: "Xóa model",
        canClear: whisperBytes > 0 || Boolean(swStats.whisper && swStats.whisper.count > 0)
      },
      {
        key: "dict",
        color: "#ec4899",
        title: "Cache từ điển AI cục bộ",
        sub: `${dictInfo.count || 0} mục tra cứu đã lưu để mở lại 0ms`,
        bytes: dictBytes,
        action: "dict",
        actionLabel: "Xóa",
        canClear: dictBytes > 0 || Number(dictInfo.count || 0) > 0
      }
    ];

    if (barEl) {
      const denom = Math.max(1, managedTotal);
      barEl.innerHTML = rows
        .filter((r) => r.bytes > 0)
        .map((r) => `<div class="lp-st-seg" style="width:${Math.max(2, (r.bytes / denom) * 100).toFixed(1)}%;background:${r.color};" title="${esc(r.title)}: ${fmtBytes(r.bytes)}"></div>`)
        .join("");
    }

    listEl.innerHTML = rows.map((r) => `
      <div class="lp-st-row">
        <div class="lp-st-row-info">
          <span class="lp-st-dot" style="background:${r.color};"></span>
          <div>
            <div class="lp-st-row-title">${esc(r.title)}</div>
            <div class="lp-st-row-sub">${esc(r.sub)}</div>
          </div>
        </div>
        <div class="lp-st-row-right">
          <span class="lp-st-row-size">${fmtBytes(r.bytes)}</span>
          ${r.protected
            ? `<span class="lp-st-safe-tag">Được bảo vệ</span>`
            : `<button type="button" class="lp-st-act-btn" data-st-clear="${esc(r.action)}" ${r.canClear ? "" : "disabled"}>${esc(r.actionLabel)}</button>`}
        </div>
      </div>`).join("");

    if (noteEl) {
      const originUsage = est && est.usage > 0 ? fmtBytes(est.usage) : "—";
      const otherNote = swStats.other && swStats.other.bytes > 0
        ? ` Phát hiện thêm ${fmtBytes(swStats.other.bytes)} (${swStats.other.count} tệp) từ ứng dụng khác dùng chung tên miền.`
        : "";
      noteEl.textContent = `Tổng trình duyệt báo cho toàn tên miền (${location.hostname || "localhost"}): ${originUsage} (bao gồm cả V8 code cache & mọi ứng dụng cùng tên miền).${otherNote}`;
    }
  }

  async function handleClearCacheAction(target) {
    if (target === "offline" || target === "whisper" || target === "all-caches") {
      const msgMap = {
        offline: "Xóa các gói học Offline đã tải? Bạn vẫn có thể tải lại bất kỳ lúc nào (Sách cá nhân & SRS không bị ảnh hưởng).",
        whisper: "Xóa mô hình Whisper AI khỏi bộ nhớ đệm? Sách và tiến độ học vẫn giữ nguyên.",
        "all-caches": "Dọn toàn bộ cache tạm, gói Offline, model Whisper và cache từ điển AI? Sách cá nhân & từ vựng SRS được bảo vệ 100%."
      };
      const ok = (window.S4UI && typeof window.S4UI.confirm === "function")
        ? await window.S4UI.confirm(msgMap[target], { title: "Xác nhận dọn bộ nhớ đệm", tone: "danger", confirmText: "Dọn ngay" })
        : confirm(msgMap[target]);
      if (!ok) return;
    }

    let clearOk = true;
    if (target === "dict") {
      try {
        const dictOk = typeof DB.clearDictCache === "function" ? await DB.clearDictCache() : true;
        if (dictOk === false) clearOk = false;
      } catch (e) {
        clearOk = false;
      }
    } else if (target === "all-caches") {
      const clearRes = await askSwCache("lp-clear-cache", { target: "all-caches" });
      if (clearRes && clearRes.ok === false) clearOk = false;
      try {
        const dictOk = typeof DB.clearDictCache === "function" ? await DB.clearDictCache() : true;
        if (dictOk === false) clearOk = false;
      } catch (e) {
        clearOk = false;
      }
    } else {
      const clearRes = await askSwCache("lp-clear-cache", { target });
      if (clearRes && clearRes.ok === false) clearOk = false;
    }
    if (clearOk) {
      showStorageToast("success", "Đã dọn sạch bộ nhớ đệm đã chọn. Sách & từ vựng SRS vẫn nguyên vẹn.");
    } else {
      showStorageToast("warn", "Một số mục bộ nhớ đệm chưa thể dọn hết. Vui lòng thử lại.");
    }
    await renderStorageModal();
    await refreshShelf();
  }

  function openStorageModal() {
    const modal = getEl("storageModal");
    if (!modal) return;
    modal.classList.remove("hidden");
    window.S4UI?.notifyBackState?.();
    renderStorageModal();
  }

  function closeStorageModal() {
    const modal = getEl("storageModal");
    if (modal) modal.classList.add("hidden");
    window.S4UI?.notifyBackState?.();
  }

  // ---------------------------------------------------------------------------
  // Event Binding & Boot
  // ---------------------------------------------------------------------------
  function registerReaderBackHandlers() {
    const register = window.S4UI?.registerBackHandler;
    if (!register) return;
    for (const [id, elementId, priority, close] of [
      ["lib-lightbox", "readerLightbox", 105, closeLightbox],
      ["lib-storage-modal", "storageModal", 85, closeStorageModal],
      ["lib-add-modal", "addBookModal", 84, closeAddModal]
    ]) {
      register(id, { priority, isOpen: () => Boolean(getEl(elementId)?.matches(":not(.hidden)")), close });
    }
    register("lib-reader-panel", {
      priority: 65,
      isOpen: () => moreMenuOpen || searchBarOpen || tocOpen || vocabOpen || aaOpen || audioDockOpen,
      close: () => {
        if (moreMenuOpen) setMoreMenuOpen(false);
        else if (searchBarOpen) setSearchBarOpen(false);
        else if (tocOpen) setTocOpen(false);
        else if (vocabOpen) setVocabOpen(false);
        else if (aaOpen) setAaOpen(false);
        else setAudioDockOpen(false);
      }
    });
    register("lib-reader-view", { priority: 40, isOpen: isReaderOpen, close: closeReader });
  }

  function bindEvents() {
    registerReaderBackHandlers();
    // Shelf events
    getEl("btnOpenAddModal").onclick = () => openAddModal();
    const sortSel = getEl("shelfSortSelect");
    if (sortSel) {
      sortSel.onchange = (ev) => {
        shelfPrefs.sort = ev.target.value || "recent";
        saveShelfPrefs();
        renderBookGrid();
      };
    }
    document.querySelectorAll("[data-shelf-view]").forEach((btn) => {
      btn.onclick = () => {
        shelfPrefs.view = btn.dataset.shelfView === "list" ? "list" : "grid";
        saveShelfPrefs();
        renderBookGrid();
      };
    });
    const heroSection = getEl("continueHeroSection");
    if (heroSection) {
      heroSection.addEventListener("click", async (ev) => {
        const b = ev.target.closest("[data-hero-open]");
        if (b) await openBook(b.dataset.heroOpen);
      });
    }
    const imgModeGroup = getEl("addImageModeGroup");
    if (imgModeGroup) {
      imgModeGroup.addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-img-mode]");
        if (!b || b.dataset.imgMode === selectedImageMode) return;
        selectedImageMode = b.dataset.imgMode;
        syncImageModeButtons();
        if (pendingRawFile && (pendingParsedFile?.format === "epub" || /\.epub$/i.test(pendingRawFile.name || ""))) {
          handleFileSelected(pendingRawFile, true);
        }
      });
    }
    const btnOpenStorage = getEl("btnOpenStorageModal");
    if (btnOpenStorage) btnOpenStorage.onclick = openStorageModal;
    const btnCloseStorage = getEl("btnCloseStorageModal");
    if (btnCloseStorage) btnCloseStorage.onclick = closeStorageModal;
    const storageModal = getEl("storageModal");
    if (storageModal) {
      storageModal.addEventListener("click", (ev) => {
        if (ev.target === storageModal) closeStorageModal();
      });
    }
    const btnStRefresh = getEl("btnStorageRefresh");
    if (btnStRefresh) btnStRefresh.onclick = renderStorageModal;
    const btnStClearTemp = getEl("btnStorageClearTemp");
    if (btnStClearTemp) btnStClearTemp.onclick = () => handleClearCacheAction("all-temp");
    const btnStClearAll = getEl("btnStorageClearAll");
    if (btnStClearAll) btnStClearAll.onclick = () => handleClearCacheAction("all-caches");
    const stList = getEl("storageBreakdownList");
    if (stList) {
      stList.addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-st-clear]");
        if (!b || b.disabled) return;
        handleClearCacheAction(b.dataset.stClear);
      });
    }
    getEl("btnCancelParse").onclick = () => cancelActiveFileParse(false);
    getEl("btnCloseAddModal").onclick = closeAddModal;
    getEl("btnCancelAddModal").onclick = closeAddModal;
    getEl("btnConfirmAddBook").onclick = confirmSaveBook;

    getEl("addBookModal").addEventListener("click", (ev) => {
      if (ev.target === getEl("addBookModal")) closeAddModal();
    });

    document.querySelectorAll("[data-add-tab]").forEach((b) => {
      b.onclick = () => switchAddTab(b.dataset.addTab);
    });

    const fileInput = getEl("bookFileInput");
    fileInput.onchange = (ev) => {
      const f = ev.target.files && ev.target.files[0];
      if (f) handleFileSelected(f);
    };

    const dz = getEl("fileDropzone");
    dz.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("dragover"); });
    dz.addEventListener("dragleave", () => dz.classList.remove("dragover"));
    dz.addEventListener("drop", (e) => {
      e.preventDefault();
      dz.classList.remove("dragover");
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) handleFileSelected(f);
    });

    getEl("pasteContentInput").addEventListener("input", onPasteInput);

    getEl("courseFilters").addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-filter]");
      if (!btn) return;
      activeFilter = btn.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach((b) => b.classList.toggle("active", b === btn));
      renderBookGrid();
    });

    getEl("shelfSearchInput").addEventListener("input", (ev) => {
      searchQuery = ev.target.value || "";
      renderBookGrid();
    });

    getEl("bookGrid").addEventListener("click", async (ev) => {
      const btn = ev.target.closest("[data-act]");
      if (!btn) return;
      ev.stopPropagation();
      const act = btn.dataset.act;
      const id = btn.dataset.id;
      if (window.LPLibraryCollections && window.LPLibraryCollections.handleAction(act, id)) {
        return;
      }
      if (act === "open") {
        await openBook(id);
      } else if (act === "reimport") {
        openAddModal(id);
      } else if (act === "delete") {
        const target = books.find((b) => b.id === id);
        const ok = (window.S4UI && typeof window.S4UI.confirm === "function")
          ? await window.S4UI.confirm(`Xóa "${target ? target.title : "sách này"}" khỏi Tủ Sách cục bộ?`, { title: "Xóa tài liệu", tone: "danger", confirmText: "Xóa" })
          : confirm(`Xóa "${target ? target.title : "sách này"}" khỏi Tủ Sách?`);
        if (!ok) return;
        await DB.deleteBook(id);
        await refreshShelf();
      }
    });

    getEl("btnRestoreSamples").onclick = async () => {
      await seedStarterSamples(true);
      await refreshShelf();
    };

    getEl("btnToggleTheme").onclick = () => {
      if (typeof window.toggleDarkModeOnly === "function") {
        window.toggleDarkModeOnly();
      } else {
        const isDark = document.documentElement.classList.toggle("dark");
        try { localStorage.setItem("s4_vocab_dark", isDark ? "1" : "0"); } catch (e) {}
      }
    };

    // Full-Screen Reader Events
    const vp = getEl("readerViewport");
    vp.addEventListener("click", onReaderViewportClick);
    vp.addEventListener("scroll", () => {
      if (!isReaderOpen()) return;
      updateReadingIndicators();
      persistReadingProgress();
    }, { passive: true });

    vp.addEventListener("touchstart", (ev) => {
      if (!ev.touches || !ev.touches[0]) return;
      touchIgnoreSwipe = Boolean(ev.target && ev.target.closest && ev.target.closest("pre, table"));
      touchStartX = ev.touches[0].clientX;
      touchStartY = ev.touches[0].clientY;
    }, { passive: true });

    vp.addEventListener("touchend", (ev) => {
      const ignored = touchIgnoreSwipe;
      touchIgnoreSwipe = false;
      if (ignored || readerPrefs.mode !== "paged" || !ev.changedTouches || !ev.changedTouches[0]) return;
      const dx = ev.changedTouches[0].clientX - touchStartX;
      const dy = ev.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        goPageOrChapter(dx < 0 ? 1 : -1);
      }
    }, { passive: true });

    const ambFoot = getEl("readerAmbientFoot");
    if (ambFoot) ambFoot.onclick = () => setChromeVisible(!chromeVisible);

    const quickThemeBtn = getEl("btnReaderThemeQuick");
    if (quickThemeBtn) {
      quickThemeBtn.onclick = () => {
        const currentlyDark = getEffectiveDarkPaper(readerPrefs);
        readerPrefs.customColors = false;
        if (currentlyDark) {
          readerPrefs.paper = PAPER_META[readerPrefs.lastLightPaper] ? readerPrefs.lastLightPaper : "ivory";
          readerPrefs.scheme = "light";
        } else {
          readerPrefs.paper = PAPER_META[readerPrefs.lastDarkPaper] ? readerPrefs.lastDarkPaper : "amoled";
          readerPrefs.scheme = "dark";
        }
        applyReaderPrefs();
        savePrefs();
      };
    }

    const moreBtn = getEl("btnToggleMoreMenu");
    if (moreBtn) moreBtn.onclick = () => setMoreMenuOpen(!moreMenuOpen);

    const bmBtn = getEl("btnToggleBookmark");
    if (bmBtn) {
      bmBtn.onclick = async () => {
        await toggleCurrentBookmark();
        setMoreMenuOpen(false);
      };
    }

    const openSearchBtn = getEl("btnOpenBookSearch");
    if (openSearchBtn) openSearchBtn.onclick = () => setSearchBarOpen(!searchBarOpen);
    const runSearchBtn = getEl("btnRunBookSearch");
    if (runSearchBtn) runSearchBtn.onclick = runInBookSearch;
    const closeSearchBtn = getEl("btnCloseBookSearch");
    if (closeSearchBtn) closeSearchBtn.onclick = () => setSearchBarOpen(false);
    const bookSearchInput = getEl("readerBookSearchInput");
    if (bookSearchInput) {
      bookSearchInput.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") {
          ev.preventDefault();
          runInBookSearch();
        }
      });
    }
    const bookSearchResults = getEl("readerBookSearchResults");
    if (bookSearchResults) {
      bookSearchResults.addEventListener("click", async (ev) => {
        const hit = ev.target.closest("[data-search-ch]");
        if (!hit) return;
        activeChapterIdx = Math.max(0, Number(hit.dataset.searchCh || 0));
        const q = hit.dataset.searchQ || "";
        const hitOffset = hit.dataset.searchOffset !== undefined ? Number(hit.dataset.searchOffset) : -1;
        setSearchBarOpen(false);
        setChromeVisible(false);
        await renderActiveChapter(false, false, null, q, hitOffset);
      });
    }

    const coachBtn = getEl("btnReaderActiveCoach");
    if (coachBtn) {
      coachBtn.onclick = () => {
        setMoreMenuOpen(false);
        const coach = window.LPAICoach;
        if (coach && typeof coach.openMicroDrillModal === "function") {
          coach.openMicroDrillModal({ mode: "write" });
          return;
        }
        setAudioDockOpen(true);
        switchAudioTab("shadow");
      };
    }

    getEl("btnBackShelf").onclick = closeReader;
    getEl("btnOpenToc").onclick = () => setTocOpen(true);
    getEl("btnCloseToc").onclick = () => setTocOpen(false);
    getEl("readerTocBackdrop").onclick = () => setTocOpen(false);

    document.querySelectorAll("[data-toc-tab]").forEach((btn) => {
      btn.onclick = () => setTocTab(btn.dataset.tocTab || "chapters");
    });

    const tocFilterInp = getEl("tocChapterFilterInput");
    if (tocFilterInp) {
      tocFilterInp.addEventListener("input", (ev) => {
        tocChapterFilter = ev.target.value || "";
        renderTocChapters();
      });
    }

    const jumpPageForm = getEl("tocJumpPageForm");
    if (jumpPageForm) {
      jumpPageForm.addEventListener("submit", async (ev) => {
        ev.preventDefault();
        const inp = getEl("tocJumpPageInput");
        if (!inp) return;
        const ok = await jumpToPrintPage(inp.value);
        if (!ok) {
          inp.setCustomValidity("Không tìm thấy trang");
          inp.reportValidity();
          setTimeout(() => inp.setCustomValidity(""), 1400);
        }
      });
    }

    const tocPageList = getEl("readerTocPageList");
    if (tocPageList) {
      tocPageList.addEventListener("click", async (ev) => {
        const chip = ev.target.closest("[data-page-ch]");
        if (!chip) return;
        activeChapterIdx = Math.max(0, Number(chip.dataset.pageCh || 0));
        const anchor = chip.dataset.pageAnchor || ("lp-page-" + (chip.dataset.pageLabel || ""));
        setTocOpen(false);
        setChromeVisible(false);
        await renderActiveChapter(false, false, anchor, null);
      });
    }

    const tocIllusList = getEl("readerTocIllusList");
    if (tocIllusList) {
      tocIllusList.addEventListener("click", (ev) => {
        const thumb = ev.target.closest("[data-illus-idx]");
        if (!thumb) return;
        openLightboxAt(Number(thumb.dataset.illusIdx || 0));
      });
    }

    const addBmInTocBtn = getEl("btnAddBookmarkInToc");
    if (addBmInTocBtn) addBmInTocBtn.onclick = addCurrentBookmark;

    const tocBmList = getEl("readerTocBookmarkList");
    if (tocBmList) {
      tocBmList.addEventListener("click", async (ev) => {
        const delBtn = ev.target.closest("[data-bm-del]");
        if (delBtn) {
          const id = delBtn.dataset.bmDel;
          if (!activeBook) return;
          const snapBookId = activeBook.id;
          let nextList = null;
          if (typeof DB.removeBookmark === "function") {
            nextList = await DB.removeBookmark(snapBookId, id);
          } else {
            const localNext = activeBookBookmarks.filter((b) => b.id !== id);
            if (typeof DB.saveBookmarks === "function") await DB.saveBookmarks(snapBookId, localNext);
            nextList = localNext;
          }
          if (!activeBook || activeBook.id !== snapBookId) return;
          if (Array.isArray(nextList)) activeBookBookmarks = nextList;
          renderTocBookmarks();
          updateBookmarkButtonUi();
          return;
        }
        const jumpBtn = ev.target.closest("[data-bm-jump]");
        if (jumpBtn && activeBook) {
          const bm = activeBookBookmarks.find((b) => b.id === jumpBtn.dataset.bmJump);
          if (!bm) return;
          activeChapterIdx = Math.max(0, Number(bm.chapterIdx || 0));
          activeBook.scrollPct = Number(bm.scrollPct || 0);
          setTocOpen(false);
          setChromeVisible(false);
          await renderActiveChapter(true, false, null, null);
        }
      });
    }

    getEl("btnOpenVocabDrawer").onclick = () => setVocabOpen(true);
    getEl("btnCloseVocabDrawer").onclick = () => setVocabOpen(false);
    getEl("readerVocabBackdrop").onclick = () => setVocabOpen(false);

    document.querySelectorAll("[data-vocab-scope]").forEach((btn) => {
      btn.onclick = () => {
        vocabScope = btn.dataset.vocabScope || "book";
        document.querySelectorAll("[data-vocab-scope]").forEach((b) => b.classList.toggle("active", b === btn));
        renderVocabDrawerList();
      };
    });

    getEl("readerVocabList").addEventListener("click", (ev) => {
      const delBtn = ev.target.closest("[data-v-del]");
      if (delBtn && window.LPVocabCollector) {
        window.LPVocabCollector.removeWord(delBtn.dataset.vDel);
        return;
      }
      const openBtn = ev.target.closest("[data-v-open]");
      if (openBtn && window.LPVocabCollector) {
        const all = window.LPVocabCollector.listAll();
        const found = all.find((x) => x.id === openBtn.dataset.vOpen);
        const dict = window.LPDict || window.S4Dict;
        if (found && dict) {
          dict.open(found.term, {
            source: "library",
            lang: found.lang,
            course: found.targetCourse,
            targetCourse: found.targetCourse,
            bookId: found.bookId,
            bookTitle: found.bookTitle,
            chapterIdx: found.chapterIdx,
            contextSentence: found.contextSentence
          });
        }
      }
    });

    getEl("readerTocList").addEventListener("click", async (ev) => {
      const item = ev.target.closest("[data-toc-idx]");
      if (!item) return;
      activeChapterIdx = Number(item.dataset.tocIdx || 0);
      const anchor = item.dataset.tocAnchor || null;
      setTocOpen(false);
      setChromeVisible(false);
      await renderActiveChapter(false, false, anchor, null);
    });

    // Lightbox events
    const lbClose = getEl("btnCloseLightbox");
    if (lbClose) lbClose.onclick = closeLightbox;
    const lbZoom = getEl("btnLightboxZoom");
    if (lbZoom) {
      lbZoom.onclick = () => {
        lightboxZoomed = !lightboxZoomed;
        const st = getEl("lightboxStage");
        if (st) st.classList.toggle("is-zoomed", lightboxZoomed);
        lbZoom.textContent = lightboxZoomed ? "1×" : "1.65×";
      };
    }
    const lbImg = getEl("lightboxImg");
    if (lbImg) {
      lbImg.onclick = () => {
        if (lbZoom) lbZoom.click();
      };
    }
    const lbPrev = getEl("btnLightboxPrev");
    if (lbPrev) {
      lbPrev.onclick = () => {
        if (lightboxIdx > 0) { lightboxIdx--; lightboxZoomed = false; renderLightboxFrame(); }
      };
    }
    const lbNext = getEl("btnLightboxNext");
    if (lbNext) {
      lbNext.onclick = () => {
        if (lightboxIdx < lightboxList.length - 1) { lightboxIdx++; lightboxZoomed = false; renderLightboxFrame(); }
      };
    }
    const lbGoto = getEl("btnLightboxGoto");
    if (lbGoto) {
      lbGoto.onclick = async () => {
        const cur = lightboxList[lightboxIdx];
        closeLightbox();
        setTocOpen(false);
        setChromeVisible(false);
        if (cur) {
          activeChapterIdx = Math.max(0, Number(cur.chapterIdx || 0));
          await renderActiveChapter(false, false, cur.anchor || cur.assetId || null, null);
        }
      };
    }

    getEl("btnToggleAa").onclick = () => setAaOpen(!aaOpen);
    const closeAaBtn = getEl("btnCloseAaPanel");
    if (closeAaBtn) closeAaBtn.onclick = () => setAaOpen(false);
    const resetPrefsBtn = getEl("btnReaderResetPrefs");
    if (resetPrefsBtn) {
      resetPrefsBtn.onclick = () => {
        readerPrefs = createDefaultReaderPrefs();
        applyReaderPrefs();
        savePrefs();
      };
    }
    document.querySelectorAll("[data-aa-tab]").forEach((btn) => {
      btn.onclick = () => setAaTab(btn.dataset.aaTab || "theme");
    });

    getEl("btnToggleFullscreen").onclick = () => { setMoreMenuOpen(false); toggleBrowserFullscreen(); };

    getEl("btnPrevChapter").onclick = () => goPageOrChapter(-1);
    getEl("btnNextChapter").onclick = () => goPageOrChapter(1);
    getEl("btnEndPrev").onclick = () => goPageOrChapter(-1);
    getEl("btnEndNext").onclick = () => goPageOrChapter(1);

    getEl("readerChapterScrubber").addEventListener("change", async (ev) => {
      activeChapterIdx = Number(ev.target.value || 0);
      await renderActiveChapter(false, false);
    });

    // Aa Appearance Bottom Sheet Controls
    const schemeRow = getEl("readerSchemeRow");
    if (schemeRow) {
      schemeRow.addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-scheme]");
        if (!b) return;
        const nextScheme = b.dataset.scheme;
        readerPrefs.scheme = nextScheme;
        readerPrefs.customColors = false;
        if (nextScheme === "light") {
          readerPrefs.paper = PAPER_META[readerPrefs.lastLightPaper] ? readerPrefs.lastLightPaper : "ivory";
        } else if (nextScheme === "dark") {
          readerPrefs.paper = PAPER_META[readerPrefs.lastDarkPaper] ? readerPrefs.lastDarkPaper : "amoled";
        }
        applyReaderPrefs();
        savePrefs();
      });
    }

    getEl("readerPaperRow").addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-paper]");
      if (!b) return;
      const p = b.dataset.paper;
      readerPrefs.paper = p;
      readerPrefs.customColors = false;
      if (DARK_PAPERS.has(p)) {
        readerPrefs.lastDarkPaper = p;
        readerPrefs.scheme = "dark";
      } else {
        readerPrefs.lastLightPaper = p;
        readerPrefs.scheme = "light";
      }
      applyReaderPrefs();
      savePrefs();
    });

    const customToggle = getEl("readerCustomColorToggle");
    if (customToggle) {
      customToggle.addEventListener("change", (ev) => {
        readerPrefs.customColors = Boolean(ev.target.checked);
        applyReaderPrefs();
        savePrefs();
      });
    }
    const customBgInp = getEl("readerCustomBg");
    if (customBgInp) {
      customBgInp.addEventListener("input", (ev) => {
        readerPrefs.customBg = ev.target.value;
        readerPrefs.customColors = true;
        applyReaderPrefs();
        savePrefs();
      });
    }
    const customInkInp = getEl("readerCustomInk");
    if (customInkInp) {
      customInkInp.addEventListener("input", (ev) => {
        readerPrefs.customInk = ev.target.value;
        readerPrefs.customColors = true;
        applyReaderPrefs();
        savePrefs();
      });
    }

    const dimSlider = getEl("readerDimSlider");
    if (dimSlider) {
      dimSlider.addEventListener("input", (ev) => {
        readerPrefs.dim = Number(ev.target.value || 0);
        applyReaderPrefs();
        savePrefs();
      });
    }
    const warmthSlider = getEl("readerWarmthSlider");
    if (warmthSlider) {
      warmthSlider.addEventListener("input", (ev) => {
        readerPrefs.warmth = Number(ev.target.value || 0);
        applyReaderPrefs();
        savePrefs();
      });
    }

    getEl("btnFontDec").onclick = () => { readerPrefs.fontSize -= 1; applyReaderPrefs(); savePrefs(); };
    getEl("btnFontInc").onclick = () => { readerPrefs.fontSize += 1; applyReaderPrefs(); savePrefs(); };
    getEl("readerFontSlider").addEventListener("input", (ev) => {
      readerPrefs.fontSize = Number(ev.target.value || 19);
      applyReaderPrefs();
      savePrefs();
    });

    getEl("readerFontFamilyRow").addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-font]");
      if (!b) return;
      readerPrefs.font = b.dataset.font;
      applyReaderPrefs();
      savePrefs();
    });

    const lhSlider = getEl("readerLhSlider");
    if (lhSlider) {
      lhSlider.addEventListener("input", (ev) => {
        readerPrefs.lineHeight = Number(ev.target.value || 1.85);
        applyReaderPrefs();
        savePrefs();
      });
    }
    const paraGapSlider = getEl("readerParaGapSlider");
    if (paraGapSlider) {
      paraGapSlider.addEventListener("input", (ev) => {
        readerPrefs.paraGap = Number(ev.target.value || 0.95);
        applyReaderPrefs();
        savePrefs();
      });
    }

    const weightRow = getEl("readerWeightRow");
    if (weightRow) {
      weightRow.addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-weight]");
        if (!b) return;
        readerPrefs.weight = b.dataset.weight;
        applyReaderPrefs();
        savePrefs();
      });
    }
    const alignRow = getEl("readerAlignRow");
    if (alignRow) {
      alignRow.addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-align]");
        if (!b) return;
        readerPrefs.align = b.dataset.align;
        applyReaderPrefs();
        savePrefs();
      });
    }

    getEl("readerModeRow").addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-read-mode]");
      if (!b) return;
      readerPrefs.mode = b.dataset.readMode;
      applyReaderPrefs();
      savePrefs();
    });

    getEl("readerWidthRow").addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-width]");
      if (!b) return;
      readerPrefs.width = b.dataset.width;
      applyReaderPrefs();
      savePrefs();
    });

    const indentToggle = getEl("readerIndentToggle");
    if (indentToggle) {
      indentToggle.addEventListener("change", (ev) => {
        readerPrefs.indent = Boolean(ev.target.checked);
        applyReaderPrefs();
        savePrefs();
      });
    }

    const tapModeRow = getEl("readerTapModeRow");
    if (tapModeRow) {
      tapModeRow.addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-tap-mode]");
        if (!b) return;
        readerPrefs.tapMode = b.dataset.tapMode;
        applyReaderPrefs();
        savePrefs();
      });
    }

    getEl("readerPinyinRow").addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-pinyin]");
      if (!b) return;
      readerPrefs.pinyin = b.dataset.pinyin;
      applyReaderPrefs();
      savePrefs();
      if (isReaderOpen() && activeChapterParagraphs.length) {
        renderChapterContentDom();
        if (readerPrefs.mode === "paged") layoutPagedTrack(false);
      }
    });

    getEl("readerHighlightToggle").addEventListener("change", (ev) => {
      readerPrefs.highlight = !!ev.target.checked;
      applyReaderPrefs();
      savePrefs();
      if (isReaderOpen() && activeChapterParagraphs.length) {
        renderChapterContentDom();
        if (readerPrefs.mode === "paged") layoutPagedTrack(false);
      }
    });

    const pageMarksToggle = getEl("readerPageMarksToggle");
    if (pageMarksToggle) {
      pageMarksToggle.addEventListener("change", (ev) => {
        readerPrefs.pageMarks = Boolean(ev.target.checked);
        applyReaderPrefs();
        savePrefs();
      });
    }
    const dimImgsToggle = getEl("readerDimImagesToggle");
    if (dimImgsToggle) {
      dimImgsToggle.addEventListener("change", (ev) => {
        readerPrefs.dimImgs = Boolean(ev.target.checked);
        applyReaderPrefs();
        savePrefs();
      });
    }
    const wakeLockToggle = getEl("readerWakeLockToggle");
    if (wakeLockToggle) {
      wakeLockToggle.addEventListener("change", (ev) => {
        readerPrefs.wakeLock = Boolean(ev.target.checked);
        applyReaderPrefs();
        savePrefs();
      });
    }

    getEl("readerCourseSelect").onchange = async (ev) => {
      if (!activeBook) return;
      const snapBookId = activeBook.id;
      const nextCourse = ev.target.value;
      const updatedBook = await DB.updateBook(snapBookId, {
        course: nextCourse,
        langMode: nextCourse,
        coverColor: COVER_PALETTES[nextCourse] || activeBook.coverColor,
        levelBadge: (COURSE_LABELS[nextCourse] || nextCourse) + " (Chọn thủ công)"
      });
      if (!activeBook || activeBook.id !== snapBookId) return;
      if (updatedBook) activeBook = updatedBook;
      updateReaderCourseBadge();
      applyReaderPrefs();
    };

    document.addEventListener("visibilitychange", syncWakeLock);

    // Step 4: Audio Dock, A-B Loop, SRT Cue Jump & Whisper Shadowing Events
    const toggleAudioBtn = getEl("btnToggleAudioDock");
    if (toggleAudioBtn) {
      toggleAudioBtn.onclick = () => {
        setMoreMenuOpen(false);
        setAudioDockOpen(!audioDockOpen);
      };
    }
    getEl("btnCloseAudioDock").onclick = () => setAudioDockOpen(false);
    document.querySelectorAll("[data-audio-tab]").forEach((b) => {
      b.onclick = () => switchAudioTab(b.dataset.audioTab);
    });

    const attachAudioInput = getEl("readerAttachAudioInput");
    const triggerAttachAudio = () => { if (attachAudioInput) { attachAudioInput.value = ""; attachAudioInput.click(); } };
    getEl("btnAttachBookAudio").onclick = triggerAttachAudio;
    getEl("btnReplaceBookAudio").onclick = triggerAttachAudio;
    attachAudioInput.onchange = async (ev) => {
      const f = ev.target.files && ev.target.files[0];
      if (!f || !activeBook) return;
      const snapBookId = activeBook.id;
      stagedBooks.delete(JSON.stringify([snapBookId, f.size]));
      const updatedBook = await DB.saveBookAudio(snapBookId, f, f.name);
      if (!activeBook || activeBook.id !== snapBookId) return;
      if (updatedBook) activeBook = updatedBook;
      await loadBookAudioForReader(snapBookId);
    };
    getEl("btnRemoveBookAudio").onclick = async () => {
      if (!activeBook) return;
      const snapBookId = activeBook.id;
      const updatedBook = await DB.removeBookAudio(snapBookId);
      if (!activeBook || activeBook.id !== snapBookId) return;
      if (updatedBook) activeBook = updatedBook;
      await loadBookAudioForReader(snapBookId);
    };

    getEl("btnChapterTts").onclick = () => {
      if (ttsPlaying) {
        stopChapterTts();
        return;
      }
      const native = window.AndroidMedia?.isAvailable?.();
      const chapter = activeChapterParagraphs.join(" ");
      const chunks = native ? splitTtsChunks(chapter.slice(0, 400000), 1000).slice(0, 400)
        : splitTtsChunks(chapter.slice(0, 6000));
      if (!chunks.length) return;
      ttsPlaying = true;
      const mySid = ++ttsSessionId;
      getEl("btnChapterTts").textContent = "Dừng đọc TTS";
      if (native) window.AndroidMedia.ttsSpeakQueue(chunks, hasHanzi(chapter) ? "zh-CN" : "en-US", AUDIO_RATES[audioRateIdx] || 1);
      else speakChapterQueue(chunks, 0, mySid);
    };

    const audioEl = getEl("readerHtmlAudio");
    const seekEl = getEl("audioSeekBar");
    const curTimeEl = getEl("audioCurTime");
    const durTimeEl = getEl("audioDurTime");
    const playPauseBtn = getEl("btnAudioPlayPause");

    audioEl.addEventListener("loadedmetadata", () => {
      const dur = Number.isFinite(audioEl.duration) ? audioEl.duration : 0;
      if (seekEl) seekEl.max = String(dur || 100);
      if (durTimeEl) durTimeEl.textContent = fmtAudioSec(dur);
    });
    audioEl.addEventListener("play", () => { if (playPauseBtn) playPauseBtn.textContent = "Tạm dừng"; });
    audioEl.addEventListener("pause", () => { if (playPauseBtn) playPauseBtn.textContent = "Phát"; });
    function updateBookTime(t) {
      if (!usesNativeBook() && abPointA !== null && abPointB !== null && t >= abPointB) {
        audioEl.currentTime = abPointA;
        return;
      }
      if (seekEl) seekEl.value = String(t);
      if (curTimeEl) curTimeEl.textContent = fmtAudioSec(t);

      // Sync SRT/VTT active subtitle highlight
      if (Array.isArray(activeChapterCues) && activeChapterCues.length) {
        let activeIdx = -1;
        for (let i = 0; i < activeChapterCues.length; i++) {
          if (t >= activeChapterCues[i].start && t <= activeChapterCues[i].end + 0.15) {
            activeIdx = i;
            break;
          }
        }
        document.querySelectorAll("#readerContent p[data-para-idx]").forEach((p) => {
          p.classList.toggle("is-cue-active", Number(p.dataset.paraIdx) === activeIdx);
        });
      }
    }
    audioEl.addEventListener("timeupdate", () => {
      if (!usesNativeBook()) updateBookTime(audioEl.currentTime || 0);
    });
    window.addEventListener("lp-native-media-state", ({detail: s}) => {
      if (!usesNativeBook() || s?.id !== "book:" + bookAudio.id) return;
      bookNativeState = s;
      bookNativeStarted = !s.stopped && !s.error;
      bookStartMs = s.positionMs;
      seekEl.max = String(s.durationMs / 1000 || 100);
      durTimeEl.textContent = fmtAudioSec(s.durationMs / 1000);
      playPauseBtn.textContent = s.playing || s.buffering ? "Tạm dừng" : "Phát";
      updateBookTime(s.positionMs / 1000);
      if (s.error === "missing_staged_audio") {
        stagedBooks.delete(JSON.stringify([bookAudio.id, bookAudio.blob.size]));
        if (!bookAudio.retried) {
          bookAudio.retried = true;
          playNativeBook();
        }
      } else if (s.playing) bookAudio.retried = false;
      else if (s.error) showStorageToast("warning", "Không phát được tệp âm thanh.");
    });
    window.addEventListener("lp-native-tts-state", ({detail: s}) => {
      ttsPlaying = !!s.playing;
      getEl("btnChapterTts").textContent = ttsPlaying ? `Dừng đọc TTS (${s.index + 1}/${s.total})` : "Nghe đọc chương (TTS)";
      if (s.error) showStorageToast("warning", "Không đọc được chương bằng giọng đọc trên thiết bị.");
    });
    function seekBook(seconds) {
      if (usesNativeBook()) {
        bookStartMs = Math.round(Math.max(0, seconds) * 1000);
        if (bookNativeStarted) window.AndroidMedia.seekTo(bookStartMs);
        updateBookTime(bookStartMs / 1000);
      } else if (audioEl.src) audioEl.currentTime = Math.max(0, Math.min(audioEl.duration || Infinity, seconds));
    }
    const bookSeconds = () => usesNativeBook() ? bookStartMs / 1000 : audioEl.currentTime || 0;
    seekEl.addEventListener("input", () => seekBook(Number(seekEl.value || 0)));
    playPauseBtn.onclick = () => {
      if (usesNativeBook()) {
        if (bookNativeState?.playing || bookNativeState?.buffering) window.AndroidMedia.pause();
        else playNativeBook();
        return;
      }
      if (!audioEl || !audioEl.src) return;
      if (audioEl.paused) audioEl.play().catch(() => {});
      else audioEl.pause();
    };
    getEl("btnAudioBack5").onclick = () => seekBook(bookSeconds() - 5);
    getEl("btnAudioFwd5").onclick = () => seekBook(bookSeconds() + 5);
    getEl("btnAudioRate").onclick = () => {
      audioRateIdx = (audioRateIdx + 1) % AUDIO_RATES.length;
      const r = AUDIO_RATES[audioRateIdx];
      if (bookNativeStarted) window.AndroidMedia.setRate(r);
      if (audioEl) audioEl.playbackRate = r;
      getEl("btnAudioRate").textContent = r.toFixed(2).replace(/\.00$/, ".0").replace(/0$/, "") + "×";
    };
    getEl("btnAudioAbLoop").onclick = () => {
      if (!usesNativeBook() && !audioEl.src) return;
      const t = bookSeconds();
      if (abPointA === null) {
        abPointA = t;
      } else if (abPointB === null) {
        abPointB = t >= abPointA + 0.25 ? t : abPointA + 5;
        if (bookNativeStarted) window.AndroidMedia.setAbLoop(abPointA * 1000, abPointB * 1000);
        seekBook(abPointA);
      } else {
        clearAbLoop();
      }
      updateAbLoopUi();
    };

    // SRT cue timestamp click jumps audio to exact second
    getEl("readerContent").addEventListener("click", (ev) => {
      const btn = ev.target.closest(".lp-cue-jump");
      if (!btn) return;
      ev.stopPropagation();
      const startSec = Number(btn.dataset.cueStart || 0);
      setAudioDockOpen(true);
      switchAudioTab("player");
      if (usesNativeBook()) {
        seekBook(startSec);
        playNativeBook();
      } else if (audioEl && audioEl.src) {
        audioEl.currentTime = startSec;
        audioEl.play().catch(() => {});
      }
    });

    // Shadowing controls
    getEl("shadowParaSelect").onchange = (ev) => {
      const idx = Number(ev.target.value || 0);
      const box = getEl("shadowTargetText");
      if (box) box.textContent = activeChapterParagraphs[idx] || "";
      const resBox = getEl("shadowResultBox");
      if (resBox) resBox.classList.add("hidden");
    };
    getEl("btnShadowPlayModel").onclick = () => {
      if (ttsPlaying) stopChapterTts();
      const txt = (getEl("shadowTargetText") && getEl("shadowTargetText").textContent) || "";
      speakTextSmart(txt);
    };
    getEl("btnShadowRecord").onclick = toggleShadowRecording;

    // React to vocabulary harvest events from LPDict / Vocab Drawer
    window.addEventListener("lp-library-vocab-changed", () => {
      refreshSavedHighlightsInDom();
      if (vocabOpen) renderVocabDrawerList();
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (ev) => {
      if (window.LPDict && window.LPDict.isOpen && window.LPDict.isOpen()) return;
      const lb = getEl("readerLightbox");
      if (lb && !lb.classList.contains("hidden")) {
        if (ev.key === "Escape") { closeLightbox(); return; }
        if (ev.key === "ArrowLeft" && lightboxIdx > 0) { lightboxIdx--; lightboxZoomed = false; renderLightboxFrame(); return; }
        if (ev.key === "ArrowRight" && lightboxIdx < lightboxList.length - 1) { lightboxIdx++; lightboxZoomed = false; renderLightboxFrame(); return; }
        return;
      }
      const stModal = getEl("storageModal");
      if (stModal && !stModal.classList.contains("hidden")) {
        if (ev.key === "Escape") closeStorageModal();
        return;
      }
      if (!getEl("addBookModal").classList.contains("hidden")) {
        if (ev.key === "Escape") closeAddModal();
        return;
      }
      if (!isReaderOpen()) return;
      if (ev.target && /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) {
        if (ev.key === "Escape" && searchBarOpen) setSearchBarOpen(false);
        return;
      }

      if (ev.key === "Escape") {
        if (moreMenuOpen) setMoreMenuOpen(false);
        else if (searchBarOpen) setSearchBarOpen(false);
        else if (tocOpen) setTocOpen(false);
        else if (vocabOpen) setVocabOpen(false);
        else if (aaOpen) setAaOpen(false);
        else setChromeVisible(!chromeVisible);
      } else if (ev.key === "ArrowRight") {
        goPageOrChapter(1);
      } else if (ev.key === "ArrowLeft") {
        goPageOrChapter(-1);
      } else if (ev.key === "f" || ev.key === "F") {
        toggleBrowserFullscreen();
      } else if (ev.key === "]") {
        readerPrefs.fontSize += 1; applyReaderPrefs(); savePrefs();
      } else if (ev.key === "[") {
        readerPrefs.fontSize -= 1; applyReaderPrefs(); savePrefs();
      }
    });

    let resizeTimer = null;
    let resizeAnchorSnap = null;
    window.addEventListener("resize", () => {
      if (!isReaderOpen() || readerPrefs.mode !== "paged") return;
      if (!resizeTimer) resizeAnchorSnap = captureVisibleAnchor("paged");
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const snap = resizeAnchorSnap;
        resizeAnchorSnap = null;
        resizeTimer = null;
        layoutPagedTrack(false, snap || null);
      }, 140);
    });
    window.addEventListener("pagehide", () => {
      persistReadingProgress(true);
    });
  }

  async function boot() {
    bindEvents();
    if (window.LPLibraryCollections && typeof window.LPLibraryCollections.init === "function") {
      window.LPLibraryCollections.init({
        getBooks: () => books,
        refreshShelf,
        openBook,
        rerender: renderBookGrid
      });
    }
    if (window.LPLibraryTts && typeof window.LPLibraryTts.init === "function") {
      window.LPLibraryTts.init({
        getBook: () => activeBook,
        getChapterIdx: () => activeChapterIdx,
        getContentEl: () => getEl("readerContent"),
        goNextChapter: async () => {
          if (!activeBook || activeChapterIdx + 1 >= Number(activeBook.chapterCount || 1)) return false;
          activeChapterIdx += 1;
          await renderActiveChapter(false, false);
          return true;
        },
        stopLegacyTts: () => {
          stopChapterTts();
          try { if (readerHtmlAudio && !readerHtmlAudio.paused) readerHtmlAudio.pause(); } catch (e) {}
        }
      });
    }
    if (window.LPLibraryTranslate && typeof window.LPLibraryTranslate.init === "function") {
      window.LPLibraryTranslate.init({
        getBook: () => activeBook,
        getChapterIdx: () => activeChapterIdx,
        getContentEl: () => getEl("readerContent"),
        onLayoutChanged: () => {
          if (readerPrefs.mode === "paged") layoutPagedTrack(false);
        }
      });
    }
    getEl("btnOpenTtsPro")?.addEventListener("click", () => {
      setMoreMenuOpen(false);
      setChromeVisible(false);
      window.LPLibraryTranslate?.setPanelOpen?.(false);
      window.LPLibraryTts?.openPlayer?.();
    });
    getEl("btnOpenTranslatePanel")?.addEventListener("click", () => {
      setMoreMenuOpen(false);
      setChromeVisible(false);
      window.LPLibraryTranslate?.togglePanel?.();
    });
    applyReaderPrefs();
    await seedStarterSamples(false);
    await refreshShelf();
    try {
      const params = new URLSearchParams(location.search);
      const localParams = new URLSearchParams(location.hash.slice(1));
      const bookId = localParams.get("book") || params.get("book");
      if (bookId) await openBook(bookId);
    } catch (e) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
