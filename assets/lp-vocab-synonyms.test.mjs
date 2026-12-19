import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, "..");
const syn = require(path.join(ROOT, "assets", "lp-vocab-synonyms.js"));

function loadWindowData(relPath) {
  const code = fs.readFileSync(path.join(ROOT, relPath), "utf8");
  const sb = { window: {} };
  vm.runInNewContext(code, sb, { filename: relPath });
  return sb.window;
}

const ieltsWin = loadWindowData("ielts/vocab/vocab_data.js");
const collocWin = loadWindowData("ielts/vocab/vocab_collocations.js");
const hskWin = loadWindowData("hsk/vocab/vocab_data.js");
const toeicWin = loadWindowData("toeic/vocab/data/vocab_u_1.js");

const IELTS_VOCAB = ieltsWin.STUDY4_VOCAB_DATA || [];
const COLLOC_MAP = collocWin.LINGUAPATH_VOCAB_COLLOCATIONS || {};
const HSK_VOCAB = hskWin.LP_HSK_VOCAB_DATA || [];
const TOEIC_U1 = Object.values(toeicWin.__LP_TOEIC_VOCAB_CHUNKS || {}).flat();

const byWord = (list, w) => list.find(x => String(x.word || "").toLowerCase() === String(w).toLowerCase());
const byExactWord = (list, w) => list.find(x => x.word === w);

test("narrate / recount / relate detected with AND without collocationsMap", () => {
  const narrate = byWord(IELTS_VOCAB, "narrate");
  const recount = byWord(IELTS_VOCAB, "recount");
  const relate = byWord(IELTS_VOCAB, "relate");
  assert.ok(narrate && recount && relate, "expected narrate/recount/relate in IELTS vocab");

  // Without collocationsMap (lazy-load not yet completed)
  assert.equal(syn.areConfusable(narrate, relate).confusable, true);
  assert.equal(syn.areConfusable(narrate, recount).confusable, true);
  assert.equal(syn.areConfusable(recount, relate).confusable, true);

  // With collocationsMap
  const opts = { collocationsMap: COLLOC_MAP };
  assert.equal(syn.areConfusable(narrate, relate, opts).confusable, true);
  assert.equal(syn.areConfusable(narrate, recount, opts).confusable, true);
  assert.equal(syn.areConfusable(recount, relate, opts).confusable, true);
});

test("distinct words are NOT falsely flagged as confusable", () => {
  const accommodate = byWord(IELTS_VOCAB, "accommodate");
  const adolescence = byWord(IELTS_VOCAB, "adolescence");
  assert.ok(accommodate && adolescence);
  assert.equal(syn.areConfusable(accommodate, adolescence, { collocationsMap: COLLOC_MAP }).confusable, false);

  const economic = { id: "t1", word: "economic", pos: "(adj)", defVi: "thuộc về kinh tế, nền kinh tế" };
  const economical = { id: "t2", word: "economical", pos: "(adj)", defVi: "tiết kiệm, ít tốn kém (chi phí, nhiên liệu)" };
  assert.equal(syn.areConfusable(economic, economical).confusable, false);
});

test("pickSafeDistractors blocks synonyms & inter-distractor collisions (200 trials each)", () => {
  const targets = [
    { list: IELTS_VOCAB, word: "narrate", opts: { collocationsMap: COLLOC_MAP } },
    { list: IELTS_VOCAB, word: "recount", opts: { collocationsMap: COLLOC_MAP } },
    { list: IELTS_VOCAB, word: "relate", opts: { collocationsMap: COLLOC_MAP } },
    { list: IELTS_VOCAB, word: "clear-cut", opts: { collocationsMap: COLLOC_MAP } },
    { list: IELTS_VOCAB, word: "explicit", opts: { collocationsMap: COLLOC_MAP } },
    { list: HSK_VOCAB, word: "孩子", opts: { exact: true } },
    { list: HSK_VOCAB, word: "儿童", opts: { exact: true } },
    { list: HSK_VOCAB, word: "是", opts: { exact: true, excludeSamePinyin: true } }
  ];

  for (const t of targets) {
    const item = t.opts.exact ? byExactWord(t.list, t.word) : byWord(t.list, t.word);
    assert.ok(item, `target ${t.word} must exist`);
    for (let r = 0; r < 200; r++) {
      const ds = syn.pickSafeDistractors(item, t.list, 3, t.opts);
      assert.equal(ds.length, 3, `${t.word} trial ${r} should return 3 distractors`);
      for (let i = 0; i < ds.length; i++) {
        assert.equal(
          syn.areConfusable(item, ds[i], t.opts).confusable,
          false,
          `${t.word} leaked confusable distractor ${ds[i].word}`
        );
        if (t.opts.excludeSamePinyin) {
          assert.notEqual(syn.normPinyin(item.pinyin), syn.normPinyin(ds[i].pinyin));
        }
        for (let j = i + 1; j < ds.length; j++) {
          assert.equal(
            syn.areConfusable(ds[i], ds[j], t.opts).confusable,
            false,
            `${t.word} had colliding distractors ${ds[i].word} & ${ds[j].word}`
          );
        }
      }
    }
  }
});

