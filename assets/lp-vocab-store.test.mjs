import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, "..");

const LPVocabStore = require("./lp-vocab-store.js");
const LPVocabSynonyms = require("./lp-vocab-synonyms.js");
const SpeakingParser = require("../ielts/speaking/speaking_parser.js");

function createMemoryStorage(initial = {}) {
  const data = new Map();
  Object.entries(initial).forEach(([k, v]) => {
    data.set(k, typeof v === "string" ? v : JSON.stringify(v));
  });
  return {
    getItem(k) { return data.has(k) ? data.get(k) : null; },
    setItem(k, v) { data.set(k, String(v)); },
    removeItem(k) { data.delete(k); },
    clear() { data.clear(); },
    dump() { return Object.fromEntries(data.entries()); }
  };
}

function loadGlobalScript(relPath, sandbox) {
  const full = path.join(ROOT, relPath);
  const code = fs.readFileSync(full, "utf8");
  vm.runInNewContext(code, sandbox, { filename: full });
  return sandbox;
}

const ieltsSandbox = { window: {}, globalThis: null };
ieltsSandbox.globalThis = ieltsSandbox.window;
loadGlobalScript("ielts/vocab/vocab_data.js", ieltsSandbox);
loadGlobalScript("ielts/vocab/vocab_collocations.js", ieltsSandbox);
const ieltsRaw = ieltsSandbox.window.STUDY4_VOCAB_DATA || [];
const ieltsColloc = ieltsSandbox.window.LINGUAPATH_VOCAB_COLLOCATIONS || {};

const toeicSandbox = { window: { __LP_TOEIC_VOCAB_CHUNKS: {} } };
loadGlobalScript("toeic/vocab/data/vocab_u_1.js", toeicSandbox);
const toeicRawU1 = toeicSandbox.window.__LP_TOEIC_VOCAB_CHUNKS[1] || [];

const hskSandbox = { window: {}, globalThis: null };
hskSandbox.globalThis = hskSandbox.window;
loadGlobalScript("hsk/vocab/vocab_data.js", hskSandbox);
loadGlobalScript("hsk/vocab/vocab_hsk3_modern.js", hskSandbox);
loadGlobalScript("hsk/vocab/vocab_examples_vi.js", hskSandbox);
const hskBaseRaw = hskSandbox.window.LP_HSK_VOCAB_DATA || [];
const hskModernRaw = hskSandbox.window.LP_HSK3_MODERN_VOCAB || [];
const hskExExtra = hskSandbox.window.LP_HSK_VOCAB_EX_EXTRA || {};
const hskExVi = hskSandbox.window.LP_HSK_VOCAB_EX_VI || {};

test("resolveMediaPath normalizes IELTS, TOEIC and cross-deck ../../ audio paths", () => {
  assert.equal(
    LPVocabStore.resolveMediaPath("media/uk_accommodate_1_mw1uppfj.mp3", "ielts_core", "../"),
    "../ielts/vocab/media/uk_accommodate_1_mw1uppfj.mp3"
  );
  assert.equal(
    LPVocabStore.resolveMediaPath("../../ielts/vocab/media/uk_pass_5134_mw1vuin3.mp3", "toeic_core", "../"),
    "../ielts/vocab/media/uk_pass_5134_mw1vuin3.mp3"
  );
  assert.equal(
    LPVocabStore.resolveMediaPath("media/us_sample.mp3", "toeic_core", "../"),
    "../toeic/vocab/media/us_sample.mp3"
  );
  assert.equal(
    LPVocabStore.resolveMediaPath("https://cdn.example.com/a.mp3", "ielts_core", "../"),
    "https://cdn.example.com/a.mp3"
  );
  assert.equal(LPVocabStore.resolveMediaPath("", "ielts_core", "../"), "");
});

