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
  const SAMPLES_SEEDED_KEY = "lp_library_samples_seeded_v1";
  const HINT_SEEN_KEY = "lp_library_tap_hint_v1";
  const VOCAB_KEY = "lp_library_vocab_v1";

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
    wide: "840px"
  };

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
  let activeBook = null;
  let activeChapterIdx = 0;
  let activeChapterParagraphs = [];
  let activeChapterCues = null;
  let pendingParsedFile = null;
  let activeAddTab = "file";
  let scrollSaveTimer = null;
  let hintTimer = null;
  let hskBridgePromise = null;
  let whisperPromise = null;
  let zhSegmenter = null;

  // Reader UI state
  let chromeVisible = false;
  let aaOpen = false;
  let tocOpen = false;
  let vocabOpen = false;
  let audioDockOpen = false;
  let activeAudioTab = "player";
  let activeAudioUrl = "";
  let abPointA = null;
  let abPointB = null;
  const AUDIO_RATES = [0.75, 1.0, 1.25, 1.5];
  let audioRateIdx = 1;
  let ttsPlaying = false;
  let ttsSessionId = 0;
  let shadowRecording = false;
  let shadowRecorder = null;
  let shadowMediaStream = null;
  let vocabScope = "book";
  let pagedIdx = 0;
  let pagedTotal = 1;
  let pagedStride = 0;
  let touchStartX = 0;
  let touchStartY = 0;

  try {
    if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
      zhSegmenter = new Intl.Segmenter("zh", { granularity: "word" });
    }
  } catch (e) {}

  let readerPrefs = (() => {
    const defaultPaper = document.documentElement.classList.contains("dark") ? "amoled" : "paper";
    const defaults = {
      fontSize: 19,
      paper: defaultPaper,
      font: "serif",
      lineHeight: 1.9,
      width: "medium",
      mode: "scroll",
      pinyin: "hsk3",
      highlight: true
    };
    try {
      const o = JSON.parse(localStorage.getItem(PREFS_KEY));
      if (o && typeof o === "object") return Object.assign(defaults, o);
    } catch (e) {}
    return defaults;
  })();

  function savePrefs() {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(readerPrefs)); } catch (e) {}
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
    const re = /([\u4e00-\u9fff]+|[A-Za-z][A-Za-z'-]*)/g;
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
  // Reader Preferences & Chrome State (1-Tap Toggle)
  // ---------------------------------------------------------------------------
  function applyReaderPrefs() {
    const stage = getEl("readerView");
    if (!stage) return;

    const size = Math.max(15, Math.min(30, Number(readerPrefs.fontSize || 19)));
    readerPrefs.fontSize = size;
    const lh = Number(readerPrefs.lineHeight || 1.9);
    const paper = ["white", "paper", "sage", "amoled"].includes(readerPrefs.paper) ? readerPrefs.paper : "paper";
    const font = ["serif", "sans", "cjk"].includes(readerPrefs.font) ? readerPrefs.font : "serif";
    const widthKey = WIDTH_MAP[readerPrefs.width] ? readerPrefs.width : "medium";
    const mode = readerPrefs.mode === "paged" ? "paged" : "scroll";
    const pinyin = ["off", "hsk3", "all"].includes(readerPrefs.pinyin) ? readerPrefs.pinyin : "hsk3";
    const hl = readerPrefs.highlight !== false;

    stage.setAttribute("data-paper", paper);
    stage.setAttribute("data-font", font);
    stage.setAttribute("data-mode", mode);
    stage.setAttribute("data-pinyin", pinyin);
    stage.setAttribute("data-hl", hl ? "1" : "0");
    stage.style.setProperty("--r-size", size + "px");
    stage.style.setProperty("--r-lh", String(lh));
    stage.style.setProperty("--r-measure", WIDTH_MAP[widthKey]);

    if (isReaderOpen()) {
      const metaTheme = getEl("metaThemeColor");
      const themeHex = { white: "#ffffff", paper: "#f8f4e8", sage: "#e3ede4", amoled: "#0c0e10" }[paper];
      if (metaTheme && themeHex) metaTheme.setAttribute("content", themeHex);
    }

    const sizeVal = getEl("readerFontSizeVal");
    const sizeSlider = getEl("readerFontSlider");
    const hlToggle = getEl("readerHighlightToggle");
    if (sizeVal) sizeVal.textContent = size + "px";
    if (sizeSlider) sizeSlider.value = String(size);
    if (hlToggle) hlToggle.checked = hl;

    document.querySelectorAll("#readerPaperRow [data-paper]").forEach((b) => {
      b.classList.toggle("active", b.dataset.paper === paper);
    });
    document.querySelectorAll("#readerFontFamilyRow [data-font]").forEach((b) => {
      b.classList.toggle("active", b.dataset.font === font);
    });
    document.querySelectorAll("#readerModeRow [data-read-mode]").forEach((b) => {
      b.classList.toggle("active", b.dataset.readMode === mode);
    });
    document.querySelectorAll("#readerLineHeightRow [data-lh]").forEach((b) => {
      b.classList.toggle("active", Math.abs(Number(b.dataset.lh) - lh) < 0.05);
    });
    document.querySelectorAll("#readerWidthRow [data-width]").forEach((b) => {
      b.classList.toggle("active", b.dataset.width === widthKey);
    });
    document.querySelectorAll("#readerPinyinRow [data-pinyin]").forEach((b) => {
      b.classList.toggle("active", b.dataset.pinyin === pinyin);
    });

    // Show Pinyin setting only when reading Chinese or Bilingual books
    const pySec = getEl("readerPinyinSection");
    if (pySec && activeBook) {
      const isZhBook = activeBook.course === "hsk" || activeBook.course === "bilingual" || activeBook.detectedLang === "zh" || activeBook.detectedLang === "bilingual";
      pySec.classList.toggle("hidden", !isZhBook);
    }

    if (isReaderOpen()) {
      layoutPagedTrack(false);
    }
  }

  function setChromeVisible(show) {
    chromeVisible = Boolean(show);
    const stage = getEl("readerView");
    const topbar = getEl("readerTopbar");
    const bottombar = getEl("readerBottombar");
    if (stage) stage.classList.toggle("chrome-open", chromeVisible);
    if (topbar) topbar.setAttribute("aria-hidden", chromeVisible ? "false" : "true");
    if (bottombar) bottombar.setAttribute("aria-hidden", chromeVisible ? "false" : "true");
    if (!chromeVisible) {
      setAaOpen(false);
    }
  }

  function setAaOpen(open) {
    aaOpen = Boolean(open);
    const panel = getEl("readerAaPanel");
    const btn = getEl("btnToggleAa");
    if (panel) panel.classList.toggle("hidden", !aaOpen);
    if (btn) btn.setAttribute("aria-expanded", aaOpen ? "true" : "false");
    if (aaOpen) {
      setTocOpen(false);
      setVocabOpen(false);
    }
  }

  function setTocOpen(open) {
    tocOpen = Boolean(open);
    const drawer = getEl("readerTocDrawer");
    const backdrop = getEl("readerTocBackdrop");
    if (drawer) drawer.classList.toggle("hidden", !tocOpen);
    if (backdrop) backdrop.classList.toggle("hidden", !tocOpen);
    if (tocOpen) {
      setAaOpen(false);
      setVocabOpen(false);
    }
  }

  function setVocabOpen(open) {
    vocabOpen = Boolean(open);
    const drawer = getEl("readerVocabDrawer");
    const backdrop = getEl("readerVocabBackdrop");
    if (drawer) drawer.classList.toggle("hidden", !vocabOpen);
    if (backdrop) backdrop.classList.toggle("hidden", !vocabOpen);
    if (vocabOpen) {
      setAaOpen(false);
      setTocOpen(false);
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

  function layoutPagedTrack(resetToStart) {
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

    const cw = Math.max(260, Math.floor(canvas.clientWidth));
    const gap = 48;
    pagedStride = cw + gap;
    track.style.columnWidth = cw + "px";
    track.style.columnGap = gap + "px";
    track.style.transform = "translateX(0px)";

    const totalScrollW = track.scrollWidth;
    pagedTotal = Math.max(1, Math.round((totalScrollW + gap) / pagedStride));
    if (resetToStart) pagedIdx = 0;
    else pagedIdx = Math.max(0, Math.min(pagedTotal - 1, pagedIdx));

    track.style.transform = `translateX(${-pagedIdx * pagedStride}px)`;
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

  function updateReadingIndicators() {
    if (!activeBook) return;
    const totalCh = Math.max(1, Number(activeBook.chapterCount || 1));
    const titles = Array.isArray(activeBook.chapterTitles) ? activeBook.chapterTitles : [];
    const curTitle = titles[activeChapterIdx] || ("Chương " + (activeChapterIdx + 1));

    let inChapterFrac = 0;
    let posText = `${activeChapterIdx + 1} / ${totalCh}`;

    if (readerPrefs.mode === "paged") {
      inChapterFrac = pagedTotal > 1 ? pagedIdx / (pagedTotal - 1) : 1;
      posText = pagedTotal > 1
        ? `Tr. ${pagedIdx + 1}/${pagedTotal} • Ch. ${activeChapterIdx + 1}/${totalCh}`
        : `Chương ${activeChapterIdx + 1} / ${totalCh}`;
    } else {
      const vp = getEl("readerViewport");
      if (vp) {
        const maxScroll = Math.max(0, vp.scrollHeight - vp.clientHeight);
        inChapterFrac = maxScroll > 0 ? Math.max(0, Math.min(1, vp.scrollTop / maxScroll)) : 1;
      }
      const overallPct = Math.round(((activeChapterIdx + inChapterFrac) / totalCh) * 100);
      posText = `${activeChapterIdx + 1} / ${totalCh} • ${Math.min(100, Math.max(0, overallPct))}%`;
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
    if (pageInd) pageInd.textContent = `${activeChapterIdx + 1} / ${totalCh}`;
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
  }

  function persistReadingProgress() {
    if (!activeBook || !isReaderOpen()) return;
    clearTimeout(scrollSaveTimer);
    scrollSaveTimer = setTimeout(() => {
      if (!activeBook) return;
      let pct = 0;
      if (readerPrefs.mode === "paged") {
        pct = pagedTotal > 1 ? pagedIdx / (pagedTotal - 1) : 0;
      } else {
        const vp = getEl("readerViewport");
        if (vp) {
          const maxScroll = Math.max(1, vp.scrollHeight - vp.clientHeight);
          pct = Math.max(0, Math.min(1, vp.scrollTop / maxScroll));
        }
      }
      DB.updateBook(activeBook.id, {
        currentChapter: activeChapterIdx,
        scrollPct: pct,
        lastReadAt: Date.now()
      }).then((u) => { if (u) activeBook = u; }).catch(() => {});
    }, 450);
  }

  // ---------------------------------------------------------------------------
  // Bookshelf View
  // ---------------------------------------------------------------------------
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
    if (statStorage) {
      DB.estimateStorageUsage().then((est) => {
        statStorage.textContent = est.usage > 0 ? fmtBytes(est.usage) : "Sẵn sàng";
      }).catch(() => {});
    }
    renderBookGrid();
  }

  function renderBookGrid() {
    const grid = getEl("bookGrid");
    if (!grid) return;
    const q = searchQuery.trim().toLowerCase();
    const filtered = books.filter((b) => {
      if (activeFilter !== "all" && b.course !== activeFilter) return false;
      if (q) {
        const hay = (b.title + " " + b.author + " " + b.levelBadge).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="lp-empty-shelf">
          <p style="font-size:15px;font-weight:700;margin:0 0 6px;">Chưa có sách hoặc tài liệu nào khớp bộ lọc</p>
          <p style="font-size:13px;margin:0 0 14px;">Hãy bấm <strong>Thêm sách / tài liệu</strong> để nạp tệp EPUB, PDF, TXT, truyện hoặc dán văn bản của riêng bạn.</p>
          <button type="button" class="lp-lib-btn lp-lib-btn-primary" id="btnEmptyAdd">+ Thêm sách ngay</button>
        </div>`;
      const btnEmpty = getEl("btnEmptyAdd");
      if (btnEmpty) btnEmpty.onclick = openAddModal;
      return;
    }

    grid.innerHTML = filtered.map((b) => {
      const course = b.course || "ielts";
      const label = COURSE_LABELS[course] || "IELTS";
      const bg = b.coverColor || COVER_PALETTES[course] || COVER_PALETTES.ielts;
      const pct = Math.max(0, Math.min(100, Number(b.progressPct || 0)));
      const wordsTxt = Number(b.wordCount || 0).toLocaleString("en-US") + (course === "hsk" ? " chữ" : " từ");
      const chTxt = `${Math.min(b.chapterCount || 1, Number(b.currentChapter || 0) + 1)}/${b.chapterCount || 1} chương`;

      return `
        <article class="lp-book-card" data-book-id="${esc(b.id)}">
          <div class="lp-book-cover" style="background:${esc(bg)};">
            <div class="lp-book-cover-top">
              <span class="lp-course-tag is-${esc(course)}">${esc(label)}</span>
              <span class="lp-format-pill">${esc(b.format || "txt")}${b.hasAudio ? " + AUDIO" : ""}</span>
            </div>
            <div>
              <h3 title="${esc(b.title)}">${esc(b.title)}</h3>
              <div class="lp-book-author">${esc(b.author || b.sourceNote || "Tài liệu cá nhân")}</div>
            </div>
          </div>
          <div class="lp-book-body">
            <div class="lp-book-meta">
              <span>${esc(chTxt)} • ${esc(wordsTxt)}</span>
              <span>${pct}%</span>
            </div>
            <div class="lp-prog-track"><div class="lp-prog-bar" style="width:${pct}%;"></div></div>
            <div style="font-size:11.5px;color:var(--lib-muted);">${esc(b.levelBadge || label)}</div>
            <div class="lp-book-actions">
              <button type="button" class="lp-lib-btn lp-lib-btn-primary" data-act="open" data-id="${esc(b.id)}">${pct > 0 ? "Đọc tiếp" : "Bắt đầu đọc"}</button>
              <button type="button" class="lp-lib-btn lp-lib-btn-icon lp-lib-btn-danger" data-act="delete" data-id="${esc(b.id)}" title="Xóa khỏi Tủ Sách" aria-label="Xóa sách">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
              </button>
            </div>
          </div>
        </article>`;
    }).join("");
  }

  // ---------------------------------------------------------------------------
  // Open / Render / Close Full-Screen Reader
  // ---------------------------------------------------------------------------
  function renderTocList() {
    if (!activeBook) return;
    const list = getEl("readerTocList");
    const tTitle = getEl("tocBookTitle");
    const tMeta = getEl("tocBookMeta");
    const total = Math.max(1, Number(activeBook.chapterCount || 1));
    const titles = Array.isArray(activeBook.chapterTitles) && activeBook.chapterTitles.length
      ? activeBook.chapterTitles
      : Array.from({ length: total }, (_, i) => "Chương " + (i + 1));

    if (tTitle) tTitle.textContent = activeBook.title || "Mục lục";
    if (tMeta) tMeta.textContent = `${total} chương • ${activeBook.author || activeBook.sourceNote || "Lưu cục bộ"}`;
    if (list) {
      list.innerHTML = titles.map((t, idx) => `
        <button type="button" class="lp-r-toc-item ${idx === activeChapterIdx ? "active" : ""}" data-toc-idx="${idx}">
          <span>${esc(t)}</span>
          <span class="lp-r-toc-num">${idx + 1}</span>
        </button>`).join("");
    }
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

  function renderChapterContentDom() {
    const bodyEl = getEl("readerContent");
    if (!bodyEl) return;
    const savedSet = window.LPVocabCollector ? window.LPVocabCollector.getSavedNormSet() : new Set();
    const pyMode = readerPrefs.pinyin || "hsk3";
    const cues = Array.isArray(activeChapterCues) ? activeChapterCues : null;

    bodyEl.innerHTML = activeChapterParagraphs.length
      ? activeChapterParagraphs.map((p, idx) => {
          const cue = cues && cues[idx];
          const cueBtn = cue
            ? `<button type="button" class="lp-cue-jump" data-cue-start="${Number(cue.start || 0).toFixed(2)}" title="Phát từ ${fmtAudioSec(cue.start)}">${fmtAudioSec(cue.start)}</button>`
            : "";
          return `<p data-para-idx="${idx}">${cueBtn}${tokenizeParagraphHtml(p, idx, savedSet, pyMode)}</p>`;
        }).join("")
      : `<p style="color:var(--r-muted);">(Chương này không có nội dung văn bản)</p>`;
  }

  // ---------------------------------------------------------------------------
  // Step 4: Audiobook Player, A-B Loop, SRT Sync & Whisper Shadowing STT
  // ---------------------------------------------------------------------------
  function stopChapterTts() {
    ttsSessionId++;
    ttsPlaying = false;
    try { if (window.S4UI && typeof window.S4UI.stopEnglish === "function") window.S4UI.stopEnglish(); } catch (e) {}
    try { if (window.HskTTS && typeof window.HskTTS.stop === "function") window.HskTTS.stop(); } catch (e) {}
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    const btn = getEl("btnChapterTts");
    if (btn) btn.textContent = "Nghe đọc chương (TTS)";
  }

  function clearAbLoop() {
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
    const emptyBox = getEl("audioEmptyBox");
    const readyBox = getEl("audioReadyBox");
    const nameEl = getEl("readerAudioFileName");
    if (!bookId) return;
    try {
      const ann = await DB.getAnnotations(bookId);
      if (ann && ann.audioBlob) {
        activeAudioUrl = URL.createObjectURL(ann.audioBlob);
        const audio = getEl("readerHtmlAudio");
        if (audio) {
          audio.src = activeAudioUrl;
          audio.playbackRate = AUDIO_RATES[audioRateIdx] || 1.0;
        }
        if (nameEl) nameEl.textContent = ann.audioName || "audiobook.mp3";
        if (emptyBox) emptyBox.classList.add("hidden");
        if (readyBox) readyBox.classList.remove("hidden");
        return;
      }
    } catch (e) {}
    if (emptyBox) emptyBox.classList.remove("hidden");
    if (readyBox) readyBox.classList.add("hidden");
  }

  function setAudioDockOpen(open) {
    audioDockOpen = Boolean(open);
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
        s.src = "../assets/s4-whisper.js?v=8";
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

  async function toggleShadowRecording() {
    const btn = getEl("btnShadowRecord");
    const resBox = getEl("shadowResultBox");
    const targetText = (getEl("shadowTargetText") && getEl("shadowTargetText").textContent) || "";
    if (!targetText || targetText === "—") return;

    if (shadowRecording) {
      shadowRecording = false;
      if (btn) { btn.textContent = "Đang nhận diện giọng nói..."; btn.classList.remove("is-recording"); btn.disabled = true; }
      try {
        const blob = shadowRecorder ? await shadowRecorder.stop() : null;
        if (shadowMediaStream) { shadowMediaStream.getTracks().forEach((t) => t.stop()); shadowMediaStream = null; }
        shadowRecorder = null;
        if (!blob) throw new Error("Không thu được dữ liệu âm thanh.");

        const lang = hasHanzi(targetText) ? "zh" : "en";
        const res = await window.S4Whisper.transcribeBlob(blob, {
          language: lang,
          onProgress: (p) => {
            if (resBox) {
              resBox.classList.remove("hidden");
              resBox.textContent = "Đang chạy Whisper On-Device... " + (p && p.status ? p.status : "");
            }
          }
        });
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
        if (resBox) {
          resBox.classList.remove("hidden");
          resBox.innerHTML = `<div style="color:#dc2626;font-weight:700;">${esc((e && e.message) || "Không thể chấm âm thanh.")}</div>`;
        }
      } finally {
        if (btn) { btn.textContent = "Bắt đầu ghi âm"; btn.disabled = false; }
      }
      return;
    }

    // Start recording via S4Whisper
    if (btn) { btn.textContent = "Đang khởi tạo micro..."; btn.disabled = true; }
    try {
      const ok = await ensureWhisperLoaded();
      if (!ok || !window.S4Whisper) throw new Error("Không thể tải bộ nhận diện giọng nói S4Whisper.");
      shadowMediaStream = await window.S4Whisper.acquireVoiceStream();
      shadowRecorder = window.S4Whisper.createVoiceRecorder(shadowMediaStream);
      shadowRecorder.start();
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
      if (shadowMediaStream) { shadowMediaStream.getTracks().forEach((t) => t.stop()); shadowMediaStream = null; }
      if (btn) { btn.disabled = false; btn.textContent = "Bắt đầu ghi âm"; btn.classList.remove("is-recording"); }
      if (resBox) {
        resBox.classList.remove("hidden");
        resBox.innerHTML = `<div style="color:#dc2626;font-weight:700;">Không thể truy cập micro: ${esc((e && e.message) || "Vui lòng cấp quyền Micro trên trình duyệt.")}</div>`;
      }
    }
  }

  window.LPLibraryShadowing = { evaluateShadowingMatch };

  async function openBook(bookId) {
    const book = await DB.getBook(bookId);
    if (!book) return;
    activeBook = book;
    activeChapterIdx = Math.max(0, Math.min((book.chapterCount || 1) - 1, Number(book.currentChapter || 0)));

    document.body.classList.add("lp-reading-active");
    getEl("readerView").classList.remove("hidden");
    setChromeVisible(false);
    setAaOpen(false);
    setTocOpen(false);
    setVocabOpen(false);
    setAudioDockOpen(false);
    applyReaderPrefs();

    const bookTitleEl = getEl("readerBookTitle");
    if (bookTitleEl) bookTitleEl.textContent = book.title || "Đọc sách";
    updateReaderCourseBadge();
    updateVocabCounterUi();
    renderTocList();
    await loadBookAudioForReader(book.id);

    await renderActiveChapter(true, false);
    showTapHintOnce();
    const vp = getEl("readerViewport");
    if (vp) vp.focus({ preventScroll: true });
  }

  async function renderActiveChapter(restoreScroll, jumpToLastPage) {
    if (!activeBook) return;
    const ch = await DB.getChapter(activeBook.id, activeChapterIdx);
    const titleEl = getEl("readerChapterTitle");
    const vp = getEl("readerViewport");

    if (titleEl) titleEl.textContent = (ch && ch.title) || ("Chương " + (activeChapterIdx + 1));

    const rawText = (ch && ch.text) ? ch.text : "";
    activeChapterCues = (ch && Array.isArray(ch.cues) && ch.cues.length) ? ch.cues : null;
    activeChapterParagraphs = activeChapterCues
      ? activeChapterCues.map((c) => String(c.text || "").trim()).filter(Boolean)
      : rawText.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
    if (audioDockOpen) refreshShadowingParaList();

    // If chapter has Chinese characters & HSK bridge isn't loaded yet, render immediately then enrich with HSK segmentation + Pinyin
    const needZhBridge = hasHanzi(rawText) && !(window.LP_DICT_HSK_BRIDGE && window.LP_DICT_HSK_BRIDGE.zh);
    renderChapterContentDom();

    renderTocList();

    activeBook = (await DB.updateBook(activeBook.id, {
      currentChapter: activeChapterIdx,
      scrollPct: restoreScroll ? Number(activeBook.scrollPct || 0) : 0,
      lastReadAt: Date.now()
    })) || activeBook;

    if (readerPrefs.mode === "paged") {
      layoutPagedTrack(true);
      if (jumpToLastPage) {
        pagedIdx = Math.max(0, pagedTotal - 1);
      } else if (restoreScroll && activeBook.scrollPct > 0.02) {
        pagedIdx = Math.min(pagedTotal - 1, Math.round(activeBook.scrollPct * (pagedTotal - 1)));
      }
      const track = document.querySelector("#readerCanvas .lp-r-paged-track");
      if (track) track.style.transform = `translateX(${-pagedIdx * pagedStride}px)`;
    } else if (vp) {
      if (restoreScroll && activeBook.scrollPct > 0.02) {
        setTimeout(() => {
          const maxScroll = Math.max(0, vp.scrollHeight - vp.clientHeight);
          vp.scrollTop = Math.round(maxScroll * activeBook.scrollPct);
          updateReadingIndicators();
        }, 40);
      } else {
        vp.scrollTop = 0;
      }
    }

    updateReadingIndicators();

    if (needZhBridge) {
      const bookIdSnap = activeBook.id;
      const chSnap = activeChapterIdx;
      ensureHskBridgeForReader().then((ok) => {
        if (!ok || !activeBook || activeBook.id !== bookIdSnap || activeChapterIdx !== chSnap || !isReaderOpen()) return;
        const keepTop = vp ? vp.scrollTop : 0;
        renderChapterContentDom();
        if (readerPrefs.mode === "paged") layoutPagedTrack(false);
        else if (vp) vp.scrollTop = keepTop;
      });
    }
  }

  function closeReader() {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    activeBook = null;
    stopChapterTts();
    releaseBookAudioObjectUrl();
    setChromeVisible(false);
    setAaOpen(false);
    setTocOpen(false);
    setVocabOpen(false);
    setAudioDockOpen(false);
    getEl("readerView").classList.add("hidden");
    document.body.classList.remove("lp-reading-active");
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

  // Open Dictionary for a tapped word in the book (without toggling reader chrome!)
  function openDictForWordToken(tokEl) {
    const dict = window.LPDict || window.S4Dict;
    if (!dict || !tokEl || !activeBook) return;
    const word = tokEl.getAttribute("data-dict-word") || tokEl.textContent || "";
    const lang = tokEl.getAttribute("data-dict-lang") || (hasHanzi(word) ? "zh" : "en");
    const pIdx = Number(tokEl.getAttribute("data-pidx") || 0);
    const off = Number(tokEl.getAttribute("data-off") || 0);
    const paraText = activeChapterParagraphs[pIdx] || "";
    const contextSentence = extractSentenceAt(paraText, off);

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

  // Single-Tap Handler on Full-Screen Reading Surface
  function onReaderViewportClick(ev) {
    if (!isReaderOpen()) return;
    // Ignore if user dragged to highlight/select text
    const sel = window.getSelection && window.getSelection();
    if (sel && String(sel.toString() || "").trim().length > 0) return;

    // 1. If a drawer/popover is open, first tap closes it cleanly
    if (aaOpen) {
      setAaOpen(false);
      setChromeVisible(false);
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

    // 2. If user tapped a word token AND chrome is hidden -> open Dictionary immediately!
    const wordTok = ev.target.closest(".lp-word-tok");
    if (wordTok && !chromeVisible) {
      openDictForWordToken(wordTok);
      return;
    }

    // 3. Ignore clicks on buttons/links/inputs inside reading area
    if (ev.target.closest("button, a, input, select, .lp-r-end-nav")) {
      return;
    }

    // 4. Paged mode: 3-zone Kindle/Apple Books tap when chrome is hidden
    if (readerPrefs.mode === "paged" && !chromeVisible) {
      const rect = getEl("readerViewport").getBoundingClientRect();
      const relX = (ev.clientX - rect.left) / Math.max(1, rect.width);
      if (relX <= 0.22) {
        goPageOrChapter(-1);
        return;
      }
      if (relX >= 0.78) {
        goPageOrChapter(1);
        return;
      }
    }

    // 5. Single tap on blank margin/whitespace/chrome-open toggles Top & Bottom chrome
    setChromeVisible(!chromeVisible);
  }

  // ---------------------------------------------------------------------------
  // Add Book Modal (Upload File or Paste Text + Auto/Manual Language Detection)
  // ---------------------------------------------------------------------------
  function showAddError(msg) {
    const el = getEl("addBookError");
    if (!el) return;
    if (!msg) { el.classList.add("hidden"); el.textContent = ""; return; }
    el.textContent = msg;
    el.classList.remove("hidden");
  }

  function showDetectPreview(profile, chapterCount) {
    const box = getEl("detectPreviewBox");
    const badge = getEl("detectBadgeText");
    const sub = getEl("detectStatsText");
    if (!box || !profile) return;
    box.classList.remove("hidden");
    badge.textContent = profile.levelBadge || COURSE_LABELS[profile.detectedCourse] || "Tiếng Anh";
    const st = profile.stats || {};
    sub.textContent = `Đã tách thành ${chapterCount || 1} chương/phần • Chữ Hán: ${st.cjkCount || 0} • Từ Latin: ${st.enCount || 0} (bạn có thể đổi khóa học thủ công bên dưới).`;
  }

  function openAddModal() {
    pendingParsedFile = null;
    activeAddTab = "file";
    showAddError("");
    getEl("bookFileInput").value = "";
    const audioInp = getEl("bookAudioInput");
    if (audioInp) audioInp.value = "";
    getEl("pasteContentInput").value = "";
    getEl("bookTitleInput").value = "";
    getEl("bookAuthorInput").value = "";
    getEl("bookCourseSelect").value = "auto";
    getEl("detectPreviewBox").classList.add("hidden");
    getEl("fileParseStatus").classList.add("hidden");
    switchAddTab("file");
    getEl("addBookModal").classList.remove("hidden");
  }

  function closeAddModal() {
    getEl("addBookModal").classList.add("hidden");
  }

  function switchAddTab(tabName) {
    activeAddTab = tabName;
    document.querySelectorAll("[data-add-tab]").forEach((b) => {
      b.classList.toggle("active", b.dataset.addTab === tabName);
    });
    getEl("addTabFile").classList.toggle("hidden", tabName !== "file");
    getEl("addTabPaste").classList.toggle("hidden", tabName !== "paste");
    showAddError("");
  }

  async function handleFileSelected(file) {
    if (!file) return;
    showAddError("");
    const statusEl = getEl("fileParseStatus");
    statusEl.classList.remove("hidden");
    statusEl.textContent = "Đang đọc và phân tích tệp " + file.name + "...";
    pendingParsedFile = null;
    try {
      const parsed = await Parsers.parseUploadedFile(file, (cur, total) => {
        statusEl.textContent = `Đang trích xuất PDF trang ${cur}/${total}...`;
      });
      pendingParsedFile = parsed;
      statusEl.textContent = `Đã đọc xong "${file.name}" (${parsed.chapters.length} chương/phần).`;
      if (!getEl("bookTitleInput").value.trim()) getEl("bookTitleInput").value = parsed.title;
      if (!getEl("bookAuthorInput").value.trim() && parsed.author) getEl("bookAuthorInput").value = parsed.author;
      showDetectPreview(parsed, parsed.chapters.length);
    } catch (e) {
      statusEl.classList.add("hidden");
      showAddError((e && e.message) ? e.message : "Không thể đọc tệp này.");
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
      showDetectPreview(parsed, parsed.chapters.length);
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
      payload = Object.assign({}, pendingParsedFile);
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
      const saved = await DB.saveBookWithChapters({
        title: finalTitle,
        author: authorInp || payload.author || "",
        format: payload.format || "txt",
        sourceNote: "Tài liệu cá nhân (Lưu trên máy)",
        isSample: false,
        coverColor: COVER_PALETTES[finalCourse] || COVER_PALETTES.ielts,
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
      }, payload.chapters);
      closeAddModal();
      await refreshShelf();
      await openBook(saved.id);
    } catch (e) {
      showAddError((e && e.message) ? e.message : "Không thể lưu tài liệu lên máy.");
    } finally {
      btn.disabled = false;
      btn.textContent = "Lưu vào Tủ Sách";
    }
  }

  // ---------------------------------------------------------------------------
  // Event Binding & Boot
  // ---------------------------------------------------------------------------
  function bindEvents() {
    // Shelf events
    getEl("btnOpenAddModal").onclick = openAddModal;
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
      const act = btn.dataset.act;
      const id = btn.dataset.id;
      if (act === "open") {
        await openBook(id);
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
      touchStartX = ev.touches[0].clientX;
      touchStartY = ev.touches[0].clientY;
    }, { passive: true });

    vp.addEventListener("touchend", (ev) => {
      if (readerPrefs.mode !== "paged" || !ev.changedTouches || !ev.changedTouches[0]) return;
      const dx = ev.changedTouches[0].clientX - touchStartX;
      const dy = ev.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        goPageOrChapter(dx < 0 ? 1 : -1);
      }
    }, { passive: true });

    getEl("btnBackShelf").onclick = closeReader;
    getEl("btnOpenToc").onclick = () => setTocOpen(true);
    getEl("btnCloseToc").onclick = () => setTocOpen(false);
    getEl("readerTocBackdrop").onclick = () => setTocOpen(false);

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
      setTocOpen(false);
      setChromeVisible(false);
      await renderActiveChapter(false, false);
    });

    getEl("btnToggleAa").onclick = () => setAaOpen(!aaOpen);
    getEl("btnToggleFullscreen").onclick = toggleBrowserFullscreen;

    getEl("btnPrevChapter").onclick = () => goPageOrChapter(-1);
    getEl("btnNextChapter").onclick = () => goPageOrChapter(1);
    getEl("btnEndPrev").onclick = () => goPageOrChapter(-1);
    getEl("btnEndNext").onclick = () => goPageOrChapter(1);

    getEl("readerChapterScrubber").addEventListener("change", async (ev) => {
      activeChapterIdx = Number(ev.target.value || 0);
      await renderActiveChapter(false, false);
    });

    // Aa Appearance Popover controls
    getEl("readerPaperRow").addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-paper]");
      if (!b) return;
      readerPrefs.paper = b.dataset.paper;
      applyReaderPrefs();
      savePrefs();
    });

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

    getEl("readerModeRow").addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-read-mode]");
      if (!b) return;
      readerPrefs.mode = b.dataset.readMode;
      applyReaderPrefs();
      savePrefs();
    });

    getEl("readerLineHeightRow").addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-lh]");
      if (!b) return;
      readerPrefs.lineHeight = Number(b.dataset.lh || 1.9);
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
    });

    getEl("readerCourseSelect").onchange = async (ev) => {
      if (!activeBook) return;
      const nextCourse = ev.target.value;
      activeBook = (await DB.updateBook(activeBook.id, {
        course: nextCourse,
        langMode: nextCourse,
        coverColor: COVER_PALETTES[nextCourse] || activeBook.coverColor,
        levelBadge: (COURSE_LABELS[nextCourse] || nextCourse) + " (Chọn thủ công)"
      })) || activeBook;
      updateReaderCourseBadge();
      applyReaderPrefs();
    };

    // Step 4: Audio Dock, A-B Loop, SRT Cue Jump & Whisper Shadowing Events
    getEl("btnToggleAudioDock").onclick = () => setAudioDockOpen(!audioDockOpen);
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
      activeBook = (await DB.saveBookAudio(activeBook.id, f, f.name)) || activeBook;
      await loadBookAudioForReader(activeBook.id);
    };
    getEl("btnRemoveBookAudio").onclick = async () => {
      if (!activeBook) return;
      activeBook = (await DB.removeBookAudio(activeBook.id)) || activeBook;
      await loadBookAudioForReader(activeBook.id);
    };

    getEl("btnChapterTts").onclick = () => {
      if (ttsPlaying) {
        stopChapterTts();
        return;
      }
      const chunks = splitTtsChunks(activeChapterParagraphs.join(" ").slice(0, 6000));
      if (!chunks.length) return;
      ttsPlaying = true;
      const mySid = ++ttsSessionId;
      getEl("btnChapterTts").textContent = "Dừng đọc TTS";
      speakChapterQueue(chunks, 0, mySid);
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
    audioEl.addEventListener("timeupdate", () => {
      const t = Number(audioEl.currentTime || 0);
      if (abPointA !== null && abPointB !== null && t >= abPointB) {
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
    });

    seekEl.addEventListener("input", () => {
      if (audioEl && audioEl.src) audioEl.currentTime = Number(seekEl.value || 0);
    });
    playPauseBtn.onclick = () => {
      if (!audioEl || !audioEl.src) return;
      if (audioEl.paused) audioEl.play().catch(() => {});
      else audioEl.pause();
    };
    getEl("btnAudioBack5").onclick = () => { if (audioEl && audioEl.src) audioEl.currentTime = Math.max(0, audioEl.currentTime - 5); };
    getEl("btnAudioFwd5").onclick = () => { if (audioEl && audioEl.src) audioEl.currentTime = Math.min(audioEl.duration || 99999, audioEl.currentTime + 5); };
    getEl("btnAudioRate").onclick = () => {
      audioRateIdx = (audioRateIdx + 1) % AUDIO_RATES.length;
      const r = AUDIO_RATES[audioRateIdx];
      if (audioEl) audioEl.playbackRate = r;
      getEl("btnAudioRate").textContent = r.toFixed(2).replace(/\.00$/, ".0").replace(/0$/, "") + "×";
    };
    getEl("btnAudioAbLoop").onclick = () => {
      if (!audioEl || !audioEl.src) return;
      const t = Number(audioEl.currentTime || 0);
      if (abPointA === null) {
        abPointA = t;
      } else if (abPointB === null) {
        if (t > abPointA + 0.4) {
          abPointB = t;
          audioEl.currentTime = abPointA;
        } else {
          abPointB = abPointA + 5;
          audioEl.currentTime = abPointA;
        }
      } else {
        abPointA = null;
        abPointB = null;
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
      if (audioEl && audioEl.src) {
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
      if (!getEl("addBookModal").classList.contains("hidden")) {
        if (ev.key === "Escape") closeAddModal();
        return;
      }
      if (!isReaderOpen()) return;
      if (ev.target && /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;

      if (ev.key === "Escape") {
        if (tocOpen) setTocOpen(false);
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
    window.addEventListener("resize", () => {
      if (!isReaderOpen() || readerPrefs.mode !== "paged") return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => layoutPagedTrack(false), 140);
    });
  }

  async function boot() {
    bindEvents();
    applyReaderPrefs();
    await seedStarterSamples(false);
    await refreshShelf();
    try {
      const params = new URLSearchParams(location.search);
      const bookId = params.get("book");
      if (bookId) await openBook(bookId);
    } catch (e) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
