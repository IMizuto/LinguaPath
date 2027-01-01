import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");

test("s4-search-worker indexes 120 core IELTS grammar items (__LP_GRAMMAR_MANIFEST) and 202 TED talks (__LP_TED_MANIFEST)", async () => {
  const messages = [];
  let onMessage = null;

  const workerSb = {
    self: null,
    window: null,
    location: { href: "http://127.0.0.1:8899/assets/s4-search-worker.js" },
    URL,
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
    Uint16Array,
    Int32Array,
    Float32Array,
    performance,
    setTimeout: (fn) => { fn(); return 1; },
    clearTimeout: () => {},
    addEventListener(type, fn) {
      if (type === "message") onMessage = fn;
    },
    postMessage(msg) {
      messages.push(msg);
    },
    importScripts(...urls) {
      for (const rawUrl of urls) {
        const u = new URL(rawUrl);
        const rel = u.pathname.replace(/^\/+/, "");
        // Load real search engine, real IELTS grammar manifest, and real TED manifest; skip unrelated heavy vocab files
        if (
          rel === "assets/s4-search-engine.js"
          || rel === "ielts/grammar/data/manifest.js"
          || rel === "tedtalks/data/manifest.js"
        ) {
          const code = fs.readFileSync(path.join(repoRoot, rel), "utf8");
          vm.runInContext(code, ctx, { filename: rel });
        }
      }
    }
  };
  workerSb.self = workerSb;
  workerSb.window = workerSb;
  const ctx = vm.createContext(workerSb);
  const workerCode = fs.readFileSync(path.join(__dirname, "s4-search-worker.js"), "utf8");
  vm.runInContext(workerCode, ctx, { filename: "s4-search-worker.js" });

  assert.equal(typeof onMessage, "function");
  onMessage({ data: { type: "init", siteRoot: "http://127.0.0.1:8899/" } });

  const finalStatus = messages.filter((m) => m.type === "progress").pop();
  assert.ok(finalStatus && finalStatus.loadedAll, "Worker should finish all stages");
  assert.ok(finalStatus.counts.grammar >= 120, "Core 120 IELTS grammar lessons must be indexed");
  assert.ok(finalStatus.counts.ted >= 200, "202 TED talks must be indexed");

  messages.length = 0;
  onMessage({ data: { type: "search", reqId: 1, query: "câu bị động", tab: "grammar" } });
  const gramRes = messages.find((m) => m.type === "results" && m.reqId === 1);
  assert.ok(gramRes && gramRes.items.length > 0, "Should find IELTS core 'Câu bị động' lessons");
  assert.ok(gramRes.items.some((r) => r.item.kind === "ielts_grammar" && /bị động/i.test(r.item.sectionName)));

  messages.length = 0;
  onMessage({ data: { type: "search", reqId: 2, query: "prisoner hat riddle", tab: "ted" } });
  const tedRes = messages.find((m) => m.type === "results" && m.reqId === 2);
  assert.ok(tedRes && tedRes.items.length > 0, "Should find TED talk from __LP_TED_MANIFEST");
  assert.equal(tedRes.items[0].item.id, "ted_1");
});

function loadWhisperSandbox(extra = {}) {
  const code = fs.readFileSync(path.join(__dirname, "s4-whisper.js"), "utf8");
  const sb = {
    window: null,
    self: null,
    globalThis: null,
    navigator: { userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", onLine: true },
    location: { protocol: "https:", hostname: "imizuto.github.io" },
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
    Uint8Array,
    Int16Array,
    Float32Array,
    DataView,
    ArrayBuffer,
    Blob,
    setTimeout,
    clearTimeout,
    ...extra
  };
  sb.window = sb;
  sb.self = sb;
  sb.globalThis = sb;
  vm.runInNewContext(code, sb, { filename: "s4-whisper.js" });
  return sb.S4Whisper;
}

function makeFakeAudioContext() {
  return function FakeAudioContext() {
    this.state = "running";
    this.decodeAudioData = async () => {
      const len = 16000;
      const samples = new Float32Array(len);
      for (let i = 0; i < len; i++) samples[i] = 0.25 * Math.sin((2 * Math.PI * 300 * i) / 16000);
      return {
        sampleRate: 16000,
        numberOfChannels: 1,
        length: len,
        getChannelData: () => samples
      };
    };
    this.close = async () => {};
  };
}

test("S4Whisper blocks whisper-tiny.en for non-EN local fallback and respects opts.language in Cloud STT", async () => {
  const spawnedWorkers = [];
  let capturedFormData = null;

  class FakeFormData {
    constructor() { this.fields = new Map(); }
    append(k, v) { this.fields.set(k, v); }
  }

  // 1) Local fallback with language="zh" must return unsupported_local_lang without spawning English-only whisper worker
  const whisperLocal = loadWhisperSandbox({
    AudioContext: makeFakeAudioContext(),
    Worker: function (url) {
      spawnedWorkers.push(String(url || ""));
      this.postMessage = () => {};
      this.terminate = () => {};
    }
  });
  const fakeBlob = new Blob([new Uint8Array(1024)], { type: "audio/wav" });
  const localRes = await whisperLocal.transcribeBlob(fakeBlob, { language: "zh", forceOfflineOnly: true });
  assert.equal(localRes.ok, false);
  assert.equal(localRes.reason, "unsupported_local_lang");
  assert.equal(
    spawnedWorkers.some((u) => /whisper-worker/i.test(u)),
    false,
    "Must NOT spawn whisper-tiny.en worker for Chinese audio"
  );

  // 2) Cloud STT with language="zh" must append language="zh" (not "en")
  const whisperCloud = loadWhisperSandbox({
    AudioContext: makeFakeAudioContext(),
    FormData: FakeFormData,
    fetch: async (_url, init) => {
      capturedFormData = init.body;
      return { ok: true, status: 200, json: async () => ({ text: "你好世界" }) };
    }
  });
  const cloudRes = await whisperCloud.transcribeBlob(fakeBlob, {
    language: "zh-CN",
    apiKey: "gsk_fake_key_for_unit_test",
    baseUrl: "https://api.groq.com/openai/v1"
  });
  assert.equal(cloudRes.ok, true);
  assert.equal(cloudRes.transcript, "你好世界");
  assert.equal(capturedFormData.fields.get("language"), "zh");
});

test("S4Whisper.createMobileSafeSpeechSession invokes onEnd exactly once on Desktop stop()", () => {
  const endCalls = [];
  class FakeSR {
    start() {
      this.onresult?.({
        results: [{ isFinal: true, 0: { transcript: "hello world" } }]
      });
    }
    stop() {}
  }
  const whisper = loadWhisperSandbox({ SpeechRecognition: FakeSR });
  const session = whisper.createMobileSafeSpeechSession({
    language: "en-GB",
    onEnd: (txt) => endCalls.push(txt)
  });
  const out = session.stop();
  assert.equal(out, "hello world");
  assert.deepEqual(endCalls, ["hello world"]);
  // Calling stop() a second time must be idempotent
  session.stop();
  assert.equal(endCalls.length, 1);
});