test("normalizers handle real IELTS, TOEIC, HSK, HSK 3.0, Library and Custom records", () => {
  assert.ok(ieltsRaw.length >= 1800, "IELTS vocab_data loaded");
  const w0 = LPVocabStore.normalizeIeltsWord(ieltsRaw[0], { basePrefix: "../", collocationsMap: ieltsColloc });
  assert.equal(w0.id, "w_0");
  assert.equal(w0.deckId, "ielts_core");
  assert.equal(w0.lang, "en");
  assert.equal(w0.srsKey, "s4_vocab_srs_v1");
  assert.ok(w0.localUkAudio.startsWith("../ielts/vocab/media/"));
  assert.ok(w0.col.length > 0, "Collocations merged from sidecar");
  assert.equal("localImg" in w0, false, "Images omitted per Spec 01");

  const t1 = toeicRawU1.find(x => x.id === "toeic1_0001");
  const t8 = toeicRawU1.find(x => x.id === "toeic1_0008");
  const nt1 = LPVocabStore.normalizeToeicWord(t1, 1, { basePrefix: "../" });
  const nt8 = LPVocabStore.normalizeToeicWord(t8, 1, { basePrefix: "../" });
  assert.equal(nt1.srsKey, "lp_toeic_vocab_srs_v1");
  assert.equal(nt1.level, 1);
  assert.ok(nt1.books.includes("part1"));
  assert.equal(nt8.localUkAudio, "../ielts/vocab/media/uk_pass_5134_mw1vuin3.mp3");

  const h1 = LPVocabStore.normalizeHskWord(hskBaseRaw[0], { exExtraMap: hskExExtra, exViMap: hskExVi });
  const h3m = LPVocabStore.normalizeHskWord(hskModernRaw[0], { exExtraMap: hskExExtra, exViMap: hskExVi });
  assert.equal(h1.id, "hsk1_1");
  assert.equal(h1.lang, "zh");
  assert.equal(h1.srsKey, "lp_hsk_vocab_srs_v1");
  assert.ok(h1.pinyin.length > 0);
  assert.ok(h1.hanViet.length > 0);
  assert.equal(h3m.id, "hsk3m_001");
  assert.equal(h3m.level, "3m");
  assert.equal(h3m.source, "hsk3_modern");

  const libWords = LPVocabStore.normalizeLibraryWords({
    libw_ielts_ephemeral: {
      id: "libw_ielts_ephemeral",
      term: "ephemeral",
      lang: "en",
      targetCourse: "ielts",
      meaningVi: "ngắn ngủi, phù du",
      contextSentence: "Fame is ephemeral."
    },
    libw_hsk_5b664e60: {
      id: "libw_hsk_5b664e60",
      term: "学习",
      lang: "zh",
      targetCourse: "hsk",
      phonetic: "xué xí",
      meaningVi: "học tập"
    }
  });
  assert.equal(libWords.length, 2);
  const libEn = libWords.find(w => w.lang === "en");
  const libZh = libWords.find(w => w.lang === "zh");
  assert.equal(libEn.srsKey, "s4_vocab_srs_v1");
  assert.equal(libEn.deckId, "library_en");
  assert.equal(libZh.srsKey, "lp_hsk_vocab_srs_v1");
  assert.equal(libZh.deckId, "library_zh");

  const customWords = LPVocabStore.normalizeCustomWords({
    cw_1: { id: "cw_1", deckId: "my_en", lang: "en", term: "serendipity", meaningVi: "sự tình cờ may mắn", source: "manual" }
  }, "en");
  assert.equal(customWords.length, 1);
  assert.equal(customWords[0].srsKey, "lp_custom_vocab_srs_v1");
  assert.equal(customWords[0].deckId, "my_en");
});

test("normalizeSpeakingVocabData preserves deterministic sv_ IDs via SpeakingParser", () => {
  const miniSpeaking = {
    meta: { mediaBase: "./media/" },
    pronunciation: [],
    videos: [],
    part1: [{
      id: "p1_test",
      title: "1. Work & Study",
      topic: "Work & Study",
      quarter: "Q3/2026",
      questions: ["Do you enjoy your job?"],
      paragraphs: [{
        a: "media/p1_sample.mp3",
        s: [{
          t: "I was burning the midnight oil last week to hit a tight deadline.",
          v: [["burning the midnight oil", "thức khuya làm việc", 1]]
        }]
      }]
    }],
    part23: []
  };
  const out = LPVocabStore.normalizeSpeakingVocabData(miniSpeaking, {
    SpeakingParser,
    basePrefix: "../"
  });
  assert.ok(Array.isArray(out.lessons) && Array.isArray(out.words));
  assert.ok(out.words.length >= 1);
  assert.ok(out.words[0].id.startsWith("sv_"));
  assert.equal(out.words[0].srsKey, "lp_speaking_vocab_srs_v1");
});

