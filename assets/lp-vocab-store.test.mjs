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

test("searchWords matches keywords inside HTML-stripped examples", () => {
  const w1 = LPVocabStore.normalizeIeltsWord({
    id: "w_ex_1",
    word: "mitigate",
    defVi: "giảm nhẹ",
    examples: ["Planting trees helps <b>mitigate</b> coastal erosion."]
  });
  const w2 = LPVocabStore.normalizeIeltsWord({
    id: "w_ex_2",
    word: "resilient",
    defVi: "kiên cường",
    examples: ["Communities become more resilient."]
  });
  const hits = LPVocabStore.searchWords([w1, w2], "coastal erosion", 10);
  assert.deepEqual(hits.map(w => w.id), [w1.id]);
});

test("lapsed word (quality 0, reps 0, lapses 1) stays in due queue and is never reclassified as new", () => {
  const now = new Date(2026, 11, 21, 10, 0, 0).getTime();
  const wLapsed = LPVocabStore.normalizeIeltsWord(ieltsRaw[0]);
  const wFresh = LPVocabStore.normalizeIeltsWord(ieltsRaw[1]);

  const lapsedRec = LPVocabStore.computeNextSrs({ reps: 3, interval: 10, ease: 2.5 }, 0, { nowMs: now, noFuzz: true });
  assert.equal(lapsedRec.reps, 0);
  assert.equal(lapsedRec.lapses, 1);
  assert.equal(lapsedRec.due, now + 10 * 60 * 1000);

  const storage = createMemoryStorage({
    s4_vocab_srs_v1: { [wLapsed.id]: lapsedRec }
  });

  // Before 10-min due window: not due, and NOT in newList
  assert.equal(LPVocabStore.isLearnedRecord(lapsedRec), true);
  assert.equal(LPVocabStore.isDueRecord(lapsedRec, now + 1000), false);
  const newOnlyBefore = LPVocabStore.buildStudyQueue([wLapsed, wFresh], { mode: "new", dailyNewLimit: 10 }, now + 1000, storage);
  assert.deepEqual(newOnlyBefore.map(w => w.id), [wFresh.id]);

  // After 10-min due window: due=true, included in both due and mix even when dailyNewLimit=0
  const afterDue = now + 10 * 60 * 1000 + 1;
  assert.equal(LPVocabStore.isDueRecord(lapsedRec, afterDue), true);
  const dueAfter = LPVocabStore.buildStudyQueue([wLapsed, wFresh], { mode: "due", reviewCap: 10 }, afterDue, storage);
  assert.deepEqual(dueAfter.map(w => w.id), [wLapsed.id]);
  const mixNoNew = LPVocabStore.buildStudyQueue([wLapsed, wFresh], { mode: "mix", dailyNewLimit: 0, reviewCap: 10 }, afterDue, storage);
  assert.deepEqual(mixNoNew.map(w => w.id), [wLapsed.id]);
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

test("custom decks CRUD and extended languages (preset + custom-named)", () => {
  const storage = createMemoryStorage();

  // Preset language ja
  const jaRes = LPVocabStore.ensureCustomLanguage("ja", storage);
  assert.equal(jaRes.created, true);
  assert.equal(jaRes.lang.code, "ja");
  assert.equal(jaRes.lang.ttsLocale, "ja-JP");
  assert.equal(jaRes.lang.nativeName, "日本語");
  assert.ok(jaRes.deck.id.startsWith("cdeck_ja_"));

  // Calling again does not duplicate default deck
  const jaRes2 = LPVocabStore.ensureCustomLanguage("ja", storage);
  assert.equal(jaRes2.created, false);
  assert.equal(jaRes2.deck.id, jaRes.deck.id);

  // Custom-named language without explicit code
  const eoRes = LPVocabStore.ensureCustomLanguage({ name: "Tiếng Phần Lan", nativeName: "Suomi", ttsLocale: "fi-FI", accent: "#0ea5e9" }, storage);
  assert.equal(eoRes.created, true);
  assert.equal(eoRes.lang.ttsLocale, "fi-FI");

  const langs = LPVocabStore.getLanguages(storage);
  assert.ok(langs.some(l => l.id === "ja" && l.name === "Tiếng Nhật" && l.ttsLocale === "ja-JP"));
  assert.ok(langs.some(l => l.id === eoRes.lang.code && l.nativeName === "Suomi" && l.ttsLocale === "fi-FI"));
  assert.ok(langs.some(l => l.id === "en" && l.ttsLocale === "en-US"));
  assert.ok(langs.some(l => l.id === "zh" && l.ttsLocale === "zh-CN"));

  // Create / Update / Delete deck (with moveWordsToDeckId and full delete)
  const d1 = LPVocabStore.createCustomDeck({ lang: "en", name: "IELTS Reading Notes", color: "#10b981" }, storage);
  const d2 = LPVocabStore.createCustomDeck({ lang: "en", name: "Archive EN", color: "#64748b" }, storage);
  const updated = LPVocabStore.updateCustomDeck(d1.id, { name: "Reading Gold", color: "#059669" }, storage);
  assert.equal(updated.title, "Reading Gold");
  assert.equal(updated.accent, "#059669");

  const w1 = LPVocabStore.upsertCustomWord({ deckId: d1.id, lang: "en", term: "cogent", meaningVi: "thuyết phục" }, null, storage);
  const w2 = LPVocabStore.upsertCustomWord({ deckId: d1.id, lang: "en", term: "lucid", meaningVi: "rõ ràng" }, null, storage);
  LPVocabStore.recordReview(w1.word, 2, { storage, noFuzz: true });

  // Move words from d1 to d2
  const mv = LPVocabStore.deleteCustomDeck(d1.id, { moveWordsToDeckId: d2.id }, storage);
  assert.equal(mv.ok, true);
  assert.equal(mv.movedWordCount, 2);
  assert.equal(LPVocabStore.getCustomDecks("en", storage).length, 1);
  assert.equal(LPVocabStore.computeDeckStats(d2.id, Date.now(), storage).totalCatalog, 2);

  // Full delete d2 removes custom words and their non-linked SRS
  const del = LPVocabStore.deleteCustomDeck(d2.id, {}, storage);
  assert.equal(del.ok, true);
  assert.equal(del.removedWordCount, 2);
  assert.equal(Object.keys(LPVocabStore.readCustomVocabMap(storage)).length, 0);
  assert.equal(LPVocabStore.readSrsMap("lp_custom_vocab_srs_v1", storage)[w1.word.id], undefined);
  assert.equal(LPVocabStore.readSrsMap("lp_custom_vocab_srs_v1", storage)[w2.word.id], undefined);

  // Empty deck still infers lang correctly
  const jaEmpty = LPVocabStore.computeDeckStats(jaRes.deck.id, Date.now(), storage);
  assert.equal(jaEmpty.lang, "ja");
  assert.equal(jaEmpty.totalCatalog, 0);
});

test("custom words CRUD, mergeEmptyOnly, batch upsert, and delete safety", () => {
  const storage = createMemoryStorage({
    s4_vocab_srs_v1: { w_0: { reps: 2, interval: 3, due: 1_700_000_000_000 } }
  });
  const deck = LPVocabStore.createCustomDeck({ lang: "en", name: "My Vocab" }, storage);

  const created = LPVocabStore.upsertCustomWord({
    deckId: deck.id,
    lang: "en",
    term: "ephemeral",
    meaningVi: "ngắn ngủi",
    source: "manual"
  }, null, storage);
  assert.equal(created.created, true);
  assert.equal(created.word.defVi, "ngắn ngủi");

  // mergeEmptyOnly fills empty fields without overwriting user's meaningVi
  const merged = LPVocabStore.upsertCustomWord({
    id: created.word.id,
    deckId: deck.id,
    lang: "en",
    term: "ephemeral",
    meaningVi: "phù du (should not overwrite)",
    phonetic: "/ɪˈfem.ər.əl/",
    pos: "adj",
    example: "Fame is ephemeral.",
    aiFields: ["phonetic", "pos", "example"]
  }, { mergeEmptyOnly: true }, storage);
  assert.equal(merged.updated, true);
  assert.equal(merged.word.defVi, "ngắn ngủi");
  assert.equal(merged.word.ipa, "/ɪˈfem.ər.əl/");
  assert.equal(merged.word.pos, "adj");
  assert.deepEqual(merged.word.aiFields, ["phonetic", "pos", "example"]);

  // Batch upsert supports add, merge, skip in one pass
  const batch = LPVocabStore.upsertCustomWordsBatch([
    { term: "ubiquitous", meaningVi: "có mặt khắp nơi" },
    { term: "ephemeral", importAction: "merge", existingId: created.word.id, meaningEn: "lasting for a very short time", aiFields: ["meaningEn"] },
    { term: "skipme", selected: false }
  ], { deckId: deck.id, lang: "en" }, storage);
  assert.equal(batch.added, 1);
  assert.equal(batch.merged, 1);
  assert.equal(batch.skipped, 1);

  // Linked word deletion MUST NOT delete built-in SRS record
  const linked = LPVocabStore.upsertCustomWord({
    deckId: deck.id,
    lang: "en",
    term: "abandon",
    meaningVi: "từ bỏ",
    linkedRef: { deckId: "ielts_core", wordId: "w_0", srsKey: "s4_vocab_srs_v1", daysKey: "s4_vocab_days_v2" }
  }, null, storage);
  assert.equal(LPVocabStore.deleteCustomWord(linked.word.id, storage), true);
  assert.ok(LPVocabStore.readSrsMap("s4_vocab_srs_v1", storage).w_0, "Built-in SRS record preserved");
});

test("linkedRef shares SRS target, avoids double-counting stats, and deduplicates study queue", () => {
  const now = new Date(2026, 11, 21, 10, 0, 0).getTime();
  const storage = createMemoryStorage();
  const wIelts = LPVocabStore.normalizeIeltsWord(ieltsRaw[0], { basePrefix: "../" });
  const wHsk = LPVocabStore.normalizeHskWord(hskBaseRaw[0]);
  const deckEn = LPVocabStore.createCustomDeck({ lang: "en", name: "Notes EN" }, storage);
  const deckZh = LPVocabStore.createCustomDeck({ lang: "zh", name: "Notes ZH" }, storage);

  const cwEn = LPVocabStore.upsertCustomWord({
    deckId: deckEn.id,
    lang: "en",
    term: wIelts.word,
    meaningVi: wIelts.defVi,
    linkedRef: { deckId: "ielts_core", wordId: wIelts.id, srsKey: wIelts.srsKey, daysKey: wIelts.daysKey }
  }, null, storage).word;

  const cwZh = LPVocabStore.upsertCustomWord({
    deckId: deckZh.id,
    lang: "zh",
    term: wHsk.word,
    meaningVi: wHsk.defVi,
    linkedRef: { deckId: "hsk_core", wordId: wHsk.id, srsKey: wHsk.srsKey, daysKey: wHsk.daysKey }
  }, null, storage).word;

  // Reviewing custom linked word writes directly to built-in SRS keys & day logs
  LPVocabStore.recordReview(cwEn, 2, { nowMs: now, noFuzz: true, storage });
  LPVocabStore.recordReview(cwZh, 3, { nowMs: now, noFuzz: true, storage });

  assert.equal(LPVocabStore.getWordSrs(wIelts, storage).reps, 1);
  assert.equal(LPVocabStore.getWordSrs(cwEn, storage).reps, 1);
  assert.equal(LPVocabStore.readSrsMap("lp_custom_vocab_srs_v1", storage)[cwEn.id], undefined);
  assert.ok(LPVocabStore.readJson("s4_vocab_days_v2", {}, storage)["2026-12-21"].includes(wIelts.id));
  assert.equal(LPVocabStore.readSrsMap("lp_hsk_vocab_srs_v1", storage)[wHsk.id].interval, 4);

  // setWordIgnored updates linked target too
  LPVocabStore.setWordIgnored(cwZh, true, { nowMs: now, storage });
  assert.equal(LPVocabStore.getWordSrs(wHsk, storage).ignored, true);

  // Deck stats of custom deck reflects linked card's SRS
  const dEnStats = LPVocabStore.computeDeckStats(deckEn.id, now + 86400000 * 2, storage);
  assert.equal(dEnStats.totalCatalog, 1);
  assert.equal(dEnStats.learned, 1);
  assert.equal(dEnStats.due, 1);
  assert.equal(dEnStats.linkedCount, 1);

  // Language stats does NOT double-count linked cards
  const enLangStats = LPVocabStore.computeLanguageStats("en", now + 86400000 * 2, storage);
  assert.equal(enLangStats.byDeck.ielts_core.learned, 1);
  assert.equal(enLangStats.byDeck.custom.learned, 0);
  assert.equal(enLangStats.byDeck.custom.linkedCount, 1);
  assert.equal(enLangStats.learned, 1);

  // buildStudyQueue deduplicates linked card vs built-in original and prefers built-in original
  const q = LPVocabStore.buildStudyQueue([cwEn, wIelts], { mode: "all", reviewCap: 10 }, now, storage);
  assert.equal(q.length, 1);
  assert.equal(q[0].id, wIelts.id);
});

test("findDuplicatesForImport detects batch_dup, same_deck, builtin_match, other_custom, and new", () => {
  const storage = createMemoryStorage();
  const deckA = LPVocabStore.createCustomDeck({ lang: "en", name: "Deck A" }, storage);
  const deckB = LPVocabStore.createCustomDeck({ lang: "en", name: "Deck B" }, storage);
  LPVocabStore.upsertCustomWord({ deckId: deckA.id, lang: "en", term: "serendipity", meaningVi: "tình cờ may mắn" }, null, storage);
  LPVocabStore.upsertCustomWord({ deckId: deckB.id, lang: "en", term: "wanderlust", meaningVi: "đam mê xê dịch" }, null, storage);

  const builtInSample = [LPVocabStore.normalizeIeltsWord(ieltsRaw[0], { basePrefix: "../" })];
  const biTerm = builtInSample[0].word;

  const out = LPVocabStore.findDuplicatesForImport([
    { term: "Serendipity", meaningVi: "trùng trong bộ" },
    { term: biTerm, meaningVi: "" },
    { term: "wanderlust", meaningVi: "từ bộ khác" },
    { term: "brandnewterm", meaningVi: "từ mới" },
    { term: "brandnewterm", meaningVi: "lặp trong lô" }
  ], { deckId: deckA.id, lang: "en", builtInWords: builtInSample }, storage);

  assert.equal(out[0].dupStatus, "same_deck");
  assert.equal(out[0].selected, false);
  assert.equal(out[1].dupStatus, "builtin_match");
  assert.equal(out[1].selected, true);
  assert.equal(out[1].linkedRef.wordId, builtInSample[0].id);
  assert.equal(out[1].localUkAudio, builtInSample[0].localUkAudio);
  assert.ok(out[1].meaningVi.length > 0, "Empty meaningVi filled from built-in");
  assert.equal(out[2].dupStatus, "other_custom");
  assert.equal(out[2].selected, true);
  assert.equal(out[3].dupStatus, "new");
  assert.equal(out[3].selected, true);
  assert.equal(out[4].dupStatus, "batch_dup");
  assert.equal(out[4].selected, false);
});

test("parseBulkVocabText and exportCustomDeckCsv handle freeform, TSV, bare words, and RFC4180 round-trip", () => {
  // Freeform numbered + pos + ipa + hyphen
  const free = LPVocabStore.parseBulkVocabText([
    "# Comment line",
    "1. serendipity (n) /ˌser.ənˈdɪp.ə.ti/ - sự tình cờ may mắn",
    "2) ephemeral\t/ɪˈfem.ər.əl/\tngắn ngủi, phù du\tFame is ephemeral.",
    "well-being - hạnh phúc, sự an lành",
    "resilient"
  ].join("\n"), { lang: "en" });

  assert.equal(free.length, 4);
  assert.equal(free[0].term, "serendipity");
  assert.equal(free[0].pos, "n");
  assert.equal(free[0].phonetic, "/ˌser.ənˈdɪp.ə.ti/");
  assert.equal(free[0].meaningVi, "sự tình cờ may mắn");
  assert.equal(free[1].term, "ephemeral");
  assert.equal(free[1].phonetic, "/ɪˈfem.ər.əl/");
  assert.equal(free[1].meaningVi, "ngắn ngủi, phù du");
  assert.equal(free[1].example, "Fame is ephemeral.");
  assert.equal(free[2].term, "well-being");
  assert.equal(free[2].meaningVi, "hạnh phúc, sự an lành");
  assert.equal(free[3].term, "resilient");
  assert.equal(free[3].meaningVi, "");

  // RFC 4180 CSV round-trip with Vietnamese, Hanzi, commas and double quotes
  const sampleWords = [
    {
      term: "mitigate",
      phonetic: "/ˈmɪt.ɪ.ɡeɪt/",
      pos: "v",
      meaningVi: "giảm nhẹ, \"làm dịu\"",
      meaningEn: "make less severe, serious, or painful",
      example: "Trees help mitigate, not eliminate, urban heat.",
      exampleVi: "Cây xanh giúp giảm nhẹ, chứ không xóa bỏ, nhiệt đô thị.",
      note: "Hay đi với risk / impact",
      topic: "Environment"
    },
    {
      term: "突破",
      phonetic: "tū pò",
      pos: "v",
      meaningVi: "đột phá, vượt qua",
      trad: "突破",
      hanViet: "đột phá",
      example: "我们需要突破这个瓶颈。",
      exampleVi: "Chúng ta cần đột phá nút thắt này."
    }
  ];
  const csv = LPVocabStore.exportCustomDeckCsv(sampleWords);
  assert.ok(csv.startsWith("\uFEFFterm,phonetic,pos,meaning_vi"));
  const parsed = LPVocabStore.parseBulkVocabText(csv);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].meaningVi, "giảm nhẹ, \"làm dịu\"");
  assert.equal(parsed[0].example, "Trees help mitigate, not eliminate, urban heat.");
  assert.equal(parsed[1].term, "突破");
  assert.equal(parsed[1].hanViet, "đột phá");
  assert.equal(parsed[1].lang, "zh");
});

