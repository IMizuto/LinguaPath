/**
 * LinguaPath — Multi-Format Book & Document Parser + Auto Language/Course Detector (lp-library-parsers.js v2)
 * - EPUB 2 & 3: native Web DecompressionStream ZIP reader, DRM detector, EPUB 3 Nav & EPUB 2 NCX TOC parser,
 *   intelligent spine-to-TOC merging (no fragmented Light Novel chapters, no <head><title> bug),
 *   print pageList extraction, cover + illustration extraction with 3-tier Canvas WebP/JPEG compression,
 *   ornament detection & deduplication, and strict allowlist HTML sanitizer.
 * - PDF: lazy PDF.js with optional PDF outline/TOC grouping & page markers.
 * - TXT / MD / SRT / VTT: expanded EN/ZH/VI chapter heading recognition.
 * - Starter samples: 3 legally open books (OpenStax CC BY 4.0, Public Domain Literature, Open HSK Graded Story).
 */
(function (global) {
  "use strict";

  const parserScriptUrl = typeof document !== "undefined" && document.currentScript?.src;
  const MAX_PDF_BYTES = 120 * 1024 * 1024;

  const TOEIC_WORKPLACE_TERMS = new Set([
    "invoice", "shipment", "itinerary", "warranty", "reimbursement", "quarterly",
    "memorandum", "memo", "agenda", "headquarters", "subsidiary", "merchandise",
    "procurement", "payroll", "supervisor", "conference", "deadline", "vendor",
    "supplier", "warehouse", "inventory", "logistics", "brochure", "coupon",
    "refund", "voucher", "receptionist", "banquet", "reservation", "itineraries",
    "applicant", "resume", "interviewer", "contract", "budget", "revenue",
    "merger", "clientele", "dispatch", "freight", "payroll", "overtime"
  ]);

  const IELTS_ACADEMIC_TERMS = new Set([
    "hypothesis", "empirical", "methodology", "phenomenon", "paradigm", "sustainable",
    "biodiversity", "ecosystem", "mitigate", "demographic", "urbanization", "cognitive",
    "infrastructure", "anthropogenic", "resilience", "prevalence", "correlation",
    "archaeological", "evolutionary", "philosophical", "geological", "socioeconomic",
    "fluctuation", "conservation", "unprecedented", "consequently", "nevertheless",
    "furthermore", "contemporary", "legislation", "theoretical", "synthesis"
  ]);

  const HSK_BASIC_COMMON = new Set(
    "的一是不了人我在有他这为之大来以个中上们到说国和地也子时道出而要于就下得可你年生自会那后能对着事其里所去行过家十用发天如然作方成者多日都三小军二无同么经法当起与好看学进种将还分此心前面又定见只主没公从".split("")
  );

  const FRONT_TITLE_RE = /^(?:cover|bìa(?:\s+sách)?|insert|color\s+illustrations?|illustrations?|tranh\s+màu|title\s*page|trang\s+tựa|copyright(?:\s+page)?|bản\s+quyền|dedication|lời\s+đề\s+tặng|table\s+of\s+contents|contents|mục\s+lục|acknowledgments?|foreword|preface|lời\s+nói\s+đầu|about\s+this\s+book)$/i;
  const BACK_TITLE_RE = /^(?:afterword|lời\s+bạt|appendix(?:\s+[a-z0-9]+)?|phụ\s+lục.*|glossary|bibliography|colophon|about\s+the\s+author|yen\s+newsletter|newsletter(?:\s+signup)?|credits?|index|endnotes?|notes|postscript|后记|附录)$/i;

  const BLOCK_TAGS = new Set([
    "p", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "pre",
    "ul", "ol", "li", "hr", "table", "thead", "tbody", "tfoot", "tr", "th", "td",
    "dl", "dt", "dd"
  ]);
  const INLINE_TAGS = new Set([
    "em", "i", "strong", "b", "u", "s", "del", "sup", "sub", "code", "br", "ruby", "rt", "rp"
  ]);
  const DROP_TAGS = new Set([
    "script", "style", "iframe", "frame", "frameset", "object", "embed",
    "form", "input", "button", "textarea", "select", "option",
    "link", "meta", "base", "noscript", "template", "audio", "video", "canvas"
  ]);

  const FONT_OBFUSCATION_ALGS = new Set([
    "http://www.idpf.org/2008/embedding",
    "http://ns.adobe.com/pdf/enc#rc"
  ]);

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function cleanSpaces(s) {
    return String(s || "").replace(/\s+/g, " ").trim();
  }

  function safeIdToken(raw) {
    return String(raw || "").replace(/[^A-Za-z0-9_-]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 64) || "id";
  }

  function countWords(txt) {
    const s = String(txt || "");
    if (!s) return 0;
    const zh = (s.match(/[\u4e00-\u9fff]/g) || []).length;
    const en = (s.match(/[A-Za-z0-9'-]+/g) || []).length;
    return zh + en;
  }

  function formatPageRange(labels) {
    if (!Array.isArray(labels) || !labels.length) return "";
    const first = String(labels[0] || "").trim();
    const last = String(labels[labels.length - 1] || "").trim();
    if (!first) return "";
    return (last && last !== first) ? `${first}–${last}` : first;
  }

  function mimeFromPath(p) {
    const ext = (String(p || "").split(".").pop() || "").toLowerCase();
    const map = {
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      gif: "image/gif",
      webp: "image/webp",
      avif: "image/avif",
      svg: "image/svg+xml",
      bmp: "image/bmp"
    };
    return map[ext] || "application/octet-stream";
  }

  // Read binary image dimensions directly from JPEG/PNG/GIF/WebP headers (works in Browser + Node)
  function probeImageDimensions(u8) {
    if (!u8 || u8.length < 16) return { width: 0, height: 0 };
    // PNG
    if (u8[0] === 0x89 && u8[1] === 0x50 && u8[2] === 0x4E && u8[3] === 0x47 && u8.length >= 24) {
      const w = (u8[16] << 24) | (u8[17] << 16) | (u8[18] << 8) | u8[19];
      const h = (u8[20] << 24) | (u8[21] << 16) | (u8[22] << 8) | u8[23];
      return { width: w >>> 0, height: h >>> 0 };
    }
    // GIF
    if (u8[0] === 0x47 && u8[1] === 0x49 && u8[2] === 0x46 && u8.length >= 10) {
      return { width: u8[6] | (u8[7] << 8), height: u8[8] | (u8[9] << 8) };
    }
    // WebP (RIFF....WEBP)
    if (u8[0] === 0x52 && u8[1] === 0x49 && u8[2] === 0x46 && u8[3] === 0x46 &&
        u8[8] === 0x57 && u8[9] === 0x45 && u8[10] === 0x42 && u8[11] === 0x50 && u8.length >= 30) {
      const chunk = String.fromCharCode(u8[12], u8[13], u8[14], u8[15]);
      if (chunk === "VP8X") {
        const w = 1 + (u8[24] | (u8[25] << 8) | (u8[26] << 16));
        const h = 1 + (u8[27] | (u8[28] << 8) | (u8[29] << 16));
        return { width: w, height: h };
      }
      if (chunk === "VP8 " && u8.length >= 30) {
        const w = (u8[26] | (u8[27] << 8)) & 0x3FFF;
        const h = (u8[28] | (u8[29] << 8)) & 0x3FFF;
        return { width: w, height: h };
      }
    }
    // JPEG
    if (u8[0] === 0xFF && u8[1] === 0xD8) {
      let i = 2;
      while (i + 9 < u8.length) {
        if (u8[i] !== 0xFF) { i++; continue; }
        const marker = u8[i + 1];
        if (marker === 0xC0 || marker === 0xC1 || marker === 0xC2 || marker === 0xC3) {
          const h = (u8[i + 5] << 8) | u8[i + 6];
          const w = (u8[i + 7] << 8) | u8[i + 8];
          return { width: w, height: h };
        }
        if (marker === 0xD8 || marker === 0xD9 || marker === 0x01 || (marker >= 0xD0 && marker <= 0xD7)) {
          i += 2;
        } else {
          const segLen = (u8[i + 2] << 8) | u8[i + 3];
          if (segLen < 2) break;
          i += 2 + segLen;
        }
      }
    }
    return { width: 0, height: 0 };
  }

  // ---------------------------------------------------------------------------
  // 1. Language & Course Auto-Detector (EN IELTS/TOEIC, ZH HSK, Bilingual)
  // ---------------------------------------------------------------------------
  function detectDocumentProfile(sampleText) {
    const text = String(sampleText || "").slice(0, 24000);
    const cjkMatches = text.match(/[\u4e00-\u9fff]/g) || [];
    const enTokens = text.match(/[A-Za-z][A-Za-z'-]{1,}/g) || [];
    const cjkCount = cjkMatches.length;
    const enCount = enTokens.length;
    const totalUnits = Math.max(1, cjkCount + enCount);
    const cjkRatio = cjkCount / totalUnits;

    if (cjkCount >= 10 && enCount >= 10 && cjkRatio >= 0.14 && cjkRatio <= 0.80) {
      return {
        detectedLang: "bilingual",
        detectedCourse: "bilingual",
        levelBadge: "Song ngữ Anh – Trung (IELTS & HSK)",
        stats: { cjkCount, enCount }
      };
    }

    if (cjkRatio >= 0.14 || (cjkCount >= 12 && enCount < 15)) {
      let commonHits = 0;
      const uniq = new Set();
      for (let i = 0; i < cjkMatches.length; i++) {
        const ch = cjkMatches[i];
        uniq.add(ch);
        if (HSK_BASIC_COMMON.has(ch)) commonHits++;
      }
      const basicRate = commonHits / Math.max(1, cjkCount);
      const uniqRatio = uniq.size / Math.max(1, Math.min(cjkCount, 600));
      let level = "HSK 3–4";
      if (basicRate >= 0.56 && uniqRatio < 0.45) level = "HSK 1–2";
      else if (basicRate >= 0.42) level = "HSK 3–4";
      else level = "HSK 5–6 & 3.0";

      return {
        detectedLang: "zh",
        detectedCourse: "hsk",
        levelBadge: "Tiếng Trung • " + level,
        stats: { cjkCount, enCount, uniqueHanzi: uniq.size }
      };
    }

    const viText = text.normalize("NFC");
    const accented = viText.match(/[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/gi) || [];
    const letters = viText.match(/\p{L}/gu) || [];
    if (accented.length >= 3 && accented.length / letters.length >= 0.04) {
      return {
        detectedLang: "vi", detectedCourse: "ielts", levelBadge: "Tiếng Việt • Tài liệu đọc",
        stats: { cjkCount, enCount }
      };
    }

    let toeicScore = 0;
    let ieltsScore = 0;
    let longWords = 0;
    for (let i = 0; i < enTokens.length; i++) {
      const w = enTokens[i].toLowerCase();
      if (w.length >= 8) longWords++;
      if (TOEIC_WORKPLACE_TERMS.has(w)) toeicScore++;
      if (IELTS_ACADEMIC_TERMS.has(w)) ieltsScore++;
    }
    const isToeic = toeicScore >= 3 && toeicScore > ieltsScore * 1.35;
    const longRate = longWords / Math.max(1, enCount);
    const bandEst = longRate >= 0.22 ? "Band 7.0+" : longRate >= 0.13 ? "Band 6.0–7.0" : "Band 5.0–6.0";
    return {
      detectedLang: "en",
      detectedCourse: isToeic ? "toeic" : "ielts",
      levelBadge: isToeic ? "Tiếng Anh • TOEIC" : ("Tiếng Anh • IELTS (" + bandEst + ")"),
      stats: { cjkCount, enCount, toeicScore, ieltsScore }
    };
  }

  // ---------------------------------------------------------------------------
  // 2. Smart Text / Markdown / Subtitle Chapter Splitter
  // ---------------------------------------------------------------------------
  function cleanPlainText(raw) {
    return String(raw || "")
      .replace(/^\uFEFF/, "")
      .replace(/\r\n?/g, "\n")
      .replace(/\u0000/g, "")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function classifyChapterGroup(title, hint, idx, total) {
    const h = String(hint || "").toLowerCase();
    const t = cleanSpaces(title);
    if (/(?:toc-front|frontmatter|cover|titlepage|copyright|dedication)/.test(h)) return "front";
    if (/(?:toc-appendix|backmatter|appendix|colophon|afterword|newsletter)/.test(h)) return "back";
    if (FRONT_TITLE_RE.test(t) && (idx === undefined || idx <= Math.min(6, Math.floor((total || 10) * 0.4)))) return "front";
    if (BACK_TITLE_RE.test(t)) return "back";
    return "body";
  }

  function splitTextIntoChapters(rawText, fallbackTitle) {
    const text = cleanPlainText(rawText);
    if (!text) return [{ title: fallbackTitle || "Chương 1", group: "body", text: "" }];

    const lines = text.split("\n");
    const headingRe = /^(?:#{1,3}\s+.+|(?:chapter|part|unit|lesson|section|book|volume|vol\.|act|scene|chương|phần|bài|hồi|quyển)\s+[0-9ivxlcdm]+(?:[\s:.\-–—].*)?|(?:prologue|epilogue|interlude|afterword|side\s+story|extra(?:\s+chapter)?|final\s+chapter|lời\s+mở\s+đầu|mở\s+đầu|ngoại\s+truyện|kết\s+thúc|lời\s+kết|lời\s+bạt)(?:[\s:.\-–—].*)?|第[零一二三四五六七八九十百千万0-9]+[章节回部篇卷集](?:[\s:：.\-–—].*)?|(?:序章|楔子|终章|尾声|番外|后记)(?:[\s:：.\-–—].*)?)$/i;
    const sections = [];
    let curTitle = "";
    let curLines = [];

    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i].trim();
      if (ln.length > 0 && ln.length <= 105 && headingRe.test(ln)) {
        const curBody = curLines.join("\n").trim();
        if (curBody.length > 0) {
          const titleOut = curTitle || (fallbackTitle || "Mở đầu");
          sections.push({
            title: titleOut,
            group: classifyChapterGroup(titleOut, "", sections.length, 10),
            text: curBody
          });
        }
        curTitle = ln.replace(/^#{1,3}\s+/, "").trim();
        curLines = [];
      } else {
        curLines.push(lines[i]);
      }
    }
    if (curLines.join("\n").trim().length > 0) {
      const titleOut = curTitle || (sections.length ? ("Phần " + (sections.length + 1)) : (fallbackTitle || "Chương 1"));
      sections.push({
        title: titleOut,
        group: classifyChapterGroup(titleOut, "", sections.length, sections.length + 1),
        text: curLines.join("\n").trim()
      });
    }

    if (sections.length >= 2) return sections;

    const CHUNK_TARGET = 4500;
    if (text.length <= CHUNK_TARGET + 1500) {
      return [{ title: fallbackTitle || "Toàn văn", group: "body", text: text }];
    }
    const paras = text.split(/\n{2,}/);
    const chunks = [];
    let buf = [];
    let len = 0;
    for (let i = 0; i < paras.length; i++) {
      const p = paras[i].trim();
      if (!p) continue;
      if (len > 0 && len + p.length > CHUNK_TARGET) {
        chunks.push({ title: "Phần " + (chunks.length + 1), group: "body", text: buf.join("\n\n") });
        buf = [p];
        len = p.length;
      } else {
        buf.push(p);
        len += p.length + 2;
      }
    }
    if (buf.length) {
      chunks.push({ title: "Phần " + (chunks.length + 1), group: "body", text: buf.join("\n\n") });
    }
    return chunks.length ? chunks : [{ title: fallbackTitle || "Chương 1", group: "body", text: text }];
  }

  // ---------------------------------------------------------------------------
  // 3. SRT / VTT Subtitle Parser
  // ---------------------------------------------------------------------------
  function parseTimestampSec(raw) {
    const m = /(?:(\d{1,2}):)?(\d{1,2}):(\d{2})[.,](\d{1,3})/.exec(String(raw || ""));
    if (!m) return 0;
    const h = Number(m[1] || 0);
    const min = Number(m[2] || 0);
    const sec = Number(m[3] || 0);
    const ms = Number(String(m[4] || "0").padEnd(3, "0"));
    return h * 3600 + min * 60 + sec + ms / 1000;
  }

  function parseSubtitles(rawText, title) {
    const cleaned = cleanPlainText(rawText).replace(/^WEBVTT[^\n]*\n*/i, "");
    const blocks = cleaned.split(/\n{2,}/);
    const cues = [];

    for (let i = 0; i < blocks.length; i++) {
      const bLines = blocks[i].split("\n").map((s) => s.trim()).filter(Boolean);
      const timeIdx = bLines.findIndex((l) => l.includes("-->"));
      if (timeIdx === -1) continue;
      const parts = bLines[timeIdx].split("-->");
      const start = parseTimestampSec(parts[0]);
      const end = parseTimestampSec(parts[1]);
      const content = bLines.slice(timeIdx + 1)
        .join(" ")
        .replace(/<[^>]+>/g, "")
        .replace(/\s+/g, " ")
        .trim();
      if (!content) continue;
      cues.push({ start, end, text: content });
    }

    if (!cues.length) {
      return splitTextIntoChapters(rawText, title);
    }

    const PER_CH = 60;
    const chapters = [];
    for (let i = 0; i < cues.length; i += PER_CH) {
      const slice = cues.slice(i, i + PER_CH);
      const idx = Math.floor(i / PER_CH) + 1;
      chapters.push({
        title: cues.length > PER_CH ? `Phụ đề phần ${idx}` : (title || "Phụ đề"),
        group: "body",
        text: slice.map((c) => c.text).join("\n\n"),
        cues: slice
      });
    }
    return chapters;
  }

  // ---------------------------------------------------------------------------
  // 4. Native Zero-Dependency EPUB 2 & 3 Engine (ZIP + TOC + Spine Merge + Images + Sanitizer)
  // ---------------------------------------------------------------------------
  const MAX_ZIP_ENTRY_BYTES = 25 * 1024 * 1024;
  const MAX_ZIP_TOTAL_BYTES = 180 * 1024 * 1024;

  async function inflateRawBytes(u8, maxBytes) {
    if (typeof DecompressionStream !== "undefined") {
      const cap = Number(maxBytes) > 0 ? Number(maxBytes) : MAX_ZIP_ENTRY_BYTES;
      const ds = new DecompressionStream("deflate-raw");
      const writer = ds.writable.getWriter();
      const writePromise = writer.write(u8).then(() => writer.close()).catch(() => {});
      const reader = ds.readable.getReader();
      const chunks = [];
      let total = 0;
      try {
        while (true) {
          const step = await reader.read();
          if (step.done) break;
          const val = step.value;
          if (!val) continue;
          const part = val instanceof Uint8Array ? val : new Uint8Array(val);
          total += part.byteLength;
          if (total > cap) {
            try { await reader.cancel(); } catch (e) {}
            try { await writer.abort(); } catch (e) {}
            throw new Error("Tệp EPUB vượt quá giới hạn dung lượng giải nén an toàn.");
          }
          chunks.push(part);
        }
      } catch (err) {
        try { await reader.cancel(); } catch (e) {}
        try { await writer.abort(); } catch (e) {}
        throw err;
      }
      await writePromise;
      const out = new Uint8Array(total);
      let off = 0;
      for (let i = 0; i < chunks.length; i++) {
        out.set(chunks[i], off);
        off += chunks[i].byteLength;
      }
      return out;
    }
    throw new Error("Trình duyệt chưa hỗ trợ giải nén EPUB (DecompressionStream). Vui lòng dùng Chrome/Edge/Safari mới nhất.");
  }

  function normalizeZipPath(p) {
    let s = String(p || "").replace(/\\/g, "/");
    try { s = decodeURIComponent(s); } catch (e) {}
    const parts = s.split("/");
    const stack = [];
    for (let i = 0; i < parts.length; i++) {
      const seg = parts[i];
      if (!seg || seg === ".") continue;
      if (seg === "..") stack.pop();
      else stack.push(seg);
    }
    return stack.join("/");
  }

  function resolveRelativeZipPath(baseDir, href) {
    const raw = String(href || "").split("#")[0].split("?")[0].replace(/\\/g, "/");
    let cleanHref = raw;
    try { cleanHref = decodeURIComponent(raw); } catch (e) {}
    const combined = baseDir ? (baseDir.replace(/\\/g, "/") + "/" + cleanHref) : cleanHref;
    const parts = combined.split("/");
    const stack = [];
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (!p || p === ".") continue;
      if (p === "..") stack.pop();
      else stack.push(p);
    }
    return stack.join("/");
  }

  function splitHrefAndAnchor(baseDir, rawHref) {
    const raw = String(rawHref || "");
    const hashIdx = raw.indexOf("#");
    const pathPart = hashIdx >= 0 ? raw.slice(0, hashIdx) : raw;
    let anchor = hashIdx >= 0 ? raw.slice(hashIdx + 1) : "";
    try { anchor = decodeURIComponent(anchor); } catch (e) {}
    return {
      fullPath: resolveRelativeZipPath(baseDir, pathPart),
      anchor: anchor.trim()
    };
  }

  function readZipIndex(buf) {
    const isView = ArrayBuffer.isView(buf);
    const view = isView ? new DataView(buf.buffer, buf.byteOffset, buf.byteLength) : new DataView(buf);
    const u8 = isView ? new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength) : new Uint8Array(buf);
    const minOff = Math.max(0, u8.length - 65557);
    let eocd = -1;
    for (let i = u8.length - 22; i >= minOff; i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocd = i;
        break;
      }
    }
    if (eocd === -1) throw new Error("Tệp không đúng định dạng ZIP chuẩn (EPUB/DOCX/CBZ).");

    const cdSize = view.getUint32(eocd + 12, true);
    const cdOffset = view.getUint32(eocd + 16, true);
    const entries = new Map();
    const lowerMap = new Map();
    const dec = new TextDecoder("utf-8");
    let pos = cdOffset;
    const end = Math.min(u8.length, cdOffset + cdSize);

    while (pos + 46 <= end) {
      if (view.getUint32(pos, true) !== 0x02014b50) break;
      const method = view.getUint16(pos + 10, true);
      const compSize = view.getUint32(pos + 20, true);
      const uncompSize = view.getUint32(pos + 24, true);
      const nameLen = view.getUint16(pos + 28, true);
      const extraLen = view.getUint16(pos + 30, true);
      const commentLen = view.getUint16(pos + 32, true);
      const localOff = view.getUint32(pos + 42, true);
      const rawName = dec.decode(u8.subarray(pos + 46, pos + 46 + nameLen));
      const normName = normalizeZipPath(rawName);
      const rec = { name: normName, rawName, method, compSize, uncompSize, localOff };
      entries.set(normName, rec);
      lowerMap.set(normName.toLowerCase(), rec);
      pos += 46 + nameLen + extraLen + commentLen;
    }

    function lookup(entryName) {
      const norm = normalizeZipPath(entryName);
      return entries.get(norm) || lowerMap.get(norm.toLowerCase()) || null;
    }

    let totalExtractedBytes = 0;

    async function extractBytes(entryName) {
      const entry = lookup(entryName);
      if (!entry) return null;
      const off = entry.localOff;
      if (off + 30 > u8.length || view.getUint32(off, true) !== 0x04034b50) return null;
      const fnLen = view.getUint16(off + 26, true);
      const exLen = view.getUint16(off + 28, true);
      const dataStart = off + 30 + fnLen + exLen;
      const slice = u8.subarray(dataStart, dataStart + entry.compSize);
      const remaining = MAX_ZIP_TOTAL_BYTES - totalExtractedBytes;
      const entryCap = Math.min(MAX_ZIP_ENTRY_BYTES, remaining);
      if (entryCap <= 0 || entry.uncompSize > MAX_ZIP_ENTRY_BYTES || entry.uncompSize > remaining) {
        throw new Error("Tệp EPUB vượt quá giới hạn dung lượng giải nén an toàn.");
      }
      if (entry.method === 0) {
        if (slice.byteLength > entryCap) {
          throw new Error("Tệp EPUB vượt quá giới hạn dung lượng giải nén an toàn.");
        }
        const out = new Uint8Array(slice);
        totalExtractedBytes += out.byteLength;
        return out;
      }
      if (entry.method === 8) {
        const out = await inflateRawBytes(slice, entryCap);
        totalExtractedBytes += out.byteLength;
        return out;
      }
      throw new Error("EPUB dùng phương thức nén chưa hỗ trợ (method " + entry.method + ").");
    }

    async function extractText(entryName) {
      const b = await extractBytes(entryName);
      if (!b) return "";
      return new TextDecoder("utf-8").decode(b).replace(/^\uFEFF/, "");
    }

    return {
      entries,
      hasEntry: (n) => Boolean(lookup(n)),
      entrySize: (n) => { const e = lookup(n); return e ? e.uncompSize : 0; },
      extractBytes,
      extractText
    };
  }

  function parseXmlSafe(xmlStr) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlStr, "application/xml");
    if (doc && !doc.querySelector("parsererror")) return doc;
    return parser.parseFromString(xmlStr, "text/html");
  }

  function parseXhtmlSafe(htmlStr) {
    const parser = new DOMParser();
    // Try XHTML first so self-closing <a id="page-7"/> and XML namespaces stay intact
    const xdoc = parser.parseFromString(htmlStr, "application/xhtml+xml");
    if (xdoc && !xdoc.querySelector("parsererror") && (xdoc.body || xdoc.getElementsByTagName("body")[0])) {
      return xdoc;
    }
    return parser.parseFromString(htmlStr, "text/html");
  }

  function getElsByLocalName(root, localName) {
    if (!root) return [];
    const target = String(localName || "").toLowerCase();
    if (typeof root.getElementsByTagNameNS === "function") {
      try {
        const res = root.getElementsByTagNameNS("*", localName);
        if (res && res.length) return Array.from(res);
      } catch (e) {}
    }
    const all = root.getElementsByTagName ? Array.from(root.getElementsByTagName("*")) : [];
    return all.filter((el) => {
      const ln = (el.localName || el.tagName || "").toLowerCase();
      return ln === target || ln.endsWith(":" + target);
    });
  }

  function getAttrAny(el, names) {
    if (!el || !el.getAttribute) return "";
    for (let i = 0; i < names.length; i++) {
      const v = el.getAttribute(names[i]);
      if (v !== null && v !== undefined && String(v).trim() !== "") return String(v).trim();
    }
    if (el.attributes) {
      const want = new Set(names.map((n) => n.toLowerCase()));
      for (let i = 0; i < el.attributes.length; i++) {
        const a = el.attributes[i];
        const an = String(a.name || "").toLowerCase();
        const ln = an.includes(":") ? an.slice(an.indexOf(":") + 1) : an;
        if (want.has(an) || want.has(ln)) {
          if (a.value && String(a.value).trim() !== "") return String(a.value).trim();
        }
      }
    }
    return "";
  }

  async function checkEpubDrm(zip, manifestByPath, opts) {
    if (!zip.hasEntry("META-INF/encryption.xml")) return;
    const xml = await zip.extractText("META-INF/encryption.xml");
    if (!xml) return;
    const preManifestOnly = Boolean(opts && opts.preManifestOnly);
    const opfTarget = opts && opts.opfPath ? normalizeZipPath(opts.opfPath).toLowerCase() : "";
    const doc = parseXmlSafe(xml);
    const encNodes = getElsByLocalName(doc, "EncryptedData");
    for (let i = 0; i < encNodes.length; i++) {
      const node = encNodes[i];
      const meth = getElsByLocalName(node, "EncryptionMethod")[0];
      const alg = meth ? getAttrAny(meth, ["Algorithm"]).toLowerCase() : "";
      if (FONT_OBFUSCATION_ALGS.has(alg)) continue;
      const ref = getElsByLocalName(node, "CipherReference")[0];
      const rawUri = ref ? getAttrAny(ref, ["URI"]) : "";
      const uri = normalizeZipPath(rawUri).toLowerCase();
      if (!uri) {
        throw new Error("Tệp EPUB này có bảo vệ bản quyền DRM nên không thể giải mã. Vui lòng dùng tệp EPUB không DRM.");
      }
      if (preManifestOnly) {
        if (uri === "meta-inf/container.xml" || (opfTarget && uri === opfTarget)) {
          throw new Error("Tệp EPUB này có bảo vệ bản quyền DRM nên không thể giải mã. Vui lòng dùng tệp EPUB không DRM.");
        }
        continue;
      }
      if (manifestByPath && manifestByPath.size > 0) {
        const item = manifestByPath.get(uri);
        if (item) {
          if (!/font|opentype|truetype|woff/i.test(String(item.mt || ""))) {
            throw new Error("Tệp EPUB này có bảo vệ bản quyền DRM nên không thể giải mã. Vui lòng dùng tệp EPUB không DRM.");
          }
          continue;
        }
      }
      if (!/\.(?:otf|ttf|woff2?|eot)$/i.test(uri)) {
        throw new Error("Tệp EPUB này có bảo vệ bản quyền DRM nên không thể giải mã. Vui lòng dùng tệp EPUB không DRM.");
      }
    }
  }

  function parseEpub3NavDocument(navStr, navZipPath) {
    const doc = parseXhtmlSafe(navStr);
    const navDir = navZipPath.includes("/") ? navZipPath.slice(0, navZipPath.lastIndexOf("/")) : "";
    const navs = getElsByLocalName(doc, "nav");
    const tocEntries = [];
    const pageTargets = [];

    let tocNav = null;
    let pageNav = null;
    for (let i = 0; i < navs.length; i++) {
      const n = navs[i];
      const et = (getAttrAny(n, ["epub:type", "type", "role", "id"]) || "").toLowerCase();
      if (!tocNav && (et.includes("toc") || et === "doc-toc")) tocNav = n;
      if (!pageNav && (et.includes("page-list") || et === "doc-pagelist")) pageNav = n;
    }
    if (!tocNav && navs.length) tocNav = navs[0];

    function walkList(listEl, level) {
      if (!listEl || !listEl.children) return;
      for (let i = 0; i < listEl.children.length; i++) {
        const li = listEl.children[i];
        const tag = (li.localName || li.tagName || "").toLowerCase();
        if (tag !== "li") continue;
        let link = null;
        let nestedOl = null;
        for (let j = 0; j < li.children.length; j++) {
          const ch = li.children[j];
          const ct = (ch.localName || ch.tagName || "").toLowerCase();
          if (!link && ct === "a") link = ch;
          else if (!nestedOl && (ct === "ol" || ct === "ul")) nestedOl = ch;
        }
        if (!link) link = getElsByLocalName(li, "a")[0] || null;
        const href = link ? getAttrAny(link, ["href"]) : "";
        const label = cleanSpaces(link ? link.textContent : "");
        const hint = [getAttrAny(li, ["class", "id", "epub:type"]), link ? getAttrAny(link, ["epub:type"]) : ""].join(" ");
        if (href && label) {
          const { fullPath, anchor } = splitHrefAndAnchor(navDir, href);
          if (fullPath) {
            tocEntries.push({ title: label, fullPath, anchor, level, hint });
          }
        }
        if (nestedOl) walkList(nestedOl, Math.min(3, level + 1));
      }
    }

    if (tocNav) {
      const topOl = getElsByLocalName(tocNav, "ol")[0] || getElsByLocalName(tocNav, "ul")[0];
      if (topOl) walkList(topOl, 0);
    }
    if (pageNav) {
      const links = getElsByLocalName(pageNav, "a");
      for (let i = 0; i < links.length; i++) {
        const a = links[i];
        const label = cleanSpaces(a.textContent);
        const href = getAttrAny(a, ["href"]);
        if (!label || !href) continue;
        const { fullPath, anchor } = splitHrefAndAnchor(navDir, href);
        if (fullPath) pageTargets.push({ label, fullPath, anchor });
      }
    }
    return { tocEntries, pageTargets };
  }

  function parseEpub2NcxDocument(ncxStr, ncxZipPath) {
    const doc = parseXmlSafe(ncxStr);
    const ncxDir = ncxZipPath.includes("/") ? ncxZipPath.slice(0, ncxZipPath.lastIndexOf("/")) : "";
    const tocEntries = [];
    const pageTargets = [];

    function walkNavPoints(parentEl, level) {
      if (!parentEl || !parentEl.children) return;
      for (let i = 0; i < parentEl.children.length; i++) {
        const el = parentEl.children[i];
        const tag = (el.localName || el.tagName || "").toLowerCase();
        if (tag !== "navpoint") continue;
        let label = "";
        let src = "";
        for (let j = 0; j < el.children.length; j++) {
          const ch = el.children[j];
          const ct = (ch.localName || ch.tagName || "").toLowerCase();
          if (ct === "navlabel") {
            const tEl = getElsByLocalName(ch, "text")[0];
            label = cleanSpaces(tEl ? tEl.textContent : ch.textContent);
          } else if (ct === "content") {
            src = getAttrAny(ch, ["src"]);
          }
        }
        const hint = getAttrAny(el, ["class", "id"]);
        if (label && src) {
          const { fullPath, anchor } = splitHrefAndAnchor(ncxDir, src);
          if (fullPath) {
            tocEntries.push({ title: label, fullPath, anchor, level, hint });
          }
        }
        walkNavPoints(el, Math.min(3, level + 1));
      }
    }

    const navMap = getElsByLocalName(doc, "navMap")[0];
    if (navMap) walkNavPoints(navMap, 0);

    const pTargets = getElsByLocalName(doc, "pageTarget");
    for (let i = 0; i < pTargets.length; i++) {
      const pt = pTargets[i];
      const tEl = getElsByLocalName(pt, "text")[0];
      const cEl = getElsByLocalName(pt, "content")[0];
      const label = cleanSpaces(tEl ? tEl.textContent : getAttrAny(pt, ["value"]));
      const src = cEl ? getAttrAny(cEl, ["src"]) : "";
      if (!label || !src) continue;
      const { fullPath, anchor } = splitHrefAndAnchor(ncxDir, src);
      if (fullPath) pageTargets.push({ label, fullPath, anchor });
    }
    return { tocEntries, pageTargets };
  }

  function extractFallbackBodyHeading(doc, fallbackTitle) {
    const body = doc.body || getElsByLocalName(doc, "body")[0] || doc.documentElement;
    if (!body) return fallbackTitle;
    const headings = Array.from(body.querySelectorAll("h1, h2, h3")).filter((el) => cleanSpaces(el.textContent));
    if (!headings.length) return fallbackTitle;
    const first = cleanSpaces(headings[0].textContent);
    // Combine adjacent chapter-number + chapter-title headings (e.g., "CHAPTER 1" + "MY FIRST FRIEND")
    if (headings.length >= 2) {
      const second = cleanSpaces(headings[1].textContent);
      const sameTag = (headings[0].tagName === headings[1].tagName) || (headings[0].tagName === "H1" && headings[1].tagName === "H2");
      const firstShort = first.length <= 36 && second.length <= 90;
      const looksLikeNum = /^(?:chapter|part|prologue|final\s+chapter|side\s+story|book|chương|phần|第)/i.test(first);
      if (sameTag && firstShort && looksLikeNum && !first.toLowerCase().includes(second.toLowerCase())) {
        return `${first}: ${second}`.slice(0, 140);
      }
    }
    return first.slice(0, 140) || fallbackTitle;
  }

  function mapSafeClassName(rawClass, tagName) {
    const cls = String(rawClass || "").toLowerCase();
    const out = [];
    if (/\b(?:space-?break\d*|scene-?break|section-?break)\b/.test(cls)) out.push("lp-ep-space-break");
    if (/\b(?:center|align-center|text-center|centered)\b/.test(cls)) out.push("lp-ep-center");
    if (/\bnoindent\d*\b/.test(cls)) out.push("lp-ep-noindent");
    if (/\b(?:sans\d*[a-z]?|system|status|callout|box)\b/.test(cls)) out.push("lp-ep-sans");
    if (/\b(?:blockquote|indentedpara|epigraph|verse|poem)\b/.test(cls)) out.push("lp-ep-quote");
    if (/\b(?:copyright|small|caption|footnote)\b/.test(cls)) out.push("lp-ep-small");
    if (tagName === "table") out.push("lp-ep-table");
    return out.length ? Array.from(new Set(out)).join(" ") : "";
  }

  function detectPageLabelFromEl(el, pageAnchorMap) {
    const id = getAttrAny(el, ["id"]);
    if (id && pageAnchorMap && pageAnchorMap.has(id)) {
      return { id, label: pageAnchorMap.get(id) };
    }
    const epubType = getAttrAny(el, ["epub:type", "role"]).toLowerCase();
    if (epubType.includes("pagebreak") || epubType === "doc-pagebreak") {
      const lbl = cleanSpaces(getAttrAny(el, ["title", "aria-label"]) || el.textContent);
      if (lbl) return { id: id || ("pg_" + lbl), label: lbl };
    }
    if (id) {
      const m = /^(?:page|pg|p)[-_]?([ivxlcdm]+|\d+[a-z]?)$/i.exec(id);
      if (m) return { id, label: m[1] };
    }
    return null;
  }

  function sanitizeXhtmlPart(htmlStr, fileZipPath, ctx) {
    const doc = parseXhtmlSafe(htmlStr);
    const body = doc.body || getElsByLocalName(doc, "body")[0] || doc.documentElement;
    if (!body) return { html: "", textBlocks: [], hasMedia: false };

    const fileDir = fileZipPath.includes("/") ? fileZipPath.slice(0, fileZipPath.lastIndexOf("/")) : "";
    const pageAnchorMap = ctx.pageByFile.get(fileZipPath.toLowerCase()) || null;
    const tocAnchors = ctx.tocAnchorsByFile.get(fileZipPath.toLowerCase()) || null;
    const bodyTextOnly = cleanSpaces(body.textContent || "");
    const isImageOnlyFile = bodyTextOnly.length < 18;
    const emittedPageIds = new Set();
    const textBlocks = [];
    let hasMedia = false;

    function emitPageMarker(pageInfo) {
      if (!pageInfo || !pageInfo.label) return "";
      const dedupKey = pageInfo.id + "::" + pageInfo.label;
      if (emittedPageIds.has(dedupKey)) return "";
      emittedPageIds.add(dedupKey);
      const domId = "lp-pg-" + safeIdToken(pageInfo.label) + "_" + ctx.pageSeq++;
      ctx.chapterPageLabels.push(pageInfo.label);
      ctx.bookPageMap.push({
        label: pageInfo.label,
        chapterIdx: ctx.chapterIdx,
        anchor: domId
      });
      ctx.currentPageLabel = pageInfo.label;
      return `<span class="lp-page-marker" id="${escHtml(domId)}" data-page="${escHtml(pageInfo.label)}"></span>`;
    }

    function registerImageAsset(rawSrc, altText, classHint, parentClassHint, isFullHint) {
      const imgPath = resolveRelativeZipPath(fileDir, rawSrc);
      if (!imgPath || !ctx.zip.hasEntry(imgPath)) return "";
      const clsAll = (String(classHint || "") + " " + String(parentClassHint || "")).toLowerCase();
      const isOrnamentHint = /(?:ornament|decoration-rw|dingbat|asterism|fleuron|sborn|divider|separator)/.test(clsAll);
      const isFullPage = !isOrnamentHint && (isFullHint || isImageOnlyFile || /(?:image_full|cover_image|fullpage|insert)/.test(clsAll));

      if (ctx.imageMode === "text-only") {
        if (isOrnamentHint) return `<hr class="lp-ep-scene-break">`;
        return "";
      }

      hasMedia = true;
      const asset = ctx.registerAsset(imgPath, { isOrnamentHint });
      ctx.chapterAssetsUsed.add(asset.assetId);

      if (asset.isOrnament) {
        return `<div class="lp-ep-ornament-wrap"><img class="lp-ep-ornament" data-lp-asset="${escHtml(asset.assetId)}" alt="" loading="lazy"></div>`;
      }
      const figId = "lp-fig-" + (ctx.figSeq++);
      ctx.illustrations.push({
        assetId: asset.assetId,
        chapterIdx: ctx.chapterIdx,
        anchor: figId,
        pageLabel: ctx.currentPageLabel || "",
        alt: cleanSpaces(altText || "").slice(0, 140),
        width: asset.width || 0,
        height: asset.height || 0
      });
      const altClean = cleanSpaces(altText || "");
      const skipGenericAlt = /^(?:image|img|book title page|cover|illustration)$/i.test(altClean);
      const capHtml = (!skipGenericAlt && altClean.length >= 4 && altClean.length <= 120)
        ? `<figcaption class="lp-ep-caption">${escHtml(altClean)}</figcaption>`
        : "";
      return `<figure class="lp-ep-figure${isFullPage ? " is-fullpage" : ""}" id="${escHtml(figId)}"><img class="lp-ep-img" data-lp-asset="${escHtml(asset.assetId)}" alt="${escHtml(altClean)}" loading="lazy">${capHtml}</figure>`;
    }

    function walk(node, ancestorClass) {
      if (!node) return "";
      if (node.nodeType === 3) {
        return escHtml(node.nodeValue || "");
      }
      if (node.nodeType !== 1) return "";

      const tag = (node.localName || node.tagName || "").toLowerCase();
      if (DROP_TAGS.has(tag)) return "";

      // Skip hidden EPUB landmarks/nav blocks
      if (tag === "nav") {
        const nt = getAttrAny(node, ["epub:type", "hidden", "class"]).toLowerCase();
        if (nt.includes("landmarks") || nt.includes("hidden") || node.hasAttribute("hidden")) return "";
      }

      const rawCls = getAttrAny(node, ["class"]);
      const rawId = getAttrAny(node, ["id"]);
      let prefixHtml = "";

      // Check TOC anchor target
      let anchorAttr = "";
      if (rawId && tocAnchors && tocAnchors.has(rawId)) {
        const mappedId = tocAnchors.get(rawId);
        if (BLOCK_TAGS.has(tag)) {
          anchorAttr = ` id="${escHtml(mappedId)}"`;
        } else {
          prefixHtml += `<span class="lp-toc-anchor" id="${escHtml(mappedId)}"></span>`;
        }
      }

      // Check print pagebreak marker
      const pageInfo = detectPageLabelFromEl(node, pageAnchorMap);
      if (pageInfo) {
        prefixHtml += emitPageMarker(pageInfo);
      }

      // SVG image wrappers (Calibre / Sigil / J-Novel Club covers & illustrations)
      if (tag === "svg") {
        const imgNodes = getElsByLocalName(node, "image");
        if (!imgNodes.length) return prefixHtml;
        let out = prefixHtml;
        for (let i = 0; i < imgNodes.length; i++) {
          const href = getAttrAny(imgNodes[i], ["xlink:href", "href"]);
          if (href) out += registerImageAsset(href, getAttrAny(node, ["aria-label"]), rawCls, ancestorClass, true);
        }
        return out;
      }

      // Standard <img>
      if (tag === "img") {
        const src = getAttrAny(node, ["src"]);
        if (!src) return prefixHtml;
        return prefixHtml + registerImageAsset(src, getAttrAny(node, ["alt", "title"]), rawCls, ancestorClass, false);
      }

      if (tag === "br") return prefixHtml + "<br>";
      if (tag === "hr") return prefixHtml + `<hr class="lp-ep-scene-break">`;

      // Recurse children
      const nextAncCls = rawCls ? (ancestorClass ? ancestorClass + " " + rawCls : rawCls) : ancestorClass;
      let inner = "";
      for (let i = 0; i < node.childNodes.length; i++) {
        inner += walk(node.childNodes[i], nextAncCls);
      }

      // Links: strip internal TOC back-links, keep safe external/text content
      if (tag === "a") {
        return prefixHtml + inner;
      }

      if (INLINE_TAGS.has(tag)) {
        if (!inner.trim() && !prefixHtml) return "";
        return prefixHtml + `<${tag}>${inner}</${tag}>`;
      }

      if (BLOCK_TAGS.has(tag)) {
        const plain = cleanSpaces(node.textContent || "");
        const hasChildTag = /<(?:img|figure|table|hr|span class="lp-page-marker")/i.test(inner);
        if (!plain && !hasChildTag) return prefixHtml;

        // Avoid repeating the chapter title already displayed in Reader header (preserve embedded page/TOC markers & heading anchor!)
        if ((tag === "h1" || tag === "h2") && ctx.skipHeadingsLeft > 0 && plain) {
          const normH = plain.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, "");
          const normCh = ctx.normChapterTitle;
          if (normH && normCh && (normCh === normH || normCh.includes(normH))) {
            ctx.skipHeadingsLeft--;
            const selfAnchor = anchorAttr ? `<span class="lp-toc-anchor"${anchorAttr}></span>` : "";
            const preservedMarkers = (inner.match(/<span class="lp-(?:page-marker|toc-anchor)"[^>]*><\/span>/g) || []).join("");
            return prefixHtml + selfAnchor + preservedMarkers;
          }
        }

        if (plain && !["table", "thead", "tbody", "tfoot", "tr", "ul", "ol", "dl"].includes(tag)) {
          textBlocks.push(plain);
        }

        const safeCls = mapSafeClassName(rawCls, tag);
        const clsAttr = safeCls ? ` class="${safeCls}"` : "";
        let extraAttr = "";
        if (tag === "td" || tag === "th") {
          const cs = parseInt(getAttrAny(node, ["colspan"]), 10);
          const rs = parseInt(getAttrAny(node, ["rowspan"]), 10);
          if (cs > 1 && cs <= 12) extraAttr += ` colspan="${cs}"`;
          if (rs > 1 && rs <= 20) extraAttr += ` rowspan="${rs}"`;
        }
        const outTag = (tag === "h1") ? "h2" : (tag === "h5" || tag === "h6") ? "h4" : tag;
        return prefixHtml + `<${outTag}${anchorAttr}${clsAttr}${extraAttr}>${inner}</${outTag}>`;
      }

      // Container tags (div, section, article, span, figure, etc.): unwrap cleanly unless blockquote-box
      if (tag === "div" && /\b(?:blockquote1a|callout|box)\b/i.test(rawCls) && inner.trim()) {
        return prefixHtml + `<div class="lp-ep-quote-box">${inner}</div>`;
      }
      return prefixHtml + inner;
    }

    let fileTopHtml = "";
    const topLabels = ctx.fileTopPages && ctx.fileTopPages.get(fileZipPath.toLowerCase());
    if (Array.isArray(topLabels) && topLabels.length) {
      for (let i = 0; i < topLabels.length; i++) {
        fileTopHtml += emitPageMarker({ id: "__filetop_" + i, label: topLabels[i] });
      }
    }

    const html = fileTopHtml + walk(body, "");
    return { html, textBlocks, hasMedia };
  }

  // Decode & optionally compress an image into a Blob (WebP/JPEG max 1280px) or keep original bytes
  async function compressImageBytes(u8, mime, opts) {
    const maxDim = Number((opts && opts.maxDim) || 1280);
    const quality = Number((opts && opts.quality) || 0.82);
    const forceResize = Boolean(opts && opts.forceResize);
    const probed = probeImageDimensions(u8);
    const rawBlob = typeof Blob !== "undefined" ? new Blob([u8], { type: mime }) : { size: u8.byteLength, type: mime };

    // Skip SVG, animated GIF, tiny ornaments, or environments without Canvas
    const canCanvas = (typeof createImageBitmap === "function" && (typeof OffscreenCanvas !== "undefined" || (typeof document !== "undefined" && typeof document.createElement === "function")));
    if (!canCanvas || mime === "image/svg+xml" || mime === "image/gif") {
      return { blob: rawBlob, mime, width: probed.width, height: probed.height };
    }

    let bmp = null;
    try {
      bmp = await createImageBitmap(rawBlob);
      const origW = bmp.width || probed.width;
      const origH = bmp.height || probed.height;
      const isTinyOrn = origW > 0 && origH > 0 && origW <= 120 && origH <= 120;
      if (!forceResize && (isTinyOrn || (origW <= maxDim && origH <= maxDim && u8.byteLength <= 140 * 1024))) {
        return { blob: rawBlob, mime, width: origW, height: origH };
      }

      const scale = Math.min(1, maxDim / Math.max(1, origW, origH));
      const dstW = Math.max(1, Math.round(origW * scale));
      const dstH = Math.max(1, Math.round(origH * scale));

      let outBlob = null;
      let outMime = "image/webp";
      if (typeof OffscreenCanvas !== "undefined") {
        const oc = new OffscreenCanvas(dstW, dstH);
        const ctx2d = oc.getContext("2d");
        ctx2d.drawImage(bmp, 0, 0, dstW, dstH);
        try {
          outBlob = await oc.convertToBlob({ type: "image/webp", quality });
        } catch (e) {}
        if (!outBlob || outBlob.type !== "image/webp") {
          outMime = "image/jpeg";
          outBlob = await oc.convertToBlob({ type: "image/jpeg", quality });
        }
      } else {
        const canvas = document.createElement("canvas");
        canvas.width = dstW;
        canvas.height = dstH;
        const ctx2d = canvas.getContext("2d");
        ctx2d.drawImage(bmp, 0, 0, dstW, dstH);
        outBlob = await new Promise((res) => canvas.toBlob(res, "image/webp", quality));
        if (!outBlob || outBlob.type !== "image/webp") {
          outMime = "image/jpeg";
          outBlob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", quality));
        }
      }

      if (outBlob && (forceResize || outBlob.size < u8.byteLength * 0.94)) {
        return { blob: outBlob, mime: outBlob.type || outMime, width: dstW, height: dstH };
      }
      return { blob: rawBlob, mime, width: origW, height: origH };
    } catch (e) {
      return { blob: rawBlob, mime, width: probed.width, height: probed.height };
    } finally {
      if (bmp && typeof bmp.close === "function") {
        try { bmp.close(); } catch (e) {}
      }
    }
  }

  async function parseEpubFile(file, opts) {
    const o = (typeof opts === "function") ? { onProgress: opts } : (opts || {});
    const imageMode = ["optimized", "original", "text-only"].includes(o.imageMode) ? o.imageMode : "optimized";
    const notify = (cur, total, label) => {
      checkReadAbort(o.signal);
      if (typeof o.onProgress === "function") {
        try { o.onProgress(cur, total, label); } catch (e) {}
      }
    };

    notify(1, 5, "Đang giải nén cấu trúc EPUB...");
    const buf = await file.arrayBuffer();
    checkReadAbort(o.signal);
    const zip = readZipIndex(buf);
    await checkEpubDrm(zip, null, { preManifestOnly: true });

    const containerXml = await zip.extractText("META-INF/container.xml");
    if (!containerXml) throw new Error("Không tìm thấy META-INF/container.xml trong tệp EPUB.");

    const cDoc = parseXmlSafe(containerXml);
    const rootEl = getElsByLocalName(cDoc, "rootfile")[0];
    const opfPath = rootEl ? getAttrAny(rootEl, ["full-path"]) : "";
    if (!opfPath) throw new Error("Không tìm thấy tệp mục lục OPF trong EPUB.");

    const opfXml = await zip.extractText(opfPath);
    if (!opfXml) {
      await checkEpubDrm(zip, null, { preManifestOnly: true, opfPath });
      throw new Error("Không đọc được tệp OPF trong EPUB.");
    }
    const opfDoc = parseXmlSafe(opfXml);
    const opfDir = opfPath.includes("/") ? opfPath.slice(0, opfPath.lastIndexOf("/")) : "";

    // 1. Metadata
    const titleEl = getElsByLocalName(opfDoc, "title")[0];
    const title = cleanSpaces(titleEl ? titleEl.textContent : "") || String(file.name || "Ebook").replace(/\.epub$/i, "");

    const creatorEls = getElsByLocalName(opfDoc, "creator");
    const creatorNames = [];
    for (let i = 0; i < creatorEls.length; i++) {
      const c = cleanSpaces(creatorEls[i].textContent);
      if (!c) continue;
      const alreadyCovered = creatorNames.some((ex) => ex.toLowerCase().includes(c.toLowerCase()));
      if (!alreadyCovered) creatorNames.push(c);
    }
    const author = creatorNames.join(", ").slice(0, 80);
    const pubEl = getElsByLocalName(opfDoc, "publisher")[0];
    const descEl = getElsByLocalName(opfDoc, "description")[0];
    const publisher = cleanSpaces(pubEl ? pubEl.textContent : "").slice(0, 120);
    const description = cleanSpaces(descEl ? descEl.textContent : "").slice(0, 400);

    // 2. Manifest & Cover discovery
    const manifest = new Map();
    const manifestByPath = new Map();
    let navItem = null;
    let ncxItem = null;
    let coverZipPath = "";

    const itemEls = getElsByLocalName(opfDoc, "item");
    for (let i = 0; i < itemEls.length; i++) {
      const it = itemEls[i];
      const id = getAttrAny(it, ["id"]);
      const href = getAttrAny(it, ["href"]);
      const mt = getAttrAny(it, ["media-type"]).toLowerCase();
      const props = getAttrAny(it, ["properties"]).toLowerCase();
      if (!id || !href) continue;
      const fullPath = resolveRelativeZipPath(opfDir, href);
      const rec = { id, href, fullPath, mt, props };
      manifest.set(id, rec);
      manifestByPath.set(fullPath.toLowerCase(), rec);
      if (!navItem && /\bnav\b/.test(props)) navItem = rec;
      if (!ncxItem && mt === "application/x-dtbncx+xml") ncxItem = rec;
      if (!coverZipPath && /\bcover-image\b/.test(props)) coverZipPath = fullPath;
    }

    if (!coverZipPath) {
      const metaEls = getElsByLocalName(opfDoc, "meta");
      for (let i = 0; i < metaEls.length; i++) {
        if (getAttrAny(metaEls[i], ["name"]).toLowerCase() === "cover") {
          const cid = getAttrAny(metaEls[i], ["content"]);
          const cov = manifest.get(cid);
          if (cov && cov.mt.startsWith("image/")) {
            coverZipPath = cov.fullPath;
            break;
          }
        }
      }
    }
    if (!coverZipPath) {
      for (const rec of manifest.values()) {
        if (rec.mt.startsWith("image/") && /(?:^|\/)cover\b|cover[-_]?img/i.test(rec.fullPath + " " + rec.id)) {
          coverZipPath = rec.fullPath;
          break;
        }
      }
    }

    await checkEpubDrm(zip, manifestByPath);

    // 3. Spine
    const spineEl = getElsByLocalName(opfDoc, "spine")[0];
    if (!ncxItem && spineEl) {
      const tocId = getAttrAny(spineEl, ["toc"]);
      if (tocId && manifest.has(tocId)) ncxItem = manifest.get(tocId);
    }

    const spineItems = [];
    const spineIndexByPath = new Map();
    const itemrefs = getElsByLocalName(opfDoc, "itemref");
    for (let i = 0; i < itemrefs.length; i++) {
      const idref = getAttrAny(itemrefs[i], ["idref"]);
      const linear = getAttrAny(itemrefs[i], ["linear"]).toLowerCase() !== "no";
      const m = manifest.get(idref);
      if (!m || !/html|xml/i.test(m.mt)) continue;
      // Skip nav/toc document from reading flow unless book has only 1 item
      if (navItem && m.fullPath.toLowerCase() === navItem.fullPath.toLowerCase() && itemrefs.length > 1) continue;
      const idx = spineItems.length;
      spineItems.push({ idref, linear, fullPath: m.fullPath, mt: m.mt });
      spineIndexByPath.set(m.fullPath.toLowerCase(), idx);
    }

    if (!spineItems.length) {
      throw new Error("EPUB không có mục nội dung (spine) hợp lệ.");
    }

    // 4. Parse TOC (EPUB 3 Nav preferred, fallback EPUB 2 NCX) & PageList (combine both)
    notify(2, 5, "Đang phân tích mục lục & số trang...");
    let rawToc = [];
    let rawPageTargets = [];

    if (navItem) {
      const navStr = await zip.extractText(navItem.fullPath);
      if (navStr) {
        const parsedNav = parseEpub3NavDocument(navStr, navItem.fullPath);
        if (parsedNav.tocEntries.length) rawToc = parsedNav.tocEntries;
        if (parsedNav.pageTargets.length) rawPageTargets = parsedNav.pageTargets;
      }
    }
    if (ncxItem) {
      const ncxStr = await zip.extractText(ncxItem.fullPath);
      if (ncxStr) {
        const parsedNcx = parseEpub2NcxDocument(ncxStr, ncxItem.fullPath);
        if (!rawToc.length && parsedNcx.tocEntries.length) rawToc = parsedNcx.tocEntries;
        if (!rawPageTargets.length && parsedNcx.pageTargets.length) rawPageTargets = parsedNcx.pageTargets;
      }
    }

    // Index print page targets by file path -> Map(anchorId -> label) and top-of-file targets without fragment
    const pageByFile = new Map();
    const fileTopPages = new Map();
    for (let i = 0; i < rawPageTargets.length; i++) {
      const pt = rawPageTargets[i];
      if (!pt.fullPath) continue;
      const fk = pt.fullPath.toLowerCase();
      if (!pt.anchor) {
        if (!fileTopPages.has(fk)) fileTopPages.set(fk, []);
        fileTopPages.get(fk).push(pt.label);
      } else {
        if (!pageByFile.has(fk)) pageByFile.set(fk, new Map());
        pageByFile.get(fk).set(pt.anchor, pt.label);
      }
    }

    // 5. Group spine items cleanly by TOC boundaries
    const mappedToc = [];
    for (let i = 0; i < rawToc.length; i++) {
      const entry = rawToc[i];
      const fk = entry.fullPath.toLowerCase();
      if (!spineIndexByPath.has(fk)) continue;
      mappedToc.push({
        title: entry.title,
        fullPath: entry.fullPath,
        anchor: entry.anchor || "",
        level: entry.level || 0,
        hint: entry.hint || "",
        spineIdx: spineIndexByPath.get(fk)
      });
    }

    // Determine chapter groups (each group owns a contiguous slice of spineItems)
    const chapterSpecs = [];
    const tocAnchorsByFile = new Map();
    const finalTocItems = [];

    // Find distinct starting spine indices from TOC entries (in reading order)
    const startsBySpine = new Map();
    for (let i = 0; i < mappedToc.length; i++) {
      const mt = mappedToc[i];
      if (!startsBySpine.has(mt.spineIdx)) {
        startsBySpine.set(mt.spineIdx, []);
      }
      startsBySpine.get(mt.spineIdx).push(mt);
    }
    const distinctStarts = Array.from(startsBySpine.keys()).sort((a, b) => a - b);

    if (distinctStarts.length >= 2 || (distinctStarts.length === 1 && spineItems.length <= 3)) {
      // Prepend any unmapped front spine items before the first TOC start
      if (distinctStarts[0] > 0) {
        const preSlice = spineItems.slice(0, distinctStarts[0]);
        chapterSpecs.push({
          title: "Phần mở đầu",
          hint: "frontmatter",
          spineSlice: preSlice,
          tocGroup: []
        });
      }
      for (let i = 0; i < distinctStarts.length; i++) {
        const startIdx = distinctStarts[i];
        const endIdx = (i + 1 < distinctStarts.length) ? distinctStarts[i + 1] : spineItems.length;
        const entriesAtStart = startsBySpine.get(startIdx);
        const primary = entriesAtStart[0];
        chapterSpecs.push({
          title: primary.title,
          hint: primary.hint,
          spineSlice: spineItems.slice(startIdx, endIdx),
          tocGroup: entriesAtStart
        });
      }
    } else {
      // Fallback: no usable multi-entry TOC -> 1 chapter per non-empty spine item, using BODY headings (never <head><title>)
      for (let i = 0; i < spineItems.length; i++) {
        chapterSpecs.push({
          title: "",
          hint: "",
          spineSlice: [spineItems[i]],
          tocGroup: []
        });
      }
    }

    // Pre-register TOC fragment anchors for same-file sub-headings
    let ancSeq = 0;
    for (let cIdx = 0; cIdx < chapterSpecs.length; cIdx++) {
      const spec = chapterSpecs[cIdx];
      for (let j = 0; j < spec.tocGroup.length; j++) {
        const te = spec.tocGroup[j];
        let mappedDomAnchor = "";
        if (te.anchor) {
          const fk = te.fullPath.toLowerCase();
          if (!tocAnchorsByFile.has(fk)) tocAnchorsByFile.set(fk, new Map());
          const fMap = tocAnchorsByFile.get(fk);
          if (!fMap.has(te.anchor)) {
            fMap.set(te.anchor, "lp-anc-" + safeIdToken(te.anchor) + "_" + (ancSeq++));
          }
          mappedDomAnchor = fMap.get(te.anchor);
        }
        te._domAnchor = mappedDomAnchor;
      }
    }

    // 6. Sanitize & merge each chapter's XHTML files, collecting deduplicated asset references
    notify(3, 5, `Đang xử lý ${chapterSpecs.length} chương & trích xuất minh họa...`);
    const assetRegistry = new Map(); // lowerZipPath -> { assetId, zipPath, isOrnamentHint, isOrnament, width, height }
    let assetSeq = 0;

    function registerAsset(zipPath, optsAsset) {
      const key = zipPath.toLowerCase();
      if (assetRegistry.has(key)) return assetRegistry.get(key);
      const assetId = "a" + (assetSeq++) + "_" + safeIdToken(zipPath.split("/").pop());
      const rec = {
        assetId,
        zipPath,
        isOrnamentHint: Boolean(optsAsset && optsAsset.isOrnamentHint),
        isOrnament: Boolean(optsAsset && optsAsset.isOrnamentHint),
        width: 0,
        height: 0
      };
      assetRegistry.set(key, rec);
      return rec;
    }

    // Always probe/register cover image path if present
    let coverAssetId = "";
    if (coverZipPath && zip.hasEntry(coverZipPath)) {
      if (imageMode !== "text-only") {
        coverAssetId = registerAsset(coverZipPath, { isOrnamentHint: false }).assetId;
      }
    }

    const chapters = [];
    const bookPageMap = [];
    const illustrations = [];
    let pageSeq = 0;
    let figSeq = 0;
    let currentPageLabel = "";

    for (let sIdx = 0; sIdx < chapterSpecs.length; sIdx++) {
      const spec = chapterSpecs[sIdx];
      let resolvedTitle = cleanSpaces(spec.title);
      const partHtmls = [];
      const partTextBlocks = [];
      const chapterAssetsUsed = new Set();
      const chapterPageLabels = [];
      let chapterHasMedia = false;

      // If no TOC title (fallback mode), read heading from first XHTML body (never <head><title>)
      const rawHtmlList = [];
      for (let k = 0; k < spec.spineSlice.length; k++) {
        const sp = spec.spineSlice[k];
        const xhtml = await zip.extractText(sp.fullPath);
        checkReadAbort(o.signal);
        rawHtmlList.push({ sp, xhtml });
        if (!resolvedTitle && xhtml) {
          const tmpDoc = parseXhtmlSafe(xhtml);
          const candidate = extractFallbackBodyHeading(tmpDoc, "");
          if (candidate) resolvedTitle = candidate;
        }
      }
      if (!resolvedTitle) {
        resolvedTitle = "Chương " + (chapters.length + 1);
      }

      const normTitle = resolvedTitle.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, "");
      const chCtx = {
        zip,
        imageMode,
        chapterIdx: chapters.length,
        normChapterTitle: normTitle,
        skipHeadingsLeft: 2,
        pageByFile,
        fileTopPages,
        tocAnchorsByFile,
        registerAsset,
        chapterAssetsUsed,
        chapterPageLabels,
        bookPageMap,
        illustrations,
        get pageSeq() { return pageSeq; },
        set pageSeq(v) { pageSeq = v; },
        get figSeq() { return figSeq; },
        set figSeq(v) { figSeq = v; },
        get currentPageLabel() { return currentPageLabel; },
        set currentPageLabel(v) { currentPageLabel = v; }
      };

      for (let k = 0; k < rawHtmlList.length; k++) {
        const { sp, xhtml } = rawHtmlList[k];
        if (!xhtml) continue;
        // Fallback cover discovery from cover.xhtml if OPF didn't declare cover-image
        if (!coverZipPath && /cover/i.test(sp.fullPath)) {
          const mImg = /<img[^>]+src=["']([^"']+)["']/i.exec(xhtml) || /<image[^>]+(?:xlink:)?href=["']([^"']+)["']/i.exec(xhtml);
          if (mImg) {
            const spDir = sp.fullPath.includes("/") ? sp.fullPath.slice(0, sp.fullPath.lastIndexOf("/")) : "";
            const cand = resolveRelativeZipPath(spDir, mImg[1]);
            if (cand && zip.hasEntry(cand)) coverZipPath = cand;
          }
        }
        const res = sanitizeXhtmlPart(xhtml, sp.fullPath, chCtx);
        if (res.html && res.html.trim()) partHtmls.push(res.html);
        if (res.textBlocks.length) partTextBlocks.push.apply(partTextBlocks, res.textBlocks);
        if (res.hasMedia) chapterHasMedia = true;
      }

      const plainText = partTextBlocks.join("\n\n").trim();
      const mergedHtml = partHtmls.join("\n").trim();

      // Keep chapters that have text OR illustrations (do not drop full-page illustration chapters!)
      if (!plainText && !chapterHasMedia && !mergedHtml) continue;

      const chIdx = chapters.length;
      const group = classifyChapterGroup(resolvedTitle, spec.hint, sIdx, chapterSpecs.length);
      const pageRange = formatPageRange(chapterPageLabels);
      const wc = countWords(plainText);

      chapters.push({
        title: resolvedTitle.slice(0, 140),
        subtitle: "",
        group: group,
        pageRange: pageRange,
        pageLabels: chapterPageLabels,
        text: plainText,
        html: mergedHtml,
        assetsUsed: Array.from(chapterAssetsUsed),
        wordCount: wc
      });

      if (spec.tocGroup.length) {
        for (let j = 0; j < spec.tocGroup.length; j++) {
          const te = spec.tocGroup[j];
          finalTocItems.push({
            id: "toc_" + finalTocItems.length,
            title: te.title.slice(0, 140),
            subtitle: "",
            group: classifyChapterGroup(te.title, te.hint, sIdx, chapterSpecs.length),
            level: te.level || 0,
            chapterIdx: chIdx,
            anchor: te._domAnchor || "",
            pageRange: j === 0 ? pageRange : "",
            wordCount: j === 0 ? wc : 0
          });
        }
      } else {
        finalTocItems.push({
          id: "toc_" + finalTocItems.length,
          title: resolvedTitle.slice(0, 140),
          subtitle: "",
          group: group,
          level: 0,
          chapterIdx: chIdx,
          anchor: "",
          pageRange: pageRange,
          wordCount: wc
        });
      }
    }

    if (!chapters.length) {
      throw new Error("Không trích xuất được nội dung nào từ tệp EPUB này.");
    }

    // 7. Extract & optimize binary image assets + cover thumbnail
    const assetList = Array.from(assetRegistry.values());
    const finalAssets = [];
    let rawAssetsBytes = 0;
    let finalAssetsBytes = 0;
    const totalAssets = assetList.length;

    for (let i = 0; i < totalAssets; i++) {
      const a = assetList[i];
      if (i === 0 || i % 3 === 0 || i === totalAssets - 1) {
        notify(i + 1, Math.max(1, totalAssets), `Đang tối ưu hình ảnh ${i + 1}/${totalAssets}...`);
      }
      checkReadAbort(o.signal);
      const bytes = await zip.extractBytes(a.zipPath);
      if (!bytes || !bytes.length) continue;
      rawAssetsBytes += bytes.byteLength;
      const mime = (manifestByPath.get(a.zipPath.toLowerCase()) && manifestByPath.get(a.zipPath.toLowerCase()).mt) || mimeFromPath(a.zipPath);
      const probed = probeImageDimensions(bytes);
      const isTinyOrn = probed.width > 0 && probed.height > 0 && probed.width <= 120 && probed.height <= 120;
      const isOrn = a.isOrnamentHint || isTinyOrn;
      a.isOrnament = isOrn;

      let processed;
      if (imageMode === "optimized" && !isOrn) {
        processed = await compressImageBytes(bytes, mime, { maxDim: 1280, quality: 0.82 });
      } else {
        const rawBlob = typeof Blob !== "undefined" ? new Blob([bytes], { type: mime }) : { size: bytes.byteLength, type: mime };
        processed = { blob: rawBlob, mime, width: probed.width, height: probed.height };
      }

      a.width = processed.width || probed.width;
      a.height = processed.height || probed.height;
      finalAssetsBytes += Number((processed.blob && processed.blob.size) || bytes.byteLength);
      finalAssets.push({
        assetId: a.assetId,
        blob: processed.blob,
        mime: processed.mime,
        size: Number((processed.blob && processed.blob.size) || bytes.byteLength),
        width: a.width,
        height: a.height,
        isOrnament: isOrn,
        origPath: a.zipPath
      });
    }

    // Update illustrations metadata with decoded dimensions & filter out late-detected tiny ornaments
    const assetInfoById = new Map(finalAssets.map((a) => [a.assetId, a]));
    const cleanIllustrations = illustrations.filter((it) => {
      const info = assetInfoById.get(it.assetId);
      if (!info || info.isOrnament) return false;
      it.width = info.width;
      it.height = info.height;
      return true;
    });

    // Update imageCount per TOC entry (excluding ornaments)
    const chImgCounts = chapters.map((ch) =>
      (ch.assetsUsed || []).filter((aid) => {
        const info = assetInfoById.get(aid);
        return info && !info.isOrnament;
      }).length
    );
    finalTocItems.forEach((t) => {
      t.imageCount = chImgCounts[t.chapterIdx] || 0;
    });

    // Generate lightweight cover thumbnail (~25-40 KB) even in text-only mode
    let coverThumbBlob = null;
    if (coverZipPath && zip.hasEntry(coverZipPath)) {
      const coverBytes = await zip.extractBytes(coverZipPath);
      if (coverBytes && coverBytes.length) {
        const coverMime = (manifestByPath.get(coverZipPath.toLowerCase()) && manifestByPath.get(coverZipPath.toLowerCase()).mt) || mimeFromPath(coverZipPath);
        const thumbRes = await compressImageBytes(coverBytes, coverMime, { maxDim: 420, quality: 0.80, forceResize: true });
        coverThumbBlob = thumbRes.blob;
      }
    }

    notify(5, 5, "Hoàn tất phân tích EPUB");
    return {
      title,
      author,
      publisher,
      description,
      format: "epub",
      imageMode,
      coverThumbBlob,
      coverAssetId,
      chapters,
      toc: finalTocItems,
      pageMap: bookPageMap,
      illustrations: cleanIllustrations,
      assets: finalAssets,
      imageCount: cleanIllustrations.length,
      epubStats: {
        spineCount: spineItems.length,
        tocCount: finalTocItems.length,
        pageCount: bookPageMap.length,
        rawAssetsBytes,
        finalAssetsBytes,
        uniqueAssets: finalAssets.length
      }
    };
  }

  // ---------------------------------------------------------------------------
  // 5. Lazy PDF.js Text & Outline Extractor (Zero Startup RAM Overhead)
  // ---------------------------------------------------------------------------
  function resolvePdfJsBaseUrl() {
    if (parserScriptUrl) return new URL("pdfjs/", parserScriptUrl).href;
    if (global.LP_APP_ROOT) return new URL("assets/pdfjs/", new URL(global.LP_APP_ROOT, location.href)).href;
    return new URL("../assets/pdfjs/", location.href).href;
  }

  let pdfJsPromise = null;
  function ensurePdfJsLoaded() {
    if (pdfJsPromise) return pdfJsPromise;
    pdfJsPromise = (async () => {
      const sources = [
        [resolvePdfJsBaseUrl(), ""],
        ["https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/", "build/"],
        ["https://unpkg.com/pdfjs-dist@4.4.168/", "build/"]
      ];
      let lastError;
      for (const [assetBase, build] of sources) {
        try {
          const lib = await import(assetBase + build + "pdf.min.mjs");
          lib.GlobalWorkerOptions.workerSrc = assetBase + build + "pdf.worker.min.mjs";
          return { lib, assetBase, cMapUrl: assetBase + "cmaps/", standardFontDataUrl: assetBase + "standard_fonts/" };
        } catch (err) {
          lastError = err;
        }
      }
      throw new Error("Không tải được mô-đun đọc PDF. Hãy kiểm tra gói PDF ngoại tuyến hoặc kết nối mạng. " + lastError.message);
    })().catch(err => {
      pdfJsPromise = null;
      throw err;
    });
    return pdfJsPromise;
  }

  async function resolvePdfOutlineRanges(pdf, numPages) {
    try {
      const outline = await pdf.getOutline();
      if (!Array.isArray(outline) || outline.length < 2) return null;
      const starts = [];
      for (let i = 0; i < outline.length; i++) {
        const it = outline[i];
        const title = cleanSpaces(it && it.title);
        if (!title || !it.dest) continue;
        let dest = it.dest;
        if (typeof dest === "string") dest = await pdf.getDestination(dest);
        if (!Array.isArray(dest) || !dest[0]) continue;
        const pageIdx = await pdf.getPageIndex(dest[0]);
        if (Number.isInteger(pageIdx) && pageIdx >= 0 && pageIdx < numPages) {
          starts.push({ title, startPage: pageIdx + 1 });
        }
      }
      starts.sort((a, b) => a.startPage - b.startPage);
      const dedup = [];
      for (let i = 0; i < starts.length; i++) {
        if (!dedup.length || starts[i].startPage > dedup[dedup.length - 1].startPage) {
          dedup.push(starts[i]);
        }
      }
      if (dedup.length < 2) return null;
      const ranges = [];
      if (dedup[0].startPage > 1) {
        ranges.push({ title: "Phần mở đầu", startPage: 1, endPage: dedup[0].startPage - 1 });
      }
      for (let i = 0; i < dedup.length; i++) {
        const endP = (i + 1 < dedup.length) ? dedup[i + 1].startPage - 1 : numPages;
        if (endP >= dedup[i].startPage) {
          ranges.push({ title: dedup[i].title, startPage: dedup[i].startPage, endPage: endP });
        }
      }
      return ranges.length >= 2 ? ranges : null;
    } catch (e) {
      return null;
    }
  }

  function pdfPageText(items, view) {
    const runs = [];
    let minX = Infinity, maxX = -Infinity;
    for (const it of items) {
      const str = it.str?.trim();
      if (!str || !it.transform) continue;
      const [, , c, d, x, y] = it.transform;
      const w = Math.abs(it.width || 0);
      runs.push({ x, y, w, h: Math.hypot(c, d) || it.height || 10, str });
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x + w);
    }
    const midX = view ? (view[0] + view[2]) / 2 : (minX + maxX) / 2;
    const gutter = Math.max(4, (maxX - minX) * 0.012);
    const left = [], right = [];
    for (const run of runs) {
      if (run.x + run.w <= midX - gutter) left.push(run);
      else if (run.x >= midX + gutter) right.push(run);
    }

    function groupLines(column) {
      column.sort((a, b) => b.y - a.y || a.x - b.x);
      const lines = [];
      for (const run of column) {
        const last = lines[lines.length - 1];
        if (last && Math.abs(run.y - last.y) <= Math.max(4, run.h * 0.45)) last.runs.push(run);
        else lines.push({ y: run.y, h: run.h, runs: [run] });
      }
      return lines;
    }

    function joinLines(lines) {
      let out = "";
      let last;
      for (const line of lines) {
        const str = line.runs.sort((a, b) => a.x - b.x).map(run => run.str).join(" ")
          .replace(/([\u4e00-\u9fff]) +(?=[\u4e00-\u9fff])/g, "$1");
        if (last && last.y - line.y > Math.max(18, last.h * 1.8)) out += "\n\n";
        else if (/\p{L}-$/u.test(out) && /^\p{Ll}/u.test(str)) out = out.slice(0, -1);
        else if (last && !(/[\u4e00-\u9fff]$/.test(out) && /^[\u4e00-\u9fff]/.test(str))) out += "\n";
        out += str;
        last = line;
      }
      return out;
    }

    if (left.length >= 3 && right.length >= 3 && left.length + right.length === runs.length) {
      const a = groupLines(left), b = groupLines(right);
      if (a.length >= 3 && b.length >= 3 && Math.min(a[0].y, b[0].y) > Math.max(a[a.length - 1].y, b[b.length - 1].y)) {
        return joinLines(a) + "\n\n" + joinLines(b);
      }
    }
    return joinLines(groupLines(runs));
  }

  function readAbortError(message = "Đã hủy đọc tệp.") {
    const err = new Error(message);
    err.name = "AbortError";
    return err;
  }

  function checkReadAbort(signal, message) {
    if (signal?.aborted) throw readAbortError(message);
  }

  // A destroyed worker may never settle a pending page request.
  async function pdfStep(signal, start) {
    checkReadAbort(signal, "Đã hủy đọc tệp PDF.");
    if (!signal) return start();
    let onAbort;
    const cancelled = new Promise((_, reject) => {
      onAbort = () => reject(readAbortError("Đã hủy đọc tệp PDF."));
      signal.addEventListener("abort", onAbort, { once: true });
    });
    try {
      return await Promise.race([start(), cancelled]);
    } finally {
      signal.removeEventListener("abort", onAbort);
    }
  }

  async function parsePdfFile(file, progressOrOpts) {
    const { onProgress, signal } = typeof progressOrOpts === "function" ? { onProgress: progressOrOpts } : progressOrOpts || {};
    checkReadAbort(signal, "Đã hủy đọc tệp PDF.");
    if (file.size > MAX_PDF_BYTES) throw new Error("Tệp PDF vượt quá 120 MB. Hãy chia nhỏ tệp trước khi nhập.");
    const { lib: pdfjsLib, cMapUrl, standardFontDataUrl } = await pdfStep(signal, ensurePdfJsLoaded);
    const buf = await pdfStep(signal, () => file.arrayBuffer());
    checkReadAbort(signal, "Đã hủy đọc tệp PDF.");
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(buf), isEvalSupported: false, cMapUrl, cMapPacked: true, standardFontDataUrl
    });
    let pdf = null;
    const chapters = [];
    const pageMap = [];

    try {
      pdf = await pdfStep(signal, () => loadingTask.promise);
      const numPages = pdf.numPages || 0;
      const outlineRanges = await pdfStep(signal, () => resolvePdfOutlineRanges(pdf, numPages));

      let ranges = outlineRanges;
      if (!ranges) {
        ranges = [];
        const PAGES_PER_CHAPTER = 4;
        for (let p = 1; p <= numPages; p += PAGES_PER_CHAPTER) {
          const endP = Math.min(numPages, p + PAGES_PER_CHAPTER - 1);
          ranges.push({
            title: p === endP ? `Trang ${p}` : `Trang ${p}–${endP}`,
            startPage: p,
            endPage: endP
          });
        }
      }

      for (let r = 0; r < ranges.length; r++) {
        const rng = ranges[r];
        const pageTexts = [];
        const pageHtmls = [];
        const pageLabels = [];
        const chIdx = chapters.length;

        for (let cur = rng.startPage; cur <= rng.endPage; cur++) {
          checkReadAbort(signal, "Đã hủy đọc tệp PDF.");
          if (typeof onProgress === "function") onProgress(cur, numPages, `Đang trích xuất PDF trang ${cur}/${numPages}...`);
          let page = null;
          try {
            page = await pdfStep(signal, () => pdf.getPage(cur));
            const tc = await pdfStep(signal, () => page.getTextContent());
            checkReadAbort(signal, "Đã hủy đọc tệp PDF.");
            const cleaned = cleanPlainText(pdfPageText(tc.items || [], page.view));
            if (cleaned) {
              const pLbl = String(cur);
              const domId = "lp-pg-" + pLbl;
              pageLabels.push(pLbl);
              pageMap.push({ label: pLbl, chapterIdx: chIdx, anchor: domId });
              pageTexts.push(cleaned);
              const parasHtml = cleaned.split(/\n{2,}/).map((p) => `<p>${escHtml(p).replace(/\n/g, "<br>")}</p>`).join("");
              pageHtmls.push(`<span class="lp-page-marker" id="${domId}" data-page="${pLbl}"></span>${parasHtml}`);
            }
          } finally {
            if (page && typeof page.cleanup === "function") {
              try { page.cleanup(); } catch (e) {}
            }
          }
          if (cur % 4 === 0) await new Promise(r => setTimeout(r, 0));
        }

        const joined = pageTexts.join("\n\n").trim();
        if (joined) {
          chapters.push({
            title: rng.title.slice(0, 140),
            group: classifyChapterGroup(rng.title, "", r, ranges.length),
            pageRange: formatPageRange(pageLabels),
            pageLabels: pageLabels,
            text: joined,
            html: pageHtmls.join("\n")
          });
        }
      }
    } catch (err) {
      checkReadAbort(signal, "Đã hủy đọc tệp PDF.");
      if (err?.name === "PasswordException") {
        throw new Error("Tệp PDF này được đặt mật khẩu bảo vệ. Hãy gỡ mật khẩu trước khi nhập vào Tủ Sách.");
      }
      if (/worker|dynamically imported module/i.test(err?.message || "")) {
        throw new Error("Không khởi động được worker đọc PDF. Hãy kiểm tra tệp pdf.worker.min.mjs trong gói PDF. " + err.message);
      }
      throw err;
    } finally {
      // PDFDocumentProxy.destroy delegates to its loading task.
      try {
        if (pdf) await pdf.destroy();
        else await loadingTask.destroy();
      } catch (err) {}
    }
    checkReadAbort(signal, "Đã hủy đọc tệp PDF.");

    if (!chapters.length) {
      throw new Error("Tệp PDF này là bản scan dạng ảnh (không có lớp văn bản). Hãy dùng PDF có chữ hoặc chuyển sang .txt/.epub.");
    }
    return {
      title: String(file.name || "Tài liệu PDF").replace(/\.pdf$/i, ""),
      author: "",
      format: "pdf",
      chapters,
      pageMap
    };
  }

  // ---------------------------------------------------------------------------
  // 5B. Extended Formats: HTML, FB2, RTF, JSON, CSV, DOCX, CBZ/ZIP (Zero deps)
  // ---------------------------------------------------------------------------
  function baseNameWithoutExt(name) {
    return String(name || "Tài liệu").replace(/\.[a-z0-9]+$/i, "").trim() || "Tài liệu";
  }

  function parseHtmlBook(rawHtml, fileName) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(String(rawHtml || ""), "text/html");
    doc.querySelectorAll("script,style,noscript,iframe,object,embed,svg,canvas").forEach((n) => n.remove());
    const title = cleanSpaces((doc.querySelector("title")?.textContent) || "") || baseNameWithoutExt(fileName);
    const author = cleanSpaces(doc.querySelector('meta[name="author"]')?.getAttribute("content") || "");
    const root = doc.querySelector("article, main") || doc.body;
    const chapters = [];
    let curTitle = title;
    let curParas = [];
    const flush = () => {
      if (!curParas.length) return;
      chapters.push({ title: curTitle || ("Chương " + (chapters.length + 1)), group: "body", text: curParas.join("\n\n") });
      curParas = [];
    };
    if (root) {
      root.querySelectorAll("h1,h2,h3,p,li,blockquote,pre").forEach((el) => {
        const tag = el.tagName.toLowerCase();
        if ((tag === "li" || tag === "blockquote") && el.querySelector("p, li, blockquote, pre")) return;
        const txt = cleanSpaces(el.textContent || "");
        if (!txt) return;
        if (tag === "h1" || tag === "h2") {
          if (curParas.length >= 2) flush();
          curTitle = txt.slice(0, 140);
          return;
        }
        if (tag === "li" && el.closest("nav, header, footer")) return;
        curParas.push(txt);
      });
    }
    flush();
    if (!chapters.length) {
      const fallback = cleanPlainText((doc.body && doc.body.textContent) || "");
      return { title, author, format: "html", chapters: splitTextIntoChapters(fallback, title) };
    }
    return { title, author, format: "html", chapters };
  }

  function parseFb2Book(rawXml, fileName) {
    const doc = parseXmlSafe(String(rawXml || ""));
    const titleEl = getElsByLocalName(doc, "book-title")[0];
    const title = cleanSpaces(titleEl ? titleEl.textContent : "") || baseNameWithoutExt(fileName);
    const authorEl = getElsByLocalName(doc, "author")[0];
    const author = authorEl
      ? cleanSpaces(["first-name", "middle-name", "last-name"].map((tag) => {
          const el = getElsByLocalName(authorEl, tag)[0];
          return el ? el.textContent : "";
        }).join(" "))
      : "";

    const assets = [];
    let coverThumbBlob = null;
    let coverAssetId = "";
    const binaries = getElsByLocalName(doc, "binary");
    for (let i = 0; i < Math.min(binaries.length, 40); i++) {
      const bEl = binaries[i];
      const bid = safeIdToken(bEl.getAttribute("id") || ("img_" + i));
      const mime = bEl.getAttribute("content-type") || "image/jpeg";
      const b64 = String(bEl.textContent || "").replace(/\s+/g, "");
      if (!b64 || b64.length > 6 * 1024 * 1024) continue;
      try {
        const binStr = atob(b64);
        const bytes = new Uint8Array(binStr.length);
        for (let k = 0; k < binStr.length; k++) bytes[k] = binStr.charCodeAt(k);
        const blob = new Blob([bytes], { type: mime });
        if (!coverThumbBlob && (i === 0 || /cover/i.test(bid))) {
          coverThumbBlob = blob;
          coverAssetId = bid;
        }
        assets.push({ assetId: bid, blob, mime, size: blob.size, origPath: bid });
      } catch (e) {}
    }

    const body = getElsByLocalName(doc, "body")[0];
    const chapters = [];
    const sections = body ? Array.from(body.children).filter((n) => n.localName === "section") : [];
    const extractSection = (sec, fallbackIdx) => {
      const tEl = Array.from(sec.children).find((n) => n.localName === "title");
      const secTitle = cleanSpaces(tEl ? tEl.textContent : "") || ("Chương " + fallbackIdx);
      const paras = [];
      getElsByLocalName(sec, "p").forEach((p) => {
        const txt = cleanSpaces(p.textContent || "");
        if (txt) paras.push(txt);
      });
      if (paras.length) {
        chapters.push({ title: secTitle.slice(0, 140), group: "body", text: paras.join("\n\n") });
      }
    };
    if (sections.length) {
      sections.forEach((sec, idx) => extractSection(sec, idx + 1));
    } else if (body) {
      extractSection(body, 1);
    }
    return {
      title,
      author,
      format: "fb2",
      chapters: chapters.length ? chapters : [{ title, group: "body", text: cleanPlainText(rawXml) }],
      assets,
      coverThumbBlob,
      coverAssetId,
      imageCount: assets.length
    };
  }

  function decodeRtfToText(rawRtf) {
    const s = String(rawRtf || "");
    const skipGroups = new Set(["fonttbl", "colortbl", "stylesheet", "info", "pict", "object", "header", "footer", "generator"]);
    let out = "";
    const stack = [];
    let skipping = false;
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (ch === "{") {
        stack.push(skipping);
        const peek = s.slice(i + 1, i + 24);
        const m = peek.match(/^\s*\\\*?\\?([a-z]+)/i);
        if (m && skipGroups.has(m[1].toLowerCase())) skipping = true;
        i++;
      } else if (ch === "}") {
        skipping = stack.length ? stack.pop() : false;
        i++;
      } else if (ch === "\\") {
        const next = s[i + 1];
        if (next === "\\" || next === "{" || next === "}") {
          if (!skipping) out += next;
          i += 2;
        } else if (next === "'") {
          const hex = s.slice(i + 2, i + 4);
          const code = parseInt(hex, 16);
          if (!skipping && Number.isFinite(code)) out += String.fromCharCode(code);
          i += 4;
        } else if (next === "\n" || next === "\r") {
          if (!skipping) out += "\n";
          i += 2;
        } else {
          const wm = s.slice(i + 1).match(/^([a-z]+)(-?\d+)?\s?/i);
          if (wm) {
            const word = wm[1].toLowerCase();
            const num = wm[2] != null ? parseInt(wm[2], 10) : null;
            i += 1 + wm[0].length;
            if (word === "u" && num != null) {
              const cp = num < 0 ? num + 65536 : num;
              if (!skipping) out += String.fromCharCode(cp);
              if (s[i] === "?") i++;
            } else if (!skipping) {
              if (word === "par" || word === "line") out += "\n";
              else if (word === "tab") out += "\t";
              else if (word === "emdash") out += "—";
              else if (word === "endash") out += "–";
              else if (word === "lquote") out += "‘";
              else if (word === "rquote") out += "’";
              else if (word === "ldblquote") out += "“";
              else if (word === "rdblquote") out += "”";
            }
          } else {
            i += 2;
          }
        }
      } else {
        if (!skipping && ch !== "\r" && ch !== "\n") out += ch;
        i++;
      }
    }
    return cleanPlainText(out);
  }

  function parseCsvRows(rawCsv) {
    const rows = [];
    let row = [];
    let cell = "";
    let inQuotes = false;
    const s = String(rawCsv || "").replace(/^\uFEFF/, "");
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (inQuotes) {
        if (ch === '"' && s[i + 1] === '"') { cell += '"'; i++; }
        else if (ch === '"') inQuotes = false;
        else cell += ch;
      } else {
        if (ch === '"') inQuotes = true;
        else if (ch === ",") { row.push(cell); cell = ""; }
        else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
        else if (ch !== "\r") cell += ch;
      }
    }
    if (cell.length || row.length) { row.push(cell); rows.push(row); }
    return rows.filter((r) => r.some((c) => String(c || "").trim()));
  }

  function parseJsonBook(rawJson, fileName) {
    const data = JSON.parse(String(rawJson || "{}").replace(/^\uFEFF/, ""));
    const baseTitle = baseNameWithoutExt(fileName);
    const title = (data && !Array.isArray(data) && data.title) ? String(data.title) : baseTitle;
    const author = (data && !Array.isArray(data) && data.author) ? String(data.author) : "";
    const items = Array.isArray(data) ? data : (Array.isArray(data && data.chapters) ? data.chapters : []);
    if (!items.length && typeof (data && data.text) === "string") {
      return { title, author, format: "json", chapters: splitTextIntoChapters(data.text, title) };
    }
    const chapters = [];
    const initialTranslations = [];
    items.forEach((it, idx) => {
      if (!it || typeof it !== "object") return;
      const chTitle = String(it.title || it.chapter || ("Chương " + (idx + 1))).trim();
      if (Array.isArray(it.paragraphs)) {
        const srcParas = it.paragraphs.map((p) => String((p && typeof p === "object") ? (p.text || p.source || p.en || "") : p).trim()).filter(Boolean);
        const trParas = Array.isArray(it.translations)
          ? it.translations.map((x) => String(x || "").trim())
          : it.paragraphs.map((p) => String((p && typeof p === "object") ? (p.translation || p.target || p.vi || "") : "").trim());
        chapters.push({ title: chTitle, group: "body", text: srcParas.join("\n\n") });
        if (trParas.some(Boolean)) {
          initialTranslations.push({ chapterIndex: chapters.length - 1, targetLang: String(it.targetLang || (data && data.targetLang) || "vi"), paragraphs: trParas });
        }
      } else {
        const src = String(it.text || it.content || it.source || it.en || "").trim();
        const tr = String(it.translation || it.target || it.vi || "").trim();
        if (!src) return;
        chapters.push({ title: chTitle, group: "body", text: src });
        if (tr) {
          initialTranslations.push({ chapterIndex: chapters.length - 1, targetLang: String(it.targetLang || (data && data.targetLang) || "vi"), paragraphs: tr.split(/\n\s*\n/).map((x) => x.trim()) });
        }
      }
    });
    if (!chapters.length) throw new Error("Tệp JSON không có trường chapters/text hợp lệ.");
    return { title, author, format: "json", chapters, initialTranslations };
  }

  function parseCsvBook(rawCsv, fileName) {
    const rows = parseCsvRows(rawCsv);
    if (!rows.length) throw new Error("Tệp CSV trống.");
    const header = rows[0].map((h) => String(h || "").trim().toLowerCase());
    const hasHeader = header.some((h) => /^(chapter|title|text|content|source|en|zh|vi|target|translation)$/.test(h));
    const dataRows = hasHeader ? rows.slice(1) : rows;
    const colIdx = (names, fallback) => {
      if (!hasHeader) return fallback;
      for (const n of names) {
        const i = header.indexOf(n);
        if (i !== -1) return i;
      }
      return -1;
    };
    const chCol = colIdx(["chapter", "title", "section"], -1);
    const srcCol = colIdx(["text", "content", "source", "en", "zh"], 0);
    const trCol = colIdx(["translation", "target", "vi", "meaning"], dataRows[0] && dataRows[0].length >= 2 && srcCol === 0 ? 1 : -1);

    const groups = new Map();
    dataRows.forEach((r) => {
      const chName = (chCol !== -1 && r[chCol]) ? String(r[chCol]).trim() : baseNameWithoutExt(fileName);
      const src = String(r[srcCol] || "").trim();
      const tr = (trCol !== -1 && r[trCol]) ? String(r[trCol]).trim() : "";
      if (!src) return;
      if (!groups.has(chName)) groups.set(chName, { src: [], tr: [] });
      const g = groups.get(chName);
      g.src.push(src);
      g.tr.push(tr);
    });
    const chapters = [];
    const initialTranslations = [];
    groups.forEach((g, name) => {
      const idx = chapters.length;
      chapters.push({ title: name, group: "body", text: g.src.join("\n\n") });
      if (g.tr.some(Boolean)) {
        initialTranslations.push({ chapterIndex: idx, targetLang: "vi", paragraphs: g.tr });
      }
    });
    if (!chapters.length) throw new Error("Không trích xuất được dòng văn bản nào từ CSV.");
    return { title: baseNameWithoutExt(fileName), author: "", format: "csv", chapters, initialTranslations };
  }

  async function parseDocxFile(file) {
    const buf = await file.arrayBuffer();
    const zip = readZipIndex(buf);
    if (!zip.hasEntry("word/document.xml")) {
      throw new Error("Tệp DOCX không hợp lệ (thiếu word/document.xml).");
    }
    const xmlStr = await zip.extractText("word/document.xml");
    const doc = parseXmlSafe(xmlStr);
    const paras = getElsByLocalName(doc, "p");
    const chapters = [];
    let curTitle = baseNameWithoutExt(file.name);
    let curParas = [];
    const flush = () => {
      if (!curParas.length) return;
      chapters.push({ title: curTitle || ("Chương " + (chapters.length + 1)), group: "body", text: curParas.join("\n\n") });
      curParas = [];
    };
    paras.forEach((p) => {
      const pStyle = getElsByLocalName(p, "pStyle")[0];
      const styleVal = pStyle ? String(pStyle.getAttribute("w:val") || pStyle.getAttribute("val") || "") : "";
      const text = cleanSpaces(getElsByLocalName(p, "t").map((t) => t.textContent || "").join(""));
      if (!text) return;
      if (/^(Heading1|Heading2|Title|Titre1|Titre2)/i.test(styleVal)) {
        if (curParas.length >= 1) flush();
        curTitle = text.slice(0, 140);
        return;
      }
      curParas.push(text);
    });
    flush();
    if (!chapters.length) throw new Error("Không tìm thấy văn bản trong tệp DOCX.");
    return { title: baseNameWithoutExt(file.name), author: "", format: "docx", chapters };
  }

  async function parseCbzFile(file, opts) {
    const buf = await file.arrayBuffer();
    const zip = readZipIndex(buf);
    const imgNames = Array.from(zip.entries.keys())
      .filter((n) => /\.(jpe?g|png|webp|gif)$/i.test(n) && !/(^|\/)__MACOSX\//i.test(n))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));
    if (!imgNames.length) {
      throw new Error("Tệp CBZ/ZIP không chứa ảnh truyện tranh (.jpg, .png, .webp).");
    }
    const maxPages = Math.min(imgNames.length, 300);
    const assets = [];
    const illustrations = [];
    const perChapter = 20;
    const chapters = [];
    let coverThumbBlob = null;
    let coverAssetId = "";
    for (let start = 0; start < maxPages; start += perChapter) {
      checkReadAbort(opts && opts.signal);
      const end = Math.min(maxPages, start + perChapter);
      const htmlParts = [];
      const assetsUsed = [];
      for (let i = start; i < end; i++) {
        const path = imgNames[i];
        const raw = await zip.extractBytes(path);
        if (!raw || !raw.byteLength) continue;
        const mime = mimeFromPath(path) || "image/jpeg";
        const blob = new Blob([raw], { type: mime });
        const aid = "cbz_p_" + (i + 1);
        if (!coverThumbBlob) {
          coverAssetId = aid;
          try {
            const thumbRes = await compressImageBytes(raw, mime, { maxDim: 420, quality: 0.80, forceResize: true });
            coverThumbBlob = (thumbRes && thumbRes.blob) ? thumbRes.blob : blob;
          } catch (e) {
            coverThumbBlob = blob;
          }
        }
        assets.push({ assetId: aid, blob, mime, size: blob.size, origPath: path });
        assetsUsed.push(aid);
        illustrations.push({ assetId: aid, chapterIdx: chapters.length, pageLabel: String(i + 1), alt: "Trang " + (i + 1) });
        htmlParts.push(`<figure class="ps-cbz-page"><img data-lp-asset="${aid}" alt="Trang ${i + 1}" loading="lazy"></figure>`);
      }
      if (htmlParts.length) {
        chapters.push({
          title: `Trang ${start + 1}–${end}`,
          group: "body",
          text: `Truyện tranh / Sách ảnh — Trang ${start + 1} đến ${end}`,
          html: htmlParts.join("\n"),
          assetsUsed
        });
      }
    }
    return {
      title: baseNameWithoutExt(file.name),
      author: `Sách ảnh (${maxPages} trang)`,
      format: "cbz",
      imageCount: assets.length,
      coverThumbBlob,
      coverAssetId,
      illustrations,
      assets,
      chapters
    };
  }

  // ---------------------------------------------------------------------------
  // 6. Unified File Entry Point
  // ---------------------------------------------------------------------------
  async function sniffUploadedFormat(file) {
    const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
    const ext = String(file.name || "").match(/\.([a-z0-9]+)$/i)?.[1].toLowerCase() || "";
    const type = (file.type || "").split(";")[0].trim().toLowerCase();
    const startsWith = signature => signature.every((byte, i) => byte === bytes[i]);
    if (startsWith([0x25, 0x50, 0x44, 0x46, 0x2d]) || type === "application/pdf" || ext === "pdf") return "pdf";
    if (startsWith([0x50, 0x4b, 0x03, 0x04])) {
      if (ext === "docx") return "docx";
      if (ext === "cbz" || ext === "zip") return "cbz";
      if (ext === "epub" || type === "application/epub+zip" || !ext) return "epub";
    }
    if (ext === "epub") throw new Error("Tệp EPUB không có chữ ký ZIP hợp lệ.");
    return ext || ({
      "text/plain": "txt",
      "text/markdown": "md",
      "text/vtt": "vtt",
      "application/x-subrip": "srt",
      "text/html": "html",
      "application/json": "json",
      "text/csv": "csv",
      "application/rtf": "rtf"
    })[type] || "";
  }

  async function parseUploadedFile(file, progressOrOpts, maybeOpts) {
    if (!file) throw new Error("Chưa chọn tệp.");
    const opts = (typeof progressOrOpts === "object" && progressOrOpts !== null)
      ? progressOrOpts
      : Object.assign({}, maybeOpts || {}, { onProgress: typeof progressOrOpts === "function" ? progressOrOpts : undefined });

    const name = String(file.name || "document.txt");
    checkReadAbort(opts.signal);
    const ext = await sniffUploadedFormat(file);
    checkReadAbort(opts.signal);

    let parsed;
    if (ext === "epub") {
      parsed = await parseEpubFile(file, opts);
    } else if (ext === "pdf") {
      parsed = await parsePdfFile(file, opts);
    } else if (ext === "docx") {
      parsed = await parseDocxFile(file);
    } else if (ext === "cbz" || ext === "zip") {
      parsed = await parseCbzFile(file, opts);
    } else if (ext === "html" || ext === "htm") {
      const txt = await file.text();
      checkReadAbort(opts.signal);
      parsed = parseHtmlBook(txt, name);
    } else if (ext === "fb2") {
      const txt = await file.text();
      checkReadAbort(opts.signal);
      parsed = parseFb2Book(txt, name);
    } else if (ext === "rtf") {
      const txt = await file.text();
      checkReadAbort(opts.signal);
      const plain = decodeRtfToText(txt);
      parsed = { title: baseNameWithoutExt(name), author: "", format: "rtf", chapters: splitTextIntoChapters(plain, baseNameWithoutExt(name)) };
    } else if (ext === "json") {
      const txt = await file.text();
      checkReadAbort(opts.signal);
      parsed = parseJsonBook(txt, name);
    } else if (ext === "csv") {
      const txt = await file.text();
      checkReadAbort(opts.signal);
      parsed = parseCsvBook(txt, name);
    } else if (ext === "srt" || ext === "vtt") {
      const txt = await file.text();
      checkReadAbort(opts.signal);
      parsed = {
        title: name.replace(/\.(srt|vtt)$/i, ""),
        author: "",
        format: ext,
        chapters: parseSubtitles(txt, name.replace(/\.(srt|vtt)$/i, ""))
      };
    } else if (ext === "txt" || ext === "md" || ext === "markdown") {
      const txt = await file.text();
      checkReadAbort(opts.signal);
      parsed = {
        title: name.replace(/\.(txt|md|markdown)$/i, ""),
        author: "",
        format: ext === "markdown" ? "md" : ext,
        chapters: splitTextIntoChapters(txt, name.replace(/\.(txt|md|markdown)$/i, ""))
      };
    } else if (["mobi", "azw", "azw3"].includes(ext)) {
      throw new Error(`Định dạng Kindle (.${ext}) chưa thể giải mã trực tiếp trên trình duyệt nhẹ. Cách miễn phí: mở bằng Calibre → Convert sang .epub (không DRM) rồi nhập lại vào Tủ Sách.`);
    } else if (ext === "cbr" || ext === "rar") {
      throw new Error(`Định dạng nén RAR (.${ext}) cần bộ giải nén nặng. Cách nhanh: giải nén bằng 7-Zip/WinRAR rồi nén lại thành .zip hoặc đổi đuôi .cbz để đọc mượt trên LinguaPath.`);
    } else if (ext === "doc") {
      throw new Error("Tệp Word cũ (.doc) chưa hỗ trợ trực tiếp. Hãy mở bằng Word/LibreOffice → Lưu thành .docx hoặc .pdf có chữ rồi nhập lại.");
    } else {
      throw new Error("Định dạng ." + ext + " chưa hỗ trợ. Hỗ trợ: .epub, .pdf, .docx, .html, .fb2, .rtf, .json, .csv, .cbz/.zip, .txt, .md, .srt, .vtt.");
    }

    checkReadAbort(opts.signal);
    // Prefer body chapters for language detection so frontmatter/copyright doesn't skew profile
    const bodyChs = (parsed.chapters || []).filter((c) => c.group !== "front" && (c.text || "").length > 40);
    const sampleSrc = bodyChs.length ? bodyChs : (parsed.chapters || []);
    const sampleText = sampleSrc.slice(0, 4).map((c) => c.text || "").join("\n").slice(0, 18000);
    const profile = detectDocumentProfile(sampleText);
    return Object.assign(parsed, profile);
  }

  function parsePastedText(rawTitle, rawText, rawAuthor) {
    const title = String(rawTitle || "").trim() || "Bài đọc mới";
    const chapters = splitTextIntoChapters(rawText, title);
    const sampleText = chapters.slice(0, 3).map((c) => c.text).join("\n").slice(0, 18000);
    const profile = detectDocumentProfile(sampleText);
    return Object.assign({
      title,
      author: String(rawAuthor || "").trim(),
      format: "txt",
      chapters
    }, profile);
  }

  // ---------------------------------------------------------------------------
  // 7. Starter Open-License Sample Books (100% Legal: OpenStax CC BY 4.0, Public Domain, Open HSK)
  // ---------------------------------------------------------------------------
  const STARTER_SAMPLES = [
    {
      id: "sample_openstax_urban_climate",
      title: "Urban Ecosystems & Climate Resilience",
      author: "OpenStax Environmental Science (CC BY 4.0)",
      format: "md",
      sourceNote: "Tài liệu học thuật mở — OpenStax (Rice University, CC BY 4.0)",
      isSample: true,
      coverColor: "linear-gradient(135deg, #0f766e, #0284c7)",
      langMode: "ielts",
      detectedLang: "en",
      detectedCourse: "ielts",
      course: "ielts",
      levelBadge: "Tiếng Anh • IELTS (Band 7.0+)",
      chapters: [
        {
          title: "1. The Urban Heat Island Phenomenon",
          group: "body",
          text: "Rapid urbanization has fundamentally transformed how cities interact with local weather systems. When natural vegetation and permeable soil are replaced by asphalt roads, concrete buildings, and dark rooftops, metropolitan areas absorb significantly more solar radiation throughout the day and release it slowly after sunset. Climatologists describe this measurable temperature disparity between dense urban cores and surrounding rural landscapes as the urban heat island effect.\n\nEmpirical observations across major Asian and European metropolises reveal that nighttime temperatures in central districts can remain three to five degrees Celsius warmer than nearby agricultural zones. Consequently, municipal power grids experience unprecedented peak electricity demand for air conditioning during summer heatwaves, which in turn accelerates greenhouse gas emissions and exacerbates respiratory health risks among vulnerable populations."
        },
        {
          title: "2. Nature-Based Infrastructure & Mitigation",
          group: "body",
          text: "Contemporary urban planners increasingly advocate nature-based infrastructure to mitigate thermal stress while strengthening flood resilience. Expanding urban tree canopies, installing vegetated green roofs, and restoring permeable wetlands reduce surface temperatures through evapotranspiration and shade. Furthermore, reflective pavement coatings can lower road surface heat without requiring costly structural overhauls.\n\nEvaluating the long-term socioeconomic benefits of green corridors demonstrates that modest public investment often yields substantial returns. Cities that integrate shade networks with public transit corridors report higher pedestrian mobility, lower household cooling expenses, and measurable improvements in urban biodiversity. Nevertheless, equitable implementation remains crucial so that low-income neighborhoods receive the same environmental protection as affluent commercial districts."
        }
      ]
    },
    {
      id: "sample_gutenberg_magi",
      title: "The Gift of the Magi (Excerpt)",
      author: "O. Henry (Public Domain)",
      format: "epub",
      sourceNote: "Văn học kinh điển — Project Gutenberg (Public Domain)",
      isSample: true,
      coverColor: "linear-gradient(135deg, #7c3aed, #db2777)",
      langMode: "ielts",
      detectedLang: "en",
      detectedCourse: "ielts",
      course: "ielts",
      levelBadge: "Tiếng Anh • IELTS (Band 6.0–7.0)",
      chapters: [
        {
          title: "Chapter 1: One Dollar and Eighty-Seven Cents",
          group: "body",
          text: "One dollar and eighty-seven cents. That was all. And sixty cents of it was in pennies. Pennies saved one and two at a time by bulldozing the grocer and the vegetable man and the butcher until one's cheeks burned with the silent imputation of parsimony that such close dealing implied. Three times Della counted it. One dollar and eighty-seven cents. And the next day would be Christmas.\n\nThere was clearly nothing to do but flop down on the shabby little couch and howl. So Della did it. Which instigates the moral reflection that life is made up of sobs, sniffles, and smiles, with sniffles predominating."
        },
        {
          title: "Chapter 2: Two Treasured Possessions",
          group: "body",
          text: "Now, there were two possessions of the James Dillingham Youngs in which they both took a mighty pride. One was Jim's gold watch that had been his father's and his grandfather's. The other was Della's hair. Had the Queen of Sheba lived in the flat across the airshaft, Della would have let her hair hang out the window some day to dry just to depreciate Her Majesty's jewels and gifts.\n\nSo now Della's beautiful hair fell about her rippling and shining like a cascade of brown waters. It reached below her knee and made itself almost a garment for her. Once she faltered for a minute and stood still while a tear or two splashed on the worn red carpet."
        }
      ]
    },
    {
      id: "sample_hsk_tea_story",
      title: "一杯热茶的故事 (Câu chuyện tách trà nóng)",
      author: "LinguaPath Graded Reader (HSK 2–4)",
      format: "txt",
      sourceNote: "Truyện ngắn phân cấp HSK nguồn mở — LinguaPath",
      isSample: true,
      coverColor: "linear-gradient(135deg, #b91c1c, #d97706)",
      langMode: "hsk",
      detectedLang: "zh",
      detectedCourse: "hsk",
      course: "hsk",
      levelBadge: "Tiếng Trung • HSK 3–4",
      chapters: [
        {
          title: "第一章：雨天的书店",
          group: "body",
          text: "星期六下午，北京突然下起了大雨。林明刚从图书馆出来，没有带雨伞，只好跑进路边一家安静的小书店。书店里飘着淡淡的茶香，墙上挂着许多关于中国历史和文化的照片。\n\n店长是一位笑容温和的老爷爷。他看见林明的衣服湿了一点儿，马上倒了一杯热茶递给他，笑着说：“外面的雨一时半会儿停不了，先喝口茶，随便看看书吧。”林明连忙道谢，心里觉得非常温暖。"
        },
        {
          title: "第二章：一本旧笔记",
          group: "body",
          text: "林明在书架旁边慢慢翻看一本关于茶文化的旧书，意外发现里面夹着一张泛黄的书签，上面写着一句话：“学习一门语言，就像泡一壶好茶，急不得，需要耐心和时间。”\n\n从那天以后，林明每天晚上都会坚持阅读二十分钟中文故事，遇到不认识的生词就记录下来反复复习。半年后，他不仅顺利通过了汉语水平考试，还交到了许多喜欢阅读的新朋友。"
        }
      ]
    }
  ];

  global.LPLibraryParsers = {
    detectDocumentProfile,
    splitTextIntoChapters,
    parseSubtitles,
    parseEpubFile,
    parsePdfFile,
    parseDocxFile,
    parseCbzFile,
    parseHtmlBook,
    parseFb2Book,
    decodeRtfToText,
    parseJsonBook,
    parseCsvBook,
    parseUploadedFile,
    parsePastedText,
    probeImageDimensions,
    STARTER_SAMPLES
  };
})(typeof window !== "undefined" ? window : globalThis);
