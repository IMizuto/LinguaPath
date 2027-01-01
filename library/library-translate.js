/**
 * LinguaPath — Multi-tier Reader Translation & Bilingual Mode (library-translate.js)
 * - Tier 1: Built-in EN/ZH dictionary (via existing s4-word-dict.js tap lookup).
 * - Tier 2: Existing LPAIVerifier.callLlmJson (user-configured BYOK or Passkey Proxy only — Zero-PII).
 * - Tier 3: 100% Offline manual paste + JSON Import/Export per chapter.
 * - Persistent IndexedDB cache via LPLibraryDB v3 (`translations` store).
 */
(function (global) {
  "use strict";

  const PREFS_KEY = "lp_library_tr_prefs_v1";
  const BATCH_SIZE = 6;

  let prefs = (() => {
    const d = { targetLang: "vi", displayMode: "inline" }; // displayMode: "off" | "inline"
    try {
      const o = JSON.parse(localStorage.getItem(PREFS_KEY));
      if (o && typeof o === "object") {
        if (["vi", "en", "zh"].includes(o.targetLang)) d.targetLang = o.targetLang;
        if (["off", "inline"].includes(o.displayMode)) d.displayMode = o.displayMode;
      }
    } catch (e) {}
    return d;
  })();

  let deps = {
    getBook: () => null,
    getChapterIdx: () => 0,
    getContentEl: () => document.getElementById("readerContent"),
    onLayoutChanged: null
  };

  let currentTranslations = []; // parallel array indexed by data-pidx
  let busy = false;
  let panelOpen = false;

  function getEl(id) { return document.getElementById(id); }

  function savePrefs() {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) {}
  }

  function toast(tone, msg) {
    try {
      if (global.S4UI && typeof global.S4UI.toast === "function") {
        global.S4UI.toast(tone, msg);
        return;
      }
    } catch (e) {}
  }

  function langLabel(code) {
    if (code === "en") return "tiếng Anh (English)";
    if (code === "zh") return "tiếng Trung (简体中文)";
    return "tiếng Việt";
  }

  function getParagraphBlocks() {
    const bodyEl = deps.getContentEl();
    if (!bodyEl) return [];
    const nodes = bodyEl.querySelectorAll("[data-pidx]:not(.lp-word-tok)");
    const out = [];
    const seen = new Set();
    nodes.forEach((el) => {
      if (el.classList && (el.classList.contains("ps-tr-inline") || el.closest(".ps-tr-inline"))) return;
      const rawIdx = el.getAttribute("data-pidx");
      const parsedIdx = Number(rawIdx);
      const idx = Number.isFinite(parsedIdx) ? parsedIdx : out.length;
      if (seen.has(idx)) return;
      const txt = String(el.textContent || "").replace(/\s+/g, " ").trim();
      if (!txt) return;
      seen.add(idx);
      out.push({ el, idx, text: txt });
    });
    return out;
  }

  function clearInlineTranslations() {
    const bodyEl = deps.getContentEl();
    if (!bodyEl) return;
    bodyEl.querySelectorAll(".ps-tr-inline").forEach((n) => n.remove());
  }

  function notifyLayoutChanged() {
    if (typeof deps.onLayoutChanged === "function") {
      try { deps.onLayoutChanged(); } catch (e) {}
    }
  }

  function renderInlineTranslations() {
    clearInlineTranslations();
    if (prefs.displayMode !== "inline" || !Array.isArray(currentTranslations) || !currentTranslations.some(Boolean)) {
      notifyLayoutChanged();
      return;
    }
    const blocks = getParagraphBlocks();
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      const tr = Object.prototype.hasOwnProperty.call(currentTranslations, b.idx) ? currentTranslations[b.idx] : "";
      if (!String(tr).trim()) continue;
      const line = document.createElement("div");
      line.className = "ps-tr-inline";
      line.setAttribute("data-tr-for", String(b.idx));
      line.textContent = String(tr).trim();
      b.el.insertAdjacentElement("afterend", line);
    }
    notifyLayoutChanged();
  }

  async function loadCachedForCurrentChapter() {
    currentTranslations = [];
    const book = deps.getBook();
    if (!book || !book.id || !global.LPLibraryDB || typeof global.LPLibraryDB.getChapterTranslation !== "function") {
      clearInlineTranslations();
      updatePanelUi();
      return;
    }
    try {
      const rec = await global.LPLibraryDB.getChapterTranslation(book.id, deps.getChapterIdx(), prefs.targetLang);
      if (rec && Array.isArray(rec.paragraphs)) {
        currentTranslations = rec.paragraphs.slice();
      }
    } catch (e) {
      currentTranslations = [];
    }
    renderInlineTranslations();
    updatePanelUi();
  }

  async function persistCurrent(sourceLabel) {
    const book = deps.getBook();
    if (!book || !book.id || !global.LPLibraryDB || typeof global.LPLibraryDB.saveChapterTranslation !== "function") return;
    await global.LPLibraryDB.saveChapterTranslation({
      bookId: book.id,
      chapterIndex: Number(deps.getChapterIdx() || 0),
      targetLang: prefs.targetLang,
      source: sourceLabel || "manual",
      paragraphs: currentTranslations
    });
  }

  function canUseAi() {
    const v = global.LPAIVerifier;
    if (!v || typeof v.callLlmJson !== "function" || typeof v.getConfig !== "function") return false;
    const cfg = v.getConfig();
    if (!cfg) return false;
    if (String(cfg.apiKey || "").trim()) return true;
    if (typeof v.canUseProxy === "function") return Boolean(v.canUseProxy(cfg.proxyUrl, cfg.judgePasskey));
    if (String(cfg.judgePasskey || "").trim() && String(cfg.proxyUrl || "").trim()) return true;
    return false;
  }

  async function translateBatchWithAi(items) {
    const v = global.LPAIVerifier;
    const payload = items.map((it) => ({ i: it.idx, t: it.text.slice(0, 1200) }));
    const sys = [
      "You are a literary & academic translator inside a language-learning reader.",
      `Translate each item's "t" faithfully and naturally into ${langLabel(prefs.targetLang)}.`,
      'Return ONLY valid JSON: { "translations": [ { "i": <number>, "tr": "<translated text>" } ] }.',
      "Keep tone, proper nouns, and paragraph count accurate. Do not add notes outside JSON."
    ].join("\n");
    const res = await v.callLlmJson({
      action: "library_translate",
      systemPrompt: sys,
      userPrompt: JSON.stringify(payload),
      temperature: 0.2,
      maxOutputTokens: 4096,
      skipEma: true
    });
    const raw = res && res.rawText ? String(res.rawText) : "";
    let parsed;
    if (typeof v.parseJsonLenient === "function") {
      parsed = v.parseJsonLenient(raw);
    } else {
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(raw);
    }
    return Array.isArray(parsed && parsed.translations) ? parsed.translations : [];
  }

  async function translateCurrentChapterAi() {
    if (busy) return;
    if (!canUseAi()) {
      toast("warn", "Chưa cấu hình AI BYOK hoặc Passkey Proxy. Hãy mở Cài đặt AI hoặc dán bản dịch offline ở bên dưới.");
      updatePanelUi();
      return;
    }
    const blocks = getParagraphBlocks();
    if (!blocks.length) {
      toast("warn", "Chương này chưa có đoạn văn để dịch.");
      return;
    }
    busy = true;
    updatePanelUi();
    const statusEl = getEl("trStatusText");
    try {
      const next = currentTranslations.slice();
      for (let start = 0; start < blocks.length; start += BATCH_SIZE) {
        const chunk = blocks.slice(start, start + BATCH_SIZE);
        if (statusEl) statusEl.textContent = `Đang dịch ${Math.min(blocks.length, start + chunk.length)}/${blocks.length} đoạn...`;
        const trItems = await translateBatchWithAi(chunk);
        for (let k = 0; k < trItems.length; k++) {
          const entry = trItems[k];
          if (entry && Number.isFinite(Number(entry.i))) {
            next[Number(entry.i)] = String(entry.tr || "").trim();
          }
        }
        currentTranslations = next;
        renderInlineTranslations();
      }
      prefs.displayMode = "inline";
      savePrefs();
      await persistCurrent("ai-byok");
      toast("ok", `Đã dịch & lưu cache offline ${blocks.length} đoạn!`);
    } catch (e) {
      toast("error", "Dịch AI chưa thành công: " + String((e && e.message) || e));
    } finally {
      busy = false;
      updatePanelUi();
    }
  }

  async function translateSingleText(text) {
    const clean = String(text || "").trim();
    if (!clean) return;
    const outEl = getEl("trSelectionResult");
    if (outEl) {
      outEl.classList.remove("hidden");
      outEl.textContent = "Đang xử lý bản dịch...";
    }
    if (!canUseAi()) {
      if (outEl) {
        outEl.innerHTML = `Chưa cấu hình AI BYOK/Passkey. Bạn có thể bấm từ đơn để tra Từ điển nội bộ, mở <a href="../settings/index.html" style="color:var(--ps-oxblood);font-weight:700;">Cài đặt AI</a>, hoặc dán bản dịch offline.`;
      }
      return;
    }
    try {
      const arr = await translateBatchWithAi([{ idx: 0, text: clean }]);
      const translated = arr[0] && arr[0].tr ? String(arr[0].tr).trim() : "";
      if (outEl) outEl.textContent = translated || "(Không nhận được bản dịch)";
    } catch (e) {
      if (outEl) outEl.textContent = "Lỗi dịch: " + String((e && e.message) || e);
    }
  }

  async function applyManualPaste() {
    const ta = getEl("trManualInput");
    const raw = String((ta && ta.value) || "").trim();
    if (!raw) {
      toast("warn", "Hãy dán bản dịch (mỗi đoạn 1 dòng hoặc cách nhau dòng trống).");
      return;
    }
    const blocks = getParagraphBlocks();
    let lines = raw.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
    if (lines.length === 1 && blocks.length > 1) {
      const byLine = raw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      if (byLine.length > 1) lines = byLine;
    }
    const next = [];
    for (let i = 0; i < lines.length; i++) {
      const idx = blocks[i] ? blocks[i].idx : i;
      next[idx] = lines[i];
    }
    currentTranslations = next;
    prefs.displayMode = "inline";
    savePrefs();
    renderInlineTranslations();
    await persistCurrent("manual");
    toast("ok", `Đã lưu ${lines.length} đoạn dịch vào cache offline.`);
    updatePanelUi();
  }

  function exportJson() {
    const book = deps.getBook();
    if (!book) return;
    const payload = {
      app: "LinguaPath",
      bookTitle: book.title || "",
      chapterIndex: Number(deps.getChapterIdx() || 0),
      targetLang: prefs.targetLang,
      paragraphs: currentTranslations
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `linguapath-tr-ch${Number(deps.getChapterIdx() || 0) + 1}-${prefs.targetLang}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function importJsonFile(file) {
    if (!file) return;
    try {
      const txt = await file.text();
      const obj = JSON.parse(txt);
      const list = Array.isArray(obj) ? obj : (Array.isArray(obj && obj.paragraphs) ? obj.paragraphs : []);
      if (!list.length) {
        toast("warn", "Tệp JSON không có mảng paragraphs hợp lệ.");
        return;
      }
      currentTranslations = list.map((x) => String(x || ""));
      prefs.displayMode = "inline";
      savePrefs();
      renderInlineTranslations();
      await persistCurrent("import-json");
      toast("ok", `Đã nhập ${list.length} đoạn dịch offline.`);
      updatePanelUi();
    } catch (e) {
      toast("error", "Không đọc được tệp JSON bản dịch.");
    }
  }

  async function clearCurrentChapterCache() {
    currentTranslations = [];
    clearInlineTranslations();
    notifyLayoutChanged();
    await persistCurrent("cleared");
    toast("info", "Đã xóa bản dịch chương hiện tại.");
    updatePanelUi();
  }

  function updatePanelUi() {
    const panel = getEl("psTranslatePanel");
    if (!panel) return;
    panel.classList.toggle("hidden", !panelOpen);
    const langSel = getEl("trTargetLang");
    const modeSel = getEl("trDisplayMode");
    const statusEl = getEl("trStatusText");
    const aiBtn = getEl("btnTrRunChapterAi");
    const aiBadge = getEl("trAiStatusBadge");

    if (langSel) langSel.value = prefs.targetLang;
    if (modeSel) modeSel.value = prefs.displayMode;
    if (aiBtn) aiBtn.disabled = busy;
    if (aiBadge) {
      const ok = canUseAi();
      aiBadge.textContent = ok ? "AI sẵn sàng (BYOK/Proxy)" : "Chế độ Offline (chưa cấu hình AI)";
      aiBadge.classList.toggle("is-ready", ok);
    }
    if (statusEl && !busy) {
      const count = currentTranslations.filter((s) => String(s || "").trim()).length;
      statusEl.textContent = count > 0 ? `Đã có cache offline: ${count} đoạn.` : "Chưa có bản dịch cho chương này.";
    }
  }

  function setPanelOpen(nextOpen) {
    panelOpen = Boolean(nextOpen);
    updatePanelUi();
    global.S4UI?.notifyBackState?.();
  }

  function bindEvents() {
    getEl("btnCloseTranslatePanel")?.addEventListener("click", () => setPanelOpen(false));
    getEl("trTargetLang")?.addEventListener("change", (ev) => {
      prefs.targetLang = ev.target.value;
      savePrefs();
      loadCachedForCurrentChapter();
    });
    getEl("trDisplayMode")?.addEventListener("change", (ev) => {
      prefs.displayMode = ev.target.value;
      savePrefs();
      renderInlineTranslations();
    });
    getEl("btnTrRunChapterAi")?.addEventListener("click", translateCurrentChapterAi);
    getEl("btnTrTranslateSelection")?.addEventListener("click", () => {
      const sel = String((global.getSelection && global.getSelection().toString()) || "").trim();
      if (!sel) {
        toast("info", "Hãy bôi đen 1 câu hoặc đoạn văn trong trang đọc rồi bấm lại.");
        return;
      }
      translateSingleText(sel);
    });
    getEl("btnTrApplyManual")?.addEventListener("click", applyManualPaste);
    getEl("btnTrExportJson")?.addEventListener("click", exportJson);
    getEl("trImportJsonInput")?.addEventListener("change", (ev) => {
      const f = ev.target.files && ev.target.files[0];
      if (f) importJsonFile(f);
      ev.target.value = "";
    });
    getEl("btnTrClearChapter")?.addEventListener("click", clearCurrentChapterCache);
  }

  function init(options) {
    deps = Object.assign(deps, options || {});
    bindEvents();
    global.S4UI?.registerBackHandler?.("lib-translate-panel", {
      priority: 70,
      isOpen: () => panelOpen,
      close: () => { setPanelOpen(false); return true; }
    });
  }

  global.LPLibraryTranslate = {
    init,
    setPanelOpen,
    togglePanel: () => setPanelOpen(!panelOpen),
    loadCachedForCurrentChapter,
    renderInlineTranslations,
    translateSingleText
  };
})(window);