test("pickSafeMatchBatch separates synonyms when possible and disambiguates/aliases when forced", () => {
  const narrate = byWord(IELTS_VOCAB, "narrate");
  const recount = byWord(IELTS_VOCAB, "recount");
  const relate = byWord(IELTS_VOCAB, "relate");
  const extras = IELTS_VOCAB.filter(w =>
    !["narrate", "recount", "relate"].includes(String(w.word || "").toLowerCase())
  ).slice(0, 12);

  // Enough unrelated words => separated into clean board
  const cleanQueue = [narrate, recount, relate, ...extras];
  const cleanBatch = syn.pickSafeMatchBatch(cleanQueue, 6, { collocationsMap: COLLOC_MAP, lang: "en" });
  assert.equal(cleanBatch.items.length, 6);
  assert.equal(cleanBatch.hasCollisions, false);
  const cleanWords = cleanBatch.items.map(x => x.word.toLowerCase());
  const storyCount = cleanWords.filter(w => ["narrate", "recount", "relate"].includes(w)).length;
  assert.equal(storyCount, 1, "only 1 of narrate/recount/relate should appear in clean board");

  // Forced end-of-lesson collision => cues emitted
  const forcedBatch = syn.pickSafeMatchBatch([narrate, recount, relate, extras[0]], 6, {
    collocationsMap: COLLOC_MAP,
    lang: "en"
  });
  assert.equal(forcedBatch.hasCollisions, true);
  assert.ok(forcedBatch.cuesById[narrate.id], "narrate cue must exist");
  assert.ok(forcedBatch.cuesById[recount.id], "recount cue must exist");
  assert.ok(forcedBatch.cuesById[relate.id], "relate cue must exist");
  assert.notEqual(forcedBatch.defKeyById[narrate.id], forcedBatch.defKeyById[relate.id]);

  // Identical definitions with NO distinguishing gloss/colloc/pos => identical defKey allows cross-match
  const twinA = { id: "tw1", word: "alpha", pos: "(v)", defVi: "Thuật lại chuyện." };
  const twinB = { id: "tw2", word: "abate", pos: "(v)", defVi: "Thuật lại chuyện." };
  const twinBatch = syn.pickSafeMatchBatch([twinA, twinB], 6, { lang: "en" });
  assert.equal(twinBatch.hasCollisions, true);
  // Both start with 'a' and length 5 => fallback cue identical => defKey matches so board never deadlocks
  assert.equal(twinBatch.defKeyById[twinA.id], twinBatch.defKeyById[twinB.id]);

  // HSK forced collision uses Hán-Việt cue
  const childA = byExactWord(HSK_VOCAB, "孩子");
  const childB = byExactWord(HSK_VOCAB, "儿童");
  assert.ok(childA && childB);
  const hskForced = syn.pickSafeMatchBatch([childA, childB], 6, { lang: "zh" });
  assert.equal(hskForced.hasCollisions, true);
  assert.ok(hskForced.cuesById[childA.id] && hskForced.cuesById[childB.id]);
  assert.notEqual(hskForced.defKeyById[childA.id], hskForced.defKeyById[childB.id]);

  // Truncation respects word boundaries (no mid-word slice)
  const longWord = { id: "lw1", word: "appreciate", pos: "(v)", defVi: "Biết thưởng thức, trân trọng và hiểu rõ giá trị thực sự của một điều gì đó" };
  const longBatch = syn.pickSafeMatchBatch([longWord], 6, { lang: "en", maxDefLen: 36 });
  assert.match(longBatch.displayDefById[longWord.id], /…$/);
  assert.equal(longBatch.displayDefById[longWord.id].endsWith("gi…"), false);
  assert.equal(longBatch.displayDefById[longWord.id], "Biết thưởng thức, trân trọng và…");
});

