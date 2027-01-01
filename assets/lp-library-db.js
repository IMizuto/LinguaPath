/**
 * LinguaPath — Personal Bookshelf & Document IndexedDB Engine (lp-library-db.js v3)
 * - 100% Local-First storage (IndexedDB: lp_library_idb_v1, Schema v3) for books, EPUB/PDF rich chapters,
 *   deduplicated image Blob assets, cover thumbnails, multi-level TOC, print page maps, audio, bookmarks,
 *   series/collections & cached chapter translations.
 * - Non-destructive v1 -> v2 -> v3 upgrade: preserves 100% existing books, chapters, annotations & audio.
 * - Zero startup RAM bloat: chapters, translations & image Blobs live in separate ObjectStores and load on-demand.
 */
(function (global) {
  "use strict";

  const DB_NAME = "lp_library_idb_v1";
  const DB_VERSION = 3;
  const STORE_BOOKS = "books";
  const STORE_CHAPTERS = "chapters";
  const STORE_ANNOTATIONS = "annotations";
  const STORE_ASSETS = "assets";
  const STORE_COLLECTIONS = "collections";
  const STORE_TRANSLATIONS = "translations";
  const META_SYNC_KEY = "lp_library_meta_v1";

  const VALID_GROUPS = { front: true, body: true, back: true };
  const VALID_IMAGE_MODES = { optimized: true, original: true, "text-only": true };
  const VALID_READ_STATUS = { unread: true, reading: true, done: true };
  const textEnc = typeof TextEncoder !== "undefined" ? new TextEncoder() : null;

  let dbPromise = null;
  let activeDbVersion = DB_VERSION;
  let dbBlocked = false;
  const blockedListeners = new Set();

  function isAssetsStoreReady(db) {
    return Boolean(db && db.objectStoreNames && db.objectStoreNames.contains(STORE_ASSETS));
  }

  function isCollectionsStoreReady(db) {
    return Boolean(db && db.objectStoreNames && db.objectStoreNames.contains(STORE_COLLECTIONS));
  }

  function isTranslationsStoreReady(db) {
    return Boolean(db && db.objectStoreNames && db.objectStoreNames.contains(STORE_TRANSLATIONS));
  }

  function inferReadStatus(book) {
    if (!book) return "unread";
    if (book.readStatus && VALID_READ_STATUS[book.readStatus]) return book.readStatus;
    const pct = Number(book.progressPct || 0);
    if (pct >= 98) return "done";
    if (pct > 0 || Number(book.currentChapter || 0) > 0 || Number(book.scrollPct || 0) > 0) return "reading";
    return "unread";
  }

  function normalizeBookV3(book) {
    if (!book) return book;
    const tags = Array.isArray(book.tags)
      ? book.tags.map((t) => String(t || "").trim().slice(0, 32)).filter(Boolean).slice(0, 12)
      : [];
    const seriesId = book.seriesId ? String(book.seriesId).trim().slice(0, 80) : null;
    const seriesOrder = Number.isFinite(Number(book.seriesOrder)) ? Math.max(0, Math.floor(Number(book.seriesOrder))) : 0;
    const readStatusManual = book.readStatus && VALID_READ_STATUS[book.readStatus] ? book.readStatus : "";
    return Object.assign({}, book, {
      isFavorite: Boolean(book.isFavorite),
      readStatus: readStatusManual || inferReadStatus(book),
      readStatusManual: Boolean(book.readStatusManual),
      seriesId,
      seriesOrder,
      tags
    });
  }

  function notifyDbBlocked() {
    try {
      if (typeof global.dispatchEvent === "function" && typeof CustomEvent === "function") {
        global.dispatchEvent(new CustomEvent("lp-library-db-blocked", {
          detail: { dbName: DB_NAME, version: DB_VERSION }
        }));
      }
    } catch (e) {}
    try {
      if (global.S4UI && typeof global.S4UI.toast === "function") {
        global.S4UI.toast("warn", "Đang nâng cấp Tủ Sách v3 — vui lòng đóng hoặc tải lại các tab LinguaPath cũ đang mở.");
      }
    } catch (e) {}
  }

  function strBytes(s) {
    if (!s) return 0;
    const str = String(s);
    if (textEnc) return textEnc.encode(str).length;
    return str.length * 2;
  }

  function jsonBytes(v) {
    if (v === null || v === undefined) return 0;
    try { return strBytes(JSON.stringify(v)); } catch (e) { return 0; }
  }

  function countWordsInText(txt) {
    const s = String(txt || "");
    if (!s) return 0;
    const zh = (s.match(/[\u4e00-\u9fff]/g) || []).length;
    const en = (s.match(/[A-Za-z0-9'-]+/g) || []).length;
    return zh + en;
  }

  function clampInt(val, min, max) {
    const n = Math.floor(Number(val));
    if (!Number.isFinite(n)) return min;
    return Math.max(min, Math.min(max, n));
  }

  function ensureOpenDbPromise() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") {
        dbPromise = null;
        return reject(new Error("Trình duyệt không hỗ trợ IndexedDB."));
      }
      let settled = false;
      const doneResolve = (db) => {
        if (settled) {
          try { db.close(); } catch (e) {}
          return;
        }
        settled = true;
        dbBlocked = false;
        blockedListeners.clear();
        resolve(db);
      };
      const doneReject = (err) => {
        if (settled) return;
        settled = true;
        dbBlocked = false;
        dbPromise = null;
        blockedListeners.clear();
        reject(err);
      };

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
        if (!db.objectStoreNames.contains(STORE_ASSETS)) {
          const as = db.createObjectStore(STORE_ASSETS, { keyPath: "key" });
          as.createIndex("bookId", "bookId", { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_COLLECTIONS)) {
          const col = db.createObjectStore(STORE_COLLECTIONS, { keyPath: "id" });
          col.createIndex("updatedAt", "updatedAt", { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_TRANSLATIONS)) {
          const tr = db.createObjectStore(STORE_TRANSLATIONS, { keyPath: "key" });
          tr.createIndex("bookId", "bookId", { unique: false });
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        activeDbVersion = Number(db.version || DB_VERSION);
        db.onversionchange = () => {
          try { db.close(); } catch (e) {}
          dbPromise = null;
          dbBlocked = false;
          blockedListeners.clear();
        };
        doneResolve(db);
      };
      req.onerror = () => {
        doneReject(req.error || new Error("Không thể mở cơ sở dữ liệu Tủ Sách."));
      };
      req.onblocked = () => {
        dbBlocked = true;
        notifyDbBlocked();
        blockedListeners.forEach((fn) => {
          try { fn(); } catch (e) {}
        });
      };
    });
    return dbPromise;
  }

  function openDb(opts) {
    const blockedTimeoutMs = Number(opts && opts.blockedTimeoutMs) > 0
      ? Number(opts.blockedTimeoutMs)
      : 12000;
    const basePromise = ensureOpenDbPromise();
    return new Promise((resolve, reject) => {
      let callerSettled = false;
      let callerTimer = null;
      const cleanup = () => {
        if (callerTimer) {
          clearTimeout(callerTimer);
          callerTimer = null;
        }
        blockedListeners.delete(startBlockedTimer);
      };
      const startBlockedTimer = () => {
        if (callerTimer || callerSettled) return;
        callerTimer = setTimeout(() => {
          if (callerSettled) return;
          callerSettled = true;
          cleanup();
          const err = new Error("Tủ Sách đang bị khóa nâng cấp do một tab LinguaPath cũ đang mở. Vui lòng đóng hoặc tải lại tab cũ rồi thử lại.");
          err.code = "IDB_BLOCKED";
          reject(err);
        }, blockedTimeoutMs);
      };

      if (dbBlocked) startBlockedTimer();
      else blockedListeners.add(startBlockedTimer);

      basePromise.then(
        (db) => {
          if (callerSettled) return;
          callerSettled = true;
          cleanup();
          resolve(db);
        },
        (err) => {
          if (callerSettled) return;
          callerSettled = true;
          cleanup();
          reject(err);
        }
      );
    });
  }

  function closeDb() {
    if (!dbPromise) return Promise.resolve();
    const p = dbPromise;
    dbPromise = null;
    dbBlocked = false;
    blockedListeners.clear();
    return p.then((db) => { try { db.close(); } catch (e) {} }).catch(() => {});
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

  function forEachCursor(storeOrIndex, onValue, keyRange) {
    return new Promise((resolve, reject) => {
      const req = keyRange !== undefined
        ? storeOrIndex.openCursor(keyRange)
        : storeOrIndex.openCursor();
      req.onsuccess = (ev) => {
        const cursor = ev.target.result;
        if (!cursor) return resolve(true);
        let shouldStop = false;
        try {
          if (onValue(cursor.value, cursor.key) === false) shouldStop = true;
        } catch (e) {}
        if (shouldStop) return resolve(true);
        cursor.continue();
      };
      req.onerror = () => reject(req.error || new Error("IndexedDB cursor failed"));
    });
  }

  function makeBookId() {
    return "book_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  function normalizeChapters(bookId, chapters, fallbackTitle) {
    const rawList = Array.isArray(chapters) && chapters.length
      ? chapters
      : [{ title: fallbackTitle || "Chương 1", text: "", html: "" }];

    return rawList.map((ch, idx) => {
      const text = String((ch && ch.text) || "");
      const html = (ch && typeof ch.html === "string") ? ch.html : "";
      const group = (ch && VALID_GROUPS[ch.group]) ? ch.group : "body";
      const assetsUsed = (ch && Array.isArray(ch.assetsUsed))
        ? Array.from(new Set(ch.assetsUsed.map((a) => String(a || "").trim()).filter(Boolean)))
        : [];
      const pageLabels = (ch && Array.isArray(ch.pageLabels))
        ? ch.pageLabels.map((p) => String(p || "").trim()).filter(Boolean).slice(0, 300)
        : [];
      const wc = (ch && Number.isFinite(Number(ch.wordCount)) && Number(ch.wordCount) >= 0)
        ? Math.floor(Number(ch.wordCount))
        : countWordsInText(text);
      return {
        key: `${bookId}::${idx}`,
        bookId: bookId,
        index: idx,
        title: String((ch && ch.title) || ("Chương " + (idx + 1))).trim().slice(0, 140),
        subtitle: String((ch && ch.subtitle) || "").trim().slice(0, 160),
        group: group,
        pageRange: String((ch && ch.pageRange) || "").trim().slice(0, 32),
        pageLabels: pageLabels,
        text: text,
        html: html,
        assetsUsed: assetsUsed,
        wordCount: wc,
        cues: (ch && Array.isArray(ch.cues)) ? ch.cues : null
      };
    });
  }

  function normalizeAssets(bookId, assetsInput) {
    const out = [];
    const seen = new Set();
    const pushItem = (rawId, item) => {
      const assetId = String(rawId || (item && (item.assetId || item.id)) || "").trim().slice(0, 160);
      if (!assetId || seen.has(assetId)) return;
      const isDirectBlob = item && typeof item === "object" && typeof item.size === "number" && !("blob" in item);
      const blob = isDirectBlob ? item : (item && item.blob);
      if (!blob || typeof blob !== "object") return;
      seen.add(assetId);
      const sz = Number(blob.size || (item && item.size) || 0);
      out.push({
        key: `${bookId}::${assetId}`,
        bookId: bookId,
        assetId: assetId,
        blob: blob,
        mime: String((item && item.mime) || blob.type || "application/octet-stream").slice(0, 80),
        size: Number.isFinite(sz) && sz >= 0 ? sz : 0,
        width: clampInt((item && item.width) || 0, 0, 20000),
        height: clampInt((item && item.height) || 0, 0, 20000),
        isOrnament: Boolean(item && item.isOrnament),
        origPath: String((item && item.origPath) || "").slice(0, 220)
      });
    };

    if (Array.isArray(assetsInput)) {
      assetsInput.forEach((it) => { if (it) pushItem(it.assetId || it.id, it); });
    } else if (assetsInput instanceof Map) {
      assetsInput.forEach((val, key) => pushItem(key, val));
    } else if (assetsInput && typeof assetsInput === "object") {
      Object.keys(assetsInput).forEach((k) => pushItem(k, assetsInput[k]));
    }
    return out;
  }

  function normalizeToc(rawToc, chapterRecords, assetById) {
    const maxCh = Math.max(0, chapterRecords.length - 1);
    if (Array.isArray(rawToc) && rawToc.length) {
      return rawToc.map((item, idx) => {
        const chIdx = clampInt(item && item.chapterIdx, 0, maxCh);
        const ch = chapterRecords[chIdx] || {};
        const imgCnt = Number.isFinite(Number(item && item.imageCount))
          ? Math.max(0, Math.floor(Number(item.imageCount)))
          : (ch.assetsUsed || []).filter((aid) => !(assetById.get(aid) && assetById.get(aid).isOrnament)).length;
        return {
          id: String((item && item.id) || ("toc_" + idx)).slice(0, 80),
          title: String((item && item.title) || ch.title || ("Chương " + (chIdx + 1))).trim().slice(0, 140),
          subtitle: String((item && item.subtitle) || ch.subtitle || "").trim().slice(0, 160),
          group: (item && VALID_GROUPS[item.group]) ? item.group : (ch.group || "body"),
          level: clampInt((item && item.level) || 0, 0, 3),
          chapterIdx: chIdx,
          anchor: String((item && item.anchor) || "").trim().slice(0, 100),
          pageRange: String((item && item.pageRange) || ch.pageRange || "").trim().slice(0, 32),
          wordCount: Number.isFinite(Number(item && item.wordCount)) ? Math.max(0, Math.floor(Number(item.wordCount))) : Number(ch.wordCount || 0),
          imageCount: imgCnt
        };
      });
    }
    return chapterRecords.map((ch, idx) => ({
      id: "toc_" + idx,
      title: ch.title,
      subtitle: ch.subtitle || "",
      group: ch.group || "body",
      level: 0,
      chapterIdx: idx,
      anchor: "",
      pageRange: ch.pageRange || "",
      wordCount: Number(ch.wordCount || 0),
      imageCount: (ch.assetsUsed || []).filter((aid) => !(assetById.get(aid) && assetById.get(aid).isOrnament)).length
    }));
  }

  function normalizePageMap(rawPageMap, chapterCount) {
    if (!Array.isArray(rawPageMap) || !rawPageMap.length) return [];
    const maxCh = Math.max(0, chapterCount - 1);
    const out = [];
    for (let i = 0; i < rawPageMap.length; i++) {
      const p = rawPageMap[i];
      if (!p || !p.label) continue;
      out.push({
        label: String(p.label).trim().slice(0, 24),
        chapterIdx: clampInt(p.chapterIdx, 0, maxCh),
        anchor: String(p.anchor || "").trim().slice(0, 100)
      });
    }
    return out;
  }

  function normalizeIllustrations(rawIllus, chapterCount, assetById) {
    if (!Array.isArray(rawIllus) || !rawIllus.length) return [];
    const maxCh = Math.max(0, chapterCount - 1);
    const out = [];
    for (let i = 0; i < rawIllus.length; i++) {
      const it = rawIllus[i];
      if (!it || !it.assetId) continue;
      const aid = String(it.assetId).trim();
      const asset = assetById.get(aid);
      if (it.isOrnament || (asset && asset.isOrnament)) continue;
      out.push({
        assetId: aid.slice(0, 160),
        chapterIdx: clampInt(it.chapterIdx, 0, maxCh),
        anchor: String(it.anchor || "").trim().slice(0, 100),
        pageLabel: String(it.pageLabel || "").trim().slice(0, 24),
        alt: String(it.alt || "").trim().slice(0, 160),
        width: clampInt(it.width || (asset && asset.width) || 0, 0, 20000),
        height: clampInt(it.height || (asset && asset.height) || 0, 0, 20000)
      });
    }
    return out;
  }

  function computeRecordByteSize(record, chapterRecords, assetRecords, audioBlob, annRec) {
    let total = 256
      + strBytes(record.title)
      + strBytes(record.author)
      + strBytes(record.sourceNote)
      + strBytes(record.publisher)
      + strBytes(record.description)
      + strBytes(record.coverDataUrl)
      + jsonBytes(record.chapterTitles)
      + jsonBytes(record.toc)
      + jsonBytes(record.pageMap)
      + jsonBytes(record.illustrations)
      + Number((record.coverThumbBlob && record.coverThumbBlob.size) || 0);

    for (let i = 0; i < chapterRecords.length; i++) {
      const ch = chapterRecords[i];
      total += strBytes(ch.title) + strBytes(ch.subtitle) + strBytes(ch.text) + strBytes(ch.html)
        + jsonBytes(ch.cues) + jsonBytes(ch.pageLabels);
    }
    for (let i = 0; i < assetRecords.length; i++) {
      total += Number(assetRecords[i].size || (assetRecords[i].blob && assetRecords[i].blob.size) || 0);
    }
    const audioSz = Number((audioBlob && audioBlob.size) || (annRec && annRec.audioBlob && annRec.audioBlob.size) || 0);
    total += audioSz;
    if (annRec) {
      total += jsonBytes(annRec.highlights) + jsonBytes(annRec.notes) + jsonBytes(annRec.bookmarks);
    }
    return total;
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
        hasReadingPosition: b.hasReadingPosition === true || Number(b.scrollPct || 0) > 0,
        imageCount: Number(b.imageCount || 0),
        byteSize: Number(b.byteSize || 0),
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
    const sorted = (all || []).map(normalizeBookV3).sort((a, b) => Number(b.lastReadAt || b.createdAt || 0) - Number(a.lastReadAt || a.createdAt || 0));
    syncLightMetaSummary(sorted);
    return sorted;
  }

  async function getBook(bookId) {
    if (!bookId) return null;
    const db = await openDb();
    const tx = db.transaction(STORE_BOOKS, "readonly");
    const rec = await reqPromise(tx.objectStore(STORE_BOOKS).get(bookId));
    return rec ? normalizeBookV3(rec) : null;
  }

  async function getKeysForBook(db, storeName, bookId) {
    if (!db.objectStoreNames.contains(storeName)) return [];
    const tx = db.transaction(storeName, "readonly");
    const idx = tx.objectStore(storeName).index("bookId");
    const keys = await reqPromise(idx.getAllKeys(IDBKeyRange.only(bookId)));
    return Array.isArray(keys) ? keys : [];
  }

  function remapBookmarksForChapters(bookmarks, maxChapterCount, newPageMap) {
    const arr = Array.isArray(bookmarks) ? bookmarks : [];
    const maxIdx = Math.max(0, Number(maxChapterCount || 1) - 1);
    const pageMapByLabel = new Map();
    if (Array.isArray(newPageMap)) {
      for (let i = 0; i < newPageMap.length; i++) {
        const p = newPageMap[i];
        const lbl = p && p.label ? String(p.label).trim().toLowerCase() : "";
        if (lbl && !pageMapByLabel.has(lbl)) {
          pageMapByLabel.set(lbl, Math.max(0, Math.min(maxIdx, Number(p.chapterIdx || 0))));
        }
      }
    }
    let changed = false;
    const mapped = arr.map((b) => {
      if (!b || typeof b !== "object") return b;
      const oldIdx = Math.floor(Number(b.chapterIdx || 0));
      const lbl = b.pageLabel ? String(b.pageLabel).trim().toLowerCase() : "";
      let nextIdx = (lbl && pageMapByLabel.has(lbl))
        ? pageMapByLabel.get(lbl)
        : Math.max(0, Math.min(maxIdx, oldIdx));
      if (nextIdx !== oldIdx) changed = true;
      return nextIdx !== oldIdx ? Object.assign({}, b, { chapterIdx: nextIdx }) : b;
    });
    return { bookmarks: mapped, changed };
  }

  async function saveBookWithChapters(bookMeta, chapters, assetsList) {
    const db = await openDb();
    const now = Date.now();
    const meta = bookMeta || {};
    const id = meta.id || makeBookId();

    const chapterRecords = normalizeChapters(id, chapters, meta.title);
    const rawAssets = assetsList !== undefined ? assetsList : meta.assets;
    const hasExplicitAssets = rawAssets !== undefined && rawAssets !== null;
    const assetRecords = hasExplicitAssets ? normalizeAssets(id, rawAssets) : [];
    const assetById = new Map(assetRecords.map((a) => [a.assetId, a]));

    const toc = normalizeToc(meta.toc, chapterRecords, assetById);
    const pageMap = normalizePageMap(meta.pageMap, chapterRecords.length);
    const illustrations = normalizeIllustrations(meta.illustrations, chapterRecords.length, assetById);
    const wordCount = chapterRecords.reduce((acc, ch) => acc + Number(ch.wordCount || 0), 0);

    // On reimport (meta.id present), never swallow annotation read errors; only new books start without existing annotations.
    const [existingAnn, oldChapterKeys, oldAssetKeys, existingAssets] = await Promise.all([
      meta.id ? getAnnotations(id) : Promise.resolve(null),
      meta.id ? getKeysForBook(db, STORE_CHAPTERS, id).catch(() => []) : Promise.resolve([]),
      (meta.id && hasExplicitAssets) ? getKeysForBook(db, STORE_ASSETS, id).catch(() => []) : Promise.resolve([]),
      (meta.id && !hasExplicitAssets) ? getBookAssets(id).catch(() => []) : Promise.resolve([])
    ]);
    const hadAnn = Boolean(existingAnn && existingAnn.updatedAt > 0);
    const effectiveAssets = hasExplicitAssets ? assetRecords : existingAssets;
    const imageMode = VALID_IMAGE_MODES[meta.imageMode] ? meta.imageMode : "optimized";
    const nonOrnamentAssets = effectiveAssets.filter((a) => !a.isOrnament).length;

    const record = {
      id: id,
      schemaVersion: 2,
      title: String(meta.title || "Tài liệu chưa đặt tên").trim().slice(0, 140),
      author: String(meta.author || "").trim().slice(0, 80),
      publisher: String(meta.publisher || "").trim().slice(0, 120),
      description: String(meta.description || "").trim().slice(0, 400),
      format: String(meta.format || "txt").toLowerCase(),
      sourceNote: String(meta.sourceNote || "Tài liệu cá nhân (Lưu cục bộ)").slice(0, 160),
      isSample: Boolean(meta.isSample),
      coverColor: meta.coverColor || "",
      coverDataUrl: meta.coverDataUrl || "",
      coverThumbBlob: meta.coverThumbBlob || null,
      coverAssetId: String(meta.coverAssetId || "").trim().slice(0, 160),
      langMode: meta.langMode || "auto",
      detectedLang: meta.detectedLang || "en",
      detectedCourse: meta.detectedCourse || "ielts",
      course: meta.course || meta.detectedCourse || "ielts",
      levelBadge: String(meta.levelBadge || "").slice(0, 48),
      imageMode: imageMode,
      imageCount: illustrations.length || nonOrnamentAssets,
      assetCount: effectiveAssets.length,
      chapterCount: chapterRecords.length,
      chapterTitles: chapterRecords.map((ch) => ch.title.slice(0, 120)),
      toc: toc,
      pageMap: pageMap,
      illustrations: illustrations,
      wordCount: wordCount,
      currentChapter: clampInt(meta.currentChapter || 0, 0, Math.max(0, chapterRecords.length - 1)),
      scrollPct: Math.max(0, Math.min(1, Number(meta.scrollPct || 0))),
      progressPct: Math.max(0, Math.min(100, Number(meta.progressPct || 0))),
      savedWordsCount: Number(meta.savedWordsCount || 0),
      hasAudio: Boolean(meta.hasAudio || meta.audioBlob || (existingAnn && existingAnn.audioBlob)),
      audioName: String(meta.audioName || (existingAnn && existingAnn.audioName) || "").slice(0, 140),
      isFavorite: Boolean(meta.isFavorite),
      readStatus: (meta.readStatus && VALID_READ_STATUS[meta.readStatus])
        ? meta.readStatus
        : inferReadStatus({
            currentChapter: clampInt(meta.currentChapter || 0, 0, Math.max(0, chapterRecords.length - 1)),
            scrollPct: Math.max(0, Math.min(1, Number(meta.scrollPct || 0))),
            progressPct: Math.max(0, Math.min(100, Number(meta.progressPct || 0))),
            hasReadingPosition: Boolean(meta.hasReadingPosition)
          }),
      readStatusManual: Boolean(meta.readStatusManual),
      seriesId: meta.seriesId ? String(meta.seriesId).trim().slice(0, 80) : null,
      seriesOrder: Number.isFinite(Number(meta.seriesOrder)) ? Math.max(0, Math.floor(Number(meta.seriesOrder))) : 0,
      tags: Array.isArray(meta.tags)
        ? meta.tags.map((t) => String(t || "").trim().slice(0, 32)).filter(Boolean).slice(0, 12)
        : [],
      hasReadingPosition: Boolean(meta.hasReadingPosition),
      byteSize: 0,
      createdAt: Number(meta.createdAt || now),
      lastReadAt: Number(meta.lastReadAt || now)
    };

    record.byteSize = computeRecordByteSize(record, chapterRecords, effectiveAssets, meta.audioBlob || null, hadAnn ? existingAnn : null);

    const hasAssetsStore = isAssetsStoreReady(db);
    const txStores = hasAssetsStore
      ? [STORE_BOOKS, STORE_CHAPTERS, STORE_ANNOTATIONS, STORE_ASSETS]
      : [STORE_BOOKS, STORE_CHAPTERS, STORE_ANNOTATIONS];
    const tx = db.transaction(txStores, "readwrite");
    const bookStore = tx.objectStore(STORE_BOOKS);
    const chStore = tx.objectStore(STORE_CHAPTERS);
    const annStore = tx.objectStore(STORE_ANNOTATIONS);
    const assetStore = hasAssetsStore ? tx.objectStore(STORE_ASSETS) : null;

    const newChapterKeys = new Set(chapterRecords.map((ch) => ch.key));
    for (let i = 0; i < oldChapterKeys.length; i++) {
      if (!newChapterKeys.has(oldChapterKeys[i])) chStore.delete(oldChapterKeys[i]);
    }
    for (let i = 0; i < chapterRecords.length; i++) {
      chStore.put(chapterRecords[i]);
    }

    if (hasExplicitAssets && assetStore) {
      const newAssetKeys = new Set(assetRecords.map((a) => a.key));
      for (let i = 0; i < oldAssetKeys.length; i++) {
        if (!newAssetKeys.has(oldAssetKeys[i])) assetStore.delete(oldAssetKeys[i]);
      }
      for (let i = 0; i < assetRecords.length; i++) {
        assetStore.put(assetRecords[i]);
      }
    }

    const writeAnnRecord = (liveAnn) => {
      const hasLiveAnn = Boolean(liveAnn && liveAnn.updatedAt > 0);
      if (!hasLiveAnn) {
        annStore.put({
          bookId: id,
          highlights: [],
          notes: [],
          bookmarks: [],
          audioBlob: meta.audioBlob || null,
          audioName: meta.audioName || "",
          updatedAt: now
        });
      } else {
        const remapped = remapBookmarksForChapters(liveAnn.bookmarks, chapterRecords.length, pageMap);
        if (meta.audioBlob || remapped.changed) {
          annStore.put(Object.assign({}, liveAnn, {
            bookmarks: remapped.bookmarks,
            audioBlob: meta.audioBlob || liveAnn.audioBlob || null,
            audioName: meta.audioBlob ? (meta.audioName || liveAnn.audioName || "") : (liveAnn.audioName || ""),
            updatedAt: now
          }));
        }
      }
    };

    if (meta.id) {
      const annReq = annStore.get(id);
      annReq.onsuccess = () => writeAnnRecord(annReq.result);
    } else {
      writeAnnRecord(null);
    }

    bookStore.put(record);
    await txDone(tx);
    await listBooks();
    return record;
  }

  async function replaceBookContent(bookId, newBookMeta, newChapters, newAssets) {
    if (!bookId) return null;
    const existing = await getBook(bookId);
    if (!existing) {
      return await saveBookWithChapters(Object.assign({}, newBookMeta, { id: bookId }), newChapters, newAssets);
    }
    const nm = newBookMeta || {};
    const chapterCount = Math.max(1, Array.isArray(newChapters) ? newChapters.length : 1);
    const oldRatio = Number(existing.progressPct || 0) > 0
      ? Math.max(0, Math.min(1, Number(existing.progressPct) / 100))
      : Math.max(0, Math.min(1, Number(existing.currentChapter || 0) / Math.max(1, Number(existing.chapterCount || 1))));
    const estCh = Math.min(chapterCount - 1, Math.floor(oldRatio * chapterCount));
    // Preserve user progress/audio/identity, but never leak stale TOC/pageMap/illustrations/cover assets from the previous import
    const mergedMeta = Object.assign({
      title: existing.title,
      author: existing.author,
      format: existing.format,
      sourceNote: existing.sourceNote,
      isSample: existing.isSample,
      coverColor: existing.coverColor,
      langMode: existing.langMode,
      detectedLang: existing.detectedLang,
      detectedCourse: existing.detectedCourse,
      course: existing.course,
      levelBadge: existing.levelBadge
    }, nm, {
      id: bookId,
      createdAt: existing.createdAt,
      savedWordsCount: existing.savedWordsCount || 0,
      hasAudio: existing.hasAudio || Boolean(nm.audioBlob),
      audioName: nm.audioName || existing.audioName || "",
      currentChapter: estCh,
      scrollPct: 0,
      progressPct: existing.progressPct || 0,
      isFavorite: Boolean(existing.isFavorite),
      readStatus: existing.readStatus || "",
      readStatusManual: Boolean(existing.readStatusManual),
      seriesId: existing.seriesId || null,
      seriesOrder: Number.isFinite(Number(existing.seriesOrder)) ? Math.max(0, Math.floor(Number(existing.seriesOrder))) : 0,
      tags: Array.isArray(existing.tags) ? existing.tags.slice() : [],
      hasReadingPosition: Boolean(existing.hasReadingPosition),
      lastReadAt: Date.now()
    });
    const assetsArg = newAssets !== undefined ? newAssets : (nm.assets !== undefined ? nm.assets : []);
    return await saveBookWithChapters(mergedMeta, newChapters, assetsArg);
  }

  async function updateBook(bookId, patch) {
    const db = await openDb();
    const cur = await getBook(bookId);
    if (!cur) return null;
    const next = Object.assign({}, cur, patch || {});
    if (patch && Object.prototype.hasOwnProperty.call(patch, "tags")) {
      next.tags = Array.isArray(patch.tags)
        ? patch.tags.map((t) => String(t || "").trim().slice(0, 32)).filter(Boolean).slice(0, 12)
        : [];
    }
    if (patch && Object.prototype.hasOwnProperty.call(patch, "isFavorite")) {
      next.isFavorite = Boolean(patch.isFavorite);
    }
    if (patch && Object.prototype.hasOwnProperty.call(patch, "readStatus")) {
      if (patch.readStatus && VALID_READ_STATUS[patch.readStatus]) {
        next.readStatus = patch.readStatus;
        next.readStatusManual = true;
      } else {
        next.readStatus = "";
        next.readStatusManual = false;
      }
    }
    if (next.chapterCount > 0) {
      const chIdx = Math.max(0, Math.min(next.chapterCount - 1, Number(next.currentChapter || 0)));
      const sc = Math.max(0, Math.min(1, Number(next.scrollPct || 0)));
      next.currentChapter = chIdx;
      next.scrollPct = sc;
      next.progressPct = Math.min(100, Math.round(((chIdx + sc) / next.chapterCount) * 100));
    }
    if (!next.readStatusManual) {
      next.readStatus = inferReadStatus(Object.assign({}, next, { readStatus: "" }));
    }
    const tx = db.transaction(STORE_BOOKS, "readwrite");
    tx.objectStore(STORE_BOOKS).put(next);
    await txDone(tx);
    await listBooks();
    return normalizeBookV3(next);
  }

  async function getChapter(bookId, index) {
    const db = await openDb();
    const tx = db.transaction(STORE_CHAPTERS, "readonly");
    return (await reqPromise(tx.objectStore(STORE_CHAPTERS).get(`${bookId}::${Number(index || 0)}`))) || null;
  }

  async function getAllChapters(bookId) {
    if (!bookId) return [];
    const db = await openDb();
    const tx = db.transaction(STORE_CHAPTERS, "readonly");
    const idx = tx.objectStore(STORE_CHAPTERS).index("bookId");
    const list = await reqPromise(idx.getAll(IDBKeyRange.only(bookId)));
    return (list || []).sort((a, b) => Number(a.index || 0) - Number(b.index || 0));
  }

  async function getAsset(bookId, assetId) {
    if (!bookId || !assetId) return null;
    const db = await openDb();
    if (!isAssetsStoreReady(db)) return null;
    const tx = db.transaction(STORE_ASSETS, "readonly");
    return (await reqPromise(tx.objectStore(STORE_ASSETS).get(`${bookId}::${assetId}`))) || null;
  }

  async function getAssetBlob(bookId, assetId) {
    const rec = await getAsset(bookId, assetId);
    return (rec && rec.blob) ? rec.blob : null;
  }

  async function getBookAssets(bookId) {
    if (!bookId) return [];
    const db = await openDb();
    if (!isAssetsStoreReady(db)) return [];
    const tx = db.transaction(STORE_ASSETS, "readonly");
    const idx = tx.objectStore(STORE_ASSETS).index("bookId");
    return (await reqPromise(idx.getAll(IDBKeyRange.only(bookId)))) || [];
  }

  async function searchBookChapters(bookId, query, opts) {
    const q = String(query || "").trim().toLowerCase();
    if (!bookId || q.length < 2) return [];
    const limit = clampInt((opts && opts.limit) || 60, 1, 200);
    const maxPerChapter = clampInt((opts && opts.maxPerChapter) || 5, 1, 20);
    const db = await openDb();
    const tx = db.transaction(STORE_CHAPTERS, "readonly");
    const idx = tx.objectStore(STORE_CHAPTERS).index("bookId");
    const hits = [];

    await forEachCursor(idx, (ch) => {
      if (!ch || !ch.text) return true;
      const text = String(ch.text);
      const lower = text.toLowerCase();
      let rawMap = null;
      if (lower.length !== text.length) {
        const starts = [];
        const ends = [];
        for (let i = 0; i < text.length; ) {
          const cp = text.codePointAt(i);
          const rawStep = cp > 0xFFFF ? 2 : 1;
          const lowLen = text.slice(i, i + rawStep).toLowerCase().length;
          for (let k = 0; k < lowLen; k++) {
            starts.push(i);
            ends.push(i + rawStep);
          }
          i += rawStep;
        }
        if (starts.length === lower.length) rawMap = { starts, ends };
      }
      let from = 0;
      let chHits = 0;
      while (chHits < maxPerChapter && hits.length < limit) {
        const pos = lower.indexOf(q, from);
        if (pos === -1) break;
        const rawPos = rawMap ? rawMap.starts[pos] : pos;
        const rawEnd = rawMap ? rawMap.ends[pos + q.length - 1] : (pos + q.length);
        const lo = Math.max(0, rawPos - 48);
        const hi = Math.min(text.length, rawEnd + 68);
        const prefix = lo > 0 ? "…" : "";
        const suffix = hi < text.length ? "…" : "";
        const beforeStr = text.slice(lo, rawPos).replace(/\s+/g, " ").replace(/^\s+/, "");
        const matchStr = text.slice(rawPos, rawEnd).replace(/\s+/g, " ");
        const afterStr = text.slice(rawEnd, hi).replace(/\s+/g, " ").replace(/\s+$/, "");
        const excerpt = prefix + beforeStr + matchStr + afterStr + suffix;
        const excerptMatchStart = prefix.length + beforeStr.length;
        const excerptMatchEnd = excerptMatchStart + matchStr.length;
        hits.push({
          chapterIdx: Number(ch.index || 0),
          chapterTitle: ch.title || ("Chương " + (Number(ch.index || 0) + 1)),
          offset: pos,
          matchLen: q.length,
          excerpt: excerpt,
          excerptMatchStart: excerptMatchStart,
          excerptMatchEnd: excerptMatchEnd
        });
        chHits++;
        from = pos + q.length;
      }
      if (hits.length >= limit) return false;
      return true;
    }, IDBKeyRange.only(bookId));

    hits.sort((a, b) => (a.chapterIdx - b.chapterIdx) || (a.offset - b.offset));
    return hits;
  }

  async function getAnnotations(bookId) {
    const db = await openDb();
    const tx = db.transaction(STORE_ANNOTATIONS, "readonly");
    const rec = await reqPromise(tx.objectStore(STORE_ANNOTATIONS).get(bookId));
    if (!rec) {
      return { bookId: bookId, highlights: [], notes: [], bookmarks: [], audioBlob: null, audioName: "", updatedAt: 0 };
    }
    if (!Array.isArray(rec.bookmarks)) rec.bookmarks = [];
    if (!Array.isArray(rec.highlights)) rec.highlights = [];
    if (!Array.isArray(rec.notes)) rec.notes = [];
    return rec;
  }

  async function saveAnnotations(bookId, patch) {
    const db = await openDb();
    const tx = db.transaction(STORE_ANNOTATIONS, "readwrite");
    const store = tx.objectStore(STORE_ANNOTATIONS);
    let savedNext = null;
    const getReq = store.get(bookId);
    getReq.onsuccess = () => {
      const rec = getReq.result;
      const cur = rec || { bookId: bookId, highlights: [], notes: [], bookmarks: [], audioBlob: null, audioName: "", updatedAt: 0 };
      const next = Object.assign({}, cur, patch || {}, { bookId: bookId, updatedAt: Date.now() });
      if (!Array.isArray(next.bookmarks)) next.bookmarks = [];
      if (!Array.isArray(next.highlights)) next.highlights = [];
      if (!Array.isArray(next.notes)) next.notes = [];
      savedNext = next;
      store.put(next);
    };
    await txDone(tx);
    return savedNext;
  }

  async function getBookmarks(bookId) {
    if (!bookId) return [];
    const ann = await getAnnotations(bookId);
    return Array.isArray(ann.bookmarks) ? ann.bookmarks : [];
  }

  function normalizeBookmarkItem(b, i) {
    return {
      id: String((b && b.id) || ("bm_" + Date.now().toString(36) + "_" + Number(i || 0))).slice(0, 64),
      chapterIdx: Math.max(0, Math.floor(Number((b && b.chapterIdx) || 0))),
      scrollPct: Math.max(0, Math.min(1, Number((b && b.scrollPct) || 0))),
      paraIdx: Math.max(0, Math.floor(Number((b && b.paraIdx) || 0))),
      pageLabel: String((b && b.pageLabel) || "").trim().slice(0, 24),
      label: String((b && b.label) || "").trim().slice(0, 120),
      excerpt: String((b && b.excerpt) || "").trim().slice(0, 180),
      createdAt: Number((b && b.createdAt) || Date.now())
    };
  }

  async function mutateBookmarks(bookId, mutatorFn) {
    if (!bookId) return [];
    const db = await openDb();
    const tx = db.transaction(STORE_ANNOTATIONS, "readwrite");
    const store = tx.objectStore(STORE_ANNOTATIONS);
    let resultBookmarks = [];
    const getReq = store.get(bookId);
    getReq.onsuccess = () => {
      const rec = getReq.result;
      const cur = rec || { bookId: bookId, highlights: [], notes: [], bookmarks: [], audioBlob: null, audioName: "", updatedAt: 0 };
      const curBookmarks = Array.isArray(cur.bookmarks) ? cur.bookmarks.slice() : [];
      const mutated = typeof mutatorFn === "function" ? mutatorFn(curBookmarks) : curBookmarks;
      const clean = (Array.isArray(mutated) ? mutated : []).map((b, i) => normalizeBookmarkItem(b, i));
      const next = Object.assign({}, cur, {
        bookId: bookId,
        highlights: Array.isArray(cur.highlights) ? cur.highlights : [],
        notes: Array.isArray(cur.notes) ? cur.notes : [],
        bookmarks: clean,
        updatedAt: Date.now()
      });
      resultBookmarks = clean;
      store.put(next);
    };
    await txDone(tx);
    return resultBookmarks;
  }

  async function addBookmark(bookId, bm) {
    if (!bookId || !bm) return [];
    const norm = normalizeBookmarkItem(bm, 0);
    return await mutateBookmarks(bookId, (cur) => [norm].concat(cur.filter((x) => !x || x.id !== norm.id)));
  }

  async function removeBookmark(bookId, bmId) {
    if (!bookId) return [];
    const targetId = String(bmId || "");
    if (!targetId) return await getBookmarks(bookId);
    return await mutateBookmarks(bookId, (cur) => cur.filter((x) => x && x.id !== targetId));
  }

  async function saveBookmarks(bookId, bookmarks) {
    if (!bookId) return [];
    const clean = (Array.isArray(bookmarks) ? bookmarks : []).map((b, i) => normalizeBookmarkItem(b, i));
    await saveAnnotations(bookId, { bookmarks: clean });
    return clean;
  }

  async function deleteBook(bookId) {
    const db = await openDb();
    const hasAssetsStore = isAssetsStoreReady(db);
    const hasTrStore = isTranslationsStoreReady(db);
    const hasColStore = isCollectionsStoreReady(db);
    const [chKeys, assetKeys, trKeys] = await Promise.all([
      getKeysForBook(db, STORE_CHAPTERS, bookId),
      hasAssetsStore ? getKeysForBook(db, STORE_ASSETS, bookId) : Promise.resolve([]),
      hasTrStore ? getKeysForBook(db, STORE_TRANSLATIONS, bookId) : Promise.resolve([])
    ]);
    const txStores = [STORE_BOOKS, STORE_CHAPTERS, STORE_ANNOTATIONS];
    if (hasAssetsStore) txStores.push(STORE_ASSETS);
    if (hasTrStore) txStores.push(STORE_TRANSLATIONS);
    if (hasColStore) txStores.push(STORE_COLLECTIONS);
    const tx = db.transaction(txStores, "readwrite");
    tx.objectStore(STORE_BOOKS).delete(bookId);
    tx.objectStore(STORE_ANNOTATIONS).delete(bookId);
    const chStore = tx.objectStore(STORE_CHAPTERS);
    for (let i = 0; i < chKeys.length; i++) chStore.delete(chKeys[i]);
    if (hasAssetsStore) {
      const assetStore = tx.objectStore(STORE_ASSETS);
      for (let i = 0; i < assetKeys.length; i++) assetStore.delete(assetKeys[i]);
    }
    if (hasTrStore) {
      const trStore = tx.objectStore(STORE_TRANSLATIONS);
      for (let i = 0; i < trKeys.length; i++) trStore.delete(trKeys[i]);
    }
    if (hasColStore) {
      const colStore = tx.objectStore(STORE_COLLECTIONS);
      const cols = await reqPromise(colStore.getAll());
      for (let i = 0; i < (cols || []).length; i++) {
        const c = cols[i];
        if (c && Array.isArray(c.bookIds) && c.bookIds.includes(bookId)) {
          colStore.put(Object.assign({}, c, {
            bookIds: c.bookIds.filter((id) => id !== bookId),
            updatedAt: Date.now()
          }));
        }
      }
    }
    await txDone(tx);
    await listBooks();
    return true;
  }

  /* ---- v3: Collections / Series CRUD ---- */
  function makeCollectionId() {
    return "col_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  async function listCollections() {
    const db = await openDb();
    if (!isCollectionsStoreReady(db)) return [];
    const tx = db.transaction(STORE_COLLECTIONS, "readonly");
    const all = await reqPromise(tx.objectStore(STORE_COLLECTIONS).getAll());
    return (all || []).sort((a, b) => Number(b.updatedAt || b.createdAt || 0) - Number(a.updatedAt || a.createdAt || 0));
  }

  async function saveCollection(col) {
    const db = await openDb();
    if (!isCollectionsStoreReady(db)) throw new Error("Cơ sở dữ liệu chưa sẵn sàng cho Bộ sách (hãy tải lại trang).");
    const now = Date.now();
    const id = col && col.id ? String(col.id).trim().slice(0, 80) : makeCollectionId();
    const validColors = { coal: true, navy: true, maroon: true, saddle: true, gold: true };
    const color = col && validColors[col.color] ? col.color : "maroon";
    const record = {
      id,
      name: String((col && col.name) || "Bộ sách mới").trim().slice(0, 100) || "Bộ sách mới",
      description: String((col && col.description) || "").trim().slice(0, 320),
      color,
      bookIds: Array.isArray(col && col.bookIds)
        ? Array.from(new Set(col.bookIds.map((x) => String(x || "").trim()).filter(Boolean)))
        : [],
      createdAt: Number((col && col.createdAt) || now),
      updatedAt: now
    };
    const tx = db.transaction(STORE_COLLECTIONS, "readwrite");
    tx.objectStore(STORE_COLLECTIONS).put(record);
    await txDone(tx);
    return record;
  }

  async function deleteCollection(collectionId) {
    const db = await openDb();
    if (!collectionId || !isCollectionsStoreReady(db)) return false;
    const tx = db.transaction([STORE_COLLECTIONS, STORE_BOOKS], "readwrite");
    tx.objectStore(STORE_COLLECTIONS).delete(String(collectionId));
    const bookStore = tx.objectStore(STORE_BOOKS);
    const books = await reqPromise(bookStore.getAll());
    for (let i = 0; i < (books || []).length; i++) {
      const b = books[i];
      if (b && b.seriesId === collectionId) {
        bookStore.put(Object.assign({}, b, { seriesId: null, seriesOrder: 0 }));
      }
    }
    await txDone(tx);
    await listBooks();
    return true;
  }

  async function assignBooksToCollection(collectionId, orderedBookIds) {
    const db = await openDb();
    if (!isCollectionsStoreReady(db)) return false;
    const cleanIds = Array.isArray(orderedBookIds)
      ? Array.from(new Set(orderedBookIds.map((x) => String(x || "").trim()).filter(Boolean)))
      : [];
    const colTx = db.transaction([STORE_COLLECTIONS, STORE_BOOKS], "readwrite");
    const colStore = colTx.objectStore(STORE_COLLECTIONS);
    const bookStore = colTx.objectStore(STORE_BOOKS);
    const col = await reqPromise(colStore.get(collectionId));
    if (!col) return false;
    const idSet = new Set(cleanIds);
    const allCols = await reqPromise(colStore.getAll());
    for (let i = 0; i < (allCols || []).length; i++) {
      const other = allCols[i];
      if (other && other.id !== collectionId && Array.isArray(other.bookIds) && other.bookIds.some((id) => idSet.has(id))) {
        colStore.put(Object.assign({}, other, {
          bookIds: other.bookIds.filter((id) => !idSet.has(id)),
          updatedAt: Date.now()
        }));
      }
    }
    col.bookIds = cleanIds;
    col.updatedAt = Date.now();
    colStore.put(col);

    const allBooks = await reqPromise(bookStore.getAll());
    for (let i = 0; i < (allBooks || []).length; i++) {
      const b = allBooks[i];
      if (!b) continue;
      if (idSet.has(b.id)) {
        const order = cleanIds.indexOf(b.id) + 1;
        bookStore.put(Object.assign({}, b, { seriesId: collectionId, seriesOrder: order }));
      } else if (b.seriesId === collectionId) {
        bookStore.put(Object.assign({}, b, { seriesId: null, seriesOrder: 0 }));
      }
    }
    await txDone(colTx);
    await listBooks();
    return true;
  }

  /* ---- v3: Cached Chapter Translations CRUD ---- */
  function makeTranslationKey(bookId, chapterIndex, targetLang) {
    return `${String(bookId)}::${clampInt(chapterIndex, 0, 99999)}::${String(targetLang || "vi").toLowerCase().slice(0, 10)}`;
  }

  async function getChapterTranslation(bookId, chapterIndex, targetLang) {
    if (!bookId) return null;
    const db = await openDb();
    if (!isTranslationsStoreReady(db)) return null;
    const tx = db.transaction(STORE_TRANSLATIONS, "readonly");
    return (await reqPromise(tx.objectStore(STORE_TRANSLATIONS).get(makeTranslationKey(bookId, chapterIndex, targetLang || "vi")))) || null;
  }

  async function getBookTranslations(bookId) {
    if (!bookId) return [];
    const db = await openDb();
    if (!isTranslationsStoreReady(db)) return [];
    const tx = db.transaction(STORE_TRANSLATIONS, "readonly");
    const idx = tx.objectStore(STORE_TRANSLATIONS).index("bookId");
    return (await reqPromise(idx.getAll(IDBKeyRange.only(String(bookId))))) || [];
  }

  async function saveChapterTranslation(record) {
    if (!record || !record.bookId) return null;
    const db = await openDb();
    if (!isTranslationsStoreReady(db)) return null;
    const lang = String(record.targetLang || "vi").toLowerCase().slice(0, 10);
    const chapterIndex = clampInt(record.chapterIndex, 0, 99999);
    const clean = {
      key: makeTranslationKey(record.bookId, chapterIndex, lang),
      bookId: String(record.bookId),
      chapterIndex,
      targetLang: lang,
      source: String(record.source || "manual").slice(0, 40),
      paragraphs: Array.isArray(record.paragraphs) ? record.paragraphs.map((p) => String(p || "")) : [],
      updatedAt: Date.now()
    };
    const tx = db.transaction(STORE_TRANSLATIONS, "readwrite");
    tx.objectStore(STORE_TRANSLATIONS).put(clean);
    await txDone(tx);
    return clean;
  }

  async function deleteBookTranslations(bookId) {
    if (!bookId) return false;
    const db = await openDb();
    if (!isTranslationsStoreReady(db)) return false;
    const keys = await getKeysForBook(db, STORE_TRANSLATIONS, String(bookId));
    if (!keys.length) return true;
    const tx = db.transaction(STORE_TRANSLATIONS, "readwrite");
    const store = tx.objectStore(STORE_TRANSLATIONS);
    for (let i = 0; i < keys.length; i++) store.delete(keys[i]);
    await txDone(tx);
    return true;
  }

  async function measureLibraryBytes() {
    const db = await openDb();
    const hasAssets = db.objectStoreNames.contains(STORE_ASSETS);
    const stores = [STORE_BOOKS, STORE_CHAPTERS, STORE_ANNOTATIONS];
    if (hasAssets) stores.push(STORE_ASSETS);
    const tx = db.transaction(stores, "readonly");

    let booksCount = 0;
    let textBytes = 0;
    let assetBytes = 0;
    let audioBytes = 0;
    const perBook = Object.create(null);
    const ensureBook = (id) => {
      const k = String(id || "_unknown");
      if (!perBook[k]) perBook[k] = { textBytes: 0, assetBytes: 0, audioBytes: 0, totalBytes: 0 };
      return perBook[k];
    };

    const pBooks = forEachCursor(tx.objectStore(STORE_BOOKS), (b) => {
      if (!b || !b.id) return;
      booksCount++;
      const entry = ensureBook(b.id);
      const metaBytes = strBytes(b.title) + strBytes(b.author) + strBytes(b.sourceNote)
        + strBytes(b.publisher) + strBytes(b.description)
        + strBytes(b.coverDataUrl) + jsonBytes(b.chapterTitles)
        + jsonBytes(b.toc) + jsonBytes(b.pageMap) + jsonBytes(b.illustrations) + 256;
      const thumbBytes = (b.coverThumbBlob && Number(b.coverThumbBlob.size)) || 0;
      textBytes += metaBytes;
      assetBytes += thumbBytes;
      entry.textBytes += metaBytes;
      entry.assetBytes += thumbBytes;
    });

    const pChapters = forEachCursor(tx.objectStore(STORE_CHAPTERS), (ch) => {
      if (!ch) return;
      const b = strBytes(ch.title) + strBytes(ch.subtitle) + strBytes(ch.text) + strBytes(ch.html)
        + jsonBytes(ch.cues) + jsonBytes(ch.pageLabels);
      textBytes += b;
      ensureBook(ch.bookId).textBytes += b;
    });

    const pAnns = forEachCursor(tx.objectStore(STORE_ANNOTATIONS), (ann) => {
      if (!ann) return;
      const aBlobSize = (ann.audioBlob && Number(ann.audioBlob.size)) || 0;
      const noteSize = jsonBytes(ann.highlights) + jsonBytes(ann.notes) + jsonBytes(ann.bookmarks);
      audioBytes += aBlobSize;
      textBytes += noteSize;
      const entry = ensureBook(ann.bookId);
      entry.audioBytes += aBlobSize;
      entry.textBytes += noteSize;
    });

    const tasks = [pBooks, pChapters, pAnns];
    if (hasAssets) {
      tasks.push(forEachCursor(tx.objectStore(STORE_ASSETS), (a) => {
        if (!a) return;
        const sz = Number((a.blob && a.blob.size) || a.size || 0);
        assetBytes += sz;
        ensureBook(a.bookId).assetBytes += sz;
      }));
    }

    await Promise.all(tasks);
    Object.keys(perBook).forEach((id) => {
      perBook[id].totalBytes = perBook[id].textBytes + perBook[id].assetBytes + perBook[id].audioBytes;
    });
    return {
      booksCount,
      textBytes,
      assetBytes,
      audioBytes,
      totalBytes: textBytes + assetBytes + audioBytes,
      perBook
    };
  }

  async function dictCacheExists() {
    if (typeof indexedDB === "undefined") return false;
    try {
      if (typeof indexedDB.databases === "function") {
        const list = await indexedDB.databases();
        return Array.isArray(list) && list.some((d) => d && d.name === "lp_dict_cache_v2");
      }
    } catch (e) {}
    return true;
  }

  const DICT_LS_KEY = "lp_word_dict_cache_v1";

  function measureLocalStorageDictCache() {
    try {
      if (typeof localStorage === "undefined") return { count: 0, bytes: 0 };
      const raw = localStorage.getItem(DICT_LS_KEY);
      if (!raw) return { count: 0, bytes: 0 };
      let count = 0;
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") count = Object.keys(parsed).length;
      } catch (e) {
        count = 1;
      }
      return { count, bytes: strBytes(raw) };
    } catch (e) {
      return { count: 0, bytes: 0 };
    }
  }

  async function measureDictCacheBytes() {
    const ls = measureLocalStorageDictCache();
    let idbRes = { count: 0, bytes: 0 };
    if (typeof indexedDB !== "undefined" && (await dictCacheExists())) {
      idbRes = await new Promise((resolve) => {
        let createdFresh = false;
        try {
          const req = indexedDB.open("lp_dict_cache_v2");
          req.onupgradeneeded = (ev) => {
            createdFresh = true;
            try { ev.target.transaction.abort(); } catch (e) {}
          };
          req.onerror = () => resolve({ count: 0, bytes: 0 });
          req.onsuccess = async () => {
            const db = req.result;
            try {
              if (createdFresh || !db.objectStoreNames.length) {
                db.close();
                if (createdFresh) try { indexedDB.deleteDatabase("lp_dict_cache_v2"); } catch (e) {}
                return resolve({ count: 0, bytes: 0 });
              }
              const names = Array.from(db.objectStoreNames);
              const tx = db.transaction(names, "readonly");
              let count = 0;
              let bytes = 0;
              await Promise.all(names.map((sn) => forEachCursor(tx.objectStore(sn), (val) => {
                count++;
                bytes += jsonBytes(val);
              })));
              db.close();
              resolve({ count, bytes });
            } catch (e) {
              try { db.close(); } catch (err) {}
              resolve({ count: 0, bytes: 0 });
            }
          };
        } catch (e) {
          resolve({ count: 0, bytes: 0 });
        }
      });
    }
    return { count: idbRes.count + ls.count, bytes: idbRes.bytes + ls.bytes };
  }

  async function clearDictCache() {
    let lsOk = true;
    try {
      if (typeof localStorage !== "undefined" && localStorage.getItem(DICT_LS_KEY) !== null) {
        localStorage.removeItem(DICT_LS_KEY);
        if (localStorage.getItem(DICT_LS_KEY) !== null) lsOk = false;
      }
    } catch (e) {
      lsOk = false;
    }

    if (typeof indexedDB === "undefined" || !(await dictCacheExists())) {
      return lsOk;
    }
    const idbOk = await new Promise((resolve) => {
      let settled = false;
      const finish = (ok) => {
        if (settled) return;
        settled = true;
        resolve(Boolean(ok));
      };
      const timer = setTimeout(() => finish(false), 2500);
      try {
        const del = indexedDB.deleteDatabase("lp_dict_cache_v2");
        del.onsuccess = () => { clearTimeout(timer); finish(true); };
        del.onerror = () => { clearTimeout(timer); finish(false); };
        del.onblocked = () => {
          try {
            const req = indexedDB.open("lp_dict_cache_v2");
            req.onsuccess = () => {
              const db = req.result;
              try {
                const names = Array.from(db.objectStoreNames);
                if (!names.length) { db.close(); clearTimeout(timer); return finish(true); }
                const tx = db.transaction(names, "readwrite");
                names.forEach((sn) => tx.objectStore(sn).clear());
                tx.oncomplete = () => { db.close(); clearTimeout(timer); finish(true); };
                tx.onerror = () => { db.close(); clearTimeout(timer); finish(false); };
              } catch (e) {
                try { db.close(); } catch (err) {}
                clearTimeout(timer); finish(false);
              }
            };
            req.onerror = () => { clearTimeout(timer); finish(false); };
          } catch (e) {
            clearTimeout(timer); finish(false);
          }
        };
      } catch (e) {
        clearTimeout(timer);
        finish(false);
      }
    });
    return Boolean(lsOk && idbOk);
  }

  async function estimateStorageUsage() {
    try {
      if (navigator.storage && typeof navigator.storage.estimate === "function") {
        const est = await navigator.storage.estimate();
        return {
          usage: Number(est.usage || 0),
          quota: Number(est.quota || 0),
          usageDetails: est.usageDetails || null
        };
      }
    } catch (e) {}
    return { usage: 0, quota: 0, usageDetails: null };
  }

  async function saveBookAudio(bookId, blob, audioName) {
    if (!bookId || !blob) return null;
    const prevAnn = await getAnnotations(bookId);
    const prevAudioSize = Number((prevAnn && prevAnn.audioBlob && prevAnn.audioBlob.size) || 0);
    const nextAudioSize = Number(blob.size || 0);
    await saveAnnotations(bookId, {
      audioBlob: blob,
      audioName: String(audioName || blob.name || "audiobook.mp3").slice(0, 140)
    });
    const cur = await getBook(bookId);
    const nextByteSize = cur && Number.isFinite(Number(cur.byteSize)) && Number(cur.byteSize) > 0
      ? Math.max(0, Number(cur.byteSize) - prevAudioSize + nextAudioSize)
      : undefined;
    const patch = { hasAudio: true, audioName: String(audioName || blob.name || "").slice(0, 140) };
    if (nextByteSize !== undefined) patch.byteSize = nextByteSize;
    return await updateBook(bookId, patch);
  }

  async function removeBookAudio(bookId) {
    if (!bookId) return null;
    const prevAnn = await getAnnotations(bookId);
    const prevAudioSize = Number((prevAnn && prevAnn.audioBlob && prevAnn.audioBlob.size) || 0);
    await saveAnnotations(bookId, { audioBlob: null, audioName: "" });
    const cur = await getBook(bookId);
    const nextByteSize = cur && Number.isFinite(Number(cur.byteSize)) && Number(cur.byteSize) > 0
      ? Math.max(0, Number(cur.byteSize) - prevAudioSize)
      : undefined;
    const patch = { hasAudio: false, audioName: "" };
    if (nextByteSize !== undefined) patch.byteSize = nextByteSize;
    return await updateBook(bookId, patch);
  }

  global.LPLibraryDB = {
    DB_NAME,
    DB_VERSION,
    META_SYNC_KEY,
    getActiveDbVersion: () => activeDbVersion,
    isBlocked: () => dbBlocked,
    openDb,
    closeDb,
    listBooks,
    getBook,
    saveBookWithChapters,
    replaceBookContent,
    updateBook,
    getChapter,
    getAllChapters,
    getAsset,
    getAssetBlob,
    getBookAssets,
    searchBookChapters,
    getAnnotations,
    saveAnnotations,
    getBookmarks,
    addBookmark,
    removeBookmark,
    mutateBookmarks,
    saveBookmarks,
    saveBookAudio,
    removeBookAudio,
    deleteBook,
    listCollections,
    saveCollection,
    deleteCollection,
    assignBooksToCollection,
    getChapterTranslation,
    getBookTranslations,
    saveChapterTranslation,
    deleteBookTranslations,
    inferReadStatus,
    estimateStorageUsage,
    measureLibraryBytes,
    measureDictCacheBytes,
    clearDictCache
  };
})(window);
