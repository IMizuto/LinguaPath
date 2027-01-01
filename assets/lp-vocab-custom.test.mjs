import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const LPVocabStore = require("./lp-vocab-store.js");
const LPVocabCustom = require("./lp-vocab-custom.js");

test("enrichItemOffline fills only empty fields from built-in match and offline gloss", async () => {
  const builtInWords = [
    {
      id: "w_0",
      deckId: "ielts_core",
      lang: "en",
      srsKey: "s4_vocab_srs_v1",
      daysKey: "s4_vocab_days_v2",
      word: "abandon",
      ipa: "/əˈbæn.dən/",
      pos: "v",
      defVi: "từ bỏ, ruồng bỏ",
      defEn: "cease to support or look after",
      examples: ["They had to abandon the car.\nHọ phải bỏ lại chiếc xe."],
      localUkAudio: "../ielts/vocab/media/uk_abandon.mp3",
      localUsAudio: "../ielts/vocab/media/us_abandon.mp3"
    }
  ];

  // User already wrote custom meaningVi -> must NOT be overwritten
  const enriched = await LPVocabCustom.enrichItemOffline(
    { term: "Abandon", lang: "en", meaningVi: "rời bỏ (ghi chú riêng)" },
    { builtInWords }
  );
  assert.equal(enriched.meaningVi, "rời bỏ (ghi chú riêng)");
  assert.equal(enriched.phonetic, "/əˈbæn.dən/");
  assert.equal(enriched.pos, "v");
  assert.equal(enriched.example, "They had to abandon the car.");
  assert.equal(enriched.exampleVi, "Họ phải bỏ lại chiếc xe.");
  assert.equal(enriched.linkedRef.wordId, "w_0");
  assert.equal(enriched.localUkAudio, "../ielts/vocab/media/uk_abandon.mp3");
  assert.ok(enriched.enrichSources.includes("builtin"));

  // Offline gloss fallback for non-built-in word
  const glossed = await LPVocabCustom.enrichItemOffline(
    { term: "serendipity", lang: "en" },
    {
      offlineLookup: (term, lang) => {
        if (term === "serendipity" && lang === "en") {
          return { phonetic: "/ˌser.ənˈdɪp.ə.ti/", pos: "n", meaningVi: "sự tình cờ may mắn" };
        }
        return null;
      }
    }
  );
  assert.equal(glossed.phonetic, "/ˌser.ənˈdɪp.ə.ti/");
  assert.equal(glossed.meaningVi, "sự tình cờ may mắn");
  assert.ok(glossed.enrichSources.includes("s4dict"));

  // Free Dictionary API fallback (mocked fetchFn)
  const fdRes = await LPVocabCustom.enrichItemOffline(
    { term: "lucid", lang: "en" },
    {
      allowFreeDict: true,
      fetchFn: async () => ({
        ok: true,
        json: async () => ([{
          phonetic: "/ˈluː.sɪd/",
          meanings: [{
            partOfSpeech: "adjective",
            definitions: [{ definition: "expressed clearly; easy to understand", example: "a lucid explanation" }]
          }]
        }])
      })
    }
  );
  assert.equal(fdRes.phonetic, "/ˈluː.sɪd/");
  assert.equal(fdRes.pos, "adjective");
  assert.equal(fdRes.meaningEn, "expressed clearly; easy to understand");
  assert.equal(fdRes.example, "a lucid explanation");
  assert.ok(fdRes.enrichSources.includes("freedict"));
});

test("getMissingFields and needsAiEnrich adapt by language (en, zh, ja)", () => {
  const missEn = LPVocabCustom.getMissingFields({ term: "ephemeral", lang: "en", meaningVi: "ngắn ngủi" });
  assert.ok(missEn.includes("phonetic"));
  assert.ok(missEn.includes("meaningEn"));
  assert.equal(LPVocabCustom.needsAiEnrich({ term: "ephemeral", lang: "en", meaningVi: "ngắn ngủi" }), true);

  const fullZh = {
    term: "突破",
    lang: "zh",
    meaningVi: "đột phá",
    phonetic: "tū pò",
    pos: "v",
    example: "我们需要突破。",
    exampleVi: "Chúng ta cần đột phá.",
    hanViet: "đột phá"
  };
  assert.deepEqual(LPVocabCustom.getMissingFields(fullZh), []);
  assert.equal(LPVocabCustom.needsAiEnrich(fullZh), false);

  const missJa = LPVocabCustom.getMissingFields({ term: "食べる", lang: "ja" });
  assert.ok(missJa.includes("meaningVi"));
  assert.ok(missJa.includes("phonetic"));
  assert.equal(missJa.includes("hanViet"), false);
  assert.equal(missJa.includes("meaningEn"), false);
});