test("checkClozeSynonym detects English inflections and HSK Hanzi/Pinyin synonyms", () => {
  const narrate = byWord(IELTS_VOCAB, "narrate");
  for (const ans of ["recount", "recounted", "relate", "relating"]) {
    const res = syn.checkClozeSynonym(ans, narrate, IELTS_VOCAB, { collocationsMap: COLLOC_MAP, lang: "en" });
    assert.equal(res.isSynonym, true, `expected ${ans} to match as synonym of narrate`);
    assert.match(res.hintText, /n…/);
    assert.match(res.hintText, /7 ký tự/);
  }
  const wrong = syn.checkClozeSynonym("achieve", narrate, IELTS_VOCAB, { collocationsMap: COLLOC_MAP, lang: "en" });
  assert.equal(wrong.isSynonym, false);

  const childA = byExactWord(HSK_VOCAB, "孩子");
  const zhHit = syn.checkClozeSynonym("儿童", childA, HSK_VOCAB, { lang: "zh" });
  assert.equal(zhHit.isSynonym, true);
  assert.equal(zhHit.matchedWord, "儿童");

  const pyHit = syn.checkClozeSynonym("ertong", childA, HSK_VOCAB, { lang: "zh" });
  assert.equal(pyHit.isSynonym, true);
  assert.equal(pyHit.matchedWord, "儿童");

  const zhMiss = syn.checkClozeSynonym("苹果", childA, HSK_VOCAB, { lang: "zh" });
  assert.equal(zhMiss.isSynonym, false);
});

test("findSynonymsInPool & renderContrastBoxHtml work, escape HTML, and return empty when unique", () => {
  const narrate = byWord(IELTS_VOCAB, "narrate");
  const peers = syn.findSynonymsInPool(narrate, IELTS_VOCAB, { collocationsMap: COLLOC_MAP });
  const peerWords = peers.map(p => p.item.word.toLowerCase());
  assert.ok(peerWords.includes("recount"), "peers should include recount");
  assert.ok(peerWords.includes("relate"), "peers should include relate");

  const html = syn.renderContrastBoxHtml(narrate, IELTS_VOCAB, {
    collocationsMap: COLLOC_MAP,
    course: "ielts",
    compact: true,
    showHoldBtn: true,
    holdCallbackExpr: "holdQuizAdvance(event,this)",
    continueCallbackExpr: "resumeQuizAdvance()",
    enableDictTrigger: true
  });
  assert.match(html, /lp-syn-box/);
  assert.match(html, /Giữ xem/);
  assert.match(html, /narrate/);
  assert.match(html, /recount/);
  assert.match(html, /relate/);
  assert.match(html, /<svg/);
  // No raw emoji characters
  assert.equal(/[\u{1F300}-\u{1FAFF}]/u.test(html), false, "contrast box must contain zero emoji");

  // Unique word => empty string
  const solo = { id: "solo1", word: "zxqvkj", pos: "(n)", defVi: "Khái niệm giả định không trùng nghĩa zxqvkj." };
  assert.equal(syn.renderContrastBoxHtml(solo, [solo, narrate]), "");

  // XSS escaping
  const xssA = { id: "x1", word: "<img src=x onerror=alert(1)>", pos: "(v)", defVi: "Thuật thử <script>alert(1)</script>" };
  const xssB = { id: "x2", word: "safepeer", pos: "(v)", defVi: "Thuật thử <script>alert(1)</script>" };
  const xssHtml = syn.renderContrastBoxHtml(xssA, [xssA, xssB]);
  assert.equal(xssHtml.includes("<script>"), false);
  assert.equal(xssHtml.includes("<img "), false);
  assert.ok(xssHtml.includes("&lt;script&gt;"));
});

test("TOEIC vocab u1 loads and pickSafeDistractors stays fast & clean", () => {
  assert.ok(TOEIC_U1.length > 50, "expected real TOEIC u1 entries");
  const sample = TOEIC_U1[0];
  for (let r = 0; r < 100; r++) {
    const ds = syn.pickSafeDistractors(sample, TOEIC_U1, 3, {});
    assert.equal(ds.length, 3);
    for (const d of ds) {
      assert.equal(syn.areConfusable(sample, d).confusable, false);
    }
  }
});
