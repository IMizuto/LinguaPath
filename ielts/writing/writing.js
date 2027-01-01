/**
 * LinguaPath IELTS Writing Studio - Multi-Mode Controller (v2.0)
 * Quản lý 5 chế độ học tập chuyên sâu:
 * 1. Sample Essay & Song ngữ
 * 2. Luyện viết câu (Word Unscramble)
 * 3. Luyện từ vựng
 * 4. Luyện tập ngữ pháp (Grammar Practice)
 * 5. Phòng viết cả bài (Full Essay Studio)
 */

(function (global) {
  'use strict';

  const STORAGE_KEY_DONE = 's4_writing_done';
  const STORAGE_KEY_LAST = 's4_writing_last_v1';
  const STORAGE_KEY_ESSAYS = 's4_writing_essays_v1';
  const STORAGE_KEY_SUBMISSIONS = 'lp_submissions_history';
  const STORAGE_KEY_FREE_DRAFT = 'lp_writing_free_drafts_v2';
  const STORAGE_KEY_LEGACY_FREE_DRAFT = 'lp_writing_free_draft_v1';
  const FREE_CHART_DB_NAME = 'lp_writing_custom_charts_v1';
  const FREE_CHART_STORE_NAME = 'charts';
  const FREE_DRAFT_CHART_KEY = '__draft_chart__';

  // State
  let currentUnitId = 'u_3';
  let activeLesson = null;
  let allLessons = [];
  let currentLessonMode = 'sample'; // 'sample' | 'write' | 'vocab' | 'grammar' | 'essay'
  let showSampleMeaning = true;
  let showSampleRoles = false;
  let currentWriteIndex = 0;
  let currentActiveSubId = null;

  // Chấm bài tự do (Task 1 + Task 2) State
  let freeTaskType = 'task1'; // 'task1' | 'task2'
  let freeChartCurrentDataUrl = '';
  let freeChartBytes = 0;
  let freeSaveTimeout = null;
  let isSubmittingFreeEssay = false;
  const freeChartDataUrlMap = Object.create(null);

  // Practice Zone Full Exam State
  let currentPzTask = 'task1'; // 'task1' | 'task2'
  let pzTimerInterval = null;
  let pzTimerSecondsLeft = 3600; // 60 phút
  let isPzTimerRunning = false;
  let currentReviewPzTask = 'task1';

  // Practice Zone 3-Tier Hint State (MẶC ĐỊNH TẮT 100% KHI MỞ ĐỀ & TỰ RESET KHI ĐỔI ĐỀ)
  let pzHintEnabled = false;
  let pzHintActiveTab = 'offline'; // 'tier1' | 'offline' | 'checklist' | 'ai'
  let pzHintSelectedTopicId = '';
  let lastPzHintContextKey = '';
  let pzHintAiBusy = false;
  let pzHintTier1Loading = false;
  const pzHintAiCache = {};
  let pzHintSampleBusy = false;
  let pzHintSampleError = '';
  let pzHintSampleKey = '';
  let pzHintSampleShowVi = true;
  let pzHintSampleSavedIdx = new Set();
  const PZ_GEMINI_KEY_STORAGE = 'lp_speaking_gemini_key_v1';
  const PZ_GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-3.5-flash-lite'];

  // Practice Zone Candidate Lobby State
  let lobbySelectedMode = 'both'; // 'both' | 'task1' | 'task2'
  let lobbySelectedTimer = 60; // 60 | 40 | 20 | 0
  let lobbySelectedFont = 'cbt-font-std'; // 'cbt-font-std' | 'cbt-font-lg' | 'cbt-font-xl'

  // Study4 Practice Zone 1,183-Prompt Lazy Bank & UI State
  let writingPzLoading = false;
  const writingPzCallbacks = [];
  let sidebarPzFilter = 'all'; // 'all' | 'full' | 'task1' | 'task2'
  let sidebarPzLimit = 30;
  let pickerState = {
    tab: 'all',       // 'all' | 'full' | 'task1' | 'task2'
    series: 'ALL',    // 'ALL' | 'actual_tests' | 'sample_pack' | 'sample_test' | 'recent_actual' | 'bc_ielts'
    query: '',
    onlySample: false,
    page: 1,
    pageSize: 24
  };

  // Timer & Autosave
  let timerInterval = null;
  let timerSecondsLeft = 1200;
  let isTimerRunning = false;
  let autoSaveTimeout = null;
  let isAllFoldersCollapsed = false;

  const W_SVG = {
    chart: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
    lightbulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    video: '<polygon points="6 3 20 12 6 21 6 3"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    sparkles: '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    file: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/>',
    folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    shuffle: '<polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/>',
    maximize: '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
    minimize: '<path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/>',
    volume: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    archive: '<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
    calendar: '<rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    pin: '<line x1="12" y1="17" x2="12" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/>',
    tag: '<path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/>',
    arrowDown: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'
  };

  function wIcon(name, size) {
    const s = size || 14;
    if (global.S4UI && typeof global.S4UI.icon === 'function' && !W_SVG[name]) {
      return global.S4UI.icon(name, s);
    }
    const body = W_SVG[name];
    if (body) {
      return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;flex-shrink:0;" aria-hidden="true">${body}</svg>`;
    }
    if (global.S4UI && typeof global.S4UI.icon === 'function') {
      return global.S4UI.icon(name, s);
    }
    return '';
  }

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escJsAttr(str) {
    return escHtml(
      String(str == null ? '' : str)
        .replace(/\\/g, '\\\\')
        .replace(/\r?\n/g, ' ')
        .replace(/'/g, "\\'")
    );
  }

  function formatPlainTextToHtml(text) {
    return escHtml(text)
      .replace(/\n{2,}/g, '<br><br>')
      .replace(/\n/g, '<br>');
  }

  const WRITING_AI_DISCLAIMER_TEXT = 'Điểm do AI ước lượng theo bảng mô tả band công khai của IELTS (2023+), chỉ mang tính tham khảo tự luyện. Bốn tiêu chí chấm theo thang 1–9; Band bài viết là trung bình bốn tiêu chí, làm tròn xuống nửa band gần nhất (0.5). Với Full Test, điểm tổng hợp tính theo trọng số 1/3 Task 1 + 2/3 Task 2 trên điểm tiêu chí gốc, làm tròn xuống nửa band.';

  function formatBandCriterion(val) {
    const n = Number(val);
    if (!isFinite(n) || n <= 0) return '--';
    return Math.abs(n - Math.round(n)) < 0.05 ? String(Math.round(n)) : n.toFixed(1);
  }

  function formatBandOverall(val) {
    const n = Number(val);
    if (!isFinite(n) || n <= 0) return '--';
    return n.toFixed(1);
  }

  function renderPzPromptHtml(taskData, fallbackText) {
    if (taskData && taskData.promptHtml && taskData.promptHtml.trim()) {
      return taskData.promptHtml;
    }
    const raw = (taskData && taskData.prompt && taskData.prompt !== 'undefined' && taskData.prompt.trim())
      ? taskData.prompt.trim()
      : '';
    if (raw) return formatPlainTextToHtml(raw);
    const hasImgs = !!(taskData && taskData.taskId !== 'task2' && Array.isArray(taskData.images) && taskData.images.length > 0);
    if (hasImgs) {
      return '<em>(Quan sát câu hỏi và dữ liệu biểu đồ trực tiếp trong hình đề thi bên dưới. Viết tối thiểu 150 từ.)</em>';
    }
    return escHtml(fallbackText || 'Đang cập nhật đề bài...');
  }

  function renderChartImagesHtml(images, imgClass, altText) {
    const list = Array.isArray(images) ? images.filter(Boolean) : [];
    if (list.length === 0) return '';
    return list.map((src, idx) => {
      const safeSrc = escHtml(src);
      const label = list.length > 1 ? ` (Hình ${idx + 1}/${list.length})` : '';
      return `
        <img src="${safeSrc}" alt="${escHtml(altText || 'Biểu đồ đề thi')}${label}" class="${imgClass || 'w-chart-img'}" onclick="window.openLightbox(this.getAttribute('src'))" onerror="this.alt='Không tải được ảnh biểu đồ từ nguồn ngoài — kiểm tra kết nối mạng';this.style.minHeight='64px';">
      `;
    }).join('');
  }

  const FreeChartStore = (function () {
    let dbPromise = null;
    function openDb() {
      if (dbPromise) return dbPromise;
      if (typeof indexedDB === 'undefined') {
        dbPromise = Promise.resolve(null);
        return dbPromise;
      }
      dbPromise = new Promise(resolve => {
        try {
          const req = indexedDB.open(FREE_CHART_DB_NAME, 1);
          req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(FREE_CHART_STORE_NAME)) {
              db.createObjectStore(FREE_CHART_STORE_NAME, { keyPath: 'id' });
            }
          };
          req.onsuccess = (e) => {
            const db = e.target.result;
            db.onversionchange = () => { try { db.close(); } catch (_) {} dbPromise = null; };
            resolve(db);
          };
          req.onerror = () => resolve(null);
        } catch (err) {
          resolve(null);
        }
      });
      return dbPromise;
    }

    return {
      async put(id, dataUrl) {
        const key = String(id || '').trim();
        const url = String(dataUrl || '').trim();
        if (!key || !url) return false;
        freeChartDataUrlMap[key] = url;
        const db = await openDb();
        if (!db) return true;
        return new Promise(resolve => {
          try {
            const tx = db.transaction(FREE_CHART_STORE_NAME, 'readwrite');
            tx.objectStore(FREE_CHART_STORE_NAME).put({ id: key, dataUrl: url, updatedAt: Date.now() });
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
          } catch (e) {
            resolve(false);
          }
        });
      },
      async get(id) {
        const key = String(id || '').trim();
        if (!key) return '';
        if (freeChartDataUrlMap[key]) return freeChartDataUrlMap[key];
        const db = await openDb();
        if (!db) return '';
        return new Promise(resolve => {
          try {
            const tx = db.transaction(FREE_CHART_STORE_NAME, 'readonly');
            const req = tx.objectStore(FREE_CHART_STORE_NAME).get(key);
            req.onsuccess = () => {
              const rec = req.result;
              const out = (rec && typeof rec.dataUrl === 'string') ? rec.dataUrl : '';
              if (out) freeChartDataUrlMap[key] = out;
              resolve(out);
            };
            req.onerror = () => resolve('');
          } catch (e) {
            resolve('');
          }
        });
      },
      async remove(id) {
        const key = String(id || '').trim();
        if (!key) return;
        delete freeChartDataUrlMap[key];
        const db = await openDb();
        if (!db) return;
        return new Promise(resolve => {
          try {
            const tx = db.transaction(FREE_CHART_STORE_NAME, 'readwrite');
            tx.objectStore(FREE_CHART_STORE_NAME).delete(key);
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
          } catch (e) {
            resolve();
          }
        });
      }
    };
  })();

  function ensureWritingPzLoaded(cb) {
    if (Array.isArray(global.__STUDY4_WRITING_PZ)) {
      if (cb) cb(global.__STUDY4_WRITING_PZ);
      return;
    }
    if (cb) writingPzCallbacks.push(cb);
    if (writingPzLoading) return;
    writingPzLoading = true;

    const s = document.createElement('script');
    s.src = 'data/writing_practice_zone.js?v=1';
    s.onload = () => {
      writingPzLoading = false;
      const loaded = Array.isArray(global.__STUDY4_WRITING_PZ) ? global.__STUDY4_WRITING_PZ : [];
      while (writingPzCallbacks.length > 0) {
        const fn = writingPzCallbacks.shift();
        try { if (fn) fn(loaded); } catch (e) { console.error('[WritingPZ]', e); }
      }
    };
    s.onerror = () => {
      writingPzLoading = false;
      while (writingPzCallbacks.length > 0) {
        const fn = writingPzCallbacks.shift();
        try { if (fn) fn([]); } catch (e) {}
      }
    };
    document.head.appendChild(s);
  }

  const writingUnitLoading = {};
  const writingUnitCallbacks = {};
  function ensureWritingUnitLoaded(unitId, cb) {
    if (!unitId || unitId === 'u_6') {
      if (cb) cb();
      return;
    }
    const existing = global.__LP_WRITING_CHUNKS && global.__LP_WRITING_CHUNKS[unitId];
    if (existing) {
      allLessons = WritingParser.hydrateUnit(unitId, existing);
      if (cb) cb();
      return;
    }
    if (!writingUnitCallbacks[unitId]) writingUnitCallbacks[unitId] = [];
    if (cb) writingUnitCallbacks[unitId].push(cb);
    if (writingUnitLoading[unitId]) return;
    writingUnitLoading[unitId] = true;

    const s = document.createElement('script');
    s.src = `data/writing_${unitId}.js?v=2`;
    s.onload = () => {
      writingUnitLoading[unitId] = false;
      const chunk = global.__LP_WRITING_CHUNKS && global.__LP_WRITING_CHUNKS[unitId];
      if (chunk) {
        allLessons = WritingParser.hydrateUnit(unitId, chunk);
      }
      const ok = Boolean(chunk);
      const list = writingUnitCallbacks[unitId] || [];
      writingUnitCallbacks[unitId] = [];
      while (list.length > 0) {
        const fn = list.shift();
        try { if (fn) fn(ok); } catch (e) { console.error('[WritingChunk]', e); }
      }
    };
    s.onerror = () => {
      writingUnitLoading[unitId] = false;
      const list = writingUnitCallbacks[unitId] || [];
      writingUnitCallbacks[unitId] = [];
      while (list.length > 0) {
        const fn = list.shift();
        try { if (fn) fn(false); } catch (e) {}
      }
    };
    document.head.appendChild(s);
  }

  // =========================================================================
  // 1. KHỞI TẠO
  // =========================================================================
  function init() {
    if (typeof WritingParser === 'undefined') {
      console.error('[WritingStudio] Chưa tìm thấy WritingParser!');
      return;
    }

    WritingParser.init();
    allLessons = WritingParser.getAllLessons();

    const urlParams = new URLSearchParams(window.location.search);
    const reqId = (urlParams.get('id') || '').trim();
    const reqUnit = (urlParams.get('unit') || '').trim();
    const reqPz = urlParams.get('pz') === '1' || urlParams.get('mode') === 'pz' || reqUnit === 'u_6';
    const lastId = reqId || (!reqUnit && !reqPz ? localStorage.getItem(STORAGE_KEY_LAST) : '');
    const isDeferredPzId = !!(lastId && (lastId.startsWith('writing_pz_part_') || lastId.startsWith('writing_pz_pair_')));
    if (lastId) {
      const found = WritingParser.getLessonById(lastId);
      if (found) {
        currentUnitId = (found.type === 'theory') ? 'theory' : found.unitId;
        activeLesson = found;
      } else if (isDeferredPzId) {
        currentUnitId = 'u_6';
        activeLesson = allLessons.find(l => l.unitId === 'u_6') || allLessons[0];
        ensureWritingPzLoaded(() => {
          const resolved = WritingParser.getLessonById(lastId);
          if (resolved && currentUnitId === 'u_6') {
            activeLesson = resolved;
            currentUnitId = 'u_6';
            setupTopSwitch();
            renderSidebar();
            loadLessonToStudio(resolved);
          }
        });
      }
    } else if (reqPz) {
      const pzFound = allLessons.find(l => l.unitId === 'u_6');
      if (pzFound) {
        currentUnitId = 'u_6';
        activeLesson = pzFound;
      }
    } else if (reqUnit) {
      const unitFound = (reqUnit === 'theory')
        ? allLessons.find(l => l.type === 'theory')
        : allLessons.find(l => l.unitId === reqUnit);
      if (unitFound) {
        currentUnitId = (unitFound.type === 'theory') ? 'theory' : unitFound.unitId;
        activeLesson = unitFound;
      }
    }

    if (!activeLesson && allLessons.length > 0) {
      activeLesson = allLessons.find(l => l.unitId === 'u_3') || allLessons[0];
    }

    setupWritingShellUi();
    setupTopSwitch();
    updateTopProgress();
    renderSidebar();
    renderLobbyHistory();
    const reqMode = (urlParams.get('mode') || '').trim();
    if (reqUnit === 'free' || reqMode === 'free') {
      global.switchWritingUnit('free');
    } else if (activeLesson) {
      loadLessonToStudio(activeLesson);
    }
  }

  function syncWritingDarkButton() {
    const btn = document.getElementById('btnWritingDark');
    if (!btn) return;
    const isDark = document.documentElement.classList.contains('dark');
    if (global.S4UI && typeof global.S4UI.renderThemeButton === 'function') {
      global.S4UI.renderThemeButton(btn, isDark);
    }
  }

  function handleWritingDarkToggle() {
    if (typeof global.toggleDarkModeOnly === 'function') {
      global.toggleDarkModeOnly();
    } else {
      const curD = localStorage.getItem('s4_vocab_dark');
      const nextDark = (curD === '0' || curD === 'false');
      localStorage.setItem('s4_vocab_dark', nextDark ? '1' : '0');
      document.documentElement.classList.toggle('dark', nextDark);
      if (document.body) document.body.classList.toggle('dark', nextDark);
      const mt = document.getElementById('metaThemeColor');
      if (mt) {
        const isGhibli = document.documentElement.classList.contains('theme-ghibli');
        mt.setAttribute('content', nextDark ? (isGhibli ? '#0d1813' : '#0b1120') : (isGhibli ? '#efe8d5' : '#eaf1fb'));
      }
    }
    syncWritingDarkButton();
  }

  function setupWritingShellUi() {
    if (global.S4UI && typeof global.S4UI.initSmartBackButton === 'function') {
      global.S4UI.initSmartBackButton({
        element: '#lpBackBtn',
        defaultUrl: '../index.html',
        defaultLabel: 'IELTS',
        roadmapUrl: '../roadmap/index.html',
        roadmapLabel: 'Lộ trình'
      });
    }
    const btnSidebar = document.getElementById('btnToggleSidebar');
    if (btnSidebar) {
      btnSidebar.addEventListener('click', () => global.toggleWritingSidebar && global.toggleWritingSidebar());
    }
    const btnDonate = document.getElementById('btnWritingDonate');
    if (btnDonate) {
      btnDonate.addEventListener('click', () => {
        if (global.S4Auth && typeof global.S4Auth.openDonateModal === 'function') {
          global.S4Auth.openDonateModal();
        }
      });
    }
    const btnDark = document.getElementById('btnWritingDark');
    if (btnDark) {
      btnDark.addEventListener('click', handleWritingDarkToggle);
      syncWritingDarkButton();
    }
  }

  // =========================================================================
  // 2. TOPBAR TOP-SWITCH
  // =========================================================================
  function setupTopSwitch() {
    const btns = document.querySelectorAll('#topSwitch .top-switch-btn');
    btns.forEach(btn => btn.classList.remove('active'));

    const btnIdMap = {
      'u_3': 'topBtn_u_3',
      'u_4': 'topBtn_u_4',
      'u_5': 'topBtn_u_5',
      'theory': 'topBtn_theory',
      'u_6': 'topBtn_pz',
      'free': 'topBtn_free'
    };

    const targetBtnId = btnIdMap[currentUnitId];
    if (targetBtnId) {
      const activeBtn = document.getElementById(targetBtnId);
      if (activeBtn) activeBtn.classList.add('active');
    }
  }

  global.switchWritingUnit = function (unitId) {
    if (currentUnitId === 'free') saveFreeCustomDraft();
    currentUnitId = unitId;
    setupTopSwitch();

    if (unitId === 'free') {
      openFreeGraderView();
      if (window.innerWidth <= 1024) {
        global.toggleWritingSidebar(false);
      }
      return;
    }

    const freeEl = document.getElementById('freeGraderContainer');
    if (freeEl) freeEl.style.display = 'none';

    let targetLesson = null;
    if (unitId === 'theory') {
      targetLesson = allLessons.find(l => l.type === 'theory');
    } else if (unitId === 'u_6') {
      if (activeLesson && activeLesson.unitId === 'u_6') {
        targetLesson = activeLesson;
      } else {
        targetLesson = allLessons.find(l => l.unitId === 'u_6');
      }
      if (!Array.isArray(global.__STUDY4_WRITING_PZ)) {
        ensureWritingPzLoaded(() => {
          if (currentUnitId === 'u_6') renderSidebar();
        });
      }
    } else {
      targetLesson = allLessons.find(l => l.unitId === unitId);
    }

    renderSidebar();
    if (targetLesson) {
      global.selectWritingLesson(targetLesson.id);
    }
  };

  // =========================================================================
  // 3. TIẾN ĐỘ HỌC TẬP
  // =========================================================================
  function getCompletedLessons() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY_DONE) || '[]');
    } catch (e) {
      return [];
    }
  }

  const memoryEssayDrafts = {};
  const memoryPzDrafts = {};
  let lastQuotaWarnTs = 0;

  function warnQuotaOnce() {
    const now = Date.now();
    if (now - lastQuotaWarnTs < 10000) return;
    lastQuotaWarnTs = now;
    if (window.S4UI && typeof window.S4UI.toast === 'function') {
      window.S4UI.toast('warn', 'Bộ nhớ trình duyệt sắp đầy — bản nháp đang được giữ an toàn trên RAM.', 4000);
    }
  }

  function getSavedEssays() {
    let stored = {};
    try {
      stored = JSON.parse(localStorage.getItem(STORAGE_KEY_ESSAYS) || '{}');
    } catch (e) {
      stored = {};
    }
    return Object.assign({}, stored, memoryEssayDrafts);
  }

  // Quản lý Lịch sử Bài Nộp (Submissions History) & Đánh giá AI
  function getWritingSubmissions() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY_SUBMISSIONS) || '[]');
    } catch (e) {
      return [];
    }
  }

  function updateTopWritingHistoryCount() {
    const subs = getWritingSubmissions();
    const badgeEl = document.getElementById('lobbyHistoryBadgeCount');
    const topCountEl = document.getElementById('topHistoryCount');
    if (badgeEl) badgeEl.textContent = `${subs.length} bài đã nộp`;
    if (topCountEl) topCountEl.textContent = String(subs.length);
    return subs;
  }

  const MAX_WRITING_SUBMISSIONS = 80;
  function saveWritingSubmissionRecord(record) {
    const list = getWritingSubmissions();
    const idx = list.findIndex(r => r.id === record.id);
    if (idx >= 0) {
      list[idx] = record;
    } else {
      list.unshift(record); // bài mới nhất lên đầu
    }
    const capped = list.slice(0, MAX_WRITING_SUBMISSIONS);
    let saved = false;
    while (capped.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEY_SUBMISSIONS, JSON.stringify(capped));
        saved = true;
        break;
      } catch (e) {
        if (capped.length <= 1) {
          console.error('Không thể lưu submission vào localStorage', e);
          break;
        }
        capped.pop();
      }
    }
    if (!saved && window.S4UI && typeof window.S4UI.toast === 'function') {
      window.S4UI.toast('warn', 'Bộ nhớ trình duyệt đã đầy, không thể lưu bài Writing. Hãy vào Cài đặt → Sao lưu JSON và dọn bớt lịch sử cũ.');
    }
    renderLobbyHistory();
  }

  function getActiveReviewEssayContext() {
    const list = getWritingSubmissions();
    const sub = currentActiveSubId ? list.find(r => r.id === currentActiveSubId) : null;
    let taskObj = null;
    let taskType = 'task2';
    if (sub) {
      if (sub.type === 'practice_full') {
        if (currentReviewPzTask === 'task2' && sub.task2) {
          taskObj = sub.task2;
          taskType = 'task2';
        } else if (sub.task1) {
          taskObj = sub.task1;
          taskType = 'task1';
        }
      } else if (sub.type === 'free_custom') {
        taskObj = (sub.task2 && !sub.task1) ? sub.task2 : sub.task1;
        taskType = sub.freeTaskType === 'task2' ? 'task2' : 'task1';
      } else if (sub.task2 && !sub.task1) {
        taskObj = sub.task2;
        taskType = 'task2';
      } else if (sub.task1) {
        taskObj = sub.task1;
        const t1Min = Number(sub.task1.minWords);
        const t1Hint = [sub.testCode, sub.task1.title].filter(Boolean).join(' ');
        taskType = (t1Min >= 250 || /task\s*2/i.test(t1Hint))
          ? 'task2'
          : ((t1Min === 150 || /task\s*1/i.test(t1Hint)) ? 'task1' : 'task2');
      }
    }
    const domEssay = document.getElementById('reviewUserEssay')?.textContent || '';
    const essayText = (taskObj && taskObj.userText) ? taskObj.userText : (domEssay === '(Chưa có nội dung bài viết)' ? '' : domEssay);
    const minWords = Math.max(
      taskType === 'task1' ? 150 : 250,
      (taskObj && Number(taskObj.minWords)) ? Number(taskObj.minWords) : 0
    );
    const prompt = (taskObj && taskObj.prompt) ? taskObj.prompt : (document.getElementById('reviewPromptText')?.textContent || '');
    let finalImages = [];
    if (taskType === 'task1') {
      if (taskObj && Array.isArray(taskObj.images) && taskObj.images.length) {
        finalImages = taskObj.images;
      } else if (activeLesson && Array.isArray(activeLesson.images) && activeLesson.images.length) {
        finalImages = activeLesson.images;
      }
      if ((!finalImages || !finalImages.length) && sub && sub.type === 'free_custom' && sub.freeChartId && freeChartDataUrlMap[sub.freeChartId]) {
        finalImages = [freeChartDataUrlMap[sub.freeChartId]];
      }
    }
    const chartImageUrl = finalImages[0] || '';
    const rawDomSample = (document.getElementById('reviewSampleEssay')?.textContent || '').trim();
    const isPlaceholderSample = /^\((?:Không có bài mẫu|Đề luyện tập|Bài tự do|Chưa có bài mẫu)/i.test(rawDomSample);
    const domSample = isPlaceholderSample ? '' : rawDomSample;
    const sampleText = taskObj
      ? (taskObj.sampleText || '')
      : ((activeLesson && activeLesson.sampleText) ? activeLesson.sampleText : domSample);
    return {
      sub,
      taskObj,
      taskType,
      minWords,
      title: String((taskObj && taskObj.title) || (sub && sub.testTitle) || '').trim(),
      chartType: String((taskObj && taskObj.chartType) || '').trim(),
      questionType: String((taskObj && taskObj.questionType) || '').trim(),
      essayText: String(essayText || '').trim(),
      prompt: String(prompt || '').trim(),
      images: finalImages,
      chartImageUrl: String(chartImageUrl || '').trim(),
      sampleText: String(sampleText || '').trim()
    };
  }

  let activeV2Report = null;
  let activeV2EssayText = '';
  let activeV2SampleText = '';
  let activeV2Tab = 'tr';
  let activeV2RightPane = 'essay';
  let activeV2CompareMode = false;
  let activeV2AiSample = null;
  let activeV2AiSampleKey = '';
  let activeV2AiSampleBusy = false;
  let activeV2AiSampleError = '';
  let activeV2AiSampleShowVi = true;
  let activeV2AiSampleSavedIdx = new Set();

  function syncActiveV2AiSampleFromCache(ctx) {
    const verifier = window.LPAIVerifier || null;
    if (!verifier || typeof verifier.buildWritingSampleCacheKey !== 'function') {
      activeV2AiSample = null;
      activeV2AiSampleKey = '';
      return;
    }
    const nextKey = verifier.buildWritingSampleCacheKey(ctx || {});
    if (nextKey !== activeV2AiSampleKey) {
      activeV2AiSampleKey = nextKey;
      activeV2AiSampleBusy = false;
      activeV2AiSampleError = '';
      activeV2AiSampleSavedIdx = new Set();
      activeV2AiSample = typeof verifier.getCachedWritingSample === 'function'
        ? verifier.getCachedWritingSample(nextKey)
        : null;
    }
  }

  function ensureIssueOffset(item, essayText) {
    if (!item || typeof item !== 'object') return item;
    if (typeof item.start === 'number' && typeof item.end === 'number' && item.start >= 0 && item.end > item.start && item.end <= essayText.length) {
      return item;
    }
    const q = item.evidenceQuote || item.original || item.from || '';
    if (!q || !window.LPAIVerifier || typeof window.LPAIVerifier.locateQuoteInSource !== 'function') return item;
    const loc = window.LPAIVerifier.locateQuoteInSource(q, essayText);
    return Object.assign({}, item, {
      verified: loc.verified,
      isAdvisory: loc.isAdvisory,
      matchType: loc.matchType,
      similarity: loc.similarity,
      matchedSpan: loc.matchedSpan || item.matchedSpan || '',
      start: loc.start,
      end: loc.end
    });
  }

  function normalizeReportForV2(report, essayText) {
    if (!report || typeof report !== 'object') return report;
    const srcText = String(essayText || '');
    const isTask1 = report.taskType === 'task1';
    const rawCrit = (report.criteriaIssues && typeof report.criteriaIssues === 'object') ? report.criteriaIssues : null;
    const issues = {
      tr: (rawCrit && Array.isArray(rawCrit.tr) ? rawCrit.tr : []).map(it => ensureIssueOffset(it, srcText)),
      cc: (rawCrit && Array.isArray(rawCrit.cc) ? rawCrit.cc : []).map(it => ensureIssueOffset(it, srcText)),
      lr: (rawCrit && Array.isArray(rawCrit.lr) ? rawCrit.lr : []).map(it => ensureIssueOffset(it, srcText)),
      gra: (rawCrit && Array.isArray(rawCrit.gra) ? rawCrit.gra : []).map(it => ensureIssueOffset(it, srcText))
    };

    if (!rawCrit) {
      issues.gra = (report.grammarFixes || []).slice(0, 5).map(g => ensureIssueOffset({
        evidenceQuote: g.evidenceQuote || g.original || '',
        fix: g.corrected || g.fix || '',
        reasonVi: g.noteVi || g.reasonVi || '',
        howToFixVi: g.howToFixVi || '',
        severity: g.severity || 'major',
        verified: g.verified,
        isAdvisory: g.isAdvisory,
        matchType: g.matchType,
        similarity: g.similarity,
        matchedSpan: g.matchedSpan
      }, srcText));
      issues.lr = (report.lexicalUpgrades || []).slice(0, 5).map(u => ensureIssueOffset({
        evidenceQuote: u.evidenceQuote || u.from || '',
        fix: u.upgrade || u.fix || '',
        reasonVi: u.meaningVi || u.reasonVi || '',
        howToFixVi: u.howToFixVi || '',
        severity: 'minor',
        verified: u.verified,
        isAdvisory: u.isAdvisory,
        matchType: u.matchType,
        similarity: u.similarity,
        matchedSpan: u.matchedSpan
      }, srcText));
    }

    const sentenceUpgrades = (Array.isArray(report.sentenceUpgrades) ? report.sentenceUpgrades : []).map(su => ensureIssueOffset(su, srcText));
    const vocabTable = Array.isArray(report.vocabTable) && report.vocabTable.length
      ? report.vocabTable
      : (report.lexicalUpgrades || []).slice(0, 6).map(u => ({
          word: u.upgrade || '',
          pos: '(phrase)',
          band: '7.5+',
          meaningVi: u.meaningVi || '',
          replaceFrom: u.evidenceQuote || u.from || '',
          exampleEn: ''
        })).filter(v => v.word);

    const nbt = report.nextBandTips || {};
    const fallbackTips = (window.LPAIVerifier && typeof window.LPAIVerifier.buildDeterministicWritingReport === 'function')
      ? (report.nextBandTips || {})
      : {};

    return Object.assign({}, report, {
      schemaVersion: 2,
      taskType: isTask1 ? 'task1' : 'task2',
      criteriaIssues: issues,
      sentenceUpgrades,
      vocabTable,
      nextBandTips: {
        tr: nbt.tr || fallbackTips.tr || '',
        cc: nbt.cc || fallbackTips.cc || '',
        lr: nbt.lr || fallbackTips.lr || '',
        gra: nbt.gra || fallbackTips.gra || ''
      },
      priorityAlerts: Array.isArray(report.priorityAlerts) ? report.priorityAlerts : []
    });
  }

  function getDefaultV2Tab(report) {
    if (!report || !report.criteriaIssues) return 'tr';
    const order = ['tr', 'cc', 'lr', 'gra'];
    for (let i = 0; i < order.length; i++) {
      if ((report.criteriaIssues[order[i]] || []).length > 0) return order[i];
    }
    return 'tr';
  }

  function formatEssaySegmentHtml(str) {
    return escHtml(str)
      .replace(/\r?\n\s*\r?\n+/g, '</p><p>')
      .replace(/\r?\n/g, '<br>');
  }

  function buildHighlightedEssayHtml(essayText, items, tone) {
    const raw = String(essayText || '');
    if (!raw) return '<p style="color:var(--muted);">(Chưa có nội dung bài viết)</p>';

    const candidates = [];
    (Array.isArray(items) ? items : []).forEach((item, idx) => {
      if (!item || item.isAdvisory) return;
      const resolved = ensureIssueOffset(item, raw);
      if (resolved.verified && typeof resolved.start === 'number' && typeof resolved.end === 'number' && resolved.start >= 0 && resolved.end > resolved.start && resolved.end <= raw.length) {
        candidates.push({
          idx,
          start: resolved.start,
          end: resolved.end,
          len: resolved.end - resolved.start
        });
      }
    });

    candidates.sort((a, b) => (a.start - b.start) || (b.len - a.len));

    let cursor = 0;
    const chunks = [];
    candidates.forEach(m => {
      if (m.start < cursor) return;
      if (m.start > cursor) {
        chunks.push(formatEssaySegmentHtml(raw.slice(cursor, m.start)));
      }
      const sliceText = raw.slice(m.start, m.end).replace(/\r?\n/g, ' ');
      chunks.push(`<mark id="wV2Mark_${m.idx}" class="w-v2-mark w-v2-tone-${escHtml(tone)}" onclick="window.jumpToWritingV2Card(${m.idx})" title="Bấm để xem giải thích #${m.idx + 1}"><span class="w-v2-mark-num">${m.idx + 1}</span>${escHtml(sliceText)}</mark>`);
      cursor = m.end;
    });
    if (cursor < raw.length) {
      chunks.push(formatEssaySegmentHtml(raw.slice(cursor)));
    }
    const html = `<p>${chunks.join('')}</p>`.replace(/<p>\s*<\/p>/g, '');
    return html || `<p>${formatEssaySegmentHtml(raw)}</p>`;
  }

  function renderWritingV2HeroHtml(report) {
    const v = report.verification || {};
    const m = report.metrics || {};
    const bandText = report.notRated ? '--' : formatBandOverall(report.overallBand);
    const isOk = v.status === 'verified';
    const pillCls = isOk ? 'lp-v-pill-ok' : (v.status === 'partial_warning' ? 'lp-v-pill-warn' : 'lp-v-pill-danger');
    const groundText = v.totalChecked > 0
      ? `Xác thực trích dẫn: ${v.verifiedCount}/${v.totalChecked} (${v.groundingRatePct}%)`
      : 'Khớp nguyên văn 100%';
    const isAiGraded = report.source && report.source !== 'deterministic' && report.source !== 'deterministic_fallback';
    const sourceBadgeText = isAiGraded
      ? (report.visionUsed ? 'Chấm bằng AI · Vision biểu đồ' : 'Chấm bằng AI')
      : 'Kiểm định định lượng 0ms';

    const rawFallback = report.fallbackReason
      ? (window.LPAIVerifier && typeof window.LPAIVerifier.formatFriendlyErrorVi === 'function'
        ? window.LPAIVerifier.formatFriendlyErrorVi(report.fallbackReason)
        : report.fallbackReason)
      : '';
    const fallbackHtml = rawFallback
      ? `<div class="lp-v-fallback-note" style="flex-wrap:wrap;justify-content:space-between;gap:8px;">
          <span style="display:inline-flex;align-items:center;gap:6px;flex:1;min-width:200px;">${wIcon('info', 13)}<span>${escHtml(rawFallback)}</span></span>
          <span class="lp-v-fallback-actions" style="display:inline-flex;gap:6px;flex-wrap:wrap;">
            <a class="btn mini-btn" href="../../settings/index.html#sec-account">Cấu hình AI</a>
            <button type="button" class="btn mini-btn" onclick="window.copyWritingPromptForAI && window.copyWritingPromptForAI()">Copy Prompt</button>
          </span>
        </div>`
      : '';

    const chartHtml = report.chartReadingVi
      ? `<details class="w-v2-chart-read">
          <summary>Cách AI đọc biểu đồ ${report.visionUsed ? '(Vision ảnh đề thi)' : '(theo mô tả đề)'}</summary>
          <div class="w-v2-chart-read-body">${escHtml(report.chartReadingVi)}</div>
          <div class="w-v2-chart-read-note">Nếu phần đọc này sai so với ảnh, nhận xét về số liệu có thể sai theo.</div>
        </details>`
      : '';

    const alertsHtml = (report.priorityAlerts && report.priorityAlerts.length)
      ? `<div class="w-v2-alerts">${report.priorityAlerts.map(al => `
          <div class="w-v2-alert-item sev-${escHtml(al.severity || 'major')}">
            <span class="w-v2-alert-tag">${escHtml(al.criterion || 'NOTE')}</span>
            <div><b>${escHtml(al.titleVi || '')}</b>${al.detailVi ? ` — ${escHtml(al.detailVi)}` : ''}</div>
          </div>
        `).join('')}</div>`
      : '';

    const sanityHtml = (Array.isArray(v.sanityAdjustments) && v.sanityAdjustments.length > 0)
      ? `<div class="lp-v-sanity-box lp-v-sanity-capped">
          <div class="lp-v-sanity-title">Band Sanity Guard đã áp dụng chuẩn IELTS:</div>
          <ul>${v.sanityAdjustments.map(adj => `<li><b>${escHtml(adj.criterion)}:</b> ${Number(adj.original).toFixed(1)} → <b>${Number(adj.adjusted).toFixed(1)}</b> — ${escHtml(adj.reasonVi)}</li>`).join('')}</ul>
        </div>`
      : '';

    return `
      ${fallbackHtml}
      <div class="w-v2-hero">
        <div class="w-v2-hero-band">
          <span class="w-v2-hero-kicker">BAND ƯỚC LƯỢNG</span>
          <div class="w-v2-hero-score">${escHtml(bandText)}</div>
          <div class="w-v2-hero-sub">${escHtml(report.tierLabel || 'Kiểm định IELTS')} · ${escHtml(report.model || '')}<br>4 tiêu chí (25%/mục) · Làm tròn ↓ 0.5.</div>
        </div>
        <div class="w-v2-hero-meta">
          <div class="w-v2-meta-badges">
            <span class="w-ai-prog-badge">${escHtml(sourceBadgeText)}</span>
            <span class="lp-v-pill ${pillCls}">${escHtml(groundText)}</span>
            ${typeof m.wordCount === 'number' ? `<span class="w-review-prompt-tag">${m.wordCount} từ · ${m.paragraphCount || 0} đoạn</span>` : ''}
            ${typeof m.awlCount === 'number' ? `<span class="w-review-prompt-tag">AWL: ${m.awlCount} (${m.awlDensityPct || 0}%)</span>` : ''}
            ${typeof m.complexSentenceRatioPct === 'number' ? `<span class="w-review-prompt-tag">Câu phức: ${m.complexSentenceRatioPct}%</span>` : ''}
          </div>
          <p class="w-v2-summary">${escHtml(report.summaryVi || '')}</p>
          ${chartHtml}
          ${alertsHtml}
          ${sanityHtml}
        </div>
      </div>
    `;
  }

  function renderWritingV2TabsHtml(report, activeTab) {
    const isTask1 = report.taskType === 'task1';
    const scores = report.scores || {};
    const issues = report.criteriaIssues || {};
    const upgradeCount = (report.sentenceUpgrades || []).length + (report.vocabTable || []).length;
    const tabs = [
      { key: 'tr', name: isTask1 ? 'Task Achievement' : 'Task Response', band: report.notRated ? '--' : formatBandCriterion(scores.tr), sub: `${(issues.tr || []).length} điểm cần chú ý` },
      { key: 'cc', name: 'Coherence & Cohesion', band: report.notRated ? '--' : formatBandCriterion(scores.cc), sub: `${(issues.cc || []).length} điểm cần chú ý` },
      { key: 'lr', name: 'Lexical Resource', band: report.notRated ? '--' : formatBandCriterion(scores.lr), sub: `${(issues.lr || []).length} điểm cần chú ý` },
      { key: 'gra', name: 'Grammatical Range', band: report.notRated ? '--' : formatBandCriterion(scores.gra), sub: `${(issues.gra || []).length} điểm cần chú ý` },
      { key: 'upgrade', name: 'Nâng cấp & Viết lại', band: '8.0+', sub: upgradeCount ? `${upgradeCount} gợi ý + bài mẫu` : 'Từ vựng & viết lại' }
    ];
    return `<div class="w-v2-tabs" role="tablist">${tabs.map(t => `
      <button type="button" role="tab" aria-selected="${activeTab === t.key ? 'true' : 'false'}" class="w-v2-tab-btn w-v2-tone-${t.key} ${activeTab === t.key ? 'active' : ''}" onclick="window.selectWritingV2Tab('${t.key}')">
        <span class="w-v2-tab-badge">${escHtml(t.band)}</span>
        <span class="w-v2-tab-txt">
          <span class="w-v2-tab-name">${escHtml(t.name)}</span>
          <span class="w-v2-tab-count">${escHtml(t.sub)}</span>
        </span>
      </button>
    `).join('')}</div>`;
  }

  function renderWritingV2LeftPanelHtml(report, activeTab) {
    if (activeTab === 'upgrade') {
      const sentList = Array.isArray(report.sentenceUpgrades) ? report.sentenceUpgrades : [];
      const vocabList = Array.isArray(report.vocabTable) ? report.vocabTable : [];
      const rewriteText = String(report.upgradedEssay || '').trim();

      const sentHtml = sentList.length
        ? `<div>
            <h4 class="w-v2-sec-title">1. Nâng cấp câu yếu trong bài lên Band 8.0+ (${sentList.length} câu)</h4>
            <div class="w-v2-issues-list">${sentList.map((su, idx) => `
              <div id="wV2Card_${idx}" class="w-v2-issue-card w-v2-tone-upgrade">
                <button type="button" class="w-v2-idx-btn" onclick="window.jumpToWritingV2Mark(${idx})" ${su.verified && su.start >= 0 ? '' : 'disabled'} title="Tìm câu này trong bài viết">${idx + 1}</button>
                <div class="w-v2-issue-body">
                  <div class="w-v2-quote-pill">${escHtml(su.evidenceQuote || '')}</div>
                  <div class="w-v2-fix-line">→ ${escHtml(su.upgradedSentence || '')}</div>
                  ${su.techniqueVi ? `<div class="w-v2-issue-reason"><b>Kỹ thuật:</b> ${escHtml(su.techniqueVi)}</div>` : ''}
                </div>
              </div>
            `).join('')}</div>
          </div>`
        : `<div class="lp-v-summary">Bấm <b>Chấm sâu AI</b> để nhận phần nâng cấp từng câu yếu lên chuẩn Band 8.0+ sát đề bài này.</div>`;

      const vocabHtml = vocabList.length
        ? `<div>
            <h4 class="w-v2-sec-title">2. Bảng từ vựng &amp; Collocations học thuật sát đề (${vocabList.length} mục)</h4>
            <div class="w-v2-vocab-grid">${vocabList.map((v, idx) => `
              <div class="w-v2-vocab-card w-v2-tone-upgrade">
                <div class="w-v2-vocab-top">
                  <div>
                    <b style="font-size:13.5px;color:var(--text);">${escHtml(v.word || '')}</b>
                    <span style="font-size:11px;color:var(--muted);"> ${escHtml(v.pos || '')} · Band ${escHtml(v.band || '8.0')}</span>
                  </div>
                  <button type="button" class="w-v2-srs-btn" onclick="window.saveWritingVocabToSrs(${idx}, this)">+ Lưu SRS</button>
                </div>
                <div style="font-size:12.5px;color:var(--text);">${escHtml(v.meaningVi || '')}</div>
                ${v.replaceFrom ? `<div style="font-size:11.5px;color:var(--muted);">Thay cho: <i>${escHtml(v.replaceFrom)}</i></div>` : ''}
                ${v.exampleEn ? `<div style="font-size:11.5px;color:var(--muted);font-style:italic;">“${escHtml(v.exampleEn)}”</div>` : ''}
              </div>
            `).join('')}</div>
          </div>`
        : '';

      const rewriteHtml = rewriteText
        ? (() => {
            const origParas = String(activeV2EssayText || '').split(/\r?\n\s*\r?\n+/).map(x => x.trim()).filter(Boolean);
            const upParas = rewriteText.split(/\r?\n\s*\r?\n+/).map(x => x.trim()).filter(Boolean);
            const maxP = Math.max(origParas.length, upParas.length);
            const compareRows = [];
            for (let pi = 0; pi < maxP; pi++) {
              compareRows.push(`
                <div class="w-v2-compare-row">
                  <div class="w-v2-compare-col">
                    <div class="w-v2-compare-lbl">Bài của bạn · Đoạn ${pi + 1}</div>
                    <div>${escHtml(origParas[pi] || '(Không có đoạn tương ứng)')}</div>
                  </div>
                  <div class="w-v2-compare-col is-upgraded">
                    <div class="w-v2-compare-lbl">Nâng cấp Band 8.0+ · Đoạn ${pi + 1}</div>
                    <div>${escHtml(upParas[pi] || '')}</div>
                  </div>
                </div>
              `);
            }
            return `<div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                <h4 class="w-v2-sec-title" style="margin:0;">3. Bài viết lại Band 8.0+ (giữ nguyên ý của bạn)</h4>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="btn mini-btn ${activeV2CompareMode ? 'btn-primary' : ''}" onclick="window.toggleWritingV2Compare && window.toggleWritingV2Compare()">${activeV2CompareMode ? 'Xem dạng văn bản' : 'So sánh Gốc ↔ Band 8.0+'}</button>
                  <button type="button" class="btn mini-btn" onclick="window.copyWritingUpgradedEssay()">Sao chép bài viết lại</button>
                </div>
              </div>
              ${activeV2CompareMode
                ? `<div class="w-v2-compare-grid">${compareRows.join('')}</div>`
                : `<div class="w-v2-rewrite-box w-v2-tone-upgrade">${escHtml(rewriteText)}</div>`}
            </div>`;
          })()
        : '';

      return `<div class="w-v2-crit-panel w-v2-tone-upgrade">
        <div class="w-v2-crit-head">
          <h3 class="w-v2-crit-title">Nâng cấp &amp; Viết lại Band 8.0+</h3>
          <span class="w-v2-crit-band-pill">Task ${report.taskType === 'task1' ? '1' : '2'} Upgrade</span>
        </div>
        <div class="w-v2-upgrade-sec">${sentHtml}${vocabHtml}${rewriteHtml}</div>
      </div>`;
    }

    const critKey = activeTab;
    const scores = report.scores || {};
    const critScore = Number(scores[critKey] || 0);
    const descInfo = (window.LPAIVerifier && typeof window.LPAIVerifier.getOfficialBandDescriptor === 'function')
      ? window.LPAIVerifier.getOfficialBandDescriptor(critKey, critScore, report.taskType)
      : { bandInt: 6, nextBandInt: 7, labelEn: critKey.toUpperCase(), descriptorEn: '' };
    const issues = (report.criteriaIssues && report.criteriaIssues[critKey]) ? report.criteriaIssues[critKey] : [];
    const feedback = (report.criteriaFeedback && report.criteriaFeedback[critKey]) ? report.criteriaFeedback[critKey] : '';
    const nextTip = (report.nextBandTips && report.nextBandTips[critKey]) ? report.nextBandTips[critKey] : '';

    const issuesHtml = issues.length
      ? `<div class="w-v2-issues-list">${issues.map((it, idx) => {
          const canJump = it.verified && !it.isAdvisory && typeof it.start === 'number' && it.start >= 0;
          const badgeHtml = (window.LPAIVerifier && typeof window.LPAIVerifier.renderQuoteBadgeHtml === 'function')
            ? window.LPAIVerifier.renderQuoteBadgeHtml(it)
            : '';
          return `<div id="wV2Card_${idx}" class="w-v2-issue-card ${it.verified === false ? 'is-flagged' : ''}">
            <button type="button" class="w-v2-idx-btn" onclick="window.jumpToWritingV2Mark(${idx})" ${canJump ? '' : 'disabled'} aria-label="Tìm chỗ số ${idx + 1} trong bài">${idx + 1}</button>
            <div class="w-v2-issue-body">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <span class="w-v2-quote-pill">${escHtml(it.evidenceQuote || '')}</span>
                ${badgeHtml}
              </div>
              ${it.fix ? `<div class="w-v2-fix-line">→ ${escHtml(it.fix)}</div>` : ''}
              ${it.reasonVi ? `<div class="w-v2-issue-reason">${escHtml(it.reasonVi)}</div>` : ''}
              ${it.howToFixVi ? `<div class="w-v2-issue-howto"><b>Cách sửa:</b> ${escHtml(it.howToFixVi)}</div>` : ''}
            </div>
          </div>`;
        }).join('')}</div>`
      : `<div class="lp-v-summary">Không phát hiện lỗi mất điểm nổi bật ở tiêu chí này — hãy giữ vững phong độ!</div>`;

    return `<div class="w-v2-crit-panel w-v2-tone-${critKey}">
      <div class="w-v2-crit-head">
        <h3 class="w-v2-crit-title">${escHtml(descInfo.labelEn)}</h3>
        <span class="w-v2-crit-band-pill">Band ${report.notRated ? '--' : formatBandCriterion(critScore)}</span>
      </div>
      <p class="w-v2-crit-feedback">${escHtml(feedback)}</p>
      ${descInfo.descriptorEn ? `<details class="w-v2-descriptor">
        <summary>Mô tả Band ${descInfo.bandInt} trong bảng tiêu chí IELTS (2023+)</summary>
        <p class="w-v2-descriptor-text">${escHtml(descInfo.descriptorEn)}</p>
      </details>` : ''}
      <p class="w-v2-cap-note">Mỗi tiêu chí chọn lọc tối đa 5 điểm ảnh hưởng band nhiều nhất (không liệt kê dàn trải mọi lỗi nhỏ).</p>
      ${issuesHtml}
      ${nextTip ? `<div class="w-v2-next-band">
        <div class="w-v2-next-band-title">Để lên Band ${descInfo.nextBandInt}</div>
        <p>${escHtml(nextTip)}</p>
      </div>` : ''}
    </div>`;
  }

  function renderWritingAiSamplePaneHtml() {
    const ctx = getActiveReviewEssayContext();
    const verifier = window.LPAIVerifier || null;
    const cfg = (verifier && typeof verifier.getConfig === 'function') ? verifier.getConfig() : {};
    const hasKey = Boolean(getStoredPzGeminiKey() || cfg.apiKey);
    const hasProxy = Boolean(verifier && typeof verifier.canUseProxy === 'function' && verifier.canUseProxy(cfg.proxyUrl, cfg.judgePasskey));
    const isTask1 = ctx.taskType === 'task1';
    const hasChart = Boolean(isTask1 && ctx.chartImageUrl);

    if (activeV2AiSampleBusy) {
      return `
        <div class="w-ai-sample-empty">
          <div class="w-ai-sample-spinner-row">
            <svg class="w-ai-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
            <span>${hasChart ? 'AI Vision đang đọc biểu đồ và viết bài mẫu chuẩn Simon Band 8.0–8.5...' : 'Đang soạn bài mẫu 4 đoạn chuẩn Simon Band 8.0–8.5...'}</span>
          </div>
          <p class="w-ai-sample-note">Quá trình thường mất 10–25 giây. Bạn vẫn có thể xem các tab tiêu chí ở cột trái trong lúc chờ.</p>
        </div>
      `;
    }

    if (!activeV2AiSample) {
      const errHtml = activeV2AiSampleError
        ? `<div class="w-ai-sample-err">
            ${wIcon('alert', 14)}
            <div>
              <div>${escHtml(activeV2AiSampleError)}</div>
              ${!hasKey && !hasProxy ? `<a href="../../settings/index.html" class="w-ai-sample-link">Mở Trung tâm Cài đặt để dán API Key (BYOK) hoặc Passkey</a>` : ''}
            </div>
          </div>`
        : '';

      return `
        <div class="w-ai-sample-empty">
          <div class="w-ai-sample-head-badge">${wIcon('sparkles', 13)}<span>Đề này chưa có bài mẫu Simon gốc</span></div>
          <p class="w-ai-sample-desc">
            Tạo <strong>Bài mẫu AI độc lập chuẩn Simon Band 8.0–8.5</strong> (${isTask1 ? '4 đoạn: Mở bài – Overview – Thân bài 1 – Thân bài 2, tự đọc ảnh biểu đồ' : '4 đoạn: Mở bài – Thân bài 1 – Thân bài 2 – Kết bài'}) kèm dịch tiếng Việt từng đoạn và 5–6 cụm từ học thuật để lưu SRS.
          </p>
          <p class="w-ai-sample-sep-note">Lưu ý: Mục này độc lập hoàn toàn với phần <em>Bài viết lại Band 8.0+ (giữ ý của bạn)</em> ở tab Nâng cấp.</p>
          ${errHtml}
          <div class="w-ai-sample-actions">
            <button type="button" class="btn btn-primary w-ai-sample-btn" onclick="window.generateWritingAiSample && window.generateWritingAiSample(false)">
              ${wIcon('sparkles', 14)}
              <span>Tạo bài mẫu AI (Band 8.0–8.5)</span>
            </button>
            <button type="button" class="btn mini-btn w-ai-sample-btn" onclick="window.copyWritingSamplePrompt && window.copyWritingSamplePrompt()">
              ${wIcon('copy', 14)}
              <span>Copy Prompt</span>
            </button>
          </div>
          ${!hasKey && !hasProxy ? `<p class="w-ai-sample-note">Chưa cấu hình API Key/Passkey? Bạn có thể dùng <strong>Copy Prompt</strong> gửi ChatGPT/Gemini hoặc dán key tại <a href="../../settings/index.html" class="w-ai-sample-link">Cài đặt</a>.</p>` : ''}
        </div>
      `;
    }

    const s = activeV2AiSample;
    return buildWritingAiSampleCardHtml(s, {
      context: 'v2',
      showVi: activeV2AiSampleShowVi,
      savedIdxSet: activeV2AiSampleSavedIdx,
      errMsg: activeV2AiSampleError,
      toggleFn: 'toggleWritingAiSampleVi',
      copyFn: 'copyWritingAiSample',
      regenFn: 'generateWritingAiSample(true)',
      copyPromptFn: 'copyWritingSamplePrompt',
      savePhraseFn: 'saveWritingAiSamplePhraseToSrs'
    });
  }

  function buildWritingAiSampleCardHtml(s, opt) {
    const o = opt || {};
    const paras = Array.isArray(s.paragraphs) ? s.paragraphs : [];
    const phrases = Array.isArray(s.keyPhrases) ? s.keyPhrases : [];
    const savedSet = o.savedIdxSet instanceof Set ? o.savedIdxSet : new Set();
    const taskType = s.taskType === 'task1' ? 'task1' : 'task2';
    const taskLabel = taskType === 'task1' ? 'Task 1' : 'Task 2';
    const minW = Math.max(taskType === 'task1' ? 150 : 250, Number(s.minWords) || 0);
    const wc = Number(s.wordCount) || 0;
    const isUnder = Boolean(s.underLengthWarning) || wc < minW;
    const shortfall = Math.max(1, minW - wc);
    const wordTagHtml = isUnder
      ? `<span class="w-ai-sample-tag is-warn">${escHtml(wc)}/${escHtml(minW)} từ · Thiếu ${escHtml(shortfall)} từ</span>`
      : `<span class="w-ai-sample-tag is-ok">${escHtml(wc)} từ · Đạt chuẩn ≥ ${escHtml(minW)}</span>`;
    const expandReasonText = s.expandRetryFailed
      ? ` (mở rộng tự động thất bại: ${escHtml(s.expandRetryError || 'lỗi kết nối/AI')})`
      : (s.expandedRetryUsed ? ' (đã thử tự mở rộng 1 lượt nhưng chưa đủ)' : '');
    const underWarnHtml = isUnder
      ? `<div class="w-ai-sample-warn">${wIcon('alert', 14)}<span>Bài mẫu AI mới đạt <strong>${escHtml(wc)} từ</strong>, thấp hơn sàn bắt buộc <strong>≥ ${escHtml(minW)} từ</strong> của ${escHtml(taskLabel)}${expandReasonText}. Hệ thống giữ bản nháp để bạn xem tham khảo và không lưu bản thiếu chữ vào cache${s.expandRetryFailed ? ' — hãy kiểm tra hạn mức/kết nối trước khi thử lại.' : ' — hãy bấm <strong>Tạo lại</strong> để sinh bản đủ chữ.'}</span></div>`
      : '';
    const errInlineHtml = o.errMsg
      ? `<div class="w-ai-sample-err" style="margin-bottom:8px;">${wIcon('alert', 14)}<span>${escHtml(o.errMsg)}</span></div>`
      : '';

    return `
      <div class="w-ai-sample-wrap">
        <div class="w-ai-sample-meta">
          <span class="w-ai-sample-source-pill">${wIcon('sparkles', 12)}<span>Bài mẫu AI · chuẩn Simon Band ${escHtml(s.targetBand || '8.0–8.5')}</span></span>
          <span class="w-ai-sample-tag is-task">${escHtml(taskLabel)}</span>
          ${s.model ? `<span class="w-ai-sample-tag">${escHtml(s.model)}</span>` : ''}
          ${s.visionUsed ? `<span class="w-ai-sample-tag is-vision">Đã đọc biểu đồ</span>` : ''}
          ${s.expandedRetryUsed && !isUnder ? `<span class="w-ai-sample-tag">Đã tự mở rộng đủ chữ</span>` : ''}
          ${s.fromCache ? `<span class="w-ai-sample-tag">Cache cục bộ</span>` : ''}
          ${wordTagHtml}
        </div>

        <div class="w-ai-sample-toolbar">
          <button type="button" class="btn mini-btn w-ai-sample-btn ${o.showVi ? 'btn-primary' : ''}" aria-pressed="${o.showVi ? 'true' : 'false'}" onclick="window.${o.toggleFn} && window.${o.toggleFn}()">
            ${wIcon('globe', 13)}
            <span>${o.showVi ? 'Ẩn dịch VN' : 'Dịch VN'}</span>
          </button>
          <button type="button" class="btn mini-btn w-ai-sample-btn" onclick="window.${o.copyFn} && window.${o.copyFn}()">
            ${wIcon('copy', 13)}
            <span>Sao chép</span>
          </button>
          <button type="button" class="btn mini-btn w-ai-sample-btn" onclick="window.${o.regenFn}">
            ${wIcon('refresh', 13)}
            <span>Tạo lại</span>
          </button>
          <button type="button" class="btn mini-btn w-ai-sample-btn" onclick="window.${o.copyPromptFn} && window.${o.copyPromptFn}()">
            ${wIcon('file', 13)}
            <span>Copy Prompt</span>
          </button>
        </div>

        ${underWarnHtml}
        ${errInlineHtml}
        ${s.approachNoteVi ? `<div class="w-ai-sample-approach"><b>Cấu trúc Simon:</b> ${escHtml(s.approachNoteVi)}</div>` : ''}

        <div class="w-ai-sample-paras">
          ${paras.map((p, idx) => {
            const safeRole = String(p.role || ('p' + idx)).toLowerCase().replace(/[^a-z0-9_-]/g, '') || ('p' + idx);
            return `
            <div class="w-ai-sample-para">
              <div class="w-ai-sample-role role-${safeRole}">${escHtml(p.labelVi || ('Đoạn ' + (idx + 1)))}</div>
              <p class="w-ai-sample-en">${escHtml(p.en || '')}</p>
              ${o.showVi && p.vi ? `<p class="w-ai-sample-vi">${escHtml(p.vi)}</p>` : ''}
            </div>
          `;
          }).join('')}
        </div>

        ${phrases.length ? `
          <div class="w-ai-sample-phrases">
            <div class="w-ai-sample-phrases-head">${wIcon('book', 13)}<span>Cụm từ học thuật ghi điểm (${phrases.length})</span></div>
            <div class="w-ai-sample-phrases-grid">
              ${phrases.map((kp, idx) => {
                const isSaved = savedSet.has(idx);
                return `
                  <div class="w-ai-sample-phrase-card">
                    <div class="w-ai-sample-phrase-top">
                      <div>
                        <b class="w-ai-sample-phrase-term">${escHtml(kp.phrase || '')}</b>
                        ${kp.pos ? `<span class="w-ai-sample-phrase-pos"> ${escHtml(kp.pos)}</span>` : ''}
                        ${kp.band ? `<span class="w-ai-sample-phrase-pos"> · Band ${escHtml(kp.band)}</span>` : ''}
                      </div>
                      <button type="button" class="w-v2-srs-btn ${isSaved ? 'is-saved' : ''}" onclick="window.${o.savePhraseFn} && window.${o.savePhraseFn}(${idx}, this)">${isSaved ? 'Đã lưu SRS' : '+ Lưu SRS'}</button>
                    </div>
                    ${kp.meaningVi ? `<div class="w-ai-sample-phrase-vi">${escHtml(kp.meaningVi)}</div>` : ''}
                    ${kp.noteVi ? `<div class="w-ai-sample-phrase-note">${escHtml(kp.noteVi)}</div>` : ''}
                    ${kp.exampleEn ? `<div class="w-ai-sample-phrase-ex">“${escHtml(kp.exampleEn)}”</div>` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}

        <div class="w-ai-sample-foot-note">Nguồn: Bài mẫu do AI biên soạn theo cấu trúc Simon IELTS để tham khảo độc lập (không phải bài mẫu Simon gốc; lưu tối đa 30 đề gần nhất trên máy).</div>
      </div>
    `;
  }

  function renderWritingV2RightPanelHtml(report, essayText, sampleText, activeTab, rightPane) {
    const items = activeTab === 'upgrade'
      ? (report.sentenceUpgrades || [])
      : ((report.criteriaIssues && report.criteriaIssues[activeTab]) || []);
    const hasSimonSample = Boolean(String(sampleText || '').trim());
    const bodyHtml = rightPane === 'sample'
      ? (hasSimonSample ? `<p>${formatEssaySegmentHtml(sampleText)}</p>` : renderWritingAiSamplePaneHtml())
      : buildHighlightedEssayHtml(essayText, items, activeTab);
    const wc = (report.metrics && report.metrics.wordCount) ? `${report.metrics.wordCount} từ` : '';
    const rightTitle = rightPane === 'sample'
      ? (hasSimonSample ? 'Bài mẫu Band 8.0+ (Simon)' : 'Bài mẫu AI chuẩn Simon')
      : 'Bài của bạn';

    return `<div class="w-v2-essay-col w-v2-tone-${activeTab}">
      <div class="w-v2-essay-head">
        <div>
          <b style="font-size:14px;color:var(--text);">${rightTitle}</b>
          ${wc && rightPane !== 'sample' ? `<span style="font-size:11.5px;color:var(--muted);margin-left:6px;">(${wc})</span>` : ''}
        </div>
        <div class="w-v2-pane-switch">
          <button type="button" class="w-v2-pane-btn ${rightPane === 'essay' ? 'active' : ''}" onclick="window.toggleWritingV2RightPane('essay')">Bài của bạn</button>
          <button type="button" class="w-v2-pane-btn ${rightPane === 'sample' ? 'active' : ''}" onclick="window.toggleWritingV2RightPane('sample')">Bài mẫu</button>
        </div>
      </div>
      <div class="w-v2-essay-scroll">${bodyHtml}</div>
    </div>`;
  }

  function renderWritingV2Workbench(report, essayText, sampleText) {
    const reportEl = document.getElementById('writingVerifierReport');
    if (!reportEl) return;
    if (!report) {
      reportEl.innerHTML = '';
      return;
    }
    activeV2Report = report;
    activeV2EssayText = String(essayText || '');
    activeV2SampleText = String(sampleText || '');
    if (!activeV2SampleText) {
      syncActiveV2AiSampleFromCache(getActiveReviewEssayContext());
    }

    reportEl.innerHTML = `
      <div class="w-v2-shell">
        ${renderWritingV2HeroHtml(report)}
        <div id="wV2TabsHost">${renderWritingV2TabsHtml(report, activeV2Tab)}</div>
        <div class="w-v2-split" id="wV2SplitHost">
          ${renderWritingV2LeftPanelHtml(report, activeV2Tab)}
          ${renderWritingV2RightPanelHtml(report, activeV2EssayText, activeV2SampleText, activeV2Tab, activeV2RightPane)}
        </div>
        <div class="w-v2-ai-disclaimer">${escHtml(WRITING_AI_DISCLAIMER_TEXT)}</div>
      </div>
    `;
  }

  function refreshWritingV2Split() {
    if (!activeV2Report) return;
    const tabsHost = document.getElementById('wV2TabsHost');
    const splitHost = document.getElementById('wV2SplitHost');
    if (!tabsHost || !splitHost) {
      renderWritingV2Workbench(activeV2Report, activeV2EssayText, activeV2SampleText);
      return;
    }
    tabsHost.innerHTML = renderWritingV2TabsHtml(activeV2Report, activeV2Tab);
    splitHost.innerHTML = renderWritingV2LeftPanelHtml(activeV2Report, activeV2Tab)
      + renderWritingV2RightPanelHtml(activeV2Report, activeV2EssayText, activeV2SampleText, activeV2Tab, activeV2RightPane);
  }

  global.selectWritingV2Tab = function (tabKey) {
    activeV2Tab = tabKey || 'tr';
    refreshWritingV2Split();
  };

  global.toggleWritingV2RightPane = function (mode) {
    activeV2RightPane = mode === 'sample' ? 'sample' : 'essay';
    if (activeV2RightPane === 'sample' && !activeV2SampleText) {
      syncActiveV2AiSampleFromCache(getActiveReviewEssayContext());
    }
    refreshWritingV2Split();
  };

  global.toggleWritingV2Compare = function () {
    activeV2CompareMode = !activeV2CompareMode;
    refreshWritingV2Split();
  };

  function pulseElement(el) {
    if (!el) return;
    el.classList.remove('is-pulse');
    void el.offsetWidth;
    el.classList.add('is-pulse');
    setTimeout(() => el.classList.remove('is-pulse'), 1600);
  }

  global.jumpToWritingV2Mark = function (idx) {
    if (activeV2RightPane !== 'essay') {
      activeV2RightPane = 'essay';
      refreshWritingV2Split();
    }
    const markEl = document.getElementById(`wV2Mark_${idx}`);
    if (!markEl) return;
    markEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    pulseElement(markEl);
  };

  global.jumpToWritingV2Card = function (idx) {
    const cardEl = document.getElementById(`wV2Card_${idx}`);
    if (!cardEl) return;
    cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    pulseElement(cardEl);
  };

  global.saveWritingVocabToSrs = function (idx, btnEl) {
    if (!activeV2Report || !Array.isArray(activeV2Report.vocabTable)) return;
    const item = activeV2Report.vocabTable[idx];
    if (!item || !item.word) return;
    if (window.LPVocabCollector && typeof window.LPVocabCollector.saveWord === 'function') {
      window.LPVocabCollector.saveWord({
        term: item.word,
        pos: item.pos || '',
        meaningVi: item.meaningVi || '',
        contextSentence: item.exampleEn || '',
        targetCourse: 'ielts',
        bookTitle: 'IELTS Writing Upgrade'
      });
      if (btnEl) {
        btnEl.classList.add('is-saved');
        btnEl.textContent = 'Đã lưu SRS';
      }
      if (window.S4UI) window.S4UI.toast('success', `Đã lưu “${item.word}” vào kho ôn SRS IELTS.`);
    } else if (window.S4UI) {
      window.S4UI.toast('warn', 'Bộ sưu tập từ vựng SRS chưa sẵn sàng trên trang này.');
    }
  };

  global.copyWritingUpgradedEssay = function () {
    const text = activeV2Report && activeV2Report.upgradedEssay ? String(activeV2Report.upgradedEssay).trim() : '';
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      if (window.S4UI) window.S4UI.toast('success', 'Đã sao chép bài viết lại Band 8.0+ vào bộ nhớ tạm.');
    }).catch(() => {
      if (window.S4UI) window.S4UI.prompt('Sao chép bài viết lại bên dưới:', text, { title: 'Bài viết lại Band 8.0+', multiline: true, readOnly: true, confirmText: 'Đóng' });
    });
  };

  global.generateWritingAiSample = async function (forceRefresh) {
    const verifier = window.LPAIVerifier || null;
    if (!verifier || typeof verifier.generateWritingSample !== 'function' || activeV2AiSampleBusy) return;
    const ctx = getActiveReviewEssayContext();
    if (!ctx || (!ctx.prompt && !ctx.chartImageUrl)) {
      if (window.S4UI) window.S4UI.toast('warn', 'Chưa có đề bài để tạo bài mẫu AI.');
      return;
    }
    const requestKey = verifier.buildWritingSampleCacheKey(ctx);
    activeV2AiSampleKey = requestKey;
    activeV2AiSampleBusy = true;
    activeV2AiSampleError = '';
    refreshWritingV2Split();
    try {
      const apiKeyOverride = getStoredPzGeminiKey();
      const opts = { forceRefresh: Boolean(forceRefresh) };
      if (apiKeyOverride) opts.apiKey = apiKeyOverride;
      const result = await verifier.generateWritingSample({
        taskType: ctx.taskType,
        minWords: ctx.minWords,
        title: ctx.title,
        chartType: ctx.chartType,
        questionType: ctx.questionType,
        prompt: ctx.prompt,
        chartImageUrl: ctx.chartImageUrl,
        images: ctx.images
      }, opts);
      if (activeV2AiSampleKey !== requestKey) return;
      activeV2AiSample = result;
      activeV2AiSampleSavedIdx = new Set();
      renderWritingQuotaPill(null, result.tokenBudget || null);
      if (window.S4UI) {
        if (result.underLengthWarning) {
          window.S4UI.toast('warn', `Bài mẫu mới đạt ${result.wordCount} từ (dưới sàn ${result.minWords} từ). Hãy bấm Tạo lại nếu cần bản dài hơn.`, { duration: 5200 });
        } else {
          window.S4UI.toast('success', result.fromCache ? 'Đã nạp bài mẫu AI từ cache cục bộ.' : 'Đã tạo xong bài mẫu AI chuẩn Simon Band 8.0–8.5!');
        }
      }
    } catch (err) {
      if (activeV2AiSampleKey !== requestKey) return;
      activeV2AiSampleError = (err && err.code === 'NO_KEY_OR_PROXY')
        ? 'Chưa có API Key cá nhân (BYOK) hoặc Passkey. Bạn có thể cấu hình tại Cài đặt hoặc dùng nút Copy Prompt.'
        : ((typeof verifier.formatFriendlyErrorVi === 'function')
          ? verifier.formatFriendlyErrorVi(err)
          : ((err && err.message) || 'Không thể tạo bài mẫu AI lúc này.'));
    } finally {
      if (activeV2AiSampleKey === requestKey) {
        activeV2AiSampleBusy = false;
        refreshWritingV2Split();
      }
    }
  };

  global.toggleWritingAiSampleVi = function () {
    activeV2AiSampleShowVi = !activeV2AiSampleShowVi;
    refreshWritingV2Split();
  };

  global.copyWritingAiSample = function () {
    if (!activeV2AiSample) return;
    const text = String(activeV2AiSample.fullText || '').trim();
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        if (window.S4UI) window.S4UI.toast('success', 'Đã sao chép bài mẫu AI chuẩn Simon vào bộ nhớ tạm.');
      }).catch(() => {
        if (window.S4UI) window.S4UI.prompt('Sao chép bài mẫu AI bên dưới:', text, { title: 'Bài mẫu AI Band 8.0–8.5', multiline: true, readOnly: true, confirmText: 'Đóng' });
      });
    } else if (window.S4UI) {
      window.S4UI.prompt('Sao chép bài mẫu AI bên dưới:', text, { title: 'Bài mẫu AI Band 8.0–8.5', multiline: true, readOnly: true, confirmText: 'Đóng' });
    }
  };

  global.copyWritingSamplePrompt = function () {
    const verifier = window.LPAIVerifier || null;
    const ctx = getActiveReviewEssayContext();
    const promptTxt = (verifier && typeof verifier.buildWritingSampleCopyPrompt === 'function')
      ? verifier.buildWritingSampleCopyPrompt(ctx)
      : (`Hãy đóng vai thầy Simon viết bài mẫu IELTS Band 8.0-8.5 cho đề:\n${ctx.prompt || ''}`);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(promptTxt).then(() => {
        if (window.S4UI) window.S4UI.toast('success', 'Đã sao chép Prompt xin bài mẫu chuẩn Simon!');
      }).catch(() => {
        if (window.S4UI) window.S4UI.prompt('Sao chép Prompt bên dưới để hỏi AI ngoài:', promptTxt, { title: 'Copy Prompt Bài mẫu', multiline: true, readOnly: true, confirmText: 'Đóng' });
      });
    } else if (window.S4UI) {
      window.S4UI.prompt('Sao chép Prompt bên dưới để hỏi AI ngoài:', promptTxt, { title: 'Copy Prompt Bài mẫu', multiline: true, readOnly: true, confirmText: 'Đóng' });
    }
  };

  global.saveWritingAiSamplePhraseToSrs = function (idx, btnEl) {
    if (!activeV2AiSample || !Array.isArray(activeV2AiSample.keyPhrases)) return;
    const item = activeV2AiSample.keyPhrases[idx];
    if (!item || !item.phrase) return;
    if (window.LPVocabCollector && typeof window.LPVocabCollector.saveWord === 'function') {
      window.LPVocabCollector.saveWord({
        term: item.phrase,
        pos: item.pos || '',
        meaningVi: item.meaningVi || '',
        contextSentence: item.exampleEn || '',
        targetCourse: 'ielts',
        bookTitle: 'IELTS Writing AI Sample'
      });
      activeV2AiSampleSavedIdx.add(idx);
      if (btnEl) {
        btnEl.classList.add('is-saved');
        btnEl.textContent = 'Đã lưu SRS';
      }
      if (window.S4UI) window.S4UI.toast('success', `Đã lưu “${item.phrase}” vào kho ôn SRS IELTS.`);
    } else if (window.S4UI) {
      window.S4UI.toast('warn', 'Kho từ vựng SRS chưa sẵn sàng trên trang này.');
    }
  };

  function applyWritingVerifierReportToForm(report, opts) {
    const o = opts || {};
    const ctx = getActiveReviewEssayContext();
    const reportEl = document.getElementById('writingVerifierReport');
    if (reportEl && report) {
      const normalized = normalizeReportForV2(report, ctx.essayText);
      activeV2Tab = getDefaultV2Tab(normalized);
      activeV2RightPane = 'essay';
      renderWritingV2Workbench(normalized, ctx.essayText, ctx.sampleText);
    } else if (reportEl) {
      reportEl.innerHTML = '';
    }
    if (!report || report.notRated || o.renderOnly) return;

    const overallEl = document.getElementById('aiScoreOverall');
    const trEl = document.getElementById('aiScoreTR');
    const ccEl = document.getElementById('aiScoreCC');
    const lrEl = document.getElementById('aiScoreLR');
    const graEl = document.getElementById('aiScoreGRA');
    const fbEl = document.getElementById('aiFeedbackText');
    const corEl = document.getElementById('aiCorrectionsText');

    if (overallEl) overallEl.value = report.overallBand ? formatBandOverall(report.overallBand) : '';
    if (trEl && report.scores) trEl.value = report.scores.tr ? formatBandCriterion(report.scores.tr) : '';
    if (ccEl && report.scores) ccEl.value = report.scores.cc ? formatBandCriterion(report.scores.cc) : '';
    if (lrEl && report.scores) lrEl.value = report.scores.lr ? formatBandCriterion(report.scores.lr) : '';
    if (graEl && report.scores) graEl.value = report.scores.gra ? formatBandCriterion(report.scores.gra) : '';

    if (fbEl) {
      const fbLines = [
        `[${report.tierLabel || 'AI Verifier'} · Band ${Number(report.overallBand || 0).toFixed(1)}]`,
        report.summaryVi || ''
      ];
      if (report.strengths && report.strengths.length) {
        fbLines.push('• Điểm mạnh: ' + report.strengths.join(' | '));
      }
      if (report.improvements && report.improvements.length) {
        fbLines.push('• Cần cải thiện: ' + report.improvements.join(' | '));
      }
      fbEl.value = fbLines.filter(Boolean).join('\n');
    }
    if (corEl) {
      const corLines = [];
      (report.grammarFixes || []).forEach(g => {
        const tag = g.verified ? '[Xác thực]' : '[Cảnh báo trích dẫn lệch]';
        corLines.push(`• ${tag} '${g.evidenceQuote || g.original}' → '${g.corrected}' (${g.noteVi || ''})`);
      });
      (report.lexicalUpgrades || []).forEach(u => {
        const tag = u.verified ? '[Xác thực]' : '[Cảnh báo trích dẫn lệch]';
        corLines.push(`• ${tag} '${u.evidenceQuote || u.from}' → '${u.upgrade}' (${u.meaningVi || ''})`);
      });
      if (corLines.length) corEl.value = corLines.join('\n');
    }
    global.updateAiScoreBadge();
  }

  function hydrateWritingAiConfigInputs() {
    if (!window.LPAIVerifier) return;
    const cfg = window.LPAIVerifier.getConfig();
    const kEl = document.getElementById('lpWritingApiKey');
    const pEl = document.getElementById('lpWritingProxyUrl');
    const jEl = document.getElementById('lpWritingJudgeKey');
    if (kEl) kEl.value = cfg.apiKey || '';
    if (pEl) pEl.value = cfg.proxyUrl || '';
    if (jEl) jEl.value = cfg.judgePasskey || '';
  }

  global.toggleWritingAiConfig = function () {
    const box = document.getElementById('writingAiConfigBox');
    if (!box) return;
    const nextOpen = box.style.display === 'none' || !box.style.display;
    box.style.display = nextOpen ? 'block' : 'none';
    if (nextOpen) {
      hydrateWritingAiConfigInputs();
      renderWritingTokenBudgetSummary();
    }
  };

  function getActiveEvalTaskKey(sub) {
    if (sub && sub.type === 'practice_full' && currentReviewPzTask === 'task2') return 'task2';
    return 'task1';
  }

  function getSubTaskEvaluation(sub, taskKey) {
    if (!sub || typeof sub !== 'object') return {};
    const key = taskKey || getActiveEvalTaskKey(sub);
    if (sub.aiEvaluationByTask && sub.aiEvaluationByTask[key] && typeof sub.aiEvaluationByTask[key] === 'object') {
      return sub.aiEvaluationByTask[key];
    }
    if (key === 'task1' || sub.type !== 'practice_full') {
      return (sub.aiEvaluation && typeof sub.aiEvaluation === 'object') ? sub.aiEvaluation : {};
    }
    return {};
  }

  function setSubTaskEvaluation(sub, taskKey, evalObj) {
    if (!sub || typeof sub !== 'object') return;
    const key = taskKey || getActiveEvalTaskKey(sub);
    sub.aiEvaluationByTask = Object.assign({}, sub.aiEvaluationByTask || {}, { [key]: evalObj });
    if (sub.type === 'practice_full') {
      const e1 = sub.aiEvaluationByTask.task1 || {};
      const e2 = sub.aiEvaluationByTask.task2 || {};
      let fullCalc = null;
      if (window.LPAIVerifier && typeof window.LPAIVerifier.computeFullWritingBand === 'function') {
        fullCalc = window.LPAIVerifier.computeFullWritingBand(e1, e2);
      } else {
        const b1 = parseFloat(e1.bandOverall);
        const b2 = parseFloat(e2.bandOverall);
        const floorFn = n => Math.floor(Math.max(1.0, Math.min(9.0, n)) * 2 + 1e-9) / 2;
        if (isFinite(b1) && b1 > 0 && isFinite(b2) && b2 > 0) {
          const ov = floorFn((b1 + 2 * b2) / 3);
          fullCalc = { overall: ov, method: 'task_2', task1Band: b1, task2Band: b2, formulaVi: 'Tính theo trọng số 1/3 Task 1 + 2/3 Task 2, làm tròn xuống nửa band.' };
        } else {
          const single = (isFinite(b2) && b2 > 0) ? b2 : ((isFinite(b1) && b1 > 0) ? b1 : 0);
          fullCalc = { overall: single, method: 'single', task1Band: isFinite(b1) ? b1 : 0, task2Band: isFinite(b2) ? b2 : 0, formulaVi: '' };
        }
      }
      const combinedBand = fullCalc && fullCalc.overall > 0 ? fullCalc.overall.toFixed(1) : (evalObj.bandOverall || '');
      sub.aiEvaluation = Object.assign({}, evalObj, {
        bandOverall: combinedBand,
        fullTestBreakdown: fullCalc
      });
    } else {
      sub.aiEvaluation = Object.assign({}, evalObj);
    }
  }

  function updateFullWritingSummaryBar(sub) {
    const host = document.getElementById('writingFullTestSummary');
    if (!host) return;
    if (!sub || sub.type !== 'practice_full') {
      host.style.display = 'none';
      host.innerHTML = '';
      return;
    }
    const e1 = (sub.aiEvaluationByTask && sub.aiEvaluationByTask.task1) || {};
    const e2 = (sub.aiEvaluationByTask && sub.aiEvaluationByTask.task2) || {};
    const calc = (window.LPAIVerifier && typeof window.LPAIVerifier.computeFullWritingBand === 'function')
      ? window.LPAIVerifier.computeFullWritingBand(e1, e2)
      : (sub.aiEvaluation && sub.aiEvaluation.fullTestBreakdown) || null;
    if (!calc || (!calc.task1Band && !calc.task2Band)) {
      host.style.display = 'none';
      host.innerHTML = '';
      return;
    }
    host.style.display = 'block';
    host.innerHTML = `
      <div class="w-full-band-bar">
        <div class="w-full-band-left">
          <div class="w-full-band-title">Điểm Writing Tổng Hợp (Full Test · 1/3 Task 1 + 2/3 Task 2)</div>
          <div class="w-full-band-formula">${escHtml(calc.formulaVi || 'Tính trực tiếp từ 8 tiêu chí gốc và làm tròn xuống nửa band (0.5).')}</div>
        </div>
        <div class="w-full-band-chips">
          <span class="w-full-band-chip">Task 1 (1/3): ${calc.task1Band > 0 ? calc.task1Band.toFixed(1) : 'Chưa chấm'}</span>
          <span class="w-full-band-chip">Task 2 (2/3): ${calc.task2Band > 0 ? calc.task2Band.toFixed(1) : 'Chưa chấm'}</span>
          <span class="w-full-band-chip is-total">Writing Overall: ${calc.overall > 0 ? calc.overall.toFixed(1) : '--'}</span>
        </div>
      </div>
    `;
  }

  function getEffectiveWritingTokenSummary(tokenBudgetOverride) {
    const verifier = window.LPAIVerifier || null;
    if (!verifier || typeof verifier.getTokenBudgetSummary !== 'function') return null;
    const cfg = verifier.getConfig ? verifier.getConfig() : {};
    const pzKey = getStoredPzGeminiKey();
    const effectiveCfg = (!cfg.apiKey && pzKey) ? Object.assign({}, cfg, { apiKey: pzKey }) : cfg;
    const baseSummary = verifier.getTokenBudgetSummary(effectiveCfg);
    if (tokenBudgetOverride && typeof tokenBudgetOverride === 'object' && (!effectiveCfg.apiKey)) {
      const tb = tokenBudgetOverride;
      const numOr = (val, fb) => {
        const n = Number(val);
        return (Number.isFinite(n) && n >= 0) ? Math.round(n) : fb;
      };
      const estW = numOr(tb.estWritingLeft, baseSummary.estWritingLeft || 0);
      const estS = numOr(tb.estSampleOrSpeakingLeft, baseSummary.estSampleOrSpeakingLeft || 0);
      const remTok = numOr(tb.remainingTokensEst, baseSummary.remainingTokensEst || 0);
      const usedTok = numOr(tb.usedTokens, baseSummary.usedTokens || 0);
      const dailyTok = numOr(tb.dailyTokenBudgetEst || tb.dailyTokenBudget, baseSummary.dailyTokenBudget || 0);
      const remNeurons = numOr(tb.remainingNeurons, baseSummary.remainingNeurons || 0);
      const dailyNeurons = numOr(tb.dailyNeuronBudget, baseSummary.dailyNeuronBudget || 0);
      const fmtTok = (remTok >= 10000) ? (Math.round(remTok / 1000) + 'k') : (remTok >= 1000 ? ((remTok / 1000).toFixed(1).replace(/\.0$/, '') + 'k') : String(remTok));
      return Object.assign({}, baseSummary, {
        mode: 'proxy',
        synced: true,
        hasEstimate: true,
        usedTokens: usedTok,
        dailyTokenBudget: dailyTok,
        remainingTokensEst: remTok,
        dailyNeuronBudget: dailyNeurons,
        remainingNeurons: remNeurons,
        estWritingLeft: estW,
        estSampleOrSpeakingLeft: estS,
        pillTextVi: `~${estW} bài nữa · ~${fmtTok} tok`
      });
    }
    return baseSummary;
  }

  function renderWritingTokenBudgetSummary(tokenBudgetOverride) {
    const host = document.getElementById('writingTokenBudgetSummary');
    if (!host) return;
    const summary = getEffectiveWritingTokenSummary(tokenBudgetOverride);
    if (!summary || summary.mode === 'offline') {
      host.hidden = true;
      host.innerHTML = '';
      return;
    }
    host.hidden = false;
    const tokUsed = (Math.max(0, Math.round(Number(summary.usedTokens) || 0))).toLocaleString('en-US');
    const tokRem = (Math.max(0, Math.round(Number(summary.remainingTokensEst) || 0))).toLocaleString('en-US');
    const tokLimit = (Math.max(0, Math.round(Number(summary.dailyTokenBudget) || 0))).toLocaleString('en-US');
    const estW = Math.max(0, Math.round(Number(summary.estWritingLeft) || 0));
    const estS = Math.max(0, Math.round(Number(summary.estSampleOrSpeakingLeft) || 0));
    const extraNeuron = (summary.mode === 'proxy' && summary.dailyNeuronBudget)
      ? ` · Neurons còn <b>${escHtml(Number(summary.remainingNeurons || 0).toLocaleString('en-US'))}/${escHtml(Number(summary.dailyNeuronBudget).toLocaleString('en-US'))}</b>`
      : '';
    host.innerHTML = `
      <div class="w-token-budget-row">
        <span><b>Ngân sách hôm nay (${escHtml(summary.mode === 'byok' ? 'BYOK' : 'Proxy Passkey')}):</b> Đã dùng ${escHtml(tokUsed)} / ${escHtml(tokLimit)} tok${extraNeuron}</span>
        <span>Ước lượng còn <b>~${escHtml(String(estW))} bài Writing</b> (hoặc <b>~${escHtml(String(estS))} bài mẫu/Speaking</b>) · Còn ~${escHtml(tokRem)} tok</span>
      </div>
    `;
  }

  function renderWritingQuotaPill(writingQuota, tokenBudgetOverride, cfgOverride) {
    const pill = document.getElementById('writingQuotaPill');
    if (!pill) return;
    const verifier = window.LPAIVerifier || null;
    const cfg = cfgOverride || (verifier && typeof verifier.getConfig === 'function' ? verifier.getConfig() : {});
    if (!cfg.apiKey && getStoredPzGeminiKey()) cfg.apiKey = getStoredPzGeminiKey();
    pill.classList.remove('is-ok', 'is-low', 'is-empty', 'is-byok', 'is-offline');

    const connMode = (verifier && typeof verifier.getAiConnectionMode === 'function')
      ? verifier.getAiConnectionMode(cfg)
      : { mode: (cfg && cfg.apiKey) ? 'byok' : ((cfg && cfg.judgePasskey) ? 'proxy' : 'offline') };
    const summary = getEffectiveWritingTokenSummary(tokenBudgetOverride);
    renderWritingTokenBudgetSummary(tokenBudgetOverride);

    if (connMode.mode === 'byok') {
      pill.classList.add('is-byok');
      pill.textContent = (summary && summary.pillTextVi) ? summary.pillTextVi : 'BYOK · Không giới hạn';
      pill.title = (summary && summary.detailVi) ? summary.detailVi : 'Đang dùng API Key cá nhân lưu trên trình duyệt.';
      return;
    }

    if (connMode.mode === 'offline') {
      pill.classList.add('is-offline');
      pill.textContent = 'Offline 0ms · Zero-PII';
      pill.title = 'Đang chạy kiểm định định lượng 0ms trên thiết bị (Zero-PII). Chạm để dán API Key cá nhân (BYOK) hoặc Passkey.';
      return;
    }

    let q = writingQuota;
    if (!q && verifier && typeof verifier.getCachedQuotaStatus === 'function') {
      const cached = verifier.getCachedQuotaStatus();
      if (cached && cached.quotas && cached.quotas.writing) q = cached.quotas.writing;
    }

    if (q && typeof q.remaining === 'number' && q.remaining === 0) {
      const waitMin = q.retryAfterSec ? Math.max(1, Math.ceil(q.retryAfterSec / 60)) : 0;
      pill.classList.add('is-empty');
      pill.textContent = `Hết 0/${q.limit || 200} lượt hôm nay`;
      pill.title = `Đã chạm trần ${q.limit || 200} lượt hôm nay${waitMin ? ` (mở lại sau ~${waitMin} phút)` : ''}. Vẫn dùng được Chấm nhanh 0ms, API Key cá nhân hoặc Copy Prompt.`;
      return;
    }
    if (q && typeof q.burstRemaining === 'number' && q.burstRemaining === 0) {
      const waitMin = q.retryAfterSec ? Math.max(1, Math.ceil(q.retryAfterSec / 60)) : 0;
      pill.classList.add('is-low');
      pill.textContent = `Tạm nghỉ nhịp (${q.remaining}/${q.limit})`;
      pill.title = `Đạt giới hạn nhịp ${q.burstLimit || 60} lượt/giờ${waitMin ? ` (thử lại sau ~${waitMin} phút)` : ''}.`;
      return;
    }

    if (summary && summary.mode === 'proxy') {
      let leftW = Math.max(0, Number(summary.estWritingLeft) || 0);
      if (q && typeof q.effectiveRemaining === 'number') {
        leftW = Math.min(leftW, Math.max(0, q.effectiveRemaining));
      } else if (q && typeof q.remaining === 'number') {
        leftW = Math.min(leftW, Math.max(0, q.remaining));
      }
      if (summary.synced && leftW <= 0) pill.classList.add('is-empty');
      else if (summary.synced && leftW <= 3) pill.classList.add('is-low');
      else pill.classList.add('is-ok');
      const remTokNum = Math.max(0, Math.round(Number(summary.remainingTokensEst) || 0));
      const fmtTok = remTokNum >= 10000 ? (Math.round(remTokNum / 1000) + 'k') : (remTokNum >= 1000 ? ((remTokNum / 1000).toFixed(1).replace(/\.0$/, '') + 'k') : String(remTokNum));
      pill.textContent = summary.synced ? `~${leftW} bài nữa · ~${fmtTok} tok` : `Proxy · ~${leftW} bài/ngày (~185k tok)`;
      pill.title = summary.detailVi;
      return;
    }

    pill.classList.add('is-ok');
    pill.textContent = 'Proxy Cá nhân sẵn sàng';
    pill.title = 'Proxy AI đã xác thực Passkey cá nhân — sẵn sàng chấm sâu 3 pha.';
  }

  let quotaFetchInFlight = false;
  async function refreshWritingQuotaPill(forceRemote) {
    renderWritingQuotaPill(null, null);
    if (!window.LPAIVerifier || typeof window.LPAIVerifier.fetchProxyQuotaStatus !== 'function') return;
    const cfg = window.LPAIVerifier.getConfig ? window.LPAIVerifier.getConfig() : {};
    const canProxy = typeof window.LPAIVerifier.canUseProxy === 'function'
      ? window.LPAIVerifier.canUseProxy(cfg.proxyUrl, cfg.judgePasskey)
      : Boolean(cfg.proxyUrl && cfg.judgePasskey);
    if (cfg.apiKey || !canProxy || quotaFetchInFlight) return;
    const isLocalOrigin = typeof location !== 'undefined' && /^(127\.0\.0\.1|localhost)$/i.test(location.hostname || '');
    const isRemoteProdWorker = /linguapath-ai-proxy\.[^/]+\.workers\.dev/i.test(cfg.proxyUrl);
    if (!forceRemote && isLocalOrigin && isRemoteProdWorker) return;
    const cached = window.LPAIVerifier.getCachedQuotaStatus ? window.LPAIVerifier.getCachedQuotaStatus() : null;
    if (!forceRemote && cached && cached.fetchedAt && (Date.now() - cached.fetchedAt) < 45000 && cached.tokenBudget) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    quotaFetchInFlight = true;
    try {
      const status = await window.LPAIVerifier.fetchProxyQuotaStatus();
      if (status && (status.quotas || status.tokenBudget)) {
        renderWritingQuotaPill(status.quotas && status.quotas.writing, status.tokenBudget || null);
      }
    } finally {
      quotaFetchInFlight = false;
    }
  }

  global.handleWritingQuotaPillClick = function () {
    const box = document.getElementById('writingAiConfigBox');
    if (box && (box.style.display === 'none' || !box.style.display)) {
      box.style.display = 'block';
      hydrateWritingAiConfigInputs();
    }
    renderWritingTokenBudgetSummary();
    if (window.S4UI) {
      const summary = getEffectiveWritingTokenSummary();
      const modeInfo = (window.LPAIVerifier && typeof window.LPAIVerifier.getAiConnectionMode === 'function')
        ? window.LPAIVerifier.getAiConnectionMode()
        : { detailVi: 'Dán API Key cá nhân (BYOK) hoặc Passkey bên dưới để bật chấm sâu AI.' };
      const msg = (summary && summary.mode !== 'offline' && summary.detailVi) ? summary.detailVi : modeInfo.detailVi;
      window.S4UI.toast('info', msg, { duration: 6000 });
    }
  };

  function buildWritingPrintDocumentHtml(ctx, report) {
    const rep = normalizeReportForV2(report || activeV2Report, ctx.essayText);
    const isTask1 = (rep && rep.taskType === 'task1') || ctx.taskType === 'task1';
    const scores = (rep && rep.scores) || {};
    const overall = rep && !rep.notRated ? formatBandOverall(rep.overallBand) : '--';
    const now = new Date();
    const dateLabel = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const critKeys = ['tr', 'cc', 'lr', 'gra'];

    const critBlocks = critKeys.map(ck => {
      const scoreVal = rep && !rep.notRated ? formatBandCriterion(scores[ck]) : '--';
      const descInfo = (window.LPAIVerifier && typeof window.LPAIVerifier.getOfficialBandDescriptor === 'function')
        ? window.LPAIVerifier.getOfficialBandDescriptor(ck, Number(scores[ck] || 0), isTask1 ? 'task1' : 'task2')
        : { labelEn: ck.toUpperCase(), bandInt: 6, nextBandInt: 7, descriptorEn: '' };
      const fb = (rep && rep.criteriaFeedback && rep.criteriaFeedback[ck]) || '';
      const issues = (rep && rep.criteriaIssues && rep.criteriaIssues[ck]) || [];
      const tip = (rep && rep.nextBandTips && rep.nextBandTips[ck]) || '';

      const issueRows = issues.map((it, i) => `
        <div class="p-issue">
          <div><b>${i + 1}.</b> <span class="p-quote">${escHtml(it.evidenceQuote || '')}</span> → <span class="p-fix">${escHtml(it.fix || '')}</span></div>
          ${it.reasonVi ? `<div class="p-note">${escHtml(it.reasonVi)}</div>` : ''}
          ${it.howToFixVi ? `<div class="p-note"><b>Cách sửa:</b> ${escHtml(it.howToFixVi)}</div>` : ''}
        </div>
      `).join('');

      return `
        <section class="p-sec">
          <h3>${escHtml(descInfo.labelEn)} — Band ${escHtml(scoreVal)}</h3>
          ${fb ? `<p>${escHtml(fb)}</p>` : ''}
          ${descInfo.descriptorEn ? `<blockquote class="p-desc"><b>Mô tả Band ${descInfo.bandInt} (IELTS 2023+):</b> ${escHtml(descInfo.descriptorEn)}</blockquote>` : ''}
          ${issueRows || '<p class="p-muted">Không có lỗi đáng chú ý ở tiêu chí này.</p>'}
          ${tip ? `<div class="p-next"><b>Để lên Band ${descInfo.nextBandInt}:</b> ${escHtml(tip)}</div>` : ''}
        </section>
      `;
    }).join('');

    const sentUpgrades = (rep && Array.isArray(rep.sentenceUpgrades)) ? rep.sentenceUpgrades : [];
    const vocabList = (rep && Array.isArray(rep.vocabTable)) ? rep.vocabTable : [];
    const rewriteText = (rep && rep.upgradedEssay) ? String(rep.upgradedEssay).trim() : '';

    const upgradeHtml = (sentUpgrades.length || vocabList.length || rewriteText) ? `
      <section class="p-sec">
        <h3>Nâng cấp &amp; Viết lại Band 8.0+</h3>
        ${sentUpgrades.map((s, i) => `
          <div class="p-issue">
            <div><b>Câu ${i + 1}:</b> <span class="p-quote">${escHtml(s.evidenceQuote || '')}</span> → <span class="p-fix">${escHtml(s.upgradedSentence || '')}</span></div>
            ${s.techniqueVi ? `<div class="p-note">${escHtml(s.techniqueVi)}</div>` : ''}
          </div>
        `).join('')}
        ${vocabList.length ? `
          <table class="p-table">
            <thead><tr><th>Từ / Cụm học thuật</th><th>Nghĩa tiếng Việt</th><th>Thay cho</th><th>Ví dụ</th></tr></thead>
            <tbody>${vocabList.map(v => `<tr><td><b>${escHtml(v.word || '')}</b> ${escHtml(v.pos || '')}</td><td>${escHtml(v.meaningVi || '')}</td><td>${escHtml(v.replaceFrom || '')}</td><td>${escHtml(v.exampleEn || '')}</td></tr>`).join('')}</tbody>
          </table>
        ` : ''}
        ${rewriteText ? `<div class="p-box"><b>Bài viết lại Band 8.0+ (giữ nguyên ý của bạn):</b><div class="p-essay">${escHtml(rewriteText)}</div></div>` : ''}
      </section>
    ` : '';

    const imgHtml = (isTask1 && ctx.images && ctx.images.length)
      ? `<div class="p-imgs">${ctx.images.map(src => `<img src="${escHtml(src)}" alt="Biểu đồ đề thi">`).join('')}</div>`
      : '';

    return `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>LinguaPath IELTS Writing Report</title>
      <style>
        body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;background:#fff;margin:24px;line-height:1.55;font-size:13px;}
        .p-head{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #0d9488;padding-bottom:10px;margin-bottom:16px;}
        .p-brand{font-size:18px;font-weight:900;color:#0d9488;}
        .p-meta{font-size:11.5px;color:#475569;text-align:right;}
        .p-scores{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:12px 0;}
        .p-sc{border:1px solid #cbd5e1;border-radius:8px;padding:8px;text-align:center;}
        .p-sc.main{border-color:#0d9488;background:#f0fdfa;}
        .p-sc b{display:block;font-size:18px;color:#0f172a;}
        .p-box{border:1px solid #cbd5e1;border-radius:8px;padding:10px 12px;margin:10px 0;background:#f8fafc;}
        .p-essay{white-space:pre-line;margin-top:6px;font-size:13px;line-height:1.65;}
        .p-sec{margin-top:14px;padding-top:10px;border-top:1px solid #e2e8f0;page-break-inside:avoid;}
        .p-sec h3{margin:0 0 6px;font-size:15px;color:#0f172a;}
        .p-desc{margin:6px 0;padding:6px 10px;border-left:3px solid #0d9488;background:#f8fafc;font-size:12px;}
        .p-issue{border:1px solid #e2e8f0;border-radius:6px;padding:7px 9px;margin:6px 0;}
        .p-quote{background:#fef3c7;padding:1px 4px;border-radius:4px;}
        .p-fix{color:#047857;font-weight:700;}
        .p-note{font-size:12px;color:#334155;margin-top:3px;}
        .p-next{margin-top:6px;padding:6px 9px;border-radius:6px;background:#f0fdfa;border:1px solid #99f6e4;font-size:12.5px;}
        .p-muted{color:#64748b;font-size:12px;}
        .p-imgs img{max-width:420px;max-height:240px;object-fit:contain;border:1px solid #cbd5e1;border-radius:6px;margin-top:8px;}
        .p-table{width:100%;border-collapse:collapse;margin:8px 0;font-size:12px;}
        .p-table th,.p-table td{border:1px solid #cbd5e1;padding:6px 8px;text-align:left;vertical-align:top;}
        .p-table th{background:#f1f5f9;}
        .p-disclaimer{margin-top:16px;padding-top:10px;border-top:1px solid #e2e8f0;font-size:11px;color:#64748b;}
        @media print{body{margin:12mm;}}
      </style></head><body>
      <div class="p-head">
        <div><div class="p-brand">LinguaPath · Báo cáo Chấm IELTS Writing</div><div><b>${escHtml((ctx.sub && ctx.sub.testTitle) || (activeLesson && activeLesson.title) || (isTask1 ? 'IELTS Writing Task 1' : 'IELTS Writing Task 2'))}</b></div></div>
        <div class="p-meta">${isTask1 ? 'Task 1 Academic' : 'Task 2 Essay'}<br>Xuất lúc ${escHtml(dateLabel)}</div>
      </div>
      <div class="p-box"><b>Đề bài:</b><div>${escHtml(ctx.prompt || '')}</div>${imgHtml}</div>
      <div class="p-scores">
        <div class="p-sc main"><span>Overall</span><b>${escHtml(overall)}</b></div>
        <div class="p-sc"><span>${isTask1 ? 'TA' : 'TR'} (25%)</span><b>${rep && !rep.notRated ? formatBandCriterion(scores.tr) : '--'}</b></div>
        <div class="p-sc"><span>CC (25%)</span><b>${rep && !rep.notRated ? formatBandCriterion(scores.cc) : '--'}</b></div>
        <div class="p-sc"><span>LR (25%)</span><b>${rep && !rep.notRated ? formatBandCriterion(scores.lr) : '--'}</b></div>
        <div class="p-sc"><span>GRA (25%)</span><b>${rep && !rep.notRated ? formatBandCriterion(scores.gra) : '--'}</b></div>
      </div>
      ${rep && rep.summaryVi ? `<div class="p-box"><b>Tổng quan:</b> ${escHtml(rep.summaryVi)}${rep.chartReadingVi ? `<div style="margin-top:6px;"><b>Cách AI đọc biểu đồ:</b> ${escHtml(rep.chartReadingVi)}</div>` : ''}</div>` : ''}
      ${(rep && rep.priorityAlerts && rep.priorityAlerts.length) ? `<div class="p-box"><b>Điểm chú ý ưu tiên:</b><ul>${rep.priorityAlerts.map(a => `<li><b>[${escHtml(a.criterion || '')}] ${escHtml(a.titleVi || '')}:</b> ${escHtml(a.detailVi || '')}</li>`).join('')}</ul></div>` : ''}
      <div class="p-box"><b>Bài viết của bạn (${(rep && rep.metrics && rep.metrics.wordCount) || countWords(ctx.essayText)} từ):</b><div class="p-essay">${escHtml(ctx.essayText || '')}</div></div>
      ${critBlocks}
      ${upgradeHtml}
      <div class="p-disclaimer">${escHtml(WRITING_AI_DISCLAIMER_TEXT)}</div>
    </body></html>`;
  }

  global.exportWritingReportPdf = async function () {
    const ctx = getActiveReviewEssayContext();
    if (!ctx.essayText && !activeV2Report) {
      if (window.S4UI) window.S4UI.toast('warn', 'Chưa có bài viết hoặc báo cáo để xuất PDF.');
      return;
    }
    if ((!ctx.images || !ctx.images.length) && ctx.sub && ctx.sub.type === 'free_custom' && ctx.sub.freeChartId) {
      const storedUrl = await FreeChartStore.get(ctx.sub.freeChartId);
      if (storedUrl) {
        ctx.images = [storedUrl];
        ctx.chartImageUrl = storedUrl;
      }
    }
    const html = buildWritingPrintDocumentHtml(ctx, activeV2Report);
    let frame = document.getElementById('lpWritingPrintFrame');
    if (!frame) {
      frame = document.createElement('iframe');
      frame.id = 'lpWritingPrintFrame';
      frame.setAttribute('aria-hidden', 'true');
      frame.style.cssText = 'position:fixed;width:0;height:0;border:0;opacity:0;pointer-events:none;';
      document.body.appendChild(frame);
    }
    const triggerPrint = () => {
      try {
        if (frame.contentWindow) {
          frame.contentWindow.focus();
          frame.contentWindow.print();
          return;
        }
      } catch (e) {}
      window.print();
    };
    frame.onload = () => {
      setTimeout(triggerPrint, 120);
    };
    frame.srcdoc = html;
  };

  function reopenCurrentEssayForEdit() {
    const ctx = getActiveReviewEssayContext();
    const revEl = document.getElementById('reviewContainer');
    if (revEl) revEl.style.display = 'none';

    if ((activeLesson && activeLesson.type === 'free_custom') || (ctx.sub && ctx.sub.type === 'free_custom')) {
      const subObj = ctx.sub || null;
      const targetTaskType = (subObj && subObj.freeTaskType) ? subObj.freeTaskType : (ctx.taskType === 'task1' ? 'task1' : 'task2');
      const titleStr = (subObj && subObj.testTitle) || (activeLesson && activeLesson.title) || '';
      const chartId = (subObj && subObj.freeChartId) || (activeLesson && activeLesson.freeChartId) || '';
      const existingUrl = (ctx.chartImageUrl || (chartId && freeChartDataUrlMap[chartId]) || '');
      openFreeGraderView({
        taskType: targetTaskType,
        title: titleStr,
        prompt: ctx.prompt || '',
        essayText: ctx.essayText || '',
        chartDataUrl: existingUrl,
        chartIdToLoad: (!existingUrl && chartId) ? chartId : ''
      });
      if (window.S4UI) {
        window.S4UI.toast('info', 'Đã mở lại bài tự do — chỉnh sửa xong bấm Nộp & Chấm lại.');
      }
      return;
    }

    if (activeLesson && activeLesson.type === 'practice_full') {
      const targetTask = currentReviewPzTask === 'task2' ? 'task2' : 'task1';
      if (ctx.sub && ctx.sub.task1 && ctx.sub.task1.userText && !readPzDraft(activeLesson.id, 'task1')) {
        const k1 = getPzDraftKey(activeLesson.id, 'task1');
        memoryPzDrafts[k1] = ctx.sub.task1.userText;
        try { localStorage.setItem(k1, ctx.sub.task1.userText); } catch (e) {}
      }
      if (ctx.sub && ctx.sub.task2 && ctx.sub.task2.userText && !readPzDraft(activeLesson.id, 'task2')) {
        const k2 = getPzDraftKey(activeLesson.id, 'task2');
        memoryPzDrafts[k2] = ctx.sub.task2.userText;
        try { localStorage.setItem(k2, ctx.sub.task2.userText); } catch (e) {}
      }
      document.body.classList.add('s4-cbt-mode', 'in-cbt-mode', 'sidebar-collapsed');
      const pzEl = document.getElementById('practiceZoneContainer');
      if (pzEl) pzEl.style.display = 'flex';
      currentPzTask = targetTask;
      document.getElementById('pzTabBtn_task1')?.classList.toggle('active', targetTask === 'task1');
      document.getElementById('pzTabBtn_task2')?.classList.toggle('active', targetTask === 'task2');
      renderPzTask(activeLesson, targetTask);
      updatePzSubWordCounts(activeLesson);
      const pzEd = document.getElementById('pzEssayEditor');
      if (pzEd) pzEd.focus();
    } else {
      document.body.classList.remove('s4-cbt-mode', 'in-cbt-mode');
      const studioEl = document.getElementById('studioContainer');
      if (studioEl) studioEl.style.display = 'flex';
      if (activeLesson && !activeLesson.unitName) activeLesson.unitName = 'Luyện tập';
      if (activeLesson && !activeLesson.category) activeLesson.category = ctx.taskType === 'task1' ? 'Task 1' : 'Task 2';
      const leftPane = document.getElementById('studioLeftPane');
      if (activeLesson && (!leftPane || !leftPane.innerHTML.trim())) {
        loadLessonToStudio(activeLesson);
      }
      const ed = document.getElementById('essayEditor');
      if (ed && ctx.essayText) {
        ed.value = ctx.essayText;
      }
      global.switchLessonMode('essay');
      handleEditorInput();
      if (ed) ed.focus();
    }

    if (window.S4UI) {
      window.S4UI.toast('info', 'Đã mở lại bài viết — chỉnh sửa xong bấm Nộp bài để chấm lại.');
    }
  }

  global.saveWritingAiConfig = function () {
    if (!window.LPAIVerifier) return;
    window.LPAIVerifier.saveConfig({
      apiKey: document.getElementById('lpWritingApiKey')?.value || '',
      proxyUrl: document.getElementById('lpWritingProxyUrl')?.value || '',
      judgePasskey: document.getElementById('lpWritingJudgeKey')?.value || ''
    });
    const box = document.getElementById('writingAiConfigBox');
    if (box) box.style.display = 'none';
    refreshWritingQuotaPill(true);
    if (window.S4UI) window.S4UI.toast('success', 'Đã lưu cấu hình Proxy / API Key cục bộ trên trình duyệt.');
  };

  let isWritingVerifierBusy = false;
  let writingProgTimer = null;
  let writingProgState = {
    percent: 15,
    phase: 'chart',
    hasChart: false,
    messageVi: '',
    quotaText: ''
  };

  function getWritingQuotaLabelForProgress() {
    if (!window.LPAIVerifier) return 'Đang chuẩn bị AI';
    const summary = getEffectiveWritingTokenSummary();
    if (summary && summary.mode !== 'offline') return summary.pillTextVi;
    return 'Offline 0ms · Zero-PII';
  }

  function renderWritingAiProgressPanel() {
    const panel = document.getElementById('writingAiProgressPanel');
    if (!panel) return;
    const steps = writingProgState.hasChart
      ? [
          { key: 'chart', label: '1. Đọc biểu đồ (AI Vision)' },
          { key: 'score', label: '2. Chấm bốn tiêu chí IELTS' },
          { key: 'upgrade', label: '3. Từ vựng & Viết lại 8.0+' }
        ]
      : [
          { key: 'score', label: '1. Chấm bốn tiêu chí IELTS' },
          { key: 'upgrade', label: '2. Từ vựng & Viết lại 8.0+' }
        ];
    const order = steps.map(s => s.key);
    const activeIdx = Math.max(0, order.indexOf(writingProgState.phase));

    panel.innerHTML = `
      <div class="w-ai-prog-head">
        <div class="w-ai-prog-title-wrap">
          <span class="w-ai-prog-badge">
            <svg class="w-ai-spin" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
            <span>Đang chấm bằng AI</span>
          </span>
          <span>${escHtml(writingProgState.percent)}%</span>
        </div>
        <span class="w-ai-prog-quota">${escHtml(writingProgState.quotaText)}</span>
      </div>
      <div class="w-ai-prog-bar"><div class="w-ai-prog-fill" style="width:${Math.min(100, Math.max(8, writingProgState.percent))}%"></div></div>
      <div class="w-ai-prog-steps">
        ${steps.map((s, idx) => {
          const isDone = writingProgState.phase === 'verify' || idx < activeIdx;
          const isActive = writingProgState.phase !== 'verify' && idx === activeIdx;
          const cls = isDone ? 'is-done' : (isActive ? 'is-active' : '');
          const mark = isDone ? '✓' : (isActive ? '●' : '○');
          return `<span class="w-ai-prog-step ${cls}"><span>${mark}</span><span>${escHtml(s.label)}</span></span>`;
        }).join('')}
      </div>
      <p class="w-ai-prog-msg">${escHtml(writingProgState.messageVi)}</p>
    `;
  }

  function showWritingAiProgress(hasChart) {
    const panel = document.getElementById('writingAiProgressPanel');
    const btnHybrid = document.getElementById('btnWritingHybridVerify');
    if (btnHybrid) {
      if (!btnHybrid.dataset.origHtml) btnHybrid.dataset.origHtml = btnHybrid.innerHTML;
      btnHybrid.innerHTML = `<svg class="w-ai-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg><span>Đang chấm...</span>`;
    }
    writingProgState = {
      hasChart: Boolean(hasChart),
      phase: hasChart ? 'chart' : 'score',
      percent: hasChart ? 14 : 22,
      quotaText: getWritingQuotaLabelForProgress(),
      messageVi: hasChart
        ? 'Đang đọc biểu đồ và chấm bốn tiêu chí bằng AI, rồi soạn bảng từ vựng và bài viết lại. Thường mất 20 đến 45 giây, hãy giữ trang này mở.'
        : 'Đang chấm bốn tiêu chí bằng AI, rồi soạn bảng từ vựng và bài viết lại. Việc này có thể mất 25 đến 60 giây, hãy giữ trang này mở.'
    };
    if (panel) {
      panel.style.display = 'flex';
      renderWritingAiProgressPanel();
    }
    if (writingProgTimer) clearInterval(writingProgTimer);
    writingProgTimer = setInterval(() => {
      if (writingProgState.percent < 92) {
        writingProgState.percent = Math.min(92, writingProgState.percent + 2);
        renderWritingAiProgressPanel();
      }
    }, 1200);
  }

  function updateWritingAiProgress(evt) {
    if (!evt || typeof evt !== 'object') return;
    if (evt.phase) writingProgState.phase = evt.phase;
    if (typeof evt.percent === 'number' && evt.percent > writingProgState.percent) {
      writingProgState.percent = Math.min(99, Math.round(evt.percent));
    }
    if (evt.messageVi) {
      writingProgState.messageVi = evt.messageVi + ' Hãy giữ trang này mở.';
    }
    if (evt.type === 'chart') {
      writingProgState.phase = 'score';
      if (writingProgState.percent < 42) writingProgState.percent = 42;
    } else if (evt.type === 'scored') {
      writingProgState.phase = 'upgrade';
      if (writingProgState.percent < 76) writingProgState.percent = 76;
    }
    renderWritingAiProgressPanel();
  }

  function hideWritingAiProgress() {
    if (writingProgTimer) {
      clearInterval(writingProgTimer);
      writingProgTimer = null;
    }
    const panel = document.getElementById('writingAiProgressPanel');
    if (panel) {
      panel.style.display = 'none';
      panel.innerHTML = '';
    }
    const btnHybrid = document.getElementById('btnWritingHybridVerify');
    if (btnHybrid && btnHybrid.dataset.origHtml) {
      btnHybrid.innerHTML = btnHybrid.dataset.origHtml;
    }
  }

  global.recalcManualWritingOverall = function () {
    const tr = parseFloat(document.getElementById('aiScoreTR')?.value);
    const cc = parseFloat(document.getElementById('aiScoreCC')?.value);
    const lr = parseFloat(document.getElementById('aiScoreLR')?.value);
    const gra = parseFloat(document.getElementById('aiScoreGRA')?.value);
    if (![tr, cc, lr, gra].every(v => isFinite(v) && v >= 1 && v <= 9)) return;
    let overall = 0;
    if (window.LPAIVerifier && typeof window.LPAIVerifier.computeWritingTaskBand === 'function') {
      overall = window.LPAIVerifier.computeWritingTaskBand({ tr, cc, lr, gra }, { wholeCriteria: false });
    } else {
      overall = Math.floor(Math.max(1.0, Math.min(9.0, (tr + cc + lr + gra) / 4)) * 2 + 1e-9) / 2;
    }
    const overallEl = document.getElementById('aiScoreOverall');
    if (overallEl && overall > 0) {
      overallEl.value = overall.toFixed(1);
      global.updateAiScoreBadge();
    }
  };

  global.runVerifiedWritingGrade = async function (mode) {
    if (!window.LPAIVerifier || isWritingVerifierBusy) return;
    const ctx = getActiveReviewEssayContext();
    if (!ctx.essayText) {
      if (window.S4UI) window.S4UI.toast('warn', 'Chưa có nội dung bài viết để chấm kiểm chứng.');
      return;
    }

    const btnHybrid = document.getElementById('btnWritingHybridVerify');
    const btnLocal = document.getElementById('btnWritingLocalVerify');
    const isAiMode = mode !== 'local';
    isWritingVerifierBusy = true;
    if (btnHybrid) btnHybrid.disabled = true;
    if (btnLocal) btnLocal.disabled = true;

    try {
      if (ctx.taskType === 'task1' && !ctx.chartImageUrl && ctx.sub && ctx.sub.type === 'free_custom' && ctx.sub.freeChartId) {
        ctx.chartImageUrl = await FreeChartStore.get(ctx.sub.freeChartId);
      }
      if (isAiMode) {
        showWritingAiProgress(ctx.taskType === 'task1' && Boolean(ctx.chartImageUrl));
      }
      const report = await window.LPAIVerifier.evaluateWritingHybrid({
        essayText: ctx.essayText,
        prompt: ctx.prompt,
        taskType: ctx.taskType,
        minWords: ctx.minWords,
        chartImageUrl: ctx.taskType === 'task1' ? ctx.chartImageUrl : ''
      }, {
        mode: mode === 'local' ? 'local' : 'hybrid',
        onProgress: isAiMode ? updateWritingAiProgress : undefined
      });

      applyWritingVerifierReportToForm(report, { renderOnly: false });

      if (ctx.sub) {
        const evalTaskKey = getActiveEvalTaskKey(ctx.sub);
        setSubTaskEvaluation(ctx.sub, evalTaskKey, {
          bandOverall: report.notRated ? '' : formatBandOverall(report.overallBand),
          bandTR: report.notRated ? '' : formatBandCriterion(report.scores.tr),
          bandCC: report.notRated ? '' : formatBandCriterion(report.scores.cc),
          bandLR: report.notRated ? '' : formatBandCriterion(report.scores.lr),
          bandGRA: report.notRated ? '' : formatBandCriterion(report.scores.gra),
          feedback: document.getElementById('aiFeedbackText')?.value.trim() || '',
          corrections: document.getElementById('aiCorrectionsText')?.value.trim() || '',
          verification: report.verification || null,
          verifierReport: report,
          updatedAt: new Date().toISOString()
        });
        saveWritingSubmissionRecord(ctx.sub);
        updateFullWritingSummaryBar(ctx.sub);
      }

      if (report.quota || report.tokenBudget) {
        renderWritingQuotaPill(report.quota || null, report.tokenBudget || null);
      } else if (mode !== 'local') {
        refreshWritingQuotaPill(false);
      }

      const statusEl = document.getElementById('aiSaveStatus');
      if (statusEl) {
        const v = report.verification || {};
        statusEl.innerHTML = `<span style="color:var(--hl-green,#10b981);font-weight:700;display:inline-flex;align-items:center;gap:4px;">${wIcon('check', 13)}<span>${escHtml(report.tierLabel || 'Đã kiểm chứng')} · Band ${report.notRated ? '--' : formatBandOverall(report.overallBand)} · Xác thực trích dẫn ${v.groundingRatePct != null ? v.groundingRatePct : 100}%</span></span>`;
      }
      if (isAiMode && report.fallbackReason) {
        const isMissingCreds = report.fallbackErrorCode === 'NO_KEY_OR_PROXY'
          || report.fallbackErrorCode === 'PASSKEY_REQUIRED'
          || report.fallbackErrorStatus === 403;
        if (isMissingCreds) {
          const box = document.getElementById('writingAiConfigBox');
          if (box) {
            box.style.display = 'block';
            hydrateWritingAiConfigInputs();
            renderWritingTokenBudgetSummary();
            const focusTarget = report.fallbackErrorCode === 'PASSKEY_REQUIRED'
              ? document.getElementById('lpWritingJudgeKey')
              : document.getElementById('lpWritingApiKey');
            if (focusTarget) setTimeout(() => focusTarget.focus(), 60);
          }
        }
        if (window.S4UI) {
          window.S4UI.toast('warn', report.fallbackReason, { duration: 6000 });
        }
      } else if (window.S4UI) {
        window.S4UI.toast(report.fallbackReason ? 'info' : 'success', report.notRated ? 'Bài viết quá ngắn để chấm Band.' : `Đã chấm & kiểm chứng: Band ${formatBandOverall(report.overallBand)} (Xác thực ${report.verification ? report.verification.groundingRatePct : 100}%).`);
      }
    } finally {
      if (isAiMode) hideWritingAiProgress();
      isWritingVerifierBusy = false;
      if (btnHybrid) btnHybrid.disabled = false;
      if (btnLocal) btnLocal.disabled = false;
    }
  };

  global.verifyPastedWritingFeedback = function () {
    if (!window.LPAIVerifier) return;
    const ctx = getActiveReviewEssayContext();
    const pasted = [
      document.getElementById('aiFeedbackText')?.value || '',
      document.getElementById('aiCorrectionsText')?.value || ''
    ].join('\n').trim();
    if (!pasted) {
      if (window.S4UI) window.S4UI.toast('warn', 'Hãy dán nhận xét AI vào ô bên dưới trước khi kiểm chứng.');
      return;
    }
    const audit = window.LPAIVerifier.verifyPastedFeedbackText(pasted, ctx.essayText, {
      skill: 'writing',
      taskType: ctx.taskType,
      minWords: ctx.minWords,
      scores: {
        tr: parseFloat(document.getElementById('aiScoreTR')?.value) || 0,
        cc: parseFloat(document.getElementById('aiScoreCC')?.value) || 0,
        lr: parseFloat(document.getElementById('aiScoreLR')?.value) || 0,
        gra: parseFloat(document.getElementById('aiScoreGRA')?.value) || 0
      }
    });
    const reportEl = document.getElementById('writingVerifierReport');
    if (reportEl) {
      const findSourceSentence = (quote) => {
        if (!quote || !ctx.essayText) return '';
        const qNorm = String(quote).toLowerCase().trim();
        const sents = String(ctx.essayText).split(/(?<=[.!?])\s+|\n+/).map(x => x.trim()).filter(Boolean);
        return sents.find(x => x.toLowerCase().includes(qNorm)) || '';
      };
      const itemsHtml = audit.items.length
        ? `<div class="lp-v-list-card"><h5>Đối khớp trích dẫn từ nhận xét đã dán (${audit.items.length} mục)</h5><div class="lp-v-items">${audit.items.map(it => {
          const srcSent = it.verified ? (findSourceSentence(it.matchedSpan || it.evidenceQuote) || it.matchedSpan || '') : '';
          const srcHtml = it.verified
            ? (srcSent ? `<div class="lp-v-note"><b>Câu nguồn trong bài:</b> “${escHtml(srcSent)}”</div>` : '')
            : `<div class="lp-v-note"><b>Đối chiếu bài làm:</b> Không tìm thấy cụm từ này trong nguyên văn (${audit.metrics.wordCount} từ) — AI bên ngoài có thể đã tự suy diễn.</div>`;
          return `<div class="lp-v-item ${it.verified ? '' : 'is-flagged'}"><div class="lp-v-item-top"><div class="lp-v-diff"><span class="lp-v-orig">“${escHtml(it.evidenceQuote)}”</span></div>${window.LPAIVerifier.renderQuoteBadgeHtml(it)}</div>${srcHtml}</div>`;
        }).join('')}</div></div>`
        : `<div class="lp-v-summary">Không phát hiện cụm trích dẫn dạng <code>'cụm từ' → ...</code> trong văn bản đã dán. Đã đối chiếu Band Sanity Guard theo độ dài thực tế (${audit.metrics.wordCount} từ).</div>`;
      reportEl.innerHTML = `<div class="lp-v-report">${window.LPAIVerifier.renderVerificationStripHtml(audit.verification, audit.metrics, { skill: 'writing' })}${itemsHtml}</div>`;
    }
    if (ctx.sub) {
      const evalTaskKey = getActiveEvalTaskKey(ctx.sub);
      const prevEval = getSubTaskEvaluation(ctx.sub, evalTaskKey);
      setSubTaskEvaluation(ctx.sub, evalTaskKey, Object.assign({}, prevEval, {
        bandOverall: prevEval.bandOverall || (document.getElementById('aiScoreOverall')?.value || ''),
        bandTR: prevEval.bandTR || (document.getElementById('aiScoreTR')?.value || ''),
        bandCC: prevEval.bandCC || (document.getElementById('aiScoreCC')?.value || ''),
        bandLR: prevEval.bandLR || (document.getElementById('aiScoreLR')?.value || ''),
        bandGRA: prevEval.bandGRA || (document.getElementById('aiScoreGRA')?.value || ''),
        feedback: document.getElementById('aiFeedbackText')?.value.trim() || prevEval.feedback || '',
        corrections: document.getElementById('aiCorrectionsText')?.value.trim() || prevEval.corrections || '',
        verification: audit.verification,
        updatedAt: new Date().toISOString()
      }));
      saveWritingSubmissionRecord(ctx.sub);
    }
    if (window.S4UI) {
      const v = audit.verification;
      window.S4UI.toast(v.unverifiedCount > 0 ? 'warn' : 'success', `Kiểm tra trích dẫn: ${v.verifiedCount}/${v.totalChecked} khớp nguyên văn (${v.groundingRatePct}%).`);
    }
  };

  function renderAiEvaluationForm(subRecord) {
    const overallInput = document.getElementById('aiScoreOverall');
    const trInput = document.getElementById('aiScoreTR');
    const ccInput = document.getElementById('aiScoreCC');
    const lrInput = document.getElementById('aiScoreLR');
    const graInput = document.getElementById('aiScoreGRA');
    const fbText = document.getElementById('aiFeedbackText');
    const corText = document.getElementById('aiCorrectionsText');
    const statusEl = document.getElementById('aiSaveStatus');

    const evalTaskKey = getActiveEvalTaskKey(subRecord);
    const evalData = getSubTaskEvaluation(subRecord, evalTaskKey);

    if (overallInput) overallInput.value = evalData.bandOverall || '';
    if (trInput) trInput.value = evalData.bandTR || '';
    if (ccInput) ccInput.value = evalData.bandCC || '';
    if (lrInput) lrInput.value = evalData.bandLR || '';
    if (graInput) graInput.value = evalData.bandGRA || '';
    if (fbText) fbText.value = evalData.feedback || '';
    if (corText) corText.value = evalData.corrections || '';

    global.updateAiScoreBadge();
    updateFullWritingSummaryBar(subRecord);
    hydrateWritingAiConfigInputs();
    refreshWritingQuotaPill(false);

    // Tự động hiển thị báo cáo kiểm định 0ms ngay khi mở màn hình Đối chiếu
    const reportEl = document.getElementById('writingVerifierReport');
    if (reportEl && window.LPAIVerifier) {
      if (evalData.verifierReport) {
        applyWritingVerifierReportToForm(evalData.verifierReport, { renderOnly: true });
      } else {
        const ctx = getActiveReviewEssayContext();
        if (ctx.essayText) {
          const autoLocal = window.LPAIVerifier.buildDeterministicWritingReport(ctx.essayText, {
            taskType: ctx.taskType,
            minWords: ctx.minWords
          });
          applyWritingVerifierReportToForm(autoLocal, { renderOnly: Boolean(evalData.bandOverall) });
        } else {
          reportEl.innerHTML = '';
        }
      }
    }

    if (statusEl) {
      if (evalData.updatedAt) {
        const d = new Date(evalData.updatedAt);
        statusEl.innerHTML = `<span style="color:var(--hl-green,#10b981);font-weight:700;display:inline-flex;align-items:center;gap:4px;">${wIcon('check', 13)}<span>Đã lưu điểm số ${evalData.bandOverall ? `Band ${escHtml(evalData.bandOverall)}` : ''} (${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')})</span></span>`;
      } else {
        statusEl.innerHTML = `<span>Đã chạy kiểm định định lượng 0ms — bạn có thể bấm Chấm Sâu AI hoặc Lưu đánh giá.</span>`;
      }
    }
  }

  global.saveCurrentAiEvaluation = function () {
    if (!currentActiveSubId) {
      if (window.S4UI) window.S4UI.toast('error', 'Không tìm thấy bài nộp tương ứng để lưu đánh giá!');
      else alert('Không tìm thấy bài nộp tương ứng để lưu đánh giá!');
      return;
    }
    const list = getWritingSubmissions();
    const sub = list.find(r => r.id === currentActiveSubId);
    if (!sub) return;

    const overall = document.getElementById('aiScoreOverall')?.value.trim() || '';
    const tr = document.getElementById('aiScoreTR')?.value.trim() || '';
    const cc = document.getElementById('aiScoreCC')?.value.trim() || '';
    const lr = document.getElementById('aiScoreLR')?.value.trim() || '';
    const gra = document.getElementById('aiScoreGRA')?.value.trim() || '';
    const feedback = document.getElementById('aiFeedbackText')?.value.trim() || '';
    const corrections = document.getElementById('aiCorrectionsText')?.value.trim() || '';

    const evalTaskKey = getActiveEvalTaskKey(sub);
    const prevEval = getSubTaskEvaluation(sub, evalTaskKey);
    const updatedEval = Object.assign({}, prevEval, {
      bandOverall: overall,
      bandTR: tr,
      bandCC: cc,
      bandLR: lr,
      bandGRA: gra,
      feedback: feedback,
      corrections: corrections,
      updatedAt: new Date().toISOString()
    });
    setSubTaskEvaluation(sub, evalTaskKey, updatedEval);

    saveWritingSubmissionRecord(sub);
    global.updateAiScoreBadge();
    updateFullWritingSummaryBar(sub);

    const statusEl = document.getElementById('aiSaveStatus');
    if (statusEl) {
      const now = new Date();
      statusEl.innerHTML = `<span style="color:var(--hl-green,#10b981);font-weight:700;display:inline-flex;align-items:center;gap:4px;">${wIcon('check', 13)}<span>Đã lưu điểm số ${overall ? `Band ${escHtml(overall)}` : ''} và nhận xét AI (${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')})</span></span>`;
    }
  };

  global.updateAiScoreBadge = function () {
    const input = document.getElementById('aiScoreOverall');
    const badgeVal = document.getElementById('aiOverallBadgeVal');
    const badge = document.getElementById('aiOverallBadge');
    if (!input || !badgeVal || !badge) return;

    const val = input.value.trim();
    if (val && !isNaN(val)) {
      badgeVal.textContent = `Band ${val}`;
      const num = parseFloat(val);
      if (num >= 7.5) {
        badge.style.background = 'rgba(16, 185, 129, 0.15)';
        badge.style.borderColor = '#10b981';
        badgeVal.style.color = '#10b981';
      } else if (num >= 6.5) {
        badge.style.background = 'rgba(37, 99, 235, 0.15)';
        badge.style.borderColor = '#2563eb';
        badgeVal.style.color = '#2563eb';
      } else {
        badge.style.background = 'rgba(245, 158, 11, 0.15)';
        badge.style.borderColor = '#f59e0b';
        badgeVal.style.color = '#f59e0b';
      }
    } else {
      badgeVal.textContent = 'Chưa chấm';
      badge.style.background = 'rgba(100, 116, 139, 0.12)';
      badge.style.borderColor = 'var(--border)';
      badgeVal.style.color = 'var(--muted)';
    }
  };

  global.pasteAiFeedbackFromClipboard = async function () {
    try {
      const text = await navigator.clipboard.readText();
      if (!text) {
        if (window.S4UI) window.S4UI.toast('warn', 'Bộ nhớ tạm (Clipboard) đang trống.');
        else alert('Bộ nhớ tạm (Clipboard) đang trống.');
        return;
      }
      const overallMatch = text.match(/(?:Overall|Band\s*Score|Overall\s*Band|Điểm\s*tổng)\s*[:=]?\s*([0-9](?:\.[05])?)/i);
      const trMatch = text.match(/(?:Task\s*Achievement|Task\s*Response|TR)\s*[:=]?\s*([0-9](?:\.[05])?)/i);
      const ccMatch = text.match(/(?:Coherence\s*(?:&|and)?\s*Cohesion|CC)\s*[:=]?\s*([0-9](?:\.[05])?)/i);
      const lrMatch = text.match(/(?:Lexical\s*Resource|LR|Từ\s*vựng)\s*[:=]?\s*([0-9](?:\.[05])?)/i);
      const graMatch = text.match(/(?:Grammatical\s*Range|GRA|Grammar|Ngữ\s*pháp)\s*[:=]?\s*([0-9](?:\.[05])?)/i);

      if (overallMatch) document.getElementById('aiScoreOverall').value = overallMatch[1];
      if (trMatch) document.getElementById('aiScoreTR').value = trMatch[1];
      if (ccMatch) document.getElementById('aiScoreCC').value = ccMatch[1];
      if (lrMatch) document.getElementById('aiScoreLR').value = lrMatch[1];
      if (graMatch) document.getElementById('aiScoreGRA').value = graMatch[1];

      const fbBox = document.getElementById('aiFeedbackText');
      if (fbBox) {
        if (!fbBox.value.trim()) {
          fbBox.value = text;
        } else {
          fbBox.value += '\n\n' + text;
        }
      }
      global.updateAiScoreBadge();
      if (typeof global.verifyPastedWritingFeedback === 'function') global.verifyPastedWritingFeedback();
      if (window.S4UI) window.S4UI.toast('success', 'Đã dán, nhận diện điểm số và tự động kiểm chứng trích dẫn!');
      else alert('Đã dán và tự động nhận diện điểm số từ Clipboard!');
    } catch (e) {
      if (window.S4UI) window.S4UI.alert('Trình duyệt yêu cầu quyền đọc Clipboard hoặc hãy dán thủ công bằng Ctrl+V vào ô nhận xét.', { title: 'Không đọc được Clipboard', tone: 'warn' });
      else alert('Trình duyệt yêu cầu quyền đọc Clipboard hoặc hãy dán thủ công bằng Ctrl+V vào ô nhận xét.');
    }
  };

  function markLessonCompleted(lessonId) {
    if (!lessonId) return;
    const doneList = getCompletedLessons();
    if (!doneList.includes(lessonId)) {
      doneList.push(lessonId);
      localStorage.setItem(STORAGE_KEY_DONE, JSON.stringify(doneList));
    }
    updateTopProgress();
    renderSidebar();
  }

  function updateTopProgress() {
    const doneList = getCompletedLessons();
    const courseDoneCount = doneList.filter(id => /^writing_u[1-5]_\d+$/.test(String(id)) || /^writing_pz_[1-3]$/.test(String(id))).length;
    const pill = document.getElementById('topProgText');
    if (pill) {
      pill.textContent = `Đã học: ${courseDoneCount} / ${allLessons.length} bài`;
    }
  }

  // =========================================================================
  // 4. RENDER SIDEBAR MỤC LỤC
  // =========================================================================
  function renderPracticeZoneSidebar(listEl, query, doneList) {
    const pzCatalog = WritingParser.getStudy4PzCatalog();
    const t1Total = pzCatalog.length ? pzCatalog.filter(p => p.tag === 'Task 1').length : 497;
    const t2Total = pzCatalog.length ? pzCatalog.filter(p => p.tag === 'Task 2').length : 686;
    const comboCount = (t1Total * t2Total).toLocaleString('en-US');

    let html = `
      <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:10px;">
        <div style="padding:10px 12px;border-radius:10px;background:rgba(37, 99, 235, 0.1);border:1.5px solid rgba(37,99,235,0.45);cursor:pointer;display:flex;align-items:center;gap:10px;transition:all 0.2s;"
             onclick="window.openWritingTestPicker();"
             title="Mở Kho đề Practice Zone đầy đủ (1,183 đề Study4 + lọc theo nguồn/dạng bài)">
          <span style="display:inline-flex;align-items:center;color:var(--primary);">${wIcon('book', 19)}</span>
          <div style="line-height:1.25;min-width:0;">
            <div style="font-size:12.5px;font-weight:800;color:var(--text);">Duyệt Kho 1,183 Đề Study4</div>
            <div style="font-size:11px;color:var(--muted);">${t1Total} Task 1 • ${t2Total} Task 2 • Lọc theo kỳ thi</div>
          </div>
        </div>
        <div style="padding:10px 12px;border-radius:10px;background:rgba(147, 51, 234, 0.12);border:1.5px dashed #9333ea;cursor:pointer;display:flex;align-items:center;gap:10px;transition:all 0.2s;"
             onclick="window.generateRandomWritingTest();"
             title="Tự động bốc ngẫu nhiên 1 Task 1 và 1 Task 2 từ kho Study4">
          <span style="display:inline-flex;align-items:center;color:#9333ea;">${wIcon('shuffle', 19)}</span>
          <div style="line-height:1.25;min-width:0;">
            <div style="font-size:12.5px;font-weight:800;color:var(--text);">Bốc đề Full Exam ngẫu nhiên</div>
            <div style="font-size:11px;color:var(--muted);">Kho ${comboCount} tổ hợp (Task 1 + 2)</div>
          </div>
        </div>
      </div>
      <div class="w-sb-pz-pills">
        <button type="button" class="w-sb-pz-pill ${sidebarPzFilter === 'all' ? 'active' : ''}" onclick="window.setSidebarPzFilter('all')">Tất cả</button>
        <button type="button" class="w-sb-pz-pill ${sidebarPzFilter === 'full' ? 'active' : ''}" onclick="window.setSidebarPzFilter('full')">Full (3)</button>
        <button type="button" class="w-sb-pz-pill ${sidebarPzFilter === 'task1' ? 'active' : ''}" onclick="window.setSidebarPzFilter('task1')">T1 (${t1Total})</button>
        <button type="button" class="w-sb-pz-pill ${sidebarPzFilter === 'task2' ? 'active' : ''}" onclick="window.setSidebarPzFilter('task2')">T2 (${t2Total})</button>
      </div>
    `;

    const matchSidebar = (hay) => (window.S4UI && typeof window.S4UI.matchesSearch === 'function')
      ? window.S4UI.matchesSearch(hay, query)
      : (!query || String(hay || '').toLowerCase().includes(query.toLowerCase()));

    // Curated Full Tests (pz_test_1..3 + any custom active non-Study4-part PZ test)
    const curatedTests = allLessons.filter(l => {
      if (l.unitId !== 'u_6') return false;
      if (sidebarPzFilter === 'task1' || sidebarPzFilter === 'task2') return false;
      if (!query) return true;
      return matchSidebar(`${l.title} ${l.chartType || ''} ${l.questionType || ''} ${l.topic || ''}`);
    });

    if (curatedTests.length > 0) {
      const isOpen = !isAllFoldersCollapsed || query.length > 0 || sidebarPzFilter === 'full';
      html += `
        <div class="folder-group">
          <div class="folder-header" onclick="this.nextElementSibling.style.display = this.nextElementSibling.style.display === 'none' ? 'flex' : 'none'">
            <span style="display:inline-flex;align-items:center;gap:6px;">${wIcon('folder', 13)}<span>Đề Full Chuẩn + Bài mẫu (${curatedTests.length})</span></span>
            <span style="font-size:10px;opacity:0.7;">▼</span>
          </div>
          <div class="folder-items" style="display:${isOpen ? 'flex' : 'none'};">
            ${curatedTests.map(it => {
              const isActive = activeLesson && activeLesson.id === it.id;
              const isDone = doneList.includes(it.id);
              return `
                <div class="lesson-item ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}" onclick="window.selectWritingLesson('${it.id}')">
                  <div style="min-width:0;flex:1;">
                    <div class="lesson-item-title">${escHtml(it.title)}</div>
                    <div class="lesson-item-sub">60p • 2 Tasks • Bài mẫu Simon Band 8+</div>
                  </div>
                  <div class="done-badge">${isDone ? wIcon('check', 11) : '•'}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    // Active Study4 PZ item banner if currently open and beyond current page window
    if (activeLesson && activeLesson.pzSource === 'study4') {
      html += `
        <div style="margin:6px 0 8px;padding:8px 10px;border-radius:8px;border:1.5px solid var(--primary);background:rgba(37,99,235,0.08);font-size:11.5px;">
          <div style="font-weight:800;color:var(--primary);margin-bottom:2px;display:inline-flex;align-items:center;gap:5px;">${wIcon('target', 12)}<span>Đang chọn Practice Zone:</span></div>
          <div style="font-weight:700;color:var(--text);line-height:1.35;">${escHtml(activeLesson.title)}</div>
        </div>
      `;
    }

    if (sidebarPzFilter !== 'full') {
      if (!pzCatalog.length) {
        html += `<div style="padding:18px 10px;text-align:center;color:var(--muted);font-size:12px;">Đang tải kho 1,183 đề Study4...</div>`;
        ensureWritingPzLoaded(() => { if (currentUnitId === 'u_6') renderSidebar(); });
      } else {
        const filteredPz = pzCatalog.filter(p => {
          if (sidebarPzFilter === 'task1' && p.tag !== 'Task 1') return false;
          if (sidebarPzFilter === 'task2' && p.tag !== 'Task 2') return false;
          if (!query) return true;
          return matchSidebar(`${p.title} ${p.subType || ''} ${p.seriesLabel || ''} ${p.prompt || ''}`);
        });

        const visiblePz = filteredPz.slice(0, sidebarPzLimit);
        const isOpen = !isAllFoldersCollapsed || query.length > 0 || sidebarPzFilter !== 'all';
        if (filteredPz.length === 0) {
          html += `<div class="s4-empty-state" style="margin-top:8px;padding:22px 12px;">
            <div style="color:var(--muted);">${wIcon('search', 24)}</div>
            <div style="font-size:13px;font-weight:800;color:var(--text);">Không tìm thấy đề Practice Zone</div>
            ${query ? `<div style="font-size:12px;">Từ khóa "<strong>${escHtml(query)}</strong>" không khớp đề nào.</div>` : ''}
            ${query ? `<button type="button" class="s4-pz-clear-chip" onclick="window.clearWritingSidebarSearch()">Xóa tìm kiếm</button>` : ''}
          </div>`;
        } else {
          html += `
            <div class="folder-group">
              <div class="folder-header" onclick="this.nextElementSibling.style.display = this.nextElementSibling.style.display === 'none' ? 'flex' : 'none'">
                <span style="display:inline-flex;align-items:center;gap:6px;">${wIcon('globe', 13)}<span>Kho Study4 (${filteredPz.length.toLocaleString('en-US')} đề)</span></span>
                <span style="font-size:10px;opacity:0.7;">▼</span>
              </div>
              <div class="folder-items" style="display:${isOpen ? 'flex' : 'none'};">
                ${visiblePz.map(p => {
                  const pid = `writing_pz_part_${p.id}`;
                  const isActive = activeLesson && activeLesson.id === pid;
                  const isDone = doneList.includes(pid);
                  const badge = p.tag === 'Task 1' ? 'T1' : 'T2';
                  const extra = [p.seriesLabel, p.sampleId ? 'Bài mẫu' : '', p.partnerId ? 'Cặp Full' : ''].filter(Boolean).join(' • ');
                  return `
                    <div class="lesson-item ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}" onclick="window.selectWritingLesson('${pid}')">
                      <div style="min-width:0;flex:1;">
                        <div class="lesson-item-title">[${badge}] ${escHtml(p.title)}</div>
                        <div class="lesson-item-sub">${escHtml(extra)}</div>
                      </div>
                      <div class="done-badge">${isDone ? wIcon('check', 11) : '•'}</div>
                    </div>
                  `;
                }).join('')}
                ${filteredPz.length > visiblePz.length ? `
                  <button type="button" class="btn mini-btn" style="width:100%;margin-top:6px;justify-content:center;font-weight:700;" onclick="window.loadMoreSidebarPz()">
                    ${wIcon('arrowDown', 13)}<span>Xem thêm (${Math.min(40, filteredPz.length - visiblePz.length)}/${(filteredPz.length - visiblePz.length).toLocaleString('en-US')} đề còn lại)</span>
                  </button>
                ` : ''}
              </div>
            </div>
          `;
        }
      }
    }

    listEl.innerHTML = html;
  }

  global.setSidebarPzFilter = function (filterKey) {
    sidebarPzFilter = filterKey || 'all';
    sidebarPzLimit = 30;
    renderSidebar();
  };

  global.loadMoreSidebarPz = function () {
    sidebarPzLimit += 40;
    renderSidebar();
  };

  function groupLessonsByFolder(lessons) {
    const folders = {};
    (lessons || []).forEach(l => {
      let groupName = 'Chung';
      if (l.type === 'theory') {
        groupName = (l.unitId === 'u_1') ? 'Lý thuyết Task 1' : 'Lý thuyết Task 2';
      } else if (l.chartType) {
        groupName = `Dạng ${l.chartType}`;
      } else if (l.questionType) {
        groupName = `${l.questionType}`;
      } else if (l.topic) {
        groupName = `${l.topic}`;
      } else if (l.unitId === 'u_6') {
        groupName = 'Đề Thi Thử Full Exam';
      }
      if (!folders[groupName]) folders[groupName] = [];
      folders[groupName].push(l);
    });
    return folders;
  }

  function getOrderedUnitLessons(lesson) {
    if (!lesson) return [];
    const pool = (typeof WritingParser !== 'undefined' && typeof WritingParser.getAllLessons === 'function')
      ? WritingParser.getAllLessons()
      : allLessons;
    const targetUnit = (lesson.type === 'theory') ? 'theory' : lesson.unitId;
    const raw = (pool || []).filter(l => (targetUnit === 'theory' ? l.type === 'theory' : l.unitId === targetUnit));
    return Object.values(groupLessonsByFolder(raw)).flat().filter(l => l && l.type !== 'practice_full');
  }

  function updateWritingLessonNav(lesson) {
    const prevBtn = document.getElementById('btnPrevWritingLesson');
    const nextBtn = document.getElementById('btnNextWritingLesson');
    const footerPrev = document.getElementById('btnFooterPrevLesson');
    const footerNext = document.getElementById('btnFooterNextLesson');
    const footerDone = document.getElementById('btnFooterMarkDone');
    const footerNav = document.getElementById('studioBottomLessonNav');
    const ordered = getOrderedUnitLessons(lesson);
    const idx = lesson ? ordered.findIndex(l => l.id === lesson.id) : -1;
    const hasPrev = idx > 0;
    const hasNext = idx >= 0 && idx < ordered.length - 1;
    const prevTitle = hasPrev ? `Bài trước: ${ordered[idx - 1].title}` : 'Đã ở bài đầu tiên của mục này';
    const nextTitle = hasNext ? `Bài tiếp: ${ordered[idx + 1].title}` : 'Đã ở bài cuối cùng của mục này';
    if (prevBtn) { prevBtn.disabled = !hasPrev; prevBtn.title = prevTitle; }
    if (nextBtn) { nextBtn.disabled = !hasNext; nextBtn.title = nextTitle; }
    if (footerPrev) { footerPrev.disabled = !hasPrev; footerPrev.title = prevTitle; }
    if (footerNext) { footerNext.disabled = !hasNext; footerNext.title = nextTitle; }
    if (footerNav) footerNav.style.display = (lesson && lesson.type === 'practice_full') ? 'none' : 'flex';
    if (footerDone && lesson) {
      const isDone = getCompletedLessons().includes(lesson.id);
      footerDone.classList.toggle('completed', isDone);
      footerDone.innerHTML = `${wIcon('check', 14)}<span>${isDone ? 'Đã hoàn thành' : 'Đánh dấu Đã học'}</span>`;
    }
  }

  global.navigateWritingLesson = function (delta) {
    if (!activeLesson) return;
    const ordered = getOrderedUnitLessons(activeLesson);
    const idx = ordered.findIndex(l => l.id === activeLesson.id);
    if (idx < 0) return;
    const nextLesson = ordered[idx + delta];
    if (!nextLesson) return;
    global.selectWritingLesson(nextLesson.id);
  };

  function renderSidebar() {
    const listEl = document.getElementById('lessonList');
    if (!listEl) return;

    const query = (document.getElementById('searchInput')?.value || '').trim();
    const doneList = getCompletedLessons();
    const essays = getSavedEssays();

    if (currentUnitId === 'u_6') {
      renderPracticeZoneSidebar(listEl, query, doneList);
      return;
    }

    let lessonsInUnit = allLessons.filter(l => {
      if (currentUnitId === 'theory') return l.type === 'theory';
      return l.unitId === currentUnitId;
    });

    if (query) {
      lessonsInUnit = lessonsInUnit.filter(l => {
        const full = l.title + ' ' + (l.topic || '') + ' ' + (l.chartType || '') + ' ' + (l.questionType || '');
        return (window.S4UI && typeof window.S4UI.matchesSearch === 'function')
          ? window.S4UI.matchesSearch(full, query)
          : full.toLowerCase().includes(query.toLowerCase());
      });
    }

    const folders = groupLessonsByFolder(lessonsInUnit);

    if (Object.keys(folders).length === 0) {
      listEl.innerHTML = `
        <div class="s4-empty-state" style="margin-top:8px;padding:24px 12px;">
          <div style="color:var(--muted);">${wIcon('search', 26)}</div>
          <div style="font-size:13.5px;font-weight:800;color:var(--text);">Không tìm thấy bài học phù hợp</div>
          ${query ? `<div style="font-size:12px;">Từ khóa "<strong>${escHtml(query)}</strong>" không khớp bài nào.</div>` : ''}
          ${query ? `<button type="button" class="s4-pz-clear-chip" onclick="window.clearWritingSidebarSearch()">Xóa tìm kiếm</button>` : ''}
        </div>
      `;
      return;
    }

    let html = '';

    Object.entries(folders).forEach(([folderName, items]) => {
      const isOpen = !isAllFoldersCollapsed || query.length > 0;
      html += `
        <div class="folder-group">
          <div class="folder-header" onclick="this.nextElementSibling.style.display = this.nextElementSibling.style.display === 'none' ? 'flex' : 'none'">
            <span style="display:inline-flex;align-items:center;gap:6px;">${wIcon('folder', 13)}<span>${folderName} (${items.length})</span></span>
            <span style="font-size:10px;opacity:0.7;">▼</span>
          </div>
          <div class="folder-items" style="display:${isOpen ? 'flex' : 'none'};">
            ${items.map(it => {
              const isActive = activeLesson && activeLesson.id === it.id;
              const isDone = doneList.includes(it.id);
              const draft = essays[it.id];
              const subText = (it.type === 'theory')
                ? 'Video bài giảng & Slide'
                : (it.unitId === 'u_6' ? 'Thi thử 60 phút • 2 Tasks' : (draft ? `Đã viết ${draft.wordCount} từ` : `Mẫu: ${it.sampleWordCount} từ • ${it.topic || it.chartType || ''}`));

              return `
                <div class="lesson-item ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}" onclick="window.selectWritingLesson('${it.id}')">
                  <div style="min-width:0;flex:1;">
                    <div class="lesson-item-title">${it.title}</div>
                    <div class="lesson-item-sub">${subText}</div>
                  </div>
                  <div class="done-badge" title="${isDone ? 'Đã hoàn thành' : 'Chưa hoàn thành'}">
                    ${isDone ? wIcon('check', 11) : '•'}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    });

    listEl.innerHTML = html;
  }

  let writingSearchTimer = null;
  global.filterWritingSidebar = function () {
    clearTimeout(writingSearchTimer);
    writingSearchTimer = setTimeout(renderSidebar, 180);
  };
  global.clearWritingSidebarSearch = function () {
    clearTimeout(writingSearchTimer);
    const inp = document.getElementById('searchInput');
    if (inp) {
      inp.value = '';
      if (window.S4UI && typeof window.S4UI.syncSearchClear === 'function') window.S4UI.syncSearchClear(inp);
      try { inp.focus({ preventScroll: true }); } catch (e) {}
    }
    renderSidebar();
  };

  global.toggleAllWritingFolders = function () {
    isAllFoldersCollapsed = !isAllFoldersCollapsed;
    const btn = document.getElementById('btnToggleAll');
    if (btn) btn.textContent = isAllFoldersCollapsed ? 'Mở rộng' : 'Thu gọn';
    renderSidebar();
  };

  // =========================================================================
  // 5. CHỌN BÀI HỌC VÀ NẠP VÀO STUDIO
  // =========================================================================
  global.selectWritingLesson = function (lessonId) {
    const sid = String(lessonId || '');
    const lesson = WritingParser.getLessonById(sid);
    if (!lesson) {
      if (sid.startsWith('writing_pz_part_') || sid.startsWith('writing_pz_pair_')) {
        ensureWritingPzLoaded(() => {
          const resolved = WritingParser.getLessonById(sid);
          if (resolved) global.selectWritingLesson(sid);
        });
      }
      return;
    }

    activeLesson = lesson;
    localStorage.setItem(STORAGE_KEY_LAST, sid);

    if (window.innerWidth <= 1024) {
      global.toggleWritingSidebar(false);
    }

    renderSidebar();
    loadLessonToStudio(lesson);
  };

  function loadLessonToStudio(lesson) {
    const pzContainer = document.getElementById('practiceZoneContainer');
    const lobbyContainer = document.getElementById('practiceZoneLobby');
    const studioContainer = document.getElementById('studioContainer');
    const reviewContainer = document.getElementById('reviewContainer');
    const freeContainer = document.getElementById('freeGraderContainer');
    if (freeContainer) freeContainer.style.display = 'none';

    if (lesson && currentUnitId === 'free') {
      currentUnitId = (lesson.type === 'theory') ? 'theory' : (lesson.unitId || 'u_3');
      setupTopSwitch();
    }

    if (lesson && lesson._stub && lesson.unitId && lesson.unitId !== 'u_6') {
      if (lobbyContainer) lobbyContainer.style.display = 'none';
      if (pzContainer) pzContainer.style.display = 'none';
      if (reviewContainer) reviewContainer.style.display = 'none';
      document.body.classList.remove('s4-cbt-mode', 'in-cbt-mode');
      if (studioContainer) studioContainer.style.display = 'flex';
      const targetId = lesson.id;
      const uId = lesson.unitId;
      const leftPane = document.getElementById('studioLeftPane');
      const titleEl = document.getElementById('studioLessonTitle');
      if (titleEl) titleEl.textContent = lesson.title || 'Đang tải bài học...';
      if (leftPane) {
        leftPane.innerHTML = '<div style="padding:22px 16px;font-size:13.5px;font-weight:700;color:var(--muted,#94a3b8);">Đang nạp nội dung học phần…</div>';
      }
      ensureWritingUnitLoaded(uId, (ok) => {
        const hydrated = WritingParser.getLessonById(targetId);
        if (currentUnitId === 'free') return;
        if (ok && hydrated && !hydrated._stub && activeLesson && activeLesson.id === targetId) {
          activeLesson = hydrated;
          renderSidebar();
          loadLessonToStudio(hydrated);
        } else if (!ok && leftPane && activeLesson && activeLesson.id === targetId) {
          leftPane.innerHTML = `<div style="padding:20px 16px;border-radius:14px;background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.3);color:var(--text,#f8fafc);font-size:13.5px;line-height:1.5;">
            <div style="font-weight:800;margin-bottom:6px;">Không tải được gói dữ liệu học phần (${escHtml(uId)}).</div>
            <div style="font-size:12.5px;opacity:0.85;margin-bottom:10px;">Kiểm tra kết nối mạng (hoặc mở lại khi có mạng để bộ nhớ đệm lưu offline).</div>
            <button type="button" class="btn btn-primary" onclick="window.selectWritingLesson('${escJsAttr(targetId)}')">Thử tải lại</button>
          </div>`;
        }
      });
      return;
    }

    // 0. Nếu là bài thi thử Practice Zone (Full Exam 60 phút hoặc Luyện từng Task 20p/40p)
    if (lesson.type === 'practice_full') {
      if (studioContainer) studioContainer.style.display = 'none';
      if (reviewContainer) reviewContainer.style.display = 'none';
      if (pzContainer) pzContainer.style.display = 'none';
      if (lobbyContainer) lobbyContainer.style.display = 'block';

      if (lesson.preferredMode === 'task1') {
        lobbySelectedMode = 'task1';
        lobbySelectedTimer = 20;
      } else if (lesson.preferredMode === 'task2') {
        lobbySelectedMode = 'task2';
        lobbySelectedTimer = 40;
      } else {
        lobbySelectedMode = 'both';
        lobbySelectedTimer = 60;
      }

      // Chưa kích hoạt CBT Exam Mode để thí sinh thao tác chọn cấu hình thoải mái tại sảnh
      document.body.classList.remove('s4-cbt-mode', 'in-cbt-mode');
      renderWritingLobby(lesson);
      return;
    } else {
      if (lobbyContainer) lobbyContainer.style.display = 'none';
      if (pzContainer) pzContainer.style.display = 'none';
      document.body.classList.remove('s4-cbt-mode', 'in-cbt-mode');
      if (studioContainer) studioContainer.style.display = 'flex';
      if (reviewContainer) reviewContainer.style.display = 'none';
    }

    const unitTag = document.getElementById('studioUnitTag');
    const lessonTitle = document.getElementById('studioLessonTitle');
    const timerBox = document.getElementById('studioTimer');
    const submitBtn = document.getElementById('btnSubmitEssay');
    const submitBottomBtn = document.getElementById('btnSubmitBottom');
    const modeTabs = document.getElementById('lessonModeTabs');

    if (unitTag) unitTag.textContent = `${lesson.category.toUpperCase()} • ${lesson.unitName.toUpperCase()}`;
    if (lessonTitle) lessonTitle.textContent = lesson.title;
    updateWritingLessonNav(lesson);

    // 1. Nếu là bài lý thuyết
    if (lesson.type === 'theory') {
      if (modeTabs) modeTabs.style.display = 'none';
      if (timerBox) timerBox.style.display = 'none';
      if (submitBtn) {
        submitBtn.innerHTML = `${wIcon('check', 14)}<span>Đã hiểu bài giảng</span>`;
        submitBtn.onclick = () => {
          markLessonCompleted(lesson.id);
          updateWritingLessonNav(lesson);
          if (window.S4UI) window.S4UI.toast('success', 'Đã ghi nhận hoàn thành bài học lý thuyết này!');
          else alert('Đã ghi nhận hoàn thành bài học lý thuyết này!');
        };
      }
      renderTheoryContent(lesson);
      return;
    }

    // 2. Nếu là bài thực hành (Unit 3, 4, 5) hoặc Practice Zone
    const rightPane = document.getElementById('studioRightPane');
    if (rightPane) rightPane.style.display = 'flex';
    if (modeTabs) modeTabs.style.display = 'flex';
    if (timerBox) timerBox.style.display = (currentLessonMode === 'essay') ? 'inline-flex' : 'none';
    if (submitBtn) {
      submitBtn.textContent = 'Nộp bài & Đối chiếu';
      submitBtn.onclick = submitEssayAndReview;
    }
    if (submitBottomBtn) {
      submitBottomBtn.onclick = submitEssayAndReview;
    }

    // Render cột trái (Đề bài & Biểu đồ)
    renderPromptSection(lesson);

    // Mặc định về tab sample khi chọn bài mới
    currentWriteIndex = 0;
    global.switchLessonMode(currentLessonMode || 'sample');
  }

  // =========================================================================
  // 6. ĐIỀU KHIỂN CÁC CHẾ ĐỘ HỌC TẬP (5 MODES)
  // =========================================================================
  global.switchLessonMode = function (mode) {
    currentLessonMode = mode;

    // Cập nhật nút active
    document.querySelectorAll('.w-mode-btn').forEach(b => b.classList.remove('active'));
    const btn = document.getElementById(`modeBtn_${mode}`);
    if (btn) btn.classList.add('active');

    // Ẩn tất cả panes
    const panes = ['paneModeSample', 'paneModeWrite', 'paneModeVocab', 'paneModeGrammar', 'paneModeEssay'];
    panes.forEach(pId => {
      const p = document.getElementById(pId);
      if (p) p.style.display = 'none';
    });

    // Hiện pane tương ứng
    const targetMap = {
      'sample': 'paneModeSample',
      'write': 'paneModeWrite',
      'vocab': 'paneModeVocab',
      'grammar': 'paneModeGrammar',
      'essay': 'paneModeEssay'
    };

    const targetPane = document.getElementById(targetMap[mode]);
    if (targetPane) targetPane.style.display = 'flex';

    const timerBox = document.getElementById('studioTimer');
    if (timerBox) timerBox.style.display = (mode === 'essay') ? 'inline-flex' : 'none';

    if (!activeLesson) return;

    if (mode === 'sample') renderSampleMode(activeLesson);
    else if (mode === 'write') renderWriteMode(activeLesson);
    else if (mode === 'vocab') renderVocabMode(activeLesson);
    else if (mode === 'grammar') renderGrammarMode(activeLesson);
    else if (mode === 'essay') renderEssayMode(activeLesson);
  };

  function highlightSampleSentenceVocab(rawText, vocabWords, includeMeaning) {
    const baseText = String(rawText || '');
    if (!Array.isArray(vocabWords) || vocabWords.length === 0) return baseText;

    const sorted = vocabWords
      .filter(vw => vw && vw.word && String(vw.word).trim())
      .slice()
      .sort((a, b) => String(b.word).trim().length - String(a.word).trim().length);

    let segments = [{ text: baseText, locked: false }];
    sorted.forEach(vw => {
      const clean = String(vw.word).trim();
      const escaped = escapeRegExp(clean);
      const prefix = /^[a-z0-9]/i.test(clean) ? '\\b' : '';
      const suffix = /[a-z]$/i.test(clean) ? '(?:es|s|ed|ing|d)?\\b' : '';
      const re = new RegExp(prefix + '(' + escaped + suffix + ')', 'gi');
      const pill = includeMeaning && vw.meaning ? `<span class="vocab-meaning-pill">[${vw.meaning}]</span>` : '';

      const nextSegments = [];
      segments.forEach(seg => {
        if (seg.locked || !seg.text) {
          nextSegments.push(seg);
          return;
        }
        let lastIdx = 0;
        let m;
        re.lastIndex = 0;
        while ((m = re.exec(seg.text)) !== null) {
          if (m.index > lastIdx) {
            nextSegments.push({ text: seg.text.slice(lastIdx, m.index), locked: false });
          }
          nextSegments.push({ text: `<span class="vocab-word-hl">${m[1]}</span>${pill}`, locked: true });
          lastIdx = m.index + m[0].length;
          if (m[0].length === 0) {
            re.lastIndex++;
          }
        }
        if (lastIdx < seg.text.length) {
          nextSegments.push({ text: seg.text.slice(lastIdx), locked: false });
        }
      });
      segments = nextSegments;
    });

    return segments.map(s => s.text).join('');
  }

  // 6.1 MODE: BÀI MẪU & SONG NGỮ
  function renderSampleMode(lesson) {
    const box = document.getElementById('sampleContentBox');
    if (!box) return;

    if (!lesson.sampleSentences || lesson.sampleSentences.length === 0) {
      box.innerHTML = `<p style="color:var(--muted);font-style:italic;">Bài học này chưa có câu bài mẫu chi tiết.</p>`;
      return;
    }

    let html = '';
    lesson.sampleSentences.forEach((s, sIdx) => {
      const sentenceHtml = highlightSampleSentenceVocab(s.en, s.vocabWords, showSampleMeaning);

      // Nhãn vai trò câu học thuật
      let roleBadge = '';
      if (showSampleRoles && s.roleLabel) {
        const roleClass = `role-${s.role || 'detail'}`;
        roleBadge = `<span class="sentence-role-tag ${roleClass}">${wIcon('tag', 11)} ${s.roleLabel}</span> `;
      }

      html += `
        <div class="w-sample-p">
          ${roleBadge}
          <span class="w-sample-sentence" id="sentence_${sIdx}">
            ${sentenceHtml}
          </span>
        </div>
      `;
    });

    box.innerHTML = html;
  }

  global.toggleSampleMeaning = function () {
    showSampleMeaning = !showSampleMeaning;
    const btn = document.getElementById('btnToggleMeaning');
    if (btn) {
      const span = btn.querySelector('span:last-child');
      if (span) span.textContent = showSampleMeaning ? 'Đang hiện nghĩa tiếng Việt' : 'Ẩn nghĩa tiếng Việt';
      else btn.textContent = showSampleMeaning ? 'Đang hiện nghĩa tiếng Việt' : 'Ẩn nghĩa tiếng Việt';
      btn.classList.toggle('active', showSampleMeaning);
    }
    if (activeLesson) renderSampleMode(activeLesson);
  };

  global.toggleSampleRoles = function () {
    showSampleRoles = !showSampleRoles;
    const btn = document.getElementById('btnToggleRoles');
    if (btn) {
      const span = btn.querySelector('span:last-child');
      if (span) span.textContent = showSampleRoles ? 'Đang hiện vai trò câu' : 'Hiện vai trò câu';
      else btn.textContent = showSampleRoles ? 'Đang hiện vai trò câu' : 'Hiện vai trò câu';
      btn.classList.toggle('active', showSampleRoles);
    }
    if (activeLesson) renderSampleMode(activeLesson);
  };

  global.copySampleEssay = function () {
    if (!activeLesson || !activeLesson.sampleText) return;
    navigator.clipboard.writeText(activeLesson.sampleText).then(() => {
      if (window.S4UI) window.S4UI.toast('success', 'Đã sao chép toàn bộ bài mẫu Band 8.0+ vào bộ nhớ tạm!');
      else alert('Đã sao chép toàn bộ bài mẫu Band 8.0+ vào bộ nhớ tạm!');
    }).catch(() => {
      if (window.S4UI) window.S4UI.prompt('Không thể sao chép tự động, hãy chọn và chép bài mẫu bên dưới:', activeLesson.sampleText, { title: 'Sao chép bài mẫu', multiline: true, readOnly: true, confirmText: 'Đóng' });
    });
  };

  // 6.2 MODE: LUYỆN VIẾT CÂU (WORD UNSCRAMBLE)
  function renderWriteMode(lesson) {
    const box = document.getElementById('writeExerciseBox');
    if (!box) return;

    const exercises = lesson.writeExercises || [];
    if (exercises.length === 0) {
      box.innerHTML = `<p style="color:var(--muted);font-style:italic;">Bài học này không có bài tập luyện viết câu.</p>`;
      return;
    }

    if (currentWriteIndex >= exercises.length) currentWriteIndex = 0;
    const ex = exercises[currentWriteIndex];

    const promptWords = ex.prompt.split('/').map(w => w.trim()).filter(Boolean);
    const promptDisplay = promptWords.join(' <span class="slash">/</span> ');

    box.innerHTML = `
      <div class="w-write-header">
        <span style="display:inline-flex;align-items:center;gap:6px;">${wIcon('edit', 14)}<span>BÀI TẬP VIẾT CÂU HOÀN CHỈNH</span></span>
        <span style="color:var(--primary);">Câu ${currentWriteIndex + 1} / ${exercises.length}</span>
      </div>

      <div class="w-write-prompt-box">
        ${promptDisplay}
      </div>

      <div class="w-write-input-box">
        <textarea class="w-write-textarea" id="writeInputArea" placeholder="Nhập câu tiếng Anh hoàn chỉnh (viết hoa chữ đầu, chia thì động từ, thêm dấu câu)..."></textarea>
      </div>

      <div class="w-write-feedback" id="writeFeedbackBox"></div>

      <div class="w-write-actions">
        <div style="display:flex;gap:6px;">
          <button type="button" class="btn btn-primary" onclick="window.checkWriteAnswer()">${wIcon('check', 14)}<span>Kiểm tra</span></button>
          <button type="button" class="btn mini-btn" onclick="window.showWriteHint()">${wIcon('lightbulb', 13)}<span>Xem đáp án</span></button>
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" class="btn mini-btn" onclick="window.prevWriteExercise()" ${currentWriteIndex === 0 ? 'disabled' : ''}>${wIcon('chevronLeft', 13)}<span>Câu trước</span></button>
          <button type="button" class="btn mini-btn" onclick="window.nextWriteExercise()" ${currentWriteIndex === exercises.length - 1 ? 'disabled' : ''}><span>Câu tiếp</span>${wIcon('chevronRight', 13)}</button>
        </div>
      </div>
    `;

    const inputArea = document.getElementById('writeInputArea');
    if (inputArea) inputArea.focus();
  }

  global.checkWriteAnswer = function () {
    if (!activeLesson || !activeLesson.writeExercises) return;
    const ex = activeLesson.writeExercises[currentWriteIndex];
    if (!ex) return;

    const userVal = (document.getElementById('writeInputArea')?.value || '').trim();
    const correctVal = ex.answer.trim();
    const fb = document.getElementById('writeFeedbackBox');
    if (!fb) return;

    const cleanUser = userVal.toLowerCase().replace(/[^a-z0-9]/g, '');
    const cleanCorrect = correctVal.toLowerCase().replace(/[^a-z0-9]/g, '');

    if (cleanUser === cleanCorrect) {
      fb.className = 'w-write-feedback correct';
      fb.innerHTML = `<span style="display:inline-flex;align-items:center;gap:5px;">${wIcon('check', 14)}<strong>Chính xác xuất sắc!</strong></span> Câu viết rất chuẩn ngữ pháp và từ vựng.`;
    } else {
      fb.className = 'w-write-feedback wrong';
      fb.innerHTML = `<span style="display:inline-flex;align-items:center;gap:5px;">${wIcon('x', 14)}<strong>Chưa chính xác:</strong></span><br>• Đáp án đúng: <em style="color:#fff;">${correctVal}</em>`;
    }
  };

  global.showWriteHint = function () {
    if (!activeLesson || !activeLesson.writeExercises) return;
    const ex = activeLesson.writeExercises[currentWriteIndex];
    if (!ex) return;
    const fb = document.getElementById('writeFeedbackBox');
    if (fb) {
      fb.className = 'w-write-feedback correct';
      fb.innerHTML = `<span style="display:inline-flex;align-items:center;gap:5px;">${wIcon('lightbulb', 14)}<strong>Đáp án chuẩn:</strong></span><br><em style="color:#fff;">${ex.answer}</em>`;
    }
  };

  global.nextWriteExercise = function () {
    if (!activeLesson || !activeLesson.writeExercises) return;
    if (currentWriteIndex < activeLesson.writeExercises.length - 1) {
      currentWriteIndex++;
      renderWriteMode(activeLesson);
    }
  };

  global.prevWriteExercise = function () {
    if (currentWriteIndex > 0) {
      currentWriteIndex--;
      renderWriteMode(activeLesson);
    }
  };

  // 6.3 MODE: TỪ VỰNG ĂN ĐIỂM
  function renderVocabMode(lesson) {
    const box = document.getElementById('vocabExerciseBox');
    if (!box) return;

    const vocabList = lesson.vocabList || [];
    if (vocabList.length === 0) {
      box.innerHTML = `<p style="color:var(--muted);font-style:italic;">Chưa có danh sách từ vựng cho bài học này.</p>`;
      return;
    }

    let html = `
      <div style="font-size:13px;font-weight:800;color:var(--primary);margin-bottom:12px;text-transform:uppercase;display:flex;align-items:center;gap:6px;">
        ${wIcon('sparkles', 15)}<span>TỔNG HỢP ${vocabList.length} CỤM TỪ VỰNG HỌC THUẬT GHI ĐIỂM TRONG BÀI MẪU</span>
      </div>
      <div class="w-vocab-grid">
    `;

    vocabList.forEach(v => {
      html += `
        <div class="w-vocab-item">
          <div class="w-vocab-item-en">
            <span>${v.word}</span>
            <button type="button" style="background:none;border:none;cursor:pointer;color:var(--primary);display:inline-flex;align-items:center;" onclick="window.speakText('${v.word.replace(/'/g, "\\'")}')" title="Phát âm" aria-label="Phát âm">${wIcon('volume', 15)}</button>
          </div>
          <div class="w-vocab-item-vi">→ ${v.meaning || '(Chưa có nghĩa)'}</div>
        </div>
      `;
    });

    html += `</div>`;
    box.innerHTML = html;
  }

  global.speakText = function (text, lang) {
    if (!text) return;
    if (global.S4UI && typeof global.S4UI.speakEnglish === 'function') {
      global.S4UI.speakEnglish(text, { lang: lang || 'en-US', rate: 0.95 });
      return;
    }
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang || 'en-US';
    window.speechSynthesis.speak(utter);
  };

  // 6.4 MODE: LUYỆN TẬP NGỮ PHÁP (GRAMMAR PRACTICE)
  function renderGrammarMode(lesson) {
    const box = document.getElementById('grammarExerciseBox');
    if (!box) return;

    const gHtml = lesson.grammarHtml || '';
    if (!gHtml) {
      box.innerHTML = `<p style="color:var(--muted);font-style:italic;">Bài học này không có bài tập ngữ pháp chuyên sâu.</p>`;
      return;
    }

    // Bóc tách grammarHtml thành các ô input tương tác
    let count = 0;
    let processedHtml = gHtml.replace(/<span class="essay-error" data-error="([^"]*)">([\s\S]*?)<\/span>/gi, (match, wrong, correct) => {
      count++;
      const cleanCorrect = correct.replace(/<[^>]*>/g, '').trim();
      const placeholder = wrong ? wrong : '...';
      return `<input type="text" class="w-grammar-input" data-index="${count}" data-correct="${cleanCorrect}" data-wrong="${wrong}" placeholder="${placeholder}" autocomplete="off" spellcheck="false">`;
    });

    processedHtml = processedHtml
      .replace(/<div class="problem-controls[\s\S]*?<\/div>/gi, '')
      .replace(/<div class="problem-grammar">/gi, '')
      .replace(/<\/div>\s*$/gi, '');

    box.innerHTML = `
      <div style="font-size:12.5px;color:var(--muted);margin-bottom:14px;line-height:1.6;display:flex;align-items:flex-start;gap:6px;">
        <span style="color:var(--primary);margin-top:2px;">${wIcon('lightbulb', 14)}</span>
        <em>Hãy quan sát các ô trống trong bài văn dưới đây, phát hiện lỗi ngữ pháp (hoặc dạng từ sai) và gõ từ đúng vào ô trống, sau đó bấm <strong>Kiểm tra</strong>:</em>
      </div>
      <div>${processedHtml}</div>
    `;

    box.querySelectorAll('.w-grammar-input').forEach(input => {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          global.checkGrammarAnswers();
        }
      });
    });
  }

  global.checkGrammarAnswers = function () {
    const inputs = document.querySelectorAll('#grammarExerciseBox .w-grammar-input');
    if (!inputs || inputs.length === 0) return;

    let correctCount = 0;
    inputs.forEach(inp => {
      const userVal = (inp.value || '').trim().toLowerCase();
      const correctVal = (inp.dataset.correct || '').trim().toLowerCase();

      let nextEl = inp.nextElementSibling;
      if (nextEl && nextEl.classList.contains('w-grammar-hint')) {
        nextEl.remove();
      }

      if (userVal === correctVal) {
        correctCount++;
        inp.classList.remove('wrong');
        inp.classList.add('correct');
      } else {
        inp.classList.remove('correct');
        inp.classList.add('wrong');
        const hint = document.createElement('span');
        hint.className = 'w-grammar-hint';
        hint.textContent = `→ ${inp.dataset.correct}`;
        inp.insertAdjacentElement('afterend', hint);
      }
    });

    if (window.S4UI) {
      window.S4UI.alert(`Đúng ${correctCount} / ${inputs.length} vị trí!`, {
        title: 'Kết quả kiểm tra ngữ pháp',
        icon: 'chart',
        tone: correctCount === inputs.length ? 'success' : 'primary',
        confirmText: 'Đóng'
      });
    } else {
      alert(`Kết quả kiểm tra ngữ pháp: Đúng ${correctCount} / ${inputs.length} vị trí!`);
    }
  };

  global.showGrammarAnswers = function () {
    const inputs = document.querySelectorAll('#grammarExerciseBox .w-grammar-input');
    inputs.forEach(inp => {
      inp.value = inp.dataset.correct || '';
      inp.classList.remove('wrong');
      inp.classList.add('correct');
      let nextEl = inp.nextElementSibling;
      if (nextEl && nextEl.classList.contains('w-grammar-hint')) {
        nextEl.remove();
      }
    });
  };

  global.clearGrammarAnswers = function () {
    const inputs = document.querySelectorAll('#grammarExerciseBox .w-grammar-input');
    inputs.forEach(inp => {
      inp.value = '';
      inp.classList.remove('wrong', 'correct');
      let nextEl = inp.nextElementSibling;
      if (nextEl && nextEl.classList.contains('w-grammar-hint')) {
        nextEl.remove();
      }
    });
  };

  // 6.5 MODE: PHÒNG VIẾT CẢ BÀI
  function renderEssayMode(lesson) {
    const editor = document.getElementById('essayEditor');
    const minWEl = document.getElementById('minWordTarget');

    if (minWEl) {
      const minW = (lesson.category === 'Task 1') ? 150 : 250;
      minWEl.textContent = `(Mục tiêu: ${minW} từ)`;
    }

    const essays = getSavedEssays();
    const draft = essays[lesson.id];
    if (editor) {
      editor.value = (draft && draft.text) ? draft.text : '';
      handleEditorInput();
    }

    const duration = (lesson.category === 'Task 1') ? 1200 : 2400;
    startTimer(duration);
  }

  // =========================================================================
  // 7. RENDER ĐỀ BÀI & BIỂU ĐỒ (CỘT TRÁI)
  // =========================================================================
  function renderPromptSection(lesson) {
    const pane = document.getElementById('studioLeftPane');
    if (!pane) return;

    let chartHtml = '';
    if (lesson.images && lesson.images.length > 0) {
      chartHtml = `
        <div class="w-chart-wrap">
          ${renderChartImagesHtml(lesson.images, 'w-chart-img', 'Biểu đồ đề bài')}
          <div style="font-size:11px;color:var(--muted);margin-top:6px;display:inline-flex;align-items:center;gap:4px;">${wIcon('search', 12)}<span>Nhấp vào ảnh để phóng to toàn màn hình</span></div>
        </div>
      `;
    }

    let outlineHtml = '';
    if (lesson.outline && lesson.outline.length > 0) {
      outlineHtml = `
        <div class="w-collapse-box">
          <div class="w-collapse-header" onclick="this.nextElementSibling.style.display = this.nextElementSibling.style.display === 'none' ? 'block' : 'none'">
            <span style="display:inline-flex;align-items:center;gap:5px;">${wIcon('lightbulb', 13)}<span>Gợi ý Dàn ý 4 phần (Outline Strategy)</span></span>
            <span>▼</span>
          </div>
          <div class="w-collapse-body">
            ${lesson.outline.map(o => `
              <div style="margin-bottom:6px;">
                <strong style="color:var(--text);font-size:12px;">• ${o.section}:</strong> <span style="color:var(--muted);font-size:12px;">${o.guide}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    pane.innerHTML = `
      <div class="w-prompt-card">
        <div class="w-prompt-lbl" style="display:inline-flex;align-items:center;gap:5px;">${wIcon('file', 13)}<span>ĐỀ BÀI (EXAM QUESTION)</span></div>
        <div class="w-prompt-desc">${lesson.prompt || 'Đang cập nhật đề bài...'}</div>
      </div>
      ${chartHtml}
      ${outlineHtml}
    `;
  }

  function renderTheoryContent(lesson) {
    const pane = document.getElementById('studioLeftPane');
    if (!pane) return;

    let videoHtml = '';
    if (lesson.youtubeId) {
      videoHtml = `
        <div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:10px;margin-bottom:16px;background:#000;">
          <iframe
            src="https://www.youtube-nocookie.com/embed/${lesson.youtubeId}?rel=0"
            style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          ></iframe>
        </div>
      `;
    }

    let slidesHtml = '';
    if (lesson.images && lesson.images.length > 0) {
      slidesHtml = `
        <div style="margin-top:16px;">
          <h4 style="font-size:13px;font-weight:700;margin-bottom:8px;color:var(--text);display:flex;align-items:center;gap:6px;">${wIcon('layers', 14)}<span>Slide & Sơ đồ Hướng dẫn:</span></h4>
          <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:10px;">
            ${lesson.images.map(img => `
              <img src="${img}" alt="Slide" style="width:100%;border-radius:8px;border:1px solid var(--border);cursor:zoom-in;" onclick="window.openLightbox('${img}')">
            `).join('')}
          </div>
        </div>
      `;
    }

    pane.innerHTML = `
      <div>
        ${videoHtml}
        <div class="w-prompt-card">
          <div class="w-prompt-lbl" style="display:inline-flex;align-items:center;gap:5px;">${wIcon('book', 13)}<span>Giáo Trình & Lý Thuyết Phương Pháp Viết</span></div>
          <div class="w-prompt-desc" style="font-size:14.5px;line-height:1.7;">
            ${lesson.htmlContent || '<p>Hãy xem kỹ video bài giảng phía trên để nắm trọn vẹn phương pháp làm bài.</p>'}
          </div>
        </div>
        ${slidesHtml}
      </div>
    `;

    // Ẩn pane right khi học lý thuyết
    const rightPane = document.getElementById('studioRightPane');
    if (rightPane) rightPane.style.display = 'none';
  }

  // =========================================================================
  // 8. TIMER & WORD COUNT & AUTOSAVE
  // =========================================================================
  function startTimer(seconds) {
    clearInterval(timerInterval);
    timerSecondsLeft = seconds;
    isTimerRunning = true;
    updateTimerDisplay();

    timerInterval = setInterval(() => {
      if (!isTimerRunning) return;
      timerSecondsLeft--;
      updateTimerDisplay();
      if (timerSecondsLeft <= 0) {
        clearInterval(timerInterval);
        isTimerRunning = false;
        if (window.S4UI) window.S4UI.alert('Đã hết thời gian làm bài! Hãy nộp bài để đối chiếu bài mẫu Band 8.0+ nhé!', { title: 'Hết giờ làm bài', icon: 'clock', tone: 'warn', confirmText: 'Đã hiểu' });
        else alert('Đã hết thời gian làm bài! Hãy nộp bài để đối chiếu bài mẫu Band 8.0+ nhé!');
      }
    }, 1000);
  }

  function updateTimerDisplay() {
    const display = document.getElementById('timerDisplay');
    const timerBox = document.getElementById('studioTimer');
    if (!display || !timerBox) return;

    const m = Math.floor(timerSecondsLeft / 60);
    const s = timerSecondsLeft % 60;
    display.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

    timerBox.classList.remove('warn', 'danger');
    if (timerSecondsLeft <= 60) timerBox.classList.add('danger');
    else if (timerSecondsLeft <= 300) timerBox.classList.add('warn');
  }

  function countWords(str) {
    if (!str) return 0;
    const clean = str.replace(/<[^>]*>/g, ' ').replace(/[^\w\s'-]/g, ' ').trim();
    if (!clean) return 0;
    return clean.split(/\s+/).filter(Boolean).length;
  }

  function handleEditorInput() {
    const editor = document.getElementById('essayEditor');
    const badge = document.getElementById('wordCountBadge');
    const countText = document.getElementById('wordCountText');
    if (!editor || !badge || !countText) return;

    const text = editor.value;
    const count = countWords(text);
    countText.textContent = `${count} từ`;

    const minW = (activeLesson && activeLesson.category === 'Task 1') ? 150 : 250;
    if (count >= minW) {
      badge.classList.remove('under');
      badge.classList.add('ready');
    } else {
      badge.classList.remove('ready');
      badge.classList.add('under');
    }

    clearTimeout(autoSaveTimeout);
    autoSaveTimeout = setTimeout(() => {
      saveDraft(text, count);
    }, 1000);
  }

  function saveDraft(text, wordCount) {
    if (!activeLesson) return true;
    const essays = getSavedEssays();
    const draftObj = {
      lessonId: activeLesson.id,
      title: activeLesson.title,
      category: activeLesson.category,
      text: text,
      wordCount: wordCount,
      updatedAt: new Date().toISOString()
    };
    essays[activeLesson.id] = draftObj;
    let persisted = true;
    try {
      localStorage.setItem(STORAGE_KEY_ESSAYS, JSON.stringify(essays));
      delete memoryEssayDrafts[activeLesson.id];
    } catch (e) {
      persisted = false;
      memoryEssayDrafts[activeLesson.id] = draftObj;
      warnQuotaOnce();
    }

    const statusEl = document.getElementById('autosaveStatus');
    if (statusEl) {
      const now = new Date();
      if (persisted) {
        statusEl.innerHTML = `<span style="color:var(--primary);display:inline-flex;align-items:center;gap:4px;">${wIcon('check', 13)}<span>Đã lưu (${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')})</span></span>`;
      } else {
        statusEl.innerHTML = `<span style="color:#f59e0b;display:inline-flex;align-items:center;gap:4px;">${wIcon('alert', 13)}<span>Đầy bộ nhớ — đang giữ trên RAM (${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')})</span></span>`;
      }
    }
    return persisted;
  }

  // =========================================================================
  // 9. REVIEW MODE (ĐỐI CHIẾU SONG SONG & CHẤM ĐIỂM)
  // =========================================================================
  let isSubmittingStudioEssay = false;

  function renderReviewPromptCard(taskKey, taskData) {
    const promptCard = document.getElementById('reviewPromptCard');
    const promptLbl = document.getElementById('reviewPromptTaskLbl');
    const promptType = document.getElementById('reviewPromptTaskType');
    const promptTitle = document.getElementById('reviewPromptTaskTitle');
    const promptText = document.getElementById('reviewPromptText');
    const chartWrap = document.getElementById('reviewChartWrap');
    const promptGrid = document.getElementById('reviewPromptGrid');
    const safeTask = taskData || {};

    if (promptCard) promptCard.style.display = 'block';
    if (promptLbl) {
      promptLbl.innerHTML = (taskKey === 'task1')
        ? `${wIcon('chart', 14)}<span>ĐỀ BÀI TASK 1 • ACADEMIC REPORT (20 PHÚT)</span>`
        : `${wIcon('lightbulb', 14)}<span>ĐỀ BÀI TASK 2 • DISCURSIVE ESSAY (40 PHÚT)</span>`;
    }
    if (promptType) {
      promptType.textContent = (taskKey === 'task1')
        ? (safeTask.chartType || 'Biểu đồ Task 1')
        : (safeTask.questionType || 'Nghị luận Task 2');
    }
    if (promptTitle) {
      promptTitle.textContent = safeTask.title || (taskKey === 'task1' ? 'Task 1: Academic Report' : 'Task 2: Discursive Essay');
    }
    if (promptText) {
      promptText.innerHTML = renderPzPromptHtml(safeTask);
    }

    const hasImages = Boolean(taskKey === 'task1' && safeTask.images && safeTask.images.length > 0);
    if (promptGrid) {
      promptGrid.classList.toggle('has-chart', hasImages);
    }

    if (chartWrap) {
      if (hasImages) {
        chartWrap.style.display = 'block';
        chartWrap.innerHTML = `
          <div class="w-review-chart-box">
            ${renderChartImagesHtml(safeTask.images, 'w-review-chart-img', 'Biểu đồ đề thi')}
            <div class="w-review-chart-hint" style="display:inline-flex;align-items:center;gap:4px;">${wIcon('search', 12)}<span>Nhấp vào ảnh để phóng to toàn màn hình</span></div>
          </div>
        `;
      } else {
        chartWrap.style.display = 'none';
        chartWrap.innerHTML = '';
      }
    }
  }

  async function submitEssayAndReview() {
    if (!activeLesson || isSubmittingStudioEssay) return;
    isSubmittingStudioEssay = true;
    try {
      const editor = document.getElementById('essayEditor');
      const userText = editor ? editor.value.trim() : '';
      const userWords = countWords(userText);

      const isTask1 = (/task\s*1/i.test(activeLesson.category || '') || activeLesson.unitId === 'u_3');
      const minWords = isTask1 ? 150 : 250;
      if (userWords < minWords) {
        const okShort = (window.S4UI && typeof window.S4UI.confirm === 'function')
          ? await window.S4UI.confirm(`Bài viết hiện tại mới có ${userWords} từ (chưa đạt chuẩn tối thiểu ${minWords} từ của ${isTask1 ? 'Task 1' : 'Task 2'}). Bạn vẫn muốn nộp để đối chiếu với bài mẫu chứ?`, {
              title: 'Bài viết chưa đủ số từ chuẩn',
              tone: 'warn',
              confirmText: 'Vẫn nộp & Đối chiếu',
              cancelText: 'Viết tiếp'
            })
          : confirm(`Bài viết hiện tại mới có ${userWords} từ (chưa đạt chuẩn tối thiểu ${minWords} từ của ${isTask1 ? 'Task 1' : 'Task 2'}). Bạn vẫn muốn nộp để đối chiếu với bài mẫu chứ?`);
        if (!okShort) return;
      }

      saveDraft(userText, userWords);
      markLessonCompleted(activeLesson.id);

      document.getElementById('studioContainer').style.display = 'none';
      const freeContainer = document.getElementById('freeGraderContainer');
      if (freeContainer) freeContainer.style.display = 'none';
      document.getElementById('reviewContainer').style.display = 'block';

      const pzTabs = document.getElementById('reviewPzTabs');
      if (pzTabs) pzTabs.style.display = 'none';

      const taskKey = (/task\s*1/i.test(activeLesson.category || '') || activeLesson.unitId === 'u_3') ? 'task1' : 'task2';
      renderReviewPromptCard(taskKey, {
        title: activeLesson.title,
        chartType: activeLesson.chartType || 'Task 1',
        questionType: activeLesson.questionType || activeLesson.category || 'Essay',
        prompt: activeLesson.prompt || '',
        promptHtml: activeLesson.promptHtml || '',
        images: activeLesson.images || []
      });

      const reviewUser = document.getElementById('reviewUserEssay');
      const reviewSample = document.getElementById('reviewSampleEssay');
      const userBadge = document.getElementById('reviewUserWordCount');
      const sampleBadge = document.getElementById('reviewSampleWordCount');

      if (reviewUser) reviewUser.textContent = userText || '(Chưa có nội dung bài viết)';
      if (reviewSample) reviewSample.textContent = activeLesson.sampleText || '(Không có bài mẫu cho bài này)';
      if (userBadge) userBadge.textContent = `${userWords} từ`;
      if (sampleBadge) sampleBadge.textContent = `${activeLesson.sampleWordCount || 0} từ`;

      const now = new Date();
      const dateStr = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()} • ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const subRecord = {
        id: `sub_${Date.now()}`,
        skill: 'writing',
        type: 'practice_single',
        testId: activeLesson.id,
        testCode: activeLesson.category,
        testTitle: activeLesson.title,
        date: dateStr,
        timestamp: Date.now(),
        duration: 'Bài viết Studio',
        task1: {
          title: activeLesson.title,
          chartType: activeLesson.chartType || 'Chart',
          questionType: activeLesson.questionType || 'Essay',
          prompt: activeLesson.prompt || '',
          images: activeLesson.images || [],
          userText: userText,
          wordCount: userWords,
          minWords: (activeLesson.category === 'Task 1') ? 150 : 250,
          sampleText: activeLesson.sampleText || ''
        },
        task2: null,
        aiEvaluation: {
          bandOverall: '',
          bandTR: '',
          bandCC: '',
          bandLR: '',
          bandGRA: '',
          feedback: '',
          corrections: '',
          updatedAt: null
        }
      };
      saveWritingSubmissionRecord(subRecord);
      currentActiveSubId = subRecord.id;
      renderAiEvaluationForm(subRecord);
    } finally {
      isSubmittingStudioEssay = false;
    }
  }

  // =========================================================================
  // 10. PRACTICE ZONE (OFFICIAL IELTS ON COMPUTER / INSPERA CBT SIMULATOR)
  // ĐỒNG NHẤT 100% VỚI READING & LISTENING CBT ENGINE
  // =========================================================================
  let pzResizerInitialized = false;

  function initPzResizer() {
    if (pzResizerInitialized) return;
    const resizer = document.getElementById('s4CbtResizer');
    const splitArea = document.getElementById('s4CbtSplitArea');
    const leftCol = document.getElementById('s4CbtLeftPane');
    if (!resizer || !splitArea || !leftCol) return;

    let isDragging = false;
    let startX = 0;
    let startW = 0;

    const startDrag = (clientX) => {
      isDragging = true;
      startX = clientX;
      startW = leftCol.getBoundingClientRect().width;
      resizer.classList.add('dragging');
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    };

    const doDrag = (clientX) => {
      if (!isDragging) return;
      const totalW = splitArea.getBoundingClientRect().width;
      if (totalW <= 0) return;
      const diff = clientX - startX;
      let newW = startW + diff;
      let pct = (newW / totalW) * 100;
      if (pct < 25) pct = 25;
      if (pct > 75) pct = 75;
      leftCol.style.setProperty('--cbt-left-pct', pct + '%');
      leftCol.style.width = pct + '%';
    };

    const stopDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      resizer.classList.remove('dragging');
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    resizer.addEventListener('mousedown', (e) => {
      e.preventDefault();
      startDrag(e.clientX);
    });

    window.addEventListener('mousemove', (e) => {
      if (isDragging) doDrag(e.clientX);
    });

    window.addEventListener('mouseup', stopDrag);

    // Hỗ trợ cảm ứng trên tablet/mobile
    resizer.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches.length === 1) {
        startDrag(e.touches[0].clientX);
      }
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (isDragging && e.touches && e.touches.length === 1) {
        doDrag(e.touches[0].clientX);
      }
    }, { passive: true });

    window.addEventListener('touchend', stopDrag);

    pzResizerInitialized = true;
  }

  // 1. Chỉnh cỡ chữ bài thi CBT (A / A+ / A++)
  global.s4CbtSetWritingFont = function (fontClass) {
    const area = document.getElementById('s4CbtSplitArea');
    if (!area) return;
    area.classList.remove('cbt-font-std', 'cbt-font-lg', 'cbt-font-xl');
    area.classList.add(fontClass);

    document.querySelectorAll('.s4-cbt-font-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-font') === fontClass);
    });
  };

  // 2. Bật / Tắt Toàn màn hình F11
  global.togglePzFullscreen = function () {
    const btn = document.getElementById('s4CbtFsBtn');
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        if (btn) btn.innerHTML = `${wIcon('minimize', 13)}<span class="s4-cbt-hide-mob"> Thoát Fullscreen</span>`;
      }).catch(() => {});
    } else {
      document.exitFullscreen().then(() => {
        if (btn) btn.innerHTML = `${wIcon('maximize', 13)}<span class="s4-cbt-hide-mob"> Toàn màn hình</span>`;
      }).catch(() => {});
    }
  };

  document.addEventListener('fullscreenchange', () => {
    const btn = document.getElementById('s4CbtFsBtn');
    if (!btn) return;
    if (document.fullscreenElement) {
      btn.innerHTML = `${wIcon('minimize', 13)}<span class="s4-cbt-hide-mob"> Thoát Fullscreen</span>`;
    } else {
      btn.innerHTML = `${wIcon('maximize', 13)}<span class="s4-cbt-hide-mob"> Toàn màn hình</span>`;
    }
  });

  // 3. THAO TÁC SẢNH PHÒNG THI PRACTICE ZONE (EXAM CANDIDATE LOBBY)
  function syncLobbyTaskRowsVisual() {
    const t1Row = document.querySelector('.w-lobby-task-row:first-child');
    const t2Row = document.querySelector('.w-lobby-task-row:last-child');
    if (t1Row) {
      t1Row.style.opacity = (lobbySelectedMode === 'task2') ? '0.45' : '1';
    }
    if (t2Row) {
      t2Row.style.opacity = (lobbySelectedMode === 'task1') ? '0.45' : '1';
    }
  }

  global.updateLobbyMode = function (mode) {
    lobbySelectedMode = mode;
    if (mode === 'task1') {
      global.setLobbyTimer(20);
    } else if (mode === 'task2') {
      global.setLobbyTimer(40);
    } else {
      global.setLobbyTimer(60);
    }
    syncLobbyTaskRowsVisual();
  };

  global.setLobbyTimer = function (mins) {
    lobbySelectedTimer = mins;
    document.querySelectorAll('#lobbyTimerPresets .w-time-btn').forEach(btn => {
      btn.classList.toggle('active', Number(btn.dataset.time) === mins);
    });
  };

  global.setLobbyFont = function (fontClass) {
    lobbySelectedFont = fontClass;
    document.querySelectorAll('.w-font-presets .w-font-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.font === fontClass);
    });
  };

  function renderWritingLobby(lesson) {
    const titleEl = document.getElementById('lobbyTestTitle');
    const t1TitleEl = document.getElementById('lobbyTask1Title');
    const t2TitleEl = document.getElementById('lobbyTask2Title');

    if (titleEl) titleEl.textContent = lesson.title || 'IELTS Academic Writing Test';
    if (t1TitleEl) {
      const t1Title = lesson.fullTestSpec ? lesson.fullTestSpec.task1.title : lesson.title;
      t1TitleEl.textContent = t1Title;
    }
    if (t2TitleEl) {
      const t2Title = lesson.fullTestSpec ? lesson.fullTestSpec.task2.title : 'Task 2: Academic Essay';
      t2TitleEl.textContent = t2Title;
    }

    // Đồng bộ lại trạng thái hiển thị của các nút bấm cấu hình
    global.setLobbyTimer(lobbySelectedTimer);
    global.setLobbyFont(lobbySelectedFont);
    const radio = document.querySelector(`input[name="lobbyWritingMode"][value="${lobbySelectedMode}"]`);
    if (radio) radio.checked = true;
    syncLobbyTaskRowsVisual();

    // Render danh sách Lịch sử bài làm đã nộp trong Sảnh
    renderLobbyHistory();
  }

  // =========================================================================
  // QUẢN LÝ LỊCH SỬ BÀI THI & BÀI LÀM (SUBMISSIONS HISTORY)
  // =========================================================================
  let historyActiveFilter = 'all';

  function renderLobbyHistory() {
    const listEl = document.getElementById('lobbyHistoryList');
    const subs = updateTopWritingHistoryCount();

    if (!listEl) return;
    if (subs.length === 0) {
      listEl.innerHTML = `
        <div class="w-history-empty">
          <span class="w-history-empty-icon" style="color:var(--muted);">${wIcon('archive', 28)}</span>
          <strong>Chưa có bài thi nào được nộp</strong>
          <p style="margin:4px 0 0;font-size:12px;opacity:0.8;">Hãy chọn cấu hình phía trên và bấm "Bắt đầu làm bài thi" để rèn luyện ngay!</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = subs.map(sub => renderSubmissionItemHtml(sub)).join('');
  }

  function renderSubmissionItemHtml(sub) {
    const ai = sub.aiEvaluation || {};
    const hasScore = !!(ai.bandOverall && !isNaN(ai.bandOverall));
    const scoreVal = hasScore ? ai.bandOverall : null;

    const safeSubIdHtml = escHtml(sub.id);
    const safeSubIdJs = escJsAttr(sub.id);
    let scoreBadgeHtml = '';
    if (hasScore) {
      let subScoreDetails = [
        ai.bandTR ? `TR ${escHtml(ai.bandTR)}` : '',
        ai.bandCC ? `CC ${escHtml(ai.bandCC)}` : '',
        ai.bandLR ? `LR ${escHtml(ai.bandLR)}` : '',
        ai.bandGRA ? `GRA ${escHtml(ai.bandGRA)}` : ''
      ].filter(Boolean).join(' • ');

      if (sub.type === 'practice_full' && sub.aiEvaluationByTask) {
        const e1 = sub.aiEvaluationByTask.task1 || {};
        const e2 = sub.aiEvaluationByTask.task2 || {};
        if (e1.bandOverall || e2.bandOverall) {
          subScoreDetails = `T1: ${escHtml(e1.bandOverall || '--')} • T2: ${escHtml(e2.bandOverall || '--')} (1:2)`;
        }
      }

      scoreBadgeHtml = `
        <div class="w-history-score-badge graded">
          <div class="w-score-main" style="display:inline-flex;align-items:center;gap:4px;">${wIcon('award', 13)}<span>Band ${escHtml(scoreVal)}</span></div>
          <div class="w-score-sub">${subScoreDetails || 'Official Band'}</div>
        </div>
      `;
    } else {
      scoreBadgeHtml = `
        <div class="w-history-score-badge pending" onclick="window.viewSubmissionDetail('${safeSubIdJs}')" style="cursor:pointer;" title="Bấm để nhập điểm & nhận xét AI">
          <div class="w-score-main" style="display:inline-flex;align-items:center;gap:4px;">${wIcon('clock', 13)}<span>Chưa chấm</span></div>
          <div class="w-score-sub">Nhập điểm AI →</div>
        </div>
      `;
    }

    const t1Words = sub.task1 ? `${escHtml(sub.task1.wordCount)} từ` : null;
    const t2Words = sub.task2 ? `${escHtml(sub.task2.wordCount)} từ` : null;
    let wordDetails = '';
    if (t1Words && t2Words) {
      wordDetails = `<span style="display:inline-flex;align-items:center;gap:4px;">${wIcon('chart', 12)} Task 1: <strong>${t1Words}</strong></span> • <span style="display:inline-flex;align-items:center;gap:4px;">${wIcon('lightbulb', 12)} Task 2: <strong>${t2Words}</strong></span>`;
    } else if (t1Words) {
      const isSingleT2 = (sub.task1.minWords >= 250) || /task\s*2/i.test(String(sub.testCode || sub.freeTaskType || ''));
      const iconName = isSingleT2 ? 'lightbulb' : 'chart';
      const taskLbl = isSingleT2 ? 'Task 2' : 'Task 1';
      wordDetails = `<span style="display:inline-flex;align-items:center;gap:4px;">${wIcon(iconName, 12)} ${taskLbl}: <strong>${t1Words}</strong></span>`;
    } else if (t2Words) {
      wordDetails = `<span style="display:inline-flex;align-items:center;gap:4px;">${wIcon('lightbulb', 12)} Task 2: <strong>${t2Words}</strong></span>`;
    }

    const safeCode = escHtml(sub.testCode || 'Đề thi');
    const safeTitle = escHtml(sub.testTitle || '');
    const safeDate = escHtml(sub.date || 'Vừa xong');
    const safeDur = escHtml(sub.duration || '60 phút');

    return `
      <div class="w-history-item" id="sub_item_${safeSubIdHtml}">
        <div class="w-history-left">
          <div class="w-history-title-row">
            <span class="w-history-code-tag">${safeCode}</span>
            <span class="w-history-title-text" title="${safeTitle}">${safeTitle}</span>
          </div>
          <div class="w-history-meta-row">
            <span style="display:inline-flex;align-items:center;gap:4px;">${wIcon('calendar', 12)}<span>${safeDate}</span></span>
            <span>•</span>
            <span style="display:inline-flex;align-items:center;gap:4px;">${wIcon('clock', 12)}<span>${safeDur}</span></span>
          </div>
          <div class="w-history-words-row">
            ${wordDetails}
          </div>
        </div>

        <div class="w-history-right">
          ${scoreBadgeHtml}
          <div class="w-history-actions">
            <button type="button" class="w-history-btn-view" onclick="window.viewSubmissionDetail('${safeSubIdJs}')" title="Xem lại bài viết và đối chiếu bài mẫu kèm nhận xét AI">
              ${wIcon('eye', 13)}<span>Xem lại & AI sửa</span>
            </button>
            <button type="button" class="w-history-btn-icon" onclick="window.retakeSubmissionTest('${safeSubIdJs}')" title="Làm lại đề thi này" aria-label="Làm lại đề thi này">
              ${wIcon('refresh', 13)}
            </button>
            <button type="button" class="w-history-btn-icon del" onclick="window.deleteSubmission('${safeSubIdJs}')" title="Xóa bản ghi này" aria-label="Xóa bản ghi này">
              ${wIcon('trash', 13)}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // Tự động khôi phục dữ liệu prompt/images nếu bản ghi cũ bị thiếu (Self-healing mechanism)
  function healSubmissionMissingData(sub) {
    if (!sub || sub.type === 'free_custom') return;
    const lessons = (typeof WritingParser !== 'undefined' && WritingParser.cache) ? WritingParser.getAllLessons() : allLessons;
    let modified = false;

    const baseLesson = lessons.find(l => l.id === sub.testId);

    // 1. Chữa lành Task 1
    if (sub.task1) {
      const isMissingPrompt = !sub.task1.prompt || sub.task1.prompt === 'undefined' || sub.task1.prompt.trim() === '';
      const isMissingImages = !sub.task1.images || !Array.isArray(sub.task1.images) || sub.task1.images.length === 0;

      if (isMissingPrompt || isMissingImages) {
        let match1 = null;
        if (baseLesson && baseLesson.fullTestSpec && baseLesson.fullTestSpec.task1) {
          match1 = baseLesson.fullTestSpec.task1;
        } else if (baseLesson && baseLesson.type === 'practice_task1') {
          match1 = baseLesson;
        } else {
          const cleanTitle = (sub.task1.title || '').replace(/^Task\s*1\s*:\s*/i, '').trim().toLowerCase();
          if (cleanTitle) {
            match1 = lessons.find(l => l.type === 'practice_task1' && l.title && l.title.toLowerCase().includes(cleanTitle));
          }
          if (!match1 && sub.task1.chartType) {
            match1 = lessons.find(l => l.type === 'practice_task1' && l.chartType === sub.task1.chartType && l.images && l.images.length > 0);
          }
          if (!match1) {
            match1 = lessons.find(l => l.type === 'practice_task1' && l.images && l.images.length > 0);
          }
        }

        if (match1) {
          if (isMissingPrompt) {
            sub.task1.prompt = match1.prompt || 'The chart below shows information about the given topic.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\nWrite at least 150 words.';
            modified = true;
          }
          if (isMissingImages && match1.images && match1.images.length > 0) {
            sub.task1.images = match1.images;
            modified = true;
          }
          if (!sub.task1.sampleText && match1.sampleText) {
            sub.task1.sampleText = match1.sampleText;
            modified = true;
          }
          if (!sub.task1.chartType && match1.chartType) {
            sub.task1.chartType = match1.chartType;
            modified = true;
          }
        }
      }
    }

    // 2. Chữa lành Task 2
    if (sub.task2) {
      const isMissingPrompt = !sub.task2.prompt || sub.task2.prompt === 'undefined' || sub.task2.prompt.trim() === '';

      if (isMissingPrompt) {
        let match2 = null;
        if (baseLesson && baseLesson.fullTestSpec && baseLesson.fullTestSpec.task2) {
          match2 = baseLesson.fullTestSpec.task2;
        } else if (baseLesson && baseLesson.type === 'practice_task2') {
          match2 = baseLesson;
        } else {
          const cleanTitle = (sub.task2.title || '').replace(/^Task\s*2\s*:\s*/i, '').trim().toLowerCase();
          if (cleanTitle) {
            match2 = lessons.find(l => l.type === 'practice_task2' && l.title && l.title.toLowerCase().includes(cleanTitle));
          }
          if (!match2) {
            match2 = lessons.find(l => l.type === 'practice_task2' && l.sampleText);
          }
        }

        if (match2) {
          sub.task2.prompt = match2.prompt || 'Give reasons for your answer and include any relevant examples from your own knowledge or experience.\nWrite at least 250 words.';
          if (!sub.task2.sampleText && match2.sampleText) {
            sub.task2.sampleText = match2.sampleText;
          }
          if (!sub.task2.questionType && match2.questionType) {
            sub.task2.questionType = match2.questionType;
          }
          modified = true;
        }
      }
    }

    if (modified) {
      saveWritingSubmissionRecord(sub);
    }
  }

  // Xem chi tiết bài nộp cũ (kèm điểm số và nhận xét của AI)
  global.viewSubmissionDetail = function (subId) {
    const list = getWritingSubmissions();
    const sub = list.find(r => r.id === subId);
    if (!sub) return;

    // Tự động khôi phục dữ liệu prompt/images nếu bản ghi cũ bị thiếu
    healSubmissionMissingData(sub);

    currentActiveSubId = sub.id;

    // Đóng Modal nếu đang mở
    global.closeWritingHistoryModal();

    // Ẩn Sảnh, mở Review
    document.body.classList.remove('s4-cbt-mode', 'in-cbt-mode');
    document.getElementById('practiceZoneLobby').style.display = 'none';
    document.getElementById('practiceZoneContainer').style.display = 'none';
    document.getElementById('studioContainer').style.display = 'none';
    const freeEl = document.getElementById('freeGraderContainer');
    if (freeEl) freeEl.style.display = 'none';
    document.getElementById('reviewContainer').style.display = 'block';

    const exitToLobbyBtn = document.getElementById('btnExitReviewToLobby');
    if (exitToLobbyBtn) exitToLobbyBtn.style.display = (sub.type === 'practice_full') ? 'inline-block' : 'none';

    if (sub.type === 'practice_full' && sub.task1 && sub.task2) {
      lobbySelectedMode = 'both';
      document.getElementById('reviewPzTabs').style.display = 'flex';
      
      activeLesson = {
        id: sub.testId,
        title: sub.testTitle,
        type: 'practice_full',
        category: 'Full Test',
        fullTestSpec: {
          testId: sub.testId,
          testTitle: sub.testTitle,
          task1: sub.task1,
          task2: sub.task2
        }
      };

      currentReviewPzTask = 'task1';
      document.getElementById('revPzBtn_task1')?.classList.add('active');
      document.getElementById('revPzBtn_task2')?.classList.remove('active');
      global.switchReviewPzTask('task1');
    } else {
      const singleTask = (sub.task2 && !sub.task1) ? sub.task2 : sub.task1;
      const singleKey = (sub.type === 'free_custom' && sub.freeTaskType)
        ? sub.freeTaskType
        : ((sub.task2 && !sub.task1) ? 'task2' : ((sub.testCode && /task\s*2/i.test(sub.testCode)) ? 'task2' : 'task1'));
      const cachedFreeChart = (sub.type === 'free_custom' && sub.freeChartId && freeChartDataUrlMap[sub.freeChartId])
        ? [freeChartDataUrlMap[sub.freeChartId]]
        : null;
      document.getElementById('reviewPzTabs').style.display = 'none';
      activeLesson = {
        id: sub.testId,
        title: sub.testTitle,
        type: sub.type === 'free_custom' ? 'free_custom' : 'practice_single',
        freeTaskType: sub.freeTaskType || singleKey,
        freeChartId: sub.freeChartId || '',
        category: (singleKey === 'task2') ? 'Task 2' : (sub.testCode || 'Task 1'),
        prompt: (singleTask && singleTask.prompt) ? singleTask.prompt : '',
        promptHtml: (singleTask && singleTask.promptHtml) ? singleTask.promptHtml : '',
        images: cachedFreeChart || ((singleTask && singleTask.images) ? singleTask.images : []),
        userText: (singleTask && singleTask.userText) ? singleTask.userText : '',
        sampleText: (singleTask && singleTask.sampleText) ? singleTask.sampleText : '',
        sampleWordCount: (singleTask && singleTask.wordCount) ? singleTask.wordCount : 0
      };
      global.switchReviewPzTask(singleKey);

      if (sub.type === 'free_custom' && sub.freeChartId && !cachedFreeChart) {
        const expectedSubId = sub.id;
        FreeChartStore.get(sub.freeChartId).then(chartUrl => {
          if (!chartUrl || currentActiveSubId !== expectedSubId || !activeLesson || activeLesson.id !== sub.testId) return;
          activeLesson.images = [chartUrl];
          if (currentReviewPzTask === singleKey) {
            renderReviewPromptCard(singleKey, {
              title: activeLesson.title,
              chartType: singleTask && singleTask.chartType ? singleTask.chartType : 'Biểu đồ tự do',
              questionType: singleTask && singleTask.questionType ? singleTask.questionType : 'Đề tự do',
              prompt: activeLesson.prompt,
              promptHtml: activeLesson.promptHtml,
              images: [chartUrl]
            });
          }
        });
      }
    }

    // Điền dữ liệu AI Evaluation
    renderAiEvaluationForm(sub);

    // Cuộn lên đầu trang
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Nút quay lại sảnh từ màn hình Review
  global.exitReviewToLobby = function () {
    document.getElementById('reviewContainer').style.display = 'none';
    document.getElementById('practiceZoneLobby').style.display = 'block';
    if (activeLesson) {
      renderWritingLobby(activeLesson);
    }
  };

  // Làm lại đề thi đã nộp
  global.retakeSubmissionTest = function (subId) {
    const list = getWritingSubmissions();
    const sub = list.find(r => r.id === subId);
    if (!sub) return;

    global.closeWritingHistoryModal();
    if (sub.type === 'free_custom') {
      const chartId = sub.freeChartId || '';
      const existingUrl = (chartId && freeChartDataUrlMap[chartId]) || '';
      openFreeGraderView({
        taskType: sub.freeTaskType || 'task1',
        title: sub.testTitle || '',
        prompt: (sub.task1 && sub.task1.prompt) || '',
        essayText: '',
        chartDataUrl: existingUrl,
        chartIdToLoad: (!existingUrl && chartId) ? chartId : ''
      });
      if (window.S4UI) window.S4UI.toast('info', 'Đã nạp lại đề tự do để bạn viết bài mới.');
      return;
    }
    healSubmissionMissingData(sub);

    const target = WritingParser.getLessonById(sub.testId) || allLessons.find(l => l.id === sub.testId);
    if (target && target.type === 'practice_full' && target.fullTestSpec) {
      global.selectWritingLesson(target.id);
    } else if (String(sub.testId || '').startsWith('writing_pz_part_') || String(sub.testId || '').startsWith('writing_pz_pair_')) {
      ensureWritingPzLoaded(() => {
        const resolved = WritingParser.getLessonById(sub.testId);
        if (resolved) {
          currentUnitId = 'u_6';
          setupTopSwitch();
          global.selectWritingLesson(resolved.id);
        }
      });
    } else {
      const retakeMode = (sub.task1 && sub.task2) ? 'both' : ((sub.task2 && !sub.task1) ? 'task2' : 'task1');
      const randomTestLesson = {
        id: sub.testId || `writing_pz_retake_${Date.now()}`,
        unitId: 'u_6',
        unitName: 'PRACTICE ZONE',
        type: 'practice_full',
        category: 'Full Test',
        preferredMode: retakeMode,
        title: sub.testTitle || 'IELTS Academic Writing Test',
        actTitle: sub.testTitle || 'IELTS Academic Writing Test',
        chartType: (sub.task1 && sub.task1.chartType) ? sub.task1.chartType : 'Chart',
        questionType: (sub.task2 && sub.task2.questionType) ? sub.task2.questionType : 'Essay',
        topic: (sub.task2 && sub.task2.topic) ? sub.task2.topic : 'General',
        prompt: 'Bài thi thử chuẩn IELTS làm lại từ Lịch sử.',
        promptHtml: '',
        sampleText: '',
        sampleSentences: [],
        sampleWordCount: 0,
        vocabList: [],
        writeExercises: [],
        exerciseTabs: null,
        outline: [],
        fullTestSpec: {
          testId: sub.testId || `retake_${Date.now()}`,
          testTitle: sub.testTitle || 'IELTS Academic Writing Test',
          task1: {
            taskId: 'task1',
            title: (sub.task1 && sub.task1.title) ? sub.task1.title : 'Task 1: Academic Report',
            chartType: (sub.task1 && sub.task1.chartType) ? sub.task1.chartType : 'Chart',
            minWords: 150,
            suggestedTime: '20 minutes',
            prompt: (sub.task1 && sub.task1.prompt && sub.task1.prompt !== 'undefined') ? sub.task1.prompt : 'Đang cập nhật đề bài Task 1...',
            promptHtml: (sub.task1 && sub.task1.promptHtml) ? sub.task1.promptHtml : '',
            images: (sub.task1 && sub.task1.images && sub.task1.images.length > 0) ? sub.task1.images : [],
            sampleText: (sub.task1 && sub.task1.sampleText) ? sub.task1.sampleText : ''
          },
          task2: {
            taskId: 'task2',
            title: (sub.task2 && sub.task2.title) ? sub.task2.title : 'Task 2: Discursive Essay',
            questionType: (sub.task2 && sub.task2.questionType) ? sub.task2.questionType : 'Essay',
            topic: (sub.task2 && sub.task2.topic) ? sub.task2.topic : 'General',
            minWords: 250,
            suggestedTime: '40 minutes',
            prompt: (sub.task2 && sub.task2.prompt && sub.task2.prompt !== 'undefined') ? sub.task2.prompt : 'Đang cập nhật đề bài Task 2...',
            promptHtml: (sub.task2 && sub.task2.promptHtml) ? sub.task2.promptHtml : '',
            images: [],
            sampleText: (sub.task2 && sub.task2.sampleText) ? sub.task2.sampleText : ''
          }
        }
      };

      if (!allLessons.some(l => l.id === randomTestLesson.id)) {
        allLessons.unshift(randomTestLesson);
      }
      activeLesson = randomTestLesson;
      currentUnitId = 'u_6';
      setupTopSwitch();
      renderSidebar();
      loadLessonToStudio(randomTestLesson);
    }
  };

  // Xóa bản ghi nộp bài
  global.deleteSubmission = async function (subId) {
    const ok = (window.S4UI && typeof window.S4UI.confirm === 'function')
      ? await window.S4UI.confirm('Bạn có chắc chắn muốn xóa bài thi này khỏi lịch sử lưu trữ?', {
          title: 'Xóa bài thi Writing',
          tone: 'danger',
          confirmText: 'Xóa bài'
        })
      : confirm('Bạn có chắc chắn muốn xóa bài thi này khỏi lịch sử lưu trữ?');
    if (!ok) return;
    let list = getWritingSubmissions();
    const victim = list.find(r => r.id === subId);
    if (victim && victim.freeChartId) {
      FreeChartStore.remove(victim.freeChartId);
    }
    list = list.filter(r => r.id !== subId);
    localStorage.setItem(STORAGE_KEY_SUBMISSIONS, JSON.stringify(list));
    renderLobbyHistory();
    renderModalHistory();
    if (window.S4UI) window.S4UI.toast('info', 'Đã xóa bài thi khỏi lịch sử.');
  };

  // Modal Lịch sử trên Topbar
  global.openWritingHistoryModal = function () {
    const modal = document.getElementById('writingHistoryModal');
    if (!modal) return;
    historyActiveFilter = 'all';
    document.querySelectorAll('.w-filter-pill').forEach(btn => {
      btn.classList.toggle('active', btn.id === 'hFilter_all');
    });
    renderModalHistory();
    modal.style.display = 'flex';
  };

  global.closeWritingHistoryModal = function () {
    const modal = document.getElementById('writingHistoryModal');
    if (modal) modal.style.display = 'none';
  };

  global.filterHistoryModal = function (filterType) {
    historyActiveFilter = filterType;
    document.querySelectorAll('.w-filter-pill').forEach(btn => {
      btn.classList.toggle('active', btn.id === `hFilter_${filterType}`);
    });
    renderModalHistory();
  };

  function renderModalHistory() {
    const listEl = document.getElementById('modalHistoryList');
    if (!listEl) return;

    const allSubs = getWritingSubmissions();
    const gradedCount = allSubs.filter(s => s.aiEvaluation && s.aiEvaluation.bandOverall).length;
    const ungradedCount = allSubs.length - gradedCount;

    const elAll = document.getElementById('hCountAll');
    const elGraded = document.getElementById('hCountGraded');
    const elUngraded = document.getElementById('hCountUngraded');
    if (elAll) elAll.textContent = allSubs.length;
    if (elGraded) elGraded.textContent = gradedCount;
    if (elUngraded) elUngraded.textContent = ungradedCount;

    let filtered = allSubs;
    if (historyActiveFilter === 'graded') {
      filtered = allSubs.filter(s => s.aiEvaluation && s.aiEvaluation.bandOverall);
    } else if (historyActiveFilter === 'ungraded') {
      filtered = allSubs.filter(s => !s.aiEvaluation || !s.aiEvaluation.bandOverall);
    }

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="w-history-empty" style="padding:28px 14px;">
          <span class="w-history-empty-icon" style="color:var(--muted);">${wIcon('archive', 28)}</span>
          <strong>Không tìm thấy bài thi nào phù hợp</strong>
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered.map(sub => renderSubmissionItemHtml(sub)).join('');
  }

  // 3A. Bắt đầu làm bài thi từ Sảnh (Tự động Fullscreen + CBT Mode)
  global.startWritingExamFromLobby = function () {
    if (!activeLesson || activeLesson.type !== 'practice_full') return;

    // 1. Tự động chuyển toàn màn hình (Fullscreen) nếu người dùng tương tác
    try {
      if (!document.fullscreenElement) {
        const el = document.documentElement;
        if (el.requestFullscreen) {
          el.requestFullscreen().catch(() => {});
        } else if (el.webkitRequestFullscreen) {
          el.webkitRequestFullscreen().catch(() => {});
        }
      }
    } catch (err) {}

    // 2. Chuyển sang giao diện CBT Exam Mode (Ẩn Sảnh, Mở Phòng Thi)
    const lobby = document.getElementById('practiceZoneLobby');
    const pzContainer = document.getElementById('practiceZoneContainer');
    if (lobby) lobby.style.display = 'none';
    if (pzContainer) pzContainer.style.display = 'block';

    document.body.classList.add('sidebar-collapsed', 's4-cbt-mode', 'in-cbt-mode');
    const sbLbl = document.querySelector('.s4-desk-sb-lbl');
    if (sbLbl) sbLbl.textContent = 'Hiện mục lục';

    // 3. Cài đặt tiêu đề & cỡ chữ
    const titleEl = document.getElementById('pzTestTitle');
    if (titleEl) titleEl.textContent = activeLesson.title;
    window.s4CbtSetWritingFont(lobbySelectedFont);
    const splitEl = document.getElementById('s4CbtSplitArea');
    if (splitEl && !splitEl.classList.contains('mob-view-split') && !splitEl.classList.contains('mob-view-left') && !splitEl.classList.contains('mob-view-right')) {
      window.setPzMobileView('split');
    }

    // 4. Cài đặt Task khởi đầu theo Mode đã chọn & hiển thị tab tương ứng
    const t1Tab = document.getElementById('pzTabBtn_task1');
    const t2Tab = document.getElementById('pzTabBtn_task2');
    if (t1Tab) t1Tab.style.display = (lobbySelectedMode === 'task2') ? 'none' : '';
    if (t2Tab) t2Tab.style.display = (lobbySelectedMode === 'task1') ? 'none' : '';

    currentPzTask = (lobbySelectedMode === 'task2') ? 'task2' : 'task1';
    renderPzTask(activeLesson, currentPzTask);
    updatePzSubWordCounts(activeLesson);
    initPzResizer();

    if (t1Tab) t1Tab.classList.toggle('active', currentPzTask === 'task1');
    if (t2Tab) t2Tab.classList.toggle('active', currentPzTask === 'task2');

    // 5. Khởi động đồng hồ thời gian
    const timerSelect = document.getElementById('pzTimerSelect');
    if (timerSelect) timerSelect.value = String(lobbySelectedTimer);
    if (lobbySelectedTimer === 0) {
      window.changePzTimer(0);
    } else {
      startPzTimer(lobbySelectedTimer * 60);
    }

    // 6. Tự động focus vào ô gõ bài
    setTimeout(() => {
      const editor = document.getElementById('pzEssayEditor');
      if (editor) editor.focus();
    }, 150);
  };

  // 3B. Thoát phòng thi về Sảnh hoặc về bài học
  global.exitPzToLesson = function () {
    const pz = document.getElementById('practiceZoneContainer');
    const lobby = document.getElementById('practiceZoneLobby');
    const st = document.getElementById('studioContainer');

    // Thoát Fullscreen nếu đang bật
    if (document.fullscreenElement) {
      try {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen().catch(() => {});
      } catch (e) {}
    }
    document.body.classList.remove('s4-cbt-mode', 'in-cbt-mode');

    // Nếu đang trong phòng thi đang làm bài -> Dừng giờ & Quay về Sảnh bài thi này
    if (pz && pz.style.display !== 'none') {
      clearInterval(pzTimerInterval);
      isPzTimerRunning = false;
      pz.style.display = 'none';
      if (lobby) {
        lobby.style.display = 'block';
        if (activeLesson) renderWritingLobby(activeLesson);
      }
      return;
    }

    // Nếu đang ở Sảnh hoặc nơi khác -> Thoát ra bài học Studio thường
    if (lobby) lobby.style.display = 'none';
    if (pz) pz.style.display = 'none';
    if (st) st.style.display = 'flex';

    const firstPractice = allLessons.find(l => l.unitId === 'u_3') || allLessons[0];
    if (firstPractice) {
      global.selectWritingLesson(firstPractice.id);
    }
  };

  // 4. BỘ TẠO ĐỀ THI THỬ NGẪU NHIÊN THÔNG MINH (STUDY4 497 x 686 = 340,942+ TỔ HỢP ĐỀ)
  global.generateRandomWritingTest = function (mode = 'both', usePickerFilters = false) {
    ensureWritingPzLoaded((pzCatalog) => {
      const cat = Array.isArray(pzCatalog) ? pzCatalog : [];
      if (cat.length > 0) {
        let t1Pool = cat.filter(p => p.tag === 'Task 1');
        let t2Pool = cat.filter(p => p.tag === 'Task 2');

        if (usePickerFilters) {
          const q = (pickerState.query || '').trim();
          const filterFn = (p) => {
            if (pickerState.series !== 'ALL' && p.series !== pickerState.series) return false;
            if (pickerState.onlySample && !p.sampleId) return false;
            if (!q) return true;
            const hay = `${p.title} ${p.subType || ''} ${p.seriesLabel || ''} ${p.prompt || ''}`;
            return (window.S4UI && typeof window.S4UI.matchesSearch === 'function')
              ? window.S4UI.matchesSearch(hay, q)
              : hay.toLowerCase().includes(q.toLowerCase());
          };
          const fT1 = t1Pool.filter(filterFn);
          const fT2 = t2Pool.filter(filterFn);
          if (fT1.length > 0) t1Pool = fT1;
          if (fT2.length > 0) t2Pool = fT2;
        }

        if (t1Pool.length > 0 && t2Pool.length > 0) {
          document.getElementById('wTestPickerModal')?.remove();

          if (mode === 'task1') {
            const pick1 = t1Pool[Math.floor(Math.random() * t1Pool.length)];
            currentUnitId = 'u_6';
            setupTopSwitch();
            global.selectWritingLesson(`writing_pz_part_${pick1.id}`);
            return;
          }
          if (mode === 'task2') {
            const pick2 = t2Pool[Math.floor(Math.random() * t2Pool.length)];
            currentUnitId = 'u_6';
            setupTopSwitch();
            global.selectWritingLesson(`writing_pz_part_${pick2.id}`);
            return;
          }

          const t1 = t1Pool[Math.floor(Math.random() * t1Pool.length)];
          const t2 = t2Pool[Math.floor(Math.random() * t2Pool.length)];
          const randomTestLesson = WritingParser.buildPzPairLesson(t1.id, t2.id, `Study4 Random Exam #${t1.id}-${t2.id}`);
          if (randomTestLesson) {
            localStorage.setItem(STORAGE_KEY_LAST, randomTestLesson.id);
            activeLesson = randomTestLesson;
            currentUnitId = 'u_6';
            setupTopSwitch();
            renderSidebar();
            loadLessonToStudio(randomTestLesson);
            return;
          }
        }
      }

      // Fallback về khóa học Units 3-5 nếu kho Study4 chưa sẵn sàng
      const lessons = (typeof WritingParser !== 'undefined' && WritingParser.cache) ? WritingParser.getAllLessons() : allLessons;
      const t1List = lessons.filter(l => l.type === 'practice_task1' && l.images && l.images.length > 0 && l.sampleText);
      const t2List = lessons.filter(l => l.type === 'practice_task2' && l.prompt && l.sampleText);
      if (t1List.length === 0 || t2List.length === 0) {
        if (window.S4UI) window.S4UI.alert('Chưa tải đủ dữ liệu bài tập Task 1 và Task 2 để tạo đề thi!', { title: 'Chưa sẵn sàng dữ liệu', tone: 'warn' });
        else alert('Chưa tải đủ dữ liệu bài tập Task 1 và Task 2 để tạo đề thi!');
        return;
      }

      const t1 = t1List[Math.floor(Math.random() * t1List.length)];
      const t2 = t2List[Math.floor(Math.random() * t2List.length)];
      const randomCode = Math.floor(1000 + Math.random() * 9000);
      const fallbackLesson = {
        id: `writing_pz_random_${randomCode}`,
        unitId: 'u_6',
        unitName: 'PRACTICE ZONE',
        type: 'practice_full',
        category: 'Full Test',
        preferredMode: 'both',
        title: `Random Test #${randomCode}`,
        actTitle: `Đề thi ngẫu nhiên #${randomCode}`,
        chartType: t1.chartType || 'Chart',
        questionType: t2.questionType || 'Essay',
        topic: t2.topic || 'General',
        prompt: 'Bài thi thử chuẩn IELTS 60 phút gồm Task 1 và Task 2 ngẫu nhiên từ kho dữ liệu.',
        sampleText: '',
        sampleSentences: [],
        sampleWordCount: 0,
        vocabList: [],
        writeExercises: [],
        exerciseTabs: null,
        outline: [],
        fullTestSpec: {
          testId: `random_${randomCode}`,
          testTitle: `IELTS Academic Writing Random Test #${randomCode}`,
          task1: {
            taskId: 'task1',
            title: `Task 1: ${t1.title}`,
            chartType: t1.chartType || 'Chart',
            minWords: 150,
            suggestedTime: '20 minutes',
            prompt: t1.prompt,
            images: t1.images || [],
            sampleText: t1.sampleText
          },
          task2: {
            taskId: 'task2',
            title: `Task 2: ${t2.title}`,
            questionType: t2.questionType || 'Discursive Essay',
            topic: t2.topic || 'General',
            minWords: 250,
            suggestedTime: '40 minutes',
            prompt: t2.prompt,
            images: [],
            sampleText: t2.sampleText
          }
        }
      };

      document.getElementById('wTestPickerModal')?.remove();
      activeLesson = fallbackLesson;
      currentUnitId = 'u_6';
      setupTopSwitch();
      renderSidebar();
      loadLessonToStudio(fallbackLesson);
    });
  };

  function getFilteredPickerEntries() {
    const fullTests = allLessons.filter(l => l.unitId === 'u_6' && l.type === 'practice_full');
    const pzCatalog = WritingParser.getStudy4PzCatalog();
    const q = (pickerState.query || '').trim();
    const matchText = (hay) => (window.S4UI && typeof window.S4UI.matchesSearch === 'function')
      ? window.S4UI.matchesSearch(hay, q)
      : (!q || String(hay || '').toLowerCase().includes(q.toLowerCase()));

    const matchedFull = fullTests.filter(t => {
      if (pickerState.series !== 'ALL' || pickerState.onlySample) {
        if (pickerState.series !== 'ALL') return false;
      }
      return matchText(`${t.title} ${t.chartType || ''} ${t.questionType || ''}`);
    }).map(t => ({ kind: 'full', id: t.id, item: t }));

    const matchedPz = pzCatalog.filter(p => {
      if (pickerState.series !== 'ALL' && p.series !== pickerState.series) return false;
      if (pickerState.onlySample && !p.sampleId) return false;
      return matchText(`${p.title} ${p.subType || ''} ${p.seriesLabel || ''} ${p.prompt || ''}`);
    });

    const t1Filtered = matchedPz.filter(p => p.tag === 'Task 1');
    const t2Filtered = matchedPz.filter(p => p.tag === 'Task 2');

    let combined = [];
    if (pickerState.tab === 'full') {
      combined = matchedFull;
    } else if (pickerState.tab === 'task1') {
      combined = t1Filtered.map(p => ({ kind: 'pz', id: `writing_pz_part_${p.id}`, item: p }));
    } else if (pickerState.tab === 'task2') {
      combined = t2Filtered.map(p => ({ kind: 'pz', id: `writing_pz_part_${p.id}`, item: p }));
    } else {
      combined = matchedFull.concat(matchedPz.map(p => ({ kind: 'pz', id: `writing_pz_part_${p.id}`, item: p })));
    }

    return {
      combined,
      fullCount: matchedFull.length,
      t1Count: t1Filtered.length,
      t2Count: t2Filtered.length,
      totalStudy4: pzCatalog.length,
      totalStudy4T1: pzCatalog.filter(p => p.tag === 'Task 1').length,
      totalStudy4T2: pzCatalog.filter(p => p.tag === 'Task 2').length,
      sampleCount: pzCatalog.filter(p => p.sampleId).length
    };
  }

  function renderWritingPickerBody() {
    const bodyEl = document.getElementById('wPickerDynamicBody');
    if (!bodyEl) return;

    const pzCatalog = WritingParser.getStudy4PzCatalog();
    if (!pzCatalog.length) {
      bodyEl.innerHTML = `<div style="padding:36px 16px;text-align:center;color:var(--muted);font-weight:700;">Đang nạp kho 1,183 đề Writing Practice Zone từ Study4...</div>`;
      return;
    }

    const res = getFilteredPickerEntries();
    const totalPages = Math.max(1, Math.ceil(res.combined.length / pickerState.pageSize));
    if (pickerState.page > totalPages) pickerState.page = totalPages;
    if (pickerState.page < 1) pickerState.page = 1;

    const startIdx = (pickerState.page - 1) * pickerState.pageSize;
    const pageItems = res.combined.slice(startIdx, startIdx + pickerState.pageSize);
    const doneList = getCompletedLessons();
    const comboCount = (Math.max(1, res.t1Count) * Math.max(1, res.t2Count)).toLocaleString('en-US');

    const tabsHtml = `
      <div class="w-picker-tabs">
        <button type="button" class="w-filter-pill ${pickerState.tab === 'all' ? 'active' : ''}" onclick="window.setWritingPickerTab('all')">
          ${wIcon('zap', 12)}<span>Tất cả (${(res.fullCount + res.t1Count + res.t2Count).toLocaleString('en-US')})</span>
        </button>
        <button type="button" class="w-filter-pill ${pickerState.tab === 'full' ? 'active' : ''}" onclick="window.setWritingPickerTab('full')">
          ${wIcon('target', 12)}<span>Full Test chuẩn (${res.fullCount})</span>
        </button>
        <button type="button" class="w-filter-pill ${pickerState.tab === 'task1' ? 'active' : ''}" onclick="window.setWritingPickerTab('task1')">
          ${wIcon('chart', 12)}<span>Task 1 (${res.t1Count})</span>
        </button>
        <button type="button" class="w-filter-pill ${pickerState.tab === 'task2' ? 'active' : ''}" onclick="window.setWritingPickerTab('task2')">
          ${wIcon('lightbulb', 12)}<span>Task 2 (${res.t2Count})</span>
        </button>
      </div>
    `;

    const randomBannerHtml = `
      <div class="w-picker-random-box">
        <div style="flex:1;min-width:220px;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span style="font-size:11px;font-weight:900;color:#a855f7;text-transform:uppercase;display:inline-flex;align-items:center;gap:4px;">${wIcon('shuffle', 12)}<span>SMART MOCK TEST GENERATOR</span></span>
            <span style="font-size:10px;padding:2px 8px;border-radius:99px;background:#9333ea;color:#fff;font-weight:800;">${comboCount} TỔ HỢP ĐỀ</span>
          </div>
          <div style="font-size:13.5px;font-weight:800;color:var(--text);margin-top:3px;">Bốc ngẫu nhiên theo bộ lọc đang chọn</div>
          <div style="font-size:11.5px;color:var(--muted);margin-top:2px;">Ghép 1 Task 1 (${res.t1Count} đề) + 1 Task 2 (${res.t2Count} đề) hoặc luyện riêng từng Task</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" style="background:#7c3aed;border-color:#7c3aed;font-weight:800;color:#fff !important;" onclick="window.generateRandomWritingTest('both', true)">${wIcon('shuffle', 13)}<span>Full Exam (60p)</span></button>
          <button type="button" class="btn mini-btn" onclick="window.generateRandomWritingTest('task1', true)">${wIcon('chart', 12)}<span>Ngẫu nhiên T1</span></button>
          <button type="button" class="btn mini-btn" onclick="window.generateRandomWritingTest('task2', true)">${wIcon('lightbulb', 12)}<span>Ngẫu nhiên T2</span></button>
        </div>
      </div>
    `;

    let cardsHtml = '';
    if (pageItems.length === 0) {
      cardsHtml = `
        <div class="s4-empty-state" style="margin-top:6px;">
          <div style="color:var(--muted);">${wIcon('search', 30)}</div>
          <div style="font-size:14.5px;font-weight:800;color:var(--text);">Không có đề phù hợp với bộ lọc hiện tại</div>
          <div style="font-size:12.5px;">${pickerState.query ? `Từ khóa "<strong>${escHtml(pickerState.query)}</strong>" không khớp đề nào.` : 'Thử bỏ bớt điều kiện lọc nguồn hoặc bài mẫu.'}</div>
          <button type="button" class="btn btn-primary" onclick="window.resetWritingPickerFilters()">${wIcon('refresh', 13)}<span>Xóa từ khóa & Xem tất cả</span></button>
        </div>
      `;
    } else {
      cardsHtml = `<div class="w-picker-grid">` + pageItems.map(entry => {
        const isDone = doneList.includes(entry.id);
        const isActive = activeLesson && activeLesson.id === entry.id;
        if (entry.kind === 'full') {
          const t = entry.item;
          return `
            <div class="w-picker-card ${isActive ? 'active' : ''}" onclick="window.selectWritingPzItem('${escHtml(t.id)}')">
              <div class="w-picker-card-top">
                <span class="w-picker-tag full" style="display:inline-flex;align-items:center;gap:4px;">${wIcon('target', 11)}<span>FULL TEST • 60 PHÚT</span></span>
                <span class="w-picker-sample-badge" style="display:inline-flex;align-items:center;gap:3px;">${wIcon('award', 11)}<span>Bài mẫu Simon 8.0+</span></span>
              </div>
              <div class="w-picker-card-title">${escHtml(t.title)}</div>
              <div class="w-picker-card-meta">Task 1: ${escHtml(t.chartType || 'Chart')} • Task 2: ${escHtml(t.questionType || 'Essay')}${isDone ? ' • Đã hoàn thành' : ''}</div>
            </div>
          `;
        }
        const p = entry.item;
        const isT1 = p.tag === 'Task 1';
        const preview = (p.prompt || '').replace(/\s+/g, ' ').trim();
        const shortPrev = preview ? (preview.length > 105 ? preview.slice(0, 105) + '...' : preview) : '(Đề thi dạng ảnh biểu đồ — bấm để mở trực tiếp trong phòng thi)';
        return `
          <div class="w-picker-card ${isActive ? 'active' : ''}" onclick="window.selectWritingPzItem('writing_pz_part_${escHtml(p.id)}')">
            <div class="w-picker-card-top">
              <span class="w-picker-tag ${isT1 ? 't1' : 't2'}" style="display:inline-flex;align-items:center;gap:4px;">${wIcon(isT1 ? 'chart' : 'lightbulb', 11)}<span>${isT1 ? 'TASK 1' : 'TASK 2'} • ${escHtml(p.seriesLabel)}</span></span>
              ${p.sampleId ? `<span class="w-picker-sample-badge" style="display:inline-flex;align-items:center;gap:3px;">${wIcon('award', 11)}<span>Bài mẫu</span></span>` : (p.partnerId ? `<span class="w-picker-pair-badge" style="display:inline-flex;align-items:center;gap:3px;">${wIcon('link', 11)}<span>Ghép Full</span></span>` : '')}
            </div>
            <div class="w-picker-card-title">${escHtml(p.title)}</div>
            <div class="w-picker-card-prev">${escHtml(shortPrev)}</div>
            <div class="w-picker-card-meta">${escHtml(p.subType || p.tag)}${p.images && p.images.length ? ` • ${p.images.length} ảnh` : ''}${isDone ? ' • Đã làm' : ''}</div>
          </div>
        `;
      }).join('') + `</div>`;
    }

    const pagerHtml = totalPages > 1 ? `
      <div class="w-picker-pager">
        <button type="button" class="btn mini-btn" ${pickerState.page <= 1 ? 'disabled' : ''} onclick="window.setWritingPickerPage(${pickerState.page - 1})">${wIcon('chevronLeft', 13)}<span>Trang trước</span></button>
        <span style="font-size:12px;font-weight:700;color:var(--muted);">Trang <strong style="color:var(--text);">${pickerState.page}</strong> / ${totalPages} (${res.combined.length.toLocaleString('en-US')} đề)</span>
        <button type="button" class="btn mini-btn" ${pickerState.page >= totalPages ? 'disabled' : ''} onclick="window.setWritingPickerPage(${pickerState.page + 1})"><span>Trang sau</span>${wIcon('chevronRight', 13)}</button>
      </div>
    ` : '';

    bodyEl.innerHTML = randomBannerHtml + tabsHtml + cardsHtml + pagerHtml;
  }

  let pickerSearchTimer = null;
  global.filterWritingPicker = function (q, inpEl) {
    const el = inpEl || document.getElementById('wPickerSearchInput');
    if (window.S4UI && typeof window.S4UI.syncSearchClear === 'function' && el) {
      window.S4UI.syncSearchClear(el);
    }
    if (el && el.dataset && el.dataset.composing === '1') return;
    pickerState.query = String(q || '');
    pickerState.page = 1;
    clearTimeout(pickerSearchTimer);
    pickerSearchTimer = setTimeout(renderWritingPickerBody, 110);
  };
  global.submitWritingPickerSearch = function () {
    clearTimeout(pickerSearchTimer);
    const inp = document.getElementById('wPickerSearchInput');
    if (inp) {
      pickerState.query = String(inp.value || '');
      if (window.S4UI && typeof window.S4UI.syncSearchClear === 'function') {
        window.S4UI.syncSearchClear(inp);
      }
    }
    pickerState.page = 1;
    renderWritingPickerBody();
  };
  global.clearWritingPickerSearch = function () {
    clearTimeout(pickerSearchTimer);
    pickerState.query = '';
    pickerState.page = 1;
    const inp = document.getElementById('wPickerSearchInput');
    if (inp) {
      inp.value = '';
      if (window.S4UI && typeof window.S4UI.syncSearchClear === 'function') {
        window.S4UI.syncSearchClear(inp);
      }
      try { inp.focus({ preventScroll: true }); } catch (e) {}
    }
    renderWritingPickerBody();
  };
  global.resetWritingPickerFilters = function () {
    clearTimeout(pickerSearchTimer);
    pickerState.query = '';
    pickerState.tab = 'all';
    pickerState.series = 'ALL';
    pickerState.onlySample = false;
    pickerState.page = 1;
    const inp = document.getElementById('wPickerSearchInput');
    if (inp) {
      inp.value = '';
      if (window.S4UI && typeof window.S4UI.syncSearchClear === 'function') window.S4UI.syncSearchClear(inp);
    }
    const sel = document.getElementById('wPickerSeriesSelect');
    if (sel) sel.value = 'ALL';
    const chk = document.getElementById('wPickerOnlySample');
    if (chk) chk.checked = false;
    renderWritingPickerBody();
  };
  global.setWritingPickerTab = function (tab) {
    pickerState.tab = tab || 'all';
    pickerState.page = 1;
    renderWritingPickerBody();
  };
  global.setWritingPickerSeries = function (series) {
    pickerState.series = series || 'ALL';
    pickerState.page = 1;
    renderWritingPickerBody();
  };
  global.toggleWritingPickerSample = function (checked) {
    pickerState.onlySample = Boolean(checked);
    pickerState.page = 1;
    renderWritingPickerBody();
  };
  global.setWritingPickerPage = function (p) {
    pickerState.page = Number(p) || 1;
    renderWritingPickerBody();
    const bodyEl = document.getElementById('wPickerDynamicBody');
    if (bodyEl) bodyEl.scrollTop = 0;
  };
  global.selectWritingPzItem = function (lessonId) {
    document.getElementById('wTestPickerModal')?.remove();
    currentUnitId = 'u_6';
    setupTopSwitch();
    global.selectWritingLesson(lessonId);
  };

  // 5. Mở popup Đổi đề thi thử trong Kho đề Study4 (1,183 đề)
  global.openWritingTestPicker = function () {
    document.getElementById('wTestPickerModal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'wTestPickerModal';
    modal.className = 'w-modal-backdrop';
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    const searchHtml = (window.S4UI && typeof window.S4UI.buildSearchBarHtml === 'function')
      ? window.S4UI.buildSearchBarHtml({
          id: 'wPickerSearchInput',
          value: pickerState.query || '',
          placeholder: 'Tìm theo từ khóa, ngày [06/2020], biểu đồ Line Graph, Opinion...',
          trackIme: true,
          wrapStyle: 'flex:1;min-width:240px;',
          oninput: 'window.filterWritingPicker(this.value, this)',
          onkeydown: "if(event.key==='Enter'){event.preventDefault();window.submitWritingPickerSearch();}else if(event.key==='Escape'&&this.value){event.preventDefault();window.clearWritingPickerSearch();}",
          onclear: 'window.clearWritingPickerSearch()',
          onsubmit: 'window.submitWritingPickerSearch()'
        })
      : `<input type="text" id="wPickerSearchInput" class="search-box" style="flex:1;min-width:200px;margin:0;" placeholder="Tìm theo từ khóa, ngày [06/2020], biểu đồ Line Graph, Opinion..." value="${escHtml(pickerState.query)}" oninput="window.filterWritingPicker(this.value)">`;
    modal.innerHTML = `
      <div class="w-history-modal-box" style="max-width:980px;max-height:90vh;">
        <div class="w-history-modal-head">
          <div>
            <h3 style="margin:0;font-size:16px;font-weight:800;color:var(--text);display:flex;align-items:center;gap:7px;">${wIcon('book', 17)}<span>KHO ĐỀ WRITING PRACTICE ZONE (1,183 ĐỀ STUDY4 + 3 FULL TEST)</span></h3>
            <div style="font-size:12px;color:var(--muted);margin-top:2px;">497 đề Task 1 • 686 đề Task 2 • Luyện từng Task (20p/40p) hoặc ghép Full Exam (60p)</div>
          </div>
          <button type="button" style="background:none;border:none;cursor:pointer;color:var(--muted);display:inline-flex;align-items:center;" onclick="document.getElementById('wTestPickerModal')?.remove()" aria-label="Đóng">${wIcon('x', 20)}</button>
        </div>
        <div class="w-picker-controls">
          ${searchHtml}
          <select id="wPickerSeriesSelect" class="w-picker-select" onchange="window.setWritingPickerSeries(this.value)">
            <option value="ALL" ${pickerState.series === 'ALL' ? 'selected' : ''}>Tất cả nguồn (1,183)</option>
            <option value="actual_tests" ${pickerState.series === 'actual_tests' ? 'selected' : ''}>Actual Tests theo ngày (632)</option>
            <option value="sample_pack" ${pickerState.series === 'sample_pack' ? 'selected' : ''}>IELTS Sample Pack 1 (313)</option>
            <option value="sample_test" ${pickerState.series === 'sample_test' ? 'selected' : ''}>Sample Tests 1–76 (152)</option>
            <option value="recent_actual" ${pickerState.series === 'recent_actual' ? 'selected' : ''}>Recent Actual Tests (68)</option>
            <option value="bc_ielts" ${pickerState.series === 'bc_ielts' ? 'selected' : ''}>BC IELTS Writing (18)</option>
          </select>
          <label class="w-picker-check">
            <input type="checkbox" id="wPickerOnlySample" ${pickerState.onlySample ? 'checked' : ''} onchange="window.toggleWritingPickerSample(this.checked)">
            <span style="display:inline-flex;align-items:center;gap:4px;">${wIcon('award', 13)}<span>Có bài mẫu (218)</span></span>
          </label>
        </div>
        <div id="wPickerDynamicBody" class="w-picker-scroll"></div>
      </div>
    `;
    document.body.appendChild(modal);
    renderWritingPickerBody();
    if (!Array.isArray(global.__STUDY4_WRITING_PZ)) {
      ensureWritingPzLoaded(() => renderWritingPickerBody());
    }
  };

  // 5. Chuyển đổi chế độ xem trên di động (Mobile Switcher)
  global.setPzMobileView = function (mode) {
    const area = document.getElementById('s4CbtSplitArea');
    if (!area) return;
    area.classList.remove('mob-view-split', 'mob-view-left', 'mob-view-right');
    area.classList.add(`mob-view-${mode}`);

    document.querySelectorAll('#pzMobileSwitcher .s4-cbt-mob-tab').forEach(tab => {
      tab.classList.toggle('active', tab.getAttribute('data-mview') === mode);
    });
  };

  // 6. Đổi thời gian Timer (60p / 40p / 20p / đếm xuôi)
  global.changePzTimer = function (mins) {
    if (mins === 0) {
      // Đếm xuôi từ 0
      clearInterval(pzTimerInterval);
      pzTimerSecondsLeft = 0;
      isPzTimerRunning = true;
      pzTimerInterval = setInterval(() => {
        if (!isPzTimerRunning) return;
        pzTimerSecondsLeft++;
        updatePzTimerDisplay(true);
      }, 1000);
      updatePzTimerDisplay(true);
    } else {
      startPzTimer(mins * 60);
    }
  };

  function loadPracticeZone(lesson) {
    const titleEl = document.getElementById('pzTestTitle');
    if (titleEl) titleEl.textContent = lesson.title;
    const splitEl = document.getElementById('s4CbtSplitArea');
    if (splitEl && !splitEl.classList.contains('mob-view-split') && !splitEl.classList.contains('mob-view-left') && !splitEl.classList.contains('mob-view-right')) {
      window.setPzMobileView('split');
    }

    startPzTimer(3600);
    currentPzTask = 'task1';
    renderPzTask(lesson, 'task1');
    updatePzSubWordCounts(lesson);
    initPzResizer();
  }

  function startPzTimer(seconds) {
    clearInterval(pzTimerInterval);
    pzTimerSecondsLeft = seconds;
    isPzTimerRunning = true;
    updatePzTimerDisplay(false);

    pzTimerInterval = setInterval(() => {
      if (!isPzTimerRunning) return;
      pzTimerSecondsLeft--;
      updatePzTimerDisplay(false);
      if (pzTimerSecondsLeft <= 0) {
        clearInterval(pzTimerInterval);
        isPzTimerRunning = false;
        global.submitPzExamAndReview({ skipConfirm: true });
        if (window.S4UI) window.S4UI.alert('Đã hết thời gian 60 phút thi thử Full Exam! Hệ thống đã nộp bài để bạn đối chiếu bài mẫu Band 8.0+!', { title: 'Hết giờ làm bài', icon: 'clock', tone: 'warn', confirmText: 'Xem kết quả' });
        else alert('Đã hết thời gian 60 phút thi thử Full Exam! Hệ thống sẽ nộp bài để đối chiếu bài mẫu Band 8.0+!');
      }
    }, 1000);
  }

  function updatePzTimerDisplay(isCountUp = false) {
    const display = document.getElementById('pzTimerDisplay');
    const timerBox = document.getElementById('s4CbtTimerBox') || document.getElementById('pzTimer');
    if (!display || !timerBox) return;

    const m = Math.floor(pzTimerSecondsLeft / 60);
    const s = pzTimerSecondsLeft % 60;
    display.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

    timerBox.classList.remove('warn-10m', 'warn-5m');
    if (!isCountUp) {
      if (pzTimerSecondsLeft <= 300) timerBox.classList.add('warn-5m');
      else if (pzTimerSecondsLeft <= 600) timerBox.classList.add('warn-10m');
    }
  }

  global.togglePzTimer = function () {
    isPzTimerRunning = !isPzTimerRunning;
    const btn = document.getElementById('btnTogglePzTimer');
    if (btn) btn.innerHTML = isPzTimerRunning ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>' : '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
  };

  function getPzDraftKey(testId, taskKey) {
    return `lp_pz_draft_${testId}_${taskKey}`;
  }

  function readPzDraft(testId, taskKey) {
    const key = getPzDraftKey(testId, taskKey);
    if (Object.prototype.hasOwnProperty.call(memoryPzDrafts, key)) {
      return memoryPzDrafts[key];
    }
    try {
      return localStorage.getItem(key) || '';
    } catch (e) {
      return '';
    }
  }

  function saveCurrentPzTaskDraft() {
    if (!activeLesson || activeLesson.type !== 'practice_full') return true;
    const editor = document.getElementById('pzEssayEditor');
    if (!editor) return true;
    const text = editor.value;
    const key = getPzDraftKey(activeLesson.id, currentPzTask);
    memoryPzDrafts[key] = text;
    let persisted = true;
    try {
      localStorage.setItem(key, text);
    } catch (e) {
      persisted = false;
      warnQuotaOnce();
    }
    updatePzSubWordCounts(activeLesson);
    return persisted;
  }

  function updatePzSubWordCounts(lesson) {
    const t1Text = readPzDraft(lesson.id, 'task1');
    const t2Text = readPzDraft(lesson.id, 'task2');
    const t1Words = countWords(t1Text);
    const t2Words = countWords(t2Text);
    const includeT1 = (lobbySelectedMode !== 'task2');
    const includeT2 = (lobbySelectedMode !== 'task1');
    const totalWords = (includeT1 ? t1Words : 0) + (includeT2 ? t2Words : 0);

    const sub1 = document.getElementById('pzTask1SubWord');
    const sub2 = document.getElementById('pzTask2SubWord');
    const totalEl = document.getElementById('pzTotalWordCount');
    const mobEl = document.getElementById('pzMobWordCount');

    if (sub1) sub1.textContent = `${t1Words}/150`;
    if (sub2) sub2.textContent = `${t2Words}/250`;
    document.getElementById('pzTabBtn_task1')?.classList.toggle('is-ready', t1Words >= 150);
    document.getElementById('pzTabBtn_task2')?.classList.toggle('is-ready', t2Words >= 250);
    if (totalEl) totalEl.textContent = `${totalWords} từ`;
    if (mobEl) mobEl.textContent = `${currentPzTask === 'task1' ? t1Words : t2Words} từ`;
  }

  global.switchPzTask = function (taskKey) {
    saveCurrentPzTaskDraft();
    currentPzTask = taskKey;

    document.getElementById('pzTabBtn_task1')?.classList.toggle('active', taskKey === 'task1');
    document.getElementById('pzTabBtn_task2')?.classList.toggle('active', taskKey === 'task2');

    if (activeLesson) {
      renderPzTask(activeLesson, taskKey);
    }
  };

  function renderPzTask(lesson, taskKey) {
    const spec = lesson.fullTestSpec;
    if (!spec) return;
    const taskData = (taskKey === 'task1') ? spec.task1 : spec.task2;
    const pane = document.getElementById('pzPromptPane');
    const leftHeader = document.getElementById('pzLeftColHeader');
    const editorHeader = document.getElementById('pzEditorHeaderLbl');
    const minWEl = document.getElementById('pzMinWordTarget');
    const editor = document.getElementById('pzEssayEditor');
    const bannerText = document.getElementById('pzPartBannerText');

    if (bannerText) {
      if (taskKey === 'task1') {
        bannerText.innerHTML = `<strong>Task 1: Academic Report (Biểu đồ):</strong> You should spend about <strong>20 minutes</strong> on this task. Write at least <strong>150 words</strong>.`;
      } else {
        bannerText.innerHTML = `<strong>Task 2: Discursive Essay (Bài luận):</strong> You should spend about <strong>40 minutes</strong> on this task. Write at least <strong>250 words</strong>.`;
      }
    }

    if (leftHeader) {
      leftHeader.innerHTML = (taskKey === 'task1')
        ? `${wIcon('book', 13)}<span>ĐỀ BÀI TASK 1 & DỮ LIỆU BIỂU ĐỒ (REPORT)</span>`
        : `${wIcon('book', 13)}<span>ĐỀ BÀI TASK 2 (ESSAY PROMPT)</span>`;
    }
    if (editorHeader) {
      editorHeader.innerHTML = (taskKey === 'task1')
        ? `${wIcon('edit', 13)}<span>BÀI LÀM TASK 1 (YOUR REPORT)</span>`
        : `${wIcon('edit', 13)}<span>BÀI LÀM TASK 2 (YOUR ESSAY)</span>`;
    }
    if (minWEl) {
      minWEl.textContent = `(Mục tiêu: ${taskData.minWords} từ)`;
    }

    const taskImages = (taskKey === 'task1')
      ? ((taskData.images && taskData.images.length > 0) ? taskData.images : (lesson.images || []))
      : [];
    let chartHtml = '';
    if (taskImages.length > 0) {
      chartHtml = `
        <div class="w-chart-wrap" style="margin-top:14px;">
          ${renderChartImagesHtml(taskImages, 'w-chart-img', 'Biểu đồ đề thi')}
          <div style="font-size:11px;color:var(--muted);margin-top:6px;display:inline-flex;align-items:center;gap:4px;">${wIcon('search', 12)}<span>Nhấp vào ảnh để phóng to toàn màn hình${taskImages.length > 1 ? ` (${taskImages.length} hình)` : ''}</span></div>
        </div>
      `;
    }

    const promptHtml = renderPzPromptHtml(taskData, lesson.prompt);
    const ctxKey = `${lesson.id}::${taskKey}::${taskData.pzPartId || ''}`;
    if (ctxKey !== lastPzHintContextKey) {
      lastPzHintContextKey = ctxKey;
      pzHintEnabled = false;
      pzHintSelectedTopicId = '';
      pzHintActiveTab = taskData.sampleId ? 'tier1' : 'offline';
    }
    syncPzHintToggleBtn();

    if (pane) {
      pane.innerHTML = `
        <div class="w-prompt-card">
          <div class="w-prompt-lbl" style="font-size:12px;color:var(--primary);margin-bottom:6px;display:inline-flex;align-items:center;gap:5px;">
            ${wIcon(taskKey === 'task1' ? 'chart' : 'lightbulb', 13)}
            <span>${(taskKey === 'task1') ? 'TASK 1 • ACADEMIC REPORT (20 PHÚT)' : 'TASK 2 • DISCURSIVE ESSAY (40 PHÚT)'}</span>
          </div>
          <h2 style="font-size:17px;font-weight:800;color:var(--text);margin-bottom:10px;">${escHtml(taskData.title)}</h2>
          <div class="w-prompt-desc" style="font-size:15px;line-height:1.7;">${promptHtml}</div>
        </div>
        ${chartHtml}
        <div id="pzHintPanelHost"></div>
      `;
      renderPzHintPanel();
    }

    const saved = readPzDraft(lesson.id, taskKey);
    if (editor) {
      editor.value = saved;
      handlePzEditorInput();
    }
  }

  function handlePzEditorInput() {
    const editor = document.getElementById('pzEssayEditor');
    const badge = document.getElementById('pzWordCountBadge');
    const countText = document.getElementById('pzWordCountText');
    if (!editor || !badge || !countText || !activeLesson) return;

    const text = editor.value;
    const count = countWords(text);
    countText.textContent = `${count} từ`;

    const minW = (currentPzTask === 'task1') ? 150 : 250;
    if (count >= minW) {
      badge.classList.remove('under');
      badge.classList.add('ready');
    } else {
      badge.classList.remove('ready');
      badge.classList.add('under');
    }

    const persisted = saveCurrentPzTaskDraft();

    const statusEl = document.getElementById('pzAutosaveStatus');
    if (statusEl) {
      const now = new Date();
      if (persisted) {
        statusEl.innerHTML = `<span style="color:var(--primary);display:inline-flex;align-items:center;gap:4px;">${wIcon('check', 13)}<span>Đã lưu tự động (${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')})</span></span>`;
      } else {
        statusEl.innerHTML = `<span style="color:#f59e0b;display:inline-flex;align-items:center;gap:4px;">${wIcon('alert', 13)}<span>Đầy bộ nhớ — đang giữ trên RAM (${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')})</span></span>`;
      }
    }
  }

  global.clearCurrentPzTask = async function () {
    if (!activeLesson) return;
    const taskLabel = currentPzTask === 'task1' ? 'Task 1' : 'Task 2';
    const ok = (window.S4UI && typeof window.S4UI.confirm === 'function')
      ? await window.S4UI.confirm(`Bạn có chắc chắn muốn xóa toàn bộ bài làm của ${taskLabel} để viết lại?`, {
          title: `Xóa bài làm ${taskLabel}`,
          tone: 'danger',
          confirmText: 'Xóa viết lại'
        })
      : confirm(`Bạn có chắc chắn muốn xóa toàn bộ bài làm của ${taskLabel} để viết lại?`);
    if (ok) {
      const editor = document.getElementById('pzEssayEditor');
      if (editor) editor.value = '';
      saveCurrentPzTaskDraft();
      handlePzEditorInput();
      if (window.S4UI) window.S4UI.toast('info', `Đã xóa bài làm ${taskLabel}.`);
    }
  };

  global.submitPzExamAndReview = async function (opts) {
    if (!activeLesson || !activeLesson.fullTestSpec) return;
    saveCurrentPzTaskDraft();

    const includeT1 = (lobbySelectedMode !== 'task2');
    const includeT2 = (lobbySelectedMode !== 'task1');
    const isDualMode = includeT1 && includeT2;

    const t1Text = readPzDraft(activeLesson.id, 'task1');
    const t2Text = readPzDraft(activeLesson.id, 'task2');
    const t1Words = countWords(t1Text);
    const t2Words = countWords(t2Text);

    const skipConfirm = !!(opts && opts.skipConfirm === true);
    const t1Short = includeT1 && t1Words < 150;
    const t2Short = includeT2 && t2Words < 250;
    const isTooShort = t1Short || t2Short;
    if (!skipConfirm) {
      const confirmFn = (window.S4UI && typeof window.S4UI.confirm === 'function')
        ? (msg, cfg) => window.S4UI.confirm(msg, cfg)
        : (typeof window.confirm === 'function' ? (msg) => window.confirm(msg) : () => true);
      if (isTooShort) {
        const parts = [];
        if (includeT1) parts.push(`Task 1: ${t1Words}/150 từ`);
        if (includeT2) parts.push(`Task 2: ${t2Words}/250 từ`);
        const okShort = await confirmFn(
          `Bài viết chưa đạt chuẩn độ dài tối thiểu IELTS (${parts.join(' • ')}). Bạn có chắc chắn muốn nộp bài ngay không?`,
          {
            title: 'Bài viết chưa đủ độ dài tối thiểu',
            tone: 'warn',
            confirmText: 'Vẫn nộp bài',
            cancelText: 'Viết tiếp'
          }
        );
        if (!okShort) return;
      } else {
        const okSubmit = await confirmFn(
          'Bạn đã kiểm tra lại bài viết và sẵn sàng nộp để đối chiếu & chấm điểm?',
          {
            title: 'Xác nhận nộp bài Writing',
            tone: 'info',
            confirmText: 'Nộp bài',
            cancelText: 'Kiểm tra lại'
          }
        );
        if (!okSubmit) return;
      }
    }

    clearInterval(pzTimerInterval);
    isPzTimerRunning = false;
    markLessonCompleted(activeLesson.id);

    if (document.fullscreenElement) {
      try {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen().catch(() => {});
      } catch (e) {}
    }
    document.body.classList.remove('s4-cbt-mode', 'in-cbt-mode');
    const lobby = document.getElementById('practiceZoneLobby');
    if (lobby) lobby.style.display = 'none';
    document.getElementById('practiceZoneContainer').style.display = 'none';
    document.getElementById('reviewContainer').style.display = 'block';

    const pzTabs = document.getElementById('reviewPzTabs');
    if (pzTabs) pzTabs.style.display = isDualMode ? 'flex' : 'none';

    const initialReviewKey = includeT1 ? 'task1' : 'task2';
    currentReviewPzTask = initialReviewKey;
    global.switchReviewPzTask(initialReviewKey);

    // Tạo bản ghi Lịch sử nộp bài thi
    const now = new Date();
    const dateStr = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()} • ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const codeMatch = activeLesson.title.match(/#\d+/);
    const testCode = isDualMode
      ? (codeMatch ? `Đề ${codeMatch[0]}` : 'Full Test')
      : (includeT1 ? 'Task 1 PZ' : 'Task 2 PZ');

    const totalSpentSec = lobbySelectedTimer > 0
      ? Math.max(60, (lobbySelectedTimer * 60) - pzTimerSecondsLeft)
      : Math.max(60, pzTimerSecondsLeft);
    const spentMin = Math.max(1, Math.round(totalSpentSec / 60));
    const durationText = `${spentMin} phút`;

    const subRecord = {
      id: `sub_${Date.now()}`,
      skill: 'writing',
      type: isDualMode ? 'practice_full' : 'practice_single',
      testId: activeLesson.id,
      testCode: testCode,
      testTitle: activeLesson.title,
      date: dateStr,
      timestamp: Date.now(),
      duration: durationText,
      task1: includeT1 ? {
        taskId: 'task1',
        title: activeLesson.fullTestSpec ? activeLesson.fullTestSpec.task1.title : activeLesson.title,
        chartType: activeLesson.fullTestSpec ? (activeLesson.fullTestSpec.task1.chartType || 'Chart') : (activeLesson.chartType || 'Chart'),
        prompt: activeLesson.fullTestSpec ? activeLesson.fullTestSpec.task1.prompt : (activeLesson.prompt || ''),
        promptHtml: activeLesson.fullTestSpec ? (activeLesson.fullTestSpec.task1.promptHtml || '') : '',
        images: activeLesson.fullTestSpec ? (activeLesson.fullTestSpec.task1.images || []) : (activeLesson.images || []),
        userText: t1Text,
        wordCount: t1Words,
        minWords: 150,
        sampleText: activeLesson.fullTestSpec ? activeLesson.fullTestSpec.task1.sampleText : (activeLesson.sampleText || '')
      } : null,
      task2: includeT2 ? {
        taskId: 'task2',
        title: activeLesson.fullTestSpec ? activeLesson.fullTestSpec.task2.title : 'Task 2: Discursive Essay',
        questionType: activeLesson.fullTestSpec ? (activeLesson.fullTestSpec.task2.questionType || 'Essay') : (activeLesson.questionType || 'Essay'),
        topic: activeLesson.fullTestSpec ? (activeLesson.fullTestSpec.task2.topic || 'General') : (activeLesson.topic || 'General'),
        prompt: activeLesson.fullTestSpec ? activeLesson.fullTestSpec.task2.prompt : (activeLesson.prompt || ''),
        promptHtml: activeLesson.fullTestSpec ? (activeLesson.fullTestSpec.task2.promptHtml || '') : '',
        images: [],
        userText: t2Text,
        wordCount: t2Words,
        minWords: 250,
        sampleText: activeLesson.fullTestSpec ? activeLesson.fullTestSpec.task2.sampleText : ''
      } : null,
      aiEvaluation: {
        bandOverall: '',
        bandTR: '',
        bandCC: '',
        bandLR: '',
        bandGRA: '',
        feedback: '',
        corrections: '',
        updatedAt: null
      }
    };

    saveWritingSubmissionRecord(subRecord);
    currentActiveSubId = subRecord.id;
    renderAiEvaluationForm(subRecord);
  };

  global.switchReviewPzTask = function (taskKey) {
    if (!activeLesson) return;
    currentReviewPzTask = taskKey;

    document.getElementById('revPzBtn_task1')?.classList.toggle('active', taskKey === 'task1');
    document.getElementById('revPzBtn_task2')?.classList.toggle('active', taskKey === 'task2');

    const isFull = !!(activeLesson.type === 'practice_full' && activeLesson.fullTestSpec);
    let taskData = null;
    if (isFull) {
      taskData = (taskKey === 'task1') ? activeLesson.fullTestSpec.task1 : activeLesson.fullTestSpec.task2;
    } else {
      taskData = {
        title: activeLesson.title,
        chartType: activeLesson.chartType || 'Task',
        questionType: activeLesson.questionType || 'Essay',
        prompt: activeLesson.prompt || '',
        promptHtml: activeLesson.promptHtml || '',
        images: (taskKey === 'task2') ? [] : (activeLesson.images || []),
        userText: activeLesson.userText || '',
        sampleText: activeLesson.sampleText || '',
        minWords: (activeLesson.category === 'Task 1') ? 150 : 250
      };
    }

    if (!taskData) return;

    // 1. Lấy bài làm: Ưu tiên bài đã lưu trong bản ghi lịch sử, nếu không có mới lấy từ nháp tạm
    let userText = '';
    if (taskData.userText && typeof taskData.userText === 'string' && taskData.userText.trim().length > 0) {
      userText = taskData.userText;
    } else {
      userText = readPzDraft(activeLesson.id, taskKey) || (activeLesson.userText || '');
    }

    const userWords = countWords(userText);
    const sampleText = taskData.sampleText || '';
    const sampleWords = countWords(sampleText);

    // 2. Cập nhật Khung Đề Bài & Biểu đồ Review
    renderReviewPromptCard(taskKey, taskData);

    // 3. Cập nhật bài làm & bài mẫu song song
    const reviewUser = document.getElementById('reviewUserEssay');
    const reviewSample = document.getElementById('reviewSampleEssay');
    const userBadge = document.getElementById('reviewUserWordCount');
    const sampleBadge = document.getElementById('reviewSampleWordCount');

    if (reviewUser) reviewUser.textContent = userText || '(Chưa có bài làm cho Task này)';
    if (reviewSample) {
      reviewSample.textContent = sampleText || '(Đề luyện tập Study4 Practice Zone — bấm nút "Copy Prompt gửi ChatGPT / Gemini chấm" ở góc trên để gửi sang AI chấm điểm 4 tiêu chí IELTS & viết bài mẫu Band 8.0+ tham khảo.)';
    }
    if (userBadge) {
      const minW = taskData.minWords || (taskKey === 'task1' ? 150 : 250);
      userBadge.textContent = `${userWords} từ (Mục tiêu: ${minW} từ)`;
      if (userWords >= minW) {
        userBadge.style.background = 'rgba(16, 185, 129, 0.15)';
        userBadge.style.color = '#10b981';
      } else {
        userBadge.style.background = 'rgba(239, 68, 68, 0.12)';
        userBadge.style.color = '#ef4444';
      }
    }
    if (sampleBadge) sampleBadge.textContent = `${sampleWords} từ (Band 8.0+)`;

    if (currentActiveSubId) {
      const activeSub = getWritingSubmissions().find(r => r.id === currentActiveSubId);
      if (activeSub) renderAiEvaluationForm(activeSub);
    }
  };

  global.toggleReviewPromptCollapse = function () {
    const body = document.getElementById('reviewPromptBody');
    const btn = document.getElementById('btnToggleReviewPrompt');
    if (!body || !btn) return;

    const isCollapsed = body.style.display === 'none';
    if (isCollapsed) {
      body.style.display = 'block';
      btn.textContent = '▲ Thu gọn đề bài';
    } else {
      body.style.display = 'none';
      btn.textContent = '▼ Xem đề bài';
    }
  };

  function copyPromptForAI() {
    if (!activeLesson) return;
    const hasV2Builder = Boolean(window.LPAIVerifier && typeof window.LPAIVerifier.buildWritingCopyPrompt === 'function');

    if (activeLesson.type === 'practice_full' && activeLesson.fullTestSpec) {
      const spec = activeLesson.fullTestSpec;
      const includeT1 = lobbySelectedMode !== 'task2';
      const includeT2 = lobbySelectedMode !== 'task1';
      const t1User = (spec.task1 && spec.task1.userText) ? spec.task1.userText : readPzDraft(activeLesson.id, 'task1');
      const t2User = (spec.task2 && spec.task2.userText) ? spec.task2.userText : readPzDraft(activeLesson.id, 'task2');

      let aiPrompt = '';
      if (hasV2Builder && includeT1 && !includeT2 && spec.task1) {
        aiPrompt = window.LPAIVerifier.buildWritingCopyPrompt({
          taskType: 'task1',
          prompt: spec.task1.prompt || spec.task1.title,
          essayText: t1User,
          sampleText: spec.task1.sampleText || ''
        });
      } else if (hasV2Builder && includeT2 && !includeT1 && spec.task2) {
        aiPrompt = window.LPAIVerifier.buildWritingCopyPrompt({
          taskType: 'task2',
          prompt: spec.task2.prompt || spec.task2.title,
          essayText: t2User,
          sampleText: spec.task2.sampleText || ''
        });
      } else {
        const parts = [];
        if (includeT1 && spec.task1) {
          parts.push(`=== PHẦN 1: TASK 1 ===\n${hasV2Builder
            ? window.LPAIVerifier.buildWritingCopyPrompt({ taskType: 'task1', prompt: spec.task1.prompt || spec.task1.title, essayText: t1User, sampleText: spec.task1.sampleText || '' })
            : `${spec.task1.prompt || spec.task1.title}\n\n${t1User || '(Chưa nhập bài làm)'}`}`);
        }
        if (includeT2 && spec.task2) {
          parts.push(`=== PHẦN 2: TASK 2 ===\n${hasV2Builder
            ? window.LPAIVerifier.buildWritingCopyPrompt({ taskType: 'task2', prompt: spec.task2.prompt || spec.task2.title, essayText: t2User, sampleText: spec.task2.sampleText || '' })
            : `${spec.task2.prompt || spec.task2.title}\n\n${t2User || '(Chưa nhập bài làm)'}`}`);
        }
        aiPrompt = parts.join('\n\n==================================================\n\n');
      }

      navigator.clipboard.writeText(aiPrompt).then(() => {
        if (window.S4UI) window.S4UI.toast('success', 'Đã sao chép trọn vẹn Prompt chấm AI chuẩn 2023+ vào bộ nhớ tạm!', { duration: 3200 });
        else alert('Đã sao chép trọn vẹn Prompt chấm AI vào bộ nhớ tạm!');
      }).catch(() => {
        if (window.S4UI) window.S4UI.prompt('Không thể sao chép tự động, hãy chọn và chép Prompt bên dưới:', aiPrompt, { title: 'Sao chép Prompt AI', multiline: true, readOnly: true, confirmText: 'Đóng' });
      });
      return;
    }

    const ctx = getActiveReviewEssayContext();
    const editor = document.getElementById('essayEditor');
    const userText = ctx.essayText || (editor ? editor.value.trim() : '');
    const isTask1 = ctx.taskType === 'task1' || (/task\s*1/i.test(activeLesson.category || '') || activeLesson.unitId === 'u_3');
    const aiPrompt = hasV2Builder
      ? window.LPAIVerifier.buildWritingCopyPrompt({
          taskType: isTask1 ? 'task1' : 'task2',
          prompt: activeLesson.prompt || activeLesson.title,
          essayText: userText,
          sampleText: activeLesson.sampleText || ''
        })
      : `${activeLesson.prompt || activeLesson.title}\n\n${userText || '(Chưa nhập bài làm)'}`;

    navigator.clipboard.writeText(aiPrompt).then(() => {
      if (window.S4UI) window.S4UI.toast('success', 'Đã sao chép prompt chấm AI chuẩn 2023+ vào bộ nhớ tạm!', { duration: 3200 });
      else alert('Đã sao chép prompt chấm AI hoàn chỉnh vào bộ nhớ tạm!');
    }).catch(() => {
      if (window.S4UI) window.S4UI.prompt('Không thể sao chép tự động, hãy chọn và chép Prompt bên dưới:', aiPrompt, { title: 'Sao chép Prompt AI', multiline: true, readOnly: true, confirmText: 'Đóng' });
    });
  }
  global.copyWritingPromptForAI = copyPromptForAI;

  // =========================================================================
  // 10. LIGHTBOX & SIDEBAR
  // =========================================================================
  function closeWritingMobileDrawer() {
    const sb = document.getElementById('writingSidebar');
    const bd = document.getElementById('sidebarBackdrop');
    if (sb) sb.classList.remove('open');
    if (bd) bd.classList.remove('open');
    document.body.classList.remove('sidebar-open');
  }

  global.toggleWritingSidebar = function (forcedState) {
    const isMobile = window.innerWidth <= 1024;
    if (global.S4UI && typeof global.S4UI.toggleSidebar === 'function') {
      const willOpen = global.S4UI.toggleSidebar(forcedState);
      if (isMobile) {
        document.body.classList.toggle('sidebar-open', !!willOpen);
      } else {
        closeWritingMobileDrawer();
      }
      return willOpen;
    }
    if (isMobile) {
      const sb = document.getElementById('writingSidebar');
      const bd = document.getElementById('sidebarBackdrop');
      if (!sb || !bd) return;
      const isOpen = (typeof forcedState === 'boolean') ? forcedState : !sb.classList.contains('open');
      sb.classList.toggle('open', isOpen);
      bd.classList.toggle('open', isOpen);
      document.body.classList.toggle('sidebar-open', isOpen);
    } else {
      closeWritingMobileDrawer();
      const nextCol = (typeof forcedState === 'boolean') ? !forcedState : !document.body.classList.contains('sidebar-collapsed');
      document.body.classList.toggle('sidebar-collapsed', nextCol);
      const lbl = document.querySelector('.s4-desk-sb-lbl');
      if (lbl) {
        lbl.textContent = nextCol ? 'Hiện mục lục' : 'Ẩn mục lục';
      }
    }
  };

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1024) closeWritingMobileDrawer();
  });
  if (typeof window.matchMedia === 'function') {
    const wMq = window.matchMedia('(min-width: 1025px)');
    if (wMq.addEventListener) wMq.addEventListener('change', (e) => { if (e.matches) closeWritingMobileDrawer(); });
    else if (wMq.addListener) wMq.addListener((e) => { if (e.matches) closeWritingMobileDrawer(); });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const lb = document.getElementById('chartLightbox');
    if (lb && lb.classList.contains('active')) {
      global.closeLightbox();
      return;
    }
    const hm = document.getElementById('writingHistoryModal');
    if (hm && hm.style.display && hm.style.display !== 'none') {
      global.closeWritingHistoryModal();
      return;
    }
    if (document.body.classList.contains('sidebar-open')) {
      closeWritingMobileDrawer();
    }
  });

  global.openLightbox = function (imgSrc) {
    const box = document.getElementById('chartLightbox');
    const img = document.getElementById('lightboxImg');
    if (box && img) {
      img.src = imgSrc;
      box.classList.add('active');
    }
  };

  global.closeLightbox = function (e) {
    if (e) e.stopPropagation();
    const box = document.getElementById('chartLightbox');
    if (box) box.classList.remove('active');
  };

  // =========================================================================
  // 9B. CHẾ ĐỘ CHẤM BÀI TỰ DO (FREE-FORM GRADER: TASK 1 + TASK 2)
  // =========================================================================
  function readFreeDraftState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_FREE_DRAFT);
      if (raw) {
        const parsed = JSON.parse(raw) || {};
        return { activeTask: parsed.activeTask === 'task2' ? 'task2' : 'task1',
          drafts: { task1: parsed.drafts?.task1 || null, task2: parsed.drafts?.task2 || null } };
      }
      const legacy = JSON.parse(localStorage.getItem(STORAGE_KEY_LEGACY_FREE_DRAFT) || 'null');
      const activeTask = legacy?.taskType === 'task2' ? 'task2' : 'task1';
      const drafts = { task1: null, task2: null };
      if (legacy) drafts[activeTask] = legacy;
      return { activeTask, drafts };
    } catch (e) {
      return { activeTask: 'task1', drafts: { task1: null, task2: null } };
    }
  }

  function applyFreeDraftFields(draft) {
    const fields = { freeCustomTitle: 'title', freeCustomPrompt: 'prompt', freeEssayEditor: 'essayText' };
    Object.entries(fields).forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (el) el.value = draft?.[key] || '';
    });
    const status = document.getElementById('freeAutosaveStatus');
    if (status) status.textContent = 'Nháp Task ' + (freeTaskType === 'task2' ? '2' : '1') + ' được lưu riêng trên máy này.';
  }

  function saveFreeCustomDraft() {
    const payload = {
      taskType: freeTaskType === 'task2' ? 'task2' : 'task1',
      title: document.getElementById('freeCustomTitle')?.value || '',
      prompt: document.getElementById('freeCustomPrompt')?.value || '',
      essayText: document.getElementById('freeEssayEditor')?.value || '',
      updatedAt: Date.now()
    };
    try {
      clearTimeout(freeSaveTimeout);
      const state = readFreeDraftState();
      state.activeTask = payload.taskType;
      state.drafts[payload.taskType] = payload;
      localStorage.setItem(STORAGE_KEY_FREE_DRAFT, JSON.stringify(state));
      const st = document.getElementById('freeAutosaveStatus');
      if (st) {
        const now = new Date();
        st.innerHTML = `${wIcon('check', 13)}<span>Đã tự động lưu nháp lúc ${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}</span>`;
      }
    } catch (e) {
      warnQuotaOnce();
    }
  }

  function persistActiveFreeTask(nextTask) {
    try {
      const state = readFreeDraftState();
      state.activeTask = nextTask;
      localStorage.setItem(STORAGE_KEY_FREE_DRAFT, JSON.stringify(state));
    } catch (e) {
      warnQuotaOnce();
    }
  }

  function scheduleSaveFreeDraft() {
    if (freeSaveTimeout) clearTimeout(freeSaveTimeout);
    freeSaveTimeout = setTimeout(saveFreeCustomDraft, 320);
  }

  function updateFreeWordBadge() {
    const ed = document.getElementById('freeEssayEditor');
    const badge = document.getElementById('freeWordCountBadge');
    if (!ed || !badge) return;
    const words = countWords(ed.value);
    const minW = freeTaskType === 'task1' ? 150 : 250;
    badge.textContent = `${words} / ${minW} từ`;
    badge.classList.toggle('ready', words >= minW);
  }

  function renderFreeChartPreview(dataUrl, approxBytes) {
    const emptyEl = document.getElementById('freeChartDropEmpty');
    const prevWrap = document.getElementById('freeChartPreviewWrap');
    const prevImg = document.getElementById('freeChartPreviewImg');
    const sizeTag = document.getElementById('freeChartSizeTag');
    const cleanUrl = String(dataUrl || '').trim();
    freeChartCurrentDataUrl = cleanUrl;
    freeChartBytes = Number(approxBytes) || (cleanUrl ? Math.round((cleanUrl.length * 3) / 4) : 0);

    if (cleanUrl) {
      if (emptyEl) emptyEl.style.display = 'none';
      if (prevWrap) prevWrap.style.display = 'flex';
      if (prevImg) prevImg.src = cleanUrl;
      if (sizeTag) {
        const kb = Math.max(1, Math.round(freeChartBytes / 1024));
        sizeTag.textContent = `Ảnh biểu đồ sẵn sàng · ~${kb} KB (lưu cục bộ)`;
      }
    } else {
      if (emptyEl) emptyEl.style.display = 'flex';
      if (prevWrap) prevWrap.style.display = 'none';
      if (prevImg) prevImg.removeAttribute('src');
      if (sizeTag) sizeTag.textContent = 'Đã tối ưu ảnh';
    }
  }

  global.setFreeGraderTaskType = function (taskType, options) {
    const nextTask = taskType === 'task2' ? 'task2' : 'task1';
    const restoring = options?.restore === true;
    if (!restoring && nextTask === freeTaskType) return;
    if (!restoring) saveFreeCustomDraft();
    freeTaskType = nextTask;
    const nextDraft = restoring ? options.draft : readFreeDraftState().drafts[nextTask];
    applyFreeDraftFields(nextDraft);
    const b1 = document.getElementById('freeTaskBtn_task1');
    const b2 = document.getElementById('freeTaskBtn_task2');
    if (b1) {
      b1.classList.toggle('active', freeTaskType === 'task1');
      b1.setAttribute('aria-selected', freeTaskType === 'task1' ? 'true' : 'false');
    }
    if (b2) {
      b2.classList.toggle('active', freeTaskType === 'task2');
      b2.setAttribute('aria-selected', freeTaskType === 'task2' ? 'true' : 'false');
    }
    const chartSec = document.getElementById('freeChartSection');
    if (chartSec) chartSec.style.display = (freeTaskType === 'task1') ? 'flex' : 'none';
    const promptInp = document.getElementById('freeCustomPrompt');
    if (promptInp) {
      promptInp.placeholder = freeTaskType === 'task1'
        ? 'Dán đề bài IELTS Writing Task 1 tại đây (ví dụ: The chart below shows...)...'
        : 'Dán đề bài IELTS Writing Task 2 tại đây (ví dụ: Some people believe that...)...';
    }
    updateFreeWordBadge();
    if (!restoring) persistActiveFreeTask(nextTask);
    if (nextTask === 'task1' && !freeChartCurrentDataUrl) {
      FreeChartStore.get(FREE_DRAFT_CHART_KEY).then(url => {
        if (url && !freeChartCurrentDataUrl && currentUnitId === 'free' && freeTaskType === 'task1') {
          renderFreeChartPreview(url);
        }
      }).catch(() => {});
    }
  };

  async function handleFreeChartFile(file) {
    if (!file || typeof file.size !== 'number' || file.size <= 0) {
      if (window.S4UI) window.S4UI.toast('warn', 'Tệp ảnh trống hoặc không hợp lệ.');
      return;
    }
    const typeOk = /^image\/(png|jpeg|jpg|webp)$/i.test(file.type || '')
      || /\.(png|jpe?g|webp)$/i.test(file.name || '');
    if (!typeOk) {
      if (window.S4UI) window.S4UI.toast('warn', 'Chỉ hỗ trợ ảnh định dạng PNG, JPG hoặc WEBP.');
      return;
    }
    try {
      const rawUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('FileReader error'));
        reader.readAsDataURL(file);
      });
      if (!rawUrl) return;
      let finalUrl = rawUrl;
      let finalBytes = file.size;
      if (window.LPAIVerifier && typeof window.LPAIVerifier.compressChartImageToBase64 === 'function') {
        const compressed = await window.LPAIVerifier.compressChartImageToBase64(rawUrl, {
          maxBytes: 350 * 1024,
          maxDim: 1024
        });
        if (compressed && compressed.base64 && compressed.mimeType) {
          finalUrl = `data:${compressed.mimeType};base64,${compressed.base64}`;
          finalBytes = Math.floor((compressed.base64.length * 3) / 4);
        }
      }
      renderFreeChartPreview(finalUrl, finalBytes);
      await FreeChartStore.put(FREE_DRAFT_CHART_KEY, finalUrl);
      if (window.S4UI) {
        window.S4UI.toast('success', `Đã gắn ảnh biểu đồ (~${Math.max(1, Math.round(finalBytes / 1024))} KB).`);
      }
    } catch (err) {
      console.error('[WritingFree] Lỗi nạp ảnh biểu đồ:', err);
      if (window.S4UI) window.S4UI.toast('error', 'Không thể đọc hoặc nén ảnh vừa chọn.');
    }
  }

  function openFreeGraderView(prefill) {
    document.body.classList.remove('s4-cbt-mode', 'in-cbt-mode');
    const st = document.getElementById('studioContainer');
    const lobby = document.getElementById('practiceZoneLobby');
    const pz = document.getElementById('practiceZoneContainer');
    const rev = document.getElementById('reviewContainer');
    const freeEl = document.getElementById('freeGraderContainer');
    if (st) st.style.display = 'none';
    if (lobby) lobby.style.display = 'none';
    if (pz) pz.style.display = 'none';
    if (rev) rev.style.display = 'none';
    if (freeEl) freeEl.style.display = 'flex';

    currentUnitId = 'free';
    setupTopSwitch();

    const state = readFreeDraftState();
    const task = prefill ? (prefill.taskType === 'task2' ? 'task2' : 'task1') : state.activeTask;
    global.setFreeGraderTaskType(task, { restore: true, draft: prefill || state.drafts[task] });
    if (prefill) scheduleSaveFreeDraft();

    if (task === 'task1' && prefill && typeof prefill.chartDataUrl === 'string' && prefill.chartDataUrl) {
      renderFreeChartPreview(prefill.chartDataUrl);
      FreeChartStore.put(FREE_DRAFT_CHART_KEY, prefill.chartDataUrl);
    } else if (task === 'task1' && prefill && prefill.chartIdToLoad) {
      renderFreeChartPreview('');
      FreeChartStore.get(prefill.chartIdToLoad).then(url => {
        if (url && currentUnitId === 'free' && freeTaskType === 'task1') {
          renderFreeChartPreview(url);
          FreeChartStore.put(FREE_DRAFT_CHART_KEY, url);
        }
      });
    } else if (task === 'task1' && !prefill) {
      if (freeChartCurrentDataUrl) {
        renderFreeChartPreview(freeChartCurrentDataUrl, freeChartBytes);
      } else {
        FreeChartStore.get(FREE_DRAFT_CHART_KEY).then(url => {
          if (url && !freeChartCurrentDataUrl && currentUnitId === 'free' && freeTaskType === 'task1') {
            renderFreeChartPreview(url);
          }
        });
      }
    } else if (task === 'task1' && prefill) {
      renderFreeChartPreview('');
      FreeChartStore.remove(FREE_DRAFT_CHART_KEY);
    }
    updateFreeWordBadge();
  }

  async function submitFreeCustomEssay(gradeMode) {
    if (isSubmittingFreeEssay) return;
    isSubmittingFreeEssay = true;
    try {
      const titleRaw = (document.getElementById('freeCustomTitle')?.value || '').trim();
      const promptRaw = (document.getElementById('freeCustomPrompt')?.value || '').trim();
      const essayRaw = (document.getElementById('freeEssayEditor')?.value || '').trim();
      const userWords = countWords(essayRaw);
      const isTask1 = freeTaskType !== 'task2';
      const minWords = isTask1 ? 150 : 250;

      if (!essayRaw) {
        if (window.S4UI) window.S4UI.toast('warn', 'Vui lòng nhập hoặc dán bài viết của bạn trước khi nộp.');
        document.getElementById('freeEssayEditor')?.focus();
        return;
      }

      if (userWords < minWords) {
        const okShort = (window.S4UI && typeof window.S4UI.confirm === 'function')
          ? await window.S4UI.confirm(`Bài viết hiện có ${userWords} từ (khuyến nghị tối thiểu ${minWords} từ cho ${isTask1 ? 'Task 1' : 'Task 2'}). Bạn vẫn muốn nộp chấm ngay chứ?`, {
              title: 'Bài viết chưa đủ số từ chuẩn',
              tone: 'warn',
              confirmText: 'Vẫn nộp & Chấm',
              cancelText: 'Viết tiếp'
            })
          : confirm(`Bài viết hiện có ${userWords} từ (khuyến nghị ${minWords} từ). Bạn vẫn muốn nộp chấm ngay chứ?`);
        if (!okShort) return;
      }

      saveFreeCustomDraft();

      let chartId = '';
      let chartUrl = '';
      if (isTask1 && freeChartCurrentDataUrl) {
        chartId = `freechart_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        chartUrl = freeChartCurrentDataUrl;
        await FreeChartStore.put(chartId, chartUrl);
      }

      const defaultPrompt = isTask1
        ? 'Summarise the information in the chart by selecting and reporting the main features, and make comparisons where relevant.'
        : 'Write a clear academic essay responding fully to the task prompt with relevant examples.';
      const finalPrompt = promptRaw || defaultPrompt;
      const autoTitle = titleRaw
        || (promptRaw ? promptRaw.split(/\n+/)[0].slice(0, 72) : `Bài viết tự do ${isTask1 ? 'Task 1' : 'Task 2'}`);

      const now = new Date();
      const dateStr = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()} • ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const subRecord = {
        id: `sub_${Date.now()}`,
        skill: 'writing',
        type: 'free_custom',
        freeTaskType: isTask1 ? 'task1' : 'task2',
        freeChartId: chartId,
        testId: `free_${Date.now()}`,
        testCode: isTask1 ? 'Tự do · Task 1' : 'Tự do · Task 2',
        testTitle: autoTitle,
        date: dateStr,
        timestamp: Date.now(),
        duration: 'Chấm bài tự do',
        task1: {
          taskId: isTask1 ? 'task1' : 'task2',
          title: autoTitle,
          chartType: isTask1 ? 'Biểu đồ tự do' : 'Đề tự do',
          questionType: isTask1 ? 'Task 1 Tự do' : 'Task 2 Tự do',
          prompt: finalPrompt,
          images: [],
          userText: essayRaw,
          wordCount: userWords,
          minWords: minWords,
          sampleText: ''
        },
        task2: null,
        aiEvaluation: {
          bandOverall: '',
          bandTR: '',
          bandCC: '',
          bandLR: '',
          bandGRA: '',
          feedback: '',
          corrections: '',
          updatedAt: null
        }
      };

      saveWritingSubmissionRecord(subRecord);
      currentActiveSubId = subRecord.id;
      currentReviewPzTask = isTask1 ? 'task1' : 'task2';

      activeLesson = {
        id: subRecord.testId,
        title: autoTitle,
        type: 'free_custom',
        freeTaskType: isTask1 ? 'task1' : 'task2',
        freeChartId: chartId,
        category: isTask1 ? 'Task 1' : 'Task 2',
        prompt: finalPrompt,
        images: chartUrl ? [chartUrl] : [],
        userText: essayRaw,
        sampleText: '',
        sampleWordCount: 0
      };

      const freeEl = document.getElementById('freeGraderContainer');
      if (freeEl) freeEl.style.display = 'none';
      const revEl = document.getElementById('reviewContainer');
      if (revEl) revEl.style.display = 'block';
      const pzTabs = document.getElementById('reviewPzTabs');
      if (pzTabs) pzTabs.style.display = 'none';
      const exitLobbyBtn = document.getElementById('btnExitReviewToLobby');
      if (exitLobbyBtn) exitLobbyBtn.style.display = 'none';

      renderReviewPromptCard(isTask1 ? 'task1' : 'task2', {
        title: autoTitle,
        chartType: 'Biểu đồ tự do Task 1',
        questionType: 'Đề tự do Task 2',
        prompt: finalPrompt,
        images: chartUrl ? [chartUrl] : []
      });

      const reviewUser = document.getElementById('reviewUserEssay');
      const reviewSample = document.getElementById('reviewSampleEssay');
      const userBadge = document.getElementById('reviewUserWordCount');
      const sampleBadge = document.getElementById('reviewSampleWordCount');
      if (reviewUser) reviewUser.textContent = essayRaw;
      if (reviewSample) reviewSample.textContent = '(Bài tự do — sau khi bấm Chấm sâu AI 2 cột, bạn xem toàn bộ Bài viết lại Band 8.0+ ở tab Nâng cấp & Từ vựng hoặc chuyển góc phải sang "Bài mẫu".)';
      if (userBadge) userBadge.textContent = `${userWords} từ`;
      if (sampleBadge) sampleBadge.textContent = 'Tự do';

      renderAiEvaluationForm(subRecord);
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (typeof global.runVerifiedWritingGrade === 'function') {
        await global.runVerifiedWritingGrade(gradeMode === 'local' ? 'local' : 'hybrid');
      }
    } finally {
      isSubmittingFreeEssay = false;
    }
  }

  function initFreeGraderControls() {
    const titleInp = document.getElementById('freeCustomTitle');
    const promptInp = document.getElementById('freeCustomPrompt');
    const essayInp = document.getElementById('freeEssayEditor');
    const fileInp = document.getElementById('freeChartFileInput');
    const dropzone = document.getElementById('freeChartDropzone');

    if (titleInp) titleInp.addEventListener('input', scheduleSaveFreeDraft);
    if (promptInp) promptInp.addEventListener('input', scheduleSaveFreeDraft);
    if (essayInp) {
      essayInp.addEventListener('input', () => {
        updateFreeWordBadge();
        scheduleSaveFreeDraft();
      });
    }

    if (dropzone && fileInp) {
      dropzone.addEventListener('click', (e) => {
        if (e.target && e.target.closest('button')) return;
        fileInp.click();
      });
      dropzone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          fileInp.click();
        }
      });
      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('is-dragover');
      });
      dropzone.addEventListener('dragleave', () => {
        dropzone.classList.remove('is-dragover');
      });
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('is-dragover');
        const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) handleFreeChartFile(f);
      });
      fileInp.addEventListener('change', () => {
        const f = fileInp.files && fileInp.files[0];
        if (f) handleFreeChartFile(f);
        fileInp.value = '';
      });
    }

    document.getElementById('btnFreeChangeChart')?.addEventListener('click', (e) => {
      e.stopPropagation();
      fileInp?.click();
    });

    document.getElementById('btnFreeRemoveChart')?.addEventListener('click', (e) => {
      e.stopPropagation();
      renderFreeChartPreview('');
      FreeChartStore.remove(FREE_DRAFT_CHART_KEY);
      if (window.S4UI) window.S4UI.toast('info', 'Đã gỡ ảnh biểu đồ.');
    });

    document.getElementById('btnFreeClearDraft')?.addEventListener('click', async () => {
      const taskToClear = freeTaskType;
      const taskLabel = taskToClear === 'task2' ? 'Task 2' : 'Task 1';
      const ok = (window.S4UI && typeof window.S4UI.confirm === 'function')
        ? await window.S4UI.confirm(`Xóa bản nháp ${taskLabel}? Bản nháp của Task còn lại sẽ giữ nguyên.`, {
            title: 'Xóa nháp bài tự do',
            tone: 'danger',
            confirmText: 'Xóa nháp'
          })
        : confirm('Xóa sạch nháp bài tự do hiện tại?');
      if (!ok || taskToClear !== freeTaskType) return;
      applyFreeDraftFields(null);
      if (taskToClear === 'task1') {
        renderFreeChartPreview('');
        FreeChartStore.remove(FREE_DRAFT_CHART_KEY);
      }
      saveFreeCustomDraft();
      updateFreeWordBadge();
      if (window.S4UI) window.S4UI.toast('info', 'Đã xóa nháp bài tự do.');
    });

    window.addEventListener('pagehide', () => {
      if (currentUnitId === 'free') saveFreeCustomDraft();
    });
    document.getElementById('btnFreeSubmitAi')?.addEventListener('click', () => submitFreeCustomEssay('hybrid'));
    document.getElementById('btnFreeSubmitOffline')?.addEventListener('click', () => submitFreeCustomEssay('local'));

    document.addEventListener('paste', (e) => {
      const freeEl = document.getElementById('freeGraderContainer');
      if (!freeEl || freeEl.style.display === 'none' || freeTaskType !== 'task1') return;
      const items = (e.clipboardData && e.clipboardData.items) ? Array.from(e.clipboardData.items) : [];
      const imgItem = items.find(it => it && typeof it.type === 'string' && it.type.startsWith('image/'));
      if (!imgItem) return;
      const blob = imgItem.getAsFile();
      if (blob) {
        e.preventDefault();
        handleFreeChartFile(blob);
      }
    });
  }

  function escapeRegExp(str) {
    return str.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
  }

  // Setup Event Listeners
  function setupButtons() {
    const editor = document.getElementById('essayEditor');
    if (editor) editor.addEventListener('input', handleEditorInput);

    const pzEditor = document.getElementById('pzEssayEditor');
    if (pzEditor) pzEditor.addEventListener('input', handlePzEditorInput);

    // Studio Submit handlers được gắn trực tiếp qua .onclick trong loadLessonToStudio() để tránh kích hoạt 2 lần.

    const btnClear = document.getElementById('btnClearEditor');
    if (btnClear) {
      btnClear.addEventListener('click', async () => {
        const ok = (window.S4UI && typeof window.S4UI.confirm === 'function')
          ? await window.S4UI.confirm('Bạn có chắc chắn muốn xóa bài viết để làm lại từ đầu không?', {
              title: 'Xóa bài viết',
              tone: 'danger',
              confirmText: 'Xóa viết lại'
            })
          : confirm('Bạn có chắc chắn muốn xóa bài viết để làm lại từ đầu không?');
        if (ok) {
          editor.value = '';
          handleEditorInput();
          if (window.S4UI) window.S4UI.toast('info', 'Đã xóa bài viết hiện tại.');
        }
      });
    }

    const btnBack = document.getElementById('btnBackToStudio');
    if (btnBack) {
      btnBack.addEventListener('click', reopenCurrentEssayForEdit);
    }

    const btnFinish = document.getElementById('btnFinishAndNext');
    if (btnFinish) {
      btnFinish.addEventListener('click', () => {
        if (activeLesson && activeLesson.type !== 'free_custom') {
          markLessonCompleted(activeLesson.id);
          updateWritingLessonNav(activeLesson);
        }
        if (window.S4UI) window.S4UI.toast('success', 'Đã ghi nhận hoàn thành bài viết này vào tiến độ học tập!');
        else alert('Đã ghi nhận hoàn thành bài viết này vào tiến độ học tập!');
      });
    }

    initFreeGraderControls();

    const btnFooterMarkDone = document.getElementById('btnFooterMarkDone');
    if (btnFooterMarkDone) {
      btnFooterMarkDone.addEventListener('click', () => {
        if (!activeLesson) return;
        markLessonCompleted(activeLesson.id);
        updateWritingLessonNav(activeLesson);
        if (window.S4UI) window.S4UI.toast('success', 'Đã đánh dấu hoàn thành bài học này!');
      });
    }

    const btnCopyAI = document.getElementById('btnCopyPromptAI');
    if (btnCopyAI) btnCopyAI.addEventListener('click', copyPromptForAI);

    if (window.S4UI && typeof window.S4UI.bindSearchBar === 'function') {
      window.S4UI.bindSearchBar({
        input: 'searchInput',
        clearBtn: 'searchInput_clear',
        searchBtn: 'searchInput_btn',
        delay: 180,
        onSearch: () => {
          clearTimeout(writingSearchTimer);
          renderSidebar();
        }
      });
    } else {
      const sbInp = document.getElementById('searchInput');
      if (sbInp) sbInp.addEventListener('input', global.filterWritingSidebar);
    }
  }

  // =========================================================================
  // 10B. IELTS B2: CÔNG TẮC GỢI Ý 3 TẦNG PRACTICE ZONE (MẶC ĐỊNH TẮT 100%)
  // =========================================================================
  function getActivePzTaskData() {
    if (!activeLesson || !activeLesson.fullTestSpec) return null;
    return currentPzTask === 'task1' ? activeLesson.fullTestSpec.task1 : activeLesson.fullTestSpec.task2;
  }

  function syncPzHintToggleBtn() {
    const btn = document.getElementById('btnPzHintToggle');
    const lbl = document.getElementById('btnPzHintToggleLbl');
    if (btn) {
      btn.classList.toggle('is-on', pzHintEnabled);
      btn.setAttribute('aria-pressed', pzHintEnabled ? 'true' : 'false');
    }
    if (lbl) {
      lbl.textContent = pzHintEnabled ? 'Gợi ý: ĐANG BẬT' : 'Gợi ý: TẮT';
    }
  }

  function getStoredPzGeminiKey() {
    try {
      const k1 = localStorage.getItem(PZ_GEMINI_KEY_STORAGE);
      if (k1 && k1.trim()) return k1.trim();
    } catch (e) {}
    try {
      const k2 = sessionStorage.getItem(PZ_GEMINI_KEY_STORAGE);
      if (k2 && k2.trim()) return k2.trim();
    } catch (e) {}
    return '';
  }

  global.savePzSessionGeminiKey = function () {
    const inp = document.getElementById('pzHintGeminiKeyInput');
    const val = inp ? inp.value.trim() : '';
    if (!val) {
      if (window.S4UI) window.S4UI.toast('warn', 'Vui lòng dán Gemini API Key (AIza...) trước khi lưu.');
      return;
    }
    try { sessionStorage.setItem(PZ_GEMINI_KEY_STORAGE, val); } catch (e) {}
    if (window.S4UI) window.S4UI.toast('success', 'Đã lưu Gemini Key tạm thời cho phiên này!');
    renderPzHintPanel();
  };

  function detectPzTask1Kind(taskData) {
    const text = `${taskData.chartType || ''} ${taskData.title || ''} ${taskData.prompt || ''}`.toLowerCase();
    if (/\bmap\b|\bmaps\b|floor plan|redevelopment|layout of|town called|city hospital/.test(text)) return 'map';
    if (/process|diagram|life cycle|stages|flow chart|how .* is made|manufactur|produc.* from|geothermal/.test(text)) return 'process';
    if (/mixed|multiple|two charts|two graphs|first chart|second chart|charts below|graphs below|tables below/.test(text)) return 'mixed';
    return 'line_bar_table';
  }

  function detectPzTask2Framework(taskData) {
    const text = `${taskData.questionType || ''} ${taskData.title || ''} ${taskData.prompt || ''}`.toLowerCase();
    if (/discuss both|both views|both sides|discussion/.test(text)) return 'discussion';
    if (/advantage|disadvantage|outweigh|drawback|benefit/.test(text)) return 'adv_disadv';
    if (/cause|reason|problem|solution|measure|what can be done/.test(text)) return 'problem_solution';
    if (/agree|disagree|to what extent|positive or negative|opinion/.test(text)) return 'opinion';
    return 'two_part';
  }

  function matchPzTask2Topic(taskData, toolkit) {
    const list = (toolkit && Array.isArray(toolkit.task2Ideas)) ? toolkit.task2Ideas : [];
    if (!list.length) return null;
    if (pzHintSelectedTopicId) {
      const manual = list.find(t => t.id === pzHintSelectedTopicId);
      if (manual) return manual;
    }
    const hay = `${taskData.topic || ''} ${taskData.questionType || ''} ${taskData.title || ''} ${taskData.prompt || ''}`.toLowerCase();
    let best = list[0];
    let bestScore = -1;
    list.forEach(item => {
      let score = 0;
      (item.keywords || []).forEach(kw => {
        if (kw && hay.includes(kw.toLowerCase())) {
          score += kw.length >= 6 ? 3 : 2;
        }
      });
      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    });
    return best;
  }

  function ensureTier1SampleHydrated(sampleId) {
    if (!sampleId || !global.WritingParser) return null;
    const found = global.WritingParser.getLessonById(sampleId);
    if (!found) return null;
    if (!found._stub) return found;
    if (pzHintTier1Loading) return found;
    const uId = found.unitId;
    if (!uId || !/^u_[1-5]$/.test(uId)) return found;
    pzHintTier1Loading = true;
    const script = document.createElement('script');
    script.src = `data/writing_${uId}.js?v=1`;
    script.async = true;
    script.onload = function () {
      pzHintTier1Loading = false;
      const unitsMap = global.__STUDY4_WRITING_UNITS || {};
      const unitObj = unitsMap[uId] || global[`__STUDY4_WRITING_${uId.toUpperCase()}`];
      if (unitObj && global.WritingParser && typeof global.WritingParser.hydrateUnit === 'function') {
        global.WritingParser.hydrateUnit(uId, unitObj);
      }
      renderPzHintPanel();
    };
    script.onerror = function () {
      pzHintTier1Loading = false;
      renderPzHintPanel();
    };
    document.head.appendChild(script);
    return found;
  }

  function renderTier1HintHtml(taskData) {
    if (!taskData.sampleId) {
      return `<div class="w-pz-hint-section">Đề thi thử này không nằm trực tiếp trong bộ bài mẫu Unit 3–5. Hãy dùng tab <strong>Gợi ý Offline (Tầng 2)</strong> hoặc <strong>Dàn ý AI (Tầng 3)</strong>.</div>`;
    }
    const sampleLesson = ensureTier1SampleHydrated(taskData.sampleId);
    if (!sampleLesson) {
      return `<div class="w-pz-hint-section">Không tìm thấy bài mẫu liên kết (ID: ${escHtml(taskData.sampleId)}).</div>`;
    }
    if (sampleLesson._stub && pzHintTier1Loading) {
      return `<div class="w-pz-hint-section">Đang nạp dữ liệu từ vựng &amp; cấu trúc gốc từ <strong>${escHtml(sampleLesson.unitName || 'Unit 3–5')}</strong>...</div>`;
    }
    const outlineHtml = (sampleLesson.outline || []).map(o =>
      `<li><strong>${escHtml(o.section)}:</strong> ${escHtml(o.guide)}</li>`
    ).join('');
    const vocabHtml = (sampleLesson.vocabList || []).slice(0, 14).map(v =>
      `<span class="w-pz-colloc-chip"><strong>${escHtml(v.word)}</strong>${v.meaning ? `<span>${escHtml(v.meaning)}</span>` : ''}</span>`
    ).join('');
    const starters = (sampleLesson.sampleSentences || []).slice(0, 4).map(s => {
      const words = String(s.en || '').trim().split(/\s+/).slice(0, 12).join(' ');
      return `<li><strong>${escHtml(s.roleLabel || 'Câu gợi mở')}:</strong> <em>"${escHtml(words)}..."</em></li>`;
    }).join('');
    return `
      <div class="w-pz-hint-section">
        <h4>${wIcon('award', 13)}<span>Khớp chính xác 100% — ${escHtml(sampleLesson.title)} (${escHtml(sampleLesson.unitName || 'Khóa học')})</span></h4>
        <ul class="w-pz-hint-list">${outlineHtml || '<li>Bố cục 4 đoạn chuẩn IELTS Academic.</li>'}</ul>
      </div>
      ${vocabHtml ? `
        <div class="w-pz-hint-section">
          <h4>${wIcon('sparkles', 13)}<span>Từ vựng &amp; Collocations trích xuất trực tiếp từ bài mẫu</span></h4>
          <div class="w-pz-colloc-chips">${vocabHtml}</div>
        </div>
      ` : ''}
      ${starters ? `
        <div class="w-pz-hint-section">
          <h4>${wIcon('layers', 13)}<span>Gợi mở đầu câu theo vai trò đoạn văn (không lộ nguyên văn)</span></h4>
          <ul class="w-pz-hint-list">${starters}</ul>
        </div>
      ` : ''}
    `;
  }

  function renderTier2OfflineHintHtml(taskData, toolkit) {
    if (!toolkit) {
      return `<div class="w-pz-hint-section">Đang tải bộ Cẩm nang Writing Offline...</div>`;
    }
    if (currentPzTask === 'task1') {
      const kind = detectPzTask1Kind(taskData);
      const pack = toolkit.task1Paraphrase[kind] || toolkit.task1Paraphrase.line_bar_table;
      return `
        <div class="w-pz-hint-section">
          <h4>${wIcon('chart', 13)}<span>Dạng nhận diện: ${escHtml(pack.label)}</span></h4>
          <ul class="w-pz-hint-list">${pack.introVerbs.map(x => `<li>${escHtml(x)}</li>`).join('')}</ul>
        </div>
        <div class="w-pz-hint-section">
          <h4>${wIcon('layers', 13)}<span>Khung câu Overview ghi điểm Task Achievement</span></h4>
          <ul class="w-pz-hint-list">${pack.overviewFrames.map(x => `<li>${escHtml(x)}</li>`).join('')}</ul>
        </div>
        <div class="w-pz-hint-section">
          <h4>${wIcon('sparkles', 13)}<span>Từ vựng &amp; Paraphrase thân bài (Body 1 &amp; 2)</span></h4>
          <ul class="w-pz-hint-list">${pack.bodyPhrases.map(x => `<li>${escHtml(x)}</li>`).join('')}</ul>
        </div>
        <div class="w-pz-hint-grid2">
          <div class="w-pz-hint-section">
            <h4>${wIcon('check', 13)}<span>Cấu trúc Band 8.0</span></h4>
            <ul class="w-pz-hint-list">${pack.band8Structures.map(x => `<li>${escHtml(x)}</li>`).join('')}</ul>
          </div>
          <div class="w-pz-hint-section">
            <h4>${wIcon('alert', 13)}<span>Lưu ý tránh mất điểm</span></h4>
            <ul class="w-pz-hint-list">${pack.commonTraps.map(x => `<li>${escHtml(x)}</li>`).join('')}</ul>
          </div>
        </div>
      `;
    }

    const fwKey = detectPzTask2Framework(taskData);
    const fw = toolkit.task2Frameworks[fwKey] || toolkit.task2Frameworks.opinion;
    const topic = matchPzTask2Topic(taskData, toolkit);
    const topicOpts = (toolkit.task2Ideas || []).map(t =>
      `<option value="${escHtml(t.id)}"${topic && t.id === topic.id ? ' selected' : ''}>${escHtml(t.label)}</option>`
    ).join('');

    return `
      <div class="w-pz-hint-section">
        <h4>${wIcon('layers', 13)}<span>Khung dạng bài: ${escHtml(fw.label)}</span></h4>
        <ul class="w-pz-hint-list">${fw.blueprint.map(x => `<li>${escHtml(x)}</li>`).join('')}</ul>
      </div>
      ${topic ? `
        <div class="w-pz-hint-section">
          <h4>${wIcon('lightbulb', 13)}<span>Ngân hàng Ý tưởng 2 chiều (Tự khớp theo từ khóa đề)</span></h4>
          <select class="w-pz-topic-select" aria-label="Đổi chủ đề Ngân hàng Ý tưởng" onchange="window.setPzHintTopic && window.setPzHintTopic(this.value)">
            ${topicOpts}
          </select>
          <div class="w-pz-hint-grid2">
            <div>
              <strong style="font-size:12px;color:#10b981;display:block;margin-bottom:5px;">Chiều Ủng hộ / Lợi ích (For)</strong>
              <ul class="w-pz-hint-list">${topic.forArgs.map(x => `<li>${escHtml(x)}</li>`).join('')}</ul>
            </div>
            <div>
              <strong style="font-size:12px;color:#f59e0b;display:block;margin-bottom:5px;">Chiều Phản biện / Hạn chế (Against)</strong>
              <ul class="w-pz-hint-list">${topic.againstArgs.map(x => `<li>${escHtml(x)}</li>`).join('')}</ul>
            </div>
          </div>
        </div>
        <div class="w-pz-hint-section">
          <h4>${wIcon('book', 13)}<span>Ví dụ thực tiễn &amp; Collocations ăn điểm</span></h4>
          <ul class="w-pz-hint-list" style="margin-bottom:8px;">${topic.examples.map(x => `<li>${escHtml(x)}</li>`).join('')}</ul>
          <div class="w-pz-colloc-chips">
            ${topic.collocations.map(c => `<span class="w-pz-colloc-chip"><strong>${escHtml(c.en)}</strong><span>${escHtml(c.vi)}</span></span>`).join('')}
          </div>
        </div>
      ` : ''}
    `;
  }

  function renderChecklistHintHtml(toolkit) {
    const list = toolkit && toolkit.checklist ? (toolkit.checklist[currentPzTask] || toolkit.checklist.task2) : [];
    return `
      <div class="w-pz-hint-grid2">
        ${list.map(group => `
          <div class="w-pz-hint-section">
            <h4>${wIcon('check', 13)}<span>${escHtml(group.code)} · ${escHtml(group.title)}</span></h4>
            ${group.items.map(it => `<label class="w-pz-check-item"><input type="checkbox"><span>${escHtml(it)}</span></label>`).join('')}
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderCommonMistakesHintHtml(toolkit) {
    const items = toolkit && Array.isArray(toolkit.commonMistakes) ? toolkit.commonMistakes : [];
    if (!items.length) {
      return `<div class="w-pz-hint-section">Chưa nạp dữ liệu Bẫy mất điểm Writing. Hãy tải lại trang.</div>`;
    }
    return `
      <div class="w-pz-hint-grid2">
        ${items.map(m => `
          <div class="w-pz-hint-section">
            <h4>${wIcon('alert', 13)}<span>${escHtml(m.title)}</span></h4>
            <p style="margin:0 0 6px;font-size:12px;color:var(--muted);">${escHtml(m.rule)}</p>
            <div style="font-size:12px;line-height:1.45;display:flex;flex-direction:column;gap:4px;">
              <div style="color:#f43f5e;"><strong>Sai:</strong> ${escHtml(m.wrong)}</div>
              <div style="color:#10b981;"><strong>Đúng:</strong> ${escHtml(m.right)}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderTier3AiHintHtml(taskData) {
    const cacheKey = `${activeLesson ? activeLesson.id : ''}::${currentPzTask}::${taskData.pzPartId || ''}`;
    const cached = pzHintAiCache[cacheKey];
    const verifier = window.LPAIVerifier || null;
    const aiCfg = (verifier && typeof verifier.getConfig === 'function') ? verifier.getConfig() : {};
    const activeModel = aiCfg.model || PZ_GEMINI_MODELS[0];
    const hasKey = Boolean(getStoredPzGeminiKey() || aiCfg.apiKey);
    const hasProxy = Boolean(verifier && typeof verifier.canUseProxy === 'function' && verifier.canUseProxy(aiCfg.proxyUrl, aiCfg.judgePasskey));

    let resultHtml = '';
    if (pzHintAiBusy) {
      resultHtml = `<div class="w-pz-hint-section">Đang tạo dàn ý riêng cho đề này bằng AI (<code>${escHtml(activeModel)}</code>)...</div>`;
    } else if (cached && cached.error) {
      resultHtml = `<div class="w-pz-hint-section" style="border-color:rgba(244,63,94,0.4);"><strong>Không gọi được AI:</strong> ${escHtml(cached.error)}</div>`;
    } else if (cached && cached.data) {
      const d = cached.data;
      resultHtml = `
        <div class="w-pz-hint-section">
          <h4>${wIcon('sparkles', 13)}<span>Dàn ý AI riêng cho đề này (${escHtml(cached.model || 'Gemini')})</span></h4>
          ${d.stanceOrOverview ? `<p style="margin:0 0 8px;font-size:12.5px;"><strong>${currentPzTask === 'task1' ? 'Overview gợi ý' : 'Thesis / Lập trường'}:</strong> ${escHtml(d.stanceOrOverview)}</p>` : ''}
          <div class="w-pz-hint-grid2">
            <div>
              <strong style="font-size:12px;color:var(--primary);">Body 1</strong>
              <ul class="w-pz-hint-list">${(d.body1 || []).map(x => `<li>${escHtml(x)}</li>`).join('')}</ul>
            </div>
            <div>
              <strong style="font-size:12px;color:var(--primary);">Body 2</strong>
              <ul class="w-pz-hint-list">${(d.body2 || []).map(x => `<li>${escHtml(x)}</li>`).join('')}</ul>
            </div>
          </div>
        </div>
        ${Array.isArray(d.collocations) && d.collocations.length ? `
          <div class="w-pz-hint-section">
            <h4>${wIcon('book', 13)}<span>Collocations riêng theo đề</span></h4>
            <div class="w-pz-colloc-chips">
              ${d.collocations.map(c => `<span class="w-pz-colloc-chip"><strong>${escHtml(c.en || c)}</strong>${c.vi ? `<span>${escHtml(c.vi)}</span>` : ''}</span>`).join('')}
            </div>
          </div>
        ` : ''}
      `;
    }

    const needsAiSample = !String(taskData.sampleText || '').trim();
    let samplePayloadForHint = null;
    let hintSampleCardHtml = '';
    if (needsAiSample) {
      samplePayloadForHint = {
        taskType: currentPzTask === 'task1' ? 'task1' : 'task2',
        minWords: Number(taskData.minWords) || (currentPzTask === 'task1' ? 150 : 250),
        title: String(taskData.title || '').trim(),
        chartType: String(taskData.chartType || '').trim(),
        questionType: String(taskData.questionType || '').trim(),
        prompt: String(taskData.prompt || '').trim(),
        images: Array.isArray(taskData.images) ? taskData.images : [],
        chartImageUrl: Array.isArray(taskData.images) && taskData.images[0] ? String(taskData.images[0]).trim() : ''
      };
      const sKey = verifier && typeof verifier.buildWritingSampleCacheKey === 'function'
        ? verifier.buildWritingSampleCacheKey(samplePayloadForHint)
        : '';
      if (sKey !== pzHintSampleKey) {
        pzHintSampleKey = sKey;
        pzHintSampleBusy = false;
        pzHintSampleError = '';
        pzHintSampleSavedIdx = new Set();
      }
      const cachedAiSample = (sKey && verifier && typeof verifier.getCachedWritingSample === 'function')
        ? verifier.getCachedWritingSample(sKey)
        : null;
      if (pzHintSampleBusy) {
        hintSampleCardHtml = `<div class="w-pz-hint-section">Đang soạn bài mẫu AI chuẩn Simon Band 8.0–8.5... (khoảng 10–25 giây)</div>`;
      } else if (cachedAiSample) {
        hintSampleCardHtml = `<div class="w-pz-hint-section">${buildWritingAiSampleCardHtml(cachedAiSample, {
          context: 'pz_hint',
          showVi: pzHintSampleShowVi,
          savedIdxSet: pzHintSampleSavedIdx,
          errMsg: pzHintSampleError,
          toggleFn: 'togglePzHintAiSampleVi',
          copyFn: 'copyPzHintAiSample',
          regenFn: 'requestPzHintAiSample && window.requestPzHintAiSample(true)',
          copyPromptFn: 'copyPzHintSamplePrompt',
          savePhraseFn: 'savePzHintSamplePhraseToSrs'
        })}</div>`;
      } else if (pzHintSampleError) {
        hintSampleCardHtml = `<div class="w-pz-hint-section" style="border-color:rgba(244,63,94,0.4);"><strong>Không tạo được bài mẫu AI:</strong> ${escHtml(pzHintSampleError)}</div>`;
      }
    }

    return `
      <div class="w-pz-ai-box">
        <div class="w-pz-hint-section">
          <h4>${wIcon('sparkles', 13)}<span>Tầng 3 · Dàn ý &amp; Bài mẫu AI chuẩn Simon (BYOK / Passkey)</span></h4>
          <p style="margin:0 0 8px;font-size:12.5px;color:var(--muted);">
            Dùng chung cấu hình API Key / Passkey &amp; model đang chọn ở Cài đặt (<code>${escHtml(activeModel)}</code>, hỗ trợ Gemini, OpenAI, Groq, OpenRouter).
          </p>
          <div class="w-pz-ai-actions">
            <button type="button" class="btn btn-primary" onclick="window.requestPzAiOutline && window.requestPzAiOutline()" ${pzHintAiBusy ? 'disabled' : ''}>
              ${wIcon('sparkles', 13)}
              <span>${pzHintAiBusy ? 'Đang tạo dàn ý...' : 'Gợi ý dàn ý riêng (AI)'}</span>
            </button>
            ${needsAiSample ? `
              <button type="button" class="btn btn-primary" onclick="window.requestPzHintAiSample && window.requestPzHintAiSample(false)" ${pzHintSampleBusy ? 'disabled' : ''}>
                ${wIcon('book', 13)}
                <span>${pzHintSampleBusy ? 'Đang tạo bài mẫu...' : 'Tạo bài mẫu AI (Band 8.0–8.5)'}</span>
              </button>
            ` : ''}
            <button type="button" class="btn mini-btn" onclick="window.copyPzOutlinePromptForAI && window.copyPzOutlinePromptForAI()">
              ${wIcon('copy', 13)}
              <span>Copy Prompt dàn ý</span>
            </button>
            ${needsAiSample ? `
              <button type="button" class="btn mini-btn" onclick="window.copyPzHintSamplePrompt && window.copyPzHintSamplePrompt()">
                ${wIcon('file', 13)}
                <span>Copy Prompt bài mẫu</span>
              </button>
            ` : ''}
          </div>
          ${!hasKey && !hasProxy ? `
            <div style="margin-top:10px;padding-top:9px;border-top:1px dashed var(--border);">
              <div style="font-size:12px;color:var(--muted);margin-bottom:6px;">
                Chưa có API Key / Passkey trên trình duyệt. Bạn có thể dán key (lưu phiên), cấu hình tại <a href="../../settings/index.html" style="color:var(--primary);font-weight:700;">Cài đặt</a> hoặc dùng nút <strong>Copy Prompt</strong> ở trên:
              </div>
              <div class="w-pz-ai-key-row">
                <input type="password" id="pzHintGeminiKeyInput" class="w-pz-ai-key-input" placeholder="Dán API Key (AIza... / sk-... / gsk_...)" autocomplete="off">
                <button type="button" class="btn mini-btn" onclick="window.savePzSessionGeminiKey && window.savePzSessionGeminiKey()">Lưu key phiên</button>
              </div>
            </div>
          ` : ''}
        </div>
        ${hintSampleCardHtml}
        ${resultHtml}
      </div>
    `;
  }

  function renderPzHintPanel() {
    const host = document.getElementById('pzHintPanelHost');
    if (!host) return;
    syncPzHintToggleBtn();
    if (!pzHintEnabled) {
      host.innerHTML = '';
      return;
    }
    const taskData = getActivePzTaskData();
    if (!taskData) {
      host.innerHTML = '';
      return;
    }
    const toolkit = global.LP_WRITING_TOOLKIT || null;
    const hasTier1 = Boolean(taskData.sampleId);
    if (pzHintActiveTab === 'tier1' && !hasTier1) {
      pzHintActiveTab = 'offline';
    }

    let bodyHtml = '';
    if (pzHintActiveTab === 'tier1') bodyHtml = renderTier1HintHtml(taskData);
    else if (pzHintActiveTab === 'checklist') bodyHtml = renderChecklistHintHtml(toolkit);
    else if (pzHintActiveTab === 'mistakes') bodyHtml = renderCommonMistakesHintHtml(toolkit);
    else if (pzHintActiveTab === 'ai') bodyHtml = renderTier3AiHintHtml(taskData);
    else bodyHtml = renderTier2OfflineHintHtml(taskData, toolkit);

    const tierBadge = hasTier1
      ? `<span class="w-pz-tier-pill t1">Tầng 1 • Khớp mẫu Unit 3–5</span>`
      : `<span class="w-pz-tier-pill t2">Tầng 2 • Offline Thông minh</span>`;

    host.innerHTML = `
      <section class="w-pz-hint-panel" aria-label="Bảng gợi ý Writing 3 tầng">
        <div class="w-pz-hint-head">
          <div class="w-pz-hint-title">
            ${wIcon('lightbulb', 14)}
            <span>Trợ lý Gợi ý Writing</span>
            ${tierBadge}
          </div>
          <button type="button" class="btn mini-btn" onclick="window.togglePzWritingHint && window.togglePzWritingHint(false)" style="padding:3px 9px;font-size:11.5px;">
            ${wIcon('x', 12)}
            <span>Ẩn gợi ý</span>
          </button>
        </div>
        <div class="w-pz-hint-tabs" role="tablist">
          ${hasTier1 ? `<button type="button" class="w-pz-hint-tab${pzHintActiveTab === 'tier1' ? ' active' : ''}" onclick="window.setPzHintTab('tier1')">Tầng 1: Khớp khóa học</button>` : ''}
          <button type="button" class="w-pz-hint-tab${pzHintActiveTab === 'offline' ? ' active' : ''}" onclick="window.setPzHintTab('offline')">${currentPzTask === 'task1' ? 'Tầng 2: Paraphrase Task 1' : 'Tầng 2: Ý tưởng & Khung bài'}</button>
          <button type="button" class="w-pz-hint-tab${pzHintActiveTab === 'checklist' ? ' active' : ''}" onclick="window.setPzHintTab('checklist')">Checklist 4 tiêu chí</button>
          <button type="button" class="w-pz-hint-tab${pzHintActiveTab === 'mistakes' ? ' active' : ''}" onclick="window.setPzHintTab('mistakes')">Bẫy mất điểm (16)</button>
          <button type="button" class="w-pz-hint-tab${pzHintActiveTab === 'ai' ? ' active' : ''}" onclick="window.setPzHintTab('ai')">Tầng 3: Dàn ý &amp; Bài mẫu AI</button>
        </div>
        <div class="w-pz-hint-body">${bodyHtml}</div>
      </section>
    `;
  }

  global.togglePzWritingHint = function (forceState) {
    pzHintEnabled = (typeof forceState === 'boolean') ? forceState : !pzHintEnabled;
    renderPzHintPanel();
  };

  global.setPzHintTab = function (tab) {
    pzHintActiveTab = tab || 'offline';
    renderPzHintPanel();
  };

  global.setPzHintTopic = function (topicId) {
    pzHintSelectedTopicId = topicId || '';
    renderPzHintPanel();
  };

  global.copyPzOutlinePromptForAI = function () {
    const taskData = getActivePzTaskData();
    if (!taskData) {
      copyPromptForAI();
      return;
    }
    const promptTxt = `Hãy đóng vai Giám khảo IELTS Writing Band 8.5. Lập dàn ý chi tiết (KHÔNG viết nguyên bài) cho đề IELTS Academic ${currentPzTask === 'task1' ? 'Task 1' : 'Task 2'} sau:\n\nĐỀ BÀI:\n${taskData.prompt || taskData.title}\n\nYêu cầu trình bày ngắn gọn bằng tiếng Việt kèm cụm từ tiếng Anh:\n1. ${currentPzTask === 'task1' ? 'Câu Paraphrase Intro & 2 ý Overview nổi bật nhất' : 'Lập trường (Thesis) rõ ràng'}\n2. Dàn ý Body 1 (2 ý chính + dẫn chứng/cách gom số liệu)\n3. Dàn ý Body 2 (2 ý chính + phản biện/so sánh)\n4. 8 Collocations Band 7.5–8.5 đúng chủ đề kèm nghĩa tiếng Việt.`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(promptTxt).then(() => {
        if (window.S4UI) window.S4UI.toast('success', 'Đã sao chép Prompt xin dàn ý gửi AI ngoài!');
      }).catch(() => copyPromptForAI());
    } else {
      copyPromptForAI();
    }
  };

  global.requestPzAiOutline = function () {
    const taskData = getActivePzTaskData();
    if (!taskData || pzHintAiBusy) return;
    const verifier = window.LPAIVerifier || null;
    const cfg = (verifier && typeof verifier.getConfig === 'function') ? verifier.getConfig() : {};
    const apiKey = getStoredPzGeminiKey() || String(cfg.apiKey || '').trim();
    const canProxy = Boolean(verifier && typeof verifier.canUseProxy === 'function' && verifier.canUseProxy(cfg.proxyUrl, cfg.judgePasskey));
    if (!apiKey && !canProxy) {
      if (window.S4UI) window.S4UI.toast('warn', 'Chưa có API Key hoặc Passkey. Hãy dán key ở ô bên dưới, mở Cài đặt, hoặc dùng nút Copy Prompt hỏi AI ngoài.');
      return;
    }
    const cacheKey = `${activeLesson ? activeLesson.id : ''}::${currentPzTask}::${taskData.pzPartId || ''}`;
    pzHintAiBusy = true;
    renderPzHintPanel();

    const sysPrompt = 'You are an IELTS Writing Band 8.5 coach. Return STRICT JSON only with keys: "stanceOrOverview" (string), "body1" (array of 2-3 short Vietnamese/English bullet strings), "body2" (array of 2-3 short Vietnamese/English bullet strings), "collocations" (array of 6-8 objects {"en":"...","vi":"..."}). Never write a full essay.';
    const userPrompt = `Task: IELTS Academic ${currentPzTask === 'task1' ? 'Task 1' : 'Task 2'}\nTitle: ${taskData.title || ''}\nPrompt:\n${taskData.prompt || ''}`;

    let reqPromise;
    if (verifier && typeof verifier.callLlmJson === 'function') {
      reqPromise = verifier.callLlmJson({
        apiKey,
        proxyUrl: cfg.proxyUrl,
        judgePasskey: cfg.judgePasskey,
        model: cfg.model,
        baseUrl: cfg.baseUrl,
        systemPrompt: sysPrompt,
        userPrompt,
        temperature: 0.35,
        maxOutputTokens: 1100,
        timeoutMs: 28000
      }).then(res => {
        const parsed = typeof verifier.parseJsonLenient === 'function'
          ? verifier.parseJsonLenient(res.rawText)
          : JSON.parse(String(res.rawText || '').replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim());
        return { model: res.model || cfg.model || PZ_GEMINI_MODELS[0], data: parsed };
      });
    } else {
      const model = PZ_GEMINI_MODELS[0];
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      reqPromise = fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: sysPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: { temperature: 0.35, maxOutputTokens: 1100, responseMimeType: 'application/json' }
        })
      }).then(resp => {
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        return resp.json();
      }).then(json => {
        const parts = json && json.candidates && json.candidates[0] && json.candidates[0].content && json.candidates[0].content.parts;
        const raw = Array.isArray(parts) ? parts.map(p => (p && p.text && !p.thought) ? p.text : '').join('').trim() : '';
        const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
        return { model, data: JSON.parse(cleaned) };
      });
    }

    reqPromise.then(res => {
      pzHintAiCache[cacheKey] = res;
    }).catch(err => {
      const msg = (verifier && typeof verifier.formatFriendlyErrorVi === 'function')
        ? verifier.formatFriendlyErrorVi(err)
        : (err && err.message ? err.message : 'Lỗi kết nối AI');
      pzHintAiCache[cacheKey] = { error: msg };
    }).finally(() => {
      pzHintAiBusy = false;
      renderPzHintPanel();
      renderWritingQuotaPill(null, null);
    });
  };

  function getPzHintSamplePayload() {
    const taskData = getActivePzTaskData();
    if (!taskData) return null;
    const isT1 = currentPzTask === 'task1';
    return {
      taskType: isT1 ? 'task1' : 'task2',
      minWords: Number(taskData.minWords) || (isT1 ? 150 : 250),
      title: String(taskData.title || '').trim(),
      chartType: String(taskData.chartType || '').trim(),
      questionType: String(taskData.questionType || '').trim(),
      prompt: String(taskData.prompt || '').trim(),
      images: Array.isArray(taskData.images) ? taskData.images : [],
      chartImageUrl: Array.isArray(taskData.images) && taskData.images[0] ? String(taskData.images[0]).trim() : ''
    };
  }

  global.requestPzHintAiSample = async function (forceRefresh) {
    const verifier = window.LPAIVerifier || null;
    const p = getPzHintSamplePayload();
    if (!verifier || typeof verifier.generateWritingSample !== 'function' || !p || pzHintSampleBusy) return;
    if (!p.prompt && !p.chartImageUrl) {
      if (window.S4UI) window.S4UI.toast('warn', 'Chưa có đề bài để tạo bài mẫu AI.');
      return;
    }
    const reqKey = verifier.buildWritingSampleCacheKey(p);
    pzHintSampleKey = reqKey;
    pzHintSampleBusy = true;
    pzHintSampleError = '';
    renderPzHintPanel();
    try {
      const apiKeyOverride = getStoredPzGeminiKey();
      const opts = { forceRefresh: Boolean(forceRefresh) };
      if (apiKeyOverride) opts.apiKey = apiKeyOverride;
      const res = await verifier.generateWritingSample(p, opts);
      if (pzHintSampleKey !== reqKey) return;
      pzHintSampleSavedIdx = new Set();
      renderWritingQuotaPill(null, res.tokenBudget || null);
      if (window.S4UI) {
        if (res.underLengthWarning) {
          window.S4UI.toast('warn', `Bài mẫu mới đạt ${res.wordCount} từ (dưới sàn ${res.minWords} từ). Hãy bấm Tạo lại nếu cần bản dài hơn.`, { duration: 5200 });
        } else {
          window.S4UI.toast('success', res.fromCache ? 'Đã nạp bài mẫu AI từ cache cục bộ.' : 'Đã tạo xong bài mẫu AI chuẩn Simon Band 8.0–8.5!');
        }
      }
    } catch (err) {
      if (pzHintSampleKey !== reqKey) return;
      pzHintSampleError = (err && err.code === 'NO_KEY_OR_PROXY')
        ? 'Chưa có API Key cá nhân (BYOK) hoặc Passkey. Hãy dán key ở ô bên dưới, mở Cài đặt hoặc dùng nút Copy Prompt.'
        : ((typeof verifier.formatFriendlyErrorVi === 'function')
          ? verifier.formatFriendlyErrorVi(err)
          : ((err && err.message) || 'Không thể tạo bài mẫu AI lúc này.'));
      if (window.S4UI) window.S4UI.toast('warn', pzHintSampleError, { duration: 5200 });
    } finally {
      if (pzHintSampleKey === reqKey) {
        pzHintSampleBusy = false;
        renderPzHintPanel();
      }
    }
  };

  global.togglePzHintAiSampleVi = function () {
    pzHintSampleShowVi = !pzHintSampleShowVi;
    renderPzHintPanel();
  };

  function copyTextWithFallbackModal(text, successMsg, modalTitle) {
    const clean = String(text || '').trim();
    if (!clean) return;
    const showFallback = () => {
      if (window.S4UI && typeof window.S4UI.prompt === 'function') {
        window.S4UI.prompt('Sao chép nội dung bên dưới:', clean, { title: modalTitle || 'Sao chép', multiline: true, readOnly: true, confirmText: 'Đóng' });
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(clean).then(() => {
        if (window.S4UI) window.S4UI.toast('success', successMsg || 'Đã sao chép vào bộ nhớ tạm.');
      }).catch(showFallback);
    } else {
      showFallback();
    }
  }

  global.copyPzHintAiSample = function () {
    const verifier = window.LPAIVerifier || null;
    const p = getPzHintSamplePayload();
    if (!verifier || !p) return;
    const cached = typeof verifier.getCachedWritingSample === 'function' ? verifier.getCachedWritingSample(p) : null;
    if (!cached || !cached.fullText) return;
    copyTextWithFallbackModal(cached.fullText, 'Đã sao chép bài mẫu AI chuẩn Simon vào bộ nhớ tạm.', 'Bài mẫu AI Band 8.0–8.5');
  };

  global.copyPzHintSamplePrompt = function () {
    const verifier = window.LPAIVerifier || null;
    const p = getPzHintSamplePayload();
    if (!p) return;
    const promptTxt = (verifier && typeof verifier.buildWritingSampleCopyPrompt === 'function')
      ? verifier.buildWritingSampleCopyPrompt(p)
      : (`Hãy đóng vai thầy Simon viết bài mẫu IELTS Band 8.0-8.5 cho đề:\n${p.prompt || ''}`);
    copyTextWithFallbackModal(promptTxt, 'Đã sao chép Prompt xin bài mẫu chuẩn Simon!', 'Copy Prompt Bài mẫu');
  };

  global.savePzHintSamplePhraseToSrs = function (idx, btnEl) {
    const verifier = window.LPAIVerifier || null;
    const p = getPzHintSamplePayload();
    const cached = (verifier && p && typeof verifier.getCachedWritingSample === 'function')
      ? verifier.getCachedWritingSample(p)
      : null;
    if (!cached || !Array.isArray(cached.keyPhrases)) return;
    const item = cached.keyPhrases[idx];
    if (!item || !item.phrase) return;
    if (window.LPVocabCollector && typeof window.LPVocabCollector.saveWord === 'function') {
      window.LPVocabCollector.saveWord({
        term: item.phrase,
        pos: item.pos || '',
        meaningVi: item.meaningVi || '',
        contextSentence: item.exampleEn || '',
        targetCourse: 'ielts',
        bookTitle: 'IELTS Writing AI Sample'
      });
      pzHintSampleSavedIdx.add(idx);
      if (btnEl) {
        btnEl.classList.add('is-saved');
        btnEl.textContent = 'Đã lưu SRS';
      }
      if (window.S4UI) window.S4UI.toast('success', `Đã lưu “${item.phrase}” vào kho ôn SRS IELTS.`);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { init(); setupButtons(); });
  } else {
    init();
    setupButtons();
  }
})(typeof window !== 'undefined' ? window : this);
