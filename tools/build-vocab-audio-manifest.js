#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT_DIR = path.resolve(__dirname, "..");
const IELTS_MEDIA_DIR = path.join(ROOT_DIR, "ielts", "vocab", "media");
const IPA_AUDIO_DIR = path.join(ROOT_DIR, "assets", "audio", "ipa");
const OUTPUT_PATH = path.join(ROOT_DIR, "assets", "packs", "vocab-audio-manifest.json");

function runBrowserScript(relPath, sandbox) {
  const fullPath = path.join(ROOT_DIR, relPath);
  const code = fs.readFileSync(fullPath, "utf8");
  vm.runInContext(code, sandbox, { filename: fullPath });
}

function createBrowserSandbox() {
  const win = {
    STUDY4_VOCAB_DATA: [],
    LINGUAPATH_VOCAB_DATA: [],
    LINGUAPATH_VOCAB_COLLOCATIONS: {},
    __LP_TOEIC_VOCAB_CHUNKS: {}
  };
  const sandbox = {
    window: win,
    self: win,
    globalThis: win,
    navigator: { onLine: true },
    console,
    setTimeout,
    clearTimeout,
    URL,
    URLSearchParams,
    document: undefined
  };
  win.window = win;
  win.self = win;
  return vm.createContext(sandbox);
}

function resolveMediaFilename(rawPath, baseDirRel) {
  const clean = String(rawPath || "").trim();
  if (!clean || !/\.mp3$/i.test(clean)) return null;
  const resolved = path.resolve(ROOT_DIR, baseDirRel, clean);
  const relToIeltsMedia = path.relative(IELTS_MEDIA_DIR, resolved);
  if (
    !relToIeltsMedia ||
    relToIeltsMedia.startsWith("..") ||
    path.isAbsolute(relToIeltsMedia) ||
    relToIeltsMedia.includes(path.sep)
  ) {
    return null;
  }
  if (!fs.existsSync(resolved)) return null;
  return relToIeltsMedia;
}

function fileSizeOfIeltsMedia(filename) {
  return fs.statSync(path.join(IELTS_MEDIA_DIR, filename)).size;
}

function sumUniqueBytes(files) {
  let total = 0;
  for (const name of files) {
    total += fileSizeOfIeltsMedia(name);
  }
  return total;
}

function buildIeltsSection(sandbox) {
  runBrowserScript("ielts/vocab/vocab_data.js", sandbox);
  runBrowserScript("ielts/vocab/vocab_expansion_v2.js", sandbox);

  const allWords = sandbox.window.LINGUAPATH_VOCAB_DATA || sandbox.window.STUDY4_VOCAB_DATA || [];
  const exp = sandbox.window.LP_VOCAB_EXPANSION_V2 || {};
  const tierDefs = Array.isArray(exp.tiers) ? exp.tiers : [];
  const topicToTierId = new Map();
  const tierMap = new Map();

  for (const t of tierDefs) {
    tierMap.set(t.id, {
      id: t.id,
      order: t.order,
      short: t.short,
      title: t.title,
      bandRange: t.bandRange,
      topics: Array.isArray(t.topics) ? t.topics.slice() : [],
      ukSet: new Set(),
      usSet: new Set()
    });
    for (const topic of t.topics || []) {
      topicToTierId.set(topic, t.id);
    }
  }

  const allUkSet = new Set();
  const allUsSet = new Set();
  const extraUkSet = new Set();
  const extraUsSet = new Set();

  for (const w of allWords) {
    if (!w) continue;
    const tierId = w.tierId || topicToTierId.get(w.topic);
    const tierEntry = tierId ? tierMap.get(tierId) : null;
    const ukFile = resolveMediaFilename(w.localUkAudio, "ielts/vocab");
    const usFile = resolveMediaFilename(w.localUsAudio, "ielts/vocab");

    if (ukFile) {
      allUkSet.add(ukFile);
      if (tierEntry) tierEntry.ukSet.add(ukFile);
      else extraUkSet.add(ukFile);
    }
    if (usFile) {
      allUsSet.add(usFile);
      if (tierEntry) tierEntry.usSet.add(usFile);
      else extraUsSet.add(usFile);
    }
  }

  const tiers = {};
  for (const [id, t] of tierMap.entries()) {
    const uk = Array.from(t.ukSet).sort();
    const us = Array.from(t.usSet).sort();
    tiers[id] = {
      id: t.id,
      order: t.order,
      short: t.short,
      title: t.title,
      bandRange: t.bandRange,
      ukCount: uk.length,
      usCount: us.length,
      ukBytes: sumUniqueBytes(uk),
      usBytes: sumUniqueBytes(us),
      uk,
      us
    };
  }

  const extraUk = Array.from(extraUkSet).sort();
  const extraUs = Array.from(extraUsSet).sort();

  return {
    mediaBase: "./ielts/vocab/media/",
    pageAssets: [
      "./ielts/vocab/index.html",
      "./ielts/vocab/vocab_data.js",
      "./ielts/vocab/vocab_collocations.js",
      "./ielts/vocab/vocab_expansion_v2.js",
      "./assets/s4-search-engine.js",
      "./assets/lp-ipa-audio.js",
      "./assets/packs/vocab-audio-manifest.json"
    ],
    totalWords: allWords.length,
    ukCount: allUkSet.size,
    usCount: allUsSet.size,
    ukBytes: sumUniqueBytes(allUkSet),
    usBytes: sumUniqueBytes(allUsSet),
    tiers,
    extra: {
      ukCount: extraUk.length,
      usCount: extraUs.length,
      ukBytes: sumUniqueBytes(extraUk),
      usBytes: sumUniqueBytes(extraUs),
      uk: extraUk,
      us: extraUs
    }
  };
}

