/**
 * LinguaPath — TOEIC Strategy Lectures Modal (Shared Reader for Listening, Reading, Speaking & Writing)
 * Renders 7-section OER TOEIC strategy lectures with US/UK audio, IPA chips, search/filter & progress tracking.
 */
(function (root) {
  "use strict";

  var STYLE_ID = "lpToeicLecturesStyle";
  var MODAL_ID = "lpToeicLecturesModal";
  var LANG_KEY = "lp_toeic_lecture_lang";

  var SVG = {
    cap: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    prev: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
    list: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
    volume: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>',
    sparkles: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/></svg>'
  };

  var state = {
    initialized: false,
    config: null,
    activeId: "",
    search: "",
    skillFilter: "all",
    partFilter: "all",
    lang: "en-US",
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

  function loadLang() {
    try {
      var saved = localStorage.getItem(LANG_KEY);
      if (saved === "en-GB" || saved === "en-US") return saved;
    } catch (e) {}
    return "en-US";
  }

  function saveLang(lang) {
    state.lang = lang === "en-GB" ? "en-GB" : "en-US";
    try { localStorage.setItem(LANG_KEY, state.lang); } catch (e) {}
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
    if (root.LPIpaAudio && typeof root.LPIpaAudio.stop === "function") {
      try { root.LPIpaAudio.stop(); } catch (e) {}
    } else if (root.S4UI && typeof root.S4UI.stopEnglish === "function") {
      try { root.S4UI.stopEnglish(); } catch (e) {}
    }
  }

  function detectDefaultConfig(opts) {
    opts = opts || {};
    var path = "";
    try { path = String(root.location && root.location.pathname || "").toLowerCase(); } catch (e) {}

    if (opts.skill === "listening" || (!opts.skill && (Array.isArray(root.LP_TOEIC_LISTENING_LECTURES) || path.indexOf("/toeic/listening") !== -1))) {
      return {
        skill: "listening",
        title: opts.title || "Chiến thuật TOEIC Listening",
        subtitle: opts.subtitle || "10 chuyên đề Part 1–4 chuẩn ETS • Kèm âm thanh US/UK",
        storageKey: opts.storageKey || "lp_toeic_listening_lectures_done_v1",
        lastKey: opts.lastKey || "lp_toeic_listening_lecture_last_v1",
        hasSkillFilter: false,
        triggerId: opts.triggerId || "btnOpenLectures",
        getItems: opts.getItems || function () {
          return Array.isArray(root.LP_TOEIC_LISTENING_LECTURES) ? root.LP_TOEIC_LISTENING_LECTURES : [];
        }
      };
    }

    if (opts.skill === "reading" || (!opts.skill && (Array.isArray(root.LP_TOEIC_READING_LECTURES) || path.indexOf("/toeic/reading") !== -1))) {
      return {
        skill: "reading",
        title: opts.title || "Chiến thuật TOEIC Reading",
        subtitle: opts.subtitle || "8 chuyên đề Part 5–7 chuẩn ETS • Kèm âm thanh US/UK",
        storageKey: opts.storageKey || "lp_toeic_reading_lectures_done_v1",
        lastKey: opts.lastKey || "lp_toeic_reading_lecture_last_v1",
        hasSkillFilter: false,
        triggerId: opts.triggerId || "btnOpenLectures",
        getItems: opts.getItems || function () {
          return Array.isArray(root.LP_TOEIC_READING_LECTURES) ? root.LP_TOEIC_READING_LECTURES : [];
        }
      };
    }

    return {
      skill: "sw",
      title: opts.title || "Chiến thuật TOEIC Speaking & Writing",
      subtitle: opts.subtitle || "10 chuyên đề Speaking Q1–11 & Writing Q1–8 chuẩn ETS",
      storageKey: opts.storageKey || "lp_toeic_sw_lectures_done_v1",
      lastKey: opts.lastKey || "lp_toeic_sw_lecture_last_v1",
      hasSkillFilter: true,
      triggerId: opts.triggerId || "btnOpenLectures",
      getItems: opts.getItems || function () {
        return Array.isArray(root.LP_TOEIC_SW_LECTURES) ? root.LP_TOEIC_SW_LECTURES : [];
      }
    };
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var css = [
      "/* LinguaPath TOEIC Strategy Lectures Modal */",
      ".lp-icon-btn.lp-btn-lectures{",
      "  background:var(--lg-accent-soft,rgba(180,83,9,0.14));",
      "  color:var(--lg-accent,#b45309);",
      "  border-color:rgba(180,83,9,0.34);",
      "  padding:0 11px;",
      "  gap:5px;",
      "  white-space:nowrap;",
      "}",
      "html.dark .lp-icon-btn.lp-btn-lectures{border-color:rgba(245,158,11,0.42);}",
      ".lp-icon-btn.lp-btn-lectures:hover,.lp-icon-btn.lp-btn-lectures.active{",
      "  background:var(--lg-accent,#b45309);",
      "  color:#fff;",
      "  border-color:transparent;",
      "}",
      "@media (max-width:580px){",
      "  .lp-icon-btn.lp-btn-lectures{padding:0 9px !important;font-size:11.8px !important;gap:4px !important;}",
      "}",
      ".lp-tlm-backdrop{",
      "  position:fixed;inset:0;z-index:10250;",
      "  background:var(--lg-modal-backdrop,rgba(15,23,42,0.45));",
      "  backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);",
      "  display:none;align-items:center;justify-content:center;",
      "  padding:14px;box-sizing:border-box;",
      "}",
      ".lp-tlm-backdrop.open{display:flex;}",
      ".lp-tlm-panel{",
      "  width:100%;max-width:1240px;height:min(90vh,880px);height:min(90dvh,880px);",
      "  min-width:0;min-height:0;display:flex;flex-direction:column;overflow:hidden;",
      "  border-radius:24px;",
      "  background:var(--lg-modal-surface,var(--lg-surface-strong,#ffffff));",
      "  border:1px solid var(--lg-hairline,rgba(203,213,225,0.72));",
      "  box-shadow:0 24px 60px rgba(15,23,42,0.34),inset 0 1px 0 var(--lg-rim-top,rgba(255,255,255,0.45));",
      "  color:var(--lg-ink,#0f172a);",
      "}",
      ".lp-tlm-header{",
      "  display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;",
      "  padding:12px 18px;flex-shrink:0;",
      "  border-bottom:1px solid var(--lg-divider,rgba(15,23,42,0.1));",
      "  background:var(--lg-surface,rgba(255,255,255,0.75));",
      "}",
      ".lp-tlm-hleft{display:flex;align-items:center;gap:10px;min-width:0;flex:1 1 260px;}",
      ".lp-tlm-hicon{",
      "  width:36px;height:36px;border-radius:11px;flex-shrink:0;",
      "  display:inline-flex;align-items:center;justify-content:center;",
      "  background:var(--lg-accent-soft,rgba(180,83,9,0.14));color:var(--lg-accent,#b45309);",
      "}",
      ".lp-tlm-htext{min-width:0;}",
      ".lp-tlm-title-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}",
      ".lp-tlm-title{margin:0;font-size:15.5px;font-weight:800;color:var(--lg-ink);line-height:1.28;}",
      ".lp-tlm-prog-pill{",
      "  font-size:11.2px;font-weight:800;padding:2px 8px;border-radius:999px;",
      "  background:var(--lg-accent-soft);color:var(--lg-accent);white-space:nowrap;",
      "}",
      ".lp-tlm-sub{margin:2px 0 0;font-size:12px;color:var(--lg-ink-muted);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      ".lp-tlm-hactions{display:flex;align-items:center;gap:8px;flex-shrink:0;}",
      ".lp-tlm-accent-toggle{",
      "  display:inline-flex;align-items:center;gap:2px;padding:3px;border-radius:999px;",
      "  background:var(--lg-wash);border:1px solid var(--lg-hairline);",
      "}",
      ".lp-tlm-accent-btn{",
      "  border:none;background:transparent;color:var(--lg-ink-sub);font-family:inherit;",
      "  font-size:11.8px;font-weight:800;padding:5px 10px;border-radius:999px;cursor:pointer;",
      "  transition:background 0.15s ease,color 0.15s ease;white-space:nowrap;",
      "}",
      ".lp-tlm-accent-btn:hover{color:var(--lg-ink);}",
      ".lp-tlm-accent-btn.active{background:var(--lg-accent);color:#fff;}",
      ".lp-tlm-close-btn{",
      "  width:34px;height:34px;border-radius:11px;border:1px solid var(--lg-hairline);",
      "  background:var(--lg-wash);color:var(--lg-ink);display:inline-flex;align-items:center;justify-content:center;",
      "  cursor:pointer;flex-shrink:0;transition:background 0.15s ease,color 0.15s ease;",
      "}",
      ".lp-tlm-close-btn:hover{background:var(--lg-accent);color:#fff;border-color:transparent;}",
      ".lp-tlm-mobile-bar{",
      "  display:none;align-items:center;justify-content:space-between;gap:8px;",
      "  padding:8px 12px;border-bottom:1px solid var(--lg-divider);background:var(--lg-wash);flex-shrink:0;",
      "}",
      ".lp-tlm-mobile-toggle{",
      "  flex:1;min-width:0;display:inline-flex;align-items:center;justify-content:space-between;gap:8px;",
      "  padding:7px 11px;border-radius:11px;border:1px solid var(--lg-hairline);",
      "  background:var(--lg-surface-strong);color:var(--lg-ink);font-family:inherit;",
      "  font-size:12.6px;font-weight:800;cursor:pointer;text-align:left;",
      "}",
      ".lp-tlm-mobile-toggle-l{display:inline-flex;align-items:center;gap:6px;min-width:0;overflow:hidden;}",
      ".lp-tlm-mobile-toggle-t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      ".lp-tlm-body{display:flex;flex:1;min-height:0;overflow:hidden;position:relative;}",
      ".lp-tlm-sidebar{",
      "  width:316px;flex-shrink:0;display:flex;flex-direction:column;min-height:0;",
      "  border-right:1px solid var(--lg-divider);background:var(--lg-wash);",
      "}",
      ".lp-tlm-sb-controls{padding:11px 12px 8px;border-bottom:1px solid var(--lg-divider);display:flex;flex-direction:column;gap:8px;flex-shrink:0;}",
      ".lp-tlm-search-wrap{position:relative;display:flex;align-items:center;}",
      ".lp-tlm-search-ico{position:absolute;left:10px;color:var(--lg-ink-muted);pointer-events:none;display:inline-flex;}",
      ".lp-tlm-search{",
      "  width:100%;height:35px;padding:0 30px 0 32px;border-radius:11px;",
      "  border:1px solid var(--lg-hairline);background:var(--lg-surface-strong);",
      "  color:var(--lg-ink);font-family:inherit;font-size:12.8px;font-weight:600;outline:none;",
      "}",
      ".lp-tlm-search:focus{border-color:var(--lg-accent);}",
      ".lp-tlm-search-clr{",
      "  position:absolute;right:6px;width:22px;height:22px;border-radius:999px;border:none;",
      "  background:transparent;color:var(--lg-ink-muted);cursor:pointer;display:none;align-items:center;justify-content:center;",
      "}",
      ".lp-tlm-search-clr.visible{display:inline-flex;}",
      ".lp-tlm-skill-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;}",
      ".lp-tlm-skill-tab{",
      "  padding:6px 6px;border-radius:9px;border:1px solid var(--lg-hairline);background:var(--lg-surface);",
      "  color:var(--lg-ink-sub);font-family:inherit;font-size:11.6px;font-weight:800;cursor:pointer;",
      "  transition:all 0.14s ease;text-align:center;",
      "}",
      ".lp-tlm-skill-tab.active{background:var(--lg-accent);color:#fff;border-color:transparent;}",
      ".lp-tlm-part-tabs{display:flex;flex-wrap:wrap;gap:5px;}",
      ".lp-tlm-part-pill{",
      "  padding:4px 9px;border-radius:999px;border:1px solid var(--lg-hairline);",
      "  background:var(--lg-surface);color:var(--lg-ink-sub);font-family:inherit;",
      "  font-size:11.2px;font-weight:700;cursor:pointer;transition:all 0.14s ease;",
      "}",
      ".lp-tlm-part-pill:hover{border-color:var(--lg-accent);color:var(--lg-ink);}",
      ".lp-tlm-part-pill.active{background:var(--lg-accent-soft);color:var(--lg-accent);border-color:var(--lg-accent);font-weight:800;}",
      ".lp-tlm-list{flex:1;overflow-y:auto;padding:8px 10px 14px;display:flex;flex-direction:column;gap:6px;overscroll-behavior:contain;}",
      ".lp-tlm-item{",
      "  width:100%;text-align:left;padding:10px 11px;border-radius:13px;",
      "  border:1px solid var(--lg-hairline);background:var(--lg-surface);color:var(--lg-ink);",
      "  font-family:inherit;cursor:pointer;display:flex;flex-direction:column;gap:5px;",
      "  transition:border-color 0.14s ease,background 0.14s ease,transform 0.12s ease;",
      "}",
      ".lp-tlm-item:hover{border-color:var(--lg-accent);background:var(--lg-surface-strong);}",
      ".lp-tlm-item.active{",
      "  border-color:var(--lg-accent);background:var(--lg-surface-strong);",
      "  box-shadow:0 0 0 2px var(--lg-accent-soft);",
      "}",
      ".lp-tlm-item-top{display:flex;align-items:center;justify-content:space-between;gap:6px;}",
      ".lp-tlm-item-badges{display:flex;align-items:center;gap:4px;flex-wrap:wrap;min-width:0;}",
      ".lp-tlm-ord{",
      "  font-size:10.6px;font-weight:800;padding:2px 6px;border-radius:6px;",
      "  background:var(--lg-accent-soft);color:var(--lg-accent);",
      "}",
      ".lp-tlm-tag{",
      "  font-size:10.4px;font-weight:800;padding:2px 6px;border-radius:6px;",
      "  background:var(--teal-soft,rgba(13,148,136,0.14));color:var(--teal,#0f766e);",
      "}",
      ".lp-tlm-tag.is-sp{background:var(--rose-soft,rgba(225,29,72,0.13));color:var(--rose,#be123c);}",
      ".lp-tlm-tag.is-wr{background:var(--info-soft,rgba(37,99,235,0.13));color:var(--info,#1d4ed8);}",
      ".lp-tlm-done-dot{",
      "  width:19px;height:19px;border-radius:999px;flex-shrink:0;",
      "  display:inline-flex;align-items:center;justify-content:center;",
      "  background:var(--ok-soft,rgba(22,163,74,0.14));color:var(--ok,#15803d);",
      "}",
      ".lp-tlm-item-title{font-size:12.9px;font-weight:800;line-height:1.35;color:var(--lg-ink);}",
      ".lp-tlm-item-lv{font-size:11px;font-weight:700;color:var(--lg-ink-muted);}",
      ".lp-tlm-empty{padding:24px 12px;text-align:center;font-size:13px;color:var(--lg-ink-muted);font-weight:600;}",
      ".lp-tlm-main{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;}",
      ".lp-tlm-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding:20px 26px 24px;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;}",
      ".lp-tlm-hero{margin-bottom:16px;padding-bottom:14px;border-bottom:1px solid var(--lg-divider);}",
      ".lp-tlm-hero-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:8px;}",
      ".lp-tlm-pill{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:999px;font-size:11.3px;font-weight:800;}",
      ".lp-tlm-pill.is-ord{background:var(--lg-accent-soft);color:var(--lg-accent);}",
      ".lp-tlm-pill.is-part{background:var(--teal-soft,rgba(13,148,136,0.14));color:var(--teal,#0f766e);}",
      ".lp-tlm-pill.is-lv{background:var(--info-soft,rgba(37,99,235,0.13));color:var(--info,#1d4ed8);}",
      ".lp-tlm-pill.is-sp{background:var(--rose-soft,rgba(225,29,72,0.13));color:var(--rose,#be123c);}",
      ".lp-tlm-pill.is-wr{background:var(--violet-soft,rgba(124,58,237,0.13));color:var(--violet,#7c3aed);}",
      ".lp-tlm-hero-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;}",
      ".lp-tlm-hero-title{margin:0;font-size:20px;font-weight:800;line-height:1.32;color:var(--lg-ink);flex:1 1 280px;overflow-wrap:anywhere;}",
      ".lp-tlm-hero-sub{margin:5px 0 0;font-size:13.4px;color:var(--lg-ink-sub);font-weight:600;line-height:1.45;}",
      ".lp-tlm-summary{",
      "  margin-top:11px;padding:11px 14px;border-radius:13px;",
      "  background:var(--lg-wash);border:1px solid var(--lg-hairline);",
      "  font-size:13.5px;line-height:1.58;color:var(--lg-ink-sub);",
      "}",
      ".lp-tlm-hint{",
      "  margin-top:10px;display:flex;align-items:center;gap:6px;",
      "  font-size:12.2px;font-weight:600;color:var(--lg-ink-muted);",
      "}",
      ".lp-tlm-done-btn{",
      "  display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:11px;",
      "  border:1px solid var(--lg-hairline);background:var(--lg-wash);color:var(--lg-ink);",
      "  font-family:inherit;font-size:12.4px;font-weight:800;cursor:pointer;white-space:nowrap;",
      "  transition:all 0.15s ease;",
      "}",
      ".lp-tlm-done-btn:hover{border-color:var(--ok,#15803d);color:var(--ok,#15803d);}",
      ".lp-tlm-done-btn.completed{background:var(--ok-soft,rgba(22,163,74,0.14));border-color:var(--ok,#15803d);color:var(--ok,#15803d);}",
      "/* 7-section lecture body styling (aligned with TOEIC Grammar) */",
      ".lp-tlm-body-doc.lp-lecture-body{",
      "  background:var(--lg-wash);border:1px solid var(--lg-hairline);",
      "  border-radius:16px;padding:20px 22px;font-size:14.8px;line-height:1.78;",
      "  color:var(--lg-ink);overflow-wrap:anywhere;min-width:0;",
      "}",
      ".lp-tlm-body-doc h2{",
      "  font-size:17px;font-weight:800;color:var(--lg-accent);margin:22px 0 10px;",
      "  padding-bottom:6px;border-bottom:1px solid var(--lg-divider);line-height:1.38;",
      "}",
      ".lp-tlm-body-doc h2:first-child{margin-top:0;}",
      ".lp-tlm-body-doc h3{font-size:15.2px;font-weight:800;color:var(--lg-ink);margin:16px 0 8px;line-height:1.4;}",
      ".lp-tlm-body-doc p{margin:0 0 11px;color:var(--lg-ink-sub);}",
      ".lp-tlm-body-doc p:last-child{margin-bottom:0;}",
      ".lp-tlm-body-doc strong,.lp-tlm-body-doc b{color:var(--lg-ink);}",
      ".lp-tlm-body-doc ul,.lp-tlm-body-doc ol{margin:6px 0 13px;padding-left:20px;color:var(--lg-ink-sub);}",
      ".lp-tlm-body-doc li{margin-bottom:6px;}",
      ".lp-tlm-body-doc blockquote{",
      "  margin:12px 0;padding:13px 16px;border-left:3.5px solid var(--lg-accent);",
      "  background:var(--lg-surface);border-radius:0 12px 12px 0;color:var(--lg-ink-sub);",
      "}",
      ".lp-tlm-body-doc .lp-lec-table-wrap{",
      "  width:100%;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;",
      "  margin:12px 0;border-radius:11px;border:1px solid var(--lg-divider);",
      "}",
      ".lp-tlm-body-doc table{",
      "  width:100%;border-collapse:collapse;margin:0;font-size:13.6px;",
      "  background:var(--lg-surface);display:table;",
      "}",
      ".lp-tlm-body-doc th,.lp-tlm-body-doc td{",
      "  border:1px solid var(--lg-divider);padding:8px 10px;text-align:left;vertical-align:top;",
      "}",
      ".lp-tlm-body-doc th{background:var(--lg-accent-soft);color:var(--lg-ink);font-weight:800;}",
      ".lp-tlm-body-doc tr:nth-child(even) td{background:rgba(148,163,184,0.05);}",
      ".lp-tlm-body-doc del{color:var(--err,#dc2626);opacity:0.9;text-decoration:line-through;}",
      ".lp-tlm-body-doc code{",
      "  background:var(--lg-accent-soft);color:var(--lg-accent);padding:1px 6px;border-radius:6px;",
      "  font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.91em;font-weight:700;",
      "  box-decoration-break:clone;-webkit-box-decoration-break:clone;",
      "}",
      ".lp-tlm-body-doc .lp-ex{font-weight:700;color:var(--lg-ink);border-bottom:1.5px dotted var(--lg-hairline);}",
      ".lp-tlm-body-doc .lp-q-prompt{",
      "  display:block;margin:6px 0;padding:8px 12px;border-radius:9px;",
      "  background:var(--lg-wash);border:1px solid var(--lg-divider);font-weight:700;color:var(--lg-ink);",
      "}",
      ".lp-tlm-body-doc details{",
      "  margin:14px 0 4px;padding:13px 15px;border-radius:13px;",
      "  border:1px solid var(--lg-hairline);background:var(--lg-surface);",
      "}",
      ".lp-tlm-body-doc summary{",
      "  cursor:pointer;font-weight:800;color:var(--lg-accent);list-style:none;",
      "  display:flex;align-items:center;justify-content:space-between;gap:8px;",
      "}",
      ".lp-tlm-body-doc summary::-webkit-details-marker{display:none;}",
      ".lp-tlm-body-doc summary::after{content:\"▸\";font-size:13px;transition:transform 0.16s ease;flex-shrink:0;}",
      ".lp-tlm-body-doc details[open] summary::after{transform:rotate(90deg);}",
      ".lp-tlm-body-doc details[open] summary{margin-bottom:10px;padding-bottom:8px;border-bottom:1px dashed var(--lg-divider);}",
      "/* Fallback audio chip/button rules for non-Ghibli theme */",
      ".lp-tlm-body-doc .lp-ipa{font-family:\"Segoe UI\",\"Noto Sans\",\"Arial Unicode MS\",Arial,sans-serif;font-weight:600;font-size:0.94em;white-space:nowrap;}",
      ".lp-tlm-body-doc .lp-ipa.lp-audio-chip{",
      "  display:inline-flex;align-items:center;gap:4px;padding:1px 7px 1px 6px;margin:0 1px;border-radius:999px;",
      "  background:var(--lg-accent-soft);color:var(--lg-accent);border:1px solid var(--lg-hairline);cursor:pointer;",
      "}",
      ".lp-tlm-body-doc .lp-ipa.lp-audio-chip:hover{background:var(--lg-accent);color:#fff;border-color:transparent;}",
      ".lp-tlm-body-doc .lp-ipa-icon{display:inline-flex;align-items:center;opacity:0.85;}",
      ".lp-tlm-body-doc .lp-ex-speak{",
      "  display:inline-flex;align-items:center;justify-content:center;width:21px;height:21px;",
      "  margin-left:4px;margin-right:2px;padding:0;border-radius:999px;",
      "  border:1px solid var(--lg-hairline);background:var(--lg-accent-soft);color:var(--lg-accent);",
      "  cursor:pointer;vertical-align:-2px;",
      "}",
      ".lp-tlm-body-doc .lp-ex-speak:hover,.lp-tlm-body-doc .lp-ex-speak.lp-audio-playing,.lp-tlm-body-doc .lp-ipa.lp-audio-chip.lp-audio-playing{",
      "  background:var(--lg-accent) !important;color:#fff !important;border-color:transparent !important;",
      "}",
      ".lp-tlm-footer{",
      "  display:flex;align-items:center;justify-content:space-between;gap:8px;flex-shrink:0;",
      "  padding:10px 18px;border-top:1px solid var(--lg-divider);background:var(--lg-surface);",
      "}",
      ".lp-tlm-nav-btn{",
      "  display:inline-flex;align-items:center;gap:5px;padding:7px 13px;border-radius:11px;",
      "  border:1px solid var(--lg-hairline);background:var(--lg-wash);color:var(--lg-ink);",
      "  font-family:inherit;font-size:12.6px;font-weight:800;cursor:pointer;transition:all 0.14s ease;",
      "}",
      ".lp-tlm-nav-btn:hover:not(:disabled){border-color:var(--lg-accent);color:var(--lg-accent);}",
      ".lp-tlm-nav-btn.is-primary{background:var(--lg-accent);color:#fff;border-color:transparent;}",
      ".lp-tlm-nav-btn.is-primary:hover:not(:disabled){opacity:0.92;color:#fff;}",
      ".lp-tlm-nav-btn:disabled{opacity:0.42;cursor:not-allowed;}",
      "@media (max-width:860px){",
      "  .lp-tlm-backdrop{padding:0;}",
      "  .lp-tlm-panel{height:100vh;height:100dvh;max-width:100%;border-radius:0;border:none;}",
      "  .lp-tlm-header{padding:calc(8px + var(--s4-safe-top,0px)) 10px 8px;gap:6px;flex-wrap:nowrap;}",
      "  .lp-tlm-hleft{flex:1 1 auto;min-width:0;gap:7px;}",
      "  .lp-tlm-hicon{width:30px;height:30px;border-radius:9px;}",
      "  .lp-tlm-title-row{flex-wrap:nowrap;gap:5px;}",
      "  .lp-tlm-sub{display:none;}",
      "  .lp-tlm-title{font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      "  .lp-tlm-hactions{gap:5px;flex-shrink:0;}",
      "  .lp-tlm-accent-btn{padding:4px 8px;font-size:11px;}",
      "  .lp-tlm-close-btn{width:30px;height:30px;border-radius:9px;}",
      "  .lp-tlm-mobile-bar{display:flex;}",
      "  .lp-tlm-sidebar{",
      "    position:absolute;inset:0;width:100%;z-index:5;",
      "    border-right:none;display:none;background:var(--lg-modal-surface,var(--lg-surface-strong));",
      "  }",
      "  .lp-tlm-body.is-list-open .lp-tlm-sidebar{display:flex;}",
      "  .lp-tlm-scroll{padding:14px 12px 20px;}",
      "  .lp-tlm-hero-title{font-size:17.5px;}",
      "  .lp-tlm-body-doc.lp-lecture-body{padding:15px 13px;font-size:14.2px;}",
      "  .lp-tlm-body-doc th,.lp-tlm-body-doc td{padding:6px 8px;font-size:12.6px;}",
      "  .lp-tlm-footer{padding:9px 12px calc(10px + env(safe-area-inset-bottom,0px));}",
      "  .lp-tlm-nav-btn{padding:7px 10px;font-size:12px;}",
      "}",
      "@media (max-width:640px){",
      "  .lp-tlm-panel{height:100vh;height:100dvh;}",
      "  .lp-tlm-header{padding:calc(6px + var(--s4-safe-top,0px)) 10px 6px;gap:6px;flex-wrap:nowrap;}",
      "  .lp-tlm-prog-pill{display:none;}",
      "  .lp-tlm-skill-tabs{overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;}",
      "  .lp-tlm-skill-tabs::-webkit-scrollbar{display:none;}",
      "  .lp-tlm-skill-tab{white-space:nowrap;}",
      "  .lp-tlm-part-tabs{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;padding-bottom:2px;}",
      "  .lp-tlm-part-tabs::-webkit-scrollbar{display:none;}",
      "  .lp-tlm-part-pill{flex-shrink:0;white-space:nowrap;}",
      "}",
      "@media (max-width:580px){",
      "  .lp-tlm-title{font-size:13px;}",
      "  .lp-tlm-accent-btn{padding:4px 7px;font-size:10.5px;}",
      "  .lp-tlm-close-btn{width:28px;height:28px;}",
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
    backdrop.className = "lp-tlm-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "lpTlmModalTitle");

    backdrop.innerHTML =
      '<div class="lp-tlm-panel">'
      + '<div class="lp-tlm-header">'
      +   '<div class="lp-tlm-hleft">'
      +     '<div class="lp-tlm-hicon">' + SVG.book + '</div>'
      +     '<div class="lp-tlm-htext">'
      +       '<div class="lp-tlm-title-row">'
      +         '<h2 class="lp-tlm-title" id="lpTlmModalTitle">Chiến thuật TOEIC</h2>'
      +         '<span class="lp-tlm-prog-pill" id="lpTlmProgPill">0/0 đã học</span>'
      +       '</div>'
      +       '<p class="lp-tlm-sub" id="lpTlmModalSub"></p>'
      +     '</div>'
      +   '</div>'
      +   '<div class="lp-tlm-hactions">'
      +     '<div class="lp-tlm-accent-toggle" role="group" aria-label="Chọn giọng đọc tiếng Anh">'
      +       '<button type="button" class="lp-tlm-accent-btn" data-tlm-lang="en-US">Giọng Mỹ (ETS)</button>'
      +       '<button type="button" class="lp-tlm-accent-btn" data-tlm-lang="en-GB">Giọng Anh (UK)</button>'
      +     '</div>'
      +     '<button type="button" class="lp-tlm-close-btn" id="lpTlmCloseBtn" title="Đóng bài giảng (Esc)" aria-label="Đóng bài giảng">' + SVG.close + '</button>'
      +   '</div>'
      + '</div>'
      + '<div class="lp-tlm-mobile-bar">'
      +   '<button type="button" class="lp-tlm-mobile-toggle" id="lpTlmMobileListBtn">'
      +     '<span class="lp-tlm-mobile-toggle-l">' + SVG.list + '<span class="lp-tlm-mobile-toggle-t" id="lpTlmMobileCurLbl">Chọn bài giảng</span></span>'
      +     '<span id="lpTlmMobileArrow">▾</span>'
      +   '</button>'
      + '</div>'
      + '<div class="lp-tlm-body" id="lpTlmBody">'
      +   '<aside class="lp-tlm-sidebar" aria-label="Danh sách bài giảng">'
      +     '<div class="lp-tlm-sb-controls">'
      +       '<div class="lp-tlm-search-wrap">'
      +         '<span class="lp-tlm-search-ico">' + SVG.search + '</span>'
      +         '<input type="text" class="lp-tlm-search" id="lpTlmSearch" placeholder="Tìm bài giảng, Part, kỹ năng..." autocomplete="off">'
      +         '<button type="button" class="lp-tlm-search-clr" id="lpTlmSearchClr" title="Xóa từ khóa" aria-label="Xóa từ khóa">' + SVG.close + '</button>'
      +       '</div>'
      +       '<div class="lp-tlm-skill-tabs" id="lpTlmSkillTabs" style="display:none"></div>'
      +       '<div class="lp-tlm-part-tabs" id="lpTlmPartTabs"></div>'
      +     '</div>'
      +     '<div class="lp-tlm-list" id="lpTlmList"></div>'
      +   '</aside>'
      +   '<section class="lp-tlm-main">'
      +     '<div class="lp-tlm-scroll" id="lpTlmScroll"></div>'
      +     '<div class="lp-tlm-footer" id="lpTlmFooter"></div>'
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
      if (state.config && state.config.hasSkillFilter && state.skillFilter !== "all") {
        if (String(it.skill || "").toLowerCase() !== state.skillFilter) return false;
      }
      if (state.partFilter !== "all") {
        if (String(it.partTag || "") !== state.partFilter) return false;
      }
      if (q) {
        var hay = normSearch([it.title, it.subtitle, it.summary, it.partTag, it.levelTag, it.skill, it.id].join(" "));
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function syncAccentButtons() {
    if (!state.modalEl) return;
    var btns = state.modalEl.querySelectorAll("[data-tlm-lang]");
    for (var i = 0; i < btns.length; i++) {
      var l = btns[i].getAttribute("data-tlm-lang");
      if (l === state.lang) btns[i].classList.add("active");
      else btns[i].classList.remove("active");
    }
  }

  function renderFilters(items) {
    var skillTabsEl = document.getElementById("lpTlmSkillTabs");
    var partTabsEl = document.getElementById("lpTlmPartTabs");
    if (!skillTabsEl || !partTabsEl) return;

    if (state.config && state.config.hasSkillFilter) {
      var spCount = items.filter(function (x) { return String(x.skill || "").toLowerCase() === "speaking"; }).length;
      var wrCount = items.filter(function (x) { return String(x.skill || "").toLowerCase() === "writing"; }).length;
      skillTabsEl.style.display = "grid";
      skillTabsEl.innerHTML =
        '<button type="button" class="lp-tlm-skill-tab' + (state.skillFilter === "all" ? " active" : "") + '" data-tlm-skill="all">Tất cả (' + items.length + ')</button>'
        + '<button type="button" class="lp-tlm-skill-tab' + (state.skillFilter === "speaking" ? " active" : "") + '" data-tlm-skill="speaking">Speaking (' + spCount + ')</button>'
        + '<button type="button" class="lp-tlm-skill-tab' + (state.skillFilter === "writing" ? " active" : "") + '" data-tlm-skill="writing">Writing (' + wrCount + ')</button>';
    } else {
      skillTabsEl.style.display = "none";
      skillTabsEl.innerHTML = "";
    }

    var partPool = items;
    if (state.config && state.config.hasSkillFilter && state.skillFilter !== "all") {
      partPool = items.filter(function (x) { return String(x.skill || "").toLowerCase() === state.skillFilter; });
    }
    var seen = {};
    var parts = [];
    for (var i = 0; i < partPool.length; i++) {
      var pt = String(partPool[i].partTag || "").trim();
      if (pt && !seen[pt]) {
        seen[pt] = true;
        parts.push(pt);
      }
    }
    if (state.partFilter !== "all" && !seen[state.partFilter]) {
      state.partFilter = "all";
    }

    var pHtml = '<button type="button" class="lp-tlm-part-pill' + (state.partFilter === "all" ? " active" : "") + '" data-tlm-part="all">Tất cả</button>';
    for (var j = 0; j < parts.length; j++) {
      pHtml += '<button type="button" class="lp-tlm-part-pill' + (state.partFilter === parts[j] ? " active" : "") + '" data-tlm-part="' + esc(parts[j]) + '">' + esc(parts[j]) + '</button>';
    }
    partTabsEl.innerHTML = pHtml;
  }

  function renderList(items) {
    var listEl = document.getElementById("lpTlmList");
    var progPill = document.getElementById("lpTlmProgPill");
    if (!listEl) return;

    var doneCount = 0;
    for (var i = 0; i < items.length; i++) {
      if (state.doneIds[items[i].id]) doneCount++;
    }
    if (progPill) progPill.textContent = doneCount + "/" + items.length + " đã học";

    var filtered = getFilteredItems(items);
    if (!filtered.length) {
      listEl.innerHTML = '<div class="lp-tlm-empty">Không tìm thấy bài giảng phù hợp.</div>';
      return;
    }

    listEl.innerHTML = filtered.map(function (it) {
      var isAct = it.id === state.activeId;
      var isDone = !!state.doneIds[it.id];
      var sk = String(it.skill || "").toLowerCase();
      var skCls = sk === "speaking" ? " is-sp" : (sk === "writing" ? " is-wr" : "");
      var skLabel = sk === "speaking" ? "Speaking" : (sk === "writing" ? "Writing" : "");
      return '<button type="button" class="lp-tlm-item' + (isAct ? " active" : "") + '" data-tlm-id="' + esc(it.id) + '">'
        + '<div class="lp-tlm-item-top">'
        +   '<div class="lp-tlm-item-badges">'
        +     '<span class="lp-tlm-ord">Bài ' + pad2(it.order) + '</span>'
        +     (skLabel ? '<span class="lp-tlm-tag' + skCls + '">' + esc(skLabel) + '</span>' : '')
        +     (it.partTag ? '<span class="lp-tlm-tag">' + esc(it.partTag) + '</span>' : '')
        +   '</div>'
        +   (isDone ? '<span class="lp-tlm-done-dot" title="Đã học">' + SVG.check + '</span>' : '')
        + '</div>'
        + '<div class="lp-tlm-item-title">' + esc(it.title || "") + '</div>'
        + (it.levelTag ? '<div class="lp-tlm-item-lv">' + esc(it.levelTag) + '</div>' : '')
        + '</button>';
    }).join("");
  }

  function renderArticle(items) {
    var scrollEl = document.getElementById("lpTlmScroll");
    var footerEl = document.getElementById("lpTlmFooter");
    var mobLbl = document.getElementById("lpTlmMobileCurLbl");
    if (!scrollEl || !footerEl) return;

    if (!items.length) {
      scrollEl.innerHTML = '<div class="lp-tlm-empty">Dữ liệu bài giảng đang được nạp hoặc chưa sẵn sàng.</div>';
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
    var sk = String(item.skill || "").toLowerCase();
    var skPill = sk === "speaking"
      ? '<span class="lp-tlm-pill is-sp">Speaking</span>'
      : (sk === "writing" ? '<span class="lp-tlm-pill is-wr">Writing</span>' : '');

    if (mobLbl) {
      mobLbl.textContent = "Bài " + pad2(item.order) + "/" + items.length + ": " + (item.title || "");
    }

    var doneBtnHtml = isDone
      ? SVG.check + '<span>Đã học</span>'
      : SVG.sparkles + '<span>Đánh dấu đã học</span>';

    scrollEl.innerHTML =
      '<div class="lp-tlm-hero">'
      + '<div class="lp-tlm-hero-meta">'
      +   '<span class="lp-tlm-pill is-ord">Bài ' + pad2(item.order) + '/' + items.length + '</span>'
      +   skPill
      +   (item.partTag ? '<span class="lp-tlm-pill is-part">' + esc(item.partTag) + '</span>' : '')
      +   (item.levelTag ? '<span class="lp-tlm-pill is-lv">' + esc(item.levelTag) + '</span>' : '')
      + '</div>'
      + '<div class="lp-tlm-hero-head">'
      +   '<div style="flex:1 1 280px;min-width:0;">'
      +     '<h2 class="lp-tlm-hero-title">' + esc(item.title || "") + '</h2>'
      +     (item.subtitle ? '<p class="lp-tlm-hero-sub">' + esc(item.subtitle) + '</p>' : '')
      +   '</div>'
      +   '<button type="button" class="lp-tlm-done-btn' + (isDone ? " completed" : "") + '" id="lpTlmHeroDoneBtn">' + doneBtnHtml + '</button>'
      + '</div>'
      + (item.summary ? '<div class="lp-tlm-summary">' + esc(item.summary) + '</div>' : '')
      + '<div class="lp-tlm-hint">' + SVG.volume + '<span>Bấm biểu tượng loa cạnh ví dụ tiếng Anh hoặc ký hiệu IPA để nghe phát âm (Mỹ/Anh).</span></div>'
      + '</div>'
      + '<article class="lp-tlm-body-doc lp-lecture-body" id="lpTlmArticleBody"></article>';

    var articleEl = document.getElementById("lpTlmArticleBody");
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
      if (root.LPIpaAudio) {
        if (typeof root.LPIpaAudio.wrapIpaTextNodes === "function") {
          root.LPIpaAudio.wrapIpaTextNodes(articleEl, item.id === "tsw_01" || item.id === "tl_02");
        }
        if (typeof root.LPIpaAudio.enhanceContainer === "function") {
          root.LPIpaAudio.enhanceContainer(articleEl, {
            lang: state.lang,
            generic: item.id === "tsw_01" || item.id === "tl_02"
          });
        }
      }
    }

    footerEl.innerHTML =
      '<button type="button" class="lp-tlm-nav-btn" id="lpTlmPrevBtn"' + (prevItem ? ' data-tlm-nav="' + esc(prevItem.id) + '"' : ' disabled') + '>' + SVG.prev + '<span>Bài trước</span></button>'
      + '<button type="button" class="lp-tlm-done-btn' + (isDone ? " completed" : "") + '" id="lpTlmFooterDoneBtn">' + doneBtnHtml + '</button>'
      + '<button type="button" class="lp-tlm-nav-btn is-primary" id="lpTlmNextBtn"' + (nextItem ? ' data-tlm-nav="' + esc(nextItem.id) + '"' : ' disabled') + '><span>Bài tiếp</span>' + SVG.next + '</button>';

    scrollEl.scrollTop = 0;
  }

  function setMobileListOpen(open) {
    state.mobileListOpen = !!open;
    var bodyEl = document.getElementById("lpTlmBody");
    var arrowEl = document.getElementById("lpTlmMobileArrow");
    if (bodyEl) {
      if (state.mobileListOpen) bodyEl.classList.add("is-list-open");
      else bodyEl.classList.remove("is-list-open");
    }
    if (arrowEl) arrowEl.textContent = state.mobileListOpen ? "▴" : "▾";
  }

  function renderAll() {
    if (!state.modalEl) return;
    var items = getItems();
    var titleEl = document.getElementById("lpTlmModalTitle");
    var subEl = document.getElementById("lpTlmModalSub");
    if (titleEl && state.config) titleEl.textContent = state.config.title;
    if (subEl && state.config) subEl.textContent = state.config.subtitle;

    syncAccentButtons();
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
    ["lpTlmHeroDoneBtn", "lpTlmFooterDoneBtn"].forEach(function (btnId) {
      var btn = document.getElementById(btnId);
      if (!btn) return;
      btn.innerHTML = doneHtml;
      if (isDone) btn.classList.add("completed");
      else btn.classList.remove("completed");
    });
  }

  function bindEvents(backdrop) {
    backdrop.addEventListener("click", function (ev) {
      if (ev.target === backdrop || ev.target.closest("#lpTlmCloseBtn")) {
        closeModal();
        return;
      }
      var langBtn = ev.target.closest("[data-tlm-lang]");
      if (langBtn) {
        var nextLang = langBtn.getAttribute("data-tlm-lang");
        if (nextLang !== state.lang) {
          stopAudio();
          saveLang(nextLang);
          syncAccentButtons();
          var artEl = document.getElementById("lpTlmArticleBody");
          if (artEl && root.LPIpaAudio && typeof root.LPIpaAudio.setContainerLang === "function") {
            root.LPIpaAudio.setContainerLang(artEl, state.lang);
          }
        }
        return;
      }
      var skBtn = ev.target.closest("[data-tlm-skill]");
      if (skBtn) {
        state.skillFilter = skBtn.getAttribute("data-tlm-skill") || "all";
        state.partFilter = "all";
        var items = getItems();
        renderFilters(items);
        renderList(items);
        return;
      }
      var ptBtn = ev.target.closest("[data-tlm-part]");
      if (ptBtn) {
        state.partFilter = ptBtn.getAttribute("data-tlm-part") || "all";
        var items2 = getItems();
        renderFilters(items2);
        renderList(items2);
        return;
      }
      var itemBtn = ev.target.closest("[data-tlm-id]");
      if (itemBtn) {
        selectLecture(itemBtn.getAttribute("data-tlm-id"));
        return;
      }
      var navBtn = ev.target.closest("[data-tlm-nav]");
      if (navBtn && !navBtn.disabled) {
        selectLecture(navBtn.getAttribute("data-tlm-nav"));
        return;
      }
      if (ev.target.closest("#lpTlmHeroDoneBtn") || ev.target.closest("#lpTlmFooterDoneBtn")) {
        toggleDone(state.activeId);
        return;
      }
      if (ev.target.closest("#lpTlmMobileListBtn")) {
        setMobileListOpen(!state.mobileListOpen);
      }
    });

    var searchInput = document.getElementById("lpTlmSearch");
    var searchClr = document.getElementById("lpTlmSearchClr");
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

      var closeBtn = document.getElementById("lpTlmCloseBtn");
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

    var activeBtn = state.modalEl.querySelector(".lp-tlm-item.active");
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
    state.lang = loadLang();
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

  root.LPToeicLectures = {
    init: init,
    open: openModal,
    close: closeModal,
    select: selectLecture,
    isOpen: isOpen
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      if (!state.initialized) init();
    });
  } else {
    init();
  }
})(window);
