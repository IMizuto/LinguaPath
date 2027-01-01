/* LinguaPath Shared UI Controller (Icons, Smart Nav, Toast, Modal Alerts/Confirms/Prompts, Search & Lobby Helpers)
 * Expose global window.S4UI cho tất cả các trang (Home, Vocab, Grammar, Reading, Listening, Writing, TED, Speaking, HSK).
 */
(function () {
  "use strict";

  const SVG_PATHS = {
    // 23 Core Roadmap & Skill Icons (100% đồng bộ ielts/roadmap/index.html)
    grammar: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M8 7h6"/>',
    vocab: '<path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/>',
    listening: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z"/><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3Z"/>',
    reading: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    writing: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    speaking: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>',
    tedtalks: '<rect x="2" y="6" width="20" height="12" rx="3"/><polygon points="10 9 15 12 10 15 10 9"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    play: '<polygon points="6 4 20 12 6 20 6 4"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    sparkle: '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    m1: '<path d="M12 22v-9"/><path d="M15.14 8.86a4.5 4.5 0 0 1 6.36 0 4.5 4.5 0 0 1-6.36 6.36L12 12l3.14-3.14Z"/><path d="M8.86 8.86a4.5 4.5 0 0 0-6.36 0 4.5 4.5 0 0 0 6.36 6.36L12 12 8.86 8.86Z"/>',
    m2: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    m3: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>',
    m4: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    m5: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',

    // Navigation, Auth, Media, Theme & Study System Icons
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1"/>',
    menu: '<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    palette: '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
    backup: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
    restore: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    volume: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
    mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    turtle: '<circle cx="12" cy="12" r="10"/><path d="m10 8 4 4-4 4"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
    lightbulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    brush: '<path d="m9.06 11.9 8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08"/><path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    refresh: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    graduation: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    map: '<polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    error: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
    calendar: '<rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    briefcase: '<rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    hsk: '<path d="M4 7h16"/><path d="M12 3v18"/><path d="M7 11h10v7H7z"/>',
    toeic: '<rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    keyboard: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="M6 8h.001"/><path d="M10 8h.001"/><path d="M14 8h.001"/><path d="M18 8h.001"/><path d="M8 12h.001"/><path d="M12 12h.001"/><path d="M16 12h.001"/><path d="M7 16h10"/>',
    smartphone: '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    volumeOff: '<path d="M11 5 6 9H2v6h4l5 4V5Z"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    crosshair: '<circle cx="12" cy="12" r="10"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/>',
    bookOpen: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    compare: '<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
    heartFilled: '<path fill="currentColor" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'
  };

  const TONE_ICON_NAMES = {
    info: "info",
    primary: "info",
    success: "check",
    warn: "alert",
    error: "error",
    danger: "trash",
    prompt: "edit",
    help: "help"
  };

  function icon(name, size, extraClass) {
    const sz = Number(size) > 0 ? Number(size) : 16;
    const body = SVG_PATHS[name] || SVG_PATHS.sparkle;
    const cls = extraClass ? ` class="${escapeHtml(extraClass)}"` : "";
    return `<svg${cls} width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  function renderThemeButton(btnOrSel, isDarkOverride) {
    const btn = typeof btnOrSel === "string" ? document.querySelector(btnOrSel) : btnOrSel;
    if (!btn) return;
    const isDark = typeof isDarkOverride === "boolean"
      ? isDarkOverride
      : document.documentElement.classList.contains("dark");
    btn.setAttribute("data-lp-theme-toggle", "1");
    btn.setAttribute("data-theme-mode", isDark ? "dark" : "light");
    btn.innerHTML = icon(isDark ? "sun" : "moon", 16);
    const label = isDark
      ? "Đang ở chế độ Tối — Bấm để chuyển sang Sáng"
      : "Đang ở chế độ Sáng — Bấm để chuyển sang Tối";
    btn.title = label;
    btn.setAttribute("aria-label", label);
  }

  function inferCoursePrefix() {
    const p = (location.pathname || "").replace(/\\/g, "/").toLowerCase();
    if (p.includes("/ielts/")) return "ielts";
    if (p.includes("/hsk/")) return "hsk";
    if (p.includes("/toeic/")) return "toeic";
    if (p.includes("/tedtalks/")) return "ted";
    return "";
  }

  const NAV_TRAIL_KEY = "lp_nav_trail_v1";
  const GLOBAL_SEARCH_STATE_KEY = "lp_global_search_v1";

  function normalizeSearchReturnKey(urlStr) {
    try {
      const u = new URL(urlStr || location.href, location.href);
      let p = (u.pathname || "/").replace(/\/+/g, "/").replace(/\/index\.html?$/i, "/");
      if (!p.startsWith("/")) p = "/" + p;
      return u.origin + p + (u.search || "") + (u.hash || "");
    } catch (e) {
      return String(urlStr || "");
    }
  }

  function readSearchReturnUrl() {
    let fromParam = "";
    try {
      fromParam = String(new URLSearchParams(location.search).get("from") || "").toLowerCase();
    } catch (e) {
      fromParam = "";
    }
    if (fromParam !== "search") return "";
    try {
      const raw = sessionStorage.getItem(GLOBAL_SEARCH_STATE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      const ret = parsed && typeof parsed.returnUrl === "string" ? parsed.returnUrl.trim() : "";
      if (!ret) return "";
      const u = new URL(ret, location.href);
      if (u.origin !== location.origin) return "";
      if (normalizeRouteKey(u.href) === normalizeRouteKey(location.href)) return "";
      return u.href;
    } catch (e) {
      return "";
    }
  }

  function markSearchReopenOnReturn(targetHref) {
    try {
      const raw = sessionStorage.getItem(GLOBAL_SEARCH_STATE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.returnUrl) return;
      if (normalizeSearchReturnKey(parsed.returnUrl) !== normalizeSearchReturnKey(targetHref)) return;
      parsed.reopenOnReturn = true;
      sessionStorage.setItem(GLOBAL_SEARCH_STATE_KEY, JSON.stringify(parsed));
    } catch (e) {}
  }

  function getUiSiteRootSafe() {
    if (typeof getUiSiteRoot === "function") return getUiSiteRoot();
    return "./";
  }

  function normalizeRouteKey(urlStr) {
    try {
      const u = new URL(urlStr || location.href, location.href);
      let p = (u.pathname || "/").replace(/\/+/g, "/").replace(/\/index\.html?$/i, "/");
      if (!p.startsWith("/")) p = "/" + p;
      return p;
    } catch (e) {
      return "";
    }
  }

  function readNavTrail() {
    try {
      const raw = sessionStorage.getItem(NAV_TRAIL_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter((x) => typeof x === "string" && x) : [];
    } catch (e) {
      return [];
    }
  }

  function writeNavTrail(trail) {
    try {
      sessionStorage.setItem(NAV_TRAIL_KEY, JSON.stringify((trail || []).slice(-25)));
    } catch (e) {}
  }

  function resetNavTrail(urlStr) {
    const key = normalizeRouteKey(urlStr || location.href);
    writeNavTrail(key ? [key] : []);
  }

  function syncNavTrail() {
    const cur = normalizeRouteKey(location.href);
    if (!cur) return [];
    let trail = readNavTrail();
    const existingIdx = trail.lastIndexOf(cur);
    if (existingIdx !== -1) {
      trail = trail.slice(0, existingIdx + 1);
    } else {
      trail.push(cur);
    }
    writeNavTrail(trail);
    return trail;
  }

  function resolveParentUrl(opts) {
    const o = opts || {};
    let siteRootUrl;
    try {
      siteRootUrl = new URL(getUiSiteRootSafe(), location.href);
    } catch (e) {
      siteRootUrl = new URL("./", location.href);
    }
    const sitePath = (siteRootUrl.pathname || "/").replace(/\/+/g, "/");
    const curPath = (location.pathname || "/").replace(/\/+/g, "/");
    let rel = curPath;
    if (curPath.toLowerCase().startsWith(sitePath.toLowerCase())) {
      rel = curPath.slice(sitePath.length);
    }
    rel = rel.replace(/^\/+/, "").replace(/index\.html?$/i, "");
    let fromParam = "";
    try {
      fromParam = String(new URLSearchParams(location.search).get("from") || "").toLowerCase();
    } catch (e) {
      fromParam = "";
    }
    const cameFromRoadmap = fromParam === "roadmap";
    const searchReturnUrl = readSearchReturnUrl();
    if (searchReturnUrl) return searchReturnUrl;

    if (!rel) {
      return null;
    }

    if (rel === "tedtalks/") {
      if (cameFromRoadmap) return o.roadmapUrl || new URL("ielts/roadmap/index.html", siteRootUrl).href;
      return o.defaultUrl || new URL("index.html", siteRootUrl).href;
    }

    if (rel === "ielts/") {
      return new URL("index.html", siteRootUrl).href;
    }

    if (rel === "hsk/" || rel === "toeic/" || rel === "library/" || rel === "settings/") {
      return o.defaultUrl || new URL("index.html", siteRootUrl).href;
    }

    const parts = rel.split("/").filter(Boolean);
    const course = parts[0] ? parts[0].toLowerCase() : "";
    const sub = parts[1] ? parts[1].toLowerCase() : "";

    if (course === "ielts") {
      if (sub === "roadmap") return new URL("ielts/index.html", siteRootUrl).href;
      if (cameFromRoadmap) return o.roadmapUrl || new URL("ielts/roadmap/index.html", siteRootUrl).href;
      return o.defaultUrl || new URL("ielts/index.html", siteRootUrl).href;
    }

    if (course === "hsk" || course === "toeic") {
      if (sub === "roadmap") return new URL(course + "/index.html", siteRootUrl).href;
      if (cameFromRoadmap) return o.roadmapUrl || new URL(course + "/roadmap/index.html", siteRootUrl).href;
      return o.defaultUrl || new URL(course + "/index.html", siteRootUrl).href;
    }

    return o.defaultUrl || new URL("index.html", siteRootUrl).href;
  }

  function navigateUp(targetHref) {
    const resolvedHref = targetHref
      ? new URL(targetHref, location.href).href
      : resolveParentUrl();
    if (!resolvedHref) return false;

    const targetKey = normalizeRouteKey(resolvedHref);
    const searchReturnHref = readSearchReturnUrl();
    if (searchReturnHref && normalizeSearchReturnKey(searchReturnHref) === normalizeSearchReturnKey(resolvedHref)) {
      markSearchReopenOnReturn(resolvedHref);
    }

    const trail = syncNavTrail();
    const prevKey = trail.length >= 2 ? trail[trail.length - 2] : "";
    if (prevKey && prevKey === targetKey && window.history.length > 1) {
      writeNavTrail(trail.slice(0, -1));
      window.history.back();
      return true;
    }

    const parentIdx = trail.lastIndexOf(targetKey);
    if (parentIdx !== -1) {
      writeNavTrail(trail.slice(0, parentIdx + 1));
    } else {
      const nextTrail = trail.length > 1 ? trail.slice(0, -1) : [];
      nextTrail.push(targetKey);
      writeNavTrail(nextTrail);
    }
    window.location.replace(resolvedHref);
    return true;
  }

  function bindUpNavigation(el) {
    if (!el || el.id === "btnBackPortal") return;
    const initialSearchHref = readSearchReturnUrl();
    if (initialSearchHref) {
      if (el.tagName === "A") el.setAttribute("href", initialSearchHref);
      el.setAttribute("title", "Quay về kết quả tìm kiếm");
      const labelSpan = el.querySelector("span");
      if (labelSpan && labelSpan.textContent.trim() !== "Tìm kiếm") {
        labelSpan.textContent = "Tìm kiếm";
      }
    }
    if (el.dataset && el.dataset.lpUpBound === "1") return;
    if (el.dataset) el.dataset.lpUpBound = "1";
    el.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const searchHref = readSearchReturnUrl();
      const href = searchHref || (el.tagName === "A" ? el.getAttribute("href") : el.getAttribute("data-lp-up-href")) || resolveParentUrl();
      if (!href) return;
      e.preventDefault();
      navigateUp(href);
    });
  }

  function initSmartBackButton(opts) {
    const o = opts || {};
    const el = typeof o.element === "string"
      ? document.querySelector(o.element)
      : (o.element || document.querySelector("#lpBackBtn, .lp-back-pill, a.back-btn"));
    if (!el) return false;

    let params = null;
    try { params = new URLSearchParams(location.search); } catch (e) { params = null; }
    const fromParam = params ? String(params.get("from") || "").toLowerCase() : "";
    const ref = String(document.referrer || "").toLowerCase();
    const searchReturnHref = readSearchReturnUrl();
    const cameFromSearch = Boolean(searchReturnHref);
    const cameFromRoadmap = !cameFromSearch && (fromParam === "roadmap" || (o.checkReferrer !== false && ref.includes("/roadmap/")));

    const course = o.course || inferCoursePrefix();
    const roadmapHref = o.roadmapUrl || (course === "ted" ? "../ielts/roadmap/index.html" : "../roadmap/index.html");
    const defaultHref = o.defaultUrl || el.getAttribute("href") || (course === "ielts" ? "../index.html" : "../index.html");

    const targetHref = cameFromSearch ? searchReturnHref : (cameFromRoadmap ? roadmapHref : defaultHref);
    const targetLabel = cameFromSearch
      ? (o.searchLabel || "Tìm kiếm")
      : (cameFromRoadmap ? (o.roadmapLabel || "Lộ trình") : (o.defaultLabel || ""));
    const targetTitle = cameFromSearch
      ? (o.searchTitle || "Quay về kết quả tìm kiếm")
      : (cameFromRoadmap ? (o.roadmapTitle || "Quay về Lộ trình học") : (o.defaultTitle || el.getAttribute("title") || ""));

    if (el.tagName === "A") {
      el.setAttribute("href", targetHref);
      bindUpNavigation(el);
    } else if (cameFromRoadmap || cameFromSearch) {
      el.onclick = function (e) {
        if (e && e.preventDefault) e.preventDefault();
        navigateUp(targetHref);
      };
    }
    if (targetTitle) el.setAttribute("title", targetTitle);

    if (targetLabel) {
      el.innerHTML = `${icon("chevronLeft", 15)}<span>${escapeHtml(targetLabel)}</span>`;
    }
    return cameFromRoadmap;
  }

  function toggleSidebar(forceOpen) {
    const sidebar = document.getElementById("sidebar") || document.querySelector(".sidebar");
    const backdrop = document.getElementById("sidebarBackdrop") || document.querySelector(".sidebar-backdrop");
    const btn = document.getElementById("btnToggleSidebar") || document.querySelector(".menu-toggle-btn");
    const isMobile = window.innerWidth <= 1024;

    if (isMobile) {
      const willOpen = typeof forceOpen === "boolean"
        ? forceOpen
        : !(sidebar && sidebar.classList.contains("open"));
      if (sidebar) sidebar.classList.toggle("open", willOpen);
      if (backdrop) backdrop.classList.toggle("open", willOpen);
      if (btn) btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
      return willOpen;
    }

    const willOpen = typeof forceOpen === "boolean"
      ? forceOpen
      : document.body.classList.contains("sidebar-collapsed");
    document.body.classList.toggle("sidebar-collapsed", !willOpen);
    if (btn) {
      btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
      const deskLbl = btn.querySelector(".s4-desk-sb-lbl");
      if (deskLbl) {
        deskLbl.textContent = willOpen ? "Ẩn mục lục" : "Hiện mục lục";
      }
    }
    return willOpen;
  }

  function ensureAuroraLayer() {
    if (typeof document === "undefined" || !document.body) return;
    if (document.querySelector(".lp-aurora-layer, .rm-aurora-layer")) return;
    const layer = document.createElement("div");
    layer.className = "lp-aurora-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.insertBefore(layer, document.body.firstChild);
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", ensureAuroraLayer);
    } else {
      ensureAuroraLayer();
    }
  }

  function getMountHost() {
    return document.fullscreenElement || document.body || document.documentElement;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function normalizeSearch(str) {
    return String(str || "")
      .replace(/[đĐ]/g, "d")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[đð]/g, "d")
      .replace(/[üǖǘǚǜ]/g, "u")
      .replace(/[’‘`]/g, "'")
      .replace(/[-–—_/\\]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function isCbtActive() {
    return !!(document.fullscreenElement || (document.body && (document.body.classList.contains("s4-cbt-mode") || document.body.classList.contains("in-cbt-mode"))));
  }

  /* ---------------- 1. UNIFIED TOAST ---------------- */
  let activeToastTimer = null;
  function toast(typeOrOpts, msg, extraOpts) {
    let cfg;
    if (typeOrOpts && typeof typeOrOpts === "object") {
      cfg = Object.assign({}, typeOrOpts);
    } else {
      let t = typeOrOpts;
      if (t === true) t = "success";
      else if (t === false) t = "error";
      cfg = Object.assign({ type: t || "info", message: msg }, extraOpts || {});
    }

    const type = cfg.type || "info";
    const position = cfg.position || "bottom";
    const duration = Number(cfg.duration) > 0 ? Number(cfg.duration) : (type === "error" || type === "warn" ? 2600 : 1900);
    const host = getMountHost();

    let stack = document.getElementById("s4UiToastStack");
    if (!stack) {
      stack = document.createElement("div");
      stack.id = "s4UiToastStack";
      stack.className = "s4-ui-toast-stack";
    }
    if (stack.parentElement !== host) {
      host.appendChild(stack);
    }
    stack.className = "s4-ui-toast-stack" + (position === "bottom" ? " s4-ui-toast-stack--bottom" : "");

    if (activeToastTimer) {
      clearTimeout(activeToastTimer);
      activeToastTimer = null;
    }
    stack.innerHTML = "";

    const el = document.createElement("div");
    el.className = "s4-ui-toast is-" + (type === "good" ? "success" : type);
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    if (cfg.html != null) {
      el.innerHTML = String(cfg.html);
    } else {
      el.textContent = String(cfg.message || "");
    }
    stack.appendChild(el);

    requestAnimationFrame(function () {
      el.classList.add("show");
    });

    activeToastTimer = setTimeout(function () {
      el.classList.remove("show");
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 200);
    }, duration);
  }

  /* ---------------- 2. UNIFIED MODAL (ALERT / CONFIRM / PROMPT) ---------------- */
  function openModal(opts) {
    return new Promise(function (resolve) {
      const host = getMountHost();
      const prevOverflow = document.body ? document.body.style.overflow : "";
      const prevFocus = document.activeElement;
      let closed = false;

      const backdrop = document.createElement("div");
      backdrop.className = "s4-ui-backdrop";
      backdrop.dataset.lpDialog = "";

      const tone = opts.tone || "primary";
      const iconHtml = opts.icon
        ? (SVG_PATHS[opts.icon] ? icon(opts.icon, 18) : escapeHtml(opts.icon))
        : icon(TONE_ICON_NAMES[tone] || "info", 18);
      const titleText = opts.title || (opts.mode === "confirm" ? "Xác nhận thao tác" : opts.mode === "prompt" ? "Nhập thông tin" : "Thông báo");
      const okLabel = opts.confirmText || (opts.mode === "confirm" ? "Xác nhận" : "Đóng");
      const cancelLabel = opts.cancelText || "Hủy";

      const inputId = "s4UiDialogInput_" + Date.now();
      let inputHtml = "";
      if (opts.mode === "prompt") {
        if (opts.multiline) {
          inputHtml = `<textarea id="${inputId}" class="s4-ui-dialog-input" rows="3" placeholder="${escapeHtml(opts.placeholder || "")}" ${opts.readOnly ? "readonly" : ""}>${escapeHtml(opts.defaultValue || "")}</textarea>`;
        } else {
          inputHtml = `<input id="${inputId}" type="${escapeHtml(opts.inputType || "text")}" class="s4-ui-dialog-input" value="${escapeHtml(opts.defaultValue || "")}" placeholder="${escapeHtml(opts.placeholder || "")}" ${opts.readOnly ? "readonly" : ""}>`;
        }
      }

      const showCancel = opts.mode === "confirm" || opts.mode === "prompt";
      const okBtnClass = tone === "danger" ? "is-danger" : (tone === "success" ? "is-success" : "is-primary");

      backdrop.innerHTML = `
        <div class="s4-ui-dialog" role="dialog" aria-modal="true">
          <div class="s4-ui-dialog-head">
            <span class="s4-ui-dialog-icon is-${escapeHtml(tone)}">${iconHtml}</span>
            <h3 class="s4-ui-dialog-title">${escapeHtml(titleText)}</h3>
          </div>
          <div class="s4-ui-dialog-body">${opts.html != null ? opts.html : escapeHtml(opts.message || "")}</div>
          ${inputHtml}
          <div class="s4-ui-dialog-actions">
            ${showCancel ? `<button type="button" class="s4-ui-btn" data-act="cancel">${escapeHtml(cancelLabel)}</button>` : ""}
            <button type="button" class="s4-ui-btn ${okBtnClass}" data-act="ok">${escapeHtml(okLabel)}</button>
          </div>
        </div>
      `;

      function cleanup(result) {
        if (closed) return;
        closed = true;
        document.removeEventListener("keydown", onKey, true);
        backdrop.classList.remove("open");
        notifyBackState();
        if (document.body) document.body.style.overflow = prevOverflow;
        setTimeout(function () {
          if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
          try { if (prevFocus && typeof prevFocus.focus === "function") prevFocus.focus({ preventScroll: true }); } catch (e) {}
        }, 140);
        resolve(result);
      }

      const inputEl = backdrop.querySelector("#" + inputId);
      const okBtn = backdrop.querySelector('[data-act="ok"]');
      const cancelBtn = backdrop.querySelector('[data-act="cancel"]');

      function confirmValue() {
        if (opts.mode === "confirm") cleanup(true);
        else if (opts.mode === "prompt") cleanup(inputEl ? inputEl.value : "");
        else cleanup(undefined);
      }
      function cancelValue() {
        if (opts.mode === "confirm") cleanup(false);
        else if (opts.mode === "prompt") cleanup(null);
        else cleanup(undefined);
      }

      function onKey(e) {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          if (e.stopImmediatePropagation) e.stopImmediatePropagation();
          cancelValue();
        } else if (e.key === "Enter" && !(opts.multiline && document.activeElement === inputEl)) {
          if (opts.mode === "alert" || opts.mode === "prompt") {
            e.preventDefault();
            e.stopPropagation();
            if (e.stopImmediatePropagation) e.stopImmediatePropagation();
            confirmValue();
          }
        }
      }

      backdrop._lpBackCancel = cancelValue;
      if (okBtn) okBtn.addEventListener("click", confirmValue);
      if (cancelBtn) cancelBtn.addEventListener("click", cancelValue);
      backdrop.addEventListener("click", function (e) {
        if (e.target === backdrop) {
          if (opts.mode === "alert") cleanup(undefined);
          else cancelValue();
        }
      });

      document.addEventListener("keydown", onKey, true);
      host.appendChild(backdrop);
      requestAnimationFrame(function () {
        backdrop.classList.add("open");
        notifyBackState();
        const preferCancel = opts.mode === "confirm" && (opts.tone === "danger" || opts.tone === "warn") && cancelBtn;
        if (inputEl) {
          try { inputEl.focus({ preventScroll: true }); inputEl.select(); } catch (e) {}
        } else if (preferCancel) {
          try { cancelBtn.focus({ preventScroll: true }); } catch (e) {}
        } else if (okBtn) {
          try { okBtn.focus({ preventScroll: true }); } catch (e) {}
        }
      });
    });
  }

  function uiAlert(message, opts) {
    const o = Object.assign({ mode: "alert", message: message }, opts || {});
    if (o.asToast) {
      toast(o.tone === "danger" ? "error" : (o.tone || "info"), message, o);
      return Promise.resolve();
    }
    return openModal(o);
  }

  function uiConfirm(message, optsOrCb, maybeCb) {
    let opts = {};
    let cb = null;
    if (typeof optsOrCb === "function") {
      cb = optsOrCb;
    } else {
      opts = optsOrCb || {};
      if (typeof maybeCb === "function") cb = maybeCb;
    }
    const p = openModal(Object.assign({
      mode: "confirm",
      tone: "warn",
      icon: "help",
      title: "Xác nhận",
      confirmText: "Tiếp tục",
      cancelText: "Hủy",
      message: message
    }, opts));
    if (cb) {
      p.then(function (ok) { if (ok) cb(); });
    }
    return p;
  }

  function uiPrompt(message, defaultValue, opts) {
    return openModal(Object.assign({
      mode: "prompt",
      tone: "primary",
      icon: "edit",
      title: "Nhập nội dung",
      confirmText: "Lưu",
      cancelText: "Hủy",
      message: message,
      defaultValue: defaultValue == null ? "" : String(defaultValue)
    }, opts || {}));
  }

  /* ---------------- 3. REUSABLE SEARCH BAR HTML & WIRING (Dùng cho Reading/Listening/Writing/Speaking) ---------------- */
  function isOneEditWordMatch(a, b) {
    var la = a.length;
    var lb = b.length;
    if (Math.abs(la - lb) > 1) return false;
    var i = 0;
    var j = 0;
    var edits = 0;
    while (i < la && j < lb) {
      if (a.charCodeAt(i) === b.charCodeAt(j)) {
        i++;
        j++;
      } else {
        edits++;
        if (edits > 1) return false;
        if (la > lb) i++;
        else if (lb > la) j++;
        else { i++; j++; }
      }
    }
    if (i < la || j < lb) edits++;
    return edits <= 1;
  }

  function isTokenFuzzyHit(tok, normalizedHaystack) {
    if (!tok || !normalizedHaystack) return false;
    if (normalizedHaystack.indexOf(tok) !== -1) return true;
    if (tok.length < 4) return false;
    if (window.S4SearchEngine && typeof window.S4SearchEngine.isFuzzyTokenHit === "function") {
      return window.S4SearchEngine.isFuzzyTokenHit(tok, normalizedHaystack);
    }
    var words = normalizedHaystack.split(/[\s,.;:!?()[\]{}"']+/).filter(Boolean);
    for (var i = 0; i < words.length; i++) {
      if (isOneEditWordMatch(tok, words[i])) return true;
    }
    return false;
  }

  function matchesSearch(haystack, query) {
    const q = normalizeSearch(query);
    if (!q) return true;
    const h = normalizeSearch(haystack);
    if (!h) return false;
    const tokens = q.split(" ").filter(Boolean);
    for (var i = 0; i < tokens.length; i++) {
      if (h.indexOf(tokens[i]) === -1 && !isTokenFuzzyHit(tokens[i], h)) {
        return false;
      }
    }
    return true;
  }

  function scoreSearch(haystack, query) {
    const q = normalizeSearch(query);
    if (!q) return 1000;
    const h = normalizeSearch(haystack);
    if (!h) return 0;
    if (window.S4SearchEngine && typeof window.S4SearchEngine.fuzzyScore === "function") {
      return window.S4SearchEngine.fuzzyScore(q, h);
    }
    if (h === q) return 1000;
    if (h.indexOf(q) === 0) return 940;
    const idx = h.indexOf(q);
    if (idx > 0) return /[\s,.;:!?()[\]{}"']/.test(h.charAt(idx - 1)) ? 880 : 780;
    const tokens = q.split(" ").filter(Boolean);
    if (!tokens.length) return 0;
    let sum = 0;
    for (var i = 0; i < tokens.length; i++) {
      if (h.indexOf(tokens[i]) !== -1) sum += 760;
      else if (isTokenFuzzyHit(tokens[i], h)) sum += 580;
      else return 0;
    }
    return Math.round(sum / tokens.length);
  }

  function syncSearchClear(inputOrId) {
    const inp = typeof inputOrId === "string" ? document.getElementById(inputOrId) : inputOrId;
    if (!inp) return;
    const field = inp.closest ? inp.closest(".s4-search-field") : inp.parentElement;
    const clr = field ? field.querySelector(".s4-search-clear") : null;
    if (clr) clr.classList.toggle("visible", !!String(inp.value || "").trim());
  }

  function bindSearchBar(cfg) {
    const o = cfg || {};
    const inp = typeof o.input === "string" ? document.getElementById(o.input) : o.input;
    if (!inp || inp.dataset.s4SearchBound === "1") return;
    inp.dataset.s4SearchBound = "1";

    const field = inp.closest ? inp.closest(".s4-search-field") : inp.parentElement;
    const grp = inp.closest ? inp.closest(".s4-search-group") : null;
    const clr = (typeof o.clearBtn === "string" ? document.getElementById(o.clearBtn) : o.clearBtn)
      || (field ? field.querySelector(".s4-search-clear") : null);
    const btn = (typeof o.searchBtn === "string" ? document.getElementById(o.searchBtn) : o.searchBtn)
      || (grp ? grp.querySelector(".s4-search-btn") : null);
    const delay = typeof o.delay === "number" ? o.delay : 150;

    let timer = null;
    let isComposing = false;

    function fire(reason, immediate) {
      if (timer) { clearTimeout(timer); timer = null; }
      const val = inp.value || "";
      syncSearchClear(inp);
      if (typeof o.onSearch !== "function") return;
      if (immediate) {
        o.onSearch(val, { immediate: true, reason: reason || "submit" });
      } else {
        timer = setTimeout(function () {
          timer = null;
          o.onSearch(inp.value || "", { immediate: false, reason: reason || "input" });
        }, delay);
      }
    }

    inp.addEventListener("compositionstart", function () { isComposing = true; });
    inp.addEventListener("compositionend", function () {
      isComposing = false;
      fire("input", false);
    });
    inp.addEventListener("input", function () {
      syncSearchClear(inp);
      if (!isComposing) fire("input", false);
    });
    inp.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        fire("enter", true);
      } else if (e.key === "Escape" && inp.value) {
        e.preventDefault();
        inp.value = "";
        fire("clear", true);
      }
    });
    if (clr) {
      clr.addEventListener("click", function () {
        inp.value = "";
        fire("clear", true);
        try { inp.focus({ preventScroll: true }); } catch (e) {}
      });
    }
    if (btn) {
      btn.addEventListener("click", function () {
        fire("submit", true);
      });
    }
    syncSearchClear(inp);
  }

  function buildSearchBarHtml(cfg) {
    const o = cfg || {};
    const id = escapeHtml(o.id || "s4SearchInput");
    const clearId = escapeHtml(o.clearId || id + "_clear");
    const btnId = escapeHtml(o.btnId || id + "_btn");
    const val = escapeHtml(o.value || "");
    const ph = escapeHtml(o.placeholder || "Tìm kiếm...");
    const hasVal = !!String(o.value || "").trim();
    const oninputAttr = o.oninput ? ` oninput="${escapeHtml(o.oninput)}"` : "";
    const onkeydownAttr = o.onkeydown ? ` onkeydown="${escapeHtml(o.onkeydown)}"` : "";
    const onclearAttr = o.onclear ? ` onclick="${escapeHtml(o.onclear)}"` : "";
    const onsubmitAttr = o.onsubmit ? ` onclick="${escapeHtml(o.onsubmit)}"` : "";
    const imeAttrs = o.trackIme
      ? ` oncompositionstart="this.dataset.composing='1'" oncompositionend="this.dataset.composing='0';if(typeof this.oninput==='function')this.oninput();"`
      : "";
    const wrapClasses = ["s4-search-group"];
    if (o.compact) wrapClasses.push("is-compact");
    if (o.wrapClass) wrapClasses.push(o.wrapClass);

    let btnHtml = "";
    if (!o.hideButton) {
      if (o.compact) {
        btnHtml = `<button type="button" id="${btnId}" class="s4-search-btn is-icon" title="${escapeHtml(o.buttonTitle || "Tìm kiếm")}" aria-label="${escapeHtml(o.buttonTitle || "Tìm kiếm")}"${onsubmitAttr}>${icon("search", 15)}</button>`;
      } else {
        btnHtml = `<button type="button" id="${btnId}" class="s4-search-btn"${onsubmitAttr}>${icon("search", 15)}<span>${escapeHtml(o.buttonLabel || "Tìm")}</span></button>`;
      }
    }

    return `
      <div class="${escapeHtml(wrapClasses.join(" "))}" style="${escapeHtml(o.wrapStyle || "")}">
        <div class="s4-search-field">
          <input type="text" id="${id}" class="s4-search-input ${escapeHtml(o.inputClass || "")}" value="${val}" placeholder="${ph}" autocomplete="off"${imeAttrs}${oninputAttr}${onkeydownAttr}>
          <button type="button" id="${clearId}" class="s4-search-clear${hasVal ? " visible" : ""}" title="Xóa từ khóa" aria-label="Xóa từ khóa"${onclearAttr}>${icon("close", 13)}</button>
        </div>
        ${btnHtml}
      </div>
    `;
  }

  function formatTimer(seconds) {
    const s = Math.max(0, Math.floor(Number(seconds) || 0));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
  }

  function renderStepBadge(current, total, prefix) {
    const cur = Math.max(1, Number(current) || 1);
    const tot = Math.max(cur, Number(total) || cur);
    const lbl = escapeHtml(prefix || "Bước");
    return `<span class="s4-step-badge">${lbl} ${cur}/${tot}</span>`;
  }

  function renderSpeakingRecorderHtml(cfg) {
    const o = cfg || {};
    const btnId = escapeHtml(o.btnId || "s4SpeakRecBtn");
    const timerId = escapeHtml(o.timerId || "s4SpeakTimer");
    const statusId = escapeHtml(o.statusId || "s4SpeakStatus");
    const recording = !!o.recording;
    const labelHtml = o.label
      ? escapeHtml(o.label)
      : `${icon(recording ? "stop" : "mic", 15)}<span>${recording ? "Dừng ghi âm" : "Bắt đầu nói"}</span>`;
    const status = escapeHtml(o.status || (recording ? "Đang ghi âm..." : "Sẵn sàng luyện nói"));
    const timeStr = escapeHtml(formatTimer(o.seconds || 0));
    const onclickAttr = o.onclick ? ` onclick="${escapeHtml(o.onclick)}"` : "";
    return `
      <div class="s4-speaking-recorder">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <button type="button" id="${btnId}" class="s4-mic-btn${recording ? " is-recording" : ""}"${onclickAttr}>${labelHtml}</button>
          <span class="s4-waveform-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
          <span id="${statusId}" style="font-size:13px;font-weight:700;color:var(--muted,#64748b);">${status}</span>
        </div>
        <span id="${timerId}" class="s4-step-badge" style="font-variant-numeric:tabular-nums;">${icon("clock", 13)}<span>${timeStr}</span></span>
      </div>
    `;
  }

  // ---------- Unified English Pronunciation Engine (IELTS & TED Talks) ----------
  let enPlayToken = 0;
  let enAudioEl = null;
  let enLastDebug = { tier: "", url: "", lang: "", text: "", error: "" };
  let enOfflineHintShown = false;
  const audioStoppers = new Set();
  let isStoppingAudio = false;

  function registerAudioStopper(fn) {
    if (typeof fn !== "function") return () => {};
    audioStoppers.add(fn);
    return () => { audioStoppers.delete(fn); };
  }

  function stopAllAudio(exceptFn) {
    if (isStoppingAudio) return;
    isStoppingAudio = true;
    try {
      if (exceptFn !== stopEnglish) {
        stopEnglish(true);
      }
      audioStoppers.forEach((fn) => {
        if (fn === exceptFn) return;
        try { fn(); } catch (e) {}
      });
      if ("speechSynthesis" in window) {
        try { window.speechSynthesis.cancel(); } catch (e) {}
      }
    } finally {
      isStoppingAudio = false;
    }
  }

  function hideEnOfflineAudioHint() {
    if (typeof document === "undefined") return;
    const bar = document.getElementById("lpEnOfflineAudioBar");
    if (bar) bar.style.display = "none";
  }

  function showEnOfflineAudioHint() {
    if (typeof document === "undefined" || !document.body) return;
    let bar = document.getElementById("lpEnOfflineAudioBar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "lpEnOfflineAudioBar";
      bar.setAttribute("role", "status");
      bar.style.cssText = [
        "position:fixed",
        "left:50%",
        "bottom:16px",
        "transform:translateX(-50%)",
        "z-index:9500",
        "max-width:min(560px,calc(100vw - 24px))",
        "padding:10px 14px",
        "border-radius:16px",
        "display:flex",
        "align-items:center",
        "gap:10px",
        "flex-wrap:wrap",
        "font-family:inherit",
        "font-size:13px",
        "font-weight:700",
        "color:#fff",
        "background:rgba(15,23,42,0.94)",
        "border:1px solid rgba(255,255,255,0.18)",
        "box-shadow:0 12px 30px rgba(0,0,0,0.28)"
      ].join(";");
      bar.innerHTML = [
        '<span style="flex:1 1 220px;line-height:1.4;">Đang ngoại tuyến và thiết bị chưa có giọng đọc tiếng Anh. Hãy tải gói âm thanh để nghe offline.</span>',
        '<button type="button" id="lpEnOfflineOpenBtn" style="display:none;border:none;border-radius:999px;padding:6px 12px;background:#2563eb;color:#fff;font-weight:800;font-size:12px;cursor:pointer;font-family:inherit;">Tải gói âm thanh</button>',
        '<button type="button" id="lpEnOfflineCloseBtn" aria-label="Đóng thông báo âm thanh" style="border:1px solid rgba(255,255,255,0.35);border-radius:999px;width:28px;height:28px;background:transparent;color:#fff;font-weight:800;cursor:pointer;line-height:1;">×</button>'
      ].join("");
      document.body.appendChild(bar);
      const openBtn = document.getElementById("lpEnOfflineOpenBtn");
      const closeBtn = document.getElementById("lpEnOfflineCloseBtn");
      if (openBtn) {
        openBtn.addEventListener("click", () => {
          hideEnOfflineAudioHint();
          if (typeof window.openOfflineAudioPanel === "function") window.openOfflineAudioPanel();
        });
      }
      if (closeBtn) closeBtn.addEventListener("click", hideEnOfflineAudioHint);
    }
    const openBtn = document.getElementById("lpEnOfflineOpenBtn");
    if (openBtn) {
      openBtn.style.display = typeof window.openOfflineAudioPanel === "function" ? "inline-flex" : "none";
    }
    bar.style.display = "flex";
  }

  function cleanEnglishForSpeech(raw) {
    let s = String(raw || "")
      .replace(/[’‘`]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/\/[^/\s]*[əɪʊɔɑæʌɜʃʒθðŋːˈˌ][^/]*\//g, " ")
      .replace(/\(\s*(?:n|v|adj|adv|prep|conj|pron|interj|phr|phr\.?\s*v|idiom|n\.|v\.|adj\.|adv\.|uk|us|br|am|formal|informal|plural|pl|singular|sg|c|u)\.?\s*\)/gi, " ")
      .replace(/\bsb\s*\/\s*sth\b/gi, "something")
      .replace(/\bsth\s*\/\s*sb\b/gi, "something")
      .replace(/\bsb\.?\b/gi, "somebody")
      .replace(/\bsth\.?\b/gi, "something")
      .replace(/\bs\.o\.?\b/gi, "someone");
    if (s.includes("/")) {
      const firstVariant = s.split("/")[0].trim();
      if (firstVariant.length >= 2) s = firstVariant;
    }
    return s
      .replace(/\s+/g, " ")
      .replace(/^[\s,;:\-–—]+|[\s,;:\-–—]+$/g, "")
      .trim();
  }

  const EN_ACCENT_KEY = "lp_en_accent";
  const EN_RATE_KEY = "lp_en_rate";

  function normalizeEnglishLang(lang) {
    const l = String(lang || "en-GB").toLowerCase();
    if (l.startsWith("en-gb") || l === "uk" || l === "gb") return "en-GB";
    if (l.startsWith("en-au") || l === "au") return "en-AU";
    return "en-US";
  }

  function getPreferredEnglishAccent() {
    try {
      const saved = localStorage.getItem(EN_ACCENT_KEY);
      if (saved === "en-GB" || saved === "en-US" || saved === "en-AU") return saved;
    } catch (e) {}
    return "en-GB";
  }

  function setPreferredEnglishAccent(accent) {
    const norm = normalizeEnglishLang(accent);
    try { localStorage.setItem(EN_ACCENT_KEY, norm); } catch (e) {}
    return norm;
  }

  function getPreferredSpeechRate() {
    try {
      const raw = Number(localStorage.getItem(EN_RATE_KEY));
      if (Number.isFinite(raw) && raw >= 0.7 && raw <= 1.35) return Math.round(raw * 20) / 20;
    } catch (e) {}
    return 1.0;
  }

  function setPreferredSpeechRate(rate) {
    const clamped = Math.max(0.75, Math.min(1.25, Math.round((Number(rate) || 1.0) * 20) / 20));
    try { localStorage.setItem(EN_RATE_KEY, String(clamped)); } catch (e) {}
    return clamped;
  }

  function pickEnglishVoice(lang) {
    if (!("speechSynthesis" in window) || typeof window.speechSynthesis.getVoices !== "function") return null;
    const target = normalizeEnglishLang(lang).toLowerCase();
    const voices = (window.speechSynthesis.getVoices() || []).filter((v) => /^en([-_]|$)/i.test(v.lang || ""));
    if (!voices.length) return null;

    function scoreVoice(v) {
      let sc = 0;
      const vl = String(v.lang || "").toLowerCase().replace("_", "-");
      const vn = String(v.name || "").toLowerCase();
      if (vl === target) sc += 100;
      else if (vl.startsWith(target.slice(0, 5))) sc += 80;
      else if (vl.startsWith("en-us") || vl.startsWith("en-gb")) sc += 20;
      if (/natural|neural|google|online|sonia|ryan|libby|aria|guy|jenny|natasha|william|samantha|daniel|karen/.test(vn)) sc += 40;
      if (/microsoft/.test(vn) && !/natural|online/.test(vn)) sc += 10;
      if (/espeak|compact|eloquence/.test(vn)) sc -= 30;
      return sc;
    }

    voices.sort((a, b) => scoreVoice(b) - scoreVoice(a));
    return voices[0] || null;
  }

  function resolveEnglishVoiceAsync(lang, maxWaitMs) {
    return new Promise((resolve) => {
      if (!("speechSynthesis" in window) || typeof window.speechSynthesis.getVoices !== "function") {
        return resolve(null);
      }
      const immediate = pickEnglishVoice(lang);
      if (immediate) return resolve(immediate);
      let done = false;
      function finish() {
        if (done) return;
        done = true;
        clearTimeout(t);
        try {
          if (window.speechSynthesis.removeEventListener) {
            window.speechSynthesis.removeEventListener("voiceschanged", onChanged);
          }
        } catch (e) {}
        resolve(pickEnglishVoice(lang));
      }
      function onChanged() {
        if (pickEnglishVoice(lang)) finish();
      }
      const t = setTimeout(finish, maxWaitMs || 350);
      try {
        if (window.speechSynthesis.addEventListener) {
          window.speechSynthesis.addEventListener("voiceschanged", onChanged);
        }
      } catch (e) {}
    });
  }

  function stopEnglish(skipStoppers) {
    enPlayToken++;
    if (enAudioEl) {
      enAudioEl.onloadedmetadata = null;
      enAudioEl.onplaying = null;
      enAudioEl.onended = null;
      enAudioEl.onerror = null;
      try {
        enAudioEl.pause();
        enAudioEl.removeAttribute("src");
        enAudioEl.load();
      } catch (e) {}
    }
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    if (!skipStoppers) {
      stopAllAudio(stopEnglish);
    }
  }

  function playEnAudioUrl(url, rate, token, tierName, lang, cleanText, timeoutMs) {
    return new Promise((resolve, reject) => {
      if (token !== enPlayToken) return resolve(false);
      if (!enAudioEl) {
        enAudioEl = new Audio();
        enAudioEl.preload = "auto";
      }
      const audio = enAudioEl;
      let settled = false;
      const safeRate = Math.max(0.6, Math.min(1.5, Number(rate) || 1.0));
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          cleanup();
          reject(new Error("en_audio_timeout"));
        }
      }, timeoutMs || 3500);

      function cleanup() {
        clearTimeout(timer);
        audio.onloadedmetadata = null;
        audio.onplaying = null;
        audio.onended = null;
        audio.onerror = null;
      }

      audio.onloadedmetadata = () => {
        try { audio.playbackRate = safeRate; } catch (e) {}
      };
      audio.onplaying = () => {
        clearTimeout(timer);
        if (token !== enPlayToken) {
          try { audio.pause(); } catch (e) {}
          if (!settled) {
            settled = true;
            cleanup();
            resolve(false);
          }
          return;
        }
        try { audio.playbackRate = safeRate; } catch (e) {}
        enLastDebug = { tier: tierName, url, lang, text: cleanText, error: "" };
      };
      audio.onended = () => {
        if (settled) return;
        settled = true;
        enLastDebug = { tier: tierName, url, lang, text: cleanText, error: "" };
        cleanup();
        resolve(true);
      };
      audio.onerror = () => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error("en_audio_error"));
      };

      try {
        audio.pause();
        audio.defaultPlaybackRate = safeRate;
        audio.src = url;
        audio.playbackRate = safeRate;
        const p = audio.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            if (token !== enPlayToken) {
              try { audio.pause(); } catch (e) {}
              if (!settled) {
                settled = true;
                cleanup();
                resolve(false);
              }
            }
          }, (err) => {
            if (settled) return;
            settled = true;
            cleanup();
            reject(err || new Error("en_audio_rejected"));
          });
        }
      } catch (err) {
        if (!settled) {
          settled = true;
          cleanup();
          reject(err);
        }
      }
    });
  }

  async function speakEnglish(text, opts) {
    const o = opts || {};
    const clean = cleanEnglishForSpeech(text);
    const lang = normalizeEnglishLang(o.lang || getPreferredEnglishAccent());
    const rate = Math.max(0.6, Math.min(1.5, Number(o.rate) || getPreferredSpeechRate()));
    const audioUrl = String(o.audioUrl || "").trim();
    const fallbackAudioUrl = String(o.fallbackAudioUrl || "").trim();
    const isPrivateUrl = (u) => Boolean(u) && (u.includes("/ai_services/tts") || u.includes("study4.com/login"));
    const isPrivateTts = isPrivateUrl(audioUrl);
    const isOffline = typeof navigator !== "undefined" && navigator.onLine === false;
    const mediaTimeoutMs = isOffline ? 2000 : 3800;

    if (!clean && (!audioUrl || isPrivateTts)) return false;

    stopEnglish();
    const myToken = enPlayToken;
    if (typeof o.onStart === "function") {
      try { o.onStart(); } catch (e) {}
    }

    const candidates = [];
    if (audioUrl && !isPrivateTts) {
      candidates.push(["direct_media", audioUrl, mediaTimeoutMs]);
    }
    if (fallbackAudioUrl && fallbackAudioUrl !== audioUrl && !isPrivateUrl(fallbackAudioUrl)) {
      candidates.push(["direct_media_fallback", fallbackAudioUrl, mediaTimeoutMs]);
    }
    if (clean && !isOffline && o.preferNeural !== false) {
      // 1) Từ đơn tiếng Anh: dùng Oxford/Google Studio Dictionary MP3 (gstatic, CORP: cross-origin, hoạt động mọi Referer)
      if (/^[a-z]{2,28}$/i.test(clean)) {
        const wLow = clean.toLowerCase();
        const accentCode = lang === "en-US" ? "us" : "gb";
        candidates.push([
          "gstatic_dict",
          `https://ssl.gstatic.com/dictionary/static/sounds/20200429/${encodeURIComponent(wLow)}--_${accentCode}_1.mp3`,
          3000
        ]);
      }
      // 2) Chỉ gọi Google Translate TTS nếu trang đã khai báo meta referrer=no-referrer (tránh lỗi 404/ORB khi có Referer)
      const hasNoReferrer = !!(
        typeof document !== "undefined" &&
        typeof document.querySelector === "function" &&
        document.querySelector('meta[name="referrer"][content="no-referrer"]')
      );
      if (hasNoReferrer && clean.length <= 140) {
        const enc = encodeURIComponent(clean);
        const gLang = lang === "en-GB" ? "en-GB" : (lang === "en-AU" ? "en-AU" : "en-US");
        candidates.push(["gtts_en", `https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=${gLang}&q=${enc}`, 3600]);
      }
    }

    for (const [tier, url, timeoutMs] of candidates) {
      if (myToken !== enPlayToken) return false;
      try {
        const ok = await playEnAudioUrl(url, rate, myToken, tier, lang, clean, timeoutMs);
        if (ok) {
          hideEnOfflineAudioHint();
          if (myToken === enPlayToken && typeof o.onEnd === "function") {
            try { o.onEnd(); } catch (e) {}
          }
          return true;
        }
      } catch (e) {
        enLastDebug.error = `${tier}:${e && e.message ? e.message : "fail"}`;
      }
    }

    const notifyOfflineFailure = () => {
      if (myToken === enPlayToken && isOffline && o.notifyOffline !== false && !enOfflineHintShown) {
        enOfflineHintShown = true;
        showEnOfflineAudioHint();
      }
    };

    if (myToken !== enPlayToken || !clean || !("speechSynthesis" in window) || typeof window.SpeechSynthesisUtterance !== "function") {
      notifyOfflineFailure();
      if (myToken === enPlayToken && typeof o.onEnd === "function") {
        try { o.onEnd(); } catch (e) {}
      }
      return false;
    }

    const voice = await resolveEnglishVoiceAsync(lang, 350);
    if (myToken !== enPlayToken) return false;
    const allVoices = typeof window.speechSynthesis.getVoices === "function" ? (window.speechSynthesis.getVoices() || []) : [];
    if (isOffline && !voice && allVoices.length === 0) {
      enLastDebug.error = "offline_no_en_voice";
      notifyOfflineFailure();
      if (typeof o.onEnd === "function") {
        try { o.onEnd(); } catch (e) {}
      }
      return false;
    }

    return new Promise((resolve) => {
      try {
        window.speechSynthesis.cancel();
        const u = new window.SpeechSynthesisUtterance(clean);
        if (voice) {
          u.voice = voice;
          u.lang = voice.lang || lang;
        } else {
          u.lang = lang;
        }
        u.rate = rate;
        let done = false;
        let startTimer = null;
        function finish(ok) {
          if (done) return;
          done = true;
          if (startTimer) {
            clearTimeout(startTimer);
            startTimer = null;
          }
          if (ok) {
            enLastDebug = { tier: "webspeech_en", url: voice ? voice.name : lang, lang: u.lang, text: clean, error: "" };
            hideEnOfflineAudioHint();
          } else {
            notifyOfflineFailure();
          }
          if (myToken === enPlayToken && typeof o.onEnd === "function") {
            try { o.onEnd(); } catch (e) {}
          }
          resolve(ok);
        }
        startTimer = setTimeout(() => {
          if (!done && !window.speechSynthesis.speaking) finish(false);
        }, 1500);
        u.onstart = () => {
          if (startTimer) {
            clearTimeout(startTimer);
            startTimer = null;
          }
        };
        u.onend = () => finish(true);
        u.onerror = () => finish(false);
        window.speechSynthesis.speak(u);
      } catch (e) {
        notifyOfflineFailure();
        if (typeof o.onEnd === "function") {
          try { o.onEnd(); } catch (err) {}
        }
        resolve(false);
      }
    });
  }

  function keepDialogFocus(dialog, initialFocus, returnFocus) {
    if (!dialog) return function () {};
    const previous = returnFocus || document.activeElement;
    const focusable = () => [...dialog.querySelectorAll(
      'a[href], button, textarea, select, input, summary, [tabindex]'
    )].filter(el => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length && !el.closest('[inert]'));
    function moveFocus(event) {
      if (event.key !== 'Tab') return;
      const nodes = focusable();
      const first = nodes[0] || dialog;
      const last = nodes[nodes.length - 1] || first;
      const active = document.activeElement;
      if (!dialog.contains(active) || (event.shiftKey ? active === first : active === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    }
    dialog.tabIndex = -1;
    document.addEventListener('keydown', moveFocus, true);
    (initialFocus || focusable()[0] || dialog).focus({ preventScroll: true });
    return function () {
      document.removeEventListener('keydown', moveFocus, true);
      if (previous && previous.isConnected && typeof previous.focus === 'function') previous.focus({ preventScroll: true });
    };
  }

  function inferCourseFromPath() {
    const match = location.pathname.match(/\/(hsk|toeic|ielts|library|tedtalks|settings)(?:\/|$)/i);
    return match ? match[1].toLowerCase() : '';
  }

  function getUiSiteRoot() {
    const s = document.querySelector('script[src*="s4-ui.js"]');
    if (s && s.src) return new URL('../', s.src).href;
    const path = location.pathname.match(/\/(?:hsk|toeic|ielts|library|tedtalks|settings)\/(.*)$/i);
    return path ? '../'.repeat(path[1].split('/').length) : './';
  }

  let dictLoadPromise = null;
  function ensureDictLoaded() {
    if (window.S4Dict && typeof window.S4Dict.openContext === 'function') {
      return Promise.resolve(window.S4Dict);
    }
    if (!dictLoadPromise) {
      dictLoadPromise = new Promise(resolve => {
        const script = document.createElement('script');
        script.src = getUiSiteRoot() + 'assets/s4-word-dict.js?v=5';
        script.onload = script.onerror = () => resolve(window.S4Dict || null);
        document.head.appendChild(script);
      });
    }
    return dictLoadPromise;
  }

  function detectSelectionLang(text) {
    text = text.trim();
    if (text.length < 2 || text.length > 600) return { ok: false };
    if (/[\u4e00-\u9fff]/.test(text)) return { ok: true, lang: 'zh' };
    if (/[A-Za-z]{2,}/.test(text)) {
      const accents = text.match(/[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/gi);
      if ((accents || []).length / text.length <= 0.04) return { ok: true, lang: 'en' };
    }
    return { ok: false };
  }

  function selectionElement(sel) {
    const node = sel.anchorNode;
    return node && (node.nodeType === 1 ? node : node.parentElement);
  }

  function extractSelectionContext(sel, selectedText) {
    const element = selectionElement(sel);
    const block = element && element.closest('li, p, td, blockquote, .ex-item, .example-item, .sub-line, .passage-p, .voc-ex, .lp-r-para, div');
    if (!block) return selectedText;
    const text = block.textContent;
    if (text.length > 2500) return selectedText;
    const range = sel.getRangeAt(0);
    if (!block.contains(range.startContainer) || !block.contains(range.endContainer)) return selectedText;
    // Measure from the range start so repeated words and backward selections use the right sentence.
    const prefix = document.createRange();
    prefix.selectNodeContents(block);
    prefix.setEnd(range.startContainer, range.startOffset);
    const start = text.indexOf(selectedText, prefix.toString().length);
    if (start < 0) return selectedText;
    const boundary = /[.!?。！？\n]/;
    let left = start;
    let right = start + selectedText.length;
    while (left > 0 && !boundary.test(text[left - 1])) left--;
    if (!boundary.test(text[right - 1])) {
      while (right < text.length && !boundary.test(text[right])) right++;
      if (right < text.length) right++;
    }
    const sentence = text.slice(left, right).trim().replace(/^•\s*/, '').slice(0, 500);
    return sentence.includes(selectedText) ? sentence : selectedText;
  }

  function isTouchSelectionEnv() {
    return Boolean(window.AndroidBridge || window.AndroidUpdater)
      || Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches)
      || ((navigator.maxTouchPoints || 0) > 0 && window.innerWidth <= 1024);
  }

  function getVisualKeyboardInset() {
    const viewport = window.visualViewport;
    return viewport ? Math.max(0, Math.round(window.innerHeight - (viewport.height + viewport.offsetTop))) : 0;
  }

  function clearActiveSelection() {
    try {
      const s = window.getSelection && window.getSelection();
      if (s && !s.isCollapsed) s.removeAllRanges();
    } catch (error) {}
  }

  async function copyTextSafely(text) {
    const toast = window.S4UI.toast;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        toast('success', 'Đã sao chép.');
        return;
      }
    } catch (error) {}

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.readOnly = true;
    textarea.style.cssText = 'position: fixed; top: 0; left: 0; opacity: 0; font-size: 16px;';
    getMountHost().appendChild(textarea);
    let copied = false;
    try {
      textarea.select();
      textarea.setSelectionRange(0, text.length);
      copied = document.execCommand('copy');
    } catch (error) {
    } finally {
      textarea.remove();
    }
    toast(copied ? 'success' : 'warn', copied ? 'Đã sao chép.' : 'Không sao chép được.');
  }

  let pill = null;

  function getSelectionDockRect() {
    return pill?.classList.contains('is-open') && pill.classList.contains('is-dock')
      ? pill.getBoundingClientRect()
      : null;
  }

  function initSelectionPill() {
    const excluded = 'input, textarea, select, [contenteditable="true"], #lpDictBackdrop, #lpSelectPill, #s4GlobalSearchOverlay, #lpTacticsBackdrop';
    let state, timer;
    let lastPillPosition = '';

    function emitPillChange(open) {
      const dock = Boolean(open && pill.classList.contains('is-dock'));
      let position = '';
      if (open) {
        const { left, top, width, height } = pill.getBoundingClientRect();
        position = [dock, ...[left, top, width, height].map(Math.round)].join(',');
      }
      if (position === lastPillPosition) return;
      lastPillPosition = position;
      window.dispatchEvent(new CustomEvent('lp-select-pill-change', { detail: { open: !!open, dock } }));
    }

    function hide() {
      clearTimeout(timer);
      state = null;
      if (pill?.classList.contains('is-open')) {
        pill.classList.remove('is-open');
        emitPillChange(false);
      }
    }

    function activate(event) {
      const button = event.target.closest('[data-pill-act]');
      if (!button || !state) return;
      const { text, ctx, lang, course } = state;
      const action = button.dataset.pillAct;
      if (action === 'copy') copyTextSafely(text);
      clearActiveSelection();
      hide();
      if (action === 'copy') return;
      if (action === 'speak') {
        if (lang === 'en') window.S4UI.speakEnglish(text, { lang: 'en-US' });
        else if (window.HskTTS && typeof window.HskTTS.speak === 'function') {
          window.HskTTS.speak(text, { lang: 'zh-CN' });
        } else if (window.speechSynthesis) {
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = 'zh-CN';
          window.speechSynthesis.cancel();
          window.speechSynthesis.speak(utterance);
        }
        return;
      }
      const method = action === 'word' ? 'open' : 'openContext';
      ensureDictLoaded().then(dict => {
        if (dict && typeof dict[method] === 'function') {
          dict[method](text, { contextSentence: ctx, lang, course, source: 'selection' });
        }
      });
    }

    function createPill() {
      const toolbar = document.createElement('div');
      toolbar.id = 'lpSelectPill';
      toolbar.className = 'lp-select-pill';
      toolbar.setAttribute('role', 'toolbar');
      toolbar.setAttribute('aria-label', 'Dịch & Tra cứu nhanh');
      toolbar.innerHTML = `<button type="button" class="lp-select-pill-btn" data-pill-act="context">${icon('reading', 15)} Dịch ngữ cảnh</button>
        <button type="button" class="lp-select-pill-btn" data-pill-act="word">${icon('search', 15)} Tra gốc từ</button>
        <span class="lp-select-pill-sep" aria-hidden="true"></span>
        <button type="button" class="lp-select-pill-btn" data-pill-act="speak">${icon('volume', 15)} Nghe</button>
        <button type="button" class="lp-select-pill-btn" data-pill-act="copy" aria-label="Sao chép">${icon('copy', 14)} Chép</button>`;
      toolbar.addEventListener('mousedown', e => e.preventDefault());
      let tapStart;
      toolbar.addEventListener('touchstart', e => {
        tapStart = e.touches.length === 1 ? e.changedTouches[0] : null;
        // Let the browser pan the dock when its buttons overflow.
        if (toolbar.scrollWidth <= toolbar.clientWidth) e.preventDefault();
      }, { passive: false });
      toolbar.addEventListener('touchmove', e => {
        const touch = e.changedTouches[0];
        if (tapStart && Math.hypot(touch.clientX - tapStart.clientX, touch.clientY - tapStart.clientY) > 10) {
          tapStart = null;
        }
      }, { passive: true });
      toolbar.addEventListener('touchcancel', () => { tapStart = null; });
      // Forward taps while preserving the selection and allowing horizontal scrolling.
      toolbar.addEventListener('touchend', e => {
        const touch = e.changedTouches[0];
        const button = e.target.closest('button');
        const isTap = tapStart && tapStart.identifier === touch.identifier && !e.touches.length;
        tapStart = null;
        if (isTap && button && button.contains(document.elementFromPoint(touch.clientX, touch.clientY))) {
          e.preventDefault();
          button.click();
        }
      }, { passive: false });
      toolbar.addEventListener('click', activate);
      return toolbar;
    }

    function refreshDockPosition() {
      if (!state || !pill.classList.contains('is-dock')) return;
      const bottomPx = 14 + getVisualKeyboardInset();
      pill.style.bottom = 'calc(' + bottomPx + 'px + env(safe-area-inset-bottom, 0px))';
      emitPillChange(true);
    }

    function update() {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) return hide();
      if (document.activeElement?.closest('#lpSelectPill')) return;
      if (document.activeElement?.closest(excluded) || selectionElement(sel)?.closest(excluded)) return hide();
      const text = sel.toString().trim();
      const { ok, lang } = detectSelectionLang(text);
      if (!ok) return hide();
      const rect = sel.getRangeAt(0).getBoundingClientRect();
      state = { text, ctx: extractSelectionContext(sel, text), lang, course: inferCourseFromPath() };
      if (!pill) pill = createPill();
      const host = getMountHost();
      if (pill.parentNode !== host) host.appendChild(pill);
      const shortWord = lang === 'zh' ? text.length <= 4 : text.length <= 36 && text.split(/\s+/).length <= 3;
      const dock = isTouchSelectionEnv();
      pill.querySelector('[data-pill-act="word"]').hidden = !shortWord;
      pill.querySelector('[data-pill-act="copy"]').hidden = !dock;
      pill.classList.toggle('is-dock', dock);
      pill.classList.add('is-open');
      if (dock) {
        pill.style.left = '';
        pill.style.top = '';
        refreshDockPosition();
        return;
      }

      pill.style.bottom = '';
      const { width, height } = pill.getBoundingClientRect();
      const center = rect.left + (rect.width - width) / 2;
      const left = Math.max(8, Math.min(center, document.documentElement.clientWidth - width - 8));
      const above = rect.top - height - 8;
      const below = rect.bottom + 8;
      const maxTop = window.innerHeight - height - 8;
      let top = Math.max(8, Math.min(above >= 8 ? above : below, maxTop));
      for (const popup of document.querySelectorAll('.s4-cbt-hl-popup, #cbtHlPopover')) {
        if (!popup.offsetWidth || !popup.offsetHeight) continue;
        const hlRect = popup.getBoundingClientRect();
        if (left >= hlRect.right || left + width <= hlRect.left || top >= hlRect.bottom || top + height <= hlRect.top) continue;
        if (below <= maxTop && (below >= hlRect.bottom || below + height <= hlRect.top)) {
          top = below;
        } else {
          top = Math.max(8, hlRect.top - height - 6);
          if (top + height > hlRect.top && hlRect.bottom + 6 <= maxTop) top = hlRect.bottom + 6;
        }
      }
      pill.style.left = left + 'px';
      pill.style.top = top + 'px';
      emitPillChange(true);
    }

    function schedule(event) {
      if (event.key === 'Escape' || pill?.contains(event.target)) return;
      clearTimeout(timer);
      timer = setTimeout(update, 180);
    }

    ['mouseup', 'touchend', 'keyup', 'selectionchange'].forEach(type => document.addEventListener(type, schedule));
    window.addEventListener('scroll', event => {
      if (isTouchSelectionEnv()) schedule(event);
      else hide();
    }, true);
    window.visualViewport?.addEventListener('resize', refreshDockPosition);
    window.visualViewport?.addEventListener('scroll', refreshDockPosition);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
    document.addEventListener('click', e => {
      if (state && !pill.contains(e.target) && window.getSelection()?.isCollapsed) hide();
    });
  }

  const searchScriptHref = document.currentScript && new URL('s4-global-search.js?v=10', document.currentScript.src).href;
  let searchScript;
  function openGlobalSearch() {
    if (window.openGlobalSearchModal) {
      window.openGlobalSearchModal();
      return;
    }
    if (!searchScriptHref || searchScript) return;
    searchScript = document.createElement('script');
    searchScript.src = searchScriptHref;
    searchScript.onload = () => { if (window.openGlobalSearchModal) window.openGlobalSearchModal(); };
    searchScript.onerror = () => {
      searchScript.remove();
      searchScript = null;
      toast('warn', 'Chưa mở được tra cứu. Hãy thử lại.');
    };
    document.head.appendChild(searchScript);
  }

  document.addEventListener('keydown', function (event) {
    if (window.openGlobalSearchModal || event.isComposing || document.querySelector('#lpDisclaimerModal')) return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openGlobalSearch();
    }
  });

  window.addEventListener('pageshow', function (event) {
    try {
      const raw = sessionStorage.getItem(GLOBAL_SEARCH_STATE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || !saved.returnUrl) return;
      const isBackNav = Boolean(event.persisted) || performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
      if (!isBackNav && !saved.reopenOnReturn) return;
      if (normalizeSearchReturnKey(saved.returnUrl) !== normalizeSearchReturnKey(location.href)) return;
      saved.returnUrl = '';
      saved.reopenOnReturn = false;
      sessionStorage.setItem(GLOBAL_SEARCH_STATE_KEY, JSON.stringify(saved));
      openGlobalSearch();
    } catch (error) {}
  });

  let tacticsReleaseFocus = null;
  let tacticsEscBound = false;
  let activeTacticsConfig = null;
  let activeTacticsTab = '';

  function closeTacticsModal() {
    const bd = document.getElementById('lpTacticsBackdrop');
    if (bd) bd.classList.remove('open');
    document.body.style.overflow = '';
    if (tacticsReleaseFocus) {
      try { tacticsReleaseFocus(); } catch (e) {}
      tacticsReleaseFocus = null;
    }
    notifyBackState();
  }

  function renderTacticsModalBody(tabId) {
    const bd = document.getElementById('lpTacticsBackdrop');
    if (!bd || !activeTacticsConfig) return;
    const tabs = Array.isArray(activeTacticsConfig.tabs) ? activeTacticsConfig.tabs : [];
    const cur = tabs.find(t => t.id === tabId) || tabs[0];
    if (!cur) return;
    activeTacticsTab = cur.id;

    const tabsEl = bd.querySelector('#lpTacticsTabs');
    const bodyEl = bd.querySelector('#lpTacticsBody');
    if (tabsEl) {
      tabsEl.innerHTML = tabs.map(t =>
        `<button type="button" class="lp-tk-tab${t.id === cur.id ? ' active' : ''}" data-tk-tab="${escapeHtml(t.id)}">${escapeHtml(t.label)}</button>`
      ).join('');
      tabsEl.querySelectorAll('.lp-tk-tab').forEach(btn => {
        btn.addEventListener('click', () => renderTacticsModalBody(btn.getAttribute('data-tk-tab')));
      });
    }
    if (!bodyEl) return;

    const parts = [];
    if (cur.summary) {
      parts.push(`<p class="lp-tk-summary">${escapeHtml(cur.summary)}</p>`);
    }
    if (Array.isArray(cur.cards) && cur.cards.length) {
      const cardsHtml = cur.cards.map(c => {
        const rows = (c.items || []).map(it =>
          `<li>${it.label ? `<strong>${escapeHtml(it.label)}:</strong>` : ''}${escapeHtml(it.text || '')}</li>`
        ).join('');
        return `<article class="lp-tk-card">
          <div class="lp-tk-card-head">
            <h4>${escapeHtml(c.title || '')}</h4>
            ${c.badge ? `<span class="lp-tk-card-badge">${escapeHtml(c.badge)}</span>` : ''}
          </div>
          <ul class="lp-tk-list">${rows}</ul>
        </article>`;
      }).join('');
      parts.push(`<div class="lp-tk-grid">${cardsHtml}</div>`);
    }
    if (cur.table && Array.isArray(cur.table.headers) && Array.isArray(cur.table.rows)) {
      const ths = cur.table.headers.map(h => `<th>${escapeHtml(h)}</th>`).join('');
      const trs = cur.table.rows.map(r =>
        `<tr>${r.map((cell, ci) => ci === 0 ? `<td><strong>${escapeHtml(cell)}</strong></td>` : `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`
      ).join('');
      parts.push(`<div class="lp-tk-table-wrap">
        ${cur.table.title ? `<div class="lp-tk-table-title">${escapeHtml(cur.table.title)}</div>` : ''}
        <table class="lp-tk-table"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>
      </div>`);
    }
    if (Array.isArray(cur.checklist) && cur.checklist.length) {
      const checks = cur.checklist.map(txt =>
        `<label class="lp-tk-check"><input type="checkbox"><span>${escapeHtml(txt)}</span></label>`
      ).join('');
      parts.push(`<div class="lp-tk-checklist">${checks}</div>`);
    }
    bodyEl.innerHTML = parts.join('');
    bodyEl.scrollTop = 0;
  }

  function openTacticsModal(config, initialTabId) {
    if (!config || !Array.isArray(config.tabs) || !config.tabs.length) {
      toast('warn', 'Chưa nạp được dữ liệu Chiến thuật.');
      return;
    }
    if (activeTacticsConfig !== config) activeTacticsTab = '';
    activeTacticsConfig = config;
    let bd = document.getElementById('lpTacticsBackdrop');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'lpTacticsBackdrop';
      bd.className = 'lp-tk-backdrop';
      bd.innerHTML = `<div class="lp-tk-modal" role="dialog" aria-modal="true" aria-labelledby="lpTacticsTitle">
        <div class="lp-tk-head">
          <div>
            <div class="lp-tk-title-row">
              <h3 class="lp-tk-title" id="lpTacticsTitle"></h3>
              <span class="lp-tk-badge" id="lpTacticsBadge" style="display:none;"></span>
            </div>
            <p class="lp-tk-sub" id="lpTacticsSub"></p>
          </div>
          <button type="button" class="lp-tk-close" id="lpTacticsCloseBtn" aria-label="Đóng chiến thuật">${icon('close', 14)}<span>Đóng</span></button>
        </div>
        <div class="lp-tk-tabs" id="lpTacticsTabs" role="tablist"></div>
        <div class="lp-tk-body modal-scroll" id="lpTacticsBody"></div>
      </div>`;
      document.body.appendChild(bd);
      bd.addEventListener('click', (e) => {
        if (e.target === bd) closeTacticsModal();
      });
      const closeBtn = bd.querySelector('#lpTacticsCloseBtn');
      if (closeBtn) closeBtn.addEventListener('click', closeTacticsModal);
    }
    if (!tacticsEscBound) {
      tacticsEscBound = true;
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          const curBd = document.getElementById('lpTacticsBackdrop');
          if (curBd && curBd.classList.contains('open')) closeTacticsModal();
        }
      });
    }

    const titleEl = bd.querySelector('#lpTacticsTitle');
    const subEl = bd.querySelector('#lpTacticsSub');
    const badgeEl = bd.querySelector('#lpTacticsBadge');
    if (titleEl) titleEl.innerHTML = `${icon(config.accentIcon || 'lightbulb', 17)}<span>${escapeHtml(config.title || 'Chiến thuật')}</span>`;
    if (subEl) subEl.textContent = config.subtitle || '';
    if (badgeEl) {
      if (config.badge) {
        badgeEl.textContent = config.badge;
        badgeEl.style.display = 'inline-flex';
      } else {
        badgeEl.style.display = 'none';
      }
    }

    renderTacticsModalBody(initialTabId || activeTacticsTab || config.tabs[0].id);
    bd.classList.add('open');
    document.body.style.overflow = 'hidden';
    const dialogEl = bd.querySelector('.lp-tk-modal');
    const closeBtnEl = bd.querySelector('#lpTacticsCloseBtn');
    if (dialogEl) tacticsReleaseFocus = keepDialogFocus(dialogEl, closeBtnEl);
    notifyBackState();
  }

  const backHandlers = new Map();
  let backSequence = 0;
  let backTimer;
  const dialogSelector = '#s4UiModalHost .s4-ui-backdrop.open, .s4-ui-backdrop.open[data-lp-dialog]';

  function registerBackHandler(id, opts) {
    const entry = { ...opts, sequence: ++backSequence };
    backHandlers.set(id, entry);
    notifyBackState();
    return () => {
      if (backHandlers.get(id) === entry) unregisterBackHandler(id);
    };
  }
  registerBackHandler('s4-tactics-modal', {
    priority: 92,
    isOpen: () => Boolean(document.getElementById('lpTacticsBackdrop')?.classList.contains('open')),
    close: () => { closeTacticsModal(); return true; }
  });

  function unregisterBackHandler(id) {
    backHandlers.delete(id);
    notifyBackState();
  }

  function canHandleBack() {
    return Boolean(document.querySelector(dialogSelector)) ||
      Array.from(backHandlers.values()).some(handler => handler.isOpen() === true);
  }

  function handleBack() {
    const dialogs = document.querySelectorAll(dialogSelector);
    const dialog = dialogs[dialogs.length - 1];
    if (dialog) {
      if (dialog._lpBackCancel) dialog._lpBackCancel();
      else (dialog.querySelector('[data-act="cancel"]') || dialog.querySelector('[data-act="ok"]'))?.click();
      notifyBackState();
      return true;
    }
    const ordered = Array.from(backHandlers.values()).sort((a, b) =>
      b.priority - a.priority || b.sequence - a.sequence);
    for (const handler of ordered) {
      if (handler.isOpen() === true && handler.close() !== false) {
        notifyBackState();
        return true;
      }
    }
    return false;
  }

  function notifyBackState() {
    if (!window.AndroidBridge?.setWebCanHandleBack || window.top !== window.self) return;
    clearTimeout(backTimer);
    backTimer = setTimeout(() => {
      const canHandle = canHandleBack();
      const isPortalRoot = resolveParentUrl() === null;
      window.AndroidBridge.setWebCanHandleBack(canHandle, isPortalRoot && !canHandle);
    }, 25);
  }

  const BackStack = { registerBackHandler, unregisterBackHandler, canHandleBack, handleBack, notifyBackState };
  window.S4UI = {
    BackStack,
    ...BackStack,
    resolveParentUrl,
    navigateUp,
    resetNavTrail,
    bindUpNavigation,
    ensureDictLoaded: ensureDictLoaded,
    isTouchSelectionEnv,
    getSelectionDockRect,
    getVisualKeyboardInset,
    _testSelection: { detectSelectionLang, extractSelectionContext },
    keepDialogFocus: keepDialogFocus,
    openGlobalSearch: openGlobalSearch,
    openTacticsModal: openTacticsModal,
    closeTacticsModal: closeTacticsModal,
    icon: icon,
    renderThemeButton: renderThemeButton,
    initSmartBackButton: initSmartBackButton,
    toggleSidebar: toggleSidebar,
    ensureAuroraLayer: ensureAuroraLayer,
    toast: toast,
    alert: uiAlert,
    confirm: uiConfirm,
    prompt: uiPrompt,
    escapeHtml: escapeHtml,
    normalizeSearch: normalizeSearch,
    matchesSearch: matchesSearch,
    scoreSearch: scoreSearch,
    syncSearchClear: syncSearchClear,
    bindSearchBar: bindSearchBar,
    getMountHost: getMountHost,
    buildSearchBarHtml: buildSearchBarHtml,
    formatTimer: formatTimer,
    renderStepBadge: renderStepBadge,
    renderSpeakingRecorderHtml: renderSpeakingRecorderHtml,
    cleanEnglishForSpeech: cleanEnglishForSpeech,
    getPreferredEnglishAccent: getPreferredEnglishAccent,
    setPreferredEnglishAccent: setPreferredEnglishAccent,
    getPreferredSpeechRate: getPreferredSpeechRate,
    setPreferredSpeechRate: setPreferredSpeechRate,
    pickEnglishVoice: pickEnglishVoice,
    speakEnglish: speakEnglish,
    stopEnglish: stopEnglish,
    registerAudioStopper: registerAudioStopper,
    stopAllAudio: stopAllAudio,
    hideOfflineAudioHint: hideEnOfflineAudioHint,
    getLastEnglishDebug: () => Object.assign({}, enLastDebug)
  };
  window.__lpCanHandleBack = () => window.S4UI.canHandleBack();
  window.__lpHandleBack = () => window.S4UI.handleBack();

  function initMobileExamButtonSync() {
    const btn = document.getElementById('lpMobileExamButton');
    const tab = document.querySelector('.top-switch .lp-exam-tab');
    if (!btn || !tab) return;

    function sync() {
      const isActive = tab.classList.contains('active');
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      btn.disabled = Boolean(tab.disabled);
      const label = tab.textContent.replace(/\s+/g, ' ').trim();
      if (label) btn.textContent = label;
    }

    sync();
    new MutationObserver(sync).observe(tab, {
      attributes: true,
      attributeFilter: ['class', 'disabled'],
      childList: true,
      subtree: true,
      characterData: true
    });
  }

  function initBackSync() {
    syncNavTrail();
    document.querySelectorAll('#lpBackBtn, .lp-back-pill, .rm-back-pill, #btnBackHome, a.back-btn').forEach(bindUpNavigation);
    ["hashchange", "popstate", "pageshow"].forEach(event => window.addEventListener(event, syncNavTrail));

    // All lesson drawers use one of these two body classes and a clickable backdrop.
    const drawerBackdrop = document.querySelector("#sidebarBackdrop, .drawer-backdrop");
    if (drawerBackdrop) registerBackHandler("lp-lesson-drawer", {
      priority: 60,
      isOpen: () => document.body.classList.contains("sidebar-open") || document.body.classList.contains("drawer-open"),
      close: () => drawerBackdrop.click()
    });
    registerBackHandler("lp-hierarchical-up", {
      priority: 5,
      isOpen: () => Boolean(window.AndroidBridge?.setWebCanHandleBack) && Boolean(resolveParentUrl()),
      close: () => {
        const parent = resolveParentUrl();
        return parent ? navigateUp(parent) : false;
      }
    });
    if (window.AndroidBridge?.setWebCanHandleBack) {
      let mutationTimer;
      new MutationObserver(() => {
        clearTimeout(mutationTimer);
        mutationTimer = setTimeout(notifyBackState, 60);
      }).observe(document.body, { childList: true, attributes: true, attributeFilter: ["class"] });
      ["hashchange", "popstate", "pageshow"].forEach(event => window.addEventListener(event, notifyBackState));
      notifyBackState();
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initBackSync, { once: true });
  else initBackSync();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMobileExamButtonSync, { once: true });
    document.addEventListener('DOMContentLoaded', initSelectionPill, { once: true });
  } else {
    initMobileExamButtonSync();
    initSelectionPill();
  }
})();
