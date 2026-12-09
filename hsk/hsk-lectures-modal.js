/**
 * LinguaPath — HSK Strategy Lectures Modal (Shared Reader for Listening, Reading, Writing & Speaking HSKK)
 * Renders 7-section OER HSK/HSKK strategy lectures with Chinese/Pinyin TTS, Pinyin/Vi blur toggles,
 * 0.72x slow mode, search/filter & per-skill completion tracking.
 */
(function (root) {
  "use strict";

  var STYLE_ID = "lpHskLecturesStyle";
  var MODAL_ID = "lpHskLecturesModal";
  var SHOW_PY_KEY = "lp_hsk_lec_show_py_v1";
  var SHOW_VI_KEY = "lp_hsk_lec_show_vi_v1";
  var SLOW_KEY = "lp_hsk_lec_slow_v1";

  var SVG = {
    book: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    prev: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
    list: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
    volume: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>',
    sparkles: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/></svg>',
    eye: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    turtle: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>'
  };

  var state = {
    initialized: false,
    config: null,
    activeId: "",
    search: "",
    levelFilter: "all",
    partFilter: "all",
    showPinyin: true,
    showVi: true,
    slow: false,
    doneIds: {},
    mobileListOpen: false,
    modalEl: null,
    prevOverflow: "",
    releaseFocus: null
  };

  function esc(str) {
    if (root.S4UI && typeof root.S4UI.escapeHtml === "function") {
      return root.S4UI.escapeHtml(String(str == null ? "" : str));
    }
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normSearch(str) {
    var s = String(str || "").toLowerCase();
    try {
      s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
    } catch (e) {}
    return s.replace(/\s+/g, " ").trim();
  }

  function pad2(n) {
    var num = Number(n) || 0;
    return num < 10 ? "0" + num : String(num);
  }

  function loadBoolPref(key, fallback) {
    try {
      var val = localStorage.getItem(key);
      if (val === "1" || val === "true") return true;
      if (val === "0" || val === "false") return false;
    } catch (e) {}
    return fallback;
  }

  function saveBoolPref(key, val) {
    try { localStorage.setItem(key, val ? "1" : "0"); } catch (e) {}
  }

  function loadDoneMap(storageKey) {
    var map = {};
    if (!storageKey) return map;
    try {
      var raw = localStorage.getItem(storageKey);
      if (!raw) return map;
      var arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        for (var i = 0; i < arr.length; i++) {
          if (arr[i]) map[String(arr[i])] = true;
        }
      }
    } catch (e) {}
    return map;
  }

  function saveDoneMap(storageKey, map) {
    if (!storageKey) return;
    try {
      var arr = Object.keys(map).filter(function (k) { return !!map[k]; });
      localStorage.setItem(storageKey, JSON.stringify(arr));
    } catch (e) {}
  }

  function stopAudio() {
    if (root.HskLectureAudio && typeof root.HskLectureAudio.stop === "function") {
      try { root.HskLectureAudio.stop(); } catch (e) {}
    } else if (root.HskTTS && typeof root.HskTTS.stop === "function") {
      try { root.HskTTS.stop(); } catch (e) {}
    } else if ("speechSynthesis" in root) {
      try { root.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  function detectDefaultConfig(opts) {
    opts = opts || {};
    var path = "";
    try { path = String((root.location && root.location.pathname) || "").toLowerCase(); } catch (e) {}

    if (opts.skill === "listening" || (!opts.skill && (Array.isArray(root.LP_HSK_LISTENING_LECTURES) || path.indexOf("/hsk/listening") !== -1))) {
      return {
        skill: "listening",
        title: opts.title || "Chiến thuật Nghe HSK",
        subtitle: opts.subtitle || "6 chuyên đề HSK 1–6 • Phân tích bẫy nghe & âm thanh HSK",
        storageKey: opts.storageKey || "lp_hsk_listening_lectures_done_v1",
        lastKey: opts.lastKey || "lp_hsk_listening_lecture_last_v1",
        triggerId: opts.triggerId || "btnOpenLectures",
        getItems: opts.getItems || function () {
          return Array.isArray(root.LP_HSK_LISTENING_LECTURES) ? root.LP_HSK_LISTENING_LECTURES : [];
        }
      };
    }

    if (opts.skill === "reading" || (!opts.skill && (Array.isArray(root.LP_HSK_READING_LECTURES) || path.indexOf("/hsk/reading") !== -1))) {
      return {
        skill: "reading",
        title: opts.title || "Chiến thuật Đọc hiểu HSK",
        subtitle: opts.subtitle || "6 chuyên đề HSK 1–6 • Phá bẫy câu bệnh 病句 & đọc học thuật",
        storageKey: opts.storageKey || "lp_hsk_reading_lectures_done_v1",
        lastKey: opts.lastKey || "lp_hsk_reading_lecture_last_v1",
        triggerId: opts.triggerId || "btnOpenLectures",
        getItems: opts.getItems || function () {
          return Array.isArray(root.LP_HSK_READING_LECTURES) ? root.LP_HSK_READING_LECTURES : [];
        }
      };
    }

    if (opts.skill === "writing" || (!opts.skill && (Array.isArray(root.LP_HSK_WRITING_LECTURES) || path.indexOf("/hsk/writing") !== -1))) {
      return {
        skill: "writing",
        title: opts.title || "Chiến thuật Viết chữ Hán & HSK",
        subtitle: opts.subtitle || "6 chuyên đề HSK 1–6 • Bút thuận, ghép câu & tóm tắt 缩写",
        storageKey: opts.storageKey || "lp_hsk_writing_lectures_done_v1",
        lastKey: opts.lastKey || "lp_hsk_writing_lecture_last_v1",
        triggerId: opts.triggerId || "btnOpenLectures",
        getItems: opts.getItems || function () {
          return Array.isArray(root.LP_HSK_WRITING_LECTURES) ? root.LP_HSK_WRITING_LECTURES : [];
        }
      };
    }

    return {
      skill: "speaking",
      title: opts.title || "Chiến thuật Nói & Khẩu ngữ HSKK",
      subtitle: opts.subtitle || "6 chuyên đề Phát âm Bắc Kinh & HSKK Sơ–Trung–Cao cấp",
      storageKey: opts.storageKey || "lp_hsk_speaking_lectures_done_v1",
      lastKey: opts.lastKey || "lp_hsk_speaking_lecture_last_v1",
      triggerId: opts.triggerId || "btnOpenLectures",
      getItems: opts.getItems || function () {
        return Array.isArray(root.LP_HSK_SPEAKING_LECTURES) ? root.LP_HSK_SPEAKING_LECTURES : [];
      }
    };
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var css = [
      "/* LinguaPath HSK & HSKK Strategy Lectures Modal */",
      ".lp-icon-btn.lp-btn-lectures{",
      "  background:var(--lg-accent-soft,rgba(220,38,38,0.14));",
      "  color:var(--lg-accent,#dc2626);",
      "  border-color:rgba(220,38,38,0.34);",
      "  padding:0 11px;",
      "  gap:5px;",
      "  white-space:nowrap;",
      "}",
      "html.dark .lp-icon-btn.lp-btn-lectures{border-color:rgba(248,113,113,0.42);}",
      ".lp-icon-btn.lp-btn-lectures:hover,.lp-icon-btn.lp-btn-lectures.active{",
      "  background:var(--lg-accent,#dc2626);",
      "  color:#fff;",
      "  border-color:transparent;",
      "}",
      "@media (max-width:580px){",
      "  .lp-icon-btn.lp-btn-lectures{padding:0 8px !important;font-size:11.6px !important;gap:4px !important;height:32px !important;}",
      "}",
      ".lp-hlm-backdrop{",
      "  position:fixed;inset:0;z-index:10250;",
      "  background:var(--lg-modal-backdrop,rgba(15,23,42,0.48));",
      "  backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);",
      "  display:none;align-items:center;justify-content:center;",
      "  padding:14px;box-sizing:border-box;",
      "}",
      ".lp-hlm-backdrop.open{display:flex;}",
      ".lp-hlm-panel{",
      "  width:100%;max-width:1240px;height:min(90vh,880px);height:min(90dvh,880px);",
      "  min-width:0;min-height:0;display:flex;flex-direction:column;overflow:hidden;",
      "  border-radius:24px;",
      "  background:var(--lg-modal-surface,var(--lg-surface-strong,#ffffff));",
      "  border:1px solid var(--lg-hairline,rgba(203,213,225,0.72));",
      "  box-shadow:0 24px 60px rgba(15,23,42,0.34),inset 0 1px 0 var(--lg-rim-top,rgba(255,255,255,0.45));",
      "  color:var(--lg-ink,#0f172a);",
      "}",
      ".lp-hlm-header{",
      "  display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;",
      "  padding:12px 18px;flex-shrink:0;",
      "  border-bottom:1px solid var(--lg-divider,rgba(15,23,42,0.1));",
      "  background:var(--lg-surface,rgba(255,255,255,0.75));",
      "}",
      ".lp-hlm-hleft{display:flex;align-items:center;gap:10px;min-width:0;flex:1 1 240px;}",
      ".lp-hlm-hicon{",
      "  width:36px;height:36px;border-radius:11px;flex-shrink:0;",
      "  display:inline-flex;align-items:center;justify-content:center;",
      "  background:var(--lg-accent-soft,rgba(220,38,38,0.14));color:var(--lg-accent,#dc2626);",
      "}",
      ".lp-hlm-htext{min-width:0;flex:1;}",
      ".lp-hlm-title-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}",
      ".lp-hlm-title{margin:0;font-size:15.5px;font-weight:800;color:var(--lg-ink);line-height:1.28;}",
      ".lp-hlm-prog-pill{",
      "  font-size:11.2px;font-weight:800;padding:2px 8px;border-radius:999px;",
      "  background:var(--lg-accent-soft);color:var(--lg-accent);white-space:nowrap;",
      "}",
      ".lp-hlm-sub{margin:2px 0 0;font-size:12px;color:var(--lg-ink-muted);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      ".lp-hlm-hactions{display:flex;align-items:center;gap:6px;flex-wrap:wrap;flex-shrink:0;}",
      ".lp-hlm-ctrl-btn{",
      "  display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border-radius:999px;",
      "  border:1px solid var(--lg-hairline);background:var(--lg-wash);color:var(--lg-ink-sub);",
      "  font-family:inherit;font-size:11.8px;font-weight:800;cursor:pointer;white-space:nowrap;",
      "  transition:background 0.15s ease,color 0.15s ease,border-color 0.15s ease;",
      "}",
      ".lp-hlm-ctrl-btn:hover{border-color:var(--lg-accent);color:var(--lg-ink);}",
      ".lp-hlm-ctrl-btn.is-on{background:var(--lg-accent);color:#fff;border-color:transparent;}",
      ".lp-hlm-close-btn{",
      "  width:34px;height:34px;border-radius:11px;border:1px solid var(--lg-hairline);",
      "  background:var(--lg-wash);color:var(--lg-ink);display:inline-flex;align-items:center;justify-content:center;",
      "  cursor:pointer;flex-shrink:0;transition:background 0.15s ease,color 0.15s ease;",
      "}",
      ".lp-hlm-close-btn:hover{background:var(--lg-accent);color:#fff;border-color:transparent;}",
      ".lp-hlm-mobile-bar{",
      "  display:none;align-items:center;justify-content:space-between;gap:8px;",
      "  padding:8px 12px;border-bottom:1px solid var(--lg-divider);background:var(--lg-wash);flex-shrink:0;",
      "}",
      ".lp-hlm-mobile-toggle{",
      "  flex:1;min-width:0;display:inline-flex;align-items:center;justify-content:space-between;gap:8px;",
      "  padding:7px 11px;border-radius:11px;border:1px solid var(--lg-hairline);",
      "  background:var(--lg-surface-strong);color:var(--lg-ink);font-family:inherit;",
      "  font-size:12.6px;font-weight:800;cursor:pointer;text-align:left;",
      "}",
      ".lp-hlm-mobile-toggle-l{display:inline-flex;align-items:center;gap:6px;min-width:0;overflow:hidden;}",
      ".lp-hlm-mobile-toggle-t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      ".lp-hlm-body{display:flex;flex:1;min-height:0;overflow:hidden;position:relative;}",
      ".lp-hlm-sidebar{",
      "  width:316px;flex-shrink:0;display:flex;flex-direction:column;min-height:0;",
      "  border-right:1px solid var(--lg-divider);background:var(--lg-wash);",
      "}",
      ".lp-hlm-sb-controls{padding:11px 12px 9px;border-bottom:1px solid var(--lg-divider);display:flex;flex-direction:column;gap:8px;flex-shrink:0;}",
      ".lp-hlm-search-wrap{position:relative;display:flex;align-items:center;}",
      ".lp-hlm-search-ico{position:absolute;left:10px;color:var(--lg-ink-muted);pointer-events:none;display:inline-flex;}",
      ".lp-hlm-search{",
      "  width:100%;height:35px;padding:0 30px 0 32px;border-radius:11px;",
      "  border:1px solid var(--lg-hairline);background:var(--lg-surface-strong);",
      "  color:var(--lg-ink);font-family:inherit;font-size:12.8px;font-weight:600;outline:none;",
      "}",
      ".lp-hlm-search:focus{border-color:var(--lg-accent);}",
      ".lp-hlm-search-clr{",
      "  position:absolute;right:6px;width:22px;height:22px;border-radius:999px;border:none;",
      "  background:transparent;color:var(--lg-ink-muted);cursor:pointer;display:none;align-items:center;justify-content:center;",
      "}",
      ".lp-hlm-search-clr.visible{display:inline-flex;}",
      ".lp-hlm-filter-row{display:flex;flex-wrap:wrap;gap:5px;}",
      ".lp-hlm-filter-pill{",
      "  padding:4px 9px;border-radius:999px;border:1px solid var(--lg-hairline);",
      "  background:var(--lg-surface);color:var(--lg-ink-sub);font-family:inherit;",
      "  font-size:11.1px;font-weight:700;cursor:pointer;transition:all 0.14s ease;white-space:nowrap;",
      "}",
      ".lp-hlm-filter-pill:hover{border-color:var(--lg-accent);color:var(--lg-ink);}",
      ".lp-hlm-filter-pill.active{background:var(--lg-accent-soft);color:var(--lg-accent);border-color:var(--lg-accent);font-weight:800;}",
      ".lp-hlm-filter-pill.is-lv.active{background:var(--info-soft,rgba(37,99,235,0.14));color:var(--info,#2563eb);border-color:var(--info,#2563eb);}",
      ".lp-hlm-list{flex:1;overflow-y:auto;padding:8px 10px 14px;display:flex;flex-direction:column;gap:6px;overscroll-behavior:contain;}",
      ".lp-hlm-item{",
      "  width:100%;text-align:left;padding:10px 11px;border-radius:13px;",
      "  border:1px solid var(--lg-hairline);background:var(--lg-surface);color:var(--lg-ink);",
      "  font-family:inherit;cursor:pointer;display:flex;flex-direction:column;gap:5px;",
      "  transition:border-color 0.14s ease,background 0.14s ease,transform 0.12s ease;",
      "}",
      ".lp-hlm-item:hover{border-color:var(--lg-accent);background:var(--lg-surface-strong);}",
      ".lp-hlm-item.active{",
      "  border-color:var(--lg-accent);background:var(--lg-surface-strong);",
      "  box-shadow:0 0 0 2px var(--lg-accent-soft);",
      "}",
      ".lp-hlm-item-top{display:flex;align-items:center;justify-content:space-between;gap:6px;}",
      ".lp-hlm-item-badges{display:flex;align-items:center;gap:4px;flex-wrap:wrap;min-width:0;}",
      ".lp-hlm-ord{",
      "  font-size:10.6px;font-weight:800;padding:2px 6px;border-radius:6px;",
      "  background:var(--lg-accent-soft);color:var(--lg-accent);",
      "}",
      ".lp-hlm-tag{",
      "  font-size:10.4px;font-weight:800;padding:2px 6px;border-radius:6px;",
      "  background:var(--teal-soft,rgba(13,148,136,0.14));color:var(--teal,#0f766e);",
      "}",
      ".lp-hlm-done-dot{",
      "  width:19px;height:19px;border-radius:999px;flex-shrink:0;",
      "  display:inline-flex;align-items:center;justify-content:center;",
      "  background:var(--ok-soft,rgba(22,163,74,0.14));color:var(--ok,#15803d);",
      "}",
      ".lp-hlm-item-title{font-size:12.9px;font-weight:800;line-height:1.35;color:var(--lg-ink);}",
      ".lp-hlm-item-lv{font-size:11px;font-weight:700;color:var(--lg-ink-muted);}",
      ".lp-hlm-empty{padding:24px 12px;text-align:center;font-size:13px;color:var(--lg-ink-muted);font-weight:600;}",
      ".lp-hlm-main{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;}",
      ".lp-hlm-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding:20px 26px 24px;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;}",
      ".lp-hlm-hero{margin-bottom:16px;padding-bottom:14px;border-bottom:1px solid var(--lg-divider);}",
      ".lp-hlm-hero-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:8px;}",
      ".lp-hlm-pill{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:999px;font-size:11.3px;font-weight:800;}",
      ".lp-hlm-pill.is-ord{background:var(--lg-accent-soft);color:var(--lg-accent);}",
      ".lp-hlm-pill.is-part{background:var(--teal-soft,rgba(13,148,136,0.14));color:var(--teal,#0f766e);}",
      ".lp-hlm-pill.is-lv{background:var(--info-soft,rgba(37,99,235,0.13));color:var(--info,#1d4ed8);}",
      "html.dark .lp-hlm-pill.is-lv{color:#93c5fd;}",
      "html.dark .lp-hlm-pill.is-part{color:#5eead4;}",
      ".lp-hlm-hero-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;}",
      ".lp-hlm-hero-title{margin:0;font-size:20px;font-weight:800;line-height:1.32;color:var(--lg-ink);flex:1 1 280px;overflow-wrap:anywhere;}",
      ".lp-hlm-hero-sub{margin:5px 0 0;font-size:13.4px;color:var(--lg-ink-sub);font-weight:600;line-height:1.45;}",
      ".lp-hlm-summary{",
      "  margin-top:11px;padding:11px 14px;border-radius:13px;",
      "  background:var(--lg-wash);border:1px solid var(--lg-hairline);",
      "  font-size:13.5px;line-height:1.58;color:var(--lg-ink-sub);",
      "}",
      ".lp-hlm-hint{",
      "  margin-top:10px;display:flex;align-items:center;gap:6px;",
      "  font-size:12.2px;font-weight:600;color:var(--lg-ink-muted);",
      "}",
      ".lp-hlm-done-btn{",
      "  display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:11px;",
      "  border:1px solid var(--lg-hairline);background:var(--lg-wash);color:var(--lg-ink);",
      "  font-family:inherit;font-size:12.4px;font-weight:800;cursor:pointer;white-space:nowrap;",
      "  transition:all 0.15s ease;",
      "}",
      ".lp-hlm-done-btn:hover{border-color:var(--ok,#15803d);color:var(--ok,#15803d);}",
      ".lp-hlm-done-btn.completed{background:var(--ok-soft,rgba(22,163,74,0.14));border-color:var(--ok,#15803d);color:var(--ok,#15803d);}",
      "/* 7-section HSK lecture body styling */",
      ".lp-hlm-body-doc.lp-lecture-body{",
      "  background:var(--lg-wash);border:1px solid var(--lg-hairline);",
      "  border-radius:16px;padding:20px 22px;font-size:14.8px;line-height:1.78;",
      "  color:var(--lg-ink);overflow-wrap:anywhere;min-width:0;",
      "}",
      ".lp-hlm-body-doc h2{",
      "  font-size:17px;font-weight:800;color:var(--lg-accent);margin:22px 0 10px;",
      "  padding-bottom:6px;border-bottom:1px solid var(--lg-divider);line-height:1.38;",
      "}",
      ".lp-hlm-body-doc h2:first-child{margin-top:0;}",
      ".lp-hlm-body-doc h3{font-size:15.2px;font-weight:800;color:var(--lg-ink);margin:16px 0 8px;line-height:1.4;}",
      ".lp-hlm-body-doc h4,.lp-hlm-body-doc h5{font-size:14.4px;font-weight:800;color:var(--lg-accent);margin:12px 0 6px;}",
      ".lp-hlm-body-doc p{margin:0 0 11px;color:var(--lg-ink-sub);}",
      ".lp-hlm-body-doc p:last-child{margin-bottom:0;}",
      ".lp-hlm-body-doc strong,.lp-hlm-body-doc b{color:var(--lg-ink);}",
      ".lp-hlm-body-doc ul,.lp-hlm-body-doc ol{margin:6px 0 13px;padding-left:20px;color:var(--lg-ink-sub);}",
      ".lp-hlm-body-doc li{margin-bottom:6px;}",
      ".lp-hlm-body-doc blockquote{",
      "  margin:12px 0;padding:13px 16px;border-left:3.5px solid var(--lg-accent);",
      "  background:var(--lg-surface);border-radius:0 12px 12px 0;color:var(--lg-ink-sub);",
      "}",
      ".lp-hlm-body-doc .lp-lec-table-wrap{",
      "  width:100%;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;",
      "  margin:12px 0;border-radius:11px;border:1px solid var(--lg-divider);",
      "}",
      ".lp-hlm-body-doc table{",
      "  width:100%;border-collapse:collapse;margin:0;font-size:13.6px;",
      "  background:var(--lg-surface);display:table;",
      "}",
      ".lp-hlm-body-doc th,.lp-hlm-body-doc td{",
      "  border:1px solid var(--lg-divider);padding:8px 10px;text-align:left;vertical-align:top;",
      "}",
      ".lp-hlm-body-doc th{background:var(--lg-accent-soft);color:var(--lg-ink);font-weight:800;}",
      ".lp-hlm-body-doc tr:nth-child(even) td{background:rgba(148,163,184,0.05);}",
      ".lp-hlm-body-doc del{color:var(--err,#dc2626);opacity:0.9;text-decoration:line-through;}",
      "html.dark .lp-hlm-body-doc del{color:#f87171;}",
      ".lp-hlm-body-doc code{",
      "  background:var(--lg-accent-soft);color:var(--lg-accent);border:1px solid var(--lg-hairline);",
      "  padding:1px 6px;border-radius:6px;font-family:inherit;font-size:0.95em;font-weight:700;",
      "  box-decoration-break:clone;-webkit-box-decoration-break:clone;",
      "}",
      ".lp-hlm-body-doc code.zh-code-tts{",
      "  cursor:pointer;display:inline-flex;align-items:center;gap:4px;",
      "  transition:transform 0.12s ease,border-color 0.12s ease,background 0.15s ease,color 0.15s ease;",
      "}",
      ".lp-hlm-body-doc code.zh-code-tts::after{",
      "  content:\"\";width:12px;height:12px;display:inline-block;flex-shrink:0;",
      "  background:currentColor;opacity:0.78;",
      "  -webkit-mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolygon points='11 5 6 9 2 9 2 15 6 15 11 19 11 5'/%3E%3Cpath d='M15.54 8.46a5 5 0 0 1 0 7.07'/%3E%3C/svg%3E\") center/contain no-repeat;",
      "  mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolygon points='11 5 6 9 2 9 2 15 6 15 11 19 11 5'/%3E%3Cpath d='M15.54 8.46a5 5 0 0 1 0 7.07'/%3E%3C/svg%3E\") center/contain no-repeat;",
      "}",
      ".lp-hlm-body-doc code.zh-code-tts:hover{border-color:var(--lg-accent);transform:translateY(-1px);}",
      ".lp-hlm-body-doc .hsk-py-tts{",
      "  font-family:\"Segoe UI\",\"Noto Sans\",\"Arial Unicode MS\",Arial,sans-serif;",
      "  display:inline-flex;align-items:center;gap:4px;padding:1px 8px;margin:0 1px;border-radius:999px;",
      "  cursor:pointer;font-weight:700;font-size:0.92em;",
      "  background:rgba(3,105,161,0.11);color:#0369a1;border:1px solid rgba(3,105,161,0.28);",
      "  vertical-align:baseline;transition:transform 0.12s ease,background 0.15s ease,color 0.15s ease,border-color 0.15s ease;",
      "}",
      "html.dark .lp-hlm-body-doc .hsk-py-tts{",
      "  background:rgba(56,189,248,0.14);color:#7dd3fc;border-color:rgba(56,189,248,0.34);",
      "}",
      ".lp-hlm-body-doc .hsk-py-tts:hover{background:#0369a1;color:#fff;border-color:transparent;}",
      "html.dark .lp-hlm-body-doc .hsk-py-tts:hover{background:#0284c7;color:#fff;border-color:transparent;}",
      ".lp-hlm-body-doc .hsk-py-ico{display:inline-flex;align-items:center;opacity:0.85;}",
      ".lp-hlm-body-doc code.zh-code-tts.hsk-audio-playing,",
      ".lp-hlm-body-doc .hsk-py-tts.hsk-audio-playing{",
      "  background:var(--lg-accent) !important;color:#fff !important;border-color:transparent !important;",
      "  box-shadow:0 0 0 3px var(--lg-accent-soft);",
      "}",
      ".lp-hlm-body-doc .py{color:#0369a1;font-weight:600;}",
      "html.dark .lp-hlm-body-doc .py{color:#7dd3fc;}",
      ".lp-hlm-body-doc .vi{color:var(--lg-ink-sub);}",
      ".lp-hlm-body-doc.hide-py .py,",
      ".lp-hlm-body-doc.hide-vi .vi{",
      "  filter:blur(4px);opacity:0.22;transition:filter 0.18s ease,opacity 0.18s ease;",
      "}",
      ".lp-hlm-body-doc.hide-py .py:hover,",
      ".lp-hlm-body-doc.hide-vi .vi:hover{",
      "  filter:none;opacity:1;",
      "}",
      ".lp-hlm-body-doc details{",
      "  margin:14px 0 4px;padding:13px 15px;border-radius:13px;",
      "  border:1px solid var(--lg-hairline);background:var(--lg-surface);",
      "}",
      ".lp-hlm-body-doc summary{",
      "  cursor:pointer;font-weight:800;color:var(--lg-accent);list-style:none;",
      "  display:flex;align-items:center;justify-content:space-between;gap:8px;",
      "}",
      ".lp-hlm-body-doc summary::-webkit-details-marker{display:none;}",
      ".lp-hlm-body-doc summary::after{content:\"▸\";font-size:13px;transition:transform 0.16s ease;flex-shrink:0;}",
      ".lp-hlm-body-doc details[open] summary::after{transform:rotate(90deg);}",
      ".lp-hlm-body-doc details[open] summary{margin-bottom:10px;padding-bottom:8px;border-bottom:1px dashed var(--lg-divider);}",
      ".lp-hlm-footer{",
      "  display:flex;align-items:center;justify-content:space-between;gap:8px;flex-shrink:0;",
      "  padding:10px 18px;border-top:1px solid var(--lg-divider);background:var(--lg-surface);",
      "}",
      ".lp-hlm-nav-btn{",
      "  display:inline-flex;align-items:center;gap:5px;padding:7px 13px;border-radius:11px;",
      "  border:1px solid var(--lg-hairline);background:var(--lg-wash);color:var(--lg-ink);",
      "  font-family:inherit;font-size:12.6px;font-weight:800;cursor:pointer;transition:all 0.14s ease;",
      "}",
      ".lp-hlm-nav-btn:hover:not(:disabled){border-color:var(--lg-accent);color:var(--lg-accent);}",
      ".lp-hlm-nav-btn.is-primary{background:var(--lg-accent);color:#fff;border-color:transparent;}",
      ".lp-hlm-nav-btn.is-primary:hover:not(:disabled){opacity:0.92;color:#fff;}",
      ".lp-hlm-nav-btn:disabled{opacity:0.42;cursor:not-allowed;}",
      "@media (max-width:860px){",
      "  .lp-hlm-backdrop{padding:0;}",
      "  .lp-hlm-panel{height:100vh;height:100dvh;max-width:100%;border-radius:0;border:none;}",
      "  .lp-hlm-header{padding:calc(8px + var(--s4-safe-top,0px)) 10px 8px;gap:6px;flex-wrap:nowrap;}",
      "  .lp-hlm-hleft{flex:1 1 auto;min-width:0;gap:7px;}",
      "  .lp-hlm-hicon{width:30px;height:30px;border-radius:9px;}",
      "  .lp-hlm-title-row{flex-wrap:nowrap;gap:5px;}",
      "  .lp-hlm-sub{display:none;}",
      "  .lp-hlm-title{font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      "  .lp-hlm-hactions{width:auto;flex:0 1 auto;min-width:0;flex-wrap:nowrap;justify-content:flex-end;gap:4px;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;}",
      "  .lp-hlm-hactions::-webkit-scrollbar{display:none;}",
      "  .lp-hlm-ctrl-btn{padding:5px 8px;font-size:11px;flex-shrink:0;}",
      "  .lp-hlm-close-btn{margin-left:2px;width:30px;height:30px;border-radius:9px;}",
      "  .lp-hlm-mobile-bar{display:flex;}",
      "  .lp-hlm-sidebar{",
      "    position:absolute;inset:0;width:100%;z-index:5;",
      "    border-right:none;display:none;background:var(--lg-modal-surface,var(--lg-surface-strong));",
      "  }",
      "  .lp-hlm-body.is-list-open .lp-hlm-sidebar{display:flex;}",
      "  .lp-hlm-scroll{padding:14px 12px 20px;}",
      "  .lp-hlm-hero-title{font-size:17.5px;}",
      "  .lp-hlm-body-doc.lp-lecture-body{padding:15px 13px;font-size:14.2px;}",
      "  .lp-hlm-body-doc th,.lp-hlm-body-doc td{padding:6px 8px;font-size:12.6px;}",
      "  .lp-hlm-footer{padding:9px 12px calc(10px + env(safe-area-inset-bottom,0px));}",
      "  .lp-hlm-nav-btn{padding:7px 10px;font-size:12px;}",
      "}",
      "@media (max-width:640px){",
      "  .lp-hlm-panel{height:100vh;height:100dvh;}",
      "  .lp-hlm-header{padding:calc(6px + var(--s4-safe-top,0px)) 10px 6px;gap:6px;flex-wrap:nowrap;}",
      "  .lp-hlm-prog-pill{display:none;}",
      "  .lp-hlm-filter-row{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;padding-bottom:2px;}",
      "  .lp-hlm-filter-row::-webkit-scrollbar{display:none;}",
      "  .lp-hlm-filter-pill{flex-shrink:0;white-space:nowrap;}",
      "}",
      "@media (max-width:580px){",
      "  .lp-hlm-title{font-size:13px;}",
      "  .lp-hlm-ctrl-btn{padding:4px 6px;font-size:10.5px;gap:3px;}",
      "  .lp-hlm-close-btn{width:28px;height:28px;}",
      "}"
    ].join("\n");

    var styleEl = document.createElement("style");
    styleEl.id = STYLE_ID;
    styleEl.textContent = css;
    document.head.appendChild(styleEl);
  }

  function buildModalDom() {
    var existing = document.getElementById(MODAL_ID);
    if (existing) {
      state.modalEl = existing;
      return existing;
    }

    var backdrop = document.createElement("div");
    backdrop.id = MODAL_ID;
    backdrop.className = "lp-hlm-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "lpHlmModalTitle");

    backdrop.innerHTML =
      '<div class="lp-hlm-panel">'
      + '<div class="lp-hlm-header">'
      +   '<div class="lp-hlm-hleft">'
      +     '<div class="lp-hlm-hicon">' + SVG.book + '</div>'
      +     '<div class="lp-hlm-htext">'
      +       '<div class="lp-hlm-title-row">'
      +         '<h2 class="lp-hlm-title" id="lpHlmModalTitle">Chiến thuật HSK</h2>'
      +         '<span class="lp-hlm-prog-pill" id="lpHlmProgPill">0/0 đã học</span>'
      +       '</div>'
      +       '<p class="lp-hlm-sub" id="lpHlmModalSub"></p>'
      +     '</div>'
      +   '</div>'
      +   '<div class="lp-hlm-hactions">'
      +     '<button type="button" class="lp-hlm-ctrl-btn" id="lpHlmTogglePy">' + SVG.eye + '<span id="lpHlmPyLbl">Pinyin: Hiện</span></button>'
      +     '<button type="button" class="lp-hlm-ctrl-btn" id="lpHlmToggleVi">' + SVG.eye + '<span id="lpHlmViLbl">Dịch Việt: Hiện</span></button>'
      +     '<button type="button" class="lp-hlm-ctrl-btn" id="lpHlmToggleSlow" title="Bật tốc độ đọc chậm 0.72x cho chữ Hán & Pinyin">' + SVG.turtle + '<span>Chậm 0.72x</span></button>'
      +     '<button type="button" class="lp-hlm-close-btn" id="lpHlmCloseBtn" title="Đóng bài giảng (Esc)" aria-label="Đóng bài giảng">' + SVG.close + '</button>'
      +   '</div>'
      + '</div>'
      + '<div class="lp-hlm-mobile-bar">'
      +   '<button type="button" class="lp-hlm-mobile-toggle" id="lpHlmMobileListBtn">'
      +     '<span class="lp-hlm-mobile-toggle-l">' + SVG.list + '<span class="lp-hlm-mobile-toggle-t" id="lpHlmMobileCurLbl">Chọn bài giảng</span></span>'
      +     '<span id="lpHlmMobileArrow">▾</span>'
      +   '</button>'
      + '</div>'
      + '<div class="lp-hlm-body" id="lpHlmBody">'
      +   '<aside class="lp-hlm-sidebar" aria-label="Danh sách bài giảng">'
      +     '<div class="lp-hlm-sb-controls">'
      +       '<div class="lp-hlm-search-wrap">'
      +         '<span class="lp-hlm-search-ico">' + SVG.search + '</span>'
      +         '<input type="text" class="lp-hlm-search" id="lpHlmSearch" placeholder="Tìm bài giảng, cấp HSK, dạng bài..." autocomplete="off">'
      +         '<button type="button" class="lp-hlm-search-clr" id="lpHlmSearchClr" title="Xóa từ khóa" aria-label="Xóa từ khóa">' + SVG.close + '</button>'
      +       '</div>'
      +       '<div class="lp-hlm-filter-row" id="lpHlmLevelTabs" style="display:none"></div>'
      +       '<div class="lp-hlm-filter-row" id="lpHlmPartTabs" style="display:none"></div>'
      +     '</div>'
      +     '<div class="lp-hlm-list" id="lpHlmList"></div>'
      +   '</aside>'
      +   '<section class="lp-hlm-main">'
      +     '<div class="lp-hlm-scroll" id="lpHlmScroll"></div>'
      +     '<div class="lp-hlm-footer" id="lpHlmFooter"></div>'
      +   '</section>'
      + '</div>'
      + '</div>';

    document.body.appendChild(backdrop);
    state.modalEl = backdrop;
    bindEvents(backdrop);
    return backdrop;
  }

  function getItems() {
    if (!state.config || typeof state.config.getItems !== "function") return [];
    var items = state.config.getItems() || [];
    return items.slice().sort(function (a, b) {
      return (Number(a.order) || 0) - (Number(b.order) || 0);
    });
  }

  function getFilteredItems(items) {
    var q = normSearch(state.search);
    return items.filter(function (it) {
      if (state.levelFilter !== "all") {
        if (String(it.levelTag || "") !== state.levelFilter) return false;
      }
      if (state.partFilter !== "all") {
        if (String(it.partTag || "") !== state.partFilter) return false;
      }
      if (q) {
        var hay = normSearch([it.title, it.subtitle, it.summary, it.partTag, it.levelTag, it.id].join(" "));
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function syncControlButtons() {
    var pyBtn = document.getElementById("lpHlmTogglePy");
    var pyLbl = document.getElementById("lpHlmPyLbl");
    var viBtn = document.getElementById("lpHlmToggleVi");
    var viLbl = document.getElementById("lpHlmViLbl");
    var slowBtn = document.getElementById("lpHlmToggleSlow");
    var articleEl = document.getElementById("lpHlmArticleBody");

    if (pyBtn) {
      if (state.showPinyin) pyBtn.classList.add("is-on");
      else pyBtn.classList.remove("is-on");
    }
    if (pyLbl) pyLbl.textContent = state.showPinyin ? "Pinyin: Hiện" : "Pinyin: Ẩn";

    if (viBtn) {
      if (state.showVi) viBtn.classList.add("is-on");
      else viBtn.classList.remove("is-on");
    }
    if (viLbl) viLbl.textContent = state.showVi ? "Dịch Việt: Hiện" : "Dịch Việt: Ẩn";

    if (slowBtn) {
      if (state.slow) slowBtn.classList.add("is-on");
      else slowBtn.classList.remove("is-on");
    }

    if (articleEl) {
      if (state.showPinyin) articleEl.classList.remove("hide-py");
      else articleEl.classList.add("hide-py");

      if (state.showVi) articleEl.classList.remove("hide-vi");
      else articleEl.classList.add("hide-vi");
    }
  }

  function renderFilters(items) {
    var levelTabsEl = document.getElementById("lpHlmLevelTabs");
    var partTabsEl = document.getElementById("lpHlmPartTabs");
    if (!levelTabsEl || !partTabsEl) return;

    var seenLv = {};
    var levels = [];
    for (var i = 0; i < items.length; i++) {
      var lv = String(items[i].levelTag || "").trim();
      if (lv && !seenLv[lv]) {
        seenLv[lv] = true;
        levels.push(lv);
      }
    }
    if (state.levelFilter !== "all" && !seenLv[state.levelFilter]) {
      state.levelFilter = "all";
    }

    if (levels.length > 1) {
      levelTabsEl.style.display = "flex";
      var lvHtml = '<button type="button" class="lp-hlm-filter-pill is-lv' + (state.levelFilter === "all" ? " active" : "") + '" data-hlm-level="all">Tất cả cấp</button>';
      for (var k = 0; k < levels.length; k++) {
        lvHtml += '<button type="button" class="lp-hlm-filter-pill is-lv' + (state.levelFilter === levels[k] ? " active" : "") + '" data-hlm-level="' + esc(levels[k]) + '">' + esc(levels[k]) + '</button>';
      }
      levelTabsEl.innerHTML = lvHtml;
    } else {
      levelTabsEl.style.display = "none";
      levelTabsEl.innerHTML = "";
    }

    var partPool = items;
    if (state.levelFilter !== "all") {
      partPool = items.filter(function (x) { return String(x.levelTag || "") === state.levelFilter; });
    }
    var seenPt = {};
    var parts = [];
    for (var j = 0; j < partPool.length; j++) {
      var pt = String(partPool[j].partTag || "").trim();
      if (pt && !seenPt[pt]) {
        seenPt[pt] = true;
        parts.push(pt);
      }
    }
    if (state.partFilter !== "all" && !seenPt[state.partFilter]) {
      state.partFilter = "all";
    }

    if (parts.length > 1) {
      partTabsEl.style.display = "flex";
      var pHtml = '<button type="button" class="lp-hlm-filter-pill' + (state.partFilter === "all" ? " active" : "") + '" data-hlm-part="all">Mọi dạng bài</button>';
      for (var m = 0; m < parts.length; m++) {
        pHtml += '<button type="button" class="lp-hlm-filter-pill' + (state.partFilter === parts[m] ? " active" : "") + '" data-hlm-part="' + esc(parts[m]) + '">' + esc(parts[m]) + '</button>';
      }
      partTabsEl.innerHTML = pHtml;
    } else {
      partTabsEl.style.display = "none";
      partTabsEl.innerHTML = "";
    }
  }

  function renderList(items) {
    var listEl = document.getElementById("lpHlmList");
    var progPill = document.getElementById("lpHlmProgPill");
    if (!listEl) return;

    var doneCount = 0;
    for (var i = 0; i < items.length; i++) {
      if (state.doneIds[items[i].id]) doneCount++;
    }
    if (progPill) progPill.textContent = doneCount + "/" + items.length + " đã học";

    var filtered = getFilteredItems(items);
    if (!filtered.length) {
      listEl.innerHTML = '<div class="lp-hlm-empty">Không tìm thấy bài giảng phù hợp.</div>';
      return;
    }

    listEl.innerHTML = filtered.map(function (it) {
      var isAct = it.id === state.activeId;
      var isDone = !!state.doneIds[it.id];
      return '<button type="button" class="lp-hlm-item' + (isAct ? " active" : "") + '" data-hlm-id="' + esc(it.id) + '">'
        + '<div class="lp-hlm-item-top">'
        +   '<div class="lp-hlm-item-badges">'
        +     '<span class="lp-hlm-ord">Bài ' + pad2(it.order) + '</span>'
        +     (it.partTag ? '<span class="lp-hlm-tag">' + esc(it.partTag) + '</span>' : '')
        +   '</div>'
        +   (isDone ? '<span class="lp-hlm-done-dot" title="Đã học">' + SVG.check + '</span>' : '')
        + '</div>'
        + '<div class="lp-hlm-item-title">' + esc(it.title || "") + '</div>'
        + (it.levelTag ? '<div class="lp-hlm-item-lv">' + esc(it.levelTag) + '</div>' : '')
        + '</button>';
    }).join("");
  }

  function renderArticle(items) {
    var scrollEl = document.getElementById("lpHlmScroll");
    var footerEl = document.getElementById("lpHlmFooter");
    var mobLbl = document.getElementById("lpHlmMobileCurLbl");
    if (!scrollEl || !footerEl) return;

    if (!items.length) {
      scrollEl.innerHTML = '<div class="lp-hlm-empty">Dữ liệu bài giảng đang được nạp hoặc chưa sẵn sàng.</div>';
      footerEl.innerHTML = "";
      return;
    }

    var idx = -1;
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === state.activeId) { idx = i; break; }
    }
    if (idx === -1) {
      idx = 0;
      state.activeId = items[0].id;
    }

    var item = items[idx];
    var isDone = !!state.doneIds[item.id];
    var prevItem = idx > 0 ? items[idx - 1] : null;
    var nextItem = idx < items.length - 1 ? items[idx + 1] : null;

    if (mobLbl) {
      mobLbl.textContent = "Bài " + pad2(item.order) + "/" + items.length + ": " + (item.title || "");
    }

    var doneBtnHtml = isDone
      ? SVG.check + '<span>Đã học</span>'
      : SVG.sparkles + '<span>Đánh dấu đã học</span>';

    scrollEl.innerHTML =
      '<div class="lp-hlm-hero">'
      + '<div class="lp-hlm-hero-meta">'
      +   '<span class="lp-hlm-pill is-ord">Bài ' + pad2(item.order) + '/' + items.length + '</span>'
      +   (item.levelTag ? '<span class="lp-hlm-pill is-lv">' + esc(item.levelTag) + '</span>' : '')
      +   (item.partTag ? '<span class="lp-hlm-pill is-part">' + esc(item.partTag) + '</span>' : '')
      + '</div>'
      + '<div class="lp-hlm-hero-head">'
      +   '<div style="flex:1 1 280px;min-width:0;">'
      +     '<h2 class="lp-hlm-hero-title">' + esc(item.title || "") + '</h2>'
      +     (item.subtitle ? '<p class="lp-hlm-hero-sub">' + esc(item.subtitle) + '</p>' : '')
      +   '</div>'
      +   '<button type="button" class="lp-hlm-done-btn' + (isDone ? " completed" : "") + '" id="lpHlmHeroDoneBtn">' + doneBtnHtml + '</button>'
      + '</div>'
      + (item.summary ? '<div class="lp-hlm-summary">' + esc(item.summary) + '</div>' : '')
      + '<div class="lp-hlm-hint">' + SVG.volume + '<span>Bấm vào từ/câu chữ Hán hoặc thẻ Pinyin xanh để nghe phát âm tiếng Trung (bật "Chậm 0.72x" khi cần nghe kỹ thanh điệu).</span></div>'
      + '</div>'
      + '<article class="lp-hlm-body-doc lp-lecture-body'
      +   (state.showPinyin ? "" : " hide-py")
      +   (state.showVi ? "" : " hide-vi")
      + '" id="lpHlmArticleBody"></article>';

    var articleEl = document.getElementById("lpHlmArticleBody");
    if (articleEl) {
      articleEl.innerHTML = item.lectureHtml || "";
      var tables = articleEl.querySelectorAll("table");
      for (var t = 0; t < tables.length; t++) {
        var tbl = tables[t];
        if (tbl.parentNode && !tbl.parentNode.classList.contains("lp-lec-table-wrap")) {
          var wrap = document.createElement("div");
          wrap.className = "lp-lec-table-wrap";
          tbl.parentNode.insertBefore(wrap, tbl);
          wrap.appendChild(tbl);
        }
      }
      if (root.HskLectureAudio && typeof root.HskLectureAudio.enhanceContainer === "function") {
        root.HskLectureAudio.enhanceContainer(articleEl, {
          getRate: function () { return state.slow ? 0.72 : 0.96; }
        });
      }
    }

    footerEl.innerHTML =
      '<button type="button" class="lp-hlm-nav-btn" id="lpHlmPrevBtn"' + (prevItem ? ' data-hlm-nav="' + esc(prevItem.id) + '"' : ' disabled') + '>' + SVG.prev + '<span>Bài trước</span></button>'
      + '<button type="button" class="lp-hlm-done-btn' + (isDone ? " completed" : "") + '" id="lpHlmFooterDoneBtn">' + doneBtnHtml + '</button>'
      + '<button type="button" class="lp-hlm-nav-btn is-primary" id="lpHlmNextBtn"' + (nextItem ? ' data-hlm-nav="' + esc(nextItem.id) + '"' : ' disabled') + '><span>Bài tiếp</span>' + SVG.next + '</button>';

    scrollEl.scrollTop = 0;
  }

  function setMobileListOpen(open) {
    state.mobileListOpen = !!open;
    var bodyEl = document.getElementById("lpHlmBody");
    var arrowEl = document.getElementById("lpHlmMobileArrow");
    if (bodyEl) {
      if (state.mobileListOpen) bodyEl.classList.add("is-list-open");
      else bodyEl.classList.remove("is-list-open");
    }
    if (arrowEl) arrowEl.textContent = state.mobileListOpen ? "▴" : "▾";
  }

  function renderAll() {
    if (!state.modalEl) return;
    var items = getItems();
    var titleEl = document.getElementById("lpHlmModalTitle");
    var subEl = document.getElementById("lpHlmModalSub");
    if (titleEl && state.config) titleEl.textContent = state.config.title;
    if (subEl && state.config) subEl.textContent = state.config.subtitle;

    syncControlButtons();
    renderFilters(items);
    renderList(items);
    renderArticle(items);
  }

  function selectLecture(id) {
    var items = getItems();
    var target = null;
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) { target = items[i]; break; }
    }
    if (!target && items.length) target = items[0];
    if (!target) return;

    stopAudio();
    state.activeId = target.id;
    if (state.config && state.config.lastKey) {
      try { localStorage.setItem(state.config.lastKey, target.id); } catch (e) {}
    }
    setMobileListOpen(false);
    renderList(items);
    renderArticle(items);
  }

  function toggleDone(id) {
    if (!id) return;
    if (state.doneIds[id]) delete state.doneIds[id];
    else state.doneIds[id] = true;
    if (state.config) saveDoneMap(state.config.storageKey, state.doneIds);

    var items = getItems();
    renderList(items);
    var isDone = !!state.doneIds[id];
    var doneHtml = isDone ? SVG.check + '<span>Đã học</span>' : SVG.sparkles + '<span>Đánh dấu đã học</span>';
    ["lpHlmHeroDoneBtn", "lpHlmFooterDoneBtn"].forEach(function (btnId) {
      var btn = document.getElementById(btnId);
      if (!btn) return;
      btn.innerHTML = doneHtml;
      if (isDone) btn.classList.add("completed");
      else btn.classList.remove("completed");
    });
  }

  function bindEvents(backdrop) {
    backdrop.addEventListener("click", function (ev) {
      if (ev.target === backdrop || ev.target.closest("#lpHlmCloseBtn")) {
        closeModal();
        return;
      }
      if (ev.target.closest("#lpHlmTogglePy")) {
        state.showPinyin = !state.showPinyin;
        saveBoolPref(SHOW_PY_KEY, state.showPinyin);
        syncControlButtons();
        return;
      }
      if (ev.target.closest("#lpHlmToggleVi")) {
        state.showVi = !state.showVi;
        saveBoolPref(SHOW_VI_KEY, state.showVi);
        syncControlButtons();
        return;
      }
      if (ev.target.closest("#lpHlmToggleSlow")) {
        state.slow = !state.slow;
        saveBoolPref(SLOW_KEY, state.slow);
        syncControlButtons();
        return;
      }
      var lvBtn = ev.target.closest("[data-hlm-level]");
      if (lvBtn) {
        state.levelFilter = lvBtn.getAttribute("data-hlm-level") || "all";
        state.partFilter = "all";
        var items = getItems();
        renderFilters(items);
        renderList(items);
        return;
      }
      var ptBtn = ev.target.closest("[data-hlm-part]");
      if (ptBtn) {
        state.partFilter = ptBtn.getAttribute("data-hlm-part") || "all";
        var items2 = getItems();
        renderFilters(items2);
        renderList(items2);
        return;
      }
      var itemBtn = ev.target.closest("[data-hlm-id]");
      if (itemBtn) {
        selectLecture(itemBtn.getAttribute("data-hlm-id"));
        return;
      }
      var navBtn = ev.target.closest("[data-hlm-nav]");
      if (navBtn && !navBtn.disabled) {
        selectLecture(navBtn.getAttribute("data-hlm-nav"));
        return;
      }
      if (ev.target.closest("#lpHlmHeroDoneBtn") || ev.target.closest("#lpHlmFooterDoneBtn")) {
        toggleDone(state.activeId);
        return;
      }
      if (ev.target.closest("#lpHlmMobileListBtn")) {
        setMobileListOpen(!state.mobileListOpen);
      }
    });

    var searchInput = document.getElementById("lpHlmSearch");
    var searchClr = document.getElementById("lpHlmSearchClr");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        state.search = searchInput.value || "";
        if (searchClr) {
          if (state.search) searchClr.classList.add("visible");
          else searchClr.classList.remove("visible");
        }
        renderList(getItems());
      });
    }
    if (searchClr && searchInput) {
      searchClr.addEventListener("click", function () {
        searchInput.value = "";
        state.search = "";
        searchClr.classList.remove("visible");
        renderList(getItems());
        searchInput.focus();
      });
    }

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && isOpen()) {
        ev.preventDefault();
        ev.stopPropagation();
        if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
        closeModal();
      }
    }, true);
  }

  function isOpen() {
    return !!(state.modalEl && state.modalEl.classList.contains("open"));
  }

  function openModal(lectureId, triggerEl) {
    if (!state.initialized) init();
    injectStyles();
    buildModalDom();

    var items = getItems();
    if (lectureId) {
      state.activeId = String(lectureId);
    } else if (!state.activeId && items.length) {
      var savedLast = "";
      if (state.config && state.config.lastKey) {
        try { savedLast = localStorage.getItem(state.config.lastKey) || ""; } catch (e) {}
      }
      var hasSaved = savedLast && items.some(function (x) { return x.id === savedLast; });
      state.activeId = hasSaved ? savedLast : items[0].id;
    }

    var wasOpen = isOpen();
    var prevFocus = triggerEl || document.activeElement;
    setMobileListOpen(false);
    renderAll();

    if (!wasOpen) {
      state.prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      state.modalEl.classList.add("open");

      var closeBtn = document.getElementById("lpHlmCloseBtn");
      if (root.S4UI && typeof root.S4UI.keepDialogFocus === "function") {
        state.releaseFocus = root.S4UI.keepDialogFocus(state.modalEl, closeBtn, prevFocus);
      } else {
        state.releaseFocus = function () {
          if (prevFocus && prevFocus.isConnected && typeof prevFocus.focus === "function") {
            prevFocus.focus({ preventScroll: true });
          }
        };
        closeBtn.focus({ preventScroll: true });
      }
    }

    var trig = state.config && state.config.triggerId ? document.getElementById(state.config.triggerId) : null;
    if (trig) trig.classList.add("active");

    var activeBtn = state.modalEl.querySelector(".lp-hlm-item.active");
    if (activeBtn && typeof activeBtn.scrollIntoView === "function") {
      try { activeBtn.scrollIntoView({ block: "nearest" }); } catch (e) {}
    }
  }

  function closeModal() {
    stopAudio();
    if (!isOpen()) return;
    state.modalEl.classList.remove("open");
    document.body.style.overflow = state.prevOverflow;
    setMobileListOpen(false);
    var trig = state.config && state.config.triggerId ? document.getElementById(state.config.triggerId) : null;
    if (trig) trig.classList.remove("active");

    var releaseFocus = state.releaseFocus;
    state.releaseFocus = null;
    if (releaseFocus) releaseFocus();
  }

  function init(opts) {
    state.config = detectDefaultConfig(opts);
    state.showPinyin = loadBoolPref(SHOW_PY_KEY, true);
    state.showVi = loadBoolPref(SHOW_VI_KEY, true);
    state.slow = loadBoolPref(SLOW_KEY, false);
    state.doneIds = loadDoneMap(state.config.storageKey);
    state.initialized = true;

    injectStyles();

    var trig = document.getElementById(state.config.triggerId) || document.querySelector("[data-lp-lectures-open]");
    if (trig && trig.getAttribute("data-lp-lectures-bound") !== "1") {
      trig.setAttribute("data-lp-lectures-bound", "1");
      trig.addEventListener("click", function (ev) {
        ev.preventDefault();
        openModal(undefined, ev.currentTarget);
      });
    }

    try {
      var sp = new URLSearchParams(root.location.search);
      var reqLec = String(sp.get("lecture") || "").trim();
      var reqOpen = String(sp.get("lectures") || "").trim();
      if (reqLec) {
        openModal(reqLec);
      } else if (reqOpen === "1" || reqOpen === "true") {
        openModal();
      }
    } catch (e) {}
  }

  root.LPHskLectures = {
    init: init,
    open: openModal,
    close: closeModal,
    select: selectLecture,
    isOpen: isOpen,
    getShowPinyin: function () { return state.showPinyin; },
    getShowVi: function () { return state.showVi; },
    getSlow: function () { return state.slow; }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      if (!state.initialized) init();
    });
  } else {
    init();
  }
})(window);
