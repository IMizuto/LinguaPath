/* LinguaPath — Game "Ban tu Han tu" (HSK 1–6 Word Shooter)
 * Supports 6 falling-word display modes (Pinyin, Nghia Viet, Han-Viet, Chu Han, Nghe am thanh, Tong hop),
 * 3 shooting modes (Viet net Han tu via Hanzi Writer, Go Han tu, Go Pinyin),
 * 3 fall speeds, 5 hearts, Combo, High Score (lp_hsk_shooter_best_v1), SRS integration & missed-word review.
 */
(function (global) {
  "use strict";

  const BEST_KEY = "lp_hsk_shooter_best_v1";
  const PREFS_KEY = "lp_hsk_shooter_prefs_v1";
  const charCache = Object.create(null);

  const SH_FALLBACK_SVG = {
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    heartFilled: '<path fill="currentColor" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    crosshair: '<circle cx="12" cy="12" r="10"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/>',
    volume: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
    volumeOff: '<path d="M11 5 6 9H2v6h4l5 4V5Z"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/>',
    edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
    keyboard: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="M6 8h.001"/><path d="M10 8h.001"/><path d="M14 8h.001"/><path d="M18 8h.001"/><path d="M8 12h.001"/><path d="M12 12h.001"/><path d="M16 12h.001"/><path d="M7 16h10"/>',
    bookOpen: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    lightbulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    play: '<polygon points="6 4 20 12 6 20 6 4"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    refresh: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    error: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    sparkle: '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
    graduation: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    speaking: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>',
    reading: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    turtle: '<circle cx="12" cy="12" r="10"/><path d="m10 8 4 4-4 4"/>'
  };

  function shIcon(name, size) {
    if (global.S4UI && typeof global.S4UI.icon === "function") {
      return global.S4UI.icon(name, size || 15);
    }
    const sz = Number(size) > 0 ? Number(size) : 15;
    const body = SH_FALLBACK_SVG[name] || SH_FALLBACK_SVG.sparkle;
    return `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function stripToneMarks(str) {
    return String(str || "")
      .replace(/[ǖǘǚǜüÜ]/g, "v")
      .replace(/u:/gi, "v")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function compactStr(str) {
    return String(str || "")
      .replace(/[ǖǘǚǜüÜ]/g, "v")
      .toLowerCase()
      .replace(/u:/g, "v")
      .replace(/[\s'’\-·.,!?/()]/g, "");
  }

  function shortMeaning(defVi) {
    const raw = String(defVi || "").trim();
    if (!raw) return "";
    const parts = raw.split(/[;；]/).map(function (p) { return p.trim(); }).filter(Boolean);
    let pick = parts[0] || raw;
    if (parts.length > 1 && /^\([^)]{12,}\)$/.test(pick)) pick = parts[1];
    pick = pick.replace(/\([^)]{18,}\)/g, "").replace(/\s+/g, " ").trim() || parts[0] || raw;
    if (pick.length > 34) pick = pick.slice(0, 32).replace(/[,\s;]+$/, "") + "…";
    return pick;
  }

  function buildPinyinAccepted(w) {
    const out = new Set();
    const pyAccent = String(w.pinyin || "").trim();
    const pyNum = String(w.pinyinNum || "").trim();

    function addBase(raw) {
      if (!raw) return;
      const cV = compactStr(raw);
      if (cV) out.add(cV);
      const strippedV = compactStr(stripToneMarks(raw));
      if (strippedV) {
        out.add(strippedV);
        if (strippedV.includes("v")) out.add(strippedV.replace(/v/g, "u"));
      }
      if (cV && cV.includes("v")) out.add(cV.replace(/v/g, "u"));
      if (/[1-5]/.test(cV)) {
        const no5 = cV.replace(/5/g, "");
        out.add(no5);
        if (no5.includes("v")) out.add(no5.replace(/v/g, "u"));
        const noTone = cV.replace(/[1-5]/g, "");
        out.add(noTone);
        if (noTone.includes("v")) out.add(noTone.replace(/v/g, "u"));
      }
    }

    pyAccent.split("/").forEach(addBase);
    pyNum.split("/").forEach(addBase);
    return out;
  }

  function getPlainPinyinKey(w) {
    const src = String(w.pinyin || w.pinyinNum || "").split("/")[0];
    return compactStr(stripToneMarks(src)).replace(/[1-5]/g, "");
  }

  function normalizeUserPinyin(input) {
    const raw = String(input || "").trim();
    if (!raw) return { exact: "", stripped: "" };
    const exact = compactStr(raw);
    const stripped = compactStr(stripToneMarks(raw));
    return { exact: exact, stripped: stripped };
  }

  function readBest() {
    try {
      const obj = JSON.parse(localStorage.getItem(BEST_KEY) || "{}");
      return {
        bestScore: Number(obj.bestScore || 0),
        bestCombo: Number(obj.bestCombo || 0),
        totalKills: Number(obj.totalKills || 0),
        gamesPlayed: Number(obj.gamesPlayed || 0),
        updatedAt: Number(obj.updatedAt || 0)
      };
    } catch (e) {
      return { bestScore: 0, bestCombo: 0, totalKills: 0, gamesPlayed: 0, updatedAt: 0 };
    }
  }

  function writeBest(stats) {
    try { localStorage.setItem(BEST_KEY, JSON.stringify(stats)); } catch (e) {}
  }

  function fetchCharStrokeData(ch) {
    if (charCache[ch]) return Promise.resolve(charCache[ch]);
    const urls = [
      "https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/" + encodeURIComponent(ch) + ".json",
      "https://unpkg.com/hanzi-writer-data@2.0.1/" + encodeURIComponent(ch) + ".json"
    ];
    return fetch(urls[0]).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).catch(function () {
      return fetch(urls[1]).then(function (r2) {
        if (!r2.ok) throw new Error("HTTP " + r2.status);
        return r2.json();
      });
    }).then(function (data) {
      charCache[ch] = data;
      return data;
    });
  }

  /* ---------- Lightweight Web Audio Arcade SFX ---------- */
  let audioCtx = null;
  function playSfx(type, muted) {
    if (muted) return;
    try {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      if (type === "hit") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.exponentialRampToValueAtTime(1180, now + 0.09);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (type === "char") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(780, now + 0.07);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.1);
      } else if (type === "miss") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.22);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (type === "win") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523, now);
        osc.frequency.setValueAtTime(659, now + 0.09);
        osc.frequency.setValueAtTime(784, now + 0.18);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.start(now);
        osc.stop(now + 0.35);
      }
    } catch (e) {}
  }

  /* ---------- Scoped CSS ---------- */
  function injectStyles() {
    if (document.getElementById("hskShooterStyle")) return;
    const css = `
      .sh-wrap { display: flex; flex-direction: column; gap: 10px; color: var(--lg-ink, var(--text)); }
      .sh-lobby { display: flex; flex-direction: column; gap: 12px; }
      .sh-hero {
        border-radius: 16px; padding: 14px 16px;
        background: linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #7f1d1d 100%);
        border: 1px solid rgba(255,255,255,0.12);
        color: #f8fafc; display: flex; justify-content: space-between; align-items: center;
        gap: 10px; flex-wrap: wrap;
      }
      .sh-hero h3 { margin: 0 0 3px; font-size: 17px; font-weight: 800; display: inline-flex; align-items: center; gap: 7px; }
      .sh-hero p { margin: 0; font-size: 12.5px; color: rgba(248,250,252,0.82); line-height: 1.45; }
      .sh-best-pill {
        background: rgba(251,191,36,0.18); border: 1px solid rgba(251,191,36,0.5);
        color: #fde68a; padding: 6px 11px; border-radius: 10px; font-size: 12.5px; font-weight: 800;
        white-space: nowrap; display: inline-flex; align-items: center; gap: 8px;
      }
      .sh-best-pill .sh-ico-inline { display: inline-flex; align-items: center; gap: 4px; }
      .sh-sec {
        background: var(--lg-surface, var(--card));
        border: 1px solid var(--lg-hairline, var(--border));
        backdrop-filter: var(--lg-blur, blur(12px));
        -webkit-backdrop-filter: var(--lg-blur, blur(12px));
        border-radius: 14px; padding: 11px 12px;
      }
      .sh-sec-lbl {
        font-size: 12px; font-weight: 800; color: var(--lg-ink-muted, var(--muted)); text-transform: uppercase;
        letter-spacing: 0.3px; margin-bottom: 8px;
      }
      .sh-chips { display: flex; flex-wrap: wrap; gap: 6px; }
      .sh-chips.sh-chips-hscroll {
        flex-wrap: nowrap; overflow-x: auto; -webkit-overflow-scrolling: touch; scrollbar-width: none; padding-bottom: 2px;
      }
      .sh-chips.sh-chips-hscroll::-webkit-scrollbar { display: none; }
      .sh-chips.sh-chips-hscroll .sh-chip { flex-shrink: 0; white-space: nowrap; }
      .sh-chip {
        display: inline-flex; align-items: center; gap: 5px;
        padding: 7px 11px; border-radius: 10px;
        border: 1px solid var(--lg-hairline, var(--border));
        background: var(--lg-wash, var(--bg));
        color: var(--lg-ink, var(--text));
        font-size: 13px; font-weight: 700;
        cursor: pointer; font-family: inherit; transition: border-color 0.13s ease, background 0.13s ease, color 0.13s ease;
      }
      .sh-chip:hover { border-color: var(--lg-accent, var(--primary)); }
      .sh-chip.active {
        background: rgba(220,38,38,0.14); border-color: #dc2626; color: #dc2626;
      }
      html.dark .sh-chip.active { color: #fca5a5; }
      .sh-tip-line {
        display: flex; align-items: flex-start; gap: 7px;
        font-size: 12.5px; color: #b45309; background: rgba(217,119,6,0.12);
        border: 1px solid rgba(217,119,6,0.32); border-radius: 10px; padding: 7px 10px;
        margin-top: 8px; font-weight: 600; line-height: 1.4;
      }
      html.dark .sh-tip-line { color: #fcd34d; }
      .sh-tip-line svg { flex-shrink: 0; margin-top: 2px; }

      /* Scoped button & control fallbacks for standalone shooter page */
      .sh-wrap .ctrl-group { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
      .sh-wrap .pill-toggle {
        display: inline-flex; align-items: center; justify-content: center; gap: 5px;
        padding: 5px 10px; border-radius: 999px;
        border: 1px solid var(--lg-hairline, var(--border));
        background: var(--lg-wash, var(--bg));
        color: var(--lg-ink, var(--text));
        font-size: 12.5px; font-weight: 700; cursor: pointer; font-family: inherit;
        white-space: nowrap; transition: border-color 0.14s ease, background 0.14s ease;
      }
      .sh-wrap .pill-toggle:hover { border-color: var(--lg-accent, var(--primary)); }
      .sh-wrap .pill-toggle.on { background: rgba(220,38,38,0.13); border-color: #dc2626; color: #dc2626; }
      html.dark .sh-wrap .pill-toggle.on { color: #fca5a5; }
      .sh-wrap .btn-primary-big {
        display: inline-flex; align-items: center; justify-content: center; gap: 7px;
        width: 100%; padding: 12px 18px; border-radius: 13px; border: none;
        background: linear-gradient(135deg, #dc2626, #ea580c);
        color: #fff; font-size: 14.5px; font-weight: 800; cursor: pointer; font-family: inherit;
        box-shadow: 0 6px 18px rgba(220,38,38,0.24);
      }
      .sh-wrap .btn-primary-big:hover { filter: brightness(1.05); }
      .sh-wrap .btn-primary-big.blue { background: linear-gradient(135deg, #2563eb, #1d4ed8); box-shadow: 0 6px 18px rgba(37,99,235,0.26); }
      .sh-wrap .finish-actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-top: 14px; }

      /* Active HUD & Arena */
      .sh-hud {
        display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;
        background: var(--lg-surface, var(--card));
        border: 1px solid var(--lg-hairline, var(--border));
        backdrop-filter: var(--lg-blur, blur(12px));
        -webkit-backdrop-filter: var(--lg-blur, blur(12px));
        border-radius: 13px; padding: 8px 11px;
        font-size: 13px; font-weight: 800;
      }
      .sh-hud-left, .sh-hud-right { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
      .sh-hearts-row { display: inline-flex; align-items: center; gap: 2px; }
      .sh-heart-on { color: #ef4444; display: inline-flex; }
      .sh-heart-off { color: rgba(148,163,184,0.45); display: inline-flex; }
      .sh-score-badge { color: var(--lg-accent, var(--primary)); display: inline-flex; align-items: center; gap: 4px; }
      .sh-combo-badge {
        display: inline-flex; align-items: center; gap: 3px;
        background: rgba(245,158,11,0.18); color: #b45309; padding: 2px 8px; border-radius: 99px; font-size: 12px;
      }
      html.dark .sh-combo-badge { color: #fbbf24; }
      .sh-kills-badge { display: inline-flex; align-items: center; gap: 4px; color: var(--lg-ink-muted, var(--muted)); font-size: 12px; }

      .sh-arena-grid {
        display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; align-items: stretch;
      }
      .sh-arena-grid.write-split {
        grid-template-columns: minmax(0, 1fr) 248px;
      }
      .sh-sky {
        position: relative; width: 100%; height: 350px; border-radius: 15px; overflow: hidden;
        background: radial-gradient(circle at 20% 20%, rgba(56,189,248,0.14), transparent 40%),
                    radial-gradient(circle at 80% 15%, rgba(244,63,94,0.14), transparent 45%),
                    linear-gradient(180deg, #0b132b 0%, #162447 68%, #1e293b 100%);
        border: 1.5px solid var(--lg-hairline, rgba(148,163,184,0.32)); user-select: none;
      }
      .sh-sky.danger-flash { animation: shDangerFlash 0.35s ease; }
      @keyframes shDangerFlash {
        0%, 100% { box-shadow: inset 0 0 0 0 rgba(239,68,68,0); }
        40% { box-shadow: inset 0 0 36px 8px rgba(239,68,68,0.6); }
      }
      .sh-danger-line {
        position: absolute; left: 0; right: 0; bottom: 26px; height: 2px;
        background: repeating-linear-gradient(90deg, rgba(248,113,113,0.75) 0 10px, transparent 10px 18px);
        pointer-events: none; z-index: 2;
      }
      .sh-turret {
        position: absolute; left: 50%; bottom: 4px; transform: translateX(-50%);
        width: 44px; height: 24px; border-radius: 12px 12px 4px 4px;
        background: linear-gradient(180deg, #38bdf8, #2563eb);
        border: 1.5px solid #93c5fd; box-shadow: 0 0 14px rgba(56,189,248,0.55);
        color: #ffffff;
        display: flex; align-items: center; justify-content: center;
        z-index: 5; pointer-events: none;
      }
      .sh-laser-svg {
        position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 6;
      }
      .sh-target {
        position: absolute; left: 0; top: 0; z-index: 4;
        min-width: 84px; max-width: 175px; padding: 6px 10px; border-radius: 11px;
        background: rgba(15, 23, 42, 0.88); color: #f8fafc;
        border: 1.5px solid rgba(148,163,184,0.48); box-shadow: 0 4px 14px rgba(0,0,0,0.35);
        cursor: pointer; text-align: center; will-change: transform;
        transition: border-color 0.12s ease, box-shadow 0.12s ease;
      }
      .sh-target.locked {
        border-color: #fbbf24; background: rgba(30, 41, 59, 0.96);
        box-shadow: 0 0 0 2px rgba(251,191,36,0.35), 0 0 18px rgba(251,191,36,0.45);
        z-index: 5;
      }
      .sh-target.urgent {
        border-color: #f87171;
        box-shadow: 0 0 0 2px rgba(248,113,113,0.45), 0 0 18px rgba(239,68,68,0.55);
      }
      .sh-t-top {
        display: flex; justify-content: center; align-items: center; gap: 4px;
        font-size: 10px; font-weight: 800; color: #93c5fd; margin-bottom: 2px;
      }
      .sh-t-badge {
        display: inline-flex; align-items: center; gap: 3px;
        padding: 1px 5px; border-radius: 4px; background: rgba(59,130,246,0.28); color: #bfdbfe;
      }
      .sh-t-lock-ico { color: #fbbf24; display: inline-flex; }
      .sh-t-main { font-size: 15.5px; font-weight: 800; line-height: 1.25; word-break: break-word; display: inline-flex; align-items: center; justify-content: center; gap: 5px; }
      .sh-t-main.hz { font-size: 23px; letter-spacing: 1px; }
      .sh-t-prog {
        display: flex; justify-content: center; gap: 3px; margin-top: 3px; font-size: 10px; font-weight: 800;
      }
      .sh-t-dot {
        padding: 0 4px; border-radius: 4px; background: rgba(148,163,184,0.24); color: #cbd5e1;
      }
      .sh-t-dot.done { background: rgba(16,185,129,0.35); color: #6ee7b7; }
      .sh-t-dot.cur { background: rgba(251,191,36,0.35); color: #fde68a; }
      .sh-burst {
        position: absolute; pointer-events: none; z-index: 8; font-weight: 900; font-size: 15px;
        color: #fde047; text-shadow: 0 2px 8px rgba(0,0,0,0.7);
        animation: shBurstUp 0.75s ease-out forwards;
      }
      @keyframes shBurstUp {
        0% { opacity: 1; transform: translate(-50%, 0) scale(1); }
        100% { opacity: 0; transform: translate(-50%, -36px) scale(1.2); }
      }
      .sh-hit-banner {
        position: absolute; left: 10px; right: 10px; top: 8px; z-index: 7; pointer-events: none;
        display: flex; justify-content: center;
      }
      .sh-hit-pill {
        display: inline-flex; align-items: center; gap: 6px;
        background: rgba(16,185,129,0.92); color: #fff; font-size: 12.5px; font-weight: 800;
        padding: 4px 11px; border-radius: 99px; box-shadow: 0 4px 14px rgba(0,0,0,0.3);
        max-width: 95%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      .sh-hit-pill svg { flex-shrink: 0; }
      .sh-hit-pill.miss { background: rgba(220,38,38,0.92); }
      .sh-pause-overlay {
        position: absolute; inset: 0; background: rgba(15,23,42,0.8); z-index: 10;
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
        color: #f8fafc;
      }
      .sh-pause-title { font-size: 20px; font-weight: 900; display: inline-flex; align-items: center; gap: 8px; }

      /* Weapon Dock */
      .sh-dock {
        background: var(--lg-surface, var(--card));
        border: 1px solid var(--lg-hairline, var(--border));
        backdrop-filter: var(--lg-blur, blur(12px));
        -webkit-backdrop-filter: var(--lg-blur, blur(12px));
        border-radius: 14px; padding: 10px 12px;
        display: flex; flex-direction: column; gap: 8px;
      }
      .sh-type-clue {
        display: flex; align-items: center; flex-wrap: wrap; gap: 5px;
        font-size: 12.5px; color: var(--lg-ink-muted, var(--muted)); line-height: 1.4;
      }
      .sh-type-row { display: flex; gap: 7px; align-items: center; }
      .sh-input {
        flex: 1; min-width: 0; height: 42px; border-radius: 11px; border: 2px solid var(--lg-accent, var(--primary));
        background: var(--lg-wash, var(--bg)); color: var(--lg-ink, var(--text)); padding: 0 12px; font-size: 16px; font-weight: 800;
        outline: none; font-family: inherit;
      }
      .sh-fire-btn {
        height: 42px; padding: 0 15px; border-radius: 11px; border: none;
        background: linear-gradient(135deg, #dc2626, #ea580c); color: #fff;
        font-size: 14px; font-weight: 800; cursor: pointer; font-family: inherit; white-space: nowrap;
        display: inline-flex; align-items: center; justify-content: center; gap: 5px;
      }
      .sh-writer-panel {
        display: flex; flex-direction: column; align-items: center; gap: 7px;
        background: var(--lg-surface, var(--card));
        border: 1px solid var(--lg-hairline, var(--border));
        backdrop-filter: var(--lg-blur, blur(12px));
        -webkit-backdrop-filter: var(--lg-blur, blur(12px));
        border-radius: 14px; padding: 10px;
      }
      .sh-writer-head {
        width: 100%; display: flex; justify-content: space-between; align-items: center;
        gap: 6px; font-size: 12px; font-weight: 800;
      }
      .sh-writer-target-lbl {
        min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        display: inline-flex; align-items: center; gap: 5px;
      }
      .sh-mi-mini {
        position: relative; width: 204px; height: 204px; border-radius: 12px;
        border: 2px solid var(--lg-accent, var(--primary)); background: var(--lg-wash, var(--card)); overflow: hidden;
        touch-action: none; flex-shrink: 0;
      }
      .sh-mi-mini svg.sh-grid-svg {
        position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1;
      }
      .sh-hw-box {
        position: absolute; inset: 0; width: 100%; height: 100%; z-index: 2; touch-action: none;
      }
      .sh-hw-box svg { display: block; width: 100%; height: 100%; touch-action: none; }
      .sh-writer-msg {
        font-size: 12px; font-weight: 700; color: var(--lg-ink-muted, var(--muted)); text-align: center; min-height: 18px;
        display: inline-flex; align-items: center; justify-content: center; gap: 5px;
      }
      .sh-writer-msg.ok { color: var(--lg-green, var(--ok, #16a34a)); }
      .sh-writer-msg.bad { color: var(--lg-rose, var(--danger, #dc2626)); }

      /* Game Over */
      .sh-over {
        border: 1.5px solid var(--lg-accent, var(--primary)); border-radius: 16px; padding: 20px 16px;
        background: var(--lg-surface, var(--card));
        backdrop-filter: var(--lg-blur, blur(12px));
        -webkit-backdrop-filter: var(--lg-blur, blur(12px));
        text-align: center;
      }
      .sh-over-icon {
        width: 54px; height: 54px; border-radius: 16px; margin: 0 auto 8px;
        display: inline-flex; align-items: center; justify-content: center;
        background: var(--lg-accent-soft, rgba(37,99,235,0.14)); color: var(--lg-accent, var(--primary));
      }
      .sh-over-grid {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px;
        margin: 14px 0;
      }
      .sh-over-box {
        background: var(--lg-wash, var(--bg)); border: 1px solid var(--lg-hairline, var(--border)); border-radius: 11px; padding: 10px 6px;
      }
      .sh-over-val { font-size: 20px; font-weight: 900; color: var(--lg-accent, var(--primary)); }
      .sh-over-lbl { font-size: 11.5px; color: var(--lg-ink-muted, var(--muted)); margin-top: 2px; }
      .sh-missed-list {
        text-align: left; background: var(--lg-wash, var(--bg)); border: 1px solid var(--lg-hairline, var(--border));
        border-radius: 12px; padding: 10px 12px; margin-top: 12px; max-height: 240px; overflow-y: auto;
      }
      .sh-missed-head {
        display: flex; align-items: center; gap: 6px;
        font-size: 12.5px; font-weight: 800; color: var(--lg-rose, var(--danger, #dc2626)); margin-bottom: 6px;
      }
      .sh-missed-row {
        display: flex; justify-content: space-between; align-items: center; gap: 8px;
        padding: 7px 0; border-bottom: 1px solid var(--lg-divider, var(--border)); font-size: 13.5px;
      }
      .sh-missed-row:last-child { border-bottom: none; }

      @media (max-width: 860px) {
        .sh-arena-grid.write-split { grid-template-columns: minmax(0, 1fr); }
        .sh-sky { height: clamp(165px, calc(var(--sh-vvh, 100dvh) - 210px), 380px); }
        .sh-arena-grid.write-split .sh-sky { height: clamp(165px, calc(var(--sh-vvh, 100dvh) - 315px), 300px); }
        .sh-mi-mini { width: 176px; height: 176px; }
        .sh-over-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @media (max-width: 560px) {
        .sh-t-main { font-size: 14px; }
        .sh-t-main.hz { font-size: 20px; }
        .sh-hud { padding: 7px 9px; gap: 6px; }
        .sh-dock { padding: 8px 10px; gap: 6px; }
      }
    `;
    const style = document.createElement("style");
    style.id = "hskShooterStyle";
    style.textContent = css;
    document.head.appendChild(style);
  }

  /* ---------- Shooter Engine Instance ---------- */
  let activeInstance = null;

  function unmount() {
    if (!activeInstance) return;
    activeInstance.destroy();
    activeInstance = null;
  }

  function mount(container, opts) {
    unmount();
    injectStyles();
    if (!container) return;

    const options = opts || {};
    const hasLevelChoices = Array.isArray(options.levelChoices) && options.levelChoices.length > 0 && typeof options.getWordsByLevel === "function";
    const hasLesson = Boolean(options.lessonPool && options.lessonPool.words && options.lessonPool.words.length);

    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") || {};
    } catch (e) {
      saved = {};
    }

    let initialLv = options.initialLevel || saved.level || "all";
    if (hasLevelChoices && !options.levelChoices.some(function (c) { return String(c.id) === String(initialLv); })) {
      initialLv = String(options.levelChoices[0].id);
    }

    const defaultSource = hasLesson
      ? "lesson"
      : (hasLevelChoices && typeof options.getPackWords !== "function" ? "level" : (hasLevelChoices && options.initialLevel ? "level" : "pack"));

    const cfg = {
      source: defaultSource,
      level: String(initialLv),
      displayMode: saved.displayMode || "vi", // pinyin | vi | hv | hanzi | audio | mix
      shootMode: saved.shootMode || "write", // write | hanzi | pinyin
      speed: saved.speed || "slow", // slow | medium | fast
      showOutline: typeof saved.showOutline === "boolean" ? saved.showOutline : false,
      muted: typeof saved.muted === "boolean" ? saved.muted : false
    };

    function savePrefs() {
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify({
          level: cfg.level,
          displayMode: cfg.displayMode,
          shootMode: cfg.shootMode,
          speed: cfg.speed,
          showOutline: cfg.showOutline,
          muted: cfg.muted
        }));
      } catch (e) {}
    }

    const st = {
      phase: "lobby", // lobby | playing | over
      paused: false,
      destroyed: false,
      pool: [],
      bag: [],
      targets: [],
      nextUid: 1,
      lockedUid: null,
      score: 0,
      combo: 0,
      maxCombo: 0,
      kills: 0,
      hearts: 5,
      missed: [],
      missedIds: new Set(),
      rafId: 0,
      lastTs: 0,
      spawnAcc: 0,
      fetchingChar: false,
      writer: null,
      writerTargetUid: null,
      writerCharIdx: -1,
      writerStrokeIdx: 0,
      writerTotalStrokes: 0,
      writerMountSeq: 0,
      writerUnavailable: false,
      hitToastTimer: 0,
      isNewRecord: false,
      customReplayPool: null
    };

    /* ---------- Visual Viewport Keyboard Adaptation ---------- */
    let vvBound = false;
    function syncViewportHeight() {
      const wrap = container.querySelector(".sh-wrap");
      if (!wrap) return;
      const vv = global.visualViewport;
      const h = vv && vv.height ? vv.height : (global.innerHeight || 0);
      if (h > 0) wrap.style.setProperty("--sh-vvh", Math.round(h) + "px");
    }
    function bindViewportListeners() {
      syncViewportHeight();
      if (vvBound) return;
      vvBound = true;
      if (global.visualViewport) {
        global.visualViewport.addEventListener("resize", syncViewportHeight);
        global.visualViewport.addEventListener("scroll", syncViewportHeight);
      }
      global.addEventListener("resize", syncViewportHeight);
    }
    function unbindViewportListeners() {
      if (!vvBound) return;
      vvBound = false;
      if (global.visualViewport) {
        global.visualViewport.removeEventListener("resize", syncViewportHeight);
        global.visualViewport.removeEventListener("scroll", syncViewportHeight);
      }
      global.removeEventListener("resize", syncViewportHeight);
    }

    function speakWord(w) {
      if (cfg.muted || !global.HskTTS || !w) return;
      try {
        const text = typeof w === "string" ? w : (w.word || "");
        const ttsOpts = { rate: 0.95 };
        if (w && typeof w === "object") {
          if (w.pinyin) ttsOpts.pinyin = w.pinyin;
          if (w.pinyinNum) ttsOpts.pinyinNum = w.pinyinNum;
        }
        global.HskTTS.speak(text, ttsOpts);
      } catch (e) {}
    }

    function getLevelPoolFor(lvId) {
      if (typeof options.getWordsByLevel === "function") {
        return options.getWordsByLevel(lvId) || [];
      }
      if (typeof options.getLevelWords === "function") {
        return options.getLevelWords() || [];
      }
      return [];
    }

    function resolvePool() {
      if (st.customReplayPool && st.customReplayPool.length) return st.customReplayPool.slice();
      if (cfg.source === "lesson" && options.lessonPool && options.lessonPool.words && options.lessonPool.words.length) {
        return options.lessonPool.words.slice();
      }
      if (cfg.source === "srs" && typeof options.getSrsReviewWords === "function") {
        const rev = options.getSrsReviewWords(cfg.level) || [];
        if (rev.length >= 4) return rev;
      }
      if (cfg.source === "level") {
        const lv = getLevelPoolFor(cfg.level);
        if (lv.length) return lv;
      }
      if (typeof options.getPackWords === "function") {
        const pk = options.getPackWords() || [];
        if (pk.length) return pk;
      }
      if (hasLevelChoices) return getLevelPoolFor(cfg.level);
      return [];
    }

    function filterUsablePool(rawPool) {
      return (rawPool || []).filter(function (w) {
        if (!w || !w.word) return false;
        const cjk = w.word.match(/[\u4e00-\u9fff\u3400-\u4dbf\u2e80-\u2eff]/g);
        if (!cjk || !cjk.length) return false;
        if (cfg.shootMode === "write" && cjk.length > 4) return false;
        if (cfg.displayMode === "hv" && !w.hanViet) return false;
        return true;
      });
    }

    function nextWordFromBag() {
      if (!st.bag.length) {
        st.bag = st.pool.slice();
        for (let i = st.bag.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = st.bag[i];
          st.bag[i] = st.bag[j];
          st.bag[j] = tmp;
        }
      }
      for (let k = st.bag.length - 1; k >= 0; k--) {
        const cand = st.bag[k];
        if (!st.targets.some(function (t) { return t.w.word === cand.word; })) {
          st.bag.splice(k, 1);
          return cand;
        }
      }
      return st.bag.pop();
    }

    function pickDisplayModeForSpawn() {
      if (cfg.displayMode !== "mix") return cfg.displayMode;
      let choices = ["pinyin", "vi", "hv", "hanzi", "audio"];
      if (cfg.shootMode === "pinyin") choices = ["vi", "hv", "hanzi", "audio"];
      else if (cfg.shootMode === "hanzi") choices = ["pinyin", "vi", "hv", "audio"];
      return choices[Math.floor(Math.random() * choices.length)];
    }

    function getLockedTarget() {
      if (st.lockedUid) {
        const found = st.targets.find(function (t) { return t.uid === st.lockedUid; });
        if (found) return found;
      }
      if (!st.targets.length) return null;
      let lowest = st.targets[0];
      for (let i = 1; i < st.targets.length; i++) {
        if (st.targets[i].y > lowest.y) lowest = st.targets[i];
      }
      st.lockedUid = lowest.uid;
      return lowest;
    }

    function showBanner(text, isMiss, iconName) {
      const holder = container.querySelector("#shHitBanner");
      if (!holder) return;
      const ico = shIcon(iconName || (isMiss ? "alert" : "check"), 13);
      holder.innerHTML = `<span class="sh-hit-pill ${isMiss ? "miss" : ""}">${ico}<span>${esc(text)}</span></span>`;
      clearTimeout(st.hitToastTimer);
      st.hitToastTimer = setTimeout(function () {
        if (holder) holder.innerHTML = "";
      }, 1700);
    }

    function fireLaserVisual(target, isKill) {
      const sky = container.querySelector("#shSky");
      const svg = container.querySelector("#shLaserSvg");
      if (!sky || !svg || !target || !target.el) return;
      const skyRect = sky.getBoundingClientRect();
      const tx = target.x + (target.el.offsetWidth || 90) / 2;
      const ty = target.y + (target.el.offsetHeight || 40) / 2;
      const sx = skyRect.width / 2;
      const sy = skyRect.height - 16;

      const ns = "http://www.w3.org/2000/svg";
      const line = document.createElementNS(ns, "line");
      line.setAttribute("x1", String(sx));
      line.setAttribute("y1", String(sy));
      line.setAttribute("x2", String(tx));
      line.setAttribute("y2", String(ty));
      line.setAttribute("stroke", isKill ? "#fde047" : "#38bdf8");
      line.setAttribute("stroke-width", isKill ? "4" : "2.5");
      line.setAttribute("stroke-linecap", "round");
      svg.appendChild(line);
      setTimeout(function () {
        if (line.parentNode) line.parentNode.removeChild(line);
      }, 170);

      if (isKill) {
        const burst = document.createElement("div");
        burst.className = "sh-burst";
        burst.style.left = tx + "px";
        burst.style.top = ty + "px";
        burst.textContent = "+" + (100 + Math.min(st.combo, 10) * 15) + (st.combo >= 2 ? " x" + st.combo : "");
        sky.appendChild(burst);
        setTimeout(function () {
          if (burst.parentNode) burst.parentNode.removeChild(burst);
        }, 760);
      }
    }

    function renderHeartsHtml(count) {
      const n = Math.max(0, Math.min(5, Number(count || 0)));
      let out = "";
      for (let i = 0; i < 5; i++) {
        out += i < n
          ? `<span class="sh-heart-on">${shIcon("heartFilled", 14)}</span>`
          : `<span class="sh-heart-off">${shIcon("heart", 14)}</span>`;
      }
      return out;
    }

    function updateHud() {
      const hEl = container.querySelector("#shHearts");
      const sEl = container.querySelector("#shScore");
      const cEl = container.querySelector("#shCombo");
      const kEl = container.querySelector("#shKills");
      if (hEl) hEl.innerHTML = renderHeartsHtml(st.hearts);
      if (sEl) sEl.textContent = String(st.score);
      if (cEl) cEl.innerHTML = `${shIcon("flame", 12)}<span>x${st.combo}</span>`;
      if (kEl) kEl.textContent = String(st.kills);
    }

    function renderTargetInner(t) {
      const badgeMap = {
        pinyin: "PY",
        vi: "VI",
        hv: "HV",
        hanzi: "汉字",
        audio: shIcon("volume", 11)
      };
      let mainHtml = "";
      if (t.dMode === "pinyin") {
        mainHtml = `<div class="sh-t-main">${typeof options.renderPinyin === "function" ? options.renderPinyin(t.w) : esc(t.w.pinyin)}</div>`;
      } else if (t.dMode === "vi") {
        mainHtml = `<div class="sh-t-main">${esc(shortMeaning(t.w.defVi))}</div>`;
      } else if (t.dMode === "hv") {
        mainHtml = `<div class="sh-t-main">${esc(t.w.hanViet || shortMeaning(t.w.defVi))}</div>`;
      } else if (t.dMode === "hanzi") {
        mainHtml = `<div class="sh-t-main hz">${esc(t.w.word)}</div>`;
      } else {
        mainHtml = `<div class="sh-t-main">${shIcon("volume", 15)}<span>Nghe từ</span></div>`;
      }

      let progHtml = "";
      if (cfg.shootMode === "write" && t.chars.length > 1) {
        progHtml = `<div class="sh-t-prog">${t.chars.map(function (c, i) {
          const cls = i < t.charIdx ? "done" : (i === t.charIdx ? "cur" : "");
          const txt = i < t.charIdx ? c : (t.dMode === "hanzi" ? c : (i + 1));
          return `<span class="sh-t-dot ${cls}">${esc(txt)}</span>`;
        }).join("")}</div>`;
      }

      return `<div class="sh-t-top"><span class="sh-t-badge">${badgeMap[t.dMode] || "HSK"}</span>${t.uid === st.lockedUid ? `<span class="sh-t-lock-ico">${shIcon("crosshair", 11)}</span>` : ""}</div>${mainHtml}${progHtml}`;
    }

    function syncTargetClasses() {
      const sky = container.querySelector("#shSky");
      const skyH = sky ? sky.clientHeight : 320;
      for (let i = 0; i < st.targets.length; i++) {
        const t = st.targets[i];
        if (!t.el) continue;
        const isLocked = t.uid === st.lockedUid;
        t.el.classList.toggle("locked", isLocked);
        t.el.classList.toggle("urgent", t.y > skyH * 0.64);
        t.el.innerHTML = renderTargetInner(t);
      }
    }

    function spawnTarget() {
      const sky = container.querySelector("#shSky");
      if (!sky) return;
      const maxSimultaneous = cfg.shootMode === "write" ? 3 : (cfg.speed === "fast" ? 5 : 4);
      if (st.targets.length >= maxSimultaneous) return;
      const w = nextWordFromBag();
      if (!w) return;

      const chars = w.word.match(/[\u4e00-\u9fff\u3400-\u4dbf\u2e80-\u2eff]/g) || [w.word];
      const dMode = pickDisplayModeForSpawn();
      const skyW = Math.max(260, sky.clientWidth || 320);

      const baseSpeedMap = { slow: 19, medium: 31, fast: 46 };
      const writeScale = cfg.shootMode === "write" ? 0.56 : 1;
      const lvlBoost = Math.min(1.45, 1 + st.kills * 0.014);
      const speed = (baseSpeedMap[cfg.speed] || 28) * writeScale * lvlBoost * (0.9 + Math.random() * 0.22);

      const el = document.createElement("div");
      el.className = "sh-target";
      const t = {
        uid: st.nextUid++,
        w: w,
        dMode: dMode,
        x: 12,
        y: -48,
        speed: speed,
        el: el,
        charIdx: 0,
        chars: chars,
        pySet: buildPinyinAccepted(w),
        pyKey: getPlainPinyinKey(w)
      };
      el.innerHTML = renderTargetInner(t);
      el.addEventListener("click", function () {
        if (st.paused || st.phase !== "playing") return;
        st.lockedUid = t.uid;
        if (t.dMode === "audio") speakWord(t.w);
        syncTargetClasses();
        if (cfg.shootMode === "write") syncWriterToLocked(true);
        else {
          const inp = container.querySelector("#shTypeInput");
          if (inp) inp.focus();
          updateTypeClue();
        }
      });

      sky.appendChild(el);
      const cardW = Math.min(175, Math.max(88, el.offsetWidth || 110));
      const pad = 10;
      const maxX = Math.max(pad, skyW - cardW - pad);
      let chosenX = pad + Math.random() * Math.max(1, maxX - pad);
      if (st.targets.length > 0) {
        const lastX = st.targets[st.targets.length - 1].x;
        for (let attempt = 0; attempt < 4; attempt++) {
          const candX = pad + Math.random() * Math.max(1, maxX - pad);
          if (Math.abs(candX - lastX) > Math.min(cardW * 0.85, (maxX - pad) * 0.45)) {
            chosenX = candX;
            break;
          }
        }
      }
      t.x = chosenX;
      el.style.transform = `translate3d(${t.x.toFixed(1)}px, ${t.y.toFixed(1)}px, 0)`;
      st.targets.push(t);

      if (dMode === "audio") speakWord(w);

      if (!st.lockedUid) {
        st.lockedUid = t.uid;
      }
      syncTargetClasses();
      if (cfg.shootMode === "write") syncWriterToLocked(false);
      else updateTypeClue();
    }

    function destroyTarget(t) {
      const idx = st.targets.indexOf(t);
      if (idx < 0) return;
      st.combo++;
      if (st.combo > st.maxCombo) st.maxCombo = st.combo;
      st.kills++;
      const pts = 100 + Math.min(st.combo, 10) * 15;
      st.score += pts;

      fireLaserVisual(t, true);
      playSfx("hit", cfg.muted);
      speakWord(t.w);
      showBanner(`${t.w.word} (${t.w.pinyin}) — ${shortMeaning(t.w.defVi)}`, false, "zap");

      if (typeof options.onWordResult === "function") {
        try { options.onWordResult(t.w, true); } catch (e) {}
      }

      if (t.el && t.el.parentNode) t.el.parentNode.removeChild(t.el);
      st.targets.splice(idx, 1);
      if (st.lockedUid === t.uid) st.lockedUid = null;

      updateHud();
      if (st.targets.length === 0) {
        spawnTarget();
      } else {
        getLockedTarget();
        syncTargetClasses();
        if (cfg.shootMode === "write") syncWriterToLocked(true);
        else updateTypeClue();
      }
    }

    function missTarget(t) {
      const idx = st.targets.indexOf(t);
      if (idx < 0) return;
      st.hearts = Math.max(0, st.hearts - 1);
      st.combo = 0;

      if (!st.missedIds.has(t.w.word)) {
        st.missedIds.add(t.w.word);
        st.missed.push(t.w);
      }
      if (typeof options.onWordResult === "function") {
        try { options.onWordResult(t.w, false); } catch (e) {}
      }

      playSfx("miss", cfg.muted);
      showBanner(`Lọt từ: ${t.w.word} (${t.w.pinyin}) — ${shortMeaning(t.w.defVi)}`, true, "alert");
      const sky = container.querySelector("#shSky");
      if (sky) {
        sky.classList.remove("danger-flash");
        void sky.offsetWidth;
        sky.classList.add("danger-flash");
      }

      if (t.el && t.el.parentNode) t.el.parentNode.removeChild(t.el);
      st.targets.splice(idx, 1);
      if (st.lockedUid === t.uid) st.lockedUid = null;
      updateHud();

      if (st.hearts <= 0) {
        endGame();
        return;
      }

      if (st.targets.length === 0) {
        spawnTarget();
      } else {
        getLockedTarget();
        syncTargetClasses();
        if (cfg.shootMode === "write") syncWriterToLocked(true);
        else updateTypeClue();
      }
    }

    /* ---------- Hanzi Writer Shooting Dock ---------- */
    function setWriterMsg(text, cls, iconName) {
      const el = container.querySelector("#shWriterMsg");
      if (!el) return;
      el.className = "sh-writer-msg" + (cls ? " " + cls : "");
      el.innerHTML = iconName ? `${shIcon(iconName, 13)}<span>${esc(text)}</span>` : esc(text);
    }

    function syncWriterToLocked(forceRemount) {
      if (cfg.shootMode !== "write" || st.phase !== "playing") return;
      const target = getLockedTarget();
      const headEl = container.querySelector("#shWriterTargetLabel");
      const box = container.querySelector("#shHwBox");
      const fbRow = container.querySelector("#shWriteFallback");
      if (!box) return;

      if (!target) {
        if (headEl) headEl.innerHTML = `${shIcon("crosshair", 13)}<span>Đang chờ mục tiêu…</span>`;
        box.innerHTML = "";
        st.writer = null;
        return;
      }

      const ch = target.chars[target.charIdx] || target.chars[0];
      const clueTxt = target.dMode === "pinyin"
        ? target.w.pinyin
        : (target.dMode === "vi" ? shortMeaning(target.w.defVi) : (target.dMode === "hv" ? (target.w.hanViet || shortMeaning(target.w.defVi)) : (target.dMode === "hanzi" ? target.w.word : "Nghe từ")));
      if (headEl) {
        headEl.innerHTML = `${shIcon("crosshair", 13)}<span>${esc(clueTxt)}</span> <span style="color:var(--lg-accent,var(--primary));">(${target.charIdx + 1}/${target.chars.length})</span>`;
      }

      if (!forceRemount && st.writerTargetUid === target.uid && st.writerCharIdx === target.charIdx && st.writer) {
        return;
      }

      st.writerTargetUid = target.uid;
      st.writerCharIdx = target.charIdx;
      st.writerMountSeq++;
      const seq = st.writerMountSeq;
      st.writer = null;
      st.writerStrokeIdx = 0;
      st.writerUnavailable = false;
      if (fbRow) fbRow.style.display = "none";
      box.innerHTML = "";

      if (!global.HanziWriter) {
        st.writerUnavailable = true;
        if (fbRow) fbRow.style.display = "flex";
        setWriterMsg("Chưa nạp được Hanzi Writer — dùng ô gõ nhanh bên dưới.", "bad", "alert");
        return;
      }

      st.fetchingChar = true;
      setWriterMsg("Đang nạp nét chữ…", "", "clock");
      const sz = Math.max(160, Math.round(box.clientWidth || 184));
      const isDark = document.documentElement.classList.contains("dark");
      const showOut = cfg.showOutline || target.dMode === "hanzi";

      fetchCharStrokeData(ch).then(function (strokeData) {
        st.fetchingChar = false;
        if (st.destroyed || st.phase !== "playing" || seq !== st.writerMountSeq) return;
        st.writerTotalStrokes = Array.isArray(strokeData.strokes) ? strokeData.strokes.length : 1;
        box.innerHTML = "";
        st.writer = global.HanziWriter.create(box, ch, {
          width: sz,
          height: sz,
          padding: 10,
          showCharacter: false,
          showOutline: showOut,
          strokeColor: isDark ? "#f8fafc" : "#1e293b",
          outlineColor: isDark ? "rgba(248,250,252,0.22)" : "rgba(15,23,42,0.18)",
          highlightColor: "#f59e0b",
          drawingColor: isDark ? "#38bdf8" : "#2563eb",
          drawingWidth: 16,
          showHintAfterMisses: 2,
          highlightOnComplete: true,
          leniency: 1.28,
          charDataLoader: function (c, onComplete) { onComplete(strokeData); },
          onLoadCharDataError: function () {}
        });

        setWriterMsg(`Viết chữ ${target.charIdx + 1}/${target.chars.length} (${st.writerTotalStrokes} nét) để bắn!`, "", "edit");
        st.writer.quiz({
          showHintAfterMisses: 2,
          highlightOnComplete: true,
          leniency: 1.28,
          onMistake: function (d) {
            if (seq !== st.writerMountSeq) return;
            st.writerStrokeIdx = d.strokeNum;
            setWriterMsg(`Sai nét ${d.strokeNum + 1}/${st.writerTotalStrokes} — thử lại nhé!`, "bad", "error");
          },
          onCorrectStroke: function (d) {
            if (seq !== st.writerMountSeq) return;
            st.writerStrokeIdx = d.strokeNum + 1;
            setWriterMsg(`Nét ${d.strokeNum + 1}/${st.writerTotalStrokes} chuẩn!`, "ok", "check");
          },
          onComplete: function () {
            if (seq !== st.writerMountSeq || st.phase !== "playing") return;
            const liveTarget = st.targets.find(function (x) { return x.uid === target.uid; });
            if (!liveTarget) return;
            liveTarget.charIdx++;
            if (liveTarget.charIdx < liveTarget.chars.length) {
              liveTarget.y = Math.max(4, liveTarget.y - 30);
              fireLaserVisual(liveTarget, false);
              playSfx("char", cfg.muted);
              syncTargetClasses();
              syncWriterToLocked(true);
            } else {
              destroyTarget(liveTarget);
            }
          }
        });
      }).catch(function () {
        st.fetchingChar = false;
        if (st.destroyed || seq !== st.writerMountSeq) return;
        st.writerUnavailable = true;
        if (fbRow) fbRow.style.display = "flex";
        setWriterMsg("Ngoại tuyến/chữ không có dữ liệu nét — gõ Hán tự hoặc Pinyin để bắn!", "bad", "alert");
      });
    }

    /* ---------- Typing (Hanzi & Pinyin) Shooting Dock ---------- */
    function updateTypeClue() {
      const clueEl = container.querySelector("#shTypeClue");
      if (!clueEl) return;
      const t = getLockedTarget();
      if (!t) {
        clueEl.innerHTML = `${shIcon("crosshair", 13)}<span>Đang chờ từ rơi xuống…</span>`;
        return;
      }
      const targetTxt = cfg.shootMode === "pinyin"
        ? (t.dMode === "hanzi" ? t.w.word : (t.dMode === "vi" ? shortMeaning(t.w.defVi) : (t.dMode === "hv" ? t.w.hanViet : (t.dMode === "audio" ? "Nghe âm thanh" : t.w.pinyin))))
        : (t.dMode === "pinyin" ? t.w.pinyin : (t.dMode === "vi" ? shortMeaning(t.w.defVi) : (t.dMode === "hv" ? t.w.hanViet : (t.dMode === "audio" ? "Nghe âm thanh" : t.w.word))));
      if (cfg.shootMode === "pinyin") {
        clueEl.innerHTML = `${shIcon("crosshair", 13)}<span>Mục tiêu khóa: <b>${esc(targetTxt)}</b> — Gõ Pinyin không dấu (VD: <code>xuexi</code>) hoặc kèm số thanh (<code>xue2xi2</code>) để bắn ngay!</span>`;
      } else {
        clueEl.innerHTML = `${shIcon("crosshair", 13)}<span>Mục tiêu khóa: <b>${esc(targetTxt)}</b> — Gõ đúng Chữ Hán (VD: <code>学习</code>) để bắn ngay!</span>`;
      }
    }

    function tryShootByText(rawInput, isExplicitSubmit) {
      if (st.phase !== "playing" || st.paused) return false;
      const trimmed = String(rawInput || "").trim();
      if (!trimmed) return false;

      const sorted = st.targets.slice().sort(function (a, b) { return b.y - a.y; });

      if (cfg.shootMode === "hanzi") {
        const hit = sorted.find(function (t) { return t.w.word === trimmed; });
        if (hit) {
          destroyTarget(hit);
          return true;
        }
        const pref = sorted.find(function (t) { return t.w.word.startsWith(trimmed); });
        if (pref && pref.uid !== st.lockedUid) {
          st.lockedUid = pref.uid;
          syncTargetClasses();
          updateTypeClue();
        }
        if (isExplicitSubmit) {
          playSfx("miss", cfg.muted);
          showBanner("Chưa khớp chữ Hán nào đang rơi!", true, "error");
        }
        return false;
      }

      if (cfg.shootMode === "pinyin") {
        const norm = normalizeUserPinyin(trimmed);
        const hit = sorted.find(function (t) {
          return t.pySet.has(norm.exact) || t.pySet.has(norm.stripped);
        });
        if (hit) {
          destroyTarget(hit);
          return true;
        }
        const pref = sorted.find(function (t) {
          return t.pyKey && norm.stripped && t.pyKey.startsWith(norm.stripped.replace(/[1-5]/g, ""));
        });
        if (pref && pref.uid !== st.lockedUid) {
          st.lockedUid = pref.uid;
          syncTargetClasses();
          updateTypeClue();
        }
        if (isExplicitSubmit) {
          playSfx("miss", cfg.muted);
          showBanner("Chưa khớp Pinyin của từ nào đang rơi!", true, "error");
        }
        return false;
      }

      const norm = normalizeUserPinyin(trimmed);
      const hitAny = sorted.find(function (t) {
        return t.w.word === trimmed || t.pySet.has(norm.exact) || t.pySet.has(norm.stripped);
      });
      if (hitAny) {
        destroyTarget(hitAny);
        return true;
      }
      return false;
    }

    /* ---------- Game Loop ---------- */
    function stepLoop(ts) {
      if (st.destroyed || st.phase !== "playing") return;
      if (!st.lastTs) st.lastTs = ts;
      const dt = Math.min(0.08, Math.max(0, (ts - st.lastTs) / 1000));
      st.lastTs = ts;

      if (!st.paused && !st.fetchingChar) {
        const spawnInterval = cfg.shootMode === "write"
          ? (cfg.speed === "fast" ? 3.8 : (cfg.speed === "medium" ? 4.8 : 6.0))
          : (cfg.speed === "fast" ? 2.1 : (cfg.speed === "medium" ? 3.0 : 4.0));
        st.spawnAcc += dt;
        if (st.spawnAcc >= spawnInterval) {
          st.spawnAcc = 0;
          spawnTarget();
        }

        const sky = container.querySelector("#shSky");
        const skyH = sky ? sky.clientHeight : 320;
        const limitY = skyH - 58;
        const toMiss = [];

        for (let i = 0; i < st.targets.length; i++) {
          const t = st.targets[i];
          t.y += t.speed * dt;
          if (t.el) {
            t.el.style.transform = `translate3d(${t.x.toFixed(1)}px, ${t.y.toFixed(1)}px, 0)`;
            if (t.y > skyH * 0.64) t.el.classList.add("urgent");
          }
          if (t.y >= limitY) toMiss.push(t);
        }

        for (let m = 0; m < toMiss.length; m++) {
          if (st.phase !== "playing") break;
          missTarget(toMiss[m]);
        }
      }

      if (st.phase === "playing" && !st.destroyed) {
        st.rafId = global.requestAnimationFrame(stepLoop);
      }
    }

    function startGame(replayWords) {
      st.customReplayPool = Array.isArray(replayWords) && replayWords.length ? replayWords : null;
      const rawPool = resolvePool();
      const usable = filterUsablePool(rawPool);
      if (!usable.length) {
        const fallbackLv = filterUsablePool(getLevelPoolFor(cfg.level));
        if (!fallbackLv.length) {
          showBanner("Không đủ từ vựng phù hợp để bắt đầu!", true, "alert");
          return;
        }
        st.pool = fallbackLv;
      } else {
        st.pool = usable;
      }

      savePrefs();
      if (st.rafId) global.cancelAnimationFrame(st.rafId);
      st.phase = "playing";
      st.paused = false;
      st.bag = [];
      st.targets = [];
      st.lockedUid = null;
      st.score = 0;
      st.combo = 0;
      st.maxCombo = 0;
      st.kills = 0;
      st.hearts = 5;
      st.missed = [];
      st.missedIds = new Set();
      st.lastTs = 0;
      st.spawnAcc = 0;
      st.fetchingChar = false;
      st.writer = null;
      st.writerTargetUid = null;
      st.isNewRecord = false;

      renderPlaying();
      bindViewportListeners();
      spawnTarget();
      st.rafId = global.requestAnimationFrame(stepLoop);
    }

    function endGame() {
      if (st.rafId) {
        global.cancelAnimationFrame(st.rafId);
        st.rafId = 0;
      }
      unbindViewportListeners();
      st.phase = "over";
      st.writer = null;

      const best = readBest();
      st.isNewRecord = st.score > 0 && st.score > best.bestScore;
      const updated = {
        bestScore: Math.max(best.bestScore, st.score),
        bestCombo: Math.max(best.bestCombo, st.maxCombo),
        totalKills: best.totalKills + st.kills,
        gamesPlayed: best.gamesPlayed + 1,
        updatedAt: Date.now()
      };
      writeBest(updated);
      if (st.isNewRecord) playSfx("win", cfg.muted);
      renderGameOver(updated);
    }

    /* ---------- Views ---------- */
    function renderLobby() {
      unbindViewportListeners();
      const best = readBest();
      const hasPackFn = typeof options.getPackWords === "function";
      const packCnt = hasPackFn ? filterUsablePool(options.getPackWords()).length : 0;
      const srsCnt = typeof options.getSrsReviewWords === "function"
        ? filterUsablePool(options.getSrsReviewWords(cfg.level)).length
        : 0;
      const lvCnt = filterUsablePool(getLevelPoolFor(cfg.level)).length;
      if (cfg.source === "lesson" && !hasLesson) cfg.source = hasLevelChoices && !hasPackFn ? "level" : "pack";
      if (cfg.source === "pack" && !hasPackFn && hasLevelChoices) cfg.source = "level";

      const displayOpts = [
        ["vi", "bookOpen", "Nghĩa Việt"],
        ["pinyin", "speaking", "Pinyin"],
        ["hv", "layers", "Hán-Việt"],
        ["hanzi", "reading", "Chữ Hán"],
        ["audio", "volume", "Nghe âm thanh"],
        ["mix", "grid", "Tổng hợp"]
      ];
      const shootOpts = [
        ["write", "edit", "Viết nét Hán tự"],
        ["hanzi", "keyboard", "Gõ Hán tự"],
        ["pinyin", "speaking", "Gõ Pinyin"]
      ];
      const speedOpts = [
        ["slow", "turtle", "Chậm (Dễ)"],
        ["medium", "zap", "Trung bình"],
        ["fast", "flame", "Nhanh"]
      ];

      let tipMsg = "";
      let tipIcon = "lightbulb";
      if (cfg.shootMode === "pinyin" && cfg.displayMode === "pinyin") {
        tipMsg = "Mẹo: Bạn đang chọn rơi Pinyin & bắn bằng Gõ Pinyin — hãy thử chọn rơi Chữ Hán, Nghĩa Việt hoặc Nghe âm thanh để luyện nhớ Pinyin hiệu quả hơn nhé!";
      } else if (cfg.shootMode === "hanzi" && cfg.displayMode === "hanzi") {
        tipMsg = "Mẹo: Chọn rơi Nghĩa Việt, Pinyin hoặc Nghe âm thanh sẽ giúp bạn luyện nhớ mặt chữ khi gõ Hán tự!";
      } else if (cfg.shootMode === "write") {
        tipIcon = "edit";
        tipMsg = "Mẹo: Chế độ Viết nét dùng Hanzi Writer chấm đúng từng nét theo thứ tự chuẩn — tốc độ rơi đã tự động dịu hơn để bạn kịp viết!";
      }

      const levelSectionHtml = hasLevelChoices ? `
          <div class="sh-sec">
            <div class="sh-sec-lbl">Chọn cấp độ HSK</div>
            <div class="sh-chips sh-chips-hscroll" id="shLevelChips">
              ${options.levelChoices.map(function (lv) {
                const lvId = String(lv.id);
                const cntTxt = typeof lv.count === "number" ? ` (${lv.count})` : "";
                return `<button class="sh-chip ${cfg.level === lvId ? "active" : ""}" data-lv="${esc(lvId)}">${esc(lv.label)}${cntTxt}</button>`;
              }).join("")}
            </div>
          </div>
      ` : "";

      const selectedLevelObj = hasLevelChoices
        ? options.levelChoices.find(function (c) { return String(c.id) === String(cfg.level); })
        : null;
      const levelChipLabel = selectedLevelObj ? selectedLevelObj.label : "Toàn bộ cấp HSK";

      const startCount = filterUsablePool(resolvePool()).length;

      container.innerHTML = `
        <div class="sh-wrap sh-lobby">
          <div class="sh-hero">
            <div>
              <h3>${shIcon("target", 18)}<span>Game Bắn Từ Hán Tự</span></h3>
              <p>Các từ rơi từ trên xuống — viết đúng nét Hán tự, gõ Hán tự hoặc gõ Pinyin để khai hỏa bắn hạ trước khi chạm đáy!</p>
            </div>
            <div class="sh-best-pill">
              <span class="sh-ico-inline">${shIcon("trophy", 14)}<span>Kỷ lục: ${best.bestScore.toLocaleString("en-US")}</span></span>
              <span>•</span>
              <span class="sh-ico-inline">${shIcon("flame", 14)}<span>Max x${best.bestCombo}</span></span>
            </div>
          </div>

          ${levelSectionHtml}

          <div class="sh-sec">
            <div class="sh-sec-lbl">1. Nguồn từ ôn tập</div>
            <div class="sh-chips">
              ${hasLesson ? `<button class="sh-chip ${cfg.source === "lesson" ? "active" : ""}" data-src="lesson">${shIcon("graduation", 14)}<span>${esc(options.lessonPool.title || "Từ mới bài giảng")} (${options.lessonPool.words.length})</span></button>` : ""}
              ${hasPackFn ? `<button class="sh-chip ${cfg.source === "pack" ? "active" : ""}" data-src="pack">${shIcon("layers", 14)}<span>${esc(options.scopeTitle || "Gói hiện tại")} (${packCnt})</span></button>` : ""}
              <button class="sh-chip ${cfg.source === "srs" ? "active" : ""}" data-src="srs">${shIcon("flame", 14)}<span>Từ đã học / SRS (${srsCnt})</span></button>
              <button class="sh-chip ${cfg.source === "level" ? "active" : ""}" data-src="level">${shIcon("bookOpen", 14)}<span>${esc(hasLevelChoices ? levelChipLabel : "Toàn bộ cấp HSK")} (${lvCnt})</span></button>
            </div>
          </div>

          <div class="sh-sec">
            <div class="sh-sec-lbl">2. Kiểu hiển thị từ rơi xuống (6 chế độ)</div>
            <div class="sh-chips">
              ${displayOpts.map(function (o) {
                return `<button class="sh-chip ${cfg.displayMode === o[0] ? "active" : ""}" data-dmode="${o[0]}">${shIcon(o[1], 14)}<span>${o[2]}</span></button>`;
              }).join("")}
            </div>
          </div>

          <div class="sh-sec">
            <div class="sh-sec-lbl">3. Cách bắn hạ mục tiêu (3 chế độ)</div>
            <div class="sh-chips">
              ${shootOpts.map(function (o) {
                return `<button class="sh-chip ${cfg.shootMode === o[0] ? "active" : ""}" data-smode="${o[0]}">${shIcon(o[1], 14)}<span>${o[2]}</span></button>`;
              }).join("")}
            </div>
            ${cfg.shootMode === "write" ? `
              <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:12.5px;">
                <label style="cursor:pointer;font-weight:700;display:inline-flex;align-items:center;gap:6px;"><input type="checkbox" id="shOutlineChk" ${cfg.showOutline ? "checked" : ""}> ${shIcon("eye", 14)}<span>Hiện bóng chữ mờ trên ô viết (dễ hơn cho người mới)</span></label>
              </div>
            ` : ""}
            ${tipMsg ? `<div class="sh-tip-line">${shIcon(tipIcon, 14)}<span>${esc(tipMsg)}</span></div>` : ""}
          </div>

          <div class="sh-sec">
            <div class="sh-sec-lbl">4. Tốc độ rơi &amp; Âm thanh</div>
            <div class="sh-chips" style="align-items:center;">
              ${speedOpts.map(function (o) {
                return `<button class="sh-chip ${cfg.speed === o[0] ? "active" : ""}" data-spd="${o[0]}">${shIcon(o[1], 14)}<span>${o[2]}</span></button>`;
              }).join("")}
              <button class="sh-chip ${!cfg.muted ? "active" : ""}" id="shMuteToggle">${shIcon(cfg.muted ? "volumeOff" : "volume", 14)}<span>${cfg.muted ? "Tắt âm" : "Bật âm"}</span></button>
            </div>
          </div>

          <button class="btn-primary-big" id="shStartBtn" style="margin-top:2px;">${shIcon("zap", 16)}<span>Bắt đầu bắn từ! (${startCount} từ)</span></button>
        </div>
      `;

      container.querySelectorAll("[data-lv]").forEach(function (b) {
        b.addEventListener("click", function () {
          cfg.level = String(b.getAttribute("data-lv") || "all");
          if (cfg.source !== "srs") cfg.source = "level";
          savePrefs();
          renderLobby();
        });
      });
      container.querySelectorAll("[data-src]").forEach(function (b) {
        b.addEventListener("click", function () { cfg.source = b.getAttribute("data-src"); renderLobby(); });
      });
      container.querySelectorAll("[data-dmode]").forEach(function (b) {
        b.addEventListener("click", function () { cfg.displayMode = b.getAttribute("data-dmode"); savePrefs(); renderLobby(); });
      });
      container.querySelectorAll("[data-smode]").forEach(function (b) {
        b.addEventListener("click", function () {
          const next = b.getAttribute("data-smode");
          cfg.shootMode = next;
          if (next === "pinyin" && cfg.displayMode === "pinyin") cfg.displayMode = "hanzi";
          if (next === "hanzi" && cfg.displayMode === "hanzi") cfg.displayMode = "vi";
          savePrefs();
          renderLobby();
        });
      });
      container.querySelectorAll("[data-spd]").forEach(function (b) {
        b.addEventListener("click", function () { cfg.speed = b.getAttribute("data-spd"); savePrefs(); renderLobby(); });
      });
      const outChk = container.querySelector("#shOutlineChk");
      if (outChk) outChk.addEventListener("change", function () { cfg.showOutline = outChk.checked; savePrefs(); });
      const muteBtn = container.querySelector("#shMuteToggle");
      if (muteBtn) muteBtn.addEventListener("click", function () { cfg.muted = !cfg.muted; savePrefs(); renderLobby(); });
      const startBtn = container.querySelector("#shStartBtn");
      if (startBtn) startBtn.addEventListener("click", function () { startGame(null); });
    }

    function renderPlaying() {
      const isWrite = cfg.shootMode === "write";
      const shootIconName = isWrite ? "edit" : (cfg.shootMode === "pinyin" ? "speaking" : "keyboard");
      const shootLabel = isWrite ? "Viết nét" : (cfg.shootMode === "pinyin" ? "Gõ Pinyin" : "Gõ Hán tự");
      const placeholder = cfg.shootMode === "pinyin"
        ? "Gõ Pinyin không dấu (VD: xuexi) hoặc có số thanh (xue2xi2)..."
        : "Gõ Chữ Hán tương ứng với từ đang rơi (VD: 学习)...";

      const writeDockHtml = `
        <div class="sh-writer-panel">
          <div class="sh-writer-head">
            <div class="sh-writer-target-lbl" id="shWriterTargetLabel">${shIcon("crosshair", 13)}<span>Đang khóa…</span></div>
            <button class="pill-toggle" id="shSpeakLockBtn" title="Nghe mục tiêu" aria-label="Nghe mục tiêu">${shIcon("volume", 14)}</button>
          </div>
          <div class="sh-mi-mini">
            <svg class="sh-grid-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <line x1="50" y1="0" x2="50" y2="100" stroke="rgba(220,38,38,0.25)" stroke-width="0.9" stroke-dasharray="3,2"/>
              <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(220,38,38,0.25)" stroke-width="0.9" stroke-dasharray="3,2"/>
              <line x1="0" y1="0" x2="100" y2="100" stroke="rgba(220,38,38,0.18)" stroke-width="0.7" stroke-dasharray="2.5,2.5"/>
              <line x1="100" y1="0" x2="0" y2="100" stroke="rgba(220,38,38,0.18)" stroke-width="0.7" stroke-dasharray="2.5,2.5"/>
            </svg>
            <div class="sh-hw-box" id="shHwBox"></div>
          </div>
          <div class="sh-writer-msg" id="shWriterMsg">${shIcon("edit", 13)}<span>Viết từng nét để bắn hạ!</span></div>
          <div class="ctrl-group" style="justify-content:center;">
            <button class="pill-toggle" id="shHintStrokeBtn">${shIcon("lightbulb", 13)}<span>Gợi ý nét</span></button>
            <button class="pill-toggle ${cfg.showOutline ? "on" : ""}" id="shToggleOutBtn">${shIcon("eye", 13)}<span>${cfg.showOutline ? "Bóng: Hiện" : "Bóng: Ẩn"}</span></button>
            <button class="pill-toggle" id="shCycleTargetBtn">${shIcon("crosshair", 13)}<span>Đổi mục tiêu</span></button>
          </div>
          <div class="sh-type-row" id="shWriteFallback" style="display:none;width:100%;">
            <input class="sh-input" id="shFallbackInput" style="height:36px;font-size:14px;" placeholder="Gõ Hán tự hoặc Pinyin..." autocomplete="off">
            <button class="sh-fire-btn" id="shFallbackFire" style="height:36px;padding:0 10px;font-size:12.5px;" aria-label="Bắn">${shIcon("zap", 14)}</button>
          </div>
        </div>
      `;

      const typeDockHtml = `
        <div class="sh-dock">
          <div class="sh-type-clue" id="shTypeClue">${shIcon("crosshair", 13)}<span>Đang khóa mục tiêu…</span></div>
          <div class="sh-type-row">
            <input class="sh-input" id="shTypeInput" placeholder="${esc(placeholder)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">
            <button class="sh-fire-btn" id="shFireBtn">${shIcon("zap", 14)}<span>Bắn</span></button>
          </div>
          <div class="ctrl-group" style="justify-content:space-between;">
            <div class="ctrl-group">
              <button class="pill-toggle" id="shSpeakLockBtn">${shIcon("volume", 13)}<span>Nghe mục tiêu</span></button>
              <button class="pill-toggle" id="shTypeHintBtn">${shIcon("lightbulb", 13)}<span>Gợi ý</span></button>
              <button class="pill-toggle" id="shCycleTargetBtn">${shIcon("crosshair", 13)}<span>Đổi mục tiêu</span></button>
            </div>
            <span style="font-size:11.5px;color:var(--lg-ink-muted,var(--muted));font-weight:700;">Chạm thẻ trên trời để khóa mục tiêu</span>
          </div>
        </div>
      `;

      container.innerHTML = `
        <div class="sh-wrap">
          <div class="sh-hud">
            <div class="sh-hud-left">
              <span id="shHearts">${renderHeartsHtml(st.hearts)}</span>
              <span class="sh-score-badge">${shIcon("trophy", 14)}<span id="shScore">0</span></span>
              <span class="sh-combo-badge" id="shCombo">${shIcon("flame", 12)}<span>x0</span></span>
              <span class="sh-kills-badge">${shIcon("target", 13)}<span id="shKills">0</span> • ${shIcon(shootIconName, 12)}<span>${shootLabel}</span></span>
            </div>
            <div class="sh-hud-right">
              <button class="pill-toggle" id="shPauseBtn">${shIcon("pause", 13)}<span>Tạm dừng</span></button>
              <button class="pill-toggle" id="shStopBtn">${shIcon("stop", 13)}<span>Dừng</span></button>
            </div>
          </div>

          <div class="sh-arena-grid ${isWrite ? "write-split" : ""}">
            <div class="sh-sky" id="shSky">
              <div class="sh-hit-banner" id="shHitBanner"></div>
              <svg class="sh-laser-svg" id="shLaserSvg"></svg>
              <div class="sh-danger-line"></div>
              <div class="sh-turret">${shIcon("zap", 14)}</div>
              <div class="sh-pause-overlay" id="shPauseOverlay" style="display:none;">
                <div class="sh-pause-title">${shIcon("pause", 20)}<span>Đang tạm dừng</span></div>
                <button class="btn-primary-big" id="shResumeBtn" style="width:auto;padding:10px 24px;margin:0;">${shIcon("play", 15)}<span>Tiếp tục chơi</span></button>
              </div>
            </div>
            ${isWrite ? writeDockHtml : ""}
          </div>
          ${isWrite ? "" : typeDockHtml}
        </div>
      `;

      const pauseBtn = container.querySelector("#shPauseBtn");
      const pauseOverlay = container.querySelector("#shPauseOverlay");
      const resumeBtn = container.querySelector("#shResumeBtn");
      function setPaused(p) {
        st.paused = p;
        if (pauseOverlay) pauseOverlay.style.display = p ? "flex" : "none";
        if (pauseBtn) pauseBtn.innerHTML = p ? `${shIcon("play", 13)}<span>Tiếp tục</span>` : `${shIcon("pause", 13)}<span>Tạm dừng</span>`;
        st.lastTs = 0;
      }
      if (pauseBtn) pauseBtn.addEventListener("click", function () { setPaused(!st.paused); });
      if (resumeBtn) resumeBtn.addEventListener("click", function () { setPaused(false); });
      const stopBtn = container.querySelector("#shStopBtn");
      if (stopBtn) stopBtn.addEventListener("click", endGame);

      const speakBtn = container.querySelector("#shSpeakLockBtn");
      if (speakBtn) speakBtn.addEventListener("click", function () {
        const t = getLockedTarget();
        if (t) speakWord(t.w);
      });

      const cycleBtn = container.querySelector("#shCycleTargetBtn");
      if (cycleBtn) cycleBtn.addEventListener("click", function () {
        if (st.targets.length < 2) return;
        const idx = st.targets.findIndex(function (t) { return t.uid === st.lockedUid; });
        const next = st.targets[(idx + 1) % st.targets.length];
        st.lockedUid = next.uid;
        syncTargetClasses();
        if (isWrite) syncWriterToLocked(true);
        else updateTypeClue();
      });

      if (isWrite) {
        const hintBtn = container.querySelector("#shHintStrokeBtn");
        if (hintBtn) hintBtn.addEventListener("click", function () {
          if (st.writer && st.writerStrokeIdx < st.writerTotalStrokes) {
            st.writer.highlightStroke(st.writerStrokeIdx);
            setWriterMsg(`Gợi ý nét ${st.writerStrokeIdx + 1}/${st.writerTotalStrokes}!`, "", "lightbulb");
          }
        });
        const outBtn = container.querySelector("#shToggleOutBtn");
        if (outBtn) outBtn.addEventListener("click", function () {
          cfg.showOutline = !cfg.showOutline;
          savePrefs();
          outBtn.classList.toggle("on", cfg.showOutline);
          outBtn.innerHTML = `${shIcon("eye", 13)}<span>${cfg.showOutline ? "Bóng: Hiện" : "Bóng: Ẩn"}</span>`;
          if (st.writer) {
            if (cfg.showOutline) st.writer.showOutline();
            else st.writer.hideOutline();
          }
        });
        function bindAutoShootInput(el, fireButton) {
          if (!el) return;
          let composing = false;
          function clearIfSame(matchedVal) {
            el.value = "";
            setTimeout(function () {
              if (el && el.value === matchedVal) el.value = "";
            }, 0);
          }
          function runMatch(isExplicit) {
            const v = el.value;
            if (!v) return;
            if (tryShootByText(v, isExplicit)) clearIfSame(v);
          }
          el.addEventListener("compositionstart", function () { composing = true; });
          el.addEventListener("compositionend", function () {
            composing = false;
            runMatch(false);
          });
          el.addEventListener("input", function (e) {
            if (cfg.shootMode === "hanzi" && (composing || (e && e.isComposing))) return;
            runMatch(false);
          });
          el.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
              e.preventDefault();
              runMatch(true);
            }
          });
          if (fireButton) {
            fireButton.addEventListener("click", function () {
              runMatch(true);
              el.focus();
            });
          }
        }
        const fbInp = container.querySelector("#shFallbackInput");
        const fbFire = container.querySelector("#shFallbackFire");
        bindAutoShootInput(fbInp, fbFire);
      } else {
        const inp = container.querySelector("#shTypeInput");
        const fireBtn = container.querySelector("#shFireBtn");
        const hintBtn = container.querySelector("#shTypeHintBtn");
        if (inp) {
          inp.focus();
          let composing = false;
          function clearHit(matchedVal) {
            inp.value = "";
            setTimeout(function () {
              if (inp && inp.value === matchedVal) inp.value = "";
            }, 0);
          }
          function runTypeShoot(isExplicit) {
            const v = inp.value;
            if (!v) return;
            if (tryShootByText(v, isExplicit)) clearHit(v);
          }
          inp.addEventListener("compositionstart", function () { composing = true; });
          inp.addEventListener("compositionend", function () {
            composing = false;
            runTypeShoot(false);
          });
          inp.addEventListener("input", function (e) {
            if (cfg.shootMode === "hanzi" && (composing || (e && e.isComposing))) return;
            runTypeShoot(false);
          });
          inp.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
              e.preventDefault();
              runTypeShoot(true);
            }
          });
          if (fireBtn) {
            fireBtn.addEventListener("click", function () {
              runTypeShoot(true);
              inp.focus();
            });
          }
        }
        if (hintBtn) {
          hintBtn.addEventListener("click", function () {
            const t = getLockedTarget();
            if (!t) return;
            if (cfg.shootMode === "pinyin") {
              showBanner(`Gợi ý Pinyin: ${t.w.pinyin} (${t.w.word})`, false, "lightbulb");
            } else {
              showBanner(`Gợi ý Hán tự: ${t.w.word} (${t.w.pinyin})`, false, "lightbulb");
            }
          });
        }
      }
    }

    function renderGameOver(bestStats) {
      const missedHtml = st.missed.length ? `
        <div class="sh-missed-list">
          <div class="sh-missed-head">
            ${shIcon("error", 14)}<span>Các từ bị lọt (${st.missed.length} từ) — bấm nghe hoặc tập viết ngay:</span>
          </div>
          ${st.missed.map(function (w, idx) {
            const wLink = typeof options.writingHref === "function"
              ? options.writingHref(w)
              : ("../writing/index.html?char=" + encodeURIComponent(w.word) + "&from=vocab");
            return `
              <div class="sh-missed-row">
                <div style="min-width:0;flex:1;">
                  <b style="font-size:18px;">${esc(w.word)}</b>
                  <span style="color:var(--lg-accent,var(--primary));font-weight:700;margin-left:6px;">${esc(w.pinyin)}</span>
                  <div style="font-size:12.5px;color:var(--lg-ink-muted,var(--muted));">${esc(shortMeaning(w.defVi))}</div>
                </div>
                <div class="ctrl-group" style="flex-shrink:0;">
                  <button class="pill-toggle sh-m-spk" data-midx="${idx}" aria-label="Nghe từ">${shIcon("volume", 13)}</button>
                  <a class="pill-toggle" style="text-decoration:none;" href="${wLink}">${shIcon("edit", 13)}<span>Tập viết</span></a>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      ` : `<div style="margin-top:10px;font-size:13.5px;color:var(--lg-green,var(--ok,#16a34a));font-weight:700;display:inline-flex;align-items:center;gap:6px;">${shIcon("sparkle", 15)}<span>Tuyệt vời! Không để lọt từ nào!</span></div>`;

      container.innerHTML = `
        <div class="sh-wrap">
          <div class="sh-over">
            <div class="sh-over-icon">${shIcon(st.isNewRecord ? "trophy" : "target", 28)}</div>
            <h3 style="margin:6px 0 4px;font-size:20px;">${st.isNewRecord ? "KỶ LỤC MỚI!" : "Kết thúc lượt bắn từ"}</h3>
            <div style="font-size:13px;color:var(--lg-ink-muted,var(--muted));">Kỷ lục hiện tại: <b>${bestStats.bestScore.toLocaleString("en-US")}</b> điểm • Tổng đã hạ: <b>${bestStats.totalKills}</b> từ</div>

            <div class="sh-over-grid">
              <div class="sh-over-box"><div class="sh-over-val">${st.score.toLocaleString("en-US")}</div><div class="sh-over-lbl">Điểm lượt này</div></div>
              <div class="sh-over-box"><div class="sh-over-val" style="color:var(--lg-green,var(--ok,#16a34a));">${st.kills}</div><div class="sh-over-lbl">Từ bắn hạ</div></div>
              <div class="sh-over-box"><div class="sh-over-val" style="color:#d97706;">x${st.maxCombo}</div><div class="sh-over-lbl">Combo cao nhất</div></div>
              <div class="sh-over-box"><div class="sh-over-val" style="color:var(--lg-rose,var(--danger,#dc2626));">${st.missed.length}</div><div class="sh-over-lbl">Từ bị lọt</div></div>
            </div>

            <div class="finish-actions" style="margin-top:12px;">
              <button class="btn-primary-big" id="shReplayBtn" style="width:auto;padding:11px 20px;margin:0;">${shIcon("refresh", 15)}<span>Chơi lại ngay</span></button>
              ${st.missed.length ? `<button class="btn-primary-big blue" id="shReplayMissedBtn" style="width:auto;padding:11px 18px;margin:0;">${shIcon("target", 15)}<span>Bắn lại ${st.missed.length} từ bị lọt</span></button>` : ""}
              <button class="pill-toggle" id="shBackLobbyBtn" style="padding:10px 14px;font-size:13px;">${shIcon("sliders", 14)}<span>Đổi chế độ</span></button>
            </div>
            ${missedHtml}
          </div>
        </div>
      `;

      const repBtn = container.querySelector("#shReplayBtn");
      if (repBtn) repBtn.addEventListener("click", function () { startGame(null); });
      const missBtn = container.querySelector("#shReplayMissedBtn");
      if (missBtn) missBtn.addEventListener("click", function () { startGame(st.missed.slice()); });
      const lobBtn = container.querySelector("#shBackLobbyBtn");
      if (lobBtn) lobBtn.addEventListener("click", function () { st.phase = "lobby"; st.customReplayPool = null; renderLobby(); });
      container.querySelectorAll(".sh-m-spk").forEach(function (b) {
        b.addEventListener("click", function () {
          const w = st.missed[Number(b.getAttribute("data-midx"))];
          if (w) speakWord(w);
        });
      });
    }

    renderLobby();

    activeInstance = {
      destroy: function () {
        st.destroyed = true;
        st.phase = "lobby";
        if (st.rafId) global.cancelAnimationFrame(st.rafId);
        clearTimeout(st.hitToastTimer);
        unbindViewportListeners();
        st.writer = null;
      }
    };
  }

  global.HskWordShooter = {
    mount: mount,
    unmount: unmount,
    getBestScore: readBest
  };
})(window);
