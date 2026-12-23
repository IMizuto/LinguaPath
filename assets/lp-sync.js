/* LinguaPath E2EE Auto-Sync Engine (Zero-PII · Luật 91/2025/QH15)
 * - Mã hóa đầu-cuối AES-256-GCM + HKDF-SHA-256 + nén gzip 100% trên trình duyệt.
 * - Vẽ QR SVG ghép thiết bị 100% offline (ISO/IEC 18004 Byte Mode, ECC-L, Version 1–10).
 * - Đồng bộ tự động 2 chiều: pull khi mở trang/có mạng/quay lại tab, debounce push, giải quyết 409 Conflict qua mergeProgress.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(root);
  } else {
    root.LPSync = factory(root);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  "use strict";

  const SYNC_CODE_KEY = "lp_e2ee_sync_code_v1";
  const SYNC_META_KEY = "lp_e2ee_sync_meta_v1";
  const SYNC_URL_KEY = "lp_e2ee_sync_url_v1";
  const SYNC_CHANNEL_NAME = "lp_e2ee_sync_bus_v1";
  const DEFAULT_SYNC_URL = "https://linguapath-sync.hoangtheanh398.workers.dev";
  const MAX_VAULT_BYTES = 512 * 1024;
  const KEEPALIVE_MAX_BODY_BYTES = 60 * 1024;
  const PUSH_DEBOUNCE_MS = 4000;
  const PULL_MIN_INTERVAL_MS = 25000;
  const MAX_CONFLICT_RETRIES = 3;

  const SYNC_PREF_KEYS = [
    "s4_theme_style",
    "s4_theme_mode",
    "s4_ghibli_lite",
    "s4_dock_hidden",
    "lp_sfx_enabled",
    "lp_en_accent",
    "lp_en_rate",
    "lp_daily_vocab_goal",
    "lp_target_ielts_band",
    "lp_target_toeic_score",
    "lp_target_hsk_level"
  ];

  const CROCKFORD_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  const CROCKFORD_MAP = (() => {
    const m = Object.create(null);
    for (let i = 0; i < CROCKFORD_ALPHABET.length; i++) {
      m[CROCKFORD_ALPHABET[i]] = i;
    }
    m.I = 1;
    m.L = 1;
    m.O = 0;
    return m;
  })();

  const HKDF_SALT = new TextEncoder().encode("linguapath-e2ee-sync-v1");
  const INFO_VAULT_ID = new TextEncoder().encode("lp-sync-vault-id-v1");
  const INFO_AUTH_TOKEN = new TextEncoder().encode("lp-sync-auth-v1");
  const INFO_AES_KEY = new TextEncoder().encode("lp-sync-aes-v1");

  function getCrypto() {
    const c = root.crypto || (typeof crypto !== "undefined" ? crypto : null);
    if (!c || !c.subtle) throw new Error("Trình duyệt không hỗ trợ Web Crypto API.");
    return c;
  }

  function toHex(buf) {
    const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    let out = "";
    for (let i = 0; i < bytes.length; i++) {
      out += bytes[i].toString(16).padStart(2, "0");
    }
    return out;
  }

  function bytesToBase64(bytes) {
    if (typeof Buffer !== "undefined" && typeof Buffer.from === "function") {
      return Buffer.from(bytes).toString("base64");
    }
    let bin = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    if (typeof b64 !== "string" || !b64) throw new Error("Dữ liệu mã hóa trống.");
    if (typeof Buffer !== "undefined" && typeof Buffer.from === "function") {
      const buf = Buffer.from(b64, "base64");
      return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
    }
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  /* ---------- Mã đồng bộ 128-bit (Crockford Base32: LP-XXXX-XXXX-XXXX-XXXX-XXXX-XX) ---------- */
  function encodeBase32(bytes) {
    let bits = 0;
    let value = 0;
    let out = "";
    for (let i = 0; i < bytes.length; i++) {
      value = (value << 8) | bytes[i];
      bits += 8;
      while (bits >= 5) {
        out += CROCKFORD_ALPHABET[(value >>> (bits - 5)) & 31];
        bits -= 5;
      }
    }
    if (bits > 0) {
      out += CROCKFORD_ALPHABET[(value << (5 - bits)) & 31];
    }
    return out;
  }

  function decodeBase32(str, expectedByteLen) {
    let bits = 0;
    let value = 0;
    const out = [];
    for (let i = 0; i < str.length; i++) {
      const v = CROCKFORD_MAP[str[i]];
      if (v === undefined) return null;
      value = (value << 5) | v;
      bits += 5;
      if (bits >= 8) {
        out.push((value >>> (bits - 8)) & 255);
        bits -= 8;
      }
    }
    const bytes = new Uint8Array(out);
    if (expectedByteLen && bytes.length < expectedByteLen) return null;
    return expectedByteLen ? bytes.subarray(0, expectedByteLen) : bytes;
  }

  function formatSyncCode(raw26) {
    return "LP-" + [
      raw26.slice(0, 4),
      raw26.slice(4, 8),
      raw26.slice(8, 12),
      raw26.slice(12, 16),
      raw26.slice(16, 20),
      raw26.slice(20, 24),
      raw26.slice(24, 26)
    ].join("-");
  }

  function extractCodeCandidate(input) {
    const raw = String(input || "").trim();
    if (!raw) return "";
    const hashMatch = raw.match(/(?:^|[#&?])sync=([^&#\s]+)/i);
    const candidate = hashMatch ? decodeURIComponent(hashMatch[1]) : raw;
    return candidate.toUpperCase().replace(/[^0-9A-Z]/g, "");
  }

  function normalizeSyncCode(input) {
    let cleaned = extractCodeCandidate(input);
    if (cleaned.startsWith("LP")) cleaned = cleaned.slice(2);
    if (cleaned.length !== 26) return null;
    let canonical = "";
    for (let i = 0; i < cleaned.length; i++) {
      const idx = CROCKFORD_MAP[cleaned[i]];
      if (idx === undefined) return null;
      canonical += CROCKFORD_ALPHABET[idx];
    }
    if (!decodeBase32(canonical, 16)) return null;
    return formatSyncCode(canonical);
  }

  function parseSyncCodeFromHash(hashStr) {
    const raw = String(hashStr || "");
    const m = raw.match(/(?:^|[#&])sync=([^&#\s]+)/i);
    if (!m) return null;
    try {
      return normalizeSyncCode(decodeURIComponent(m[1]));
    } catch {
      return null;
    }
  }

  function generateSyncCode() {
    const c = getCrypto();
    const entropy = new Uint8Array(16);
    c.getRandomValues(entropy);
    const b32 = encodeBase32(entropy);
    return formatSyncCode(b32.slice(0, 26));
  }

  /* ---------- Dẫn xuất khóa HKDF-SHA-256 & Mã hóa AES-256-GCM + Gzip ---------- */
  async function deriveKeys(syncCode) {
    const norm = normalizeSyncCode(syncCode);
    if (!norm) throw new Error("Mã đồng bộ không hợp lệ (cần đúng 26 ký tự LP-...).");
    const rawCode = norm.replace(/^LP-/, "").replace(/-/g, "");
    const secretBytes = decodeBase32(rawCode, 16);
    if (!secretBytes) throw new Error("Mã đồng bộ không hợp lệ.");

    const subtle = getCrypto().subtle;
    const baseKey = await subtle.importKey("raw", secretBytes, "HKDF", false, ["deriveBits", "deriveKey"]);

    const [vaultIdBits, authBits, aesKey] = await Promise.all([
      subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: HKDF_SALT, info: INFO_VAULT_ID }, baseKey, 256),
      subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: HKDF_SALT, info: INFO_AUTH_TOKEN }, baseKey, 256),
      subtle.deriveKey(
        { name: "HKDF", hash: "SHA-256", salt: HKDF_SALT, info: INFO_AES_KEY },
        baseKey,
        { name: "AES-GCM", length: 255 + 1 },
        false,
        ["encrypt", "decrypt"]
      )
    ]);

    return {
      syncCode: norm,
      vaultId: toHex(vaultIdBits),
      authToken: toHex(authBits),
      aesKey
    };
  }

  async function compressBytes(plainBytes) {
    if (typeof CompressionStream === "function") {
      try {
        const cs = new CompressionStream("gzip");
        const stream = new Blob([plainBytes]).stream().pipeThrough(cs);
        const ab = await new Response(stream).arrayBuffer();
        const gz = new Uint8Array(ab);
        if (gz.byteLength + 1 < plainBytes.byteLength) {
          const out = new Uint8Array(1 + gz.byteLength);
          out[0] = 1;
          out.set(gz, 1);
          return out;
        }
      } catch {}
    }
    const out = new Uint8Array(1 + plainBytes.byteLength);
    out[0] = 0;
    out.set(plainBytes, 1);
    return out;
  }

  async function decompressBytes(packedBytes) {
    if (!packedBytes || packedBytes.byteLength < 2) throw new Error("Gói dữ liệu giải mã không hợp lệ.");
    const mode = packedBytes[0];
    const body = packedBytes.subarray(1);
    if (mode === 0) return body;
    if (mode === 1) {
      if (typeof DecompressionStream !== "function") {
        throw new Error("Trình duyệt chưa hỗ trợ giải nén gzip.");
      }
      const ds = new DecompressionStream("gzip");
      const stream = new Blob([body]).stream().pipeThrough(ds);
      const ab = await new Response(stream).arrayBuffer();
      return new Uint8Array(ab);
    }
    throw new Error("Định dạng nén đồng bộ không được hỗ trợ.");
  }

  async function encryptSnapshot(keys, snapshotObj, targetRev) {
    const c = getCrypto();
    const te = new TextEncoder();
    const jsonBytes = te.encode(JSON.stringify(snapshotObj));
    const packed = await compressBytes(jsonBytes);
    const iv = new Uint8Array(12);
    c.getRandomValues(iv);
    const aad = te.encode(keys.vaultId + ":" + String(targetRev));
    const cipherBuf = await c.subtle.encrypt(
      { name: "AES-GCM", iv, additionalData: aad },
      keys.aesKey,
      packed
    );
    const cipherBytes = new Uint8Array(cipherBuf);
    const envelope = new Uint8Array(1 + 12 + cipherBytes.byteLength);
    envelope[0] = 1;
    envelope.set(iv, 1);
    envelope.set(cipherBytes, 13);
    if (envelope.byteLength > MAX_VAULT_BYTES) {
      throw new Error("Dữ liệu đồng bộ vượt quá giới hạn 512 KB. Hãy dọn bớt lịch sử bài thi cũ.");
    }
    return {
      payloadB64: bytesToBase64(envelope),
      sizeBytes: envelope.byteLength
    };
  }

  async function decryptSnapshot(keys, payloadB64, rev) {
    const c = getCrypto();
    const te = new TextEncoder();
    const envelope = base64ToBytes(payloadB64);
    if (envelope.byteLength < 1 + 12 + 16 || envelope[0] !== 1) {
      throw new Error("Gói dữ liệu mã hóa không đúng định dạng.");
    }
    const iv = envelope.subarray(1, 13);
    const cipherBytes = envelope.subarray(13);
    const aad = te.encode(keys.vaultId + ":" + String(rev));
    let plainPackedBuf;
    try {
      plainPackedBuf = await c.subtle.decrypt(
        { name: "AES-GCM", iv, additionalData: aad },
        keys.aesKey,
        cipherBytes
      );
    } catch {
      throw new Error("Không thể giải mã dữ liệu đồng bộ (sai mã hoặc dữ liệu bị thay đổi).");
    }
    const jsonBytes = await decompressBytes(new Uint8Array(plainPackedBuf));
    const parsed = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(jsonBytes));
    if (!parsed || typeof parsed !== "object") {
      throw new Error("Nội dung đồng bộ sau giải mã không hợp lệ.");
    }
    return parsed;
  }

  /* ---------- Bộ vẽ QR SVG 100% Offline (ISO/IEC 18004 Byte Mode, ECC-L, Version 1–10) ---------- */
  const QR_VERSION_SPEC = [
    null,
    { total: 26, ecPerBlock: 7, g1: 1, d1: 19, g2: 0, d2: 0, align: [] },
    { total: 44, ecPerBlock: 10, g1: 1, d1: 34, g2: 0, d2: 0, align: [6, 18] },
    { total: 70, ecPerBlock: 15, g1: 1, d1: 55, g2: 0, d2: 0, align: [6, 22] },
    { total: 100, ecPerBlock: 20, g1: 1, d1: 80, g2: 0, d2: 0, align: [6, 26] },
    { total: 134, ecPerBlock: 26, g1: 1, d1: 108, g2: 0, d2: 0, align: [6, 30] },
    { total: 172, ecPerBlock: 18, g1: 2, d1: 68, g2: 0, d2: 0, align: [6, 34] },
    { total: 196, ecPerBlock: 20, g1: 2, d1: 78, g2: 0, d2: 0, align: [6, 22, 38] },
    { total: 242, ecPerBlock: 24, g1: 2, d1: 97, g2: 0, d2: 0, align: [6, 24, 42] },
    { total: 292, ecPerBlock: 30, g1: 2, d1: 116, g2: 0, d2: 0, align: [6, 26, 46] },
    { total: 346, ecPerBlock: 18, g1: 2, d1: 68, g2: 2, d2: 69, align: [6, 28, 50] }
  ];

  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (() => {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const factor = [1, GF_EXP[i]];
      const next = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j++) {
        for (let k = 0; k < factor.length; k++) {
          next[j + k] ^= gfMul(poly[j], factor[k]);
        }
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeEc(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const work = new Uint8Array(data.length + ecCount);
    work.set(data, 0);
    for (let i = 0; i < data.length; i++) {
      const coef = work[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          work[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return work.subarray(data.length);
  }

  function chooseQrVersion(byteLen) {
    for (let v = 1; v < QR_VERSION_SPEC.length; v++) {
      const s = QR_VERSION_SPEC[v];
      const totalDataBytes = s.g1 * s.d1 + s.g2 * s.d2;
      const ccBits = v >= 10 ? 16 : 8;
      const overheadBits = 4 + ccBits;
      if (overheadBits + byteLen * 8 <= totalDataBytes * 8) return v;
    }
    throw new Error("Nội dung QR vượt quá sức chứa phiên bản 10.");
  }

  function buildQrCodewords(textBytes, version) {
    const s = QR_VERSION_SPEC[version];
    const totalDataBytes = s.g1 * s.d1 + s.g2 * s.d2;
    const totalDataBits = totalDataBytes * 8;
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };
    pushBits(0b0100, 4); // Byte mode
    pushBits(textBytes.length, version >= 10 ? 16 : 8);
    for (let i = 0; i < textBytes.length; i++) pushBits(textBytes[i], 8);
    const terminator = Math.min(4, totalDataBits - bits.length);
    for (let i = 0; i < terminator; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    const dataBytes = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataBytes.push(b);
    }
    let padToggle = 0;
    while (dataBytes.length < totalDataBytes) {
      dataBytes.push(padToggle === 0 ? 0xec : 0x11);
      padToggle ^= 1;
    }

    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let i = 0; i < s.g1; i++) {
      const blk = Uint8Array.from(dataBytes.slice(offset, offset + s.d1));
      offset += s.d1;
      dataBlocks.push(blk);
      ecBlocks.push(rsComputeEc(blk, s.ecPerBlock));
    }
    for (let i = 0; i < s.g2; i++) {
      const blk = Uint8Array.from(dataBytes.slice(offset, offset + s.d2));
      offset += s.d2;
      dataBlocks.push(blk);
      ecBlocks.push(rsComputeEc(blk, s.ecPerBlock));
    }

    const interleaved = [];
    const maxDataLen = Math.max(s.d1, s.d2);
    for (let i = 0; i < maxDataLen; i++) {
      for (let b = 0; b < dataBlocks.length; b++) {
        if (i < dataBlocks[b].length) interleaved.push(dataBlocks[b][i]);
      }
    }
    for (let i = 0; i < s.ecPerBlock; i++) {
      for (let b = 0; b < ecBlocks.length; b++) {
        interleaved.push(ecBlocks[b][i]);
      }
    }
    return interleaved;
  }

  function bchFormatBits(maskId) {
    // ECC Level L = 01
    const data = (0b01 << 3) | (maskId & 7);
    let d = data << 10;
    const poly = 0b10100110111;
    for (let i = 14; i >= 10; i--) {
      if ((d >>> i) & 1) d ^= poly << (i - 10);
    }
    return ((data << 10) | d) ^ 0b101010000010010;
  }

  function bchVersionBits(version) {
    let d = version << 12;
    const poly = 0b1111100100101;
    for (let i = 17; i >= 12; i--) {
      if ((d >>> i) & 1) d ^= poly << (i - 12);
    }
    return (version << 12) | d;
  }

  function qrMaskBit(maskId, r, c) {
    switch (maskId) {
      case 0: return ((r + c) % 2) === 0;
      case 1: return (r % 2) === 0;
      case 2: return (c % 3) === 0;
      case 3: return ((r + c) % 3) === 0;
      case 4: return ((Math.floor(r / 2) + Math.floor(c / 3)) % 2) === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return ((((r * c) % 2) + ((r * c) % 3)) % 2) === 0;
      case 7: return ((((r + c) % 2) + ((r * c) % 3)) % 2) === 0;
      default: return false;
    }
  }

  function computeQrPenalty(mat, size) {
    let penalty = 0;
    // Rule 1: 5+ consecutive same-color modules
    for (let r = 0; r < size; r++) {
      let runLen = 1;
      for (let c = 1; c < size; c++) {
        if (mat[r][c] === mat[r][c - 1]) {
          runLen++;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runLen = 1;
        }
      }
      if (runLen >= 5) penalty += 3 + (runLen - 5);
    }
    for (let c = 0; c < size; c++) {
      let runLen = 1;
      for (let r = 1; r < size; r++) {
        if (mat[r][c] === mat[r - 1][c]) {
          runLen++;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runLen = 1;
        }
      }
      if (runLen >= 5) penalty += 3 + (runLen - 5);
    }
    // Rule 2: 2x2 blocks
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = mat[r][c];
        if (mat[r][c + 1] === v && mat[r + 1][c] === v && mat[r + 1][c + 1] === v) penalty += 3;
      }
    }
    // Rule 3: Finder-like 1:1:3:1:1 patterns
    const patA = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
    const patB = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c <= size - 11; c++) {
        let matchA = true, matchB = true;
        for (let k = 0; k < 11; k++) {
          if (mat[r][c + k] !== patA[k]) matchA = false;
          if (mat[r][c + k] !== patB[k]) matchB = false;
        }
        if (matchA || matchB) penalty += 40;
      }
    }
    for (let c = 0; c < size; c++) {
      for (let r = 0; r <= size - 11; r++) {
        let matchA = true, matchB = true;
        for (let k = 0; k < 11; k++) {
          if (mat[r + k][c] !== patA[k]) matchA = false;
          if (mat[r + k][c] !== patB[k]) matchB = false;
        }
        if (matchA || matchB) penalty += 40;
      }
    }
    // Rule 4: Dark balance
    let dark = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (mat[r][c]) dark++;
      }
    }
    const pct = (dark * 100) / (size * size);
    const k5 = Math.floor(Math.abs(pct - 50) / 5);
    penalty += k5 * 10;
    return penalty;
  }

  function buildQrMatrix(text) {
    const textBytes = new TextEncoder().encode(String(text || ""));
    const version = chooseQrVersion(textBytes.length);
    const size = version * 4 + 17;
    const spec = QR_VERSION_SPEC[version];
    const codewords = buildQrCodewords(textBytes, version);

    const base = Array.from({ length: size }, () => new Uint8Array(size));
    const fixed = Array.from({ length: size }, () => new Uint8Array(size));

    const setFixed = (r, c, dark) => {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      base[r][c] = dark ? 1 : 0;
      fixed[r][c] = 1;
    };

    const drawFinder = (top, left) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = top + dr;
          const c = left + dc;
          if (r < 0 || c < 0 || r >= size || c >= size) continue;
          const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const isDark = inBox && (
            dr === 0 || dr === 6 || dc === 0 || dc === 6 ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
          );
          setFixed(r, c, isDark);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (let i = 8; i < size - 8; i++) {
      const dark = (i % 2) === 0;
      setFixed(6, i, dark);
      setFixed(i, 6, dark);
    }

    // Dark module
    setFixed(4 * version + 9, 8, true);

    // Alignment patterns
    const centers = spec.align;
    for (let i = 0; i < centers.length; i++) {
      for (let j = 0; j < centers.length; j++) {
        const cr = centers[i];
        const cc = centers[j];
        if (fixed[cr][cc]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const isDark = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
            setFixed(cr + dr, cc + dc, isDark);
          }
        }
      }
    }

    // Reserve format info zones
    for (let i = 0; i <= 8; i++) {
      if (i !== 6) {
        fixed[8][i] = 1;
        fixed[i][8] = 1;
      }
    }
    for (let i = 0; i < 8; i++) fixed[8][size - 1 - i] = 1;
    for (let i = 0; i < 7; i++) fixed[size - 1 - i][8] = 1;

    // Version info (v >= 7)
    if (version >= 7) {
      const vBits = bchVersionBits(version);
      for (let i = 0; i < 18; i++) {
        const bit = (vBits >>> i) & 1;
        const a = Math.floor(i / 3);
        const b = size - 11 + (i % 3);
        setFixed(a, b, bit === 1);
        setFixed(b, a, bit === 1);
      }
    }

    // Data bit stream
    const bitStream = [];
    for (let i = 0; i < codewords.length; i++) {
      for (let b = 7; b >= 0; b--) bitStream.push((codewords[i] >>> b) & 1);
    }

    // Fill data in zigzag
    let bitIdx = 0;
    let dir = -1;
    for (let rightCol = size - 1; rightCol > 0; rightCol -= 2) {
      if (rightCol === 6) rightCol--;
      for (let step = 0; step < size; step++) {
        const r = dir === -1 ? (size - 1 - step) : step;
        for (let offset = 0; offset < 2; offset++) {
          const c = rightCol - offset;
          if (!fixed[r][c]) {
            base[r][c] = bitIdx < bitStream.length ? bitStream[bitIdx++] : 0;
          }
        }
      }
      dir = -dir;
    }

    const applyMask = maskId => {
      const mat = base.map(row => new Uint8Array(row));
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!fixed[r][c] && qrMaskBit(maskId, r, c)) {
            mat[r][c] ^= 1;
          }
        }
      }
      const fmt = bchFormatBits(maskId);
      for (let i = 0; i <= 5; i++) mat[8][i] = (fmt >>> (14 - i)) & 1;
      mat[8][7] = (fmt >>> 8) & 1;
      mat[8][8] = (fmt >>> 7) & 1;
      mat[7][8] = (fmt >>> 6) & 1;
      for (let i = 9; i <= 14; i++) mat[14 - i][8] = (fmt >>> (14 - i)) & 1;
      for (let i = 0; i < 8; i++) mat[8][size - 1 - i] = (fmt >>> i) & 1;
      for (let i = 0; i < 7; i++) mat[size - 7 + i][8] = (fmt >>> (14 - i)) & 1;
      return mat;
    };

    let bestMask = 0;
    let bestMat = null;
    let bestScore = Infinity;
    for (let m = 0; m < 8; m++) {
      const cand = applyMask(m);
      const score = computeQrPenalty(cand, size);
      if (score < bestScore) {
        bestScore = score;
        bestMask = m;
        bestMat = cand;
      }
    }

    return { version, size, mask: bestMask, matrix: bestMat };
  }

  function renderQrSvg(text, opts) {
    const o = opts || {};
    const pxSize = Number(o.size) > 0 ? Number(o.size) : 188;
    const quiet = Number.isInteger(o.quietZone) ? Math.max(2, o.quietZone) : 4;
    const fg = String(o.fg || "#0f172a");
    const bg = String(o.bg || "#ffffff");
    const { size, matrix } = buildQrMatrix(text);
    const full = size + quiet * 2;
    let d = "";
    for (let r = 0; r < size; r++) {
      let c = 0;
      while (c < size) {
        if (!matrix[r][c]) {
          c++;
          continue;
        }
        const start = c;
        while (c < size && matrix[r][c]) c++;
        const w = c - start;
        d += `M${start + quiet},${r + quiet}h${w}v1h-${w}z`;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${pxSize}" height="${pxSize}" viewBox="0 0 ${full} ${full}" shape-rendering="crispEdges" role="img" aria-label="Mã QR ghép nối thiết bị LinguaPath"><rect width="${full}" height="${full}" fill="${bg}" rx="2"/><path d="${d}" fill="${fg}"/></svg>`;
  }

  /* ---------- Sync Engine & Storage Helpers ---------- */
  function createSyncEngine(deps) {
    const d = deps || {};
    const storage = d.storage || root.localStorage;
    const fetchFn = d.fetch || (typeof fetch === "function" ? fetch.bind(root) : null);
    const auth = d.auth || null;

    let cachedKeys = null;
    let cachedKeysCode = "";
    let pushTimer = null;
    let inFlightSync = null;
    let inFlightPush = null;
    let lastPullAttemptAt = 0;
    let channel = null;
    let initialized = false;
    let unloadBound = false;
    let emittingStatus = false;
    const listeners = new Set();

    function safeGet(k) {
      try { return storage ? storage.getItem(k) : null; } catch { return null; }
    }
    function safeSet(k, v) {
      try { if (storage) storage.setItem(k, String(v)); } catch {}
    }
    function safeRemove(k) {
      try { if (storage) storage.removeItem(k); } catch {}
    }

    function readSyncUrl() {
      const raw = String(safeGet(SYNC_URL_KEY) || "").trim();
      if (raw && /^https?:\/\//i.test(raw)) {
        return raw.replace(/\/+$/, "");
      }
      return DEFAULT_SYNC_URL;
    }

    function setSyncUrl(url) {
      const trimmed = String(url || "").trim().replace(/\/+$/, "");
      if (!trimmed || trimmed === DEFAULT_SYNC_URL) {
        safeRemove(SYNC_URL_KEY);
        return DEFAULT_SYNC_URL;
      }
      if (!/^https?:\/\//i.test(trimmed)) {
        throw new Error("URL máy chủ đồng bộ phải bắt đầu bằng https:// hoặc http://");
      }
      safeSet(SYNC_URL_KEY, trimmed);
      return trimmed;
    }

    function getSyncCode() {
      return normalizeSyncCode(safeGet(SYNC_CODE_KEY));
    }

    function defaultMeta() {
      return {
        rev: 0,
        lastSyncAt: 0,
        lastPushAt: 0,
        localTs: 0,
        dirty: false,
        status: "idle",
        lastError: "",
        remoteDeleted: false,
        lastSizeBytes: 0,
        deviceId: ""
      };
    }

    function readMeta() {
      try {
        const raw = safeGet(SYNC_META_KEY);
        if (!raw) return defaultMeta();
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") return defaultMeta();
        return Object.assign(defaultMeta(), parsed);
      } catch {
        return defaultMeta();
      }
    }

    function ensureDeviceId(meta) {
      if (meta.deviceId) return meta.deviceId;
      const bytes = new Uint8Array(6);
      getCrypto().getRandomValues(bytes);
      meta.deviceId = toHex(bytes);
      return meta.deviceId;
    }

    function writeMeta(patch) {
      const next = Object.assign(readMeta(), patch || {});
      ensureDeviceId(next);
      safeSet(SYNC_META_KEY, JSON.stringify(next));
      emitStatus(next);
      return next;
    }

    function getStatus() {
      const code = getSyncCode();
      const meta = readMeta();
      return {
        enabled: Boolean(code),
        syncUrl: readSyncUrl(),
        rev: Number(meta.rev || 0),
        lastSyncAt: Number(meta.lastSyncAt || 0),
        lastPushAt: Number(meta.lastPushAt || 0),
        localTs: Number(meta.localTs || 0),
        dirty: Boolean(meta.dirty),
        status: code ? (meta.status || "idle") : "disabled",
        lastError: String(meta.lastError || ""),
        remoteDeleted: Boolean(meta.remoteDeleted),
        lastSizeBytes: Number(meta.lastSizeBytes || 0)
      };
    }

    function emitStatus(metaOverride) {
      if (emittingStatus) return;
      emittingStatus = true;
      try {
        const st = metaOverride
          ? Object.assign(getStatus(), {
              rev: Number(metaOverride.rev || 0),
              lastSyncAt: Number(metaOverride.lastSyncAt || 0),
              lastPushAt: Number(metaOverride.lastPushAt || 0),
              localTs: Number(metaOverride.localTs || 0),
              dirty: Boolean(metaOverride.dirty),
              status: getSyncCode() ? (metaOverride.status || "idle") : "disabled",
              lastError: String(metaOverride.lastError || ""),
              remoteDeleted: Boolean(metaOverride.remoteDeleted),
              lastSizeBytes: Number(metaOverride.lastSizeBytes || 0)
            })
          : getStatus();
        listeners.forEach(fn => {
          try { fn(st); } catch {}
        });
        if (auth && typeof auth.onSyncStateChange === "function") {
          try { auth.onSyncStateChange(st); } catch {}
        }
        if (typeof root.dispatchEvent === "function" && typeof root.CustomEvent === "function") {
          try { root.dispatchEvent(new root.CustomEvent("lp-sync-status", { detail: st })); } catch {}
        }
      } finally {
        emittingStatus = false;
      }
    }

    function subscribe(fn) {
      if (typeof fn !== "function") return () => {};
      listeners.add(fn);
      return () => listeners.delete(fn);
    }

    async function getDerivedKeys() {
      const code = getSyncCode();
      if (!code) return null;
      if (cachedKeys && cachedKeysCode === code) return cachedKeys;
      cachedKeys = await deriveKeys(code);
      cachedKeysCode = code;
      return cachedKeys;
    }

    function getSyncPrefKeys() {
      return (auth && Array.isArray(auth.syncPrefKeys) && auth.syncPrefKeys.length)
        ? auth.syncPrefKeys
        : SYNC_PREF_KEYS;
    }

    function readLocalPrefs() {
      if (auth && typeof auth.readSyncPrefs === "function") return auth.readSyncPrefs();
      const prefs = {};
      getSyncPrefKeys().forEach(k => {
        const v = safeGet(k);
        if (v !== null) prefs[k] = v;
      });
      return prefs;
    }

    function writeLocalPrefs(prefs) {
      if (auth && typeof auth.writeSyncPrefs === "function") {
        auth.writeSyncPrefs(prefs);
        return;
      }
      if (!prefs || typeof prefs !== "object") return;
      getSyncPrefKeys().forEach(k => {
        if (prefs[k] !== undefined && prefs[k] !== null) safeSet(k, String(prefs[k]));
        else safeRemove(k);
      });
    }

    function sameFlatMap(a, b) {
      const keysA = Object.keys(a || {}).sort();
      const keysB = Object.keys(b || {}).sort();
      if (keysA.length !== keysB.length) return false;
      for (let i = 0; i < keysA.length; i++) {
        if (keysA[i] !== keysB[i] || String(a[keysA[i]]) !== String(b[keysB[i]])) return false;
      }
      return true;
    }

    function mergePrefs(localPrefs, remotePrefs, preferLocal) {
      const out = Object.assign({}, preferLocal ? remotePrefs : localPrefs, preferLocal ? localPrefs : remotePrefs);
      const clean = {};
      getSyncPrefKeys().forEach(k => {
        if (out[k] !== undefined && out[k] !== null) clean[k] = String(out[k]);
      });
      return clean;
    }

    function buildSnapshotPayload(tsOverride) {
      const progress = auth && typeof auth.readProgress === "function" ? auth.readProgress() : {};
      const tombs = auth && typeof auth.getTombstones === "function" ? auth.getTombstones() : {};
      const prefs = readLocalPrefs();
      return {
        v: 1,
        ts: Number(tsOverride || Date.now()),
        progress,
        prefs,
        tombs
      };
    }

    function applyMergedSnapshot(remoteSnapshot, meta) {
      const localProgress = auth && typeof auth.readProgress === "function" ? auth.readProgress() : {};
      const localTombs = auth && typeof auth.getTombstones === "function" ? auth.getTombstones() : {};
      const localPrefs = readLocalPrefs();
      const remoteProgress = remoteSnapshot && remoteSnapshot.progress && typeof remoteSnapshot.progress === "object"
        ? remoteSnapshot.progress
        : {};
      const remoteTombs = remoteSnapshot && remoteSnapshot.tombs && typeof remoteSnapshot.tombs === "object"
        ? remoteSnapshot.tombs
        : {};
      const remotePrefs = remoteSnapshot && remoteSnapshot.prefs && typeof remoteSnapshot.prefs === "object"
        ? remoteSnapshot.prefs
        : {};
      const remoteTs = Number((remoteSnapshot && remoteSnapshot.ts) || 0);
      const preferLocal = Boolean(meta.dirty && Number(meta.localTs || 0) >= remoteTs);

      const mergedProgress = auth && typeof auth.mergeProgress === "function"
        ? auth.mergeProgress(localProgress, remoteProgress, meta, remoteTs, localTombs, remoteTombs)
        : Object.assign({}, remoteProgress, localProgress);
      const mergedTombs = auth && typeof auth.mergeTombstones === "function"
        ? auth.mergeTombstones(localTombs, remoteTombs)
        : localTombs;
      const mergedPrefs = mergePrefs(localPrefs, remotePrefs, preferLocal);

      const progressChanged = auth && typeof auth.sameProgress === "function"
        ? !auth.sameProgress(localProgress, mergedProgress)
        : !sameFlatMap(localProgress, mergedProgress);
      const prefsChanged = !sameFlatMap(localPrefs, mergedPrefs);
      const tombsChanged = JSON.stringify(localTombs || {}) !== JSON.stringify(mergedTombs || {});

      if (progressChanged && auth && typeof auth.writeProgress === "function") {
        auth.writeProgress(mergedProgress);
      }
      if (tombsChanged && auth && typeof auth.setTombstones === "function") {
        auth.setTombstones(mergedTombs);
      }
      if (prefsChanged) {
        writeLocalPrefs(mergedPrefs);
      }
      if (progressChanged || prefsChanged) {
        if (auth && typeof auth.refreshAfterDataChange === "function") {
          auth.refreshAfterDataChange("sync");
        }
        if (typeof root.dispatchEvent === "function" && typeof root.CustomEvent === "function") {
          try { root.dispatchEvent(new root.CustomEvent("lp-sync-applied", { detail: { progressChanged, prefsChanged } })); } catch {}
        }
        postBus({ type: "data-updated", rev: meta.rev });
      }

      const remoteNeedsUpdate = auth && typeof auth.sameProgress === "function"
        ? !auth.sameProgress(remoteProgress, mergedProgress) || !sameFlatMap(remotePrefs, mergedPrefs)
        : !sameFlatMap(remoteProgress, mergedProgress) || !sameFlatMap(remotePrefs, mergedPrefs);

      return { progressChanged, prefsChanged, remoteNeedsUpdate };
    }

    function postBus(msg) {
      if (channel) {
        try { channel.postMessage(Object.assign({ sender: readMeta().deviceId || "" }, msg)); } catch {}
      }
    }

    function friendlySyncError(status, code, fallbackMsg) {
      if (status === 403 || code === "INVALID_AUTH" || code === "ORIGIN_FORBIDDEN") {
        return "Máy chủ từ chối xác thực đồng bộ hoặc Origin không hợp lệ.";
      }
      if (status === 413 || code === "VAULT_TOO_LARGE") {
        return "Dữ liệu đồng bộ vượt quá giới hạn 512 KB.";
      }
      if (status === 429 || code === "RATE_LIMITED") {
        return "Đồng bộ quá nhanh, sẽ tự thử lại sau ít phút.";
      }
      if (status === 503 || code === "DB_NOT_CONFIGURED") {
        return "Máy chủ đồng bộ đang bảo trì hoặc chưa cấu hình D1.";
      }
      return fallbackMsg || "Không thể kết nối máy chủ đồng bộ lúc này.";
    }

    async function apiRequest(keys, method, opts) {
      if (!fetchFn) throw new Error("Môi trường không hỗ trợ fetch.");
      const o = opts || {};
      const url = readSyncUrl() + "/v1/vault/" + keys.vaultId;
      const headers = {
        "X-LP-Sync-Auth": keys.authToken
      };
      if (o.ifNoneMatch !== undefined && o.ifNoneMatch !== null) {
        headers["If-None-Match"] = '"' + String(o.ifNoneMatch) + '"';
      }
      if (o.body !== undefined) {
        headers["Content-Type"] = "application/json";
      }
      return fetchFn(url, {
        method,
        headers,
        body: o.body !== undefined ? JSON.stringify(o.body) : undefined,
        keepalive: Boolean(o.keepalive)
      });
    }

    async function pullNow(opts) {
      const o = opts || {};
      const keys = await getDerivedKeys();
      if (!keys) return { ok: false, disabled: true };

      if (typeof root.navigator !== "undefined" && root.navigator.onLine === false) {
        writeMeta({ status: "offline", lastError: "Thiết bị đang ngoại tuyến." });
        return { ok: false, offline: true };
      }

      const meta = readMeta();
      if (meta.remoteDeleted && !o.force) {
        return { ok: false, remoteDeleted: true };
      }

      writeMeta({ status: "syncing", lastError: "" });
      lastPullAttemptAt = Date.now();

      try {
        const res = await apiRequest(keys, "GET", {
          ifNoneMatch: !o.ignoreEtag && meta.rev > 0 ? meta.rev : null
        });

        if (res.status === 304) {
          const next = writeMeta({
            status: meta.dirty ? "pending" : "synced",
            lastSyncAt: Date.now(),
            lastError: "",
            remoteDeleted: false
          });
          return { ok: true, notModified: true, rev: next.rev };
        }

        const data = await res.json().catch(() => ({}));
        if (res.status === 404) {
          if (meta.rev > 0 && !o.allowRecreate) {
            writeMeta({
              status: "error",
              remoteDeleted: true,
              dirty: false,
              lastError: "Hòm dữ liệu trên mây đã bị xóa từ thiết bị khác."
            });
            return { ok: false, remoteDeleted: true };
          }
          // Chưa có hòm trên mây (máy mới bật hoặc lần đầu đẩy)
          writeMeta({ status: meta.dirty ? "pending" : "idle", lastSyncAt: Date.now(), lastError: "", remoteDeleted: false });
          return { ok: true, empty: true, rev: 0 };
        }

        if (!res.ok) {
          const msg = friendlySyncError(res.status, data.code, data.error);
          writeMeta({ status: "error", lastError: msg });
          return { ok: false, status: res.status, error: msg };
        }

        const remoteRev = Number(data.rev || 0);
        const remoteSnapshot = await decryptSnapshot(keys, data.payloadB64, remoteRev);
        // Apply merged progress BEFORE advancing meta.rev so storage failures never skip a remote revision.
        const applied = applyMergedSnapshot(remoteSnapshot, Object.assign({}, meta, { rev: remoteRev }));
        const needPushBack = applied.remoteNeedsUpdate || meta.dirty;
        writeMeta({
          rev: remoteRev,
          lastSyncAt: Date.now(),
          lastError: "",
          remoteDeleted: false,
          lastSizeBytes: Number(data.sizeBytes || 0),
          status: needPushBack ? "pending" : "synced",
          dirty: needPushBack
        });
        return {
          ok: true,
          rev: remoteRev,
          merged: true,
          needPushBack,
          progressChanged: applied.progressChanged,
          prefsChanged: applied.prefsChanged
        };
      } catch (err) {
        const msg = err && err.message ? err.message : "Lỗi mạng khi kéo dữ liệu đồng bộ.";
        writeMeta({
          status: (typeof root.navigator !== "undefined" && root.navigator.onLine === false) ? "offline" : "error",
          lastError: msg
        });
        return { ok: false, error: msg };
      }
    }

    async function pushNow(opts) {
      if (inFlightPush) return inFlightPush;
      inFlightPush = (async () => {
        const o = opts || {};
        const keys = await getDerivedKeys();
        if (!keys) return { ok: false, disabled: true };

        if (typeof root.navigator !== "undefined" && root.navigator.onLine === false) {
          writeMeta({ status: "offline", lastError: "Thiết bị đang ngoại tuyến." });
          return { ok: false, offline: true };
        }

        let meta = readMeta();
        if (meta.remoteDeleted && !o.forceRecreate) {
          return { ok: false, remoteDeleted: true };
        }
        if (!meta.dirty && !o.force) {
          return { ok: true, skipped: true, rev: meta.rev };
        }

        let markedSyncing = false;
        const markSyncing = () => {
          if (markedSyncing) return;
          markedSyncing = true;
          writeMeta({ status: "syncing", lastError: "" });
        };
        const te = new TextEncoder();

        for (let attempt = 0; attempt <= MAX_CONFLICT_RETRIES; attempt++) {
          meta = readMeta();
          const expectedRev = Number(meta.rev || 0);
          const targetRev = expectedRev + 1;
          const snapshot = buildSnapshotPayload(meta.localTs || Date.now());
          let packed;
          try {
            packed = await encryptSnapshot(keys, snapshot, targetRev);
          } catch (err) {
            const msg = err && err.message ? err.message : "Lỗi mã hóa dữ liệu đồng bộ.";
            writeMeta({ status: "error", lastError: msg });
            return { ok: false, error: msg };
          }

          const reqBodyObj = { expectedRev, payloadB64: packed.payloadB64 };
          if (o.keepalive) {
            const jsonBytes = te.encode(JSON.stringify(reqBodyObj)).byteLength;
            if (jsonBytes > KEEPALIVE_MAX_BODY_BYTES) {
              return { ok: false, skippedKeepalive: true };
            }
          }

          markSyncing();

          try {
            const res = await apiRequest(keys, "PUT", {
              body: reqBodyObj,
              keepalive: Boolean(o.keepalive)
            });
            const data = await res.json().catch(() => ({}));

            if (res.ok) {
              const nextRev = Number(data.rev || targetRev);
              const now = Date.now();
              writeMeta({
                rev: nextRev,
                dirty: false,
                status: "synced",
                lastPushAt: now,
                lastSyncAt: now,
                lastError: "",
                remoteDeleted: false,
                lastSizeBytes: Number(data.sizeBytes || packed.sizeBytes)
              });
              postBus({ type: "meta-updated", rev: nextRev });
              return { ok: true, rev: nextRev, sizeBytes: Number(data.sizeBytes || packed.sizeBytes) };
            }

            if (res.status === 409 && data && data.payloadB64) {
              const conflictRev = Number(data.rev || 0);
              const remoteSnap = await decryptSnapshot(keys, data.payloadB64, conflictRev);
              applyMergedSnapshot(remoteSnap, Object.assign({}, meta, { rev: conflictRev, dirty: true }));
              writeMeta({ rev: conflictRev, dirty: true });
              continue;
            }

            if (res.status === 404 && expectedRev > 0 && !o.forceRecreate) {
              writeMeta({
                status: "error",
                remoteDeleted: true,
                dirty: false,
                lastError: "Hòm dữ liệu trên mây đã bị xóa từ thiết bị khác."
              });
              return { ok: false, remoteDeleted: true };
            }

            const msg = friendlySyncError(res.status, data.code, data.error);
            writeMeta({ status: "error", lastError: msg });
            return { ok: false, status: res.status, error: msg };
          } catch (err) {
            const msg = err && err.message ? err.message : "Lỗi mạng khi đẩy dữ liệu đồng bộ.";
            writeMeta({
              status: (typeof root.navigator !== "undefined" && root.navigator.onLine === false) ? "offline" : "error",
              lastError: msg
            });
            return { ok: false, error: msg };
          }
        }

        const conflictMsg = "Xung đột đồng bộ liên tiếp, vui lòng bấm Đồng bộ ngay để thử lại.";
        writeMeta({ status: "error", lastError: conflictMsg });
        return { ok: false, error: conflictMsg };
      })();
      try {
        return await inFlightPush;
      } finally {
        inFlightPush = null;
      }
    }

    async function syncNow(opts) {
      if (inFlightSync) return inFlightSync;
      inFlightSync = (async () => {
        const o = opts || {};
        const keys = await getDerivedKeys();
        if (!keys) return { ok: false, disabled: true };

        const pullRes = await pullNow({ ignoreEtag: Boolean(o.force), allowRecreate: Boolean(o.allowRecreate) });
        if (pullRes.remoteDeleted) return pullRes;
        if (!pullRes.ok && !pullRes.empty) return pullRes;

        const meta = readMeta();
        if (meta.dirty || pullRes.empty || pullRes.needPushBack || o.forcePush) {
          return await pushNow({ force: Boolean(pullRes.empty || pullRes.needPushBack || o.forcePush), forceRecreate: Boolean(o.allowRecreate) });
        }
        return pullRes;
      })();
      try {
        return await inFlightSync;
      } finally {
        inFlightSync = null;
      }
    }

    function markDirty(ts) {
      if (!getSyncCode()) return;
      const meta = readMeta();
      if (meta.remoteDeleted) return;
      writeMeta({
        dirty: true,
        localTs: Number(ts || Date.now()),
        status: meta.status === "syncing" ? "syncing" : "pending"
      });
    }

    function schedulePush(opts) {
      const o = opts || {};
      if (!getSyncCode()) return;
      const meta = readMeta();
      if (meta.remoteDeleted) return;
      markDirty(o.localTs || Date.now());
      clearTimeout(pushTimer);
      const delay = Number.isFinite(o.delayMs) ? Math.max(200, o.delayMs) : PUSH_DEBOUNCE_MS;
      pushTimer = setTimeout(() => {
        syncNow().catch(() => {});
      }, delay);
    }

    async function enableNewVault() {
      const code = generateSyncCode();
      cachedKeys = null;
      cachedKeysCode = "";
      safeSet(SYNC_CODE_KEY, code);
      safeSet(SYNC_META_KEY, JSON.stringify({
        rev: 0,
        lastSyncAt: 0,
        lastPushAt: 0,
        localTs: Date.now(),
        dirty: true,
        status: "syncing",
        lastError: "",
        remoteDeleted: false,
        lastSizeBytes: 0,
        deviceId: ensureDeviceId(readMeta())
      }));
      emitStatus();
      const res = await pushNow({ force: true, forceRecreate: true });
      postBus({ type: "linked", rev: getStatus().rev });
      return Object.assign({ syncCode: code }, res);
    }

    async function linkWithCode(rawCode, opts) {
      const norm = normalizeSyncCode(rawCode);
      if (!norm) {
        return { ok: false, error: "Mã đồng bộ không hợp lệ. Vui lòng kiểm tra đủ 26 ký tự LP-..." };
      }
      const o = opts || {};
      const keys = await deriveKeys(norm);
      cachedKeys = keys;
      cachedKeysCode = norm;
      safeSet(SYNC_CODE_KEY, norm);
      safeSet(SYNC_META_KEY, JSON.stringify({
        rev: 0,
        lastSyncAt: 0,
        lastPushAt: 0,
        localTs: Date.now(),
        dirty: o.mode !== "replace",
        status: "syncing",
        lastError: "",
        remoteDeleted: false,
        lastSizeBytes: 0,
        deviceId: ensureDeviceId(readMeta())
      }));
      emitStatus();

      if (o.mode === "replace") {
        // Kéo bản trên mây và ghi đè máy hiện tại nếu có
        const res = await apiRequest(keys, "GET", {});
        if (res.status === 404) {
          return await pushNow({ force: true, forceRecreate: true });
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const msg = friendlySyncError(res.status, data.code, data.error);
          writeMeta({ status: "error", lastError: msg });
          return { ok: false, error: msg };
        }
        const remoteRev = Number(data.rev || 0);
        const snap = await decryptSnapshot(keys, data.payloadB64, remoteRev);
        if (auth && typeof auth.writeProgress === "function") auth.writeProgress(snap.progress || {});
        if (auth && typeof auth.setTombstones === "function") auth.setTombstones(snap.tombs || {});
        writeLocalPrefs(snap.prefs || {});
        if (auth && typeof auth.refreshAfterDataChange === "function") auth.refreshAfterDataChange("sync");
        writeMeta({
          rev: remoteRev,
          dirty: false,
          status: "synced",
          lastSyncAt: Date.now(),
          lastError: "",
          remoteDeleted: false,
          lastSizeBytes: Number(data.sizeBytes || 0)
        });
        postBus({ type: "linked", rev: remoteRev });
        return { ok: true, syncCode: norm, rev: remoteRev, replaced: true };
      }

      const syncRes = await syncNow({ force: true, allowRecreate: true });
      postBus({ type: "linked", rev: getStatus().rev });
      return Object.assign({ syncCode: norm }, syncRes);
    }

    function disconnectLocal() {
      clearTimeout(pushTimer);
      cachedKeys = null;
      cachedKeysCode = "";
      safeRemove(SYNC_CODE_KEY);
      safeRemove(SYNC_META_KEY);
      emitStatus();
      postBus({ type: "disconnected" });
      return { ok: true };
    }

    async function deleteCloudVault() {
      const keys = await getDerivedKeys();
      if (!keys) return { ok: false, error: "Thiết bị chưa bật đồng bộ." };
      try {
        const res = await apiRequest(keys, "DELETE", {});
        const data = await res.json().catch(() => ({}));
        if (!res.ok && res.status !== 404) {
          const msg = friendlySyncError(res.status, data.code, data.error);
          writeMeta({ status: "error", lastError: msg });
          return { ok: false, error: msg };
        }
        disconnectLocal();
        return { ok: true, deleted: true };
      } catch (err) {
        const msg = err && err.message ? err.message : "Không thể xóa hòm dữ liệu trên mây.";
        writeMeta({ status: "error", lastError: msg });
        return { ok: false, error: msg };
      }
    }

    function bindLifecycleEvents() {
      if (unloadBound || typeof root.addEventListener !== "function") return;
      unloadBound = true;

      if (typeof root.BroadcastChannel === "function") {
        try {
          channel = new root.BroadcastChannel(SYNC_CHANNEL_NAME);
          channel.onmessage = ev => {
            const msg = ev && ev.data;
            if (!msg || msg.sender === readMeta().deviceId) return;
            emitStatus();
            if (msg.type === "data-updated" && auth && typeof auth.refreshAfterDataChange === "function") {
              auth.refreshAfterDataChange("sync");
            }
          };
        } catch {}
      }

      const tryBackgroundPull = () => {
        if (!getSyncCode()) return;
        const now = Date.now();
        if (now - lastPullAttemptAt < PULL_MIN_INTERVAL_MS) return;
        syncNow().catch(() => {});
      };

      const tryKeepaliveFlush = () => {
        if (!getSyncCode()) return;
        const meta = readMeta();
        if (meta.dirty && !meta.remoteDeleted) {
          clearTimeout(pushTimer);
          pushNow({ keepalive: true }).catch(() => {});
        }
      };

      if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "hidden") tryKeepaliveFlush();
          else if (document.visibilityState === "visible") tryBackgroundPull();
        });
      }
      root.addEventListener("pagehide", tryKeepaliveFlush);
      root.addEventListener("online", () => {
        if (!getSyncCode()) return;
        syncNow().catch(() => {});
      });
      root.addEventListener("offline", () => {
        if (!getSyncCode()) return;
        writeMeta({ status: "offline", lastError: "Thiết bị đang ngoại tuyến." });
      });
      root.addEventListener("storage", ev => {
        if (!ev || !ev.key) return;
        if (ev.key === SYNC_CODE_KEY || ev.key === SYNC_META_KEY) {
          cachedKeys = null;
          cachedKeysCode = "";
          emitStatus();
        }
      });
    }

    function init() {
      if (initialized) return getStatus();
      initialized = true;
      bindLifecycleEvents();
      emitStatus();
      if (getSyncCode()) {
        const meta = readMeta();
        if (meta.dirty && !meta.remoteDeleted) {
          schedulePush({ delayMs: 800 });
        } else {
          syncNow().catch(() => {});
        }
      }
      return getStatus();
    }

    return {
      init,
      getSyncCode,
      getStatus,
      subscribe,
      readSyncUrl,
      setSyncUrl,
      enableNewVault,
      linkWithCode,
      disconnectLocal,
      deleteCloudVault,
      pullNow,
      pushNow,
      syncNow,
      schedulePush,
      markDirty
    };
  }

  let defaultEngine = null;
  function getDefaultEngine(deps) {
    if (!defaultEngine) defaultEngine = createSyncEngine(deps);
    return defaultEngine;
  }

  return {
    SYNC_CODE_KEY,
    SYNC_META_KEY,
    SYNC_URL_KEY,
    SYNC_PREF_KEYS,
    DEFAULT_SYNC_URL,
    MAX_VAULT_BYTES,
    generateSyncCode,
    normalizeSyncCode,
    parseSyncCodeFromHash,
    deriveKeys,
    encryptSnapshot,
    decryptSnapshot,
    renderQrSvg,
    buildQrMatrix,
    createSyncEngine,
    getDefaultEngine
  };
});