test("parseAiVocabResponse handles object, array, fenced markdown, prose wrapper, and trailing commas", () => {
  const cases = [
    '{"items":[{"term":"mitigate","phonetic":"/ˈmɪt.ɪ.ɡeɪt/","meaningVi":"giảm nhẹ"}]}',
    '[{"term":"mitigate","phonetic":"/ˈmɪt.ɪ.ɡeɪt/","meaningVi":"giảm nhẹ"}]',
    'Dưới đây là kết quả JSON:\n```json\n{"items":[{"term":"mitigate","meaningVi":"giảm nhẹ",},]}\n```\nChúc bạn học tốt!'
  ];
  for (const raw of cases) {
    const out = LPVocabCustom.parseAiVocabResponse(raw, "en");
    assert.equal(out.length, 1);
    assert.equal(out[0].term, "mitigate");
    assert.equal(out[0].meaningVi, "giảm nhẹ");
  }
});

test("enrichBatchWithAi batches calls, preserves user fields, tracks aiFields, and returns fallback when no AI", async () => {
  const input = [
    { term: "word1", lang: "en", meaningVi: "nghĩa tự nhập 1" },
    { term: "word2", lang: "en" },
    { term: "word3", lang: "en" }
  ];

  // Fallback when no AI key/proxy & no callLlm
  const emptyStorage = { getItem: () => null };
  const fb = await LPVocabCustom.enrichBatchWithAi(input, { lang: "en", storage: emptyStorage });
  assert.equal(fb.aiUsed, false);
  assert.equal(fb.needsFallback, true);
  assert.ok(fb.fallbackPrompt.includes("word1"));
  assert.ok(fb.fallbackPrompt.includes("word3"));

  // Batched AI with batchSize=2 -> expects 2 calls
  const calls = [];
  const res = await LPVocabCustom.enrichBatchWithAi(input, {
    lang: "en",
    batchSize: 2,
    skipOffline: true,
    callLlm: async (params) => {
      calls.push(params);
      assert.equal(params.action, "vocab_enrich");
      if (params.userPrompt.includes("word1")) {
        return {
          rawText: JSON.stringify({
            items: [
              { term: "word1", meaningVi: "AI overwrite attempt", phonetic: "/w1/", example: "Ex 1.", exampleVi: "Ví dụ 1." },
              { term: "word2", meaningVi: "nghĩa AI 2", phonetic: "/w2/", example: "Ex 2.", exampleVi: "Ví dụ 2." }
            ]
          })
        };
      }
      return {
        rawText: JSON.stringify({
          items: [
            { term: "word3", meaningVi: "nghĩa AI 3", phonetic: "/w3/", example: "Ex 3.", exampleVi: "Ví dụ 3." }
          ]
        })
      };
    }
  });

  assert.equal(calls.length, 2);
  assert.equal(res.aiUsed, true);
  assert.equal(res.enrichedCount, 3);
  assert.equal(res.items[0].meaningVi, "nghĩa tự nhập 1"); // User field preserved!
  assert.equal(res.items[0].aiFields.includes("meaningVi"), false);
  assert.ok(res.items[0].aiFields.includes("phonetic"));
  assert.equal(res.items[1].meaningVi, "nghĩa AI 2");
  assert.ok(res.items[1].aiFields.includes("meaningVi"));
  assert.equal(res.items[2].phonetic, "/w3/");
});

test("computeResizeDimensions and buildOcrPrompt cover list & passage modes", () => {
  assert.deepEqual(LPVocabCustom.computeResizeDimensions(800, 600, 1280), { width: 800, height: 600 });
  assert.deepEqual(LPVocabCustom.computeResizeDimensions(2560, 1280, 1280), { width: 1280, height: 640 });
  assert.deepEqual(LPVocabCustom.computeResizeDimensions(1000, 2000, 1000), { width: 500, height: 1000 });

  const listPrompt = LPVocabCustom.buildOcrPrompt({ mode: "list", lang: "zh", maxItems: 30 });
  assert.equal(listPrompt.mode, "list");
  assert.ok(listPrompt.systemPrompt.includes("DANH SÁCH"));
  assert.ok(listPrompt.systemPrompt.includes("Pinyin"));
  assert.ok(listPrompt.copyablePrompt.includes("Đính kèm ảnh"));

  const passagePrompt = LPVocabCustom.buildOcrPrompt({ mode: "passage", lang: "en", maxItems: 15 });
  assert.equal(passagePrompt.mode, "passage");
  assert.ok(passagePrompt.systemPrompt.includes("TRANG SÁCH"));
  assert.ok(passagePrompt.systemPrompt.includes("IPA"));
});

