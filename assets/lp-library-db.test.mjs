import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const LPAIVerifier = require("./lp-ai-verifier.js");

function createMockIndexedDB() {
  const stores = new Map();

  function makeReq(executor) {
    const req = { result: undefined, error: null, onsuccess: null, onerror: null };
    queueMicrotask(() => {
      try {
        req.result = executor();
        if (typeof req.onsuccess === "function") req.onsuccess({ target: req });
      } catch (err) {
        req.error = err;
        if (typeof req.onerror === "function") req.onerror({ target: req });
      }
    });
    return req;
  }

  function makeStoreApi(storeDef, scheduleComplete) {
    const data = storeDef.data;
    const kp = storeDef.keyPath;
    return {
      createIndex(name, field) {
        storeDef.indexes.set(name, field);
      },
      get(key) {
        scheduleComplete();
        return makeReq(() => (data.has(key) ? structuredClone(data.get(key)) : undefined));
      },
      getAll() {
        scheduleComplete();
        return makeReq(() => Array.from(data.values()).map((v) => structuredClone(v)));
      },
      put(val) {
        scheduleComplete();
        return makeReq(() => {
          const k = val[kp];
          data.set(k, structuredClone(val));
          return k;
        });
      },
      delete(key) {
        scheduleComplete();
        return makeReq(() => {
          data.delete(key);
          return undefined;
        });
      },
      index(name) {
        const field = storeDef.indexes.get(name) || name;
        return {
          getAll(range) {
            scheduleComplete();
            return makeReq(() => {
              const out = [];
              for (const val of data.values()) {
                if (!range || val[field] === range._only) out.push(structuredClone(val));
              }
              return out;
            });
          },
          getAllKeys(range) {
            scheduleComplete();
            return makeReq(() => {
              const out = [];
              for (const [k, val] of data.entries()) {
                if (!range || val[field] === range._only) out.push(k);
              }
              return out;
            });
          }
        };
      }
    };
  }

  const db = {
    version: 3,
    objectStoreNames: {
      contains: (name) => stores.has(name)
    },
    createObjectStore(name, opts) {
      const def = { keyPath: (opts && opts.keyPath) || "id", data: new Map(), indexes: new Map() };
      stores.set(name, def);
      return makeStoreApi(def, () => {});
    },
    transaction() {
      let scheduled = false;
      const tx = {
        oncomplete: null,
        onerror: null,
        onabort: null,
        objectStore(name) {
          const def = stores.get(name);
          if (!def) throw new Error("Missing store: " + name);
          return makeStoreApi(def, scheduleComplete);
        }
      };
      function scheduleComplete() {
        if (scheduled) return;
        scheduled = true;
        setTimeout(() => {
          if (typeof tx.oncomplete === "function") tx.oncomplete();
        }, 0);
      }
      return tx;
    },
    close() {}
  };

  return {
    indexedDB: {
      open(_name, version) {
        db.version = version || 3;
        const req = { result: db, error: null, onupgradeneeded: null, onsuccess: null, onerror: null, onblocked: null };
        queueMicrotask(() => {
          if (typeof req.onupgradeneeded === "function") req.onupgradeneeded({ target: req });
          if (typeof req.onsuccess === "function") req.onsuccess({ target: req });
        });
        return req;
      }
    },
    IDBKeyRange: {
      only(v) { return { _only: v }; }
    }
  };
}

function makeStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k)
  };
}

function runSandbox(filePath, globals = {}) {
  const code = fs.readFileSync(filePath, "utf8");
  const sb = {
    window: null,
    self: null,
    globalThis: null,
    console,
    Date,
    Math,
    JSON,
    Set,
    Map,
    Array,
    Object,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    Promise,
    TextEncoder,
    setTimeout,
    clearTimeout,
    ...globals
  };
  sb.window = sb;
  sb.self = sb;
  sb.globalThis = sb;
  vm.runInNewContext(code, sb, { filename: path.basename(filePath) });
  return sb;
}

