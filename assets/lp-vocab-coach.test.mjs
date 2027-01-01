import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function makeStorage(seed = {}) {
  const store = new Map();
  for (const [k, v] of Object.entries(seed)) {
    store.set(k, typeof v === "string" ? v : JSON.stringify(v));
  }
  return {
    getItem(k) { return store.has(k) ? store.get(k) : null; },
    setItem(k, v) { store.set(k, String(v)); },
    removeItem(k) { store.delete(k); },
    _raw: store
  };
}

function loadScriptInSandbox(relPath, extraGlobals = {}) {
  const code = fs.readFileSync(path.join(__dirname, relPath), "utf8");
  const sandbox = {
    window: null,
    self: null,
    globalThis: null,
    CustomEvent: function CustomEvent(name, init) { this.type = name; this.detail = init && init.detail; },
    dispatchEvent: () => {},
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
    ...extraGlobals
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(code, sandbox, { filename: relPath });
  return sandbox;
}

test("LPVocabCollector.saveWord stores pinyin as phonetic and does not pre-seed SRS as learned/due", () => {
  const localStorage = makeStorage();
  const sb = loadScriptInSandbox("./lp-vocab-collector.js", { localStorage });
  const entry = sb.LPVocabCollector.saveWord({
    term: "突破",
    pinyin: "tū pò",
    meaningVi: "đột phá",
    targetCourse: "hsk"
  });
  assert.ok(entry && entry.id.startsWith("libw_hsk_"));
  assert.equal(entry.phonetic, "tū pò");
  // SRS map must NOT be pre-seeded with reps=0/due=now on harvest
  assert.equal(localStorage.getItem("lp_hsk_vocab_srs_v1"), null);

  const toeicEntry = sb.LPVocabCollector.saveWord({
    term: "reimburse",
    phonetic: "/ˌriː.ɪmˈbɜːs/",
    meaningVi: "hoàn trả",
    bookCourse: "toeic"
  });
  assert.equal(toeicEntry.targetCourse, "toeic");
  assert.equal(localStorage.getItem("lp_toeic_vocab_srs_v1"), null);
});

test("LPAICoach preserves targetCourse, boosts TOEIC SRS in lp_toeic_vocab_srs_v1, and counts lapsed HSK due words", async () => {
  const now = Date.now();
  const localStorage = makeStorage({
    lp_library_vocab_v1: {
      libw_toeic_reimburse: {
        id: "libw_toeic_reimburse",
        term: "reimburse",
        lang: "en",
        targetCourse: "toeic",
        meaningVi: "hoàn trả",
        savedAt: now
      }
    },
    lp_hsk_vocab_srs_v1: {
      hsk_lapsed_1: { reps: 0, lapses: 1, interval: 0, ease: 2.3, due: now - 5000, lastReview: now - 10000 }
    }
  });
  const sb = loadScriptInSandbox("./lp-ai-coach.js", {
    localStorage,
    LPAIVerifier: {
      buildDeterministicWritingReport: () => ({
        notRated: false,
        overallBand: 6.5,
        metrics: { wordCount: 40 },
        verification: { groundingRatePct: 100 }
      })
    }
  });
  const profile = sb.LPAICoach.analyzeLearnerProfile();
  assert.equal(profile.srsDueByCourse.hsk, 1);

  const target = profile.targets.en.find(t => t.id === "libw_toeic_reimburse");
  assert.ok(target, "TOEIC harvested word should be selected");
  assert.equal(target.targetCourse, "toeic");

  const res = await sb.LPAICoach.evaluateMicroDrill({
    lang: "en",
    mode: "write",
    targetWords: [target],
    text: "The finance team will reimburse every staff member for approved travel costs quickly.",
    useHybridAi: false
  });
  assert.equal(res.boostedSrs, 1);

  const toeicSrs = JSON.parse(localStorage.getItem("lp_toeic_vocab_srs_v1") || "{}");
  const ieltsSrs = JSON.parse(localStorage.getItem("s4_vocab_srs_v1") || "{}");
  assert.equal(toeicSrs.libw_toeic_reimburse?.reps, 1);
  assert.equal(ieltsSrs.libw_toeic_reimburse, undefined);
});
