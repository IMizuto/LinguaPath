/**
 * LinguaPath — Personal Bookshelf & Document IndexedDB Engine (lp-library-db.js)
 * - 100% Local-First storage (IndexedDB: lp_library_idb_v1) for user books, stories, PDFs, audio & annotations.
 * - Zero startup RAM bloat: stores chapters individually so only the active chapter is loaded into memory.
 */
(function (global) {
  "use strict";

  const DB_NAME = "lp_library_idb_v1";
  const DB_VERSION = 1;
  const STORE_BOOKS = "books";
  const STORE_CHAPTERS = "chapters";
  const STORE_ANNOTATIONS = "annotations";
  const META_SYNC_KEY = "lp_library_meta_v1";

  let dbPromise = null;

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") {
        return reject(new Error("Trình duyệt không hỗ trợ IndexedDB."));
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (ev) => {
        const db = ev.target.result;
        if (!db.objectStoreNames.contains(STORE_BOOKS)) {
          const s = db.createObjectStore(STORE_BOOKS, { keyPath: "id" });
          s.createIndex("lastReadAt", "lastReadAt", { unique: false });
          s.createIndex("course", "course", { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_CHAPTERS)) {
          const c = db.createObjectStore(STORE_CHAPTERS, { keyPath: "key" });
          c.createIndex("bookId", "bookId", { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_ANNOTATIONS)) {
          const a = db.createObjectStore(STORE_ANNOTATIONS, { keyPath: "bookId" });
          a.createIndex("updatedAt", "updatedAt", { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        dbPromise = null;
        reject(req.error || new Error("Không thể mở cơ sở dữ liệu Tủ Sách."));
      };
    });
    return dbPromise;
  }

  function txDone(tx) {
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error("IndexedDB transaction failed"));
      tx.onabort = () => reject(tx.error || new Error("IndexedDB transaction aborted"));
    });
  }

  function reqPromise(req) {
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("IndexedDB request failed"));
    });
  }

  function makeBookId() {
    return "book_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  function syncLightMetaSummary(books) {
    try {
      const list = (books || []).filter((b) => b && b.id).map((b) => ({
        id: b.id,
        title: String(b.title || "").slice(0, 90),
        author: String(b.author || "").slice(0, 60),
        course: b.course || "ielts",
        currentChapter: Number(b.currentChapter || 0),
        chapterCount: Number(b.chapterCount || 1),
        progressPct: Number(b.progressPct || 0),
        hasAudio: Boolean(b.hasAudio),
        lastReadAt: Number(b.lastReadAt || b.createdAt || 0)
      }));
      localStorage.setItem(META_SYNC_KEY, JSON.stringify({
        books: list,
        updatedAt: Date.now()
      }));
    } catch (e) {}
  }

  async function listBooks() {
    const db = await openDb();
    const tx = db.transaction(STORE_BOOKS, "readonly");
    const all = await reqPromise(tx.objectStore(STORE_BOOKS).getAll());
    const sorted = (all || []).sort((a, b) => Number(b.lastReadAt || b.createdAt || 0) - Number(a.lastReadAt || a.createdAt || 0));
    syncLightMetaSummary(sorted);
    return sorted;
  }

  async function getBook(bookId) {
    if (!bookId) return null;
    const db = await openDb();
    const tx = db.transaction(STORE_BOOKS, "readonly");
    return (await reqPromise(tx.objectStore(STORE_BOOKS).get(bookId))) || null;
  }

  async function saveBookWithChapters(bookMeta, chapters) {
    const db = await openDb();
    const now = Date.now();
    const id = bookMeta.id || makeBookId();
    const cleanChapters = Array.isArray(chapters) && chapters.length
      ? chapters
      : [{ title: bookMeta.title || "Chương 1", text: "", html: "" }];

    const wordCount = cleanChapters.reduce((acc, ch) => {
      const txt = String(ch.text || "");
      const zh = (txt.match(/[\u4e00-\u9fff]/g) || []).length;
      const en = (txt.match(/[A-Za-z0-9'-]+/g) || []).length;
      return acc + zh + en;
    }, 0);

    const record = {
      id: id,
      title: String(bookMeta.title || "Tài liệu chưa đặt tên").trim().slice(0, 140),
      author: String(bookMeta.author || "").trim().slice(0, 80),
      format: String(bookMeta.format || "txt").toLowerCase(),
      sourceNote: String(bookMeta.sourceNote || "Tài liệu cá nhân (Lưu cục bộ)").slice(0, 160),
      isSample: Boolean(bookMeta.isSample),
      coverColor: bookMeta.coverColor || "",
      coverDataUrl: bookMeta.coverDataUrl || "",
      langMode: bookMeta.langMode || "auto", // "auto" | "ielts" | "hsk" | "toeic" | "bilingual"
      detectedLang: bookMeta.detectedLang || "en",
      detectedCourse: bookMeta.detectedCourse || "ielts",
      course: bookMeta.course || bookMeta.detectedCourse || "ielts",
      levelBadge: String(bookMeta.levelBadge || "").slice(0, 48),
      chapterCount: cleanChapters.length,
      chapterTitles: cleanChapters.map((ch, idx) => String(ch.title || ("Chương " + (idx + 1))).slice(0, 90)),
      wordCount: wordCount,
      currentChapter: Number(bookMeta.currentChapter || 0),
      scrollPct: Number(bookMeta.scrollPct || 0),
      progressPct: Number(bookMeta.progressPct || 0),
      savedWordsCount: Number(bookMeta.savedWordsCount || 0),
      hasAudio: Boolean(bookMeta.hasAudio || bookMeta.audioBlob),
      createdAt: Number(bookMeta.createdAt || now),
      lastReadAt: Number(bookMeta.lastReadAt || now)
    };

    const tx = db.transaction([STORE_BOOKS, STORE_CHAPTERS, STORE_ANNOTATIONS], "readwrite");
    tx.objectStore(STORE_BOOKS).put(record);
    const chStore = tx.objectStore(STORE_CHAPTERS);
    cleanChapters.forEach((ch, idx) => {
      chStore.put({
        key: `${id}::${idx}`,
        bookId: id,
        index: idx,
        title: String(ch.title || ("Chương " + (idx + 1))).slice(0, 120),
        text: String(ch.text || ""),
        cues: Array.isArray(ch.cues) ? ch.cues : null
      });
    });
    const annStore = tx.objectStore(STORE_ANNOTATIONS);
    const existingAnn = await reqPromise(annStore.get(id)).catch(() => null);
    if (!existingAnn) {
      annStore.put({
        bookId: id,
        highlights: [],
        notes: [],
        audioBlob: bookMeta.audioBlob || null,
        audioName: bookMeta.audioName || "",
        updatedAt: now
      });
    }
    await txDone(tx);
    await listBooks();
    return record;
  }

  async function updateBook(bookId, patch) {
    const db = await openDb();
    const cur = await getBook(bookId);
    if (!cur) return null;
    const next = Object.assign({}, cur, patch || {});
    if (next.chapterCount > 0) {
      const chIdx = Math.max(0, Math.min(next.chapterCount - 1, Number(next.currentChapter || 0)));
      const sc = Math.max(0, Math.min(1, Number(next.scrollPct || 0)));
      next.currentChapter = chIdx;
      next.scrollPct = sc;
      next.progressPct = Math.min(100, Math.round(((chIdx + sc) / next.chapterCount) * 100));
    }
    const tx = db.transaction(STORE_BOOKS, "readwrite");
    tx.objectStore(STORE_BOOKS).put(next);
    await txDone(tx);
    await listBooks();
    return next;
  }

  async function getChapter(bookId, index) {
    const db = await openDb();
    const tx = db.transaction(STORE_CHAPTERS, "readonly");
    return (await reqPromise(tx.objectStore(STORE_CHAPTERS).get(`${bookId}::${Number(index || 0)}`))) || null;
  }

  async function getAnnotations(bookId) {
    const db = await openDb();
    const tx = db.transaction(STORE_ANNOTATIONS, "readonly");
    const rec = await reqPromise(tx.objectStore(STORE_ANNOTATIONS).get(bookId));
    return rec || { bookId: bookId, highlights: [], notes: [], audioBlob: null, audioName: "", updatedAt: 0 };
  }

  async function saveAnnotations(bookId, patch) {
    const db = await openDb();
    const cur = await getAnnotations(bookId);
    const next = Object.assign({}, cur, patch || {}, { bookId: bookId, updatedAt: Date.now() });
    const tx = db.transaction(STORE_ANNOTATIONS, "readwrite");
    tx.objectStore(STORE_ANNOTATIONS).put(next);
    await txDone(tx);
    return next;
  }

  async function deleteBook(bookId) {
    const db = await openDb();
    const tx = db.transaction([STORE_BOOKS, STORE_CHAPTERS, STORE_ANNOTATIONS], "readwrite");
    tx.objectStore(STORE_BOOKS).delete(bookId);
    tx.objectStore(STORE_ANNOTATIONS).delete(bookId);
    const chStore = tx.objectStore(STORE_CHAPTERS);
    const idx = chStore.index("bookId");
    const keys = await reqPromise(idx.getAllKeys(IDBKeyRange.only(bookId)));
    (keys || []).forEach((k) => chStore.delete(k));
    await txDone(tx);
    await listBooks();
    return true;
  }

  async function estimateStorageUsage() {
    try {
      if (navigator.storage && typeof navigator.storage.estimate === "function") {
        const est = await navigator.storage.estimate();
        return { usage: Number(est.usage || 0), quota: Number(est.quota || 0) };
      }
    } catch (e) {}
    return { usage: 0, quota: 0 };
  }

  async function saveBookAudio(bookId, blob, audioName) {
    if (!bookId || !blob) return null;
    await saveAnnotations(bookId, {
      audioBlob: blob,
      audioName: String(audioName || blob.name || "audiobook.mp3").slice(0, 140)
    });
    return await updateBook(bookId, { hasAudio: true, audioName: String(audioName || blob.name || "").slice(0, 140) });
  }

  async function removeBookAudio(bookId) {
    if (!bookId) return null;
    await saveAnnotations(bookId, { audioBlob: null, audioName: "" });
    return await updateBook(bookId, { hasAudio: false, audioName: "" });
  }

  global.LPLibraryDB = {
    DB_NAME,
    META_SYNC_KEY,
    openDb,
    listBooks,
    getBook,
    saveBookWithChapters,
    updateBook,
    getChapter,
    getAnnotations,
    saveAnnotations,
    saveBookAudio,
    removeBookAudio,
    deleteBook,
    estimateStorageUsage
  };
})(window);