test("LPLibraryDB.replaceBookContent preserves all 7 v3 book metadata fields across re-import", async () => {
  const mockIdb = createMockIndexedDB();
  const localStorage = makeStorage();
  const sb = runSandbox(path.join(__dirname, "lp-library-db.js"), {
    indexedDB: mockIdb.indexedDB,
    IDBKeyRange: mockIdb.IDBKeyRange,
    localStorage
  });

  const dbApi = sb.LPLibraryDB;
  const saved = await dbApi.saveBookWithChapters(
    { title: "Clean Code", author: "R. Martin", format: "epub", course: "ielts", imageMode: "optimized" },
    [{ title: "Ch 1", text: "Hello world." }, { title: "Ch 2", text: "Second chapter." }],
    []
  );

  await dbApi.updateBook(saved.id, {
    isFavorite: true,
    readStatus: "reading",
    tags: ["software", "ielts-reading"],
    hasReadingPosition: true
  });
  const col = await dbApi.saveCollection({ name: "Sách kỹ thuật", color: "teal", bookIds: [saved.id] });
  await dbApi.assignBooksToCollection(col.id, [saved.id]);

  const before = await dbApi.getBook(saved.id);
  assert.equal(before.isFavorite, true);
  assert.equal(before.readStatus, "reading");
  assert.equal(before.readStatusManual, true);
  assert.equal(before.seriesId, col.id);
  assert.equal(before.seriesOrder, 1);
  assert.deepEqual(before.tags, ["software", "ielts-reading"]);
  assert.equal(before.hasReadingPosition, true);

  // Re-import the same book with different imageMode & chapter list
  const replaced = await dbApi.replaceBookContent(
    saved.id,
    { title: "Clean Code (Original)", imageMode: "original" },
    [{ title: "Ch 1 New", text: "Updated chapter text." }],
    []
  );
  assert.equal(replaced.imageMode, "original");
  assert.equal(replaced.isFavorite, true);
  assert.equal(replaced.readStatus, "reading");
  assert.equal(replaced.readStatusManual, true);
  assert.equal(replaced.seriesId, col.id);
  assert.equal(replaced.seriesOrder, 1);
  assert.deepEqual(replaced.tags, ["software", "ielts-reading"]);
  assert.equal(replaced.hasReadingPosition, true);

  // Chapter translation round-trip
  await dbApi.saveChapterTranslation({
    bookId: saved.id,
    chapterIndex: 0,
    targetLang: "vi",
    source: "ai-byok",
    paragraphs: ["Văn bản chương mới."]
  });
  const tr = await dbApi.getChapterTranslation(saved.id, 0, "vi");
  assert.deepEqual(tr.paragraphs, ["Văn bản chương mới."]);
});

test("LPLibraryTranslate parses <think>-wrapped JSON via LPAIVerifier.parseJsonLenient and fires onLayoutChanged", async () => {
  const localStorage = makeStorage();
  const inserted = [];
  let layoutCalls = 0;

  const fakeParagraph = {
    getAttribute: (a) => (a === "data-pidx" ? "0" : null),
    textContent: "A short literary paragraph.",
    insertAdjacentElement: (_pos, el) => inserted.push(el)
  };
  const fakeContent = {
    querySelectorAll: (sel) => (sel === ".ps-tr-inline" ? [] : [fakeParagraph])
  };
  const fakeOut = { classList: { remove() {}, toggle() {} }, textContent: "", innerHTML: "" };
  const fakeDoc = {
    getElementById: (id) => (id === "trSelectionResult" ? fakeOut : null),
    createElement: () => ({ className: "", attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, textContent: "" })
  };

  let backRegistered = null;
  const sb = runSandbox(path.join(__dirname, "..", "library", "library-translate.js"), {
    localStorage,
    document: fakeDoc,
    S4UI: {
      registerBackHandler: (id, cfg) => { backRegistered = { id, cfg }; },
      notifyBackState: () => {},
      toast: () => {}
    },
    LPAIVerifier: {
      getConfig: () => ({ apiKey: "", proxyUrl: "https://my-custom-proxy.example.com", judgePasskey: "" }),
      canUseProxy: LPAIVerifier.canUseProxy,
      parseJsonLenient: LPAIVerifier.parseJsonLenient,
      callLlmJson: async () => ({
        rawText: '<think>reasoning with {braces}</think>\n```json\n{"translations":[{"i":0,"tr":"Một đoạn văn\nngắn."}]}\n```'
      })
    },
    LPLibraryDB: {
      getChapterTranslation: async () => ({ paragraphs: ["Bản dịch lưu cache."] }),
      saveChapterTranslation: async () => {}
    }
  });

  sb.LPLibraryTranslate.init({
    getBook: () => ({ id: "b1", title: "Demo" }),
    getChapterIdx: () => 0,
    getContentEl: () => fakeContent,
    onLayoutChanged: () => { layoutCalls++; }
  });

  assert.equal(backRegistered?.id, "lib-translate-panel");

  await sb.LPLibraryTranslate.loadCachedForCurrentChapter();
  assert.equal(inserted.length, 1);
  assert.equal(inserted[0].textContent, "Bản dịch lưu cache.");
  assert.ok(layoutCalls >= 1, "onLayoutChanged must fire when inline translations render");

  // Also test AI selection translate with custom self-hosted proxy + <think> + raw newline inside JSON string
  await sb.LPLibraryTranslate.translateSingleText("A short literary paragraph.");
  assert.equal(fakeOut.textContent, "Một đoạn văn\nngắn.");
});