test("computeLanguageStats includes ignored, ignores unreviewed library seeds, and isolates dailyNewLimit per custom lang", () => {
  const now = new Date(2026, 11, 31, 10, 0, 0).getTime();
  const today = LPVocabStore.getTodayStr(now);
  const storage = createMemoryStorage({
    s4_vocab_srs_v1: {
      w_0: { reps: 2, interval: 7, ease: 2.5, due: now + 86400000, lastReview: now },
      w_1: { ignored: true },
      libw_ielts_seeded: { reps: 0, interval: 0, ease: 2.5, due: now - 1000, lapses: 0, source: "library" }
    },
    lp_library_vocab_v1: {
      libw_ielts_seeded: { id: "libw_ielts_seeded", term: "seeded", lang: "en", targetCourse: "ielts" }
    },
    lp_custom_vocab_v1: {
      cw_ja_1: { id: "cw_ja_1", deckId: "cdeck_ja", lang: "ja", term: "食べる", meaningVi: "ăn" },
      cw_ko_1: { id: "cw_ko_1", deckId: "cdeck_ko", lang: "ko", term: "먹다", meaningVi: "ăn" }
    },
    lp_custom_vocab_srs_v1: {
      cw_ja_1: { reps: 1, interval: 1, ease: 2.5, due: now + 86400000, lastReview: now, firstLearnedDate: today }
    }
  });

  // Unreviewed legacy library seed is NOT learned
  assert.equal(LPVocabStore.isLearnedRecord({ reps: 0, interval: 0, due: now, lapses: 0, source: "library" }), false);

  const enStat = LPVocabStore.computeLanguageStats("en", now, storage);
  assert.equal(enStat.ignored, 1);
  assert.equal(enStat.learned, 1);

  // Japanese custom word learned today does NOT consume Korean dailyNewLimit
  assert.equal(LPVocabStore.countNewLearnedToday(["lp_custom_vocab_srs_v1"], now, storage, { lang: "ja" }), 1);
  assert.equal(LPVocabStore.countNewLearnedToday(["lp_custom_vocab_srs_v1"], now, storage, { lang: "ko" }), 0);

  const koWords = LPVocabStore.normalizeCustomWords(LPVocabStore.readCustomVocabMap(storage), "ko");
  const koQueue = LPVocabStore.buildStudyQueue(koWords, { mode: "new", lang: "ko", dailyNewLimit: 1 }, now, storage);
  assert.deepEqual(koQueue.map(w => w.id), ["cw_ko_1"]);
});