function buildToeicSection(sandbox) {
  for (let i = 1; i <= 4; i++) {
    runBrowserScript(`toeic/vocab/data/vocab_u_${i}.js`, sandbox);
  }
  const chunks = sandbox.window.__LP_TOEIC_VOCAB_CHUNKS || {};
  const ukSet = new Set();
  const usSet = new Set();
  let totalWords = 0;

  for (let i = 1; i <= 4; i++) {
    const list = Array.isArray(chunks[i]) ? chunks[i] : [];
    for (const w of list) {
      totalWords++;
      if (!w) continue;
      const ukFile = resolveMediaFilename(w.localUkAudio, "toeic/vocab");
      const usFile = resolveMediaFilename(w.localUsAudio, "toeic/vocab");
      if (ukFile) ukSet.add(ukFile);
      if (usFile) usSet.add(usFile);
    }
  }

  const uk = Array.from(ukSet).sort();
  const us = Array.from(usSet).sort();

  return {
    mediaBase: "./ielts/vocab/media/",
    totalWords,
    ukCount: uk.length,
    usCount: us.length,
    ukBytes: sumUniqueBytes(uk),
    usBytes: sumUniqueBytes(us),
    uk,
    us
  };
}

function buildIpaSection() {
  const files = fs.readdirSync(IPA_AUDIO_DIR)
    .filter((f) => /\.mp3$/i.test(f))
    .sort();
  let bytes = 0;
  for (const f of files) {
    bytes += fs.statSync(path.join(IPA_AUDIO_DIR, f)).size;
  }
  return {
    base: "./assets/audio/ipa/",
    count: files.length,
    bytes,
    files
  };
}

function buildHskSection(sandbox) {
  runBrowserScript("hsk/hsk-tts.js", sandbox);
  runBrowserScript("hsk/vocab/vocab_data.js", sandbox);
  runBrowserScript("hsk/vocab/vocab_hsk3_modern.js", sandbox);

  const tts = sandbox.window.HskTTS;
  if (!tts || typeof tts.parsePinyin !== "function" || typeof tts.resolvePlan !== "function") {
    throw new Error("Không tải được HskTTS để trích xuất âm tiết Pinyin.");
  }

  const baseList = Array.isArray(sandbox.window.LP_HSK_VOCAB_DATA) ? sandbox.window.LP_HSK_VOCAB_DATA : [];
  const modernList = Array.isArray(sandbox.window.LP_HSK3_MODERN_VOCAB) ? sandbox.window.LP_HSK3_MODERN_VOCAB : [];
  const allWords = baseList.concat(modernList);

  const pinyinBase = "https://cdn.jsdelivr.net/gh/davinfifield/mp3-chinese-pinyin-sound/mp3/";
  const keySet = new Set();

  for (const w of allWords) {
    if (!w) continue;
    const syllables = tts.parsePinyin(w.pinyin, w.pinyinNum);
    for (const syl of syllables) {
      const plan = tts.resolvePlan(syl, { pinyinNum: syl, preferPinyinAudio: true });
      const candidates = (plan && Array.isArray(plan.mp3Candidates)) ? plan.mp3Candidates : [];
      for (const cand of candidates) {
        if (!Array.isArray(cand) || cand[0] !== "pinyin_jsdelivr") continue;
        const url = String(cand[1] || "");
        if (url.startsWith(pinyinBase) && url.endsWith(".mp3")) {
          keySet.add(url.slice(pinyinBase.length, -4));
        }
      }
    }
  }

  const pinyinKeys = Array.from(keySet).sort();
  const avgBytesPerSyllable = 12 * 1024;
  return {
    pinyinBase,
    totalWords: allWords.length,
    count: pinyinKeys.length,
    estimatedBytes: pinyinKeys.length * avgBytesPerSyllable,
    estimated: true,
    pinyinKeys
  };
}

function main() {
  const sandbox = createBrowserSandbox();
  const manifest = {
    version: 1,
    generatedAt: new Date().toISOString(),
    ipa: buildIpaSection(),
    ielts: buildIeltsSection(sandbox),
    toeic: buildToeicSection(sandbox),
    hsk: buildHskSection(sandbox)
  };

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(manifest), "utf8");

  const manifestBytes = fs.statSync(OUTPUT_PATH).size;
  console.log(
    `Generated ${path.relative(ROOT_DIR, OUTPUT_PATH)} (${(manifestBytes / 1024).toFixed(1)} KB): ` +
    `IPA=${manifest.ipa.count} (${(manifest.ipa.bytes / 1048576).toFixed(2)} MB), ` +
    `IELTS UK=${manifest.ielts.ukCount} (${(manifest.ielts.ukBytes / 1048576).toFixed(2)} MB), ` +
    `IELTS US=${manifest.ielts.usCount} (${(manifest.ielts.usBytes / 1048576).toFixed(2)} MB), ` +
    `TOEIC UK=${manifest.toeic.ukCount} / US=${manifest.toeic.usCount}, ` +
    `HSK pinyinKeys=${manifest.hsk.count}`
  );
}

main();
