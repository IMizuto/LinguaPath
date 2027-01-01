/**
 * LinguaPath — Bookshelf Tabs, Favorites & Series/Collections Manager (library-collections.js)
 * - Client-side 100%, backed by LPLibraryDB v3 (`collections` store + book v3 fields).
 * - Tabs: all | favorites | series | reading | done
 * - Supports bulk assignment & episode ordering (up/down) inside each Series/Collection.
 */
(function (global) {
  "use strict";

  const MODE_STORAGE_KEY = "lp_library_shelf_mode_v1";
  const VALID_MODES = ["all", "favorites", "series", "reading", "done"];
  const SERIES_COLORS = {
    coal: { label: "Than chì", bg: "linear-gradient(135deg, #27211B, #43372C)" },
    navy: { label: "Xanh hải quân", bg: "linear-gradient(135deg, #1F3C70, #2D569E)" },
    maroon: { label: "Đỏ rượu vang", bg: "linear-gradient(135deg, #7A2230, #9D3445)" },
    saddle: { label: "Da thuộc ấm", bg: "linear-gradient(135deg, #8A5A2B, #AD743B)" },
    gold: { label: "Vàng giấy cổ", bg: "linear-gradient(135deg, #B9923F, #E8CE8A)" }
  };
  const STATUS_LABELS = {
    unread: "Chưa đọc",
    reading: "Đang đọc",
    done: "Đã xong"
  };

  let collections = [];
  let activeMode = (() => {
    try {
      const m = localStorage.getItem(MODE_STORAGE_KEY);
      if (VALID_MODES.includes(m)) return m;
    } catch (e) {}
    return "all";
  })();
  let activeSeriesId = null;
  let modalState = {
    editingId: null,
    selectedBookIds: [],
    color: "maroon"
  };
  let deps = {
    getBooks: () => [],
    refreshShelf: async () => {},
    openBook: async () => {},
    rerender: () => {}
  };

  function getEl(id) {
    return document.getElementById(id);
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function toast(tone, msg) {
    try {
      if (global.S4UI && typeof global.S4UI.toast === "function") {
        global.S4UI.toast(tone, msg);
        return;
      }
    } catch (e) {}
    if (tone === "error") console.warn("[Collections]", msg);
  }

  function getReadStatus(book) {
    if (global.LPLibraryDB && typeof global.LPLibraryDB.inferReadStatus === "function") {
      return global.LPLibraryDB.inferReadStatus(book);
    }
    if (book && book.readStatus && STATUS_LABELS[book.readStatus]) return book.readStatus;
    const pct = Number((book && book.progressPct) || 0);
    if (pct >= 98) return "done";
    if (pct > 0 || Number((book && book.currentChapter) || 0) > 0) return "reading";
    return "unread";
  }

  function setActiveMode(mode) {
    if (!VALID_MODES.includes(mode)) mode = "all";
    activeMode = mode;
    if (mode !== "series") activeSeriesId = null;
    try { localStorage.setItem(MODE_STORAGE_KEY, mode); } catch (e) {}
    syncTabsUi();
    deps.rerender();
  }

  function syncTabsUi() {
    const books = deps.getBooks() || [];
    const favCount = books.filter((b) => Boolean(b.isFavorite)).length;
    const readingCount = books.filter((b) => getReadStatus(b) === "reading").length;
    const doneCount = books.filter((b) => getReadStatus(b) === "done").length;

    const counts = {
      all: books.length,
      favorites: favCount,
      series: collections.length,
      reading: readingCount,
      done: doneCount
    };

    document.querySelectorAll("#shelfModeTabs [data-shelf-mode]").forEach((btn) => {
      const m = btn.dataset.shelfMode;
      const isAct = m === activeMode;
      btn.classList.toggle("active", isAct);
      btn.setAttribute("aria-selected", isAct ? "true" : "false");
      const badge = btn.querySelector(".ps-tab-count");
      if (badge && Object.prototype.hasOwnProperty.call(counts, m)) {
        badge.textContent = String(counts[m]);
      }
    });
  }

  async function loadCollections() {
    if (!global.LPLibraryDB || typeof global.LPLibraryDB.listCollections !== "function") {
      collections = [];
      return collections;
    }
    try {
      collections = await global.LPLibraryDB.listCollections();
    } catch (e) {
      collections = [];
    }
    if (activeSeriesId && !collections.some((c) => c.id === activeSeriesId)) {
      activeSeriesId = null;
    }
    syncTabsUi();
    return collections;
  }

  function getCollectionById(id) {
    return collections.find((c) => c.id === id) || null;
  }

  function getCollectionName(id) {
    const c = getCollectionById(id);
    return c ? c.name : "";
  }

  function filterBooks(list) {
    if (activeMode === "favorites") {
      return list.filter((b) => Boolean(b.isFavorite));
    }
    if (activeMode === "reading") {
      return list.filter((b) => getReadStatus(b) === "reading");
    }
    if (activeMode === "done") {
      return list.filter((b) => getReadStatus(b) === "done");
    }
    if (activeMode === "series" && activeSeriesId) {
      const col = getCollectionById(activeSeriesId);
      const idOrder = col && Array.isArray(col.bookIds) ? col.bookIds : [];
      return list
        .filter((b) => b.seriesId === activeSeriesId || idOrder.includes(b.id))
        .sort((a, b) => {
          const ia = idOrder.indexOf(a.id);
          const ib = idOrder.indexOf(b.id);
          if (ia !== -1 && ib !== -1) return ia - ib;
          return Number(a.seriesOrder || 999) - Number(b.seriesOrder || 999);
        });
    }
    return list;
  }

  async function toggleFavorite(bookId) {
    const books = deps.getBooks() || [];
    const target = books.find((b) => b.id === bookId);
    if (!target || !global.LPLibraryDB) return false;
    const nextVal = !Boolean(target.isFavorite);
    await global.LPLibraryDB.updateBook(bookId, { isFavorite: nextVal });
    target.isFavorite = nextVal;
    syncTabsUi();
    deps.rerender();
    toast("info", nextVal ? `Đã thêm "${target.title}" vào Yêu thích.` : `Đã bỏ Yêu thích "${target.title}".`);
    return nextVal;
  }

  async function cycleReadStatus(bookId) {
    const books = deps.getBooks() || [];
    const target = books.find((b) => b.id === bookId);
    if (!target || !global.LPLibraryDB) return;
    const cur = getReadStatus(target);
    const order = ["unread", "reading", "done"];
    const next = order[(order.indexOf(cur) + 1) % order.length];
    await global.LPLibraryDB.updateBook(bookId, { readStatus: next });
    target.readStatus = next;
    target.readStatusManual = true;
    syncTabsUi();
    deps.rerender();
    toast("info", `Trạng thái: ${STATUS_LABELS[next]}`);
  }

  function renderSeriesOverview(gridEl, books) {
    if (!collections.length) {
      gridEl.innerHTML = `
        <div class="lp-empty-shelf ps-series-empty">
          <p>Chưa có Bộ sách (Series / Kệ tự tạo) nào. Gom các tập truyện hoặc giáo trình cùng chủ đề để đọc theo thứ tự.</p>
          <button type="button" class="lp-lib-btn lp-lib-btn-primary" id="btnEmptyCreateSeries">+ Tạo Bộ sách đầu tiên</button>
        </div>`;
      getEl("btnEmptyCreateSeries")?.addEventListener("click", () => openCollectionModal(null));
      return;
    }

    const byId = new Map((books || []).map((b) => [b.id, b]));
    gridEl.innerHTML = collections.map((col) => {
      const colBooks = (Array.isArray(col.bookIds) ? col.bookIds : [])
        .map((id) => byId.get(id))
        .filter(Boolean);
      const total = colBooks.length;
      const doneCnt = colBooks.filter((b) => getReadStatus(b) === "done").length;
      const avgPct = total > 0
        ? Math.round(colBooks.reduce((acc, b) => acc + Math.max(0, Math.min(100, Number(b.progressPct || 0))), 0) / total)
        : 0;
      const nextBook = colBooks.find((b) => getReadStatus(b) !== "done") || colBooks[0] || null;
      const styleMeta = SERIES_COLORS[col.color] || SERIES_COLORS.maroon;
      const isLight = col.color === "gold";

      return `
        <article class="lp-book-card ps-series-card" data-series-id="${esc(col.id)}">
          <div class="ps-series-cover ${isLight ? "is-light-cover" : ""}" style="background:${styleMeta.bg};" data-act="series-open" data-id="${esc(col.id)}">
            <div class="ps-series-spines" aria-hidden="true">
              <span></span><span></span><span></span>
            </div>
            <div class="ps-series-meta-top">
              <span class="ps-series-pill">BỘ SÁCH • ${total} tập</span>
            </div>
            <div class="ps-series-title-wrap">
              <h3>${esc(col.name)}</h3>
              ${col.description ? `<p>${esc(col.description)}</p>` : ""}
            </div>
            <div class="lp-book-cover-prog"><div style="width:${avgPct}%;"></div></div>
          </div>
          <div class="lp-book-body">
            <div class="lp-book-meta">
              <span>Hoàn thành ${doneCnt}/${total} tập</span>
              <span>${avgPct}%</span>
            </div>
            <div class="lp-book-actions">
              <button type="button" class="lp-lib-btn lp-lib-btn-primary" data-act="${nextBook ? "open" : "series-open"}" data-id="${esc(nextBook ? nextBook.id : col.id)}">
                ${nextBook ? "Đọc tập tiếp" : "Mở bộ"}
              </button>
              <button type="button" class="lp-lib-btn lp-lib-btn-icon" data-act="series-open" data-id="${esc(col.id)}" title="Xem danh sách tập" aria-label="Xem danh sách tập">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/></svg>
              </button>
              <button type="button" class="lp-lib-btn lp-lib-btn-icon" data-act="series-edit" data-id="${esc(col.id)}" title="Chỉnh sửa Bộ sách" aria-label="Chỉnh sửa Bộ sách">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
              </button>
            </div>
          </div>
        </article>`;
    }).join("");
  }

  function renderActiveSeriesBanner() {
    const host = getEl("activeSeriesBanner");
    if (!host) return;
    if (activeMode !== "series" || !activeSeriesId) {
      host.classList.add("hidden");
      host.innerHTML = "";
      return;
    }
    const col = getCollectionById(activeSeriesId);
    if (!col) {
      host.classList.add("hidden");
      host.innerHTML = "";
      return;
    }
    host.classList.remove("hidden");
    host.innerHTML = `
      <div class="ps-series-banner-left">
        <button type="button" class="lp-lib-btn lp-lib-btn-ghost" data-series-banner="back">← Tất cả Bộ sách</button>
        <div>
          <strong>${esc(col.name)}</strong>
          ${col.description ? `<span>${esc(col.description)}</span>` : ""}
        </div>
      </div>
      <button type="button" class="lp-lib-btn" data-series-banner="edit">Chỉnh sửa / Sắp xếp tập</button>`;
  }

  /* ---- Modal: Create / Edit / Delete Series ---- */
  function renderModalBookLists() {
    const selectedHost = getEl("colSelectedList");
    const availHost = getEl("colAvailableList");
    if (!selectedHost || !availHost) return;
    const books = deps.getBooks() || [];
    const byId = new Map(books.map((b) => [b.id, b]));
    const selectedIds = modalState.selectedBookIds.filter((id) => byId.has(id));
    modalState.selectedBookIds = selectedIds;
    const selSet = new Set(selectedIds);

    selectedHost.innerHTML = selectedIds.length
      ? selectedIds.map((id, idx) => {
        const b = byId.get(id);
        return `
          <div class="ps-col-row">
            <span class="ps-col-order">#${idx + 1}</span>
            <span class="ps-col-title">${esc(b.title)}</span>
            <div class="ps-col-row-acts">
              <button type="button" class="lp-lib-btn lp-lib-btn-icon" data-col-act="up" data-id="${esc(id)}" ${idx === 0 ? "disabled" : ""} title="Lên" aria-label="Đưa lên"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg></button>
              <button type="button" class="lp-lib-btn lp-lib-btn-icon" data-col-act="down" data-id="${esc(id)}" ${idx === selectedIds.length - 1 ? "disabled" : ""} title="Xuống" aria-label="Đưa xuống"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
              <button type="button" class="lp-lib-btn lp-lib-btn-icon lp-lib-btn-danger" data-col-act="remove" data-id="${esc(id)}" title="Gỡ khỏi bộ" aria-label="Gỡ khỏi bộ"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>
            </div>
          </div>`;
      }).join("")
      : `<div class="ps-col-empty">Chưa chọn sách nào. Chọn ở danh sách bên dưới.</div>`;

    const avail = books.filter((b) => !selSet.has(b.id));
    availHost.innerHTML = avail.length
      ? avail.map((b) => `
          <button type="button" class="ps-col-pick" data-col-act="add" data-id="${esc(b.id)}">
            <span>+ ${esc(b.title)}</span>
            <small>${esc((b.format || "txt").toUpperCase())}</small>
          </button>`).join("")
      : `<div class="ps-col-empty">Tất cả sách trong tủ đã nằm trong bộ này.</div>`;
  }

  function renderColorSwatches() {
    const row = getEl("colColorRow");
    if (!row) return;
    row.innerHTML = Object.keys(SERIES_COLORS).map((key) => {
      const active = modalState.color === key;
      return `<button type="button" class="ps-swatch ${active ? "active" : ""}" data-col-color="${esc(key)}" style="background:${SERIES_COLORS[key].bg};" title="${esc(SERIES_COLORS[key].label)}" aria-label="${esc(SERIES_COLORS[key].label)}"></button>`;
    }).join("");
  }

  function openCollectionModal(collectionId, preselectBookId) {
    const modal = getEl("collectionModal");
    if (!modal) return;
    const existing = collectionId ? getCollectionById(collectionId) : null;
    modalState.editingId = existing ? existing.id : null;
    modalState.color = existing ? (existing.color || "maroon") : "maroon";
    modalState.selectedBookIds = existing && Array.isArray(existing.bookIds) ? existing.bookIds.slice() : [];
    if (preselectBookId && !modalState.selectedBookIds.includes(preselectBookId)) {
      modalState.selectedBookIds.push(preselectBookId);
    }

    const titleEl = getEl("collectionModalTitle");
    const nameIn = getEl("colNameInput");
    const descIn = getEl("colDescInput");
    const delBtn = getEl("btnDeleteCollection");
    if (titleEl) titleEl.textContent = existing ? "Chỉnh sửa Bộ sách" : "Tạo Bộ sách mới";
    if (nameIn) nameIn.value = existing ? existing.name : "";
    if (descIn) descIn.value = existing ? (existing.description || "") : "";
    if (delBtn) delBtn.classList.toggle("hidden", !existing);

    renderColorSwatches();
    renderModalBookLists();
    modal.classList.remove("hidden");
    global.S4UI?.notifyBackState?.();
    setTimeout(() => nameIn?.focus(), 30);
  }

  function closeCollectionModal() {
    getEl("collectionModal")?.classList.add("hidden");
    global.S4UI?.notifyBackState?.();
  }

  async function saveModalCollection() {
    if (!global.LPLibraryDB) return;
    const name = String((getEl("colNameInput") && getEl("colNameInput").value) || "").trim();
    if (!name) {
      toast("warn", "Vui lòng nhập tên Bộ sách.");
      getEl("colNameInput")?.focus();
      return;
    }
    const description = String((getEl("colDescInput") && getEl("colDescInput").value) || "").trim();
    const saved = await global.LPLibraryDB.saveCollection({
      id: modalState.editingId || undefined,
      name,
      description,
      color: modalState.color,
      bookIds: modalState.selectedBookIds
    });
    if (saved && saved.id && typeof global.LPLibraryDB.assignBooksToCollection === "function") {
      await global.LPLibraryDB.assignBooksToCollection(saved.id, modalState.selectedBookIds);
    }
    closeCollectionModal();
    await loadCollections();
    await deps.refreshShelf();
    toast("ok", modalState.editingId ? `Đã cập nhật bộ "${name}".` : `Đã tạo bộ "${name}".`);
  }

  async function deleteModalCollection() {
    if (!modalState.editingId || !global.LPLibraryDB) return;
    const col = getCollectionById(modalState.editingId);
    const ok = (global.S4UI && typeof global.S4UI.confirm === "function")
      ? await global.S4UI.confirm(`Xóa bộ sách "${col ? col.name : ""}"? Các cuốn sách bên trong vẫn được giữ nguyên trong Tủ Sách.`, { title: "Xóa Bộ sách", tone: "danger", confirmText: "Xóa bộ" })
      : confirm("Xóa Bộ sách này? Các cuốn sách bên trong vẫn được giữ nguyên.");
    if (!ok) return;
    await global.LPLibraryDB.deleteCollection(modalState.editingId);
    if (activeSeriesId === modalState.editingId) activeSeriesId = null;
    closeCollectionModal();
    await loadCollections();
    await deps.refreshShelf();
    toast("info", "Đã xóa Bộ sách (sách vẫn giữ nguyên).");
  }

  function handleAction(act, id) {
    if (act === "fav") { toggleFavorite(id); return true; }
    if (act === "status") { cycleReadStatus(id); return true; }
    if (act === "series-open") {
      activeMode = "series";
      activeSeriesId = id;
      syncTabsUi();
      deps.rerender();
      return true;
    }
    if (act === "series-edit") { openCollectionModal(id); return true; }
    if (act === "book-series") {
      const books = deps.getBooks() || [];
      const b = books.find((x) => x.id === id);
      if (b && b.seriesId) {
        openCollectionModal(b.seriesId, b.id);
      } else {
        openCollectionModal(null, id);
      }
      return true;
    }
    return false;
  }

  function bindEvents() {
    getEl("shelfModeTabs")?.addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-shelf-mode]");
      if (!btn) return;
      setActiveMode(btn.dataset.shelfMode);
    });

    getEl("btnNewCollection")?.addEventListener("click", () => openCollectionModal(null));
    getEl("btnCloseCollectionModal")?.addEventListener("click", closeCollectionModal);
    getEl("btnCancelCollectionModal")?.addEventListener("click", closeCollectionModal);
    getEl("btnSaveCollection")?.addEventListener("click", () => saveModalCollection().catch((e) => toast("error", String(e.message || e))));
    getEl("btnDeleteCollection")?.addEventListener("click", () => deleteModalCollection().catch((e) => toast("error", String(e.message || e))));

    getEl("activeSeriesBanner")?.addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-series-banner]");
      if (!btn) return;
      if (btn.dataset.seriesBanner === "back") {
        activeSeriesId = null;
        deps.rerender();
      } else if (btn.dataset.seriesBanner === "edit" && activeSeriesId) {
        openCollectionModal(activeSeriesId);
      }
    });

    getEl("collectionModal")?.addEventListener("click", (ev) => {
      if (ev.target.id === "collectionModal") closeCollectionModal();
      const sw = ev.target.closest("[data-col-color]");
      if (sw) {
        modalState.color = sw.dataset.colColor;
        renderColorSwatches();
        return;
      }
      const btn = ev.target.closest("[data-col-act]");
      if (!btn) return;
      const act = btn.dataset.colAct;
      const id = btn.dataset.id;
      const list = modalState.selectedBookIds;
      const idx = list.indexOf(id);
      if (act === "add" && idx === -1) list.push(id);
      else if (act === "remove" && idx !== -1) list.splice(idx, 1);
      else if (act === "up" && idx > 0) {
        const tmp = list[idx - 1]; list[idx - 1] = list[idx]; list[idx] = tmp;
      } else if (act === "down" && idx !== -1 && idx < list.length - 1) {
        const tmp = list[idx + 1]; list[idx + 1] = list[idx]; list[idx] = tmp;
      }
      renderModalBookLists();
    });
  }

  function init(options) {
    deps = Object.assign(deps, options || {});
    bindEvents();
    loadCollections();
    global.S4UI?.registerBackHandler?.("lib-collection-modal", {
      priority: 86,
      isOpen: () => Boolean(getEl("collectionModal")?.matches(":not(.hidden)")),
      close: () => { closeCollectionModal(); return true; }
    });
  }

  global.LPLibraryCollections = {
    init,
    loadCollections,
    syncTabsUi,
    getActiveMode: () => activeMode,
    getActiveSeriesId: () => activeSeriesId,
    setActiveMode,
    getCollectionName,
    getReadStatus,
    statusLabel: (st) => STATUS_LABELS[st] || STATUS_LABELS.unread,
    filterBooks,
    renderSeriesOverview,
    renderActiveSeriesBanner,
    openCollectionModal,
    handleAction
  };
})(window);