test("SM-2 computeNextSrs & recordReview preserve legacy SRS keys and day logs", () => {
  const now = new Date(2026, 11, 21, 10, 0, 0).getTime();
  const storage = createMemoryStorage({
    s4_vocab_srs_v1: { w_999: { reps: 3, interval: 12, ease: 2.6, due: now + 999999 } },
    lp_toeic_vocab_srs_v1: { toeic1_0002: { reps: 1, interval: 1, ease: 2.5, due: now - 1000 } }
  });

  // Quality 0 -> reset reps, +1 lapse, 10-min due
  const q0 = LPVocabStore.computeNextSrs({ reps: 2, interval: 3, ease: 2.5 }, 0, { nowMs: now, noFuzz: true });
  assert.equal(q0.reps, 0);
  assert.equal(q0.lapses, 1);
  assert.equal(q0.due, now + 10 * 60 * 1000);
  assert.equal(q0.ease, 2.3);

  // Quality 1 -> hard cap <= 14 days
  const q1 = LPVocabStore.computeNextSrs({ reps: 5, interval: 40, ease: 2.5 }, 1, { nowMs: now, noFuzz: true });
  assert.equal(q1.interval, 14);
  assert.equal(q1.reps, 5);

  // Quality 2 -> rep 1=1, rep 2=3, rep 3=round(3*2.5)=8
  const r1 = LPVocabStore.computeNextSrs(null, 2, { nowMs: now, noFuzz: true });
  assert.equal(r1.interval, 1);
  const r2 = LPVocabStore.computeNextSrs(r1, 2, { nowMs: now, noFuzz: true });
  assert.equal(r2.interval, 3);
  const r3 = LPVocabStore.computeNextSrs(r2, 2, { nowMs: now, noFuzz: true });
  assert.equal(r3.interval, 8);

  // Quality 3 -> first rep interval=4, ease=2.65
  const e1 = LPVocabStore.computeNextSrs(null, 3, { nowMs: now, noFuzz: true });
  assert.equal(e1.interval, 4);
  assert.equal(e1.ease, 2.65);

  // recordReview writes back to each word's legacy key without clobbering siblings
  const wIelts = LPVocabStore.normalizeIeltsWord(ieltsRaw[0], { basePrefix: "../" });
  const wHsk = LPVocabStore.normalizeHskWord(hskBaseRaw[0]);
  LPVocabStore.recordReview(wIelts, 2, { nowMs: now, noFuzz: true, storage });
  LPVocabStore.recordReview(wHsk, 3, { nowMs: now, noFuzz: true, storage });

  const srsIelts = LPVocabStore.readSrsMap("s4_vocab_srs_v1", storage);
  assert.ok(srsIelts.w_999, "Sibling IELTS record preserved");
  assert.equal(srsIelts.w_0.interval, 1);
  assert.equal(srsIelts.w_0.reps, 1);

  const srsHsk = LPVocabStore.readSrsMap("lp_hsk_vocab_srs_v1", storage);
  assert.equal(srsHsk.hsk1_1.interval, 4);

  const daysIelts = LPVocabStore.readJson("s4_vocab_days_v2", {}, storage);
  assert.ok(daysIelts["2026-12-21"].includes("w_0"));
  const daysHsk = LPVocabStore.readJson("lp_hsk_vocab_days_v1", {}, storage);
  assert.ok(daysHsk["2026-12-21"].includes("hsk1_1"));
});

