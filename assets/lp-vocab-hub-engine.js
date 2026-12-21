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
    { id: "smart", label: "Smart Learn", icon: "zap" },
    { id: "flashcard", label: "Flashcard", icon: "layers" },
    { id: "quiz", label: "Trắc nghiệm", icon: "checkCircle" },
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
    arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'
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
    flipped: false,
    quizOptions: [],
    quizAnswered: false,
    quizPickedId: "",
    clozeAnswered: false,
    clozeCorrect: false,
    clozeHint: "",
    clozeInput: "",
    matchBatch: null,
    matchSelected: null,
    matchMatchedIds: new Set(),
    matchWrongPair: null,
    matchOffset: 0,
    contrastHeld: false,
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
  function syn() { return global.LPVocabSynonyms; }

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

  function scheduleAutoPlay(word) {
    if (!word || !state.prefs.autoAudio) return;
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
    const isDark = document.documentElement.classList.contains("dark");
    const next = !isDark;
    document.documentElement.classList.toggle("dark", next);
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
    if (state.dueOnly && state.deckId === "all") {
      return state.lang === "zh" ? "Ôn từ đến hạn — Tiếng Trung" : "Ôn từ đến hạn — Tiếng Anh";
    }
    if (state.deckId === "all") {
      return state.lang === "zh" ? "Tổng hợp Tiếng Trung" : "Tổng hợp Tiếng Anh";
    }
    const meta = store().getDeckMeta(state.deckId);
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

  function renderSidebar() {
    const langSwitch = el("langSwitch");
    const enStat = store().computeLanguageStats("en");
    const zhStat = store().computeLanguageStats("zh");
    const statMap = { en: enStat, zh: zhStat };
    if (langSwitch) {
      langSwitch.innerHTML = store().LANGUAGES.map(function (l) {
        const st = statMap[l.id] || { due: 0 };
        return '<button type="button" role="tab" aria-selected="' + (state.lang === l.id ? "true" : "false") + '" class="lang-pill' + (state.lang === l.id ? " active" : "") + '" data-lang="' + esc(l.id) + '">' +
          '<span>' + esc(l.name) + '</span>' +
          '<span class="due-badge' + (st.due > 0 ? "" : " is-zero") + '">' + st.due + '</span>' +
          '</button>';
      }).join("");
      langSwitch.querySelectorAll("[data-lang]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          switchLanguage(btn.getAttribute("data-lang"));
        });
      });
    }

    const activeStat = statMap[state.lang] || enStat;
    if (el("sumDue")) el("sumDue").textContent = activeStat.due.toLocaleString("en-US");
    if (el("sumLearned")) el("sumLearned").textContent = activeStat.learned.toLocaleString("en-US");
    if (el("sumMastered")) el("sumMastered").textContent = activeStat.mastered.toLocaleString("en-US");
    if (el("btnReviewDueText")) {
      el("btnReviewDueText").textContent = activeStat.due > 0
        ? ("Ôn " + activeStat.due.toLocaleString("en-US") + " từ đến hạn")
        : "Không có từ đến hạn";
    }

    const decks = store().getBuiltInDecks(state.lang);
    if (el("deckCountLabel")) el("deckCountLabel").textContent = decks.length + " bộ";
    const deckList = el("deckList");
    if (deckList) {
      const allActive = state.deckId === "all";
      let html = '<button type="button" class="deck-card' + (allActive ? " active" : "") + '" style="--deck-accent:var(--lg-accent,var(--primary));" data-deck="all">' +
        '<div class="deck-top"><span class="deck-name">Tất cả ' + (state.lang === "zh" ? "Tiếng Trung" : "Tiếng Anh") + '</span>' +
        '<span class="due-badge' + (activeStat.due > 0 ? "" : " is-zero") + '">' + activeStat.due + '</span></div>' +
        '<div class="deck-tag">Gom toàn bộ bộ từ cùng ngôn ngữ</div>' +
        '<div class="deck-meta"><span>Đã học: ' + activeStat.learned.toLocaleString("en-US") + '</span><span>' + activeStat.totalCatalog.toLocaleString("en-US") + ' từ</span></div>' +
        '</button>';

      decks.forEach(function (d) {
        const ds = store().computeDeckStats(d.id);
        const pct = ds.totalCatalog > 0 ? Math.min(100, Math.round((ds.learned / ds.totalCatalog) * 100)) : 0;
        const isActive = state.deckId === d.id;
        html += '<button type="button" class="deck-card' + (isActive ? " active" : "") + '" style="--deck-accent:' + esc(d.accent) + ';" data-deck="' + esc(d.id) + '">' +
          '<div class="deck-top"><span class="deck-name">' + esc(d.title) + '</span>' +
          '<span class="due-badge' + (ds.due > 0 ? "" : " is-zero") + '">' + ds.due + '</span></div>' +
          '<div class="deck-tag">' + esc(d.tag) + '</div>' +
          '<div class="deck-meta"><span>' + ds.learned.toLocaleString("en-US") + '/' + ds.totalCatalog.toLocaleString("en-US") + ' từ (' + pct + '%)</span>' +
          (ds.due > 0 ? ('<span style="color:var(--danger);">' + ds.due + ' đến hạn</span>') : '<span>Ổn định</span>') +
          '</div>' +
          '<div class="deck-bar"><div class="deck-bar-fill" style="width:' + pct + '%;background:' + esc(d.accent) + ';"></div></div>' +
          '</button>';
      });
      deckList.innerHTML = html;
      deckList.querySelectorAll("[data-deck]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          switchDeck(btn.getAttribute("data-deck"), false);
          closeSidebar();
        });
      });
    }

    const auxNote = el("auxNote");
    if (auxNote) {
      if (state.lang === "en") {
        const lis = activeStat.byDeck.ielts_listening || { learned: 0, due: 0 };
        const rd = activeStat.byDeck.ielts_reading || { learned: 0, due: 0 };
        auxNote.innerHTML = 'Tổng Tiếng Anh đã bao gồm tiến độ từ kèm bài học: <b>Listening</b> (' + lis.learned + ' đã học, ' + lis.due + ' đến hạn) &amp; <b>Reading</b> (' + rd.learned + ' đã học, ' + rd.due + ' đến hạn).';
      } else {
        auxNote.innerHTML = 'Tiến độ HSK 1–6, HSK 3.0 &amp; Tủ Sách Trung được giữ nguyên 100% ở <code>lp_hsk_vocab_srs_v1</code>.';
      }
    }
  }

  function renderModeBar() {
    const bar = el("modeBar");
    if (!bar) return;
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

  function updateTopbarMeta() {
    const t = el("topbarTitle");
    const s = el("topbarSub");
    if (t) t.textContent = currentDeckTitle();
    if (s) {
      if (state.loading) s.textContent = "Đang nạp dữ liệu...";
      else {
        const scoped = getScopedWords();
        const extra = state.lang === "en" && state.deckId === "all" && state.loadedDeckIds.length
          ? (" • Đã nạp: " + state.loadedDeckIds.map(function (id) {
              const m = store().getDeckMeta(id);
              return m ? m.shortTitle : id;
            }).join(", "))
          : "";
        s.textContent = scoped.length.toLocaleString("en-US") + " từ trong phạm vi" + extra;
      }
    }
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
        } else {
          if (state.dueOnly) {
            const st = store().computeLanguageStats("en");
            ["ielts_core", "toeic_core", "ielts_speaking_vocab", "library_en"].forEach(function (id) {
              if (st.byDeck[id] && st.byDeck[id].due > 0) targetDecks.push(id);
            });
          }
          if (!targetDecks.length) targetDecks = ["ielts_core", "library_en"];
        }
      } else {
        targetDecks = [state.deckId];
      }

      const merged = [];
      const seen = new Set();
      const loadedIds = [];
      for (let i = 0; i < targetDecks.length; i++) {
        const id = targetDecks[i];
        const res = await store().loadDeck(id, { basePrefix: BASE_PREFIX });
        if (seq !== state.loadSeq) return;
        loadedIds.push(id);
        (res.words || []).forEach(function (w) {
          const uid = w.srsKey + "::" + w.id;
          if (seen.has(uid)) return;
          seen.add(uid);
          merged.push(w);
        });
      }

      if (seq !== state.loadSeq) return;
      state.loadedDeckIds = loadedIds;
      state.pool = merged;
      state.loading = false;
      refreshSidebarFilters();
      buildSessionQueue();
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
    state.loading = true;
    renderStage();
    try {
      const res = await store().loadDeck(deckId, { basePrefix: BASE_PREFIX });
      const seen = new Set(state.pool.map(function (w) { return w.srsKey + "::" + w.id; }));
      (res.words || []).forEach(function (w) {
        const uid = w.srsKey + "::" + w.id;
        if (!seen.has(uid)) { seen.add(uid); state.pool.push(w); }
      });
      state.loadedDeckIds.push(deckId);
      state.loading = false;
      refreshSidebarFilters();
      buildSessionQueue();
      updateTopbarMeta();
      renderStage();
    } catch (e) {
      state.loading = false;
      state.loadError = "Không nạp thêm được bộ từ: " + deckId;
      renderStage();
    }
  }

  /* -------------------- Session & Queue -------------------- */

  function buildSessionQueue() {
    const scoped = getScopedWords();
    state.cursor = 0;
    state.doneCount = 0;
    state.matchOffset = 0;
    resetCardState();

    if (state.mode === "list") {
      state.queue = scoped;
      return;
    }

    const qMode = state.dueOnly ? "due" : "mix";
    let built = store().buildStudyQueue(scoped, {
      mode: qMode,
      queueOrder: state.prefs.queueOrder,
      dailyNewLimit: state.prefs.dailyNewLimit,
      reviewCap: state.prefs.reviewCap
    });

    if (!built.length && !state.dueOnly && scoped.length) {
      built = scoped.slice(0, Math.min(20, scoped.length));
    }

    state.queue = built.map(function (w) {
      const rec = store().getWordSrs(w);
      const isNew = !rec || !Number(rec.reps || 0);
      return Object.assign({}, w, {
        _isNew: isNew,
        _step: isNew ? "flashcard" : "quiz",
        _lapsed: false,
        _relearned: false,
        _rated: false
      });
    });

    if (state.mode === "match") prepareMatchBatch();
    else prepareActiveCardInteractive();
  }

  function resetCardState() {
    cancelAutoAdvance();
    state.flipped = false;
    state.quizOptions = [];
    state.quizAnswered = false;
    state.quizPickedId = "";
    state.clozeAnswered = false;
    state.clozeCorrect = false;
    state.clozeHint = "";
    state.clozeInput = "";
    state.contrastHeld = false;
  }

  function currentWord() {
    return state.queue[state.cursor] || null;
  }

  function activeStepMode() {
    const w = currentWord();
    if (!w) return state.mode;
    if (state.mode === "smart") return w._step || "flashcard";
    return state.mode;
  }

  function prepareActiveCardInteractive() {
    const w = currentWord();
    if (!w) return;
    const step = activeStepMode();
    if (step === "quiz") {
      const dists = syn().pickSafeDistractors(w, getScopedWords(), 3, {
        lang: w.lang,
        excludeSamePinyin: w.lang === "zh"
      });
      state.quizOptions = shuffle([w].concat(dists));
    }
  }

  function prepareMatchBatch() {
    const scoped = getScopedWords();
    const start = state.matchOffset % Math.max(1, scoped.length || 1);
    const slice = scoped.slice(start).concat(scoped.slice(0, start));
    const batch = syn().pickSafeMatchBatch(slice, Math.min(6, scoped.length), {
      lang: state.lang,
      maxDefLen: 72
    });
    state.matchBatch = {
      items: batch.items,
      cuesById: batch.cuesById,
      defKeyById: batch.defKeyById,
      displayDefById: batch.displayDefById,
      leftOrder: shuffle(batch.items),
      rightOrder: shuffle(batch.items)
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
      state.queue.push(Object.assign({}, w, { _lapsed: true, _step: "flashcard" }));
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
    const w = currentWord();
    if (!w) return;
    const q = Number(quality);
    const relearned = Boolean(w._lapsed && q >= 1);
    store().recordReview(w, q, { relearned: relearned });
    if (q === 0) {
      advanceCard(true);
    } else {
      advanceCard(false);
    }
  }

  function holdContrast() {
    cancelAutoAdvance();
    state.contrastHeld = true;
    const btn = document.querySelector(".lp-syn-hold-btn");
    if (btn) btn.innerHTML = '<span>Đang giữ xem</span>';
  }

  function continueAfterQuiz() {
    cancelAutoAdvance();
    const w = currentWord();
    if (!w) return;
    if (state.mode === "smart" && w._isNew && w._step === "quiz") {
      w._step = "cloze";
      resetCardState();
      renderStage();
      scheduleAutoPlay(w);
      return;
    }
    advanceCard(false);
  }

  function handleQuizPick(pickedId) {
    if (state.quizAnswered) return;
    const w = currentWord();
    if (!w) return;
    state.quizAnswered = true;
    state.quizPickedId = pickedId;
    const isCorrect = String(pickedId) === String(w.id);

    if (state.mode === "smart") {
      if (isCorrect) {
        if (!w._isNew || w._lapsed) {
          store().recordReview(w, w._lapsed ? 2 : 2, { relearned: w._lapsed });
        }
      } else {
        store().recordReview(w, 0);
        w._lapsed = true;
      }
      renderSidebar();
    } else {
      store().recordReview(w, isCorrect ? 2 : 0);
      renderSidebar();
    }

    renderStage();
    if (isCorrect && !state.contrastHeld) {
      const hasSyn = syn().findSynonymsInPool(w, getScopedWords(), { maxPeers: 1 }).length > 0;
      state.autoAdvanceTimer = setTimeout(function () {
        if (!state.contrastHeld) continueAfterQuiz();
      }, hasSyn ? 2200 : 1200);
    }
  }

  function handleClozeSubmit(rawVal) {
    const w = currentWord();
    if (!w) return;
    const val = String(rawVal || "").trim();
    state.clozeInput = val;
    if (!val) return;

    const cleanTarget = w.word.toLowerCase().trim();
    const cleanInput = val.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
    const exactOk = cleanInput === cleanTarget ||
      (w.lang === "zh" && w.trad && val === w.trad) ||
      (w.lang === "zh" && w.pinyin && cleanInput === w.pinyin.toLowerCase().replace(/\s+/g, ""));

    if (exactOk) {
      state.clozeAnswered = true;
      state.clozeCorrect = true;
      state.clozeHint = "";
      store().recordReview(w, w._lapsed ? 2 : 2, { relearned: w._lapsed });
      renderSidebar();
      renderStage();
      return;
    }

    // Synonym Guard: soft hint without deducting SRS
    const synRes = syn().checkClozeSynonym(val, w, getScopedWords(), { lang: w.lang });
    if (synRes && synRes.isSynonym) {
      state.clozeAnswered = false;
      state.clozeCorrect = false;
      state.clozeHint = synRes.hintText;
      renderStage();
      return;
    }

    state.clozeAnswered = true;
    state.clozeCorrect = false;
    state.clozeHint = "";
    store().recordReview(w, 0);
    w._lapsed = true;
    renderSidebar();
    renderStage();
  }

  function handleMatchTap(side, id) {
    const batch = state.matchBatch;
    if (!batch || state.matchMatchedIds.has(id)) return;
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

    const aId = state.matchSelected.id;
    const bId = id;
    const sameId = aId === bId;
    // Allow cross-match if two rendered definitions collided identically
    const sameDisplayKey = batch.defKeyById[aId] && batch.defKeyById[aId] === batch.defKeyById[bId];

    if (sameId || sameDisplayKey) {
      const targetWord = batch.items.find(function (x) { return x.id === aId; });
      if (sameId) {
        state.matchMatchedIds.add(aId);
      } else {
        state.matchMatchedIds.add(aId);
        state.matchMatchedIds.add(bId);
      }
      if (targetWord) speakWord(targetWord);
      state.matchSelected = null;
      state.matchWrongPair = null;
      renderStage();
    } else {
      state.matchWrongPair = [aId, bId];
      state.matchSelected = null;
      renderStage();
      setTimeout(function () {
        state.matchWrongPair = null;
        renderStage();
      }, 480);
    }
  }

  /* -------------------- Switching & Actions -------------------- */

  function switchLanguage(lang) {
    if (!lang || (lang !== "en" && lang !== "zh")) return;
    if (state.lang === lang) return;
    state.lang = lang;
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
  }
  function closeSidebar() {
    el("sidebar")?.classList.remove("open");
    el("sidebarBackdrop")?.classList.remove("open");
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

  /* -------------------- Settings Modal -------------------- */

  function openSettingsModal() {
    el("setDailyNew").value = state.prefs.dailyNewLimit;
    el("setReviewCap").value = state.prefs.reviewCap;
    el("setQueueOrder").value = state.prefs.queueOrder;
    el("setAccent").value = state.prefs.accent || "uk";
    el("setAutoAudio").checked = state.prefs.autoAudio !== false;
    el("settingsModal")?.classList.add("open");
  }
  function closeSettingsModal() {
    el("settingsModal")?.classList.remove("open");
  }
  function saveSettings() {
    state.prefs = store().writePrefs({
      dailyNewLimit: Math.max(1, Math.min(200, Number(el("setDailyNew").value) || 20)),
      reviewCap: Math.max(5, Math.min(500, Number(el("setReviewCap").value) || 100)),
      queueOrder: el("setQueueOrder").value || "mix",
      accent: el("setAccent").value || "uk",
      autoAudio: Boolean(el("setAutoAudio").checked)
    });
    closeSettingsModal();
    buildSessionQueue();
    renderStage();
  }

  /* -------------------- Rendering -------------------- */

  function renderDeckBadge(w) {
    const meta = store().getDeckMeta(w.deckId);
    const label = meta ? meta.shortTitle : (w.deckId || "");
    return '<span class="chip is-accent">' + esc(label) + '</span>';
  }

  function renderAudioButtons(w) {
    if (w.lang === "zh") {
      return '<div class="audio-row">' +
        '<button type="button" class="lp-btn is-sm" data-act="speak" data-acc="zh">' + svg("volume", 15) + '<span>Nghe</span></button>' +
        '<button type="button" class="lp-btn is-sm" data-act="hanzi">' + svg("pen", 14) + '<span>Viết nét</span></button>' +
        '</div>';
    }
    return '<div class="audio-row">' +
      '<button type="button" class="lp-btn is-sm" data-act="speak" data-acc="uk">' + svg("volume", 14) + '<span>UK</span></button>' +
      '<button type="button" class="lp-btn is-sm" data-act="speak" data-acc="us">' + svg("volume", 14) + '<span>US</span></button>' +
      '</div>';
  }

  function renderExamplesBlock(w) {
    if (!w.examples || !w.examples.length) return "";
    const html = w.examples.slice(0, 3).map(function (ex) {
      return '<div class="ex-item">' + safeExampleHtml(ex) + '</div>';
    }).join("");
    return '<div class="info-block"><div class="info-label">Ví dụ ngữ cảnh</div>' + html + '</div>';
  }

  function renderWordDetails(w) {
    let out = '<div class="fc-meaning">' + esc(w.defVi || w.defEn || "(Chưa có nghĩa)") + '</div>';
    if (w.defEn) out += '<div class="fc-en-def">' + esc(w.defEn) + '</div>';
    if (w.col && w.col.length) {
      out += '<div class="info-block"><div class="info-label">Collocations</div><div class="chip-row">' +
        w.col.slice(0, 6).map(function (c) { return '<span class="chip">' + esc(c) + '</span>'; }).join("") + '</div></div>';
    }
    if (w.wf && w.wf.length) {
      out += '<div class="info-block"><div class="info-label">Word Family</div><div class="chip-row">' +
        w.wf.slice(0, 6).map(function (c) { return '<span class="chip">' + esc(c) + '</span>'; }).join("") + '</div></div>';
    }
    if (w.trap) {
      out += '<div class="info-block is-trap"><div class="info-label">Lưu ý / Bẫy thường gặp</div>' + esc(w.trap) + '</div>';
    }
    out += renderExamplesBlock(w);
    const contrast = syn().renderContrastBoxHtml(w, getScopedWords(), {
      lang: w.lang,
      compact: true,
      maxPeers: 3
    });
    if (contrast) out += contrast;
    return out;
  }

  function renderSessionHeader() {
    const total = state.queue.length;
    const pct = total ? Math.min(100, Math.round((Math.min(state.cursor, total) / total) * 100)) : 0;
    const stepLbl = state.mode === "smart" ? ("Smart • " + activeStepMode().toUpperCase()) : state.mode.toUpperCase();
    return '<div class="session-bar">' +
      '<span>' + esc(stepLbl) + '</span>' +
      '<div class="session-track"><div class="session-fill" style="width:' + pct + '%;"></div></div>' +
      '<span>' + Math.min(state.cursor + 1, total) + '/' + total + '</span>' +
      '</div>';
  }

  function renderFlashcard(w) {
    const isZh = w.lang === "zh";
    let html = renderSessionHeader() + '<div class="stage-card">';
    html += '<div class="card-meta-row">' +
      '<div class="chip-row">' + renderDeckBadge(w) +
      (w.pos ? ('<span class="chip">' + esc(w.pos) + '</span>') : '') +
      (w.level ? ('<span class="chip">' + esc(w.level === "3m" ? "HSK 3.0" : (isZh ? "HSK " + w.level : "Chặng " + w.level)) + '</span>') : '') +
      '</div>' +
      '<div class="chip-row">' +
      '<button type="button" class="lp-btn is-sm" data-act="dict" title="Tra từ điển">' + svg("book", 13) + '<span>Từ điển</span></button>' +
      '<button type="button" class="lp-btn is-sm is-danger" data-act="ignore" title="Đánh dấu đã thuộc / bỏ qua">' + svg("ban", 13) + '<span>Bỏ qua</span></button>' +
      '</div></div>';

    html += '<div class="fc-front" data-act="flip">' +
      '<div class="fc-word' + (isZh ? " is-zh" : "") + '">' + esc(w.word) + '</div>' +
      (isZh && w.trad && w.trad !== w.word ? ('<div class="fc-trad">Phồn thể: ' + esc(w.trad) + '</div>') : '') +
      (isZh && w.pinyin ? ('<div class="fc-phon">' + esc(w.pinyin) + '</div>') : '') +
      (!isZh && w.ipa ? ('<div class="fc-phon">' + esc(w.ipa) + '</div>') : '') +
      (isZh && w.hanViet ? ('<div class="fc-hv">Hán-Việt: ' + esc(w.hanViet) + (w.radical ? (" • Bộ " + esc(w.radical)) : "") + '</div>') : '') +
      (!state.flipped ? '<div class="chip" style="margin-top:4px;">Chạm để lật xem nghĩa (Space)</div>' : '') +
      '</div>';

    html += renderAudioButtons(w);

    if (state.flipped) {
      html += '<div class="fc-divider"></div>' + renderWordDetails(w);
      if (state.mode === "smart" && w._isNew && w._step === "flashcard") {
        html += '<button type="button" class="lp-btn is-primary" data-act="to-quiz" style="width:100%;">Tiếp sang Trắc nghiệm ' + svg("arrowRight", 16) + '</button>';
      } else {
        html += '<div class="srs-row">' +
          '<button type="button" class="srs-btn q0" data-rate="0"><span>Quên</span><small>10 phút</small></button>' +
          '<button type="button" class="srs-btn q1" data-rate="1"><span>Khó</span><small>Ngắn lại</small></button>' +
          '<button type="button" class="srs-btn q2" data-rate="2"><span>Tốt</span><small>Đúng lịch</small></button>' +
          '<button type="button" class="srs-btn q3" data-rate="3"><span>Dễ</span><small>Kéo dài</small></button>' +
          '</div>';
      }
    } else {
      html += '<button type="button" class="lp-btn is-primary" data-act="flip" style="width:100%;">Hiện đáp án</button>';
    }

    html += '</div>';
    return html;
  }

  function renderQuiz(w) {
    const isZh = w.lang === "zh";
    let html = renderSessionHeader() + '<div class="stage-card">';
    html += '<div class="card-meta-row">' + renderDeckBadge(w) + '<span class="chip">Chọn nghĩa đúng (Phím 1–4)</span></div>';
    html += '<div class="fc-front" style="cursor:default;padding:10px 4px;">' +
      '<div class="fc-word' + (isZh ? " is-zh" : "") + '">' + esc(w.word) + '</div>' +
      (isZh && w.pinyin ? ('<div class="fc-phon">' + esc(w.pinyin) + '</div>') : '') +
      (!isZh && w.ipa ? ('<div class="fc-phon">' + esc(w.ipa) + '</div>') : '') +
      '</div>' + renderAudioButtons(w);

    html += '<div class="quiz-grid">';
    state.quizOptions.forEach(function (opt, idx) {
      let cls = "quiz-opt";
      if (state.quizAnswered) {
        if (String(opt.id) === String(w.id)) cls += " is-correct";
        else if (String(opt.id) === String(state.quizPickedId)) cls += " is-wrong";
      }
      const def = opt.defVi || opt.defEn || opt.word;
      html += '<button type="button" class="' + cls + '" data-quiz="' + esc(opt.id) + '"' + (state.quizAnswered ? " disabled" : "") + '>' +
        '<span class="chip" style="margin-right:6px;">' + (idx + 1) + '</span>' + esc(def) + '</button>';
    });
    html += '</div>';

    if (state.quizAnswered) {
      const ok = String(state.quizPickedId) === String(w.id);
      html += '<div class="feedback-box ' + (ok ? "is-ok" : "is-bad") + '">' +
        (ok ? "Chính xác!" : ("Chưa đúng. Đáp án: " + esc(w.defVi || w.defEn))) + '</div>';
      const contrast = syn().renderContrastBoxHtml(w, getScopedWords(), {
        lang: w.lang,
        compact: true,
        showHoldBtn: true,
        holdCallbackExpr: "window.LPVocabHubEngine.holdContrast()",
        continueCallbackExpr: "window.LPVocabHubEngine.continueAfterQuiz()"
      });
      if (contrast) html += contrast;
      html += '<button type="button" class="lp-btn is-primary" data-act="quiz-next" style="width:100%;">Tiếp tục ' + svg("arrowRight", 16) + '</button>';
    }
    html += '</div>';
    return html;
  }

  function renderMatch() {
    const batch = state.matchBatch;
    if (!batch || !batch.items.length) {
      return '<div class="state-box"><h3>Chưa đủ từ để ghép cặp</h3><p>Hãy chọn bộ từ có ít nhất 2 mục từ.</p></div>';
    }
    const allDone = state.matchMatchedIds.size >= batch.items.length;
    let html = '<div class="stage-card">';
    html += '<div class="card-meta-row"><span class="chip is-accent">Ghép cặp từ — nghĩa</span>' +
      '<span class="chip">' + state.matchMatchedIds.size + '/' + batch.items.length + ' cặp</span></div>';

    html += '<div class="match-grid"><div class="match-col">';
    batch.leftOrder.forEach(function (w) {
      const isMatched = state.matchMatchedIds.has(w.id);
      const isSel = state.matchSelected && state.matchSelected.side === "L" && state.matchSelected.id === w.id;
      const isWrong = state.matchWrongPair && state.matchWrongPair.includes(w.id);
      const cls = "match-tile" + (isMatched ? " matched" : "") + (isSel ? " selected" : "") + (isWrong ? " wrong" : "");
      const sub = w.lang === "zh" ? w.pinyin : w.ipa;
      html += '<button type="button" class="' + cls + '" data-mside="L" data-mid="' + esc(w.id) + '"' + (isMatched ? " disabled" : "") + '>' +
        '<b>' + esc(w.word) + '</b>' + (sub ? ('<div style="font-size:11.5px;color:var(--lg-ink-muted,var(--muted));">' + esc(sub) + '</div>') : '') + '</button>';
    });
    html += '</div><div class="match-col">';
    batch.rightOrder.forEach(function (w) {
      const isMatched = state.matchMatchedIds.has(w.id);
      const isSel = state.matchSelected && state.matchSelected.side === "R" && state.matchSelected.id === w.id;
      const isWrong = state.matchWrongPair && state.matchWrongPair.includes(w.id);
      const cls = "match-tile" + (isMatched ? " matched" : "") + (isSel ? " selected" : "") + (isWrong ? " wrong" : "");
      const cue = batch.cuesById[w.id] || "";
      const txt = batch.displayDefById[w.id] || w.defVi || w.defEn;
      html += '<button type="button" class="' + cls + '" data-mside="R" data-mid="' + esc(w.id) + '"' + (isMatched ? " disabled" : "") + '>' +
        esc(txt) + (cue ? ('<div class="lp-match-cue">' + esc(cue) + '</div>') : '') + '</button>';
    });
    html += '</div></div>';

    if (allDone) {
      html += '<div class="feedback-box is-ok">Hoàn thành ván ghép cặp!</div>' +
        '<button type="button" class="lp-btn is-primary" data-act="match-next" style="width:100%;">Ván tiếp theo ' + svg("arrowRight", 16) + '</button>';
    }
    html += '</div>';
    return html;
  }

  function renderCloze(w) {
    const isZh = w.lang === "zh";
    let html = renderSessionHeader() + '<div class="stage-card">';
    html += '<div class="card-meta-row">' + renderDeckBadge(w) + '<span class="chip">Gõ lại từ khớp nghĩa</span></div>';
    html += '<div class="fc-meaning" style="text-align:center;">' + esc(w.defVi || w.defEn) + '</div>';
    if (isZh && w.hanViet) html += '<div class="fc-hv" style="text-align:center;">Hán-Việt: ' + esc(w.hanViet) + '</div>';
    html += '<div style="text-align:center;font-size:12.5px;color:var(--lg-ink-muted,var(--muted));">Gợi ý độ dài: ' +
      (isZh ? (w.word.length + " chữ Hán") : (w.word.length + " ký tự, bắt đầu «" + w.word[0] + "»")) + '</div>';
    html += renderAudioButtons(w);

    html += '<form id="clozeForm" style="display:flex;flex-direction:column;gap:10px;">' +
      '<input type="text" class="cloze-input" id="clozeInput" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="' + (isZh ? "Gõ chữ Hán hoặc Pinyin..." : "Gõ từ tiếng Anh...") + '" value="' + esc(state.clozeInput) + '"' + (state.clozeAnswered ? " readonly" : "") + '>' +
      (state.clozeHint ? ('<div class="feedback-box is-warn">' + syn().renderClozeHintHtml(state.clozeHint) + '</div>') : '') +
      (!state.clozeAnswered ? '<button type="submit" class="lp-btn is-primary" style="width:100%;">Kiểm tra</button>' : '') +
      '</form>';

    if (state.clozeAnswered) {
      html += '<div class="feedback-box ' + (state.clozeCorrect ? "is-ok" : "is-bad") + '">' +
        (state.clozeCorrect ? ("Chính xác: " + esc(w.word)) : ("Đáp án đúng: " + esc(w.word) + (w.pinyin ? (" (" + esc(w.pinyin) + ")") : ""))) +
        '</div>' +
        '<button type="button" class="lp-btn is-primary" data-act="cloze-next" style="width:100%;">Tiếp tục ' + svg("arrowRight", 16) + '</button>';
    }
    html += '</div>';
    return html;
  }

  function renderList() {
    const scoped = getScopedWords();
    const filtered = store().searchWords(scoped, state.listQuery, 15000).filter(function (w) {
      if (state.listFilter === "all") return true;
      const st = store().getWordSrs(w);
      if (state.listFilter === "ignored") return Boolean(st && st.ignored);
      if (state.listFilter === "new") return !st || (!st.ignored && !Number(st.reps || 0));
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

      html += '<div class="word-row-card">' +
        '<div class="word-row-hd">' +
        '<div><div class="word-row-term">' + esc(w.word) + '</div>' +
        '<div style="font-size:12px;color:var(--lg-accent,var(--primary));font-weight:700;">' + esc(w.lang === "zh" ? (w.pinyin + (w.hanViet ? " • " + w.hanViet : "")) : w.ipa) + '</div></div>' +
        badge + '</div>' +
        '<div class="word-row-def">' + esc(w.defVi || w.defEn) + '</div>' +
        '<div class="chip-row" style="margin-top:auto;padding-top:4px;">' +
        '<button type="button" class="lp-btn is-sm" data-lspeak="' + esc(w.id) + '">' + svg("volume", 13) + '<span>Nghe</span></button>' +
        (w.lang === "zh" ? ('<button type="button" class="lp-btn is-sm" data-lhanzi="' + esc(w.word) + '">' + svg("pen", 13) + '<span>Nét</span></button>') : '') +
        '<button type="button" class="lp-btn is-sm" data-ldict="' + esc(w.id) + '">' + svg("book", 13) + '<span>Tra</span></button>' +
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
    return '<div style="display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;font-size:12.5px;color:var(--lg-ink-muted,var(--muted));">' +
      '<span>Nạp thêm vào phiên tổng hợp:</span>' +
      missing.map(function (id) {
        const m = store().getDeckMeta(id);
        return '<button type="button" class="lp-btn is-sm" data-append-deck="' + id + '">+ ' + esc(m ? m.shortTitle : id) + '</button>';
      }).join("") + '</div>';
  }

  function renderStage() {
    const root = el("stageRoot");
    if (!root) return;
    root.classList.toggle("is-wide", state.mode === "list");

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
        const hasMore = state.queue.length > 0;
        html = '<div class="state-box">' +
          '<h3>' + (hasMore ? "Hoàn thành phiên học!" : (state.dueOnly ? "Tuyệt vời — không còn từ đến hạn" : "Chưa có từ nào trong bộ này")) + '</h3>' +
          '<p>' + (hasMore ? ("Bạn đã hoàn thành " + state.doneCount + " lượt ôn tập trong phiên này.") : (state.deckId.startsWith("library_") ? "Hãy chạm tra và lưu từ khi đọc trong Tủ Sách & Tài Liệu." : "Chọn bộ từ khác hoặc nạp thêm từ bên dưới.")) + '</p>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">' +
          '<button type="button" class="lp-btn is-primary" data-act="rebuild">' + svg("refresh", 15) + '<span>Học phiên mới</span></button>' +
          (state.deckId.startsWith("library_") ? ('<a class="lp-btn" href="../library/index.html">' + svg("book", 15) + '<span>Mở Tủ Sách</span></a>') : '') +
          '</div></div>';
      } else {
        const step = activeStepMode();
        if (step === "quiz") html = renderQuiz(w);
        else if (step === "cloze") html = renderCloze(w);
        else html = renderFlashcard(w);
      }
    }

    html += renderLoadMoreDecksStrip();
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
        else if (act === "flip") { state.flipped = !state.flipped; renderStage(); }
        else if (act === "speak" && w) speakWord(w, node.getAttribute("data-acc"));
        else if (act === "hanzi" && w) openHanziModal(w.word);
        else if (act === "dict" && w && global.S4Dict) global.S4Dict.open(w.word, { lang: w.lang });
        else if (act === "ignore" && w) { store().setWordIgnored(w, true); advanceCard(false); }
        else if (act === "to-quiz" && w) { w._step = "quiz"; resetCardState(); prepareActiveCardInteractive(); renderStage(); }
        else if (act === "quiz-next") continueAfterQuiz();
        else if (act === "cloze-next") advanceCard(false);
        else if (act === "match-next") { state.matchOffset += (state.matchBatch ? state.matchBatch.items.length : 6); prepareMatchBatch(); renderStage(); }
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
      if (!state.clozeAnswered) {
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
        if (w) speakWord(w);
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
    root.querySelectorAll("[data-page]").forEach(function (b) {
      b.addEventListener("click", function () {
        const p = Number(b.getAttribute("data-page"));
        if (p >= 1) { state.listPage = p; renderStage(); el("stageScroll").scrollTop = 0; }
      });
    });
  }

  /* -------------------- Keyboard Shortcuts -------------------- */

  function onKeyDown(ev) {
    const tag = (ev.target && ev.target.tagName) ? ev.target.tagName.toLowerCase() : "";
    if (ev.key === "Escape") {
      closeSettingsModal();
      closeHanziModal();
      closeSidebar();
      return;
    }
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if (el("settingsModal")?.classList.contains("open") || el("hanziModal")?.classList.contains("open")) return;
    const w = currentWord();
    if (!w || state.mode === "list" || state.mode === "match") return;
    const step = activeStepMode();

    if (ev.key === "r" || ev.key === "R") {
      ev.preventDefault();
      speakWord(w);
      return;
    }
    if (step === "flashcard") {
      if (ev.key === " ") { ev.preventDefault(); state.flipped = !state.flipped; renderStage(); }
      else if (state.flipped && ["1", "2", "3", "4"].includes(ev.key)) {
        ev.preventDefault();
        if (state.mode === "smart" && w._isNew) {
          w._step = "quiz"; resetCardState(); prepareActiveCardInteractive(); renderStage();
        } else {
          rateCurrent(Number(ev.key) - 1);
        }
      }
    } else if (step === "quiz") {
      if (!state.quizAnswered && ["1", "2", "3", "4"].includes(ev.key)) {
        const opt = state.quizOptions[Number(ev.key) - 1];
        if (opt) { ev.preventDefault(); handleQuizPick(opt.id); }
      } else if (state.quizAnswered && ev.key === "Enter") {
        ev.preventDefault();
        continueAfterQuiz();
      }
    } else if (step === "cloze" && state.clozeAnswered && ev.key === "Enter") {
      ev.preventDefault();
      advanceCard(false);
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

    if (rawLang === "en" || rawLang === "zh") state.lang = rawLang;
    else if (rawDeck === "hsk" || rawDeck === "hsk_core" || rawDeck === "library_zh") state.lang = "zh";
    else state.lang = (prefs.lang === "zh") ? "zh" : "en";

    const mappedDeck = DECK_ALIAS[rawDeck] || "all";
    if (mappedDeck === "library") state.deckId = state.lang === "zh" ? "library_zh" : "library_en";
    else state.deckId = mappedDeck;

    if (state.lang === "zh" && ["ielts_core", "toeic_core", "ielts_speaking_vocab", "library_en"].includes(state.deckId)) {
      state.lang = "en";
    }
    if (state.lang === "en" && ["hsk_core", "library_zh"].includes(state.deckId)) {
      state.lang = "zh";
    }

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
    applyCourseAccent();
    syncThemeButton();
    renderSidebar();
    renderModeBar();

    el("btnThemeToggle")?.addEventListener("click", toggleTheme);
    el("btnOpenSidebar")?.addEventListener("click", openSidebar);
    el("btnCloseSidebar")?.addEventListener("click", closeSidebar);
    el("sidebarBackdrop")?.addEventListener("click", closeSidebar);
    el("btnReviewDue")?.addEventListener("click", function () { switchDeck("all", true); closeSidebar(); });
    el("btnOpenSettings")?.addEventListener("click", openSettingsModal);
    el("btnCloseSettings")?.addEventListener("click", closeSettingsModal);
    el("btnSaveSettings")?.addEventListener("click", saveSettings);
    el("settingsModal")?.addEventListener("click", function (e) { if (e.target === e.currentTarget) closeSettingsModal(); });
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
