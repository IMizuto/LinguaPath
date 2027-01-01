/**
 * LinguaPath — Unified Language-First Vocabulary Hub Engine (lp-vocab-hub-engine.js)
 * - Drives /vocab/index.html for EN (IELTS Core, TOEIC, Speaking Vocab, Library EN)
 *   and ZH (HSK 1–6 & 3.0 Modern, Library ZH).
 * - Preserves 100% of legacy SRS keys via LPVocabStore.
 * - Integrates LPVocabSynonyms (Quiz distractors, Match disambiguation, Cloze soft hints, Contrast card + Hold).
 * - Zero audio overlap (registered stopper + token check after play()), lazy HanziWriter & HSK Shooter for ZH.
 * - Zero emoji (inline SVG only).
 */
(function (global) {
  "use strict";

  const BASE_PREFIX = "../";
  const LIST_PAGE_SIZE = 40;
  const MODES = [
    { id: "smart", label: "Học", icon: "zap" },
    { id: "flashcard", label: "Flashcard", icon: "layers" },
    { id: "quiz", label: "Trắc nghiệm", icon: "checkCircle" },
    { id: "listen", label: "Nghe", icon: "headphones" },
    { id: "match", label: "Ghép cặp", icon: "grid" },
    { id: "cloze", label: "Điền từ", icon: "edit" },
    { id: "list", label: "Danh sách", icon: "list" }
  ];

  const DECK_ALIAS = {
    ielts: "ielts_core",
    ielts_core: "ielts_core",
    toeic: "toeic_core",
    toeic_core: "toeic_core",
    speaking: "ielts_speaking_vocab",
    ielts_speaking_vocab: "ielts_speaking_vocab",
    hsk: "hsk_core",
    hsk_core: "hsk_core",
    library: "library",
    library_en: "library_en",
    library_zh: "library_zh",
    all: "all"
  };

  const ICONS = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
    trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7"/>',
    camera: '<path d="M3 6h4l2-3h6l2 3h4v14H3z"/><circle cx="12" cy="13" r="4"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m4 18 5-5 3 3 4-5 5 6"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/>',
    list: '<line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/>',
    volume: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
    book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    pen: '<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    ban: '<circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>',
    refresh: '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    chart: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    sparkle: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
    headphones: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z"/><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3Z"/>',
    lightbulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>'
  };

  const SMART_STEP_NAMES = ["Làm quen", "Nhận diện", "Nghe & Nhớ", "Ghi nhớ sâu"];
  const SMART_STEP_INDEX = { flashcard: 0, quiz: 1, listen: 2, cloze: 3 };
  const LANG_SRS_KEYS = {
    en: ["s4_vocab_srs_v1", "lp_toeic_vocab_srs_v1", "lp_speaking_vocab_srs_v1", "lp_custom_vocab_srs_v1"],
    zh: ["lp_hsk_vocab_srs_v1", "lp_custom_vocab_srs_v1"]
  };
  const LANG_DAY_KEYS = {
    en: ["s4_vocab_days_v2", "lp_toeic_vocab_days_v1", "lp_speaking_vocab_days_v1", "lp_custom_vocab_days_v1"],
    zh: ["lp_hsk_vocab_days_v1", "lp_custom_vocab_days_v1"]
  };

  function svg(name, size) {
    const sz = size || 15;
    const body = ICONS[name] || "";
    return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeExampleHtml(s) {
    const raw = String(s == null ? "" : s);
    // Allow only bare <b>...</b> highlight tags from curated datasets; escape everything else
    const marked = raw
      .replace(/<b(?:\s+[^>]*)?>/gi, "\u0001B\u0002")
      .replace(/<\/b>/gi, "\u0001/B\u0002");
    return esc(marked)
      .replace(/\u0001B\u0002/g, "<b>")
      .replace(/\u0001\/B\u0002/g, "</b>");
  }

  function stripTags(s) {
    return String(s == null ? "" : s).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  const state = {
    lang: "en",
    deckId: "all",
    mode: "smart",
    dueOnly: false,
    levelFilter: "all",
    topicFilter: "all",
    listFilter: "all",
    listQuery: "",
    listPage: 1,
    prefs: { dailyNewLimit: 20, reviewCap: 100, queueOrder: "mix", autoAudio: true, accent: "uk" },
    loadedDeckIds: [],
    pool: [],
    loading: false,
    loadError: "",
    loadSeq: 0,
    // Session
    queue: [],
    cursor: 0,
    doneCount: 0,
    sessionTotal: 0,
    lastSmartWordId: "",
    cardSerial: 0,
    lastTapAt: 0,
    flipped: false,
    quizOptions: [],
    quizAnswered: false,
    quizPickedId: "",
    quizDir: "mix",
    quizIsEnToVi: true,
    listenSub: "choice",
    clozeAnswered: false,
    clozeCorrect: false,
    clozeLocked: false,
    clozeHadWrong: false,
    clozeWrongWaiting: false,
    clozeHint: "",
    clozeInput: "",
    clozeAnswers: [],
    matchBatch: null,
    matchSelected: null,
    matchMatchedIds: new Set(),
    matchWrongPair: null,
    matchOffset: 0,
    contrastHeld: false,
    // Classic UI stats panel & calendar
    panel: "",
    calMonthOffset: 0,
    // Audio
    activeAudio: null,
    audioToken: 0,
    autoPlayTimer: null,
    autoAdvanceTimer: null,
    // Hanzi modal
    hwWord: "",
    hwChars: [],
    hwIdx: 0,
    hwWriter: null,
    hwStrokeCache: {}
  };

  function el(id) { return document.getElementById(id); }

  function store() { return global.LPVocabStore; }
  function customApi() { return global.LPVocabCustom; }
  function syn() { return global.LPVocabSynonyms; }
  function deckCourse(deckId) {
    if (deckId === "ielts_core" || deckId === "ielts_speaking_vocab") return "ielts";
    if (deckId === "toeic_core") return "toeic";
    if (deckId === "hsk_core") return "hsk";
    return "";
  }
  function synOpts(w, extra) {
    return Object.assign({
      lang: (w && w.lang) || state.lang,
      course: deckCourse(w && w.deckId),
      collocationsMap: global.LINGUAPATH_VOCAB_COLLOCATIONS || {}
    }, extra || {});
  }

  let toastTimer;
  function showToast(msg, kind) {
    const toast = el("lpVocabToast");
    clearTimeout(toastTimer);
    toast.textContent = msg;
    toast.classList.toggle("is-error", kind === "error");
    toast.hidden = false;
    toastTimer = setTimeout(function () { toast.hidden = true; }, kind === "error" ? 5000 : 2800);
  }

  function language(id) {
    return store().getLanguages().find(function (lang) { return lang.id === id; });
  }

  function customDecks() { return store().getCustomDecks(state.lang); }
  function deckMeta(id) { return store().getDeckMeta(id) || customDecks().find(d => d.id === id); }
  function isCustomWord(w) { return Boolean(w && !store().getDeckMeta(w.deckId)); }
  function safeColor(value) { return /^#[0-9a-f]{6}$/i.test(value) ? value : "#0d9488"; }

  /* -------------------- Audio Management (Zero Overlap) -------------------- */

  function stopLocalAudio() {
    state.audioToken++;
    if (state.autoPlayTimer) { clearTimeout(state.autoPlayTimer); state.autoPlayTimer = null; }
    if (state.activeAudio) {
      try { state.activeAudio.pause(); state.activeAudio.currentTime = 0; } catch (e) {}
      state.activeAudio = null;
    }
    try {
      if (global.speechSynthesis) global.speechSynthesis.cancel();
    } catch (e) {}
  }

  function stopVocabAudio() {
    stopLocalAudio();
    if (global.S4UI && typeof global.S4UI.stopAllAudio === "function") {
      global.S4UI.stopAllAudio(stopLocalAudio);
    }
    if (global.HskTTS && typeof global.HskTTS.stop === "function") {
      try { global.HskTTS.stop(); } catch (e) {}
    }
  }

  function cancelAutoAdvance() {
    if (state.autoAdvanceTimer) {
      clearTimeout(state.autoAdvanceTimer);
      state.autoAdvanceTimer = null;
    }
  }

  function shouldAutoPlayActiveStep() {
    const step = activeStepMode();
    if (step === "list" || step === "match" || step === "cloze") return false;
    if (step === "quiz" && state.quizIsEnToVi === false) return false;
    return true;
  }

  function scheduleAutoPlay(word, force) {
    if (!word || !state.prefs.autoAudio) return;
    if (!force && !shouldAutoPlayActiveStep()) return;
    if (state.autoPlayTimer) clearTimeout(state.autoPlayTimer);
    state.autoPlayTimer = setTimeout(function () {
      state.autoPlayTimer = null;
      speakWord(word);
    }, 180);
  }

  async function ensureHskTtsLoaded() {
    if (global.HskTTS && typeof global.HskTTS.speak === "function") return true;
    try {
      await store().loadScriptOnce(BASE_PREFIX + "hsk/hsk-tts.js?v=3");
      return Boolean(global.HskTTS && typeof global.HskTTS.speak === "function");
    } catch (e) {
      return false;
    }
  }

  async function speakWord(word, accentOverride) {
    if (!word || !word.word) return;
    stopVocabAudio();
    const myToken = state.audioToken;

    if (word.lang === "zh") {
      const ok = await ensureHskTtsLoaded();
      if (myToken !== state.audioToken) return;
      if (ok) {
        try { global.HskTTS.speak(word.word, { pinyin: word.pinyin || "" }); } catch (e) {}
        return;
      }
      try {
        if (global.speechSynthesis) {
          const u = new SpeechSynthesisUtterance(word.word);
          u.lang = "zh-CN";
          u.rate = 0.88;
          global.speechSynthesis.speak(u);
        }
      } catch (e) {}
      return;
    }

    if (word.lang !== "en") {
      try {
        const u = new SpeechSynthesisUtterance(word.word);
        u.lang = language(word.lang)?.ttsLocale || word.lang;
        global.speechSynthesis.speak(u);
      } catch (e) {
        showToast("Thiết bị chưa hỗ trợ đọc ngôn ngữ này.", "error");
      }
      return;
    }

    const accent = accentOverride || state.prefs.accent || "uk";
    const src = accent === "us"
      ? (word.localUsAudio || word.localUkAudio || "")
      : (word.localUkAudio || word.localUsAudio || "");

    if (src) {
      try {
        const audio = new Audio(src);
        state.activeAudio = audio;
        audio.onended = function () {
          if (state.activeAudio === audio) state.activeAudio = null;
        };
        await audio.play();
        if (myToken !== state.audioToken) {
          try { audio.pause(); audio.currentTime = 0; } catch (e) {}
          if (state.activeAudio === audio) state.activeAudio = null;
        }
        return;
      } catch (e) {
        if (myToken !== state.audioToken) return;
        state.activeAudio = null;
      }
    }

    if (myToken !== state.audioToken) return;
    if (global.S4UI && typeof global.S4UI.speakEnglish === "function") {
      global.S4UI.speakEnglish(word.word, { lang: accent === "us" ? "en-US" : "en-GB" });
    } else if (global.speechSynthesis) {
      try {
        const u = new SpeechSynthesisUtterance(word.word);
        u.lang = accent === "us" ? "en-US" : "en-GB";
        global.speechSynthesis.speak(u);
      } catch (e) {}
    }
  }

  /* -------------------- Theme & URL Sync -------------------- */

  function syncThemeButton() {
    const btn = el("btnThemeToggle");
    if (!btn) return;
    const isDark = document.documentElement.classList.contains("dark");
    if (global.S4UI && typeof global.S4UI.renderThemeButton === "function") {
      global.S4UI.renderThemeButton(btn, isDark);
      return;
    }
    btn.innerHTML = isDark
      ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>'
      : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  }

  function toggleTheme() {
    if (typeof global.toggleDarkModeOnly === "function") {
      global.toggleDarkModeOnly();
      syncThemeButton();
      return;
    }
    const isDark = document.documentElement.classList.contains("dark");
    const next = !isDark;
    document.documentElement.classList.toggle("dark", next);
    if (document.body) document.body.classList.toggle("dark", next);
    try {
      localStorage.setItem("s4_vocab_dark", next ? "1" : "0");
      localStorage.setItem("s4_theme_mode", next ? "dark" : "light");
    } catch (e) {}
    const mt = el("metaThemeColor");
    if (mt) mt.setAttribute("content", next ? "#0d1813" : "#efe8d5");
    syncThemeButton();
  }

  function syncUrl() {
    try {
      const p = new URLSearchParams();
      p.set("lang", state.lang);
      if (state.deckId && state.deckId !== "all") p.set("deck", state.deckId);
      if (state.dueOnly) p.set("filter", "due");
      else if (state.mode && state.mode !== "smart") p.set("mode", state.mode);
      history.replaceState(null, "", "?" + p.toString());
    } catch (e) {}
  }

  function applyCourseAccent() {
    document.documentElement.setAttribute("data-course", state.lang === "zh" ? "hsk" : "ielts");
  }

  /* -------------------- Scope & Deck Loading -------------------- */

  function getScopedWords() {
    return state.pool.filter(function (w) {
      if (!w) return false;
      if (state.levelFilter !== "all" && String(w.level) !== String(state.levelFilter)) return false;
      if (state.topicFilter !== "all" && w.topic !== state.topicFilter) return false;
      return true;
    });
  }

  function currentDeckTitle() {
    if (state.deckId === "all") {
      return (state.dueOnly ? "Ôn từ đến hạn — " : "Kho Từ Vựng ") + language(state.lang).name;
    }
    const meta = deckMeta(state.deckId);
    return meta ? meta.title : "Bộ từ vựng";
  }

  function refreshSidebarFilters() {
    const lvSel = el("levelSelect");
    const tpSel = el("topicSelect");
    if (!lvSel || !tpSel) return;

    const lvSet = new Set();
    state.pool.forEach(function (w) {
      if (w.level !== null && w.level !== undefined && w.level !== "" && w.level !== 0) lvSet.add(String(w.level));
    });
    const levels = Array.from(lvSet).sort(function (a, b) {
      if (a === "3m") return 1;
      if (b === "3m") return -1;
      return Number(a) - Number(b);
    });
    if (levels.length > 1) {
      lvSel.style.display = "";
      const labelPrefix = state.lang === "zh" ? "HSK " : "Chặng ";
      lvSel.innerHTML = '<option value="all">Tất cả cấp độ</option>' + levels.map(function (lv) {
        const lbl = lv === "3m" ? "HSK 3.0 Hiện đại" : (labelPrefix + lv);
        return '<option value="' + esc(lv) + '"' + (String(state.levelFilter) === lv ? " selected" : "") + '>' + esc(lbl) + '</option>';
      }).join("");
    } else {
      lvSel.style.display = "none";
      state.levelFilter = "all";
    }

    const topicSet = new Set();
    state.pool.forEach(function (w) {
      if (state.levelFilter !== "all" && String(w.level) !== String(state.levelFilter)) return;
      if (w.topic) topicSet.add(w.topic);
    });
    const topics = Array.from(topicSet);
    if (topics.length > 1) {
      tpSel.style.display = "";
      tpSel.innerHTML = '<option value="all">Tất cả chủ đề (' + topics.length + ')</option>' + topics.map(function (tp) {
        return '<option value="' + esc(tp) + '"' + (state.topicFilter === tp ? " selected" : "") + '>' + esc(tp) + '</option>';
      }).join("");
    } else {
      tpSel.style.display = "none";
      state.topicFilter = "all";
    }
  }

  function iconAction(attr, id, label, icon) {
    return '<button type="button" class="icon-btn' + (icon === "trash" ? " is-danger" : "") +
      '" ' + attr + '="' + esc(id) + '" aria-label="' + esc(label) + '" title="' + esc(label) + '">' + svg(icon, 16) + '</button>';
  }

  function dueBadge(n) {
    return '<span class="due-badge' + (n > 0 ? "" : " is-zero") + '">' + esc(n) + '</span>';
  }

  function renderDeckCard(d) {
    const ds = store().computeDeckStats(d.id);
    const pct = ds.totalCatalog ? Math.min(100, Math.round(ds.learned / ds.totalCatalog * 100)) : 0;
    const card = '<button type="button" class="deck-card' + (state.deckId === d.id ? " active" : "") +
      '" style="--deck-accent:' + esc(safeColor(d.accent)) + '" data-deck="' + esc(d.id) + '">' +
      '<div class="deck-top"><span class="deck-name">' + esc(d.title) + '</span>' + dueBadge(ds.due) + '</div>' +
      '<div class="deck-tag">' + esc(d.isCustom ? d.description : d.tag) + '</div>' +
      '<div class="deck-meta"><span>' + ds.learned.toLocaleString("en-US") + '/' + ds.totalCatalog.toLocaleString("en-US") + ' từ (' + pct + '%)</span>' +
      (ds.due ? '<span style="color:var(--danger)">' + ds.due + ' đến hạn</span>' : '<span>Ổn định</span>') + '</div>' +
      '<div class="deck-bar"><div class="deck-bar-fill" style="width:' + pct + '%"></div></div></button>';
    if (!d.isCustom) return card;
    return '<div class="deck-entry">' + card + '<div class="deck-actions">' +
      iconAction("data-deck-edit", d.id, "Sửa bộ từ", "edit") +
      iconAction("data-deck-export", d.id, "Xuất CSV", "download") +
      iconAction("data-deck-delete", d.id, "Xóa bộ từ", "trash") + '</div></div>';
  }

  function renderSidebar() {
    const languages = store().getLanguages();
    const stats = new Map(languages.map(l => [l.id, store().computeLanguageStats(l.id)]));
    if (!stats.has(state.lang)) {
      switchLanguage("en");
      return;
    }
    const active = stats.get(state.lang);
    const lang = languages.find(l => l.id === state.lang);
    el("langSwitch").innerHTML = languages.map(function (l) {
      const selected = state.lang === l.id;
      return '<button type="button" aria-pressed="' + selected + '" class="lang-pill' + (selected ? " active" : "") +
        '" data-lang="' + esc(l.id) + '"><span>' + esc(l.name) + '</span>' + dueBadge(stats.get(l.id).due) + '</button>';
    }).join("") + '<button type="button" id="btnAddLang" class="lang-pill" aria-label="Thêm ngôn ngữ khác">' + svg("plus", 18) + '</button>';

    el("sumDue").textContent = active.due.toLocaleString("en-US");
    el("sumLearned").textContent = active.learned.toLocaleString("en-US");
    el("sumMastered").textContent = active.mastered.toLocaleString("en-US");
    el("btnReviewDueText").textContent = active.due ? "Ôn " + active.due.toLocaleString("en-US") + " từ đến hạn" : "Không có từ đến hạn";

    const decks = store().getBuiltInDecks(state.lang);
    const personal = customDecks();
    el("deckCountLabel").textContent = (decks.length + personal.length) + " bộ";
    el("deckList").innerHTML = '<button type="button" class="deck-card' + (state.deckId === "all" ? " active" : "") +
      '" style="--deck-accent:var(--lg-accent,var(--primary))" data-deck="all">' +
      '<div class="deck-top"><span class="deck-name">Tất cả ' + esc(lang.name) + '</span>' + dueBadge(active.due) + '</div>' +
      '<div class="deck-tag">Gom toàn bộ bộ từ cùng ngôn ngữ</div>' +
      '<div class="deck-meta"><span>Đã học: ' + active.learned.toLocaleString("en-US") + '</span><span>' +
      active.totalCatalog.toLocaleString("en-US") + ' từ</span></div></button>' + decks.map(renderDeckCard).join("") +
      '<div class="deck-personal"><div class="sb-sec-title">Bộ từ cá nhân</div><div class="deck-actions">' +
      '<button type="button" class="lp-btn is-sm" id="btnCreateDeck">' + svg("plus") + 'Tạo bộ</button>' +
      '<button type="button" class="lp-btn is-sm" id="btnSidebarAdd">' + svg("plus") + 'Thêm từ</button></div></div>' +
      personal.map(renderDeckCard).join("");

    let note = "Dùng giọng đọc " + (lang.ttsLocale || lang.name) + " trên thiết bị.";
    if (state.lang === "en") {
      const lis = active.byDeck.ielts_listening;
      const rd = active.byDeck.ielts_reading;
      note = "Tổng tiến độ gồm cả Listening (" + lis.learned + " đã học, " + lis.due + " đến hạn) và Reading (" +
        rd.learned + " đã học, " + rd.due + " đến hạn).";
    } else if (state.lang === "zh") {
      note = "Giữ nguyên tiến độ HSK 1–6, HSK 3.0 và Tủ Sách Trung.";
    }
    el("auxNote").textContent = note + " Bộ từ cá nhân được lưu trên thiết bị. Đồng bộ mã hóa đầu cuối (E2EE) cho bộ cá nhân sẽ có sau.";
    const sbMore = el("sidebarLoadMore");
    if (sbMore) {
      sbMore.innerHTML = renderLoadMoreDecksStrip();
      sbMore.querySelectorAll("[data-append-deck]").forEach(function (b) {
        b.addEventListener("click", function () {
          appendDeckIntoPool(b.getAttribute("data-append-deck"));
        });
      });
    }
    renderStats();
  }

  function closeModeMenu() {
    el("modeDdMenu")?.classList.remove("open");
    el("modeDdBtn")?.setAttribute("aria-expanded", "false");
  }

  function renderModeBar() {
    const bar = el("modeBar");
    const ddMenu = el("modeDdMenu");
    const ddLabel = el("modeDdLabel");
    if (bar) {
      let html = MODES.map(function (m) {
        return '<button type="button" class="mode-pill' + (state.mode === m.id ? " active" : "") + '" data-mode="' + m.id + '">' +
          svg(m.icon, 14) + '<span>' + esc(m.label) + '</span></button>';
      }).join("");
      if (state.lang === "zh") {
        html += '<button type="button" class="mode-pill is-shooter" id="btnOpenShooter">' + svg("target", 14) + '<span>HSK Shooter</span></button>';
      }
      bar.innerHTML = html;
      bar.querySelectorAll("[data-mode]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          switchMode(btn.getAttribute("data-mode"));
        });
      });
      const shooterBtn = el("btnOpenShooter");
      if (shooterBtn) shooterBtn.addEventListener("click", openHskShooter);
    }

    const activeMode = MODES.find(function (m) { return m.id === state.mode; }) || MODES[0];
    if (ddLabel) ddLabel.innerHTML = svg(activeMode.icon, 14) + '<span>' + esc(activeMode.label) + '</span>';
    if (ddMenu) {
      let mHtml = MODES.map(function (m) {
        const isAct = state.mode === m.id;
        return '<button type="button" role="menuitem" class="mode-dd-item' + (isAct ? " active" : "") + '" data-dd-mode="' + m.id + '">' +
          '<span>' + svg(m.icon, 15) + '<span>' + esc(m.label) + '</span></span>' +
          '<span class="dd-chk">' + (isAct ? svg("check", 14) : "") + '</span></button>';
      }).join("");
      if (state.lang === "zh") {
        mHtml += '<button type="button" role="menuitem" class="mode-dd-item is-shooter" id="btnDdShooter">' +
          '<span>' + svg("target", 15) + '<span>HSK Shooter</span></span><span class="dd-chk"></span></button>';
      }
      ddMenu.innerHTML = mHtml;
      ddMenu.querySelectorAll("[data-dd-mode]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          closeModeMenu();
          switchMode(btn.getAttribute("data-dd-mode"));
        });
      });
      const ddShooter = el("btnDdShooter");
      if (ddShooter) ddShooter.addEventListener("click", function () { closeModeMenu(); openHskShooter(); });
    }
  }

  function updateTopbarMeta() {
    const title = currentDeckTitle();
    try { document.title = title + " — LinguaPath"; } catch (e) {}
    const t = el("topbarTitle");
    const s = el("topbarSub");
    if (t) t.textContent = title;
    if (s) {
      if (state.loading) s.textContent = "Đang nạp dữ liệu...";
      else {
        const scoped = getScopedWords();
        s.textContent = scoped.length.toLocaleString("en-US") + " từ trong phạm vi";
      }
    }
    renderStats();
  }

  /* -------------------- Classic Stats Strip & Collapsible Panels -------------------- */

  function syncScrollMode() {
    const isScroll = state.mode === "list" || Boolean(state.panel);
    document.body.classList.toggle("scroll-mode", isScroll);
    const wrap = el("stageWrap");
    if (wrap) wrap.classList.toggle("is-wide", state.mode === "list");
  }

  function readMergedDayCounts() {
    const keys = LANG_DAY_KEYS[state.lang] || ["lp_custom_vocab_days_v1"];
    const customMap = store() && typeof store().readCustomVocabMap === "function" ? store().readCustomVocabMap() : null;
    const byDate = {};
    keys.forEach(function (k) {
      const isCustom = k === "lp_custom_vocab_days_v1" && customMap;
      try {
        const raw = localStorage.getItem(k);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return;
        Object.keys(parsed).forEach(function (d) {
          const arr = parsed[d];
          if (!Array.isArray(arr) || !arr.length) return;
          for (let i = 0; i < arr.length; i++) {
            const id = arr[i];
            if (isCustom) {
              const rec = customMap[id];
              if (!rec || String(rec.lang || "").toLowerCase() !== state.lang) continue;
            }
            if (!byDate[d]) byDate[d] = new Set();
            byDate[d].add(k + ":" + id);
          }
        });
      } catch (e) {}
    });
    const out = {};
    Object.keys(byDate).forEach(function (d) { out[d] = byDate[d].size; });
    return out;
  }

  function computeStreak(dayCounts) {
    const now = new Date();
    const fmt = function (dt) {
      return dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
    };
    let streak = 0;
    const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (!dayCounts[fmt(cursor)]) cursor.setDate(cursor.getDate() - 1);
    while (dayCounts[fmt(cursor)]) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
      if (streak > 3650) break;
    }
    return streak;
  }

  function renderCalendarHtml() {
    const counts = readMergedDayCounts();
    const now = new Date();
    const view = new Date(now.getFullYear(), now.getMonth() + state.calMonthOffset, 1);
    const year = view.getFullYear();
    const month = view.getMonth();
    const todayStr = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
    const firstDow = (view.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const dows = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
    let cells = dows.map(function (d) { return '<div class="cal-dow">' + d + '</div>'; }).join("");
    for (let i = 0; i < firstDow; i++) cells += '<div></div>';
    let monthTotal = 0;
    let activeDays = 0;
    for (let day = 1; day <= daysInMonth; day++) {
      const ds = year + "-" + String(month + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");
      const n = counts[ds] || 0;
      monthTotal += n;
      if (n > 0) activeDays++;
      const lv = n >= 30 ? " lv4" : n >= 15 ? " lv3" : n >= 5 ? " lv2" : n >= 1 ? " lv1" : "";
      const todayCls = ds === todayStr ? " today" : "";
      cells += '<div class="cal-day' + lv + todayCls + '" title="' + ds + ': ' + n + ' từ">' + day + (n ? ('<span>' + n + '</span>') : '') + '</div>';
    }
    const streak = computeStreak(counts);
    const nextDisabled = state.calMonthOffset >= 0 ? " disabled" : "";
    return '<div class="cal-wrap">' +
      '<div class="cal-head">' +
        '<button type="button" class="stats-btn is-icon" data-cal="-1" aria-label="Tháng trước">' + svg("chevronLeft", 14) + '</button>' +
        '<span>Tháng ' + (month + 1) + '/' + year + '</span>' +
        '<button type="button" class="stats-btn is-icon" data-cal="1" aria-label="Tháng sau"' + nextDisabled + '>' + svg("chevronRight", 14) + '</button>' +
      '</div>' +
      '<div class="cal-grid">' + cells + '</div>' +
      '<div class="cal-foot">' +
        '<span><b>' + activeDays + '</b> ngày học</span>' +
        '<span><b>' + monthTotal.toLocaleString("en-US") + '</b> lượt</span>' +
        '<span>Chuỗi: <b>' + streak + '</b> ngày</span>' +
        '<span class="cal-legend"><span>Ít</span><i style="background:rgba(22,163,74,.30)"></i><i style="background:rgba(22,163,74,.55)"></i><i style="background:rgba(22,163,74,.78)"></i><i style="background:#15803d"></i><span>Nhiều</span></span>' +
      '</div></div>';
  }

  function renderInlineSettingsHtml() {
    const p = state.prefs || {};
    const qOrder = p.queueOrder || "mix";
    const accent = p.accent || "uk";
    const autoAudio = p.autoAudio !== false;
    return '<div class="v-settings-panel">' +
      '<label class="v-set-item"><span>Từ mới / ngày</span><input type="number" class="sb-select" id="psDailyNew" min="1" max="200" value="' + esc(p.dailyNewLimit || 20) + '"></label>' +
      '<label class="v-set-item"><span>Ôn tối đa / phiên</span><input type="number" class="sb-select" id="psReviewCap" min="5" max="500" value="' + esc(p.reviewCap || 100) + '"></label>' +
      '<label class="v-set-item"><span>Thứ tự</span><select class="sb-select" id="psQueueOrder">' +
        '<option value="mix"' + (qOrder === "mix" ? " selected" : "") + '>Xen kẽ</option>' +
        '<option value="due_first"' + (qOrder === "due_first" ? " selected" : "") + '>Ưu tiên ôn</option>' +
        '<option value="new_first"' + (qOrder === "new_first" ? " selected" : "") + '>Ưu tiên mới</option>' +
      '</select></label>' +
      '<label class="v-set-item"><span>Giọng tiếng Anh</span><select class="sb-select" id="psAccent">' +
        '<option value="uk"' + (accent === "uk" ? " selected" : "") + '>Anh - Anh (UK)</option>' +
        '<option value="us"' + (accent === "us" ? " selected" : "") + '>Anh - Mỹ (US)</option>' +
      '</select></label>' +
      '<label class="v-set-chk"><input type="checkbox" id="psAutoAudio"' + (autoAudio ? " checked" : "") + '><span>Tự phát âm khi chuyển từ</span></label>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end;grid-column:1 / -1;">' +
        '<button type="button" class="lp-btn is-primary is-sm" id="btnSaveInlineSettings">Lưu cài đặt</button>' +
      '</div></div>';
  }

  function mountOfflineAudioPanel() {
    const host = el("lpStatsOfflineHost");
    if (!host) return;
    const course = state.deckId === "ielts_core" ? "ielts" : (state.deckId === "toeic_core" ? "toeic" : (state.deckId === "hsk_core" ? "hsk" : ""));
    if (!course || !global.LinguaPathOffline || typeof global.LinguaPathOffline.mountAudioManager !== "function") {
      host.innerHTML = '<div class="aux-note">Bộ từ đang mở dùng giọng đọc thiết bị (TTS) nên không cần tải gói MP3. Chọn <b>IELTS Core</b>, <b>TOEIC</b> hoặc <b>HSK</b> để quản lý âm thanh offline.</div>';
      return;
    }
    global.LinguaPathOffline.mountAudioManager(host, {
      course: course,
      getTopicInfo: function () {
        if (!state.topicFilter || state.topicFilter === "all") return null;
        const ukSet = new Set();
        const usSet = new Set();
        const zhSet = new Set();
        getScopedWords().forEach(function (w) {
          if (!w) return;
          const ukSrc = w.localUkAudio || (w.audio && w.audio.uk) || "";
          const usSrc = w.localUsAudio || (w.audio && w.audio.us) || "";
          const zhSrc = (w.audio && w.audio.zh) || "";
          try {
            if (ukSrc) ukSet.add(new URL(ukSrc, location.href).href);
            if (usSrc) usSet.add(new URL(usSrc, location.href).href);
            if (zhSrc) zhSet.add(new URL(zhSrc, location.href).href);
          } catch (e) {}
        });
        if (!ukSet.size && !usSet.size && !zhSet.size) return null;
        return {
          key: state.topicFilter,
          label: state.topicFilter,
          ukUrls: Array.from(ukSet),
          usUrls: Array.from(usSet),
          zhUrls: Array.from(zhSet)
        };
      }
    });
  }

  function toggleStatsPanel(name) {
    state.panel = state.panel === name ? "" : name;
    syncScrollMode();
    renderStats();
  }

  function renderStats() {
    const host = el("statsHost");
    if (!host || !store()) return;
    syncScrollMode();
    const langStat = store().computeLanguageStats(state.lang);
    const todayCount = store().countNewLearnedToday(LANG_SRS_KEYS[state.lang] || ["lp_custom_vocab_srs_v1"], Date.now(), null, { lang: state.lang });
    const target = Number(state.prefs.dailyNewLimit) || 20;
    const totalPool = Math.max(langStat.totalCatalog || 0, langStat.learned || 0);
    const unseen = Math.max(0, totalPool - (langStat.learned || 0) - (langStat.ignored || 0));

    let panelHtml = "";
    if (state.panel === "stats") {
      panelHtml = '<div class="stats-grid">' +
        '<div><div class="stat-num" style="color:var(--lg-accent,var(--primary));">' + (langStat.learned || 0).toLocaleString("en-US") + '</div><div class="stat-label">Đã học</div></div>' +
        '<div><div class="stat-num" style="color:var(--danger);">' + (langStat.due || 0).toLocaleString("en-US") + '</div><div class="stat-label">Cần ôn</div></div>' +
        '<div><div class="stat-num" style="color:var(--success);">' + (langStat.mastered || 0).toLocaleString("en-US") + '</div><div class="stat-label">Nhớ kỹ</div></div>' +
        '<div><div class="stat-num" style="color:var(--warn);">' + (langStat.ignored || 0).toLocaleString("en-US") + '</div><div class="stat-label">Đã biết</div></div>' +
        '<div><div class="stat-num">' + unseen.toLocaleString("en-US") + '</div><div class="stat-label">Chưa học</div></div>' +
      '</div>';
    } else if (state.panel === "calendar") {
      panelHtml = '<div class="stats-panel">' + renderCalendarHtml() + '</div>';
    } else if (state.panel === "offline") {
      panelHtml = '<div class="stats-panel"><div class="stats-offline-host" id="lpStatsOfflineHost"></div></div>';
    } else if (state.panel === "settings") {
      panelHtml = '<div class="stats-panel">' + renderInlineSettingsHtml() + '</div>';
    }

    host.innerHTML = '<div class="stats-card">' +
      '<div class="stats-top">' +
        '<div class="stats-mini-inline">' +
          '<span class="quota-pill">' + svg("sparkle", 12) + ' <span class="v-stat-lbl">Hôm nay </span>' + todayCount + '/' + (target >= 9000 ? "∞" : target) + '</span>' +
          '<span class="v-chip">' + svg("book", 12) + '<span class="v-stat-lbl">Đã học: </span><span class="v-stat-short">Học </span><b style="color:var(--lg-accent,var(--primary));">' + (langStat.learned || 0).toLocaleString("en-US") + '</b></span>' +
          '<span class="v-chip">' + svg("refresh", 12) + '<span class="v-stat-lbl">Ôn: </span><span class="v-stat-short">Ôn </span><b style="color:var(--danger);">' + (langStat.due || 0).toLocaleString("en-US") + '</b></span>' +
        '</div>' +
        '<div class="stats-btns">' +
          '<button type="button" class="stats-btn' + (state.panel === "stats" ? " active" : "") + '" data-panel="stats" title="Thống kê chi tiết">' + svg("chart", 13) + '<span class="v-cal-lbl"> Chi tiết</span></button>' +
          '<button type="button" class="stats-btn' + (state.panel === "calendar" ? " active" : "") + '" data-panel="calendar" title="Lịch học theo ngày">' + svg("calendar", 13) + '<span class="v-cal-lbl"> Lịch</span></button>' +
          '<button type="button" class="stats-btn' + (state.panel === "offline" ? " active" : "") + '" data-panel="offline" title="Âm thanh offline">' + svg("download", 13) + '<span class="v-cal-lbl"> Âm thanh</span></button>' +
          '<button type="button" class="stats-btn is-icon' + (state.panel === "settings" ? " active" : "") + '" data-panel="settings" title="Cài đặt học từ" aria-label="Cài đặt học từ">' + svg("settings", 14) + '</button>' +
        '</div>' +
      '</div>' +
      panelHtml +
    '</div>';

    host.querySelectorAll("[data-panel]").forEach(function (b) {
      b.addEventListener("click", function () { toggleStatsPanel(b.getAttribute("data-panel")); });
    });
    host.querySelectorAll("[data-cal]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.calMonthOffset = Math.min(0, state.calMonthOffset + Number(b.getAttribute("data-cal")));
        renderStats();
      });
    });
    const saveInline = el("btnSaveInlineSettings");
    if (saveInline) {
      saveInline.addEventListener("click", function () {
        state.prefs = store().writePrefs({
          dailyNewLimit: Math.max(1, Math.min(200, Number(el("psDailyNew")?.value) || 20)),
          reviewCap: Math.max(5, Math.min(500, Number(el("psReviewCap")?.value) || 100)),
          queueOrder: el("psQueueOrder")?.value || "mix",
          accent: el("psAccent")?.value || "uk",
          autoAudio: Boolean(el("psAutoAudio")?.checked)
        });
        state.panel = "";
        showToast("Đã lưu cài đặt học từ.");
        buildSessionQueue();
        renderStats();
        renderStage();
      });
    }
    if (state.panel === "offline") mountOfflineAudioPanel();
  }

  function mergeStudyWords(words) {
    const unique = new Map();
    words.forEach(function (w) {
      const target = store().resolveWordSrsTarget(w);
      const key = JSON.stringify([target.srs, target.recordId]);
      const prev = unique.get(key);
      if (!prev || (prev.linkedRef && !w.linkedRef)) unique.set(key, w);
    });
    return Array.from(unique.values());
  }

  async function loadScopeData() {
    const seq = ++state.loadSeq;
    state.loading = true;
    state.loadError = "";
    stopVocabAudio();
    cancelAutoAdvance();
    updateTopbarMeta();
    renderStage();

    try {
      let targetDecks = [];
      if (state.deckId === "all") {
        if (state.lang === "zh") {
          targetDecks = ["hsk_core", "library_zh"];
        } else if (state.lang === "en") {
          if (state.dueOnly) {
            const st = store().computeLanguageStats("en");
            ["ielts_core", "toeic_core", "ielts_speaking_vocab", "library_en"].forEach(function (id) {
              if (st.byDeck[id] && st.byDeck[id].due > 0) targetDecks.push(id);
            });
          }
          if (!targetDecks.length) targetDecks = ["ielts_core", "library_en"];
        }
        targetDecks.push(...customDecks().map(d => d.id));
      } else {
        targetDecks = [state.deckId];
      }

      const merged = [];
      const loadedIds = [];
      for (let i = 0; i < targetDecks.length; i++) {
        const id = targetDecks[i];
        let res;
        try {
          res = await store().loadDeck(id, { basePrefix: BASE_PREFIX });
        } catch (err) {
          if (state.deckId !== "all" || !store().getDeckMeta(id) || !customDecks().length) throw err;
          continue;
        }
        if (seq !== state.loadSeq) return;
        loadedIds.push(id);
        (res.words || []).forEach(w => merged.push(w));
      }

      if (seq !== state.loadSeq) return;
      state.loadedDeckIds = loadedIds;
      state.pool = mergeStudyWords(merged);
      state.loading = false;
      refreshSidebarFilters();
      buildSessionQueue();
      renderSidebar();
      updateTopbarMeta();
      renderStage();
      if (state.mode !== "list" && state.mode !== "match" && currentWord()) {
        scheduleAutoPlay(currentWord());
      }
    } catch (err) {
      if (seq !== state.loadSeq) return;
      state.loading = false;
      state.loadError = String((err && err.message) || err || "Không thể nạp dữ liệu từ vựng.");
      updateTopbarMeta();
      renderStage();
    }
  }

  async function appendDeckIntoPool(deckId) {
    if (state.loadedDeckIds.includes(deckId)) return;
    const seq = ++state.loadSeq;
    state.loading = true;
    renderStage();
    try {
      const res = await store().loadDeck(deckId, { basePrefix: BASE_PREFIX });
      if (seq !== state.loadSeq) return;
      state.pool = mergeStudyWords(state.pool.concat(res.words || []));
      state.loadedDeckIds.push(deckId);
      state.loading = false;
      refreshSidebarFilters();
      buildSessionQueue();
      renderSidebar();
      updateTopbarMeta();
      renderStage();
    } catch (e) {
      if (seq !== state.loadSeq) return;
      state.loading = false;
      state.loadError = "Không nạp thêm được bộ từ: " + deckId;
      renderStage();
    }
  }

  /* -------------------- Session & Queue -------------------- */

  function rint(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function tapTooSoon() {
    const now = Date.now();
    if (now - state.lastTapAt < 350) return true;
    state.lastTapAt = now;
    return false;
  }

  function isListenChoiceStep(w) {
    if (state.mode === "smart") return Boolean(w && w._task === "listen_choice");
    return state.listenSub === "choice";
  }

  function scheduleDeferredAdvance(delayMs, serial, shouldCancelFn, onRun) {
    cancelAutoAdvance();
    const tick = function () {
      state.autoAdvanceTimer = null;
      if (serial !== state.cardSerial) return;
      if (typeof shouldCancelFn === "function" && shouldCancelFn()) return;
      if (global.S4Dict && typeof global.S4Dict.isOpen === "function" && global.S4Dict.isOpen()) {
        state.autoAdvanceTimer = setTimeout(tick, 450);
        return;
      }
      onRun();
    };
    state.autoAdvanceTimer = setTimeout(tick, delayMs);
  }

  function buildSessionQueue() {
    const scoped = getScopedWords();
    state.cursor = 0;
    state.doneCount = 0;
    state.sessionTotal = 0;
    state.lastSmartWordId = "";
    state.lastTapAt = 0;
    state.matchOffset = 0;
    resetCardState();

    if (state.mode === "list") {
      state.queue = scoped;
      return;
    }

    const qMode = state.dueOnly ? "due" : "mix";
    let built = store().buildStudyQueue(scoped, {
      mode: qMode,
      lang: state.lang,
      queueOrder: state.prefs.queueOrder,
      dailyNewLimit: state.prefs.dailyNewLimit,
      reviewCap: state.prefs.reviewCap
    });

    if (!built.length && !state.dueOnly && scoped.length) {
      built = scoped.slice(0, Math.min(20, scoped.length));
    }

    state.sessionTotal = built.length;
    state.queue = built.map(function (w) {
      const rec = store().getWordSrs(w);
      const isNew = !(typeof store().isLearnedRecord === "function"
        ? store().isLearnedRecord(rec)
        : (rec && !rec.ignored && (Number(rec.reps || 0) > 0 || rec.due || rec.lastReview)));
      const startStage = isNew ? 0 : 1;
      return Object.assign({}, w, {
        _isNew: isNew,
        _stage: startStage,
        _task: null,
        _lastTask: null,
        _mistakes: 0,
        _resume: null,
        _relearn: false,
        _lapsed: false
      });
    });

    if (state.mode === "match") {
      prepareMatchBatch();
    } else {
      if (state.mode === "smart" && state.queue.length) pickNextSmartItem(true);
      prepareActiveCardInteractive();
    }
  }

  function resetCardState() {
    state.cardSerial++;
    cancelAutoAdvance();
    state.flipped = false;
    state.quizOptions = [];
    state.quizAnswered = false;
    state.quizPickedId = "";
    state.quizIsEnToVi = true;
    state.clozeAnswered = false;
    state.clozeCorrect = false;
    state.clozeLocked = false;
    state.clozeHadWrong = false;
    state.clozeWrongWaiting = false;
    state.clozeHint = "";
    state.clozeInput = "";
    state.clozeAnswers = [];
    state.contrastHeld = false;
  }

  function currentWord() {
    if (state.mode === "smart") return state.queue[0] || null;
    return state.queue[state.cursor] || null;
  }

  function activeStepMode() {
    const w = currentWord();
    if (!w) return state.mode;
    if (state.mode !== "smart") return state.mode;
    if (w._task === "intro") return "flashcard";
    if (w._task === "mcq_en2vi" || w._task === "mcq_vi2en") return "quiz";
    if (w._task === "listen_choice" || w._task === "dictation") return "listen";
    if (w._task === "cloze") return "cloze";
    return (Number(w._stage) || 0) === 0 ? "flashcard" : "quiz";
  }

  function pickNextSmartItem(preserveFront) {
    if (!state.queue.length) return;
    for (let i = 0; i < state.queue.length; i++) {
      const item = state.queue[i];
      if (typeof item._stage !== "number") {
        item._stage = item._isNew ? 0 : 1;
        item._mistakes = 0;
      }
      if (typeof item._mistakes !== "number") item._mistakes = 0;
    }

    let pickIdx = 0;
    if (!preserveFront && state.queue.length > 1) {
      const frontCount = Math.min(4, state.queue.length);
      const candidates = [];
      for (let i = 0; i < frontCount; i++) {
        if (state.queue[i].id !== state.lastSmartWordId) candidates.push(i);
      }
      pickIdx = candidates.length ? candidates[rint(0, candidates.length - 1)] : 0;
    }
    if (pickIdx > 0) {
      const picked = state.queue.splice(pickIdx, 1)[0];
      state.queue.unshift(picked);
    }

    const pick = state.queue[0];
    state.lastSmartWordId = pick.id;
    const exclude = pick._lastTask;
    const choose = function (list) {
      const filtered = list.filter(function (t) { return t !== exclude; });
      const src = filtered.length ? filtered : list;
      return src[rint(0, src.length - 1)];
    };
    const stg = Number(pick._stage) || 0;
    if (stg === 0) pick._task = "intro";
    else if (stg === 1) pick._task = choose(["mcq_en2vi", "mcq_vi2en", "listen_choice"]);
    else if (stg === 2) pick._task = choose(["mcq_vi2en", "listen_choice", "mcq_en2vi"]);
    else pick._task = choose(makeClozeSentence(pick) ? ["cloze", "dictation"] : ["dictation"]);
    pick._lastTask = pick._task;
  }

  function graduateSmartWord(w) {
    state.queue.shift();
    const m = w._mistakes || 0;
    if (w._isNew) {
      store().recordReview(w, m >= 2 ? 1 : 2);
    } else if (m === 0) {
      store().recordReview(w, 3);
    } else if (m === 1) {
      store().recordReview(w, 1);
    } else {
      store().recordReview(w, 0, { relearned: true });
    }
    state.doneCount++;
    resetCardState();
    if (state.queue.length) {
      pickNextSmartItem(false);
      prepareActiveCardInteractive();
    }
    renderSidebar();
    renderStage();
    const next = currentWord();
    if (next) scheduleAutoPlay(next);
  }

  function completeSmartStep(ok) {
    cancelAutoAdvance();
    stopVocabAudio();
    if (!state.queue.length) return;
    const w = state.queue[0];
    const s = Number(w._stage) || 0;

    if (s === 0) {
      w._stage = w._resume || 1;
      w._resume = null;
      w._relearn = false;
    } else if (ok) {
      if (s >= 3) {
        graduateSmartWord(w);
        return;
      }
      w._stage = s + 1;
    } else {
      w._mistakes = (w._mistakes || 0) + 1;
      w._resume = Math.max(1, s - 1);
      w._stage = 0;
      w._relearn = true;
    }
    w._task = null;
    state.queue.shift();

    const qLen = state.queue.length;
    let insertPos = qLen;
    if (qLen > 3) {
      if (ok || s === 0) {
        const minGap = Math.min(qLen, Math.max(4, Math.floor(qLen * 0.35)));
        insertPos = rint(minGap, qLen);
      } else {
        const minGap = Math.min(qLen, Math.max(3, Math.floor(qLen * 0.20)));
        const maxGap = Math.min(qLen, Math.max(6, Math.floor(qLen * 0.60)));
        insertPos = rint(minGap, maxGap);
      }
    }
    state.queue.splice(insertPos, 0, w);

    resetCardState();
    pickNextSmartItem(false);
    prepareActiveCardInteractive();
    renderSidebar();
    renderStage();
    const next = currentWord();
    if (next) scheduleAutoPlay(next);
  }

  function ignoreCurrentWord() {
    const w = currentWord();
    if (!w) return;
    cancelAutoAdvance();
    stopVocabAudio();
    store().setWordIgnored(w, true);
    if (state.mode === "smart") {
      state.queue.shift();
      state.doneCount++;
      resetCardState();
      if (state.queue.length) {
        pickNextSmartItem(false);
        prepareActiveCardInteractive();
      }
      renderSidebar();
      renderStage();
      const next = currentWord();
      if (next) scheduleAutoPlay(next);
    } else {
      advanceCard(false);
    }
  }

  function normalizeAns(s) {
    return String(s || "").toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
  }

  function escapeRegex(s) {
    return String(s || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function stripPinyinTones(s) {
    return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, "");
  }

  function makeClozeSentence(w) {
    const examples = Array.isArray(w && w.examples) ? w.examples : [];
    const answers = [normalizeAns(w && w.word)];
    for (let i = 0; i < examples.length; i++) {
      const ex = String(examples[i] || "");
      if (/<b(?:\s+[^>]*)?>[^<]+<\/b>/i.test(ex)) {
        const marked = ex.replace(/<b(?:\s+[^>]*)?>([^<]+)<\/b>/gi, function (_, inner) {
          const clean = normalizeAns(inner);
          if (clean && !answers.includes(clean)) answers.push(clean);
          return "\u0001BLANK\u0002";
        });
        return { html: esc(marked).replace(/\r?\n/g, "<br>").replace(/\u0001BLANK\u0002/g, '<span class="blank">_____</span>'), answers: answers };
      }
    }
    const target = String((w && w.word) || "").trim();
    if (target && examples.length) {
      const re = w.lang === "zh"
        ? new RegExp(escapeRegex(target), "g")
        : new RegExp("\\b" + escapeRegex(target) + "\\b", "gi");
      const targetPinyinFlat = (w.lang === "zh" && w.pinyin) ? stripPinyinTones(w.pinyin) : "";
      for (let i = 0; i < examples.length; i++) {
        const rawFull = String(examples[i] || "").replace(/<[^>]+>/g, "");
        if (!rawFull.trim()) continue;
        if (w.lang === "zh") {
          const rawLines = rawFull.split(/\r?\n/).map(function (ln) { return ln.trim(); }).filter(Boolean);
          const filteredLines = rawLines.filter(function (ln, idx) {
            if (idx === 1 && !/[\u4e00-\u9fff]/.test(ln)) {
              if (rawLines.length >= 3) return false;
              if (rawLines.length === 2 && (/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/i.test(ln) || (targetPinyinFlat && stripPinyinTones(ln).includes(targetPinyinFlat)))) {
                return false;
              }
            }
            return true;
          });
          if (filteredLines.some(function (ln) { return ln.includes(target); })) {
            const clozeHtml = filteredLines.map(function (ln) {
              if (!/[\u4e00-\u9fff]/.test(ln)) return esc(ln);
              re.lastIndex = 0;
              return esc(ln.replace(re, "\u0001BLANK\u0002")).replace(/\u0001BLANK\u0002/g, '<span class="blank">_____</span>');
            }).join("<br>");
            return { html: clozeHtml, answers: answers };
          }
        } else {
          re.lastIndex = 0;
          if (re.test(rawFull)) {
            re.lastIndex = 0;
            const marked = rawFull.trim().replace(re, "\u0001BLANK\u0002");
            return { html: esc(marked).replace(/\r?\n/g, "<br>").replace(/\u0001BLANK\u0002/g, '<span class="blank">_____</span>'), answers: answers };
          }
        }
      }
    }
    return null;
  }

  function prepareActiveCardInteractive() {
    const w = currentWord();
    if (!w) return;
    const step = activeStepMode();
    if (step === "quiz" || (step === "listen" && isListenChoiceStep(w))) {
      let distPool = getScopedWords();
      if (distPool.length < 4 && state.pool.length >= 4) {
        distPool = state.pool.filter(function (x) { return x && x.lang === w.lang; });
      }
      const dists = syn().pickSafeDistractors(w, distPool, 3, synOpts(w, {
        excludeSamePinyin: w.lang === "zh"
      }));
      state.quizOptions = shuffle([w].concat(dists));
      if (step === "quiz") {
        state.quizIsEnToVi = state.mode === "smart"
          ? (w._task !== "mcq_vi2en")
          : (state.quizDir === "en2vi" || (state.quizDir === "mix" && Math.random() < 0.5));
      } else {
        state.quizIsEnToVi = false;
      }
    }
  }

  function prepareMatchBatch() {
    const scoped = getScopedWords();
    const start = state.matchOffset % Math.max(1, scoped.length || 1);
    const slice = scoped.slice(start).concat(scoped.slice(0, start));
    const batch = syn().pickSafeMatchBatch(slice, Math.min(6, scoped.length), synOpts(slice[0], {
      lang: state.lang,
      maxDefLen: 72
    }));
    const tiles = [];
    batch.items.forEach(function (w) {
      const sub = w.lang === "zh" ? w.pinyin : w.ipa;
      const cue = batch.cuesById[w.id] || "";
      const txt = batch.displayDefById[w.id] || w.defVi || w.defEn;
      const defKey = batch.defKeyById[w.id] || "";
      tiles.push({ id: w.id, side: "L", word: w.word, sub: sub || "", defKey: defKey, matched: false });
      tiles.push({ id: w.id, side: "R", def: txt, cue: cue, defKey: defKey, matched: false });
    });
    state.matchBatch = {
      items: batch.items,
      cuesById: batch.cuesById,
      defKeyById: batch.defKeyById,
      displayDefById: batch.displayDefById,
      tiles: shuffle(tiles)
    };
    state.matchSelected = null;
    state.matchMatchedIds = new Set();
    state.matchWrongPair = null;
  }

  function advanceCard(requeue) {
    cancelAutoAdvance();
    stopVocabAudio();
    const w = currentWord();
    if (requeue && w) {
      state.queue.push(Object.assign({}, w, { _lapsed: true, _step: "flashcard", _stage: 0 }));
    }
    state.cursor++;
    if (!requeue) state.doneCount++;
    resetCardState();
    prepareActiveCardInteractive();
    renderSidebar();
    renderStage();
    const next = currentWord();
    if (next && activeStepMode() !== "match") scheduleAutoPlay(next);
  }

  function rateCurrent(quality) {
    if (tapTooSoon()) return;
    const w = currentWord();
    if (!w) return;
    const q = Number(quality);
    if (q === 0) {
      cancelAutoAdvance();
      stopVocabAudio();
      if (!w._lapsed && !w._rated) {
        store().recordReview(w, 0);
      }
      const copy = Object.assign({}, w, { _lapsed: true, _rated: true, _hardRequeued: false });
      const remain = state.queue.length - state.cursor - 1;
      if (remain > 1) {
        const minPos = state.cursor + 1 + Math.max(1, Math.floor(remain * 0.25));
        const maxPos = state.cursor + 1 + Math.max(1, Math.floor(remain * 0.75));
        state.queue.splice(rint(Math.min(minPos, state.queue.length), Math.min(maxPos, state.queue.length)), 0, copy);
      } else {
        state.queue.push(copy);
      }
      state.cursor++;
      resetCardState();
      prepareActiveCardInteractive();
      renderSidebar();
      renderStage();
      const next = currentWord();
      if (next && activeStepMode() !== "match") scheduleAutoPlay(next);
    } else if (q === 1 && !w._hardRequeued && !w._lapsed) {
      cancelAutoAdvance();
      stopVocabAudio();
      if (!w._rated) {
        store().recordReview(w, 1);
      }
      const copy = Object.assign({}, w, { _hardRequeued: true, _rated: true });
      const remain = state.queue.length - state.cursor - 1;
      if (remain > 1) {
        const minPos = state.cursor + 1 + Math.max(1, Math.floor(remain * 0.45));
        const maxPos = state.queue.length;
        state.queue.splice(rint(Math.min(minPos, state.queue.length), maxPos), 0, copy);
      } else {
        state.queue.push(copy);
      }
      state.cursor++;
      resetCardState();
      prepareActiveCardInteractive();
      renderSidebar();
      renderStage();
      const next = currentWord();
      if (next && activeStepMode() !== "match") scheduleAutoPlay(next);
    } else {
      if (!w._rated) {
        const relearned = Boolean(w._lapsed && q >= 1);
        store().recordReview(w, q, { relearned: relearned });
        w._rated = true;
      }
      advanceCard(false);
    }
  }

  function holdContrast() {
    cancelAutoAdvance();
    state.contrastHeld = true;
    document.querySelectorAll(".lp-syn-box").forEach(function (box) {
      box.classList.add("is-held");
    });
    const btn = document.querySelector(".lp-syn-hold-btn");
    if (btn) btn.innerHTML = '<span>Đang giữ xem</span>';
  }

  function continueAfterQuiz() {
    cancelAutoAdvance();
    const w = currentWord();
    if (!w) return;
    const ok = String(state.quizPickedId) === String(w.id);
    if (state.mode === "smart") {
      completeSmartStep(ok);
      return;
    }
    advanceCard(false);
  }

  function continueAfterCloze() {
    cancelAutoAdvance();
    const w = currentWord();
    if (!w) return;
    const passSrs = Boolean(state.clozeCorrect && !state.clozeHadWrong);
    if (state.mode === "smart") {
      completeSmartStep(passSrs);
      return;
    }
    if (!state.clozeLocked) {
      store().recordReview(w, 0);
      renderSidebar();
    }
    advanceCard(false);
  }

  let ansToastTimer = null;
  function showAnsToast(ok, rightAns) {
    if (global.S4UI && typeof global.S4UI.toast === "function") {
      global.S4UI.toast(
        ok ? "success" : "error",
        ok ? "Chính xác" : ("Đáp án: " + rightAns),
        { duration: ok ? 1300 : 2400 }
      );
      return;
    }
    if (typeof document === "undefined" || !document.body) return;
    let t = document.getElementById("s4AnsToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "s4AnsToast";
      document.body.appendChild(t);
    }
    if (ansToastTimer) clearTimeout(ansToastTimer);
    t.className = "s4-ans-toast " + (ok ? "correct" : "wrong");
    t.textContent = ok ? "Chính xác" : ("Đáp án: " + rightAns);
    if (typeof global.requestAnimationFrame === "function") {
      global.requestAnimationFrame(function () { t.classList.add("show"); });
    } else {
      t.classList.add("show");
    }
    ansToastTimer = setTimeout(function () { t.classList.remove("show"); }, ok ? 1300 : 2400);
  }

  function finishTextExercise(w, ok, isGiveUp) {
    const inp = el("clozeInput");
    const fb = el("ansFeedback");
    const nextBtn = el("nextAfterWrongBtn");
    const pac = el("postAnsColloc");
    if (isGiveUp) {
      state.clozeInput = w.word;
      if (inp) inp.value = w.word;
    }
    if (inp && inp.classList) {
      inp.classList.remove("correct", "wrong", "syn-hint");
      inp.classList.add(ok ? "correct" : "wrong");
    }
    const root = el("stageRoot");
    if (root && typeof root.querySelectorAll === "function") {
      root.querySelectorAll(".blank").forEach(function (b) {
        if (b.classList) {
          b.classList.remove("correct", "wrong");
          b.classList.add(ok ? "correct" : "wrong");
        }
        b.textContent = w.word;
      });
    }
    if (pac && pac.innerHTML && pac.innerHTML.trim()) pac.style.display = "block";

    if (ok) {
      state.clozeAnswered = true;
      state.clozeCorrect = true;
      state.clozeLocked = true;
      state.clozeWrongWaiting = false;
      state.clozeHint = "";
      if (inp) inp.readOnly = true;
      if (fb) {
        if (fb.style) fb.style.color = "var(--success)";
        fb.innerHTML = svg("check", 15) + '<span>Chính xác: <b>' + esc(w.word) + '</b></span>';
      }
      if (nextBtn && nextBtn.style) nextBtn.style.display = "none";
      showAnsToast(true, w.word);
      const passSrs = !state.clozeHadWrong;
      if (state.mode !== "smart") {
        store().recordReview(w, passSrs ? 2 : 0, { relearned: Boolean(w._lapsed && passSrs) });
        renderSidebar();
      }
      speakWord(w);
      scheduleDeferredAdvance(1100, state.cardSerial, function () { return !state.clozeLocked; }, continueAfterCloze);
    } else {
      state.clozeAnswered = true;
      state.clozeCorrect = false;
      state.clozeHadWrong = true;
      state.clozeWrongWaiting = true;
      state.clozeHint = "";
      // Giữ input mở để học viên gõ sửa lại trực tiếp không mất con trỏ
      if (inp) inp.readOnly = false;
      if (fb) {
        if (fb.style) fb.style.color = "var(--danger)";
        fb.innerHTML = svg("close", 15) + '<span>Chưa đúng — Đáp án đúng:</span><span class="dic-ans-hint">' +
          esc(w.word) + (w.pinyin ? (" (" + esc(w.pinyin) + ")") : "") + '</span>';
      }
      if (nextBtn && nextBtn.style) nextBtn.style.display = "inline-flex";
      speakWord(w);
    }
  }

  function handleClozeGiveUp() {
    const w = currentWord();
    if (!w || state.clozeLocked) return;
    cancelAutoAdvance();
    finishTextExercise(w, false, true);
  }

  function handleQuizPick(pickedId) {
    if (state.quizAnswered || tapTooSoon()) return;
    const w = currentWord();
    if (!w) return;
    state.quizAnswered = true;
    state.quizPickedId = pickedId;
    const isCorrect = String(pickedId) === String(w.id);

    // Tô màu xanh/đỏ trực tiếp lên các ô đáp án tại chỗ (giống khóa IELTS gốc, không re-render giật thẻ)
    const root = el("stageRoot");
    if (root && typeof root.querySelectorAll === "function") {
      root.querySelectorAll(".quiz-opt").forEach(function (btn) {
        btn.disabled = true;
        const bid = btn.getAttribute("data-quiz");
        if (String(bid) === String(w.id)) btn.classList.add("correct");
        else if (String(bid) === String(pickedId)) btn.classList.add("wrong");
      });
    }
    const pac = el("postAnsColloc");
    if (pac && pac.innerHTML && pac.innerHTML.trim()) pac.style.display = "block";
    const synEl = el("postAnsSynContrast");
    if (synEl && synEl.innerHTML && synEl.innerHTML.trim()) synEl.style.display = "block";

    if (state.mode !== "smart") {
      store().recordReview(w, isCorrect ? 2 : 0);
      renderSidebar();
    }

    const hasSyn = Boolean(synEl && typeof synEl.querySelector === "function" && synEl.querySelector(".lp-syn-box")) ||
      ((activeStepMode() === "quiz") && syn().findSynonymsInPool(w, getScopedWords(), synOpts(w, { maxPeers: 1 })).length > 0);
    const delay = hasSyn ? (isCorrect ? 1700 : 2600) : (isCorrect ? 1100 : 2200);
    scheduleDeferredAdvance(delay, state.cardSerial, function () { return state.contrastHeld; }, continueAfterQuiz);
  }

  function handleClozeSubmit(rawVal) {
    if (state.clozeLocked) return;
    if (state.clozeWrongWaiting) {
      continueAfterCloze();
      return;
    }
    const w = currentWord();
    if (!w) return;
    const val = String(rawVal || "").trim();
    state.clozeInput = val;
    if (!val) return;

    const cleanTarget = normalizeAns(w.word);
    const cleanInput = normalizeAns(val);
    const validList = Array.isArray(state.clozeAnswers) && state.clozeAnswers.length ? state.clozeAnswers : [cleanTarget];
    const exactOk = validList.includes(cleanInput) ||
      (w.lang === "zh" && w.trad && val === w.trad) ||
      (w.lang === "zh" && w.pinyin && cleanInput === w.pinyin.toLowerCase().replace(/\s+/g, ""));

    if (exactOk) {
      finishTextExercise(w, true, false);
      return;
    }

    // Synonym Guard: chỉ bật cho Cloze (giống IELTS gốc), không bật ở Dictation
    const isDictation = activeStepMode() === "listen" && !isListenChoiceStep(w);
    if (!isDictation) {
      const synRes = syn().checkClozeSynonym(val, w, getScopedWords(), synOpts(w));
      if (synRes && synRes.isSynonym) {
        state.clozeLocked = false;
        state.clozeWrongWaiting = false;
        state.clozeHint = synRes.hintText;
        const inp = el("clozeInput");
        const fb = el("ansFeedback");
        if (inp && inp.classList) {
          inp.classList.remove("correct", "wrong");
          inp.classList.add("syn-hint");
          try { inp.focus(); if (typeof inp.select === "function") inp.select(); } catch (e) {}
        }
        if (fb) fb.innerHTML = syn().renderClozeHintHtml(synRes.hintText);
        return;
      }
    }

    finishTextExercise(w, false, false);
  }

  function handleMatchTap(side, id) {
    const batch = state.matchBatch;
    if (!batch) return;
    const tapped = batch.tiles.find(function (t) { return t.side === side && t.id === id && !t.matched; });
    if (!tapped) return;
    if (!state.matchSelected) {
      state.matchSelected = { side: side, id: id };
      renderStage();
      return;
    }
    if (state.matchSelected.side === side && state.matchSelected.id === id) {
      state.matchSelected = null;
      renderStage();
      return;
    }
    if (state.matchSelected.side === side) {
      state.matchSelected = { side: side, id: id };
      renderStage();
      return;
    }

    const aSide = state.matchSelected.side;
    const aId = state.matchSelected.id;
    const bSide = side;
    const bId = id;
    const wordTile = aSide === "L"
      ? batch.tiles.find(function (t) { return t.side === "L" && !t.matched && t.id === aId; })
      : batch.tiles.find(function (t) { return t.side === "L" && !t.matched && t.id === bId; });
    const defTile = aSide === "R"
      ? batch.tiles.find(function (t) { return t.side === "R" && !t.matched && t.id === aId; })
      : batch.tiles.find(function (t) { return t.side === "R" && !t.matched && t.id === bId; });
    if (!wordTile || !defTile) {
      state.matchSelected = null;
      renderStage();
      return;
    }

    const wordId = wordTile.id;
    const defId = defTile.id;
    const exactMatch = wordId === defId;
    const aKey = wordTile.defKey || batch.defKeyById[wordId];
    const bKey = defTile.defKey || batch.defKeyById[defId];
    // Allow cross-match if two rendered definitions collided identically, reassigning orphan def
    const aliasMatch = Boolean(aKey && bKey && aKey === bKey);

    if (exactMatch || aliasMatch) {
      wordTile.matched = true;
      defTile.matched = true;
      state.matchMatchedIds.add(wordId);
      if (!exactMatch) {
        const orphanDef = batch.tiles.find(function (t) { return t.side === "R" && !t.matched && t.id === wordId; });
        if (orphanDef) {
          orphanDef.id = defId;
          orphanDef.defKey = bKey || orphanDef.defKey;
        }
      }
      const targetWord = batch.items.find(function (x) { return x.id === wordId; });
      if (targetWord) {
        store().recordReview(targetWord, 2);
        renderSidebar();
        speakWord(targetWord);
      }
      state.matchSelected = null;
      state.matchWrongPair = null;
      renderStage();
      if (state.matchMatchedIds.size >= batch.items.length) {
        const serial = state.cardSerial;
        setTimeout(function () {
          if (serial === state.cardSerial && state.mode === "match") {
            state.matchOffset += batch.items.length;
            prepareMatchBatch();
            renderStage();
          }
        }, 450);
      }
    } else {
      state.matchWrongPair = [{ side: aSide, id: aId }, { side: bSide, id: bId }];
      state.matchSelected = null;
      renderStage();
      const wrongSerial = state.cardSerial;
      setTimeout(function () {
        if (wrongSerial === state.cardSerial && state.mode === "match") {
          state.matchWrongPair = null;
          renderStage();
        }
      }, 480);
    }
  }

  /* -------------------- Switching & Actions -------------------- */

  function switchLanguage(lang) {
    if (!language(lang)) return;
    if (state.lang === lang) return;
    state.lang = lang;
    state.listQuery = "";
    state.listFilter = "all";
    state.deckId = "all";
    state.dueOnly = false;
    state.levelFilter = "all";
    state.topicFilter = "all";
    state.listPage = 1;
    store().writePrefs({ lang: lang });
    applyCourseAccent();
    syncUrl();
    renderSidebar();
    renderModeBar();
    loadScopeData();
  }

  function switchDeck(deckId, dueOnly) {
    state.deckId = deckId || "all";
    state.dueOnly = Boolean(dueOnly);
    state.levelFilter = "all";
    state.topicFilter = "all";
    state.listPage = 1;
    if (dueOnly) state.mode = "smart";
    syncUrl();
    renderSidebar();
    renderModeBar();
    loadScopeData();
  }

  function switchMode(mode) {
    stopVocabAudio();
    cancelAutoAdvance();
    state.mode = mode;
    if (mode !== "list") state.listPage = 1;
    buildSessionQueue();
    syncUrl();
    renderModeBar();
    renderStage();
    if (mode !== "list" && mode !== "match" && currentWord()) {
      scheduleAutoPlay(currentWord());
    }
  }

  function openSidebar() {
    el("sidebar")?.classList.add("open");
    el("sidebarBackdrop")?.classList.add("open");
    if (document.body) document.body.classList.add("sidebar-open");
  }
  function closeSidebar() {
    el("sidebar")?.classList.remove("open");
    el("sidebarBackdrop")?.classList.remove("open");
    if (document.body) document.body.classList.remove("sidebar-open");
  }

  function openHskShooter() {
    stopVocabAudio();
    try {
      const pool = getScopedWords();
      if (pool.length) {
        sessionStorage.setItem("lp_hsk_vocab_shooter_pool", JSON.stringify({
          level: state.levelFilter || "all",
          title: currentDeckTitle(),
          words: pool
        }));
      }
    } catch (e) {}
    const lvParam = state.levelFilter || "all";
    location.href = BASE_PREFIX + "hsk/shooter/index.html?from=vocab&level=" + encodeURIComponent(lvParam);
  }

  /* -------------------- HanziWriter Modal (ZH) -------------------- */

  async function openHanziModal(wordText) {
    const chars = String(wordText || "").match(/[\u4e00-\u9fff]/g) || [];
    if (!chars.length) return;
    state.hwWord = wordText;
    state.hwChars = chars;
    state.hwIdx = 0;
    el("hanziModal")?.classList.add("open");
    el("hwMsg").textContent = "Đang nạp bộ viết nét...";
    try {
      if (!global.HanziWriter) {
        await store().loadScriptOnce(BASE_PREFIX + "hsk/hanzi-writer.min.js");
      }
      renderHanziTabs();
      mountHanziChar(chars[0], false);
    } catch (e) {
      el("hwMsg").textContent = "Chưa nạp được HanziWriter (kiểm tra kết nối offline).";
    }
  }

  function renderHanziTabs() {
    const box = el("hwCharTabs");
    if (!box) return;
    box.innerHTML = state.hwChars.map(function (ch, idx) {
      return '<button type="button" class="hw-char-btn' + (idx === state.hwIdx ? " active" : "") + '" data-hidx="' + idx + '">' + esc(ch) + '</button>';
    }).join("");
    box.querySelectorAll("[data-hidx]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.hwIdx = Number(b.getAttribute("data-hidx"));
        renderHanziTabs();
        mountHanziChar(state.hwChars[state.hwIdx], false);
      });
    });
  }

  function fetchStrokeJson(ch) {
    if (state.hwStrokeCache[ch]) return Promise.resolve(state.hwStrokeCache[ch]);
    const url = "https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/" + encodeURIComponent(ch) + ".json";
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function (d) {
      state.hwStrokeCache[ch] = d;
      return d;
    });
  }

  function mountHanziChar(ch, startQuiz) {
    const stage = el("hwStage");
    const msg = el("hwMsg");
    if (!stage || !global.HanziWriter) return;
    stage.innerHTML = "";
    state.hwWriter = null;
    msg.textContent = "Đang tải dữ liệu nét chữ " + ch + "...";
    const isDark = document.documentElement.classList.contains("dark");
    fetchStrokeJson(ch).then(function (data) {
      if (state.hwChars[state.hwIdx] !== ch) return;
      stage.innerHTML = "";
      state.hwWriter = global.HanziWriter.create(stage, ch, {
        width: 220, height: 220, padding: 12,
        showCharacter: !startQuiz,
        showOutline: true,
        strokeColor: isDark ? "#f8fafc" : "#1e293b",
        radicalColor: isDark ? "#f87171" : "#dc2626",
        outlineColor: isDark ? "rgba(248,250,252,0.2)" : "rgba(15,23,42,0.18)",
        drawingColor: isDark ? "#38bdf8" : "#2563eb",
        drawingWidth: 18,
        charDataLoader: function (_, done) { done(data); },
        onLoadCharDataError: function () {}
      });
      msg.textContent = ch + " — " + (Array.isArray(data.strokes) ? data.strokes.length : "?") + " nét.";
      if (startQuiz) {
        state.hwWriter.quiz({
          onComplete: function () { msg.textContent = "Hoàn thành chữ " + ch + "!"; }
        });
      }
    }).catch(function () {
      stage.innerHTML = '<span style="font-size:96px;font-weight:800;">' + esc(ch) + '</span>';
      msg.textContent = "Không tải được dữ liệu nét (cần mạng lần đầu).";
    });
  }

  function closeHanziModal() {
    el("hanziModal")?.classList.remove("open");
    state.hwWriter = null;
  }

  /* -------------------- Rendering -------------------- */

  function shortTopicLabel(topic) {
    return String(topic || "").replace(/\s*\([^)]*\)\s*$/, "").trim();
  }

  function highlightMatch(text, query) {
    const raw = String(text || "");
    const q = String(query || "").trim();
    if (!q) return esc(raw);
    const re = new RegExp("(" + escapeRegex(q) + ")", "gi");
    return raw.split(re).map(function (part, idx) {
      return idx % 2 === 1 ? ('<mark class="lp-hl">' + esc(part) + '</mark>') : esc(part);
    }).join("");
  }

  function renderDeckBadge(w) {
    const meta = deckMeta(w.deckId);
    const label = meta ? meta.shortTitle : (w.deckId || "");
    return '<span class="chip is-accent">' + esc(label) + '</span>';
  }

  function renderAudioButtons(w, opts) {
    const o = opts || {};
    const sizeCls = o.largeListen ? " is-listen" : "";
    const dictBtn = o.hideDict
      ? ""
      : ('<button type="button" class="audio-pill is-dict" data-act="dict" title="Xem gốc từ, nghĩa &amp; ví dụ trong Từ điển">' +
          svg("layers", 13) + '<span>Gốc từ</span></button>');
    if (w.lang !== "en" && w.lang !== "zh") {
      return '<div class="audio-row"><button type="button" class="audio-pill' + sizeCls + '" data-act="speak" data-speak="auto">' +
        svg("volume", o.largeListen ? 15 : 14) + '<span>Nghe</span></button>' + dictBtn + '</div>';
    }
    if (w.lang === "zh") {
      return '<div class="audio-row">' +
        '<button type="button" class="audio-pill' + sizeCls + '" data-act="speak" data-acc="zh">' + svg("volume", o.largeListen ? 15 : 14) + '<span>Nghe</span></button>' +
        '<button type="button" class="audio-pill" data-act="hanzi">' + svg("pen", 13) + '<span>Viết nét</span></button>' +
        dictBtn + '</div>';
    }
    return '<div class="audio-row">' +
      '<button type="button" class="audio-pill' + sizeCls + '" data-act="speak" data-acc="uk">' + svg("volume", o.largeListen ? 15 : 14) + '<span>UK</span></button>' +
      '<button type="button" class="audio-pill' + sizeCls + '" data-act="speak" data-acc="us">' + svg("volume", o.largeListen ? 15 : 14) + '<span>US</span></button>' +
      dictBtn + '</div>';
  }

  function renderAcademicUsageHtml(w, compact) {
    if (!w || !w.word) return "";
    const cmap = global.LINGUAPATH_VOCAB_COLLOCATIONS || {};
    const info = cmap[String(w.word).trim().toLowerCase()] || {};
    const syns = Array.isArray(info.synonyms) && info.synonyms.length ? info.synonyms : (Array.isArray(w.syn) ? w.syn : []);
    const cols = Array.isArray(info.collocations) && info.collocations.length ? info.collocations : (Array.isArray(w.col) ? w.col : []);
    const wf = Array.isArray(info.wordFamily) && info.wordFamily.length ? info.wordFamily : (Array.isArray(w.wf) ? w.wf : []);
    const conf = info.confusable ? String(info.confusable) : String(w.trap || "").trim();
    if (!syns.length && !cols.length && !wf.length && !conf) return "";
    const pWord = esc(w.word);
    const pVi = esc(String(w.defVi || w.defEn || "").split(/\r?\n/)[0].slice(0, 80));
    const course = deckCourse(w.deckId) || "ielts";
    const pillBtn = function (cls, term, kind) {
      return '<button type="button" class="' + cls + ' lp-dict-trigger" data-dict-term="' + esc(term) +
        '" data-dict-kind="' + kind + '" data-parent-word="' + pWord + '" data-parent-vi="' + pVi +
        '" data-dict-course="' + esc(course) + '" title="Chạm để tra gốc từ, nghĩa &amp; ví dụ">' + esc(term) + '</button>';
    };
    const synRow = syns.length ? ('<div class="fc-colloc-row"><span class="fc-colloc-lbl">Đồng nghĩa:</span>' + syns.map(function (s) { return pillBtn("fc-pill-syn", s, "syn"); }).join("") + '</div>') : "";
    const colRow = cols.length ? ('<div class="fc-colloc-row"><span class="fc-colloc-lbl">Collocations:</span>' + cols.map(function (c) { return pillBtn("fc-pill-col", c, "col"); }).join("") + '</div>') : "";
    const wfRow = wf.length ? ('<div class="fc-colloc-row"><span class="fc-colloc-lbl">Word Family:</span>' + wf.map(function (x) { return pillBtn("fc-pill-wf", x, "wf"); }).join("") + '</div>') : "";
    const confBtn = global.LP_VOCAB_CONFUSABLES_MODAL
      ? '<button type="button" class="fc-conf-link" data-act="open-confusables">Xem 32 cặp</button>'
      : "";
    const confRow = conf ? ('<div class="fc-colloc-row"><span class="fc-colloc-lbl">Dễ nhầm:</span><span class="fc-pill-conf">' + esc(conf) + '</span>' + confBtn + '</div>') : "";
    const title = course === "ielts" ? "Band 7.0+ Academic Usage" : "Mở rộng học thuật";
    return '<div class="fc-colloc-box' + (compact ? " is-compact" : "") + '">' +
      '<div class="fc-colloc-hd">' + svg("sparkle", 13) + '<span>' + title + '</span>' +
      '<span class="lp-dict-hint-lbl">Chạm từ để tra</span></div>' +
      synRow + colRow + wfRow + confRow + '</div>';
  }

  function renderExamplesBlock(w) {
    if (!w.examples || !w.examples.length) return "";
    const canTap = w.lang === "en" && !isCustomWord(w) && global.S4Dict && typeof global.S4Dict.formatTappableEnglishHtml === "function";
    const course = deckCourse(w.deckId) || "ielts";
    const html = w.examples.slice(0, 3).map(function (ex) {
      const inner = isCustomWord(w)
        ? esc(ex)
        : (canTap ? global.S4Dict.formatTappableEnglishHtml(safeExampleHtml(ex), { excludeWord: w.word, course: course }) : safeExampleHtml(ex));
      return '<div class="ex-item">• ' + inner + '</div>';
    }).join("");
    return '<div class="ex-box"><b>Ví dụ:</b><br>' + html + '</div>';
  }

  function wordBadges(w) {
    let badges = isCustomWord(w) ? '<span class="chip">Cá nhân</span>' : "";
    if (w.linkedRef) badges += '<span class="chip is-accent">Liên kết SRS</span>';
    if (Array.isArray(w.aiFields) && w.aiFields.length) badges += '<span class="chip is-accent av-ai">AI</span>';
    return badges ? '<div class="chip-row">' + badges + '</div>' : "";
  }

  function renderWordDetails(w) {
    let out = wordBadges(w);
    out += '<div class="def-box"><b>Định nghĩa:</b><br><span class="fc-meaning">' + esc(w.defVi || w.defEn || "(Chưa có nghĩa)") + '</span>';
    if (w.defEn) out += '<div class="fc-en-def" style="margin-top:3px;">' + esc(w.defEn) + '</div>';
    out += '</div>';
    out += renderExamplesBlock(w);
    out += renderAcademicUsageHtml(w, false);
    const contrast = syn().renderContrastBoxHtml(w, getScopedWords(), synOpts(w, {
      compact: false,
      maxPeers: 3,
      enableDictTrigger: true
    }));
    if (contrast) out += contrast;
    return out;
  }

  function renderStepDots(w) {
    if (state.mode !== "smart" || !w) return "";
    const stageIdx = Math.max(0, Math.min(3, Number(w._stage) || 0));
    const stepNum = stageIdx + 1;
    let dots = "";
    for (let i = 0; i < 4; i++) {
      dots += '<i class="' + (i < stageIdx ? "done" : (i === stageIdx ? "cur" : "")) + '"></i>';
    }
    return '<span class="steps" title="Bước ' + stepNum + '/4: ' + (SMART_STEP_NAMES[stageIdx] || "") + '">' +
      dots + '<b class="step-lbl">Bước ' + stepNum + '/4</b></span>';
  }

  function renderFcTopBar(w, opts) {
    const o = opts || {};
    if (!w) {
      return '<div class="fc-top-bar"><div class="fc-top-meta">' +
        '<span class="tag new">' + esc(o.label || "Ghép cặp") + '</span>' +
        (o.meta ? ('<span class="chip">' + esc(o.meta) + '</span>') : '') +
        '</div></div>';
    }
    const isZh = w.lang === "zh";
    const tag = w._isNew
      ? ('<span class="tag new">' + svg("sparkle", 12) + ' Từ mới</span>')
      : ('<span class="tag rev">' + svg("refresh", 12) + ' Ôn lại</span>');
    const deckBadge = state.deckId === "all" ? renderDeckBadge(w) : "";
    const levelChip = (state.deckId === "all" && w.level)
      ? ('<span class="chip">' + esc(w.level === "3m" ? "HSK 3.0" : (isZh ? "HSK " + w.level : "Chặng " + w.level)) + '</span>')
      : "";
    const topicSpan = w.topic
      ? ('<span class="fc-topic-text" title="' + esc(w.topic) + '">' + esc(shortTopicLabel(w.topic)) + '</span>')
      : "";
    const actions = o.hideActions
      ? ""
      : ('<div class="chip-row">' + (o.extraHtml || "") +
          '<button type="button" class="skip-known-btn" data-act="ignore" title="Đánh dấu đã biết / bỏ qua">' + svg("check", 12) + '<span>Đã biết</span></button>' +
        '</div>');
    return '<div class="fc-top-bar">' +
      '<div class="fc-top-meta">' + tag + deckBadge + levelChip + topicSpan + renderStepDots(w) + '</div>' +
      actions + '</div>';
  }

  function renderSrsButtonsHtml() {
    return '<div class="srs-row">' +
      '<button type="button" class="srs-btn q0" data-rate="0"><span class="lp-srs-dot"></span><span>Quên</span><span class="lp-srs-kbd">1</span></button>' +
      '<button type="button" class="srs-btn q1" data-rate="1"><span class="lp-srs-dot"></span><span>Khó</span><span class="lp-srs-kbd">2</span></button>' +
      '<button type="button" class="srs-btn q2" data-rate="2"><span class="lp-srs-dot"></span><span>Nhớ</span><span class="lp-srs-kbd">3</span></button>' +
      '<button type="button" class="srs-btn q3" data-rate="3"><span class="lp-srs-dot"></span><span>Rất dễ</span><span class="lp-srs-kbd">4</span></button>' +
      '</div>';
  }

  function renderSessionHeader() {
    const total = state.sessionTotal || state.queue.length;
    const done = Math.min(state.doneCount, total);
    const pct = total ? Math.min(100, Math.round((done / total) * 100)) : 0;
    const w = currentWord();
    const stepIdx = w ? Math.max(0, Math.min(3, Number(w._stage) || 0)) : 0;
    const stepLbl = state.mode === "smart"
      ? ("Smart Learn • " + (SMART_STEP_NAMES[stepIdx] || "Học"))
      : ((MODES.find(function (m) { return m.id === state.mode; }) || { label: state.mode }).label);
    const restartBtn = '<button type="button" class="sess-restart-btn" data-act="restart-session" title="Bắt đầu lại phiên học mới">' +
      svg("refresh", 12) + '<span>Phiên mới</span></button>';
    return '<div class="sess-row"><span class="sess-left"><span>' + esc(stepLbl) + '</span>' + restartBtn + '</span>' +
      '<span>' + esc(currentDeckTitle()) + ' • ' + done + '/' + total + '</span></div>' +
      '<div class="sess-bar"><i style="width:' + pct + '%;"></i></div>';
  }

  function renderFlashcard(w) {
    const isZh = w.lang === "zh";
    const isSmartIntro = state.mode === "smart" && (Number(w._stage) || 0) === 0;
    const isFlipped = isSmartIntro || state.flipped;

    let body = '<div class="fc-front"' + (isSmartIntro ? ' style="cursor:default;"' : ' data-act="flip"') + '>' +
      '<div class="fc-word-line"><span class="fc-word lp-headword-tap' + (isZh ? " is-zh" : "") + '" role="button" tabindex="0" data-dict-term="' + esc(w.word) + '" data-dict-kind="headword" data-dict-course="' + esc(deckCourse(w.deckId) || "ielts") + '" title="Chạm để mở Từ điển &amp; Gốc từ">' + esc(w.word) + '</span>' +
      (w.pos ? ('<span class="fc-pos">' + esc(w.pos) + '</span>') : '') + '</div>' +
      (isZh && w.trad && w.trad !== w.word ? ('<div class="fc-trad">Phồn thể: ' + esc(w.trad) + '</div>') : '') +
      (isZh && w.pinyin ? ('<div class="fc-phon">' + esc(w.pinyin) + '</div>') : '') +
      (!isZh && w.ipa ? ('<div class="fc-phon">' + esc(w.ipa) + '</div>') : '') +
      (isZh && w.hanViet ? ('<div class="fc-hv">Hán-Việt: ' + esc(w.hanViet) + (w.radical ? (" • Bộ " + esc(w.radical)) : "") + '</div>') : '') +
      '</div>';
    body += renderAudioButtons(w);
    if (isFlipped) {
      body += '<div class="fc-back">' + renderWordDetails(w) + '</div>';
    }

    let footer = "";
    if (!isFlipped) {
      footer = '<button type="button" class="lp-btn is-primary" data-act="flip" style="width:100%;">Hiện nghĩa</button>';
    } else if (isSmartIntro) {
      const lbl = w._relearn ? "Đã xem lại" : "Đã hiểu";
      footer = '<button type="button" class="lp-btn is-green" data-act="to-quiz" style="width:100%;">' + lbl + ' ' + svg("arrowRight", 16) + '</button>';
    } else {
      footer = renderSrsButtonsHtml();
    }

    return renderSessionHeader() +
      '<div class="flashcard-wrap">' +
        renderFcTopBar(w) +
        '<div class="fc-scroll-body">' + body + '</div>' +
        '<div class="fc-action-dock">' + footer + '</div>' +
      '</div>';
  }

  function renderQuiz(w) {
    const isZh = w.lang === "zh";
    const enToVi = state.quizIsEnToVi !== false;
    const dirBtns = state.mode === "quiz"
      ? ('<div class="sub-pill-row">' +
          [["en2vi", "Anh → Việt"], ["vi2en", "Việt → Anh"], ["mix", "Trộn"]].map(function (pair) {
            return '<button type="button" class="sub-pill' + (state.quizDir === pair[0] ? " active" : "") + '" data-quiz-dir="' + pair[0] + '">' + pair[1] + '</button>';
          }).join("") + '</div>')
      : "";

    let body = enToVi
      ? ('<div class="fc-front" style="cursor:default;padding:8px 4px 2px;">' +
          '<div class="fc-word-line"><span class="fc-word' + (isZh ? " is-zh" : "") + '">' + esc(w.word) + '</span>' +
          (w.pos ? ('<span class="fc-pos">' + esc(w.pos) + '</span>') : '') + '</div>' +
          (isZh && w.pinyin ? ('<div class="fc-phon">' + esc(w.pinyin) + '</div>') : '') +
          (!isZh && w.ipa ? ('<div class="fc-phon">' + esc(w.ipa) + '</div>') : '') +
        '</div>' + renderAudioButtons(w, { hideDict: true }))
      : ('<div class="prompt-box"><b>Định nghĩa:</b><br>' + esc(w.defVi || w.defEn || "(Chưa có nghĩa)") + '</div>');

    body += '<div class="quiz-grid">';
    state.quizOptions.forEach(function (opt) {
      const label = enToVi
        ? esc(opt.defVi || opt.defEn || opt.word)
        : ('<b>' + esc(opt.word) + '</b>' + (opt.pos ? (' <span class="fc-pos" style="font-size:12.5px;">' + esc(opt.pos) + '</span>') : ''));
      body += '<button type="button" class="quiz-opt" data-quiz="' + esc(opt.id) + '">' + label + '</button>';
    });
    body += '</div>';

    const contrast = syn().renderContrastBoxHtml(w, getScopedWords(), synOpts(w, {
      compact: true,
      showHoldBtn: true,
      enableDictTrigger: true,
      holdCallbackExpr: "window.LPVocabHubEngine.holdContrast()",
      continueCallbackExpr: "window.LPVocabHubEngine.continueAfterQuiz()"
    }));
    const colloc = renderAcademicUsageHtml(w, true);
    if (contrast) body += '<div id="postAnsSynContrast" style="display:none;margin-top:8px;">' + contrast + '</div>';
    if (colloc) body += '<div id="postAnsColloc" style="display:none;margin-top:8px;">' + colloc + '</div>';

    return renderSessionHeader() +
      '<div class="flashcard-wrap">' +
        renderFcTopBar(w, { extraHtml: dirBtns }) +
        '<div class="fc-scroll-body">' + body + '</div>' +
      '</div>';
  }

  function renderTextExerciseHtml(w, placeholder) {
    const colloc = renderAcademicUsageHtml(w, true);
    return '<form id="clozeForm" style="display:flex;flex-direction:column;gap:8px;width:100%;">' +
      '<input type="text" class="cloze-input" id="clozeInput" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(placeholder) + '" value="' + esc(state.clozeInput) + '">' +
      '<div id="ansFeedback" class="ans-feedback"></div>' +
      '<div class="cloze-btn-row">' +
        '<button type="submit" class="lp-btn is-sm is-primary">' + svg("check", 14) + '<span>Kiểm tra</span></button>' +
        '<button type="button" class="lp-btn is-sm" data-act="cloze-giveup">' + svg("lightbulb", 14) + '<span>Hiện đáp án</span></button>' +
        '<button type="button" class="lp-btn is-sm is-primary" id="nextAfterWrongBtn" data-act="cloze-next" style="display:none;"><span>Câu tiếp theo</span> ' + svg("arrowRight", 14) + '</button>' +
      '</div></form>' +
      (colloc ? ('<div id="postAnsColloc" style="display:none;margin-top:8px;">' + colloc + '</div>') : '');
  }

  function renderListen(w) {
    const isZh = w.lang === "zh";
    const sub = state.mode === "smart" ? (w._task === "dictation" ? "dictation" : "choice") : state.listenSub;
    const subBtns = state.mode === "listen"
      ? ('<div class="sub-pill-row">' +
          [["choice", "Chọn từ"], ["dictation", "Chính tả"]].map(function (pair) {
            return '<button type="button" class="sub-pill' + (sub === pair[0] ? " active" : "") + '" data-listen-sub="' + pair[0] + '">' + pair[1] + '</button>';
          }).join("") + '</div>')
      : "";

    let body = '<div style="text-align:center;padding:10px 0 4px;">' +
      renderAudioButtons(w, { hideDict: true, largeListen: true }) + '</div>';

    if (sub === "choice") {
      body += '<div class="quiz-grid">';
      state.quizOptions.forEach(function (opt) {
        body += '<button type="button" class="quiz-opt" data-quiz="' + esc(opt.id) + '">' +
          '<b>' + esc(opt.word) + '</b>' +
          (opt.pos ? (' <span class="fc-pos" style="font-size:12.5px;">' + esc(opt.pos) + '</span>') : '') + '</button>';
      });
      body += '</div>';
      const colloc = renderAcademicUsageHtml(w, true);
      if (colloc) body += '<div id="postAnsColloc" style="display:none;margin-top:8px;">' + colloc + '</div>';
    } else {
      state.clozeAnswers = [normalizeAns(w.word)];
      body += '<div style="text-align:center;font-size:13.5px;color:var(--lg-ink-muted,var(--muted));">Nghĩa: <b style="color:var(--lg-ink,var(--text));">' + esc(w.defVi || w.defEn) + '</b>' + (w.pos ? (" " + esc(w.pos)) : "") + '</div>' +
        renderTextExerciseHtml(w, isZh ? "Gõ chữ Hán hoặc Pinyin..." : "Gõ từ bạn nghe được...");
    }

    return renderSessionHeader() +
      '<div class="flashcard-wrap">' +
        renderFcTopBar(w, { extraHtml: subBtns }) +
        '<div class="fc-scroll-body">' + body + '</div>' +
      '</div>';
  }

  function renderMatch() {
    const batch = state.matchBatch;
    if (!batch || !batch.items.length) {
      return '<div class="state-box"><h3>Chưa đủ từ để ghép cặp</h3><p>Hãy chọn bộ từ có ít nhất 2 mục từ.</p></div>';
    }
    const allDone = state.matchMatchedIds.size >= batch.items.length;
    const list = Array.isArray(batch.tiles) ? batch.tiles : [];
    let body = '<div class="match-grid">';
    list.forEach(function (t) {
      const isMatched = Boolean(t.matched);
      const isSel = !isMatched && state.matchSelected && state.matchSelected.side === t.side && state.matchSelected.id === t.id;
      const isWrong = !isMatched && state.matchWrongPair && state.matchWrongPair.some(function (p) { return p.side === t.side && p.id === t.id; });
      const cls = "match-tile" + (isMatched ? " matched" : "") + (isSel ? " selected" : "") + (isWrong ? " wrong" : "");
      const inner = t.side === "L"
        ? ('<b>' + esc(t.word) + '</b>' + (t.sub ? ('<div style="font-size:11.5px;color:var(--lg-ink-muted,var(--muted));font-weight:500;">' + esc(t.sub) + '</div>') : ''))
        : ('<span class="match-tile-def">' + esc(t.def) + '</span>' + (t.cue ? ('<div class="lp-match-cue">' + esc(t.cue) + '</div>') : ''));
      body += '<button type="button" class="' + cls + '" data-mside="' + t.side + '" data-mid="' + esc(t.id) + '"' + (isMatched ? " disabled" : "") + '>' + inner + '</button>';
    });
    body += '</div>';
    if (allDone) {
      body += '<div class="feedback-box is-ok">Hoàn thành ván ghép cặp!</div>';
    }
    const footer = allDone
      ? '<button type="button" class="lp-btn is-primary" data-act="match-next" style="width:100%;">Ván tiếp theo ' + svg("arrowRight", 16) + '</button>'
      : '<button type="button" class="lp-btn" data-act="match-next" style="width:100%;">Đổi bộ ghép khác ' + svg("refresh", 14) + '</button>';

    return '<div class="flashcard-wrap">' +
      renderFcTopBar(null, { label: "Ghép từ với nghĩa", meta: state.matchMatchedIds.size + "/" + batch.items.length + " cặp" }) +
      '<div class="fc-scroll-body">' + body + '</div>' +
      '<div class="fc-action-dock">' + footer + '</div>' +
    '</div>';
  }

  function renderCloze(w) {
    const isZh = w.lang === "zh";
    const cloze = makeClozeSentence(w);
    state.clozeAnswers = cloze ? cloze.answers : [normalizeAns(w.word)];
    const hintText = isZh
      ? (w.word.length + " chữ Hán")
      : (esc(w.word[0]) + "… (" + w.word.length + " ký tự)");
    const hintHtml = '<span style="font-size:12px;color:var(--lg-ink-muted,var(--muted));white-space:nowrap;">Gợi ý: <b>' + hintText + '</b></span>';
    const promptHtml = cloze ? cloze.html : esc(w.defVi || w.defEn || "(Chưa có nghĩa)");

    let body = '<div class="prompt-box" style="font-size:17.5px;">' + promptHtml + '</div>' +
      '<div style="text-align:center;font-size:13.5px;color:var(--lg-ink-muted,var(--muted));">Nghĩa: <b style="color:var(--lg-ink,var(--text));">' + esc(w.defVi || w.defEn) + '</b>' +
        (w.pos ? (" " + esc(w.pos)) : "") + '</div>' +
      (isZh && w.hanViet ? ('<div class="fc-hv" style="text-align:center;">Hán-Việt: ' + esc(w.hanViet) + '</div>') : '') +
      renderTextExerciseHtml(w, isZh ? "Gõ chữ Hán hoặc Pinyin..." : (w.lang === "en" ? "Nhập từ vựng..." : "Gõ từ cần điền..."));

    return renderSessionHeader() +
      '<div class="flashcard-wrap">' +
        renderFcTopBar(w, { extraHtml: hintHtml }) +
        '<div class="fc-scroll-body">' + body + '</div>' +
      '</div>';
  }

  function renderList() {
    const scoped = getScopedWords();
    const filtered = store().searchWords(scoped, state.listQuery, 15000).filter(function (w) {
      if (state.listFilter === "all") return true;
      const st = store().getWordSrs(w);
      if (state.listFilter === "ignored") return Boolean(st && st.ignored);
      if (state.listFilter === "new") return !(st && st.ignored) && !store().isLearnedRecord(st);
      if (state.listFilter === "due") return store().isDueRecord(st);
      if (state.listFilter === "learned") return store().isLearnedRecord(st);
      if (state.listFilter === "mastered") return store().isMasteredRecord(st);
      return true;
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / LIST_PAGE_SIZE));
    if (state.listPage > totalPages) state.listPage = totalPages;
    const start = (state.listPage - 1) * LIST_PAGE_SIZE;
    const items = filtered.slice(start, start + LIST_PAGE_SIZE);

    let html = '<div class="list-toolbar">' +
      '<input type="search" class="list-search" id="listSearchInput" placeholder="Tìm từ, nghĩa, pinyin, Hán-Việt..." value="' + esc(state.listQuery) + '">' +
      '<select class="sb-select" id="listStatusSelect" style="width:auto;min-width:140px;">' +
      '<option value="all"' + (state.listFilter === "all" ? " selected" : "") + '>Tất cả (' + scoped.length + ')</option>' +
      '<option value="new"' + (state.listFilter === "new" ? " selected" : "") + '>Chưa học</option>' +
      '<option value="due"' + (state.listFilter === "due" ? " selected" : "") + '>Đến hạn</option>' +
      '<option value="learned"' + (state.listFilter === "learned" ? " selected" : "") + '>Đã học</option>' +
      '<option value="mastered"' + (state.listFilter === "mastered" ? " selected" : "") + '>Thành thạo</option>' +
      '<option value="ignored"' + (state.listFilter === "ignored" ? " selected" : "") + '>Đã bỏ qua</option>' +
      '</select></div>';

    if (!items.length) {
      return html + '<div class="state-box"><h3>Không tìm thấy từ nào</h3><p>Thử đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái.</p></div>';
    }

    html += '<div class="word-grid">';
    items.forEach(function (w) {
      const st = store().getWordSrs(w);
      let badge = '<span class="chip">Mới</span>';
      if (st && st.ignored) badge = '<span class="chip">Bỏ qua</span>';
      else if (store().isDueRecord(st)) badge = '<span class="chip is-due">Đến hạn</span>';
      else if (store().isMasteredRecord(st)) badge = '<span class="chip is-ok">Thành thạo</span>';
      else if (store().isLearnedRecord(st)) badge = '<span class="chip is-accent">Đang ôn</span>';

      const qTrim = String(state.listQuery || "").trim().toLowerCase();
      let exMatchHtml = "";
      if (qTrim && Array.isArray(w.examples) && w.examples.length) {
        const hitEx = w.examples.find(function (ex) { return stripTags(ex).toLowerCase().includes(qTrim); });
        if (hitEx) exMatchHtml = '<div class="word-row-ex">' + highlightMatch(stripTags(hitEx), state.listQuery) + '</div>';
      }
      const isIgnored = Boolean(st && st.ignored);
      const audioBtns = w.lang === "en"
        ? ('<button type="button" class="lp-btn is-sm" data-lspeak-acc="uk" data-lspeak="' + esc(w.id) + '">' + svg("volume", 13) + '<span>UK</span></button>' +
           '<button type="button" class="lp-btn is-sm" data-lspeak-acc="us" data-lspeak="' + esc(w.id) + '">' + svg("volume", 13) + '<span>US</span></button>')
        : ('<button type="button" class="lp-btn is-sm" data-lspeak="' + esc(w.id) + '">' + svg("volume", 13) + '<span>Nghe</span></button>' +
           (w.lang === "zh" ? ('<button type="button" class="lp-btn is-sm" data-lhanzi="' + esc(w.word) + '">' + svg("pen", 13) + '<span>Nét</span></button>') : ''));

      html += '<div class="word-row-card">' +
        '<div class="word-row-hd">' +
        '<div><div class="word-row-term">' + highlightMatch(w.word, state.listQuery) + '</div>' +
        '<div style="font-size:12px;color:var(--lg-accent,var(--primary));font-weight:700;">' + esc(w.lang === "zh" ? (w.pinyin + (w.hanViet ? " • " + w.hanViet : "")) : w.ipa) + '</div></div>' +
        badge + '</div>' + wordBadges(w) +
        '<div class="word-row-def">' + highlightMatch(w.defVi || w.defEn, state.listQuery) + '</div>' +
        exMatchHtml +
        '<div class="word-card-actions">' + audioBtns +
        '<button type="button" class="lp-btn is-sm" data-ldict="' + esc(w.id) + '">' + svg("layers", 13) + '<span>Gốc từ</span></button>' +
        '<button type="button" class="lp-btn is-sm" data-lignore="' + esc(w.id) + '">' + svg("check", 13) + '<span>' + (isIgnored ? "Học lại" : "Đã biết") + '</span></button>' +
        (isCustomWord(w) ? iconAction("data-cedit", w.id, "Sửa thẻ", "edit") + iconAction("data-cdel", w.id, "Xóa thẻ", "trash") : "") +
        '</div></div>';
    });
    html += '</div>';

    if (totalPages > 1) {
      html += '<div class="pager">' +
        '<button type="button" class="lp-btn is-sm" data-page="' + (state.listPage - 1) + '"' + (state.listPage <= 1 ? " disabled" : "") + '>Trước</button>' +
        '<span class="chip">Trang ' + state.listPage + ' / ' + totalPages + ' (' + filtered.length + ' từ)</span>' +
        '<button type="button" class="lp-btn is-sm" data-page="' + (state.listPage + 1) + '"' + (state.listPage >= totalPages ? " disabled" : "") + '>Sau</button>' +
        '</div>';
    }
    return html;
  }

  function renderLoadMoreDecksStrip() {
    if (state.lang !== "en" || state.deckId !== "all" || state.loading) return "";
    const missing = ["ielts_core", "toeic_core", "ielts_speaking_vocab"].filter(function (id) {
      return !state.loadedDeckIds.includes(id);
    });
    if (!missing.length) return "";
    return '<div class="load-more-strip">' +
      '<span>Nạp thêm vào phiên tổng hợp:</span>' +
      missing.map(function (id) {
        const m = store().getDeckMeta(id);
        return '<button type="button" class="lp-btn is-sm" data-append-deck="' + id + '">+ ' + esc(m ? m.shortTitle : id) + '</button>';
      }).join("") + '</div>';
  }

  function renderStage() {
    const root = el("stageRoot");
    if (!root) return;
    syncScrollMode();

    if (state.loading) {
      root.innerHTML = '<div class="state-box"><div class="spinner" aria-hidden="true"></div><p>Đang nạp dữ liệu bộ từ...</p></div>';
      return;
    }
    if (state.loadError) {
      root.innerHTML = '<div class="state-box"><h3>Không tải được bộ từ</h3><p>' + esc(state.loadError) + '</p>' +
        '<button type="button" class="lp-btn is-primary" data-act="retry">' + svg("refresh", 15) + '<span>Thử lại</span></button></div>';
      bindStageEvents();
      return;
    }

    let html = "";
    if (state.mode === "list") {
      html = renderList();
    } else if (state.mode === "match") {
      html = renderMatch();
    } else {
      const w = currentWord();
      if (!w) {
        const completed = state.doneCount > 0 || state.sessionTotal > 0;
        html = '<div class="state-box">' +
          '<h3>' + (completed ? "Hoàn thành phiên học!" : (state.dueOnly ? "Tuyệt vời — không còn từ đến hạn" : "Chưa có từ nào trong bộ này")) + '</h3>' +
          '<p>' + (completed ? ("Bạn đã hoàn thành " + state.doneCount + " lượt ôn tập trong phiên này.") : (state.deckId.startsWith("library_") ? "Hãy chạm tra và lưu từ khi đọc trong Tủ Sách & Tài Liệu." : "Chọn bộ từ khác hoặc nạp thêm từ bên dưới.")) + '</p>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">' +
          '<button type="button" class="lp-btn is-primary" data-act="rebuild">' + svg("refresh", 15) + '<span>Học phiên mới</span></button>' +
          (state.deckId.startsWith("library_") ? ('<a class="lp-btn" href="../library/index.html">' + svg("book", 15) + '<span>Mở Tủ Sách</span></a>') : '') +
          '</div></div>';
      } else {
        const step = activeStepMode();
        if (step === "quiz") html = renderQuiz(w);
        else if (step === "listen") html = renderListen(w);
        else if (step === "cloze") html = renderCloze(w);
        else html = renderFlashcard(w);
      }
    }

    root.innerHTML = html;
    bindStageEvents();
  }

  function bindStageEvents() {
    const root = el("stageRoot");
    if (!root) return;

    root.querySelectorAll("[data-act]").forEach(function (node) {
      node.addEventListener("click", function () {
        const act = node.getAttribute("data-act");
        const w = currentWord();
        if (act === "retry") loadScopeData();
        else if (act === "rebuild") { state.dueOnly = false; buildSessionQueue(); renderStage(); }
        else if (act === "restart-session") { stopVocabAudio(); cancelAutoAdvance(); buildSessionQueue(); renderSidebar(); renderStage(); const next = currentWord(); if (next) scheduleAutoPlay(next); }
        else if (act === "flip") { state.flipped = !state.flipped; renderStage(); }
        else if (act === "speak" && w) speakWord(w, node.getAttribute("data-acc"));
        else if (act === "hanzi" && w) openHanziModal(w.word);
        else if (act === "dict" && w && global.S4Dict) global.S4Dict.open(w.word, { lang: w.lang });
        else if (act === "ignore") ignoreCurrentWord();
        else if (act === "open-confusables" && global.S4UI && global.LP_VOCAB_CONFUSABLES_MODAL) {
          global.S4UI.openTacticsModal(global.LP_VOCAB_CONFUSABLES_MODAL);
        }
        else if (act === "to-quiz" && w) { if (!tapTooSoon()) completeSmartStep(true); }
        else if (act === "quiz-next") continueAfterQuiz();
        else if (act === "cloze-next") continueAfterCloze();
        else if (act === "cloze-giveup") handleClozeGiveUp();
        else if (act === "match-next") { state.matchOffset += (state.matchBatch ? state.matchBatch.items.length : 6); prepareMatchBatch(); renderStage(); }
      });
    });

    root.querySelectorAll("[data-quiz-dir]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.quizDir = b.getAttribute("data-quiz-dir") || "en2vi";
        resetCardState();
        prepareActiveCardInteractive();
        renderStage();
      });
    });

    root.querySelectorAll("[data-listen-sub]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.listenSub = b.getAttribute("data-listen-sub") || "choice";
        resetCardState();
        prepareActiveCardInteractive();
        renderStage();
        const w = currentWord();
        if (w) scheduleAutoPlay(w);
      });
    });

    root.querySelectorAll("[data-rate]").forEach(function (b) {
      b.addEventListener("click", function () { rateCurrent(b.getAttribute("data-rate")); });
    });

    root.querySelectorAll("[data-quiz]").forEach(function (b) {
      b.addEventListener("click", function () { handleQuizPick(b.getAttribute("data-quiz")); });
    });

    root.querySelectorAll("[data-mside]").forEach(function (b) {
      b.addEventListener("click", function () { handleMatchTap(b.getAttribute("data-mside"), b.getAttribute("data-mid")); });
    });

    root.querySelectorAll("[data-append-deck]").forEach(function (b) {
      b.addEventListener("click", function () { appendDeckIntoPool(b.getAttribute("data-append-deck")); });
    });

    const clozeForm = el("clozeForm");
    if (clozeForm) {
      clozeForm.addEventListener("submit", function (ev) {
        ev.preventDefault();
        handleClozeSubmit(el("clozeInput")?.value || "");
      });
      const cInp = el("clozeInput");
      if (cInp) {
        cInp.addEventListener("input", function () {
          state.clozeInput = cInp.value;
          state.clozeWrongWaiting = false;
          cInp.classList.remove("correct", "wrong", "syn-hint");
        });
      }
      if (!state.clozeLocked) {
        setTimeout(function () { el("clozeInput")?.focus(); }, 60);
      }
    }

    const lsInput = el("listSearchInput");
    if (lsInput) {
      lsInput.addEventListener("input", function () {
        state.listQuery = lsInput.value;
        state.listPage = 1;
        renderStage();
        const nextInp = el("listSearchInput");
        if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length); }
      });
    }
    const lsSel = el("listStatusSelect");
    if (lsSel) {
      lsSel.addEventListener("change", function () {
        state.listFilter = lsSel.value;
        state.listPage = 1;
        renderStage();
      });
    }
    root.querySelectorAll("[data-lspeak]").forEach(function (b) {
      b.addEventListener("click", function () {
        const w = state.pool.find(function (x) { return x.id === b.getAttribute("data-lspeak"); });
        if (w) speakWord(w, b.getAttribute("data-lspeak-acc") || undefined);
      });
    });
    root.querySelectorAll("[data-lignore]").forEach(function (b) {
      b.addEventListener("click", function () {
        const w = state.pool.find(function (x) { return x.id === b.getAttribute("data-lignore"); });
        if (!w) return;
        const st = store().getWordSrs(w);
        store().setWordIgnored(w, !(st && st.ignored));
        renderSidebar();
        renderStage();
      });
    });
    root.querySelectorAll("[data-lhanzi]").forEach(function (b) {
      b.addEventListener("click", function () { openHanziModal(b.getAttribute("data-lhanzi")); });
    });
    root.querySelectorAll("[data-ldict]").forEach(function (b) {
      b.addEventListener("click", function () {
        const w = state.pool.find(function (x) { return x.id === b.getAttribute("data-ldict"); });
        if (w && global.S4Dict) global.S4Dict.open(w.word, { lang: w.lang });
      });
    });
    root.querySelectorAll("[data-cedit], [data-cdel]").forEach(function (b) {
      b.addEventListener("click", function () {
        const w = state.pool.find(x => x.id === (b.dataset.cedit || b.dataset.cdel));
        if (!isCustomWord(w)) return;
        if (b.dataset.cedit) openAddVocab(w);
        else if (global.confirm("Xóa thẻ “" + w.word + "” khỏi bộ từ cá nhân?")) {
          store().deleteCustomWord(w.id);
          renderSidebar();
          loadScopeData();
          showToast("Đã xóa thẻ.");
        }
      });
    });
    root.querySelectorAll("[data-page]").forEach(function (b) {
      b.addEventListener("click", function () {
        const p = Number(b.getAttribute("data-page"));
        if (p >= 1) { state.listPage = p; renderStage(); el("stageScroll").scrollTop = 0; }
      });
    });
  }

  /* -------------------- Personal decks and languages -------------------- */

  const dialogs = [];
  const deckColors = ["#0d9488", "#2563eb", "#7c3aed", "#db2777", "#dc2626", "#d97706", "#16a34a"];
  let editingDeck = null;
  let av = null;

  function topDialog() { return dialogs[dialogs.length - 1]?.node; }

  function showDialog(id, focus) {
    const node = el(id);
    if (topDialog()) topDialog().inert = true;
    else {
      stopVocabAudio();
      cancelAutoAdvance();
      el("sidebar").inert = true;
      document.querySelector(".main-wrap").inert = true;
    }
    dialogs.push({ node, opener: document.activeElement });
    node.classList.add("open");
    node.querySelector(".av-body").scrollTop = 0;
    (focus || node.querySelector("[data-close-dialog]")).focus({ preventScroll: true });
    global.S4UI?.notifyBackState?.();
  }

  function closeDialog() {
    if (!dialogs.length) return;
    const { node, opener } = dialogs.pop();
    node.classList.remove("open");
    if (node.id === "addVocabModal") {
      clearImage();
      av = null;
      el("avPreviewList").replaceChildren();
      el("avManualFields").replaceChildren();
      el("avBody").inert = false;
      el("avBulkText").value = "";
      resetFallback();
    }
    if (topDialog()) topDialog().inert = false;
    else {
      el("sidebar").inert = false;
      document.querySelector(".main-wrap").inert = false;
    }
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    global.S4UI?.notifyBackState?.();
  }

  function trapDialogFocus(ev) {
    const nodes = Array.from(topDialog().querySelectorAll("button, input, textarea, select, a[href], summary"))
      .filter(n => !n.disabled && n.tabIndex >= 0 && !n.closest("[inert]") && n.getClientRects().length);
    const first = nodes[0], last = nodes[nodes.length - 1];
    if (!nodes.includes(document.activeElement) || document.activeElement === (ev.shiftKey ? first : last)) {
      ev.preventDefault();
      (ev.shiftKey ? last : first)?.focus();
    }
  }

  function openLanguageDialog() {
    el("addLangForm").reset();
    const current = store().getLanguages();
    el("langPresets").innerHTML = store().LANGUAGE_PRESETS.map(function (l) {
      return '<button type="button" class="lp-btn" style="--swatch:' + esc(safeColor(l.accent)) +
        '" data-preset="' + esc(l.id) + '"' + (current.some(c => c.id === l.id) ? " disabled" : "") +
        '><span>' + esc(l.name) + '<small>' + esc(l.nativeName) + '</small></span></button>';
    }).join("");
    showDialog("addLangModal");
  }

  function addLanguage(spec) {
    try {
      const result = store().ensureCustomLanguage(spec);
      if (!language(result.lang.id)) throw new Error("Không thể lưu ngôn ngữ trên thiết bị.");
      closeDialog();
      closeSidebar();
      switchLanguage(result.lang.id);
      showToast(result.created ? "Đã thêm " + result.lang.name + "." : "Ngôn ngữ đã có trong kho.");
    } catch (err) { showToast(err.message, "error"); }
  }

  function deckOptions(decks, prefix) {
    return decks.map(d => '<option value="' + esc(d.id) + '">' + esc((prefix || "") + d.title) + '</option>').join("");
  }

  function openDeckDialog(deck, deleting) {
    editingDeck = deck || null;
    const lang = language(state.lang);
    el("deckTitle").textContent = deck ? "Sửa bộ từ" : "Tạo bộ từ";
    el("deckLang").textContent = lang.name;
    el("deckName").value = deck?.title || "";
    el("deckDescription").value = deck?.description || "";
    const color = safeColor(deck?.accent || lang.accent);
    const colors = deckColors.slice();
    if (!colors.includes(color)) colors[0] = color;
    el("deckSwatches").innerHTML = colors.map(c =>
      '<input type="radio" name="color" aria-label="Màu ' + esc(c) + '" style="--swatch:' + esc(c) +
      '" value="' + esc(c) + '"' + (color === c ? " checked" : "") + '>').join("");
    el("deckDeleteSection").hidden = !deck;
    el("deckDeleteSection").open = Boolean(deleting);
    el("deckMoveTo").innerHTML = deckOptions(customDecks().filter(d => d.id !== deck?.id), "Chuyển sang ") +
      '<option value="">Xóa tất cả thẻ trong bộ</option>';
    showDialog("deckModal", deleting ? el("deckMoveTo") : el("deckName"));
    if (deleting) el("deckDeleteSection").scrollIntoView({ block: "nearest" });
  }

  function createDeck(input) {
    const lang = language(state.lang);
    const deck = store().createCustomDeck({ lang: lang.id, langMeta: lang, color: lang.accent, ...input });
    if (!customDecks().some(d => d.id === deck.id)) throw new Error("Không thể lưu bộ từ trên thiết bị.");
    return deck;
  }

  function saveDeck(ev) {
    ev.preventDefault();
    try {
      const input = {
        name: el("deckName").value.trim(), description: el("deckDescription").value.trim(),
        color: el("deckForm").elements.color.value
      };
      const deck = editingDeck ? store().updateCustomDeck(editingDeck.id, input) : createDeck(input);
      if (!deck) throw new Error("Không tìm thấy bộ từ.");
      closeDialog();
      if (av) {
        renderSidebar();
        refreshDeckSelect(deck.id);
        loadScopeData();
      } else {
        closeSidebar();
        switchDeck(deck.id, false);
      }
      showToast("Đã lưu bộ từ.");
    } catch (err) { showToast(err.message, "error"); }
  }

  function deleteDeck() {
    if (!editingDeck) return;
    const id = editingDeck.id;
    const moveTo = el("deckMoveTo").value;
    const target = customDecks().find(d => d.id === moveTo && d.id !== id);
    if (moveTo && !target) return showToast("Hãy chọn lại bộ từ nhận thẻ.", "error");
    const action = target ? "chuyển tất cả thẻ sang “" + target.title + "”" : "xóa tất cả thẻ trong bộ";
    if (!global.confirm("Xóa bộ “" + editingDeck.title + "” và " + action + "?")) return;
    const result = store().deleteCustomDeck(id, { moveWordsToDeckId: moveTo });
    if (!result.ok) return showToast("Không thể xóa bộ từ.", "error");
    closeDialog();
    if (!language(state.lang)) switchLanguage("en");
    else switchDeck(state.deckId === id ? moveTo || "all" : state.deckId, state.dueOnly);
    showToast("Đã xóa bộ từ.");
  }

  function exportDeck(deck) {
    const words = Object.values(store().readCustomVocabMap()).filter(w => w?.deckId === deck.id);
    const csv = store().exportCustomDeckCsv(words);
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = deck.title.replace(/[<>:"/\\|?*]/g, "_") + ".csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function bindCustomUi() {
    document.querySelectorAll(".vocab-dialog").forEach(function (node) {
      const close = node.querySelector("[data-close-dialog]");
      close.innerHTML = svg("close", 18);
      close.addEventListener("click", closeDialog);
      node.addEventListener("click", function (ev) { if (ev.target === node) closeDialog(); });
    });
    global.S4UI?.registerBackHandler?.("vocab-dialogs", {
      priority: 100, isOpen: () => Boolean(topDialog()), close: closeDialog
    });
    el("langSwitch").addEventListener("click", function (ev) {
      const button = ev.target.closest("button");
      if (button?.id === "btnAddLang") openLanguageDialog();
      else if (button?.dataset.lang) { switchLanguage(button.dataset.lang); closeSidebar(); }
    });
    el("langPresets").addEventListener("click", function (ev) {
      const id = ev.target.closest("[data-preset]")?.dataset.preset;
      if (id) addLanguage(store().LANGUAGE_PRESETS.find(l => l.id === id));
    });
    el("addLangForm").addEventListener("submit", function (ev) {
      ev.preventDefault();
      const name = el("langName").value.trim();
      if (!name) return showToast("Nhập tên ngôn ngữ.", "error");
      const ttsLocale = el("langLocale").value.trim();
      if (ttsLocale && !/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(ttsLocale)) {
        return showToast("Mã TTS không hợp lệ. Ví dụ fi-FI.", "error");
      }
      addLanguage({
        name, code: ttsLocale.split("-")[0].toLowerCase(), ttsLocale,
        nativeName: el("langNative").value.trim(), accent: el("langColor").value
      });
    });
    el("deckList").addEventListener("click", function (ev) {
      const button = ev.target.closest("button");
      if (!button) return;
      ev.stopPropagation();
      const data = button.dataset;
      if (data.deck) { switchDeck(data.deck, false); closeSidebar(); }
      else if (button.id === "btnCreateDeck") openDeckDialog();
      else if (button.id === "btnSidebarAdd") openAddVocab();
      else {
        const deck = customDecks().find(d => d.id === (data.deckEdit || data.deckDelete || data.deckExport));
        if (!deck) return;
        if (data.deckExport) exportDeck(deck);
        else openDeckDialog(deck, Boolean(data.deckDelete));
      }
    });
    el("deckForm").addEventListener("submit", saveDeck);
    el("btnDeleteDeck").addEventListener("click", deleteDeck);
    el("btnOpenAddVocab").addEventListener("click", function () { openAddVocab(); });
    el("btnAvNewDeck").addEventListener("click", function () { openDeckDialog(); });
    bindVocabEditor();
  }

  /* -------------------- Manual entry and import previews -------------------- */

  const fieldLabels = {
    term: "Từ / cụm từ", phonetic: "Phiên âm", pos: "Loại từ", meaningVi: "Nghĩa tiếng Việt",
    meaningEn: "Nghĩa tiếng Anh", example: "Ví dụ", exampleVi: "Dịch ví dụ", note: "Ghi chú",
    trad: "Phồn thể (Trad)", hanViet: "Hán–Việt"
  };
  const dupLabels = {
    new: "Mới", builtin_match: "Liên kết SRS", same_deck: "Trùng trong bộ",
    other_custom: "Trùng bộ khác", batch_dup: "Lặp trong lô", invalid: "Thiếu từ"
  };

  async function loadBuiltInPoolForLang(lang) {
    const deckIds = lang === "en" ? ["ielts_core", "toeic_core"] : lang === "zh" ? ["hsk_core"] : [];
    const merged = [];
    const seen = new Set();
    const pushAll = function (list) {
      if (!Array.isArray(list)) return;
      for (let i = 0; i < list.length; i++) {
        const w = list[i];
        if (!w || !w.id || w.isCustom) continue;
        const k = (w.deckId || "") + ":" + w.id;
        if (seen.has(k)) continue;
        seen.add(k);
        merged.push(w);
      }
    };
    for (let i = 0; i < deckIds.length; i++) {
      try {
        const result = await store().loadDeck(deckIds[i], { basePrefix: BASE_PREFIX });
        pushAll(result.words);
      } catch (err) {}
    }
    if (state.lang === lang && Array.isArray(state.pool)) {
      pushAll(state.pool);
    }
    return merged;
  }

  function openAddVocab(word) {
    const lang = language(state.lang);
    const raw = word ? store().readCustomVocabMap()[word.id] : null;
    if (word && !raw) return showToast("Thẻ này không còn trong bộ.", "error");
    av = {
      lang: lang.id, langName: lang.name, tab: "manual", mode: "list", image: null,
      manual: raw || { lang: lang.id, source: "manual" }, originalTerm: raw?.term,
      bulk: [], ocr: [], builtInWords: [], busy: false
    };
    el("avTitle").textContent = raw ? "Sửa thẻ từ vựng" : "Thêm từ vựng";
    el("avDeckLabel").textContent = "Bộ từ · " + lang.name;
    el("avTabs").hidden = Boolean(raw);
    el("avBulkAutoEnrich").checked = true;
    el("avProgress").textContent = "";
    el("btnAvSaveManual").disabled = false;
    renderManual();
    setOcrMode("list");
    setTab("manual", raw?.deckId || state.deckId);
    showDialog("addVocabModal", el("avTerm"));
  }

  function refreshDeckSelect(preferred) {
    const select = el("avDeckSelect");
    const decks = customDecks();
    const target = preferred || select.value;
    select.innerHTML = decks.length ? deckOptions(decks) : '<option value="">Bộ từ cá nhân (tạo khi lưu)</option>';
    if (decks.some(d => d.id === target)) select.value = target;
    if (av.deckId !== select.value) {
      av.deckId = select.value;
      for (const tab of ["bulk", "ocr"]) {
        if (av[tab].length) av[tab] = classifyRows(av[tab], true);
      }
      if (av.tab !== "manual") renderPreview();
    }
  }

  function setTab(tab, preferred) {
    av.tab = tab;
    el("avTabs").querySelectorAll("[data-tab]").forEach(function (button) {
      const selected = button.dataset.tab === tab;
      button.setAttribute("aria-selected", selected);
      button.tabIndex = selected ? 0 : -1;
      el(button.getAttribute("aria-controls")).hidden = !selected;
    });
    el("avAiLabel").textContent = customApi().getAiAvailability().modeLabel;
    refreshDeckSelect(preferred);
    resetFallback();
    renderPreview();
  }

  function fieldHtml(item, key, manual) {
    const ai = item.aiFields?.includes(key);
    const id = manual ? ' id="av' + key[0].toUpperCase() + key.slice(1) + '"' : "";
    const name = esc(key);
    const attrs = id + ' data-field="' + name + '" autocomplete="off"';
    const value = esc(item[key]);
    const long = ["example", "exampleVi", "note", "meaningVi", "meaningEn"].includes(key);
    const control = long ? '<textarea rows="' + (manual ? 2 : 1) + '"' + attrs + '>' + value + '</textarea>' :
      '<input type="text"' + attrs + ' value="' + value + '"' + (manual && key === "term" ? " required" : "") + '>';
    const label = '<span>' + esc(fieldLabels[key]) + ' <span class="chip is-accent av-ai"' + (ai ? "" : " hidden") + '>AI</span></span>';
    if (manual && key === "term") {
      return '<div class="set-row av-wide"><label for="avTerm">' + label + '</label><div class="av-line">' +
        '<div class="av-grow">' + control + '</div><button type="button" class="lp-btn" id="btnAvEnrich">' +
        svg("zap") + 'Tự bổ sung</button></div></div>';
    }
    return '<label class="set-row">' + label + control + '</label>';
  }

  function fieldKeys() {
    return Object.keys(fieldLabels).filter(k => av.lang === "zh" || (k !== "trad" && k !== "hanViet"));
  }

  function renderManual() {
    el("avManualFields").innerHTML = fieldKeys().map(k => fieldHtml(av.manual, k, true)).join("");
    el("avManualStatus").innerHTML = wordBadges(av.manual);
  }

  function rowControls(item, i) {
    const status = item.dupStatus;
    const merge = status === "same_deck";
    const blocked = status === "batch_dup" || status === "invalid";
    const tone = status === "new" ? "is-ok" : status === "builtin_match" ? "is-accent" : "is-warn";
    return '<label class="set-check"><input type="checkbox" data-pick aria-label="Chọn dòng ' + (i + 1) +
      '"' + (item.selected ? " checked" : "") + (blocked ? " disabled" : "") + '>' + (i + 1) + '</label>' +
      '<span class="chip ' + tone + '">' + esc(dupLabels[status]) + '</span>' +
      (item.aiFields?.length ? '<span class="chip is-accent av-ai">AI</span>' : "") +
      (merge ? '<button type="button" class="lp-btn is-sm" data-merge aria-pressed="' + Boolean(item.selected) + '">Gộp ô trống</button>' : "");
  }

  function renderPreview() {
    const rows = av.tab === "manual" ? [] : av[av.tab];
    el("avPreviewSection").hidden = !rows.length;
    el("avPreviewList").innerHTML = rows.map(function (item, i) {
      const extra = fieldKeys().filter(k => k !== "term" && k !== "meaningVi");
      return '<article class="av-box av-row" data-row="' + i + '">' +
        '<div class="av-line av-tools">' + rowControls(item, i) + '</div>' +
        '<div class="av-grid">' + fieldHtml(item, "term") + fieldHtml(item, "meaningVi") + '</div>' +
        '<details><summary>Phiên âm, ví dụ và chi tiết</summary><div class="av-grid">' +
        extra.map(k => fieldHtml(item, k)).join("") + '</div></details></article>';
    }).join("");
    updateSelection();
  }

  function updateSelection() {
    const manual = av.tab === "manual";
    const rows = manual ? [] : av[av.tab];
    const count = rows.filter(row => row.selected).length;
    el("avPreviewSummary").textContent = "Xem trước · " + rows.length + " dòng · Chọn " + count;
    el("btnAvSaveManual").hidden = !manual;
    el("btnAvSaveBatch").hidden = manual || !rows.length;
    el("btnAvSaveBatch").textContent = "Lưu " + count + " từ";
    el("btnAvSaveBatch").disabled = av.busy || !count;
    el("btnAvReEnrich").disabled = !count;
    el("avFooter").hidden = !av.busy && !manual && !rows.length;
  }

  function selectRow(item, selected) {
    item.selected = selected && !["invalid", "batch_dup"].includes(item.dupStatus);
    item.importAction = !item.selected ? "skip" : item.dupStatus === "same_deck" ? "merge" : "add";
  }

  function classifyRows(rows, reset) {
    const candidates = rows.map(function (row) {
      const item = { ...row, lang: av.lang, deckId: av.deckId };
      delete item.existingWord;
      delete item.existingId;
      return item;
    });
    const checked = store().findDuplicatesForImport(candidates, {
      lang: av.lang, deckId: av.deckId, builtInWords: av.builtInWords
    });
    checked.forEach(function (item, i) {
      const prev = rows[i];
      if (!reset && prev.dupStatus === item.dupStatus && prev.existingId === item.existingId) {
        selectRow(item, prev.selected);
      }
    });
    return checked;
  }

  function updateField(ev) {
    const input = ev.target;
    const key = input.dataset.field;
    if (!key) return;
    const manual = av.tab === "manual";
    const row = manual ? av.manual : av[av.tab][input.closest("[data-row]").dataset.row];
    row[key] = input.value;
    if (key === "term") {
      // A changed term must never keep the previous word's SRS target or audio.
      row.linkedRef = null;
      row.localUkAudio = row.localUsAudio = "";
      row.col = [];
      row.syn = [];
      if (manual) resetFallback();
    }
    if (row.aiFields?.includes(key)) {
      row.aiFields = row.aiFields.filter(k => k !== key);
      input.closest(".set-row").querySelector(".av-ai").hidden = true;
    }
    if (manual) el("avManualStatus").innerHTML = wordBadges(row);
    else {
      if (key === "term") {
        av[av.tab] = classifyRows(av[av.tab], false);
        el("avPreviewList").querySelectorAll("[data-row]").forEach(function (node, i) {
          const item = av[av.tab][i];
          node.querySelector(".av-tools").innerHTML = rowControls(item, i);
        });
        updateSelection();
      } else if (!row.aiFields?.length) input.closest("[data-row]").querySelector(".av-tools .av-ai")?.remove();
    }
  }

  // Keep the editor usable after a failed import. Ignore late results from a closed dialog.
  async function editorTask(message, work) {
    if (!av || av.busy) return;
    const session = av;
    av.busy = true;
    el("avBody").inert = true;
    el("avProgress").textContent = message;
    el("btnAvSaveManual").disabled = true;
    updateSelection();
    try {
      await work(session);
    } catch (err) {
      if (av === session) showToast(err.message || "Không thể xử lý dữ liệu.", "error");
    } finally {
      if (av === session) {
        av.busy = false;
        el("avBody").inert = false;
        el("avProgress").textContent = "";
        el("btnAvSaveManual").disabled = false;
        updateSelection();
      }
    }
  }

  function saveTarget() {
    if (av.deckId) {
      if (!customDecks().some(d => d.id === av.deckId)) throw new Error("Hãy chọn lại bộ từ.");
      return av.deckId;
    }
    const deck = customDecks()[0] || createDeck({ name: "Bộ từ cá nhân" });
    refreshDeckSelect(deck.id);
    return deck.id;
  }

  function savedWords(deckId, message) {
    closeDialog();
    closeSidebar();
    state.listQuery = "";
    state.listFilter = "all";
    switchDeck(deckId, false);
    showToast(message);
  }

  function saveManual(ev) {
    ev.preventDefault();
    if (!av.manual.term?.trim()) return showToast("Nhập từ hoặc cụm từ.", "error");
    editorTask("Đang kiểm tra thẻ…", async function (session) {
      session.builtInWords = await loadBuiltInPoolForLang(session.lang);
      if (av !== session) return;
      const deckId = saveTarget();
      const draft = av.manual;
      const [checked] = classifyRows([draft], true);
      const duplicate = checked.dupStatus === "same_deck" && checked.existingId !== draft.id;
      if (duplicate && draft.id) throw new Error("Từ này đã có trong bộ. Hãy chọn bộ khác hoặc sửa từ.");
      if (duplicate && !global.confirm("Từ này đã có trong bộ. Gộp các ô trống vào thẻ hiện có?")) return;
      const item = { ...checked, deckId };
      if (duplicate) item.id = checked.existingId;
      if (draft.id && draft.term === av.originalTerm) {
        // Keep deliberate clears and existing links when updating a card offline.
        Object.assign(item, draft, { deckId });
      }
      const result = store().upsertCustomWord(item, { mergeEmptyOnly: duplicate });
      const map = store().readCustomVocabMap();
      if (map[result.raw.id]?.updatedAt !== result.raw.updatedAt) throw new Error("Không đủ bộ nhớ để lưu thẻ.");
      // The store treats an empty array as missing on edit. Clear the last AI badge explicitly.
      if (draft.id && !draft.aiFields?.length && result.raw.aiFields.length) {
        map[draft.id].aiFields = [];
        store().writeCustomVocabMap(map);
      }
      savedWords(deckId, duplicate ? "Đã gộp các ô trống." : "Đã lưu thẻ.");
    });
  }

  function saveBatch() {
    editorTask("Đang lưu…", function () {
      const deckId = saveTarget();
      const rows = av[av.tab];
      const checked = classifyRows(rows, false);
      if (checked.some((r, i) => r.dupStatus !== rows[i].dupStatus || r.existingId !== rows[i].existingId)) {
        av[av.tab] = checked;
        renderPreview();
        throw new Error("Bộ từ đã thay đổi. Hãy kiểm tra lại các dòng trùng.");
      }
      const selected = checked.filter(r => r.selected);
      if (!selected.length) return;
      const result = store().upsertCustomWordsBatch(selected, { deckId, lang: av.lang });
      const map = store().readCustomVocabMap();
      if (result.words.some(w => map[w.id]?.updatedAt !== w.updatedAt)) throw new Error("Không đủ bộ nhớ để lưu các thẻ.");
      savedWords(deckId, "Đã thêm " + result.added + " thẻ và gộp " + result.merged + " thẻ.");
    });
  }

  /* -------------------- Enrichment, image OCR and JSON fallback -------------------- */

  function aiOptions(session) {
    const opts = { lang: session.lang, langName: session.langName, mode: session.mode };
    // The custom API calls this only for an actual request, after offline enrichment.
    if (customApi().getAiAvailability().canCallAi) {
      opts.callLlm = async function (params) {
        if (av !== session) throw new Error("Đã đóng hộp thoại.");
        const verifier = await customApi().ensureAiVerifierLoaded(BASE_PREFIX);
        if (av !== session || !verifier?.callLlmJson) throw new Error("Không tải được dịch vụ AI.");
        return verifier.callLlmJson(params);
      };
    }
    return opts;
  }

  function resetFallback(prompt) {
    const details = el("avFallbackDetails");
    if (av) av.enrichPrompt = prompt || "";
    details.hidden = !av || (av.tab !== "ocr" && !prompt);
    details.open = Boolean(prompt);
    el("avPromptText").hidden = true;
    el("avPromptText").value = "";
    el("avFallbackJson").value = "";
    el("avFallbackHint").textContent = prompt
      ? "Sao chép yêu cầu sang công cụ AI rồi dán JSON trả về. Chỉ các ô trống của từ trùng khớp được bổ sung."
      : "Sao chép yêu cầu, đính kèm ảnh trong công cụ AI bạn chọn rồi dán JSON trả về để xem trước.";
  }

  function showFallback(result, enrich) {
    resetFallback(enrich ? result.fallbackPrompt : "");
    const details = el("avFallbackDetails");
    details.hidden = false;
    details.open = true;
    details.scrollIntoView({ block: "nearest" });
    showToast(result.error || "Hãy dùng Copy Prompt để tiếp tục.", "error");
  }

  async function copyPrompt() {
    const session = av;
    const prompt = av.enrichPrompt || customApi().buildOcrPrompt(aiOptions(av)).copyablePrompt;
    try {
      await navigator.clipboard.writeText(prompt);
      if (session === av) showToast("Đã sao chép yêu cầu.");
    } catch (err) {
      if (session !== av) return;
      const box = el("avPromptText");
      box.value = prompt;
      box.hidden = false;
      box.select();
      showToast("Hãy sao chép phần văn bản đã chọn.");
    }
  }

  function showRows(items) {
    av[av.tab] = classifyRows(items, true);
    renderPreview();
    el("avPreviewSection").scrollIntoView({ block: "start" });
  }

  function applyEnriched(items) {
    if (av.tab === "manual") {
      av.manual = items[0];
      renderManual();
    } else {
      let index = 0;
      av[av.tab] = av[av.tab].map(row => row.selected ? items[index++] : row);
      renderPreview();
    }
  }

  function parseFallback() {
    editorTask("Đang đọc JSON…", async function (session) {
      const result = await customApi().parsePastedAiJson(el("avFallbackJson").value, { lang: session.lang });
      if (av !== session) return;
      if (!result.ok) throw new Error(result.error);
      if (av.enrichPrompt) {
        const key = item => store().normalizeTermKey(item.term, av.lang);
        const byTerm = new Map(result.items.map(item => [key(item), item]));
        const selected = av.tab === "manual" ? [av.manual] : av[av.tab].filter(r => r.selected);
        if (!selected.some(item => byTerm.has(key(item)))) throw new Error("JSON không có từ trùng với các thẻ đang chọn.");
        applyEnriched(selected.map(item => customApi().mergeAiIntoItem(item, byTerm.get(key(item))).item));
        resetFallback();
        showToast("Đã bổ sung các ô trống.");
      } else {
        session.builtInWords = await loadBuiltInPoolForLang(session.lang);
        if (av !== session) return;
        resetFallback();
        showRows(result.items);
      }
    });
  }

  function enrichWords(parseBulk) {
    editorTask("Đang kiểm tra và bổ sung…", async function (session) {
      const manual = session.tab === "manual";
      let items;
      if (parseBulk) {
        items = store().parseBulkVocabText(el("avBulkText").value, { lang: session.lang });
        if (!items.length) throw new Error("Chưa đọc được từ nào. Kiểm tra nội dung hoặc tệp đã chọn.");
        items.forEach(function (item) { item.lang = session.lang; item.source = "bulk"; });
      } else if (manual) {
        if (!session.manual.term?.trim()) throw new Error("Nhập từ hoặc cụm từ trước.");
        items = [session.manual];
      } else {
        items = session[session.tab].filter(row => row.selected);
      }
      session.builtInWords = await loadBuiltInPoolForLang(session.lang);
      if (av !== session) return;
      resetFallback();
      if (parseBulk && !el("avBulkAutoEnrich").checked) return showRows(items);
      const result = await customApi().enrichBatchWithAi(items, {
        ...aiOptions(session), builtInWords: session.builtInWords, strict: true,
        onProgress: function (p) {
          if (av === session) el("avProgress").textContent = "Bổ sung AI · " + p.done + "/" + p.total;
        }
      });
      if (av !== session) return;
      if (parseBulk) showRows(result.items);
      else applyEnriched(result.items);
      if (result.needsFallback || result.error) showFallback(result, true);
      else if (!parseBulk) showToast("Đã kiểm tra các ô trống.");
    });
  }

  function setOcrMode(mode) {
    av.mode = mode;
    el("avOcrModes").querySelectorAll("[data-ocr-mode]").forEach(function (button) {
      button.setAttribute("aria-pressed", button.dataset.ocrMode === mode);
    });
    resetFallback();
  }

  function clearImage() {
    av.image = null;
    el("avOcrCameraInput").value = "";
    el("avOcrFileInput").value = "";
    el("avImage").removeAttribute("src");
    el("avImageStrip").hidden = true;
    el("avImageInfo").textContent = "";
    el("btnAvRunOcr").disabled = true;
    el("avDropzone").classList.remove("is-over");
  }

  function ocrActive() {
    return topDialog() === el("addVocabModal") && av?.tab === "ocr" && !av.busy;
  }

  function chooseImage(file) {
    if (!file || !ocrActive()) return;
    clearImage();
    editorTask("Đang nén ảnh trên thiết bị…", async function (session) {
      const image = await customApi().compressImageToJpeg(file, { maxBytes: 400 * 1024 - 1 });
      if (av !== session) return;
      if (image.byteLength >= 400 * 1024) throw new Error("Ảnh quá lớn. Hãy cắt bớt viền và thử lại.");
      session.image = image;
      el("avImage").src = image.dataUrl;
      el("avImageInfo").textContent = image.width + " × " + image.height + " px · " + (image.byteLength / 1024).toFixed(1) + " KB";
      el("avImageStrip").hidden = false;
      el("btnAvRunOcr").disabled = false;
      resetFallback();
    });
  }

  function handlePaste(ev) {
    if (!ocrActive()) return;
    const image = Array.from(ev.clipboardData?.items || []).find(item => item.type.startsWith("image/"));
    if (!image) return;
    ev.preventDefault();
    chooseImage(image.getAsFile());
  }

  function runOcr() {
    if (!av.image) return;
    editorTask("Đang quét ảnh…", async function (session) {
      session.builtInWords = await loadBuiltInPoolForLang(session.lang);
      if (av !== session) return;
      const result = await customApi().extractVocabFromImage(session.image, {
        ...aiOptions(session), builtInWords: session.builtInWords, deckId: session.deckId
      });
      if (av !== session) return;
      if (result.needsFallback) return showFallback(result, false);
      if (!result.ok) throw new Error(result.error);
      resetFallback();
      showRows(result.items);
    });
  }

  function bindVocabEditor() {
    el("avDeckSelect").addEventListener("change", function () { refreshDeckSelect(); });
    el("avTabs").addEventListener("click", function (ev) {
      if (ev.target.dataset.tab && ev.target.dataset.tab !== av.tab) setTab(ev.target.dataset.tab);
    });
    el("avTabs").addEventListener("keydown", function (ev) {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(ev.key)) return;
      ev.preventDefault();
      const tabs = Array.from(el("avTabs").children);
      const next = ev.key === "Home" ? 0 : ev.key === "End" ? 2 :
        (tabs.indexOf(ev.target) + (ev.key === "ArrowLeft" ? 2 : 1)) % 3;
      tabs[next].click();
      tabs[next].focus();
    });
    el("avManual").addEventListener("submit", saveManual);
    el("avManual").addEventListener("input", updateField);
    el("avManual").addEventListener("click", function (ev) {
      if (ev.target.closest("#btnAvEnrich")) enrichWords(false);
    });
    el("avBulkFile").addEventListener("change", function () {
      const file = this.files[0];
      if (!file) return;
      this.value = "";
      editorTask("Đang đọc tệp…", async function (session) {
        const text = await file.text();
        if (session === av) el("avBulkText").value = text;
      });
    });
    el("btnAvParseBulk").addEventListener("click", function () { enrichWords(true); });
    el("btnAvReEnrich").addEventListener("click", function () { enrichWords(false); });
    el("avPreviewList").addEventListener("input", updateField);
    el("avPreviewList").addEventListener("change", function (ev) {
      const target = ev.target.closest("[data-pick]");
      if (!target) return;
      const node = target.closest("[data-row]");
      const i = Number(node.dataset.row);
      const row = av[av.tab][i];
      if (!row || ["batch_dup", "invalid"].includes(row.dupStatus)) return;
      selectRow(row, Boolean(target.checked));
      node.querySelector(".av-tools").innerHTML = rowControls(row, i);
      updateSelection();
    });
    el("avPreviewList").addEventListener("click", function (ev) {
      const target = ev.target.closest("[data-merge]");
      if (!target) return;
      const node = target.closest("[data-row]");
      const i = Number(node.dataset.row);
      const row = av[av.tab][i];
      if (!row) return;
      selectRow(row, !row.selected);
      node.querySelector(".av-tools").innerHTML = rowControls(row, i);
      updateSelection();
    });
    function selectAll(selected) {
      av[av.tab].forEach(row => selectRow(row, selected));
      renderPreview();
    }
    el("btnAvSelectAll").addEventListener("click", function () { selectAll(true); });
    el("btnAvDeselectAll").addEventListener("click", function () { selectAll(false); });
    el("btnAvSaveBatch").addEventListener("click", saveBatch);
    el("avOcrModes").addEventListener("click", function (ev) {
      if (ev.target.dataset.ocrMode) setOcrMode(ev.target.dataset.ocrMode);
    });
    el("btnAvCamera").insertAdjacentHTML("afterbegin", svg("camera", 16));
    el("btnAvChooseImage").insertAdjacentHTML("afterbegin", svg("image", 16));
    el("btnAvCamera").addEventListener("click", function () { el("avOcrCameraInput").click(); });
    el("btnAvChooseImage").addEventListener("click", function () { el("avOcrFileInput").click(); });
    for (const id of ["avOcrCameraInput", "avOcrFileInput"]) {
      el(id).addEventListener("change", function () { chooseImage(this.files[0]); });
    }
    const drop = el("avDropzone");
    drop.addEventListener("dragover", function (ev) {
      ev.preventDefault();
      drop.classList.add("is-over");
    });
    drop.addEventListener("dragleave", function () { drop.classList.remove("is-over"); });
    drop.addEventListener("drop", function (ev) {
      ev.preventDefault();
      drop.classList.remove("is-over");
      chooseImage(ev.dataTransfer.files[0]);
    });
    document.addEventListener("paste", handlePaste);
    el("btnAvClearImage").addEventListener("click", clearImage);
    el("btnAvRunOcr").addEventListener("click", runOcr);
    el("btnAvCopyPrompt").addEventListener("click", copyPrompt);
    el("btnAvParseFallbackJson").addEventListener("click", parseFallback);
  }

  /* -------------------- Keyboard Shortcuts -------------------- */

  function onKeyDown(ev) {
    if (topDialog()) {
      if (ev.key === "Escape") { ev.preventDefault(); closeDialog(); }
      else if (ev.key === "Tab") trapDialogFocus(ev);
      return;
    }
    const tag = (ev.target && ev.target.tagName) ? ev.target.tagName.toLowerCase() : "";
      if (ev.key === "Escape") {
      closeModeMenu();
      closeHanziModal();
      closeSidebar();
      return;
    }
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if (el("hanziModal")?.classList.contains("open")) return;
    if (global.S4Dict && typeof global.S4Dict.isOpen === "function" && global.S4Dict.isOpen()) return;
    const w = currentWord();
    if (!w || state.mode === "list" || state.mode === "match") return;
    const step = activeStepMode();

    if (ev.key === "r" || ev.key === "R") {
      ev.preventDefault();
      speakWord(w);
      return;
    }
    if (ev.key === "x" || ev.key === "X") {
      ev.preventDefault();
      ignoreCurrentWord();
      return;
    }
    if (step === "flashcard") {
      const isSmartIntro = state.mode === "smart" && (Number(w._stage) || 0) === 0;
      if (isSmartIntro && (ev.key === " " || ev.key === "Enter")) {
        ev.preventDefault();
        if (!tapTooSoon()) completeSmartStep(true);
      } else if (!isSmartIntro && ev.key === " ") {
        ev.preventDefault();
        state.flipped = !state.flipped;
        renderStage();
      } else if (!isSmartIntro && state.flipped && ["1", "2", "3", "4"].includes(ev.key)) {
        ev.preventDefault();
        rateCurrent(Number(ev.key) - 1);
      }
    } else if (step === "quiz" || (step === "listen" && isListenChoiceStep(w))) {
      if (!state.quizAnswered && ["1", "2", "3", "4"].includes(ev.key)) {
        const opt = state.quizOptions[Number(ev.key) - 1];
        if (opt) { ev.preventDefault(); handleQuizPick(opt.id); }
      } else if (state.quizAnswered && ev.key === "Enter") {
        ev.preventDefault();
        continueAfterQuiz();
      }
    } else if ((step === "cloze" || (step === "listen" && !isListenChoiceStep(w))) && (state.clozeLocked || state.clozeWrongWaiting) && ev.key === "Enter") {
      ev.preventDefault();
      continueAfterCloze();
    }
  }

  /* -------------------- Bootstrap -------------------- */

  function readInitialParams() {
    const prefs = store().readPrefs();
    state.prefs = Object.assign({ accent: "uk" }, prefs);
    const params = new URLSearchParams(location.search);

    const rawLang = (params.get("lang") || "").toLowerCase();
    const rawDeck = (params.get("deck") || "").toLowerCase();
    const rawFilter = (params.get("filter") || "").toLowerCase();
    const rawTopic = params.get("topic") || "";
    const rawMode = (params.get("mode") || "").toLowerCase();
    const rawLevel = (params.get("level") || "").trim();

    if (rawLevel && rawLevel !== "all") state.levelFilter = rawLevel;

    if (language(rawLang)) state.lang = rawLang;
    else if (rawDeck === "hsk" || rawDeck === "hsk_core" || rawDeck === "library_zh") state.lang = "zh";
    else state.lang = language(prefs.lang) ? prefs.lang : "en";

    const personal = store().getCustomDecks().find(d => d.id === params.get("deck"));
    const mappedDeck = personal ? personal.id : (Object.hasOwn(DECK_ALIAS, rawDeck) ? DECK_ALIAS[rawDeck] : "all");
    if (mappedDeck === "library") state.deckId = state.lang === "zh" ? "library_zh" : "library_en";
    else state.deckId = mappedDeck;

    const deck = personal || store().getDeckMeta(state.deckId);
    if (deck) state.lang = deck.lang;

    if (rawFilter === "due" || rawTopic === "ALL_DUE" || rawMode === "due") {
      state.dueOnly = true;
      state.mode = "smart";
    } else if (MODES.some(function (m) { return m.id === rawMode; })) {
      state.mode = rawMode;
    }
  }

  function init() {
    if (!store()) return;
    if (global.S4UI && typeof global.S4UI.registerAudioStopper === "function") {
      global.S4UI.registerAudioStopper(stopLocalAudio);
    }

    readInitialParams();
    bindCustomUi();
    applyCourseAccent();
    if (document.body) document.body.classList.toggle("dark", document.documentElement.classList.contains("dark"));
    syncThemeButton();
    renderSidebar();
    renderModeBar();

    el("btnThemeToggle")?.addEventListener("click", toggleTheme);
    el("modeDdBtn")?.addEventListener("click", function (ev) {
      ev.stopPropagation();
      const menu = el("modeDdMenu");
      if (!menu) return;
      const open = menu.classList.toggle("open");
      el("modeDdBtn").setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (ev) {
      if (!ev.target.closest || !ev.target.closest("#modeDdWrap")) closeModeMenu();
    });
    el("btnOpenSidebar")?.addEventListener("click", openSidebar);
    el("btnCloseSidebar")?.addEventListener("click", closeSidebar);
    el("sidebarBackdrop")?.addEventListener("click", closeSidebar);
    el("btnReviewDue")?.addEventListener("click", function () { switchDeck("all", true); closeSidebar(); });
    el("btnCloseHanzi")?.addEventListener("click", closeHanziModal);
    el("hanziModal")?.addEventListener("click", function (e) { if (e.target === e.currentTarget) closeHanziModal(); });
    el("btnHwAnimate")?.addEventListener("click", function () {
      if (state.hwWriter && typeof state.hwWriter.animateCharacter === "function") state.hwWriter.animateCharacter();
      else mountHanziChar(state.hwChars[state.hwIdx], false);
    });
    el("btnHwQuiz")?.addEventListener("click", function () {
      mountHanziChar(state.hwChars[state.hwIdx], true);
    });
    el("levelSelect")?.addEventListener("change", function () {
      state.levelFilter = el("levelSelect").value;
      state.topicFilter = "all";
      state.listPage = 1;
      refreshSidebarFilters();
      buildSessionQueue();
      updateTopbarMeta();
      renderStage();
    });
    el("topicSelect")?.addEventListener("change", function () {
      state.topicFilter = el("topicSelect").value;
      state.listPage = 1;
      buildSessionQueue();
      updateTopbarMeta();
      renderStage();
    });

    document.addEventListener("keydown", onKeyDown);
    global.addEventListener("lp-vocab-srs-updated", renderSidebar);
    const stageHost = el("stageRoot");
    if (stageHost) {
      const openDictTrigger = function (trigger) {
        if (!trigger || !global.S4Dict) return;
        const term = trigger.getAttribute("data-dict-term");
        if (!term) return;
        const kind = trigger.getAttribute("data-dict-kind") || "";
        const holder = (kind === "example" || (trigger.classList && trigger.classList.contains("lp-ex-tap-word")))
          ? (trigger.closest && trigger.closest("li, .ex-item, .example-item, .ex-row, p, div"))
          : null;
        const contextSentence = holder && holder.textContent
          ? holder.textContent.replace(/^[\s•·\-]+/, "").replace(/\s+/g, " ").trim().slice(0, 360)
          : "";
        global.S4Dict.open(term, {
          kind: kind,
          contextSentence: contextSentence,
          parentWord: trigger.getAttribute("data-parent-word") || "",
          parentDefVi: trigger.getAttribute("data-parent-vi") || "",
          course: trigger.getAttribute("data-dict-course") || "ielts",
          lang: state.lang === "zh" ? "zh" : "en"
        });
      };
      stageHost.addEventListener("click", function (ev) {
        const trigger = ev.target && ev.target.closest ? ev.target.closest("[data-dict-term]") : null;
        if (!trigger) return;
        const sel = global.getSelection && global.getSelection();
        if (sel && !sel.isCollapsed && sel.toString().trim().length >= 2) return;
        ev.preventDefault();
        ev.stopPropagation();
        openDictTrigger(trigger);
      });
      stageHost.addEventListener("keydown", function (ev) {
        if (ev.key !== "Enter" && ev.key !== " ") return;
        const trigger = ev.target && ev.target.closest ? ev.target.closest("[data-dict-term]") : null;
        if (!trigger || trigger.tagName === "BUTTON") return;
        ev.preventDefault();
        ev.stopPropagation();
        openDictTrigger(trigger);
      });
    }
    loadScopeData();
  }

  global.LPVocabHubEngine = {
    init: init,
    holdContrast: holdContrast,
    continueAfterQuiz: continueAfterQuiz,
    switchLanguage: switchLanguage,
    switchDeck: switchDeck,
    switchMode: switchMode,
    stopVocabAudio: stopVocabAudio
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})(typeof window !== "undefined" ? window : globalThis);