test("computeLanguageStats aggregates EN (incl. Listening/Reading) and ZH without double-counting library words", () => {
  const now = 1_700_000_000_000;
  const storage = createMemoryStorage({
    s4_vocab_srs_v1: {
      w_0: { reps: 2, interval: 3, due: now - 1000 }, // due
      w_1: { reps: 4, interval: 10, due: now + 86400000 }, // mastered
      libw_ielts_test: { reps: 1, interval: 1, due: now - 500 } // library EN due
    },
    lp_toeic_vocab_srs_v1: {
      toeic1_0001: { reps: 1, interval: 1, due: now - 100 } // due
    },
    lp_speaking_vocab_srs_v1: {
      sv_abc: { reps: 1, interval: 1, due: now + 100000 } // learned, not due
    },
    s4_listening_srs_v1: {
      lis_1: { reps: 2, interval: 3, due: now - 200 } // due
    },
    s4_reading_srs_v1: {
      read_1: { reps: 3, interval: 14, due: now + 100000 } // mastered
    },
    lp_hsk_vocab_srs_v1: {
      hsk1_1: { reps: 1, interval: 1, due: now - 500 }, // due
      libw_hsk_5b66: { reps: 2, interval: 7, due: now + 50000 } // library ZH
    },
    lp_library_vocab_v1: {
      libw_ielts_test: { id: "libw_ielts_test", term: "lucid", lang: "en", targetCourse: "ielts" },
      libw_hsk_5b66: { id: "libw_hsk_5b66", term: "学", lang: "zh", targetCourse: "hsk" }
    },
    lp_custom_vocab_v1: {
      cw_en: { id: "cw_en", deckId: "d1", lang: "en", term: "nuance", meaningVi: "sắc thái" },
      cw_zh: { id: "cw_zh", deckId: "d2", lang: "zh", term: "突破", meaningVi: "đột phá" }
    },
    lp_custom_vocab_srs_v1: {
      cw_en: { reps: 1, interval: 1, due: now - 50 },
      cw_zh: { reps: 1, interval: 1, due: now + 5000 }
    }
  });

  const en = LPVocabStore.computeLanguageStats("en", now, storage);
  assert.equal(en.byDeck.ielts_core.learned, 2); // w_0, w_1 (excludes libw_ielts_test)
  assert.equal(en.byDeck.library_en.learned, 1);
  assert.equal(en.byDeck.library_en.due, 1);
  assert.equal(en.learned, 8); // 2 ielts + 1 toeic + 1 sp + 1 lib + 1 lis + 1 read + 1 custom
  assert.equal(en.due, 5); // w_0, toeic1_0001, libw_ielts_test, lis_1, cw_en

  const zh = LPVocabStore.computeLanguageStats("zh", now, storage);
  assert.equal(zh.byDeck.hsk_core.learned, 1); // excludes libw_hsk_5b66
  assert.equal(zh.byDeck.library_zh.learned, 1);
  assert.equal(zh.learned, 3); // hsk1_1 + libw_hsk_5b66 + cw_zh
  assert.equal(zh.due, 1); // hsk1_1
});

test("buildStudyQueue merges multi-deck due words oldest-first and respects dailyNewLimit & reviewCap", () => {
  const now = new Date(2026, 11, 21, 10, 0, 0).getTime();
  const wA = LPVocabStore.normalizeIeltsWord(ieltsRaw[0]);
  const wB = LPVocabStore.normalizeToeicWord(toeicRawU1[0], 1);
  const wC = LPVocabStore.normalizeIeltsWord(ieltsRaw[1]);
  const wD = LPVocabStore.normalizeToeicWord(toeicRawU1[1], 1);
  const wE = LPVocabStore.normalizeIeltsWord(ieltsRaw[2]);

  const storage = createMemoryStorage({
    s4_vocab_srs_v1: {
      [wA.id]: { reps: 1, interval: 1, due: now - 1000, firstLearnedDate: "2026-12-21" },
      [wC.id]: { reps: 1, interval: 1, due: now - 5000 } // oldest due
    },
    lp_toeic_vocab_srs_v1: {
      [wB.id]: { reps: 1, interval: 1, due: now - 3000 }
    }
  });

  const dueQueue = LPVocabStore.buildStudyQueue([wA, wB, wC, wD, wE], { mode: "due", reviewCap: 10 }, now, storage);
  assert.deepEqual(dueQueue.map(w => w.id), [wC.id, wB.id, wA.id]);

  // dailyNewLimit=2, already learned 1 today (wA) => only 1 new word allowed
  const mixQueue = LPVocabStore.buildStudyQueue([wA, wB, wC, wD, wE], {
    mode: "mix",
    queueOrder: "due_first",
    dailyNewLimit: 2,
    reviewCap: 10
  }, now, storage);
  assert.deepEqual(mixQueue.map(w => w.id), [wC.id, wB.id, wA.id, wD.id]);

  const capped = LPVocabStore.buildStudyQueue([wA, wB, wC, wD, wE], { mode: "due", reviewCap: 2 }, now, storage);
  assert.equal(capped.length, 2);
});

test("unified EN & ZH words interoperate cleanly with LPVocabSynonyms", () => {
  const enPool = ieltsRaw.slice(0, 120).map(x => LPVocabStore.normalizeIeltsWord(x, { collocationsMap: ieltsColloc }));
  const zhPool = hskBaseRaw.slice(0, 120).map(x => LPVocabStore.normalizeHskWord(x));

  const enTarget = enPool[0];
  const enDists = LPVocabSynonyms.pickSafeDistractors(enTarget, enPool, 3, { lang: "en" });
  assert.equal(enDists.length, 3);
  assert.ok(enDists.every(w => w.id !== enTarget.id));

  const zhTarget = zhPool[0];
  const zhDists = LPVocabSynonyms.pickSafeDistractors(zhTarget, zhPool, 3, { lang: "zh", excludeSamePinyin: true });
  assert.equal(zhDists.length, 3);
  assert.ok(zhDists.every(w => w.id !== zhTarget.id));
});