test("extractVocabFromImage validates size, supports fallback, separates fromImage vs aiFields, and links built-in words", async () => {
  const smallB64 = Buffer.from("fake-jpeg-bytes").toString("base64");

  // Too large (> 450 KB) rejected cleanly before calling LLM
  const hugeB64 = Buffer.alloc(460 * 1024, 65).toString("base64");
  const tooBig = await LPVocabCustom.extractVocabFromImage(
    { mimeType: "image/jpeg", base64: hugeB64 },
    { lang: "en", callLlm: async () => { throw new Error("Should not be called"); } }
  );
  assert.equal(tooBig.ok, false);
  assert.ok(tooBig.error.includes("450 KB"));

  // No AI config -> fallbackPrompt returned
  const noAi = await LPVocabCustom.extractVocabFromImage(
    { mimeType: "image/jpeg", base64: smallB64 },
    { lang: "en", mode: "list", storage: { getItem: () => null } }
  );
  assert.equal(noAi.ok, false);
  assert.equal(noAi.needsFallback, true);
  assert.ok(noAi.fallbackPrompt.length > 50);

  // Successful OCR with built-in linking
  const builtInWords = [
    {
      id: "w_10",
      deckId: "ielts_core",
      lang: "en",
      srsKey: "s4_vocab_srs_v1",
      daysKey: "s4_vocab_days_v2",
      word: "resilient",
      ipa: "/rɪˈzɪl.jənt/",
      pos: "adj",
      defVi: "kiên cường",
      localUkAudio: "../ielts/vocab/media/uk_resilient.mp3"
    }
  ];
  const fakeStorage = { getItem: () => null };
  let capturedCall = null;
  const okRes = await LPVocabCustom.extractVocabFromImage(
    { mimeType: "image/jpeg", base64: smallB64 },
    {
      lang: "en",
      mode: "passage",
      deckId: "cdeck_en_test",
      builtInWords,
      storage: fakeStorage,
      callLlm: async (params) => {
        capturedCall = params;
        return {
          model: "gemini-2.5-flash",
          tier: "byok",
          visionUsed: true,
          rawText: JSON.stringify({
            items: [{
              term: "resilient",
              phonetic: "/rɪˈzɪl.jənt/",
              pos: "adj",
              meaningVi: "kiên cường, hồi phục nhanh",
              example: "She stayed resilient.",
              exampleVi: "Cô ấy vẫn kiên cường.",
              fromImage: ["term", "example"]
            }]
          })
        };
      }
    }
  );
  assert.equal(capturedCall.action, "vocab_ocr");
  assert.equal(capturedCall.chartImage.mimeType, "image/jpeg");
  assert.equal(okRes.ok, true);
  assert.equal(okRes.visionUsed, true);
  assert.equal(okRes.items.length, 1);
  assert.equal(okRes.items[0].source, "ocr");
  assert.equal(okRes.items[0].dupStatus, "builtin_match");
  assert.equal(okRes.items[0].linkedRef.wordId, "w_10");
  assert.equal(okRes.items[0].localUkAudio, "../ielts/vocab/media/uk_resilient.mp3");
  assert.equal(okRes.items[0].aiFields.includes("term"), false);
  assert.equal(okRes.items[0].aiFields.includes("example"), false);
  assert.ok(okRes.items[0].aiFields.includes("meaningVi"));
  assert.ok(okRes.items[0].aiFields.includes("phonetic"));

  // parsePastedAiJson works identically for Copy-Prompt fallback
  const pasted = await LPVocabCustom.parsePastedAiJson(
    '```json\n{"items":[{"term":"突破","phonetic":"tū pò","meaningVi":"đột phá","hanViet":"đột phá","fromImage":["term"]}]}\n```',
    { lang: "zh" }
  );
  assert.equal(pasted.ok, true);
  assert.equal(pasted.items[0].source, "ocr_paste");
  assert.equal(pasted.items[0].lang, "zh");
  assert.ok(pasted.items[0].aiFields.includes("meaningVi"));
  assert.ok(pasted.items[0].aiFields.includes("phonetic"));
  assert.equal(LPVocabStore.hasHanzi(pasted.items[0].term), true);
});

test("getAiAvailability reads lp_speaking_gemini_key_v1 without preloaded LPAIVerifier", () => {
  const prevVerifier = globalThis.LPAIVerifier;
  delete globalThis.LPAIVerifier;
  try {
    const map = { lp_speaking_gemini_key_v1: "AIzaFakeTestKey12345" };
    const storage = { getItem: (k) => (Object.prototype.hasOwnProperty.call(map, k) ? map[k] : null) };
    const avail = LPVocabCustom.getAiAvailability(storage);
    assert.equal(avail.hasByok, true);
    assert.equal(avail.canCallAi, true);

    const empty = LPVocabCustom.getAiAvailability({ getItem: () => null });
    assert.equal(empty.hasByok, false);
    assert.equal(empty.canCallAi, false);
  } finally {
    if (prevVerifier !== undefined) globalThis.LPAIVerifier = prevVerifier;
  }
});
