/**
 * LinguaPath — Tủ Sách & Tài Liệu Controller (library.js v2)
 * - Bookshelf view (IndexedDB), Multi-format upload/paste modal, Auto/Manual Language & Course selection.
 * - Full-Screen Immersive Reader (Apple Books / Kindle / Readwise / WeRead style):
 *   100vw x 100vh text-only canvas, single-tap chrome toggle, 4 full-bleed paper themes,
 *   Aa appearance popover, slide-out TOC drawer, Scroll & Horizontal Paged modes, browser Fullscreen API.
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

  let books = [];
  let activeFilter = "all";
  let searchQuery = "";
  let activeBook = null;
  let activeChapterIdx = 0;
  let pendingParsedFile = null;
  let activeAddTab = "file";
  let scrollSaveTimer = null;
  let hintTimer = null;

  // Reader UI state
  let chromeVisible = false;
  let aaOpen = false;
  let tocOpen = false;
  let pagedIdx = 0;
  let pagedTotal = 1;
  let pagedStride = 0;
  let touchStartX = 0;
  let touchStartY = 0;

  let readerPrefs = (() => {
    const defaultPaper = document.documentElement.classList.contains("dark") ? "amoled" : "paper";
    const defaults = {
      fontSize: 19,
      paper: defaultPaper,
      font: "serif",
      lineHeight: 1.9,
      width: "medium",
      mode: "scroll"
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

    stage.setAttribute("data-paper", paper);
    stage.setAttribute("data-font", font);
    stage.setAttribute("data-mode", mode);
    stage.style.setProperty("--r-size", size + "px");
    stage.style.setProperty("--r-lh", String(lh));
    stage.style.setProperty("--r-measure", WIDTH_MAP[widthKey]);

    // Sync browser theme-color to full-screen paper
    if (isReaderOpen()) {
      const metaTheme = getEl("metaThemeColor");
      const themeHex = { white: "#ffffff", paper: "#f8f4e8", sage: "#e3ede4", amoled: "#0c0e10" }[paper];
      if (metaTheme && themeHex) metaTheme.setAttribute("content", themeHex);
    }

    // Update Aa controls active state
    const sizeVal = getEl("readerFontSizeVal");
    const sizeSlider = getEl("readerFontSlider");
    if (sizeVal) sizeVal.textContent = size + "px";
    if (sizeSlider) sizeSlider.value = String(size);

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
  }

  function setTocOpen(open) {
    tocOpen = Boolean(open);
    const drawer = getEl("readerTocDrawer");
    const backdrop = getEl("readerTocBackdrop");
    if (drawer) drawer.classList.toggle("hidden", !tocOpen);
    if (backdrop) backdrop.classList.toggle("hidden", !tocOpen);
    if (tocOpen) setAaOpen(false);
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
    }, 2600);
  }

  // ---------------------------------------------------------------------------
  // Paginated Horizontal Layout Engine (Zero External Dependencies)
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

    // Measure total columns rendered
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
      // Cross chapter boundary
      if (delta > 0 && activeChapterIdx < totalCh - 1) {
        activeChapterIdx++;
        await renderActiveChapter(false, false);
      } else if (delta < 0 && activeChapterIdx > 0) {
        activeChapterIdx--;
        await renderActiveChapter(false, true);
      }
      return;
    }

    // Scroll mode: switch chapter directly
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
              <span class="lp-format-pill">${esc(b.format || "txt")}</span>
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
    applyReaderPrefs();

    const bookTitleEl = getEl("readerBookTitle");
    if (bookTitleEl) bookTitleEl.textContent = book.title || "Đọc sách";
    updateReaderCourseBadge();
    renderTocList();

    await renderActiveChapter(true, false);
    showTapHintOnce();
    const vp = getEl("readerViewport");
    if (vp) vp.focus({ preventScroll: true });
  }

  async function renderActiveChapter(restoreScroll, jumpToLastPage) {
    if (!activeBook) return;
    const ch = await DB.getChapter(activeBook.id, activeChapterIdx);
    const titleEl = getEl("readerChapterTitle");
    const bodyEl = getEl("readerContent");
    const vp = getEl("readerViewport");

    if (titleEl) titleEl.textContent = (ch && ch.title) || ("Chương " + (activeChapterIdx + 1));

    const rawText = (ch && ch.text) ? ch.text : "";
    const paragraphs = rawText.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
    if (bodyEl) {
      bodyEl.innerHTML = paragraphs.length
        ? paragraphs.map((p, idx) => `<p data-para-idx="${idx}">${esc(p).replace(/\n/g, "<br>")}</p>`).join("")
        : `<p style="color:var(--r-muted);">(Chương này không có nội dung văn bản)</p>`;
    }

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
  }

  function closeReader() {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    activeBook = null;
    setChromeVisible(false);
    setAaOpen(false);
    setTocOpen(false);
    getEl("readerView").classList.add("hidden");
    document.body.classList.remove("lp-reading-active");
    // Restore shell theme-color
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

  // Single-Tap Handler on Full-Screen Reading Surface
  function onReaderViewportClick(ev) {
    if (!isReaderOpen()) return;
    // Ignore if user selected text
    const sel = window.getSelection && window.getSelection();
    if (sel && String(sel.toString() || "").trim().length > 0) return;

    // Ignore clicks on interactive buttons, links, or future tappable dictionary words
    if (ev.target.closest("button, a, input, select, .lp-word-tok, [data-dict-word], .lp-r-end-nav")) {
      return;
    }

    // If Aa panel or TOC is open, close it cleanly first
    if (aaOpen) {
      setAaOpen(false);
      setChromeVisible(false);
      return;
    }
    if (tocOpen) {
      setTocOpen(false);
      return;
    }

    // Paged mode: 3-zone Kindle/Apple Books tap when chrome is hidden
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

    // Single tap toggles Top & Bottom chrome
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
      const saved = await DB.saveBookWithChapters({
        title: finalTitle,
        author: authorInp || payload.author || "",
        format: payload.format || "txt",
        sourceNote: "Tài liệu cá nhân (Lưu cục bộ trong IndexedDB)",
        isSample: false,
        coverColor: COVER_PALETTES[finalCourse] || COVER_PALETTES.ielts,
        langMode: chosenMode,
        detectedLang: payload.detectedLang || "en",
        detectedCourse: payload.detectedCourse || "ielts",
        course: finalCourse,
        levelBadge: chosenMode === "auto"
          ? payload.levelBadge
          : (COURSE_LABELS[finalCourse] + " (Chọn thủ công)")
      }, payload.chapters);
      closeAddModal();
      await refreshShelf();
      await openBook(saved.id);
    } catch (e) {
      showAddError((e && e.message) ? e.message : "Không thể lưu tài liệu vào IndexedDB.");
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
      const isDark = document.documentElement.classList.toggle("dark");
      try { localStorage.setItem("s4_vocab_dark", isDark ? "1" : "0"); } catch (e) {}
    };

    // Full-Screen Reader Events
    const vp = getEl("readerViewport");
    vp.addEventListener("click", onReaderViewportClick);
    vp.addEventListener("scroll", () => {
      if (!isReaderOpen()) return;
      updateReadingIndicators();
      persistReadingProgress();
    }, { passive: true });

    // Mobile swipe support for Paged mode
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
    };

    // Keyboard shortcuts
    document.addEventListener("keydown", (ev) => {
      if (!getEl("addBookModal").classList.contains("hidden")) {
        if (ev.key === "Escape") closeAddModal();
        return;
      }
      if (!isReaderOpen()) return;
      if (ev.target && /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;

      if (ev.key === "Escape") {
        if (tocOpen) setTocOpen(false);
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
