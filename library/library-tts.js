/**
 * LinguaPath — Reader TTS Pro & Floating Mini-Player (library-tts.js)
 * - 100% client-side Web Speech API (zero-PII, offline-capable).
 * - Features: EN/ZH/VI voice picker, rate/pitch/sentence-pause, paragraph highlight + auto-scroll,
 *   Sleep Timer (15/30/45/60m or end-of-chapter), auto-next chapter, and resume position per book.
 */
(function (global) {
  "use strict";

  const PREFS_KEY = "lp_library_tts_prefs_v1";
  const POS_KEY = "lp_library_tts_pos_v1";
  const ICON_PLAY = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
  const ICON_PAUSE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';
  const ICON_CLOCK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';

  let prefs = (() => {
    const d = {
      lang: "auto",
      voiceURI: "",
      rate: 1.0,
      pitch: 1.0,
      pauseMs: 220,
      autoNext: true,
      autoScroll: true
    };
    try {
      const raw = JSON.parse(localStorage.getItem(PREFS_KEY));
      if (raw && typeof raw === "object") {
        if (["auto", "en", "zh", "vi"].includes(raw.lang)) d.lang = raw.lang;
        if (typeof raw.voiceURI === "string") d.voiceURI = raw.voiceURI;
        if (Number.isFinite(Number(raw.rate))) d.rate = Math.max(0.5, Math.min(2.0, Number(raw.rate)));
        if (Number.isFinite(Number(raw.pitch))) d.pitch = Math.max(0.7, Math.min(1.3, Number(raw.pitch)));
        if (Number.isFinite(Number(raw.pauseMs))) d.pauseMs = Math.max(0, Math.min(1200, Math.round(Number(raw.pauseMs))));
        if (typeof raw.autoNext === "boolean") d.autoNext = raw.autoNext;
        if (typeof raw.autoScroll === "boolean") d.autoScroll = raw.autoScroll;
      }
    } catch (e) {}
    return d;
  })();

  let deps = {
    getBook: () => null,
    getChapterIdx: () => 0,
    getContentEl: () => document.getElementById("readerContent"),
    goNextChapter: async () => false,
    stopLegacyTts: () => {}
  };

  let items = []; // [{ text, pidx, el }]
  let currentIdx = 0;
  let playing = false;
  let open = false;
  let settingsOpen = false;
  let sessionId = 0;
  let pauseTimer = null;
  let sleepMode = "off"; // "off" | "chapter" | minutes number
  let sleepEndAt = 0;
  let sleepTickTimer = null;
  let cachedVoices = [];

  function getEl(id) { return document.getElementById(id); }

  function savePrefs() {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) {}
  }

  function loadPosMap() {
    try {
      const m = JSON.parse(localStorage.getItem(POS_KEY));
      return m && typeof m === "object" ? m : {};
    } catch (e) { return {}; }
  }

  function savePosition() {
    const book = deps.getBook();
    if (!book || !book.id) return;
    const m = loadPosMap();
    m[book.id] = { ch: Number(deps.getChapterIdx() || 0), idx: currentIdx, ts: Date.now() };
    const keys = Object.keys(m);
    if (keys.length > 60) {
      keys.sort((a, b) => Number((m[a] && m[a].ts) || 0) - Number((m[b] && m[b].ts) || 0));
      for (let i = 0; i < keys.length - 60; i++) delete m[keys[i]];
    }
    try { localStorage.setItem(POS_KEY, JSON.stringify(m)); } catch (e) {}
  }

  function detectLang(sampleText) {
    if (prefs.lang && prefs.lang !== "auto") return prefs.lang;
    const s = String(sampleText || "");
    if (/[\u4e00-\u9fff]/.test(s)) return "zh";
    if (/[ăâđêôơưĂÂĐÊÔƠƯáàảãạéèẻẽẹíìỉĩịóòỏõọúùủũụýỳỷỹỵ]/.test(s)) return "vi";
    const book = deps.getBook();
    if (book && book.course === "hsk") return "zh";
    return "en";
  }

  function bcp47For(lang) {
    if (lang === "zh") return "zh-CN";
    if (lang === "vi") return "vi-VN";
    return "en-US";
  }

  function refreshVoices() {
    if (!global.speechSynthesis || typeof global.speechSynthesis.getVoices !== "function") {
      cachedVoices = [];
      return cachedVoices;
    }
    try { cachedVoices = global.speechSynthesis.getVoices() || []; } catch (e) { cachedVoices = []; }
    populateVoiceSelect();
    return cachedVoices;
  }

  function populateVoiceSelect() {
    const sel = getEl("ttsVoiceSelect");
    if (!sel) return;
    const targetLang = prefs.lang === "auto"
      ? detectLang((items[currentIdx] && items[currentIdx].text) || "")
      : prefs.lang;
    const filtered = cachedVoices.filter((v) => String(v.lang || "").toLowerCase().startsWith(targetLang));
    const pool = filtered.length ? filtered : cachedVoices;
    const prev = prefs.voiceURI;
    sel.innerHTML = `<option value="">Mặc định hệ thống (${targetLang.toUpperCase()})</option>` +
      pool.map((v) => {
        const tag = v.localService ? " • Offline" : "";
        return `<option value="${escAttr(v.voiceURI)}">${escHtml(v.name)} (${escHtml(v.lang)}${tag})</option>`;
      }).join("");
    sel.value = pool.some((v) => v.voiceURI === prev) ? prev : "";
  }

  function escHtml(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function escAttr(s) {
    return escHtml(s).replace(/"/g, "&quot;");
  }

  function splitParagraphIntoSentences(text) {
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return [];
    const raw = clean.match(/[^.!?。！？；;\n]+[.!?。！？；;]+|[^.!?。！？；;\n]+/g) || [clean];
    const out = [];
    for (let i = 0; i < raw.length; i++) {
      let s = raw[i].trim();
      if (!s) continue;
      while (s.length > 220) {
        const slice = s.slice(0, 220);
        const cutMatch = /[,，:：]\s*|[\s]/.exec(slice.split("").reverse().join(""));
        const cut = cutMatch ? Math.max(80, 220 - cutMatch.index) : 220;
        out.push(s.slice(0, cut).trim());
        s = s.slice(cut).trim();
      }
      if (s) out.push(s);
    }
    return out;
  }

  function rebuildQueueFromDom() {
    const bodyEl = deps.getContentEl();
    items = [];
    if (!bodyEl) return items;
    const blocks = bodyEl.querySelectorAll("[data-pidx]:not(.lp-word-tok)");
    const seen = new Set();
    blocks.forEach((el) => {
      if (el.classList && (el.classList.contains("ps-tr-inline") || el.closest(".ps-tr-inline"))) return;
      const pidx = el.getAttribute("data-pidx");
      if (pidx != null && seen.has(pidx)) return;
      const txt = String(el.textContent || "").replace(/\s+/g, " ").trim();
      if (!txt) return;
      if (pidx != null) seen.add(pidx);
      const sentences = splitParagraphIntoSentences(txt);
      for (let i = 0; i < sentences.length; i++) {
        items.push({ text: sentences[i], pidx, el });
      }
    });
    if (!items.length) {
      const fallbackTxt = String(bodyEl.textContent || "").replace(/\s+/g, " ").trim();
      splitParagraphIntoSentences(fallbackTxt).forEach((s) => items.push({ text: s, pidx: "0", el: null }));
    }
    const book = deps.getBook();
    const posMap = loadPosMap();
    const saved = book && posMap[book.id];
    if (saved && Number(saved.ch) === Number(deps.getChapterIdx() || 0)) {
      currentIdx = Math.max(0, Math.min(Math.max(0, items.length - 1), Number(saved.idx || 0)));
    } else {
      currentIdx = 0;
    }
    populateVoiceSelect();
    updateUi();
    return items;
  }

  function clearHighlight() {
    const bodyEl = deps.getContentEl();
    if (!bodyEl) return;
    bodyEl.querySelectorAll(".ps-tts-active").forEach((el) => el.classList.remove("ps-tts-active"));
  }

  function applyHighlight(item) {
    clearHighlight();
    if (!item || !item.el) return;
    item.el.classList.add("ps-tts-active");
    if (prefs.autoScroll) {
      try {
        item.el.scrollIntoView({ behavior: "smooth", block: "center" });
      } catch (e) {
        try { item.el.scrollIntoView(); } catch (_) {}
      }
    }
  }

  function pickVoice(lang) {
    if (!cachedVoices.length) refreshVoices();
    if (prefs.voiceURI) {
      const exact = cachedVoices.find((v) => v.voiceURI === prefs.voiceURI);
      if (exact) return exact;
    }
    const matches = cachedVoices.filter((v) => String(v.lang || "").toLowerCase().startsWith(lang));
    if (!matches.length) return null;
    return matches.find((v) => v.localService) || matches[0];
  }

  function stop(keepOpen) {
    sessionId++;
    playing = false;
    clearTimeout(pauseTimer);
    pauseTimer = null;
    try { global.speechSynthesis && global.speechSynthesis.cancel(); } catch (e) {}
    clearHighlight();
    if (!keepOpen) {
      open = false;
      settingsOpen = false;
      clearSleepTimer();
      getEl("psTtsPlayer")?.classList.add("hidden");
    }
    updateUi();
  }

  function clearSleepTimer() {
    sleepMode = "off";
    sleepEndAt = 0;
    if (sleepTickTimer) {
      clearInterval(sleepTickTimer);
      sleepTickTimer = null;
    }
    updateUi();
  }

  function setSleepTimer(mode) {
    clearSleepTimer();
    sleepMode = mode;
    if (mode === "off" || mode === "chapter") {
      updateUi();
      return;
    }
    const mins = Number(mode);
    if (!Number.isFinite(mins) || mins <= 0) return;
    sleepEndAt = Date.now() + mins * 60000;
    sleepTickTimer = setInterval(() => {
      if (Date.now() >= sleepEndAt) {
        stop(true);
        clearSleepTimer();
        if (global.S4UI && typeof global.S4UI.toast === "function") {
          global.S4UI.toast("info", "Sleep Timer: đã tạm dừng đọc truyện.");
        }
        return;
      }
      updateUi();
    }, 1000);
    updateUi();
  }

  function speakCurrent() {
    if (!global.speechSynthesis) {
      if (global.S4UI && typeof global.S4UI.toast === "function") {
        global.S4UI.toast("warn", "Trình duyệt chưa hỗ trợ Web Speech TTS.");
      }
      return;
    }
    if (!items.length) rebuildQueueFromDom();
    if (!items.length) return;
    if (currentIdx >= items.length) currentIdx = items.length - 1;
    if (currentIdx < 0) currentIdx = 0;

    const mySession = ++sessionId;
    clearTimeout(pauseTimer);
    pauseTimer = null;
    try { global.speechSynthesis.cancel(); } catch (e) {}

    const item = items[currentIdx];
    const lang = detectLang(item.text);
    const u = new SpeechSynthesisUtterance(item.text);
    u.lang = bcp47For(lang);
    const voice = pickVoice(lang);
    if (voice) u.voice = voice;
    u.rate = prefs.rate;
    u.pitch = prefs.pitch;

    playing = true;
    applyHighlight(item);
    savePosition();
    updateUi();

    const advance = async () => {
      if (mySession !== sessionId || !playing) return;
      if (currentIdx + 1 < items.length) {
        currentIdx++;
        if (prefs.pauseMs > 0) {
          pauseTimer = setTimeout(() => {
            if (mySession === sessionId && playing) speakCurrent();
          }, prefs.pauseMs);
        } else {
          speakCurrent();
        }
        return;
      }
      if (sleepMode === "chapter") {
        stop(true);
        clearSleepTimer();
        return;
      }
      if (prefs.autoNext && typeof deps.goNextChapter === "function") {
        const moved = await deps.goNextChapter();
        if (moved && mySession === sessionId) {
          setTimeout(() => {
            if (mySession !== sessionId) return;
            rebuildQueueFromDom();
            currentIdx = 0;
            speakCurrent();
          }, 260);
          return;
        }
      }
      stop(true);
    };

    u.onend = () => { advance(); };
    u.onerror = (ev) => {
      if (ev && (ev.error === "canceled" || ev.error === "interrupted")) return;
      advance();
    };
    try { global.speechSynthesis.speak(u); } catch (e) { stop(true); }
  }

  function togglePlay() {
    deps.stopLegacyTts();
    if (!playing) {
      if (!items.length) rebuildQueueFromDom();
      open = true;
      speakCurrent();
      return;
    }
    sessionId++;
    clearTimeout(pauseTimer);
    pauseTimer = null;
    try { global.speechSynthesis.cancel(); } catch (e) {}
    playing = false;
    updateUi();
  }

  function stepSentence(delta) {
    if (!items.length) rebuildQueueFromDom();
    if (!items.length) return;
    currentIdx = Math.max(0, Math.min(items.length - 1, currentIdx + delta));
    savePosition();
    if (playing) speakCurrent();
    else {
      applyHighlight(items[currentIdx]);
      updateUi();
    }
  }

  function formatSleepRemaining() {
    if (sleepMode === "off") return "Tắt";
    if (sleepMode === "chapter") return "Hết chương";
    const sec = Math.max(0, Math.ceil((sleepEndAt - Date.now()) / 1000));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function updateUi() {
    const player = getEl("psTtsPlayer");
    if (!player) return;
    player.classList.toggle("hidden", !open);

    const preview = getEl("ttsSentencePreview");
    const posEl = getEl("ttsPosLabel");
    const playBtn = getEl("btnTtsPlayPause");
    const rateBtn = getEl("btnTtsRateQuick");
    const sleepEl = getEl("ttsSleepBadge");
    const settingsBox = getEl("ttsSettingsDrawer");
    const fill = getEl("ttsProgFill");

    const cur = items[currentIdx];
    if (preview) preview.textContent = cur ? cur.text : "Sẵn sàng đọc chương này...";
    if (posEl) posEl.textContent = items.length ? `${currentIdx + 1}/${items.length}` : "0/0";
    if (playBtn) {
      playBtn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
      playBtn.setAttribute("aria-label", playing ? "Tạm dừng đọc" : "Phát đọc truyện");
    }
    if (rateBtn) rateBtn.textContent = prefs.rate.toFixed(1) + "×";
    if (sleepEl) {
      sleepEl.classList.toggle("is-active", sleepMode !== "off");
      const sleepTextEl = getEl("ttsSleepText");
      if (sleepTextEl) {
        sleepTextEl.textContent = sleepMode === "off" ? "" : formatSleepRemaining();
      } else {
        sleepEl.innerHTML = sleepMode === "off" ? ICON_CLOCK : `${ICON_CLOCK}<span>${escHtml(formatSleepRemaining())}</span>`;
      }
    }
    if (settingsBox) settingsBox.classList.toggle("hidden", !settingsOpen);
    if (fill) fill.style.width = items.length ? `${Math.round(((currentIdx + 1) / items.length) * 100)}%` : "0%";

    const langSel = getEl("ttsLangSelect");
    const rateIn = getEl("ttsRateInput");
    const pitchIn = getEl("ttsPitchInput");
    const pauseIn = getEl("ttsPauseInput");
    const sleepSel = getEl("ttsSleepSelect");
    const autoNextChk = getEl("ttsAutoNextChk");
    const autoScrollChk = getEl("ttsAutoScrollChk");
    if (langSel) langSel.value = prefs.lang;
    if (rateIn) rateIn.value = String(prefs.rate);
    if (pitchIn) pitchIn.value = String(prefs.pitch);
    if (pauseIn) pauseIn.value = String(prefs.pauseMs);
    if (sleepSel) sleepSel.value = String(sleepMode);
    if (autoNextChk) autoNextChk.checked = prefs.autoNext;
    if (autoScrollChk) autoScrollChk.checked = prefs.autoScroll;
    const rVal = getEl("ttsRateVal"); if (rVal) rVal.textContent = prefs.rate.toFixed(2) + "×";
    const pVal = getEl("ttsPitchVal"); if (pVal) pVal.textContent = prefs.pitch.toFixed(2);
    const msVal = getEl("ttsPauseVal"); if (msVal) msVal.textContent = prefs.pauseMs + " ms";
  }

  function openPlayer() {
    deps.stopLegacyTts();
    open = true;
    rebuildQueueFromDom();
    refreshVoices();
    updateUi();
  }

  function onChapterRendered() {
    if (open) rebuildQueueFromDom();
  }

  function bindEvents() {
    getEl("btnTtsPlayPause")?.addEventListener("click", togglePlay);
    getEl("btnTtsPrev")?.addEventListener("click", () => stepSentence(-1));
    getEl("btnTtsNext")?.addEventListener("click", () => stepSentence(1));
    getEl("btnTtsClose")?.addEventListener("click", () => stop(false));
    getEl("ttsSleepBadge")?.addEventListener("click", () => {
      settingsOpen = true;
      refreshVoices();
      updateUi();
      getEl("ttsSleepSelect")?.focus();
    });
    getEl("btnTtsSettings")?.addEventListener("click", () => {
      settingsOpen = !settingsOpen;
      if (settingsOpen) refreshVoices();
      updateUi();
    });
    getEl("btnTtsRateQuick")?.addEventListener("click", () => {
      const steps = [0.8, 1.0, 1.2, 1.5, 1.8];
      const idx = steps.findIndex((s) => Math.abs(s - prefs.rate) < 0.08);
      prefs.rate = steps[(idx + 1) % steps.length];
      savePrefs();
      if (playing) speakCurrent();
      else updateUi();
    });
    getEl("ttsLangSelect")?.addEventListener("change", (ev) => {
      prefs.lang = ev.target.value;
      prefs.voiceURI = "";
      savePrefs();
      populateVoiceSelect();
      if (playing) speakCurrent();
    });
    getEl("ttsVoiceSelect")?.addEventListener("change", (ev) => {
      prefs.voiceURI = ev.target.value || "";
      savePrefs();
      if (playing) speakCurrent();
    });
    getEl("ttsRateInput")?.addEventListener("input", (ev) => {
      prefs.rate = Math.max(0.5, Math.min(2.0, Number(ev.target.value || 1)));
      savePrefs();
      updateUi();
    });
    getEl("ttsPitchInput")?.addEventListener("input", (ev) => {
      prefs.pitch = Math.max(0.7, Math.min(1.3, Number(ev.target.value || 1)));
      savePrefs();
      updateUi();
    });
    getEl("ttsPauseInput")?.addEventListener("input", (ev) => {
      prefs.pauseMs = Math.max(0, Math.min(1200, Math.round(Number(ev.target.value || 0))));
      savePrefs();
      updateUi();
    });
    getEl("ttsSleepSelect")?.addEventListener("change", (ev) => setSleepTimer(ev.target.value));
    getEl("ttsAutoNextChk")?.addEventListener("change", (ev) => { prefs.autoNext = Boolean(ev.target.checked); savePrefs(); });
    getEl("ttsAutoScrollChk")?.addEventListener("change", (ev) => { prefs.autoScroll = Boolean(ev.target.checked); savePrefs(); });

    if (global.speechSynthesis && "onvoiceschanged" in global.speechSynthesis) {
      try { global.speechSynthesis.addEventListener("voiceschanged", refreshVoices); } catch (e) {}
    }
  }

  function init(options) {
    deps = Object.assign(deps, options || {});
    bindEvents();
    if (global.S4UI && typeof global.S4UI.registerAudioStopper === "function") {
      global.S4UI.registerAudioStopper(() => stop(true));
    }
  }

  global.LPLibraryTts = {
    init,
    openPlayer,
    togglePlay,
    stop,
    onChapterRendered
  };
})(window);
