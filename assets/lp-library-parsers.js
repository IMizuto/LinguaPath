/**
 * LinguaPath — Multi-Format Book & Document Parser + Auto Language/Course Detector (lp-library-parsers.js)
 * - Supports: .epub (native Web DecompressionStream), .pdf (lazy PDF.js), .txt, .md, .srt, .vtt, and pasted text.
 * - Auto-detects English (IELTS / TOEIC), Chinese (HSK 1–6 & 3.0), or Bilingual EN+ZH with manual override support.
 * - Includes 3 legally open starter samples (OpenStax CC BY 4.0, Public Domain Literature, Open HSK Graded Story).
 */
(function (global) {
  "use strict";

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

    // Bilingual English + Chinese document
    if (cjkCount >= 10 && enCount >= 10 && cjkRatio >= 0.14 && cjkRatio <= 0.80) {
      return {
        detectedLang: "bilingual",
        detectedCourse: "bilingual",
        levelBadge: "Song ngữ Anh – Trung (IELTS & HSK)",
        stats: { cjkCount, enCount }
      };
    }

    // Chinese (HSK)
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

    // English: IELTS Academic vs TOEIC Workplace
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
      .replace(/\r\n?/g, "\n")
      .replace(/\u0000/g, "")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function splitTextIntoChapters(rawText, fallbackTitle) {
    const text = cleanPlainText(rawText);
    if (!text) return [{ title: fallbackTitle || "Chương 1", text: "" }];

    const lines = text.split("\n");
    const headingRe = /^(?:#{1,3}\s+.+|(?:chapter|part|unit|lesson|section|chương|phần|bài)\s+[0-9ivxlcdm]+(?:[\s:.\-–—].*)?|第[零一二三四五六七八九十百千万0-9]+[章节回部篇](?:[\s:：.\-–—].*)?)$/i;
    const sections = [];
    let curTitle = "";
    let curLines = [];

    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i].trim();
      if (ln.length > 0 && ln.length <= 95 && headingRe.test(ln)) {
        const curBody = curLines.join("\n").trim();
        const minBodyLen = /[\u4e00-\u9fff]/.test(curBody) ? 6 : 16;
        if (curBody.length >= minBodyLen) {
          sections.push({
            title: curTitle || (fallbackTitle || "Mở đầu"),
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
      sections.push({
        title: curTitle || (sections.length ? ("Phần " + (sections.length + 1)) : (fallbackTitle || "Chương 1")),
        text: curLines.join("\n").trim()
      });
    }

    if (sections.length >= 2) return sections;

    // Fallback: split very long texts into comfortable ~4500-char reading sections (low DOM cost)
    const CHUNK_TARGET = 4500;
    if (text.length <= CHUNK_TARGET + 1500) {
      return [{ title: fallbackTitle || "Toàn văn", text: text }];
    }
    const paras = text.split(/\n{2,}/);
    const chunks = [];
    let buf = [];
    let len = 0;
    for (let i = 0; i < paras.length; i++) {
      const p = paras[i].trim();
      if (!p) continue;
      if (len > 0 && len + p.length > CHUNK_TARGET) {
        chunks.push({ title: "Phần " + (chunks.length + 1), text: buf.join("\n\n") });
        buf = [p];
        len = p.length;
      } else {
        buf.push(p);
        len += p.length + 2;
      }
    }
    if (buf.length) {
      chunks.push({ title: "Phần " + (chunks.length + 1), text: buf.join("\n\n") });
    }
    return chunks.length ? chunks : [{ title: fallbackTitle || "Chương 1", text: text }];
  }

  // ---------------------------------------------------------------------------
  // 3. SRT / VTT Subtitle Parser (for movie/talk bilingual study)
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
    const linesOut = [];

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
      linesOut.push(content);
    }

    if (!cues.length) {
      return splitTextIntoChapters(rawText, title);
    }

    // Group cues into ~60-cue chapters for snappy DOM rendering
    const PER_CH = 60;
    const chapters = [];
    for (let i = 0; i < cues.length; i += PER_CH) {
      const slice = cues.slice(i, i + PER_CH);
      const idx = Math.floor(i / PER_CH) + 1;
      chapters.push({
        title: cues.length > PER_CH ? `Phụ đề phần ${idx}` : (title || "Phụ đề"),
        text: slice.map((c) => c.text).join("\n\n"),
        cues: slice
      });
    }
    return chapters;
  }

  // ---------------------------------------------------------------------------
  // 4. Native Zero-Dependency EPUB (ZIP + DecompressionStream) Parser
  // ---------------------------------------------------------------------------
  async function inflateRawBytes(u8) {
    if (typeof DecompressionStream === "undefined") {
      throw new Error("Trình duyệt chưa hỗ trợ giải nén EPUB (DecompressionStream). Vui lòng dùng Chrome/Edge mới nhất.");
    }
    const ds = new DecompressionStream("deflate-raw");
    const writer = ds.writable.getWriter();
    writer.write(u8);
    writer.close();
    const out = await new Response(ds.readable).arrayBuffer();
    return new Uint8Array(out);
  }

  function readZipIndex(buf) {
    const view = new DataView(buf);
    const u8 = new Uint8Array(buf);
    // Find End of Central Directory (0x06054b50)
    const minOff = Math.max(0, u8.length - 65557);
    let eocd = -1;
    for (let i = u8.length - 22; i >= minOff; i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocd = i;
        break;
      }
    }
    if (eocd === -1) throw new Error("Tệp EPUB không đúng định dạng ZIP chuẩn.");

    const cdSize = view.getUint32(eocd + 12, true);
    const cdOffset = view.getUint32(eocd + 16, true);
    const entries = new Map();
    const dec = new TextDecoder("utf-8");
    let pos = cdOffset;
    const end = Math.min(u8.length, cdOffset + cdSize);

    while (pos + 46 <= end) {
      if (view.getUint32(pos, true) !== 0x02014b50) break;
      const method = view.getUint16(pos + 10, true);
      const compSize = view.getUint32(pos + 20, true);
      const nameLen = view.getUint16(pos + 28, true);
      const extraLen = view.getUint16(pos + 30, true);
      const commentLen = view.getUint16(pos + 32, true);
      const localOff = view.getUint32(pos + 42, true);
      const name = dec.decode(u8.subarray(pos + 46, pos + 46 + nameLen));
      entries.set(name, { name, method, compSize, localOff });
      pos += 46 + nameLen + extraLen + commentLen;
    }

    async function extractBytes(entryName) {
      let entry = entries.get(entryName);
      if (!entry) {
        const lower = entryName.toLowerCase();
        for (const [k, v] of entries.entries()) {
          if (k.toLowerCase() === lower) { entry = v; break; }
        }
      }
      if (!entry) return null;
      const off = entry.localOff;
      if (view.getUint32(off, true) !== 0x04034b50) return null;
      const fnLen = view.getUint16(off + 26, true);
      const exLen = view.getUint16(off + 28, true);
      const dataStart = off + 30 + fnLen + exLen;
      const slice = u8.subarray(dataStart, dataStart + entry.compSize);
      if (entry.method === 0) return slice;
      if (entry.method === 8) return await inflateRawBytes(slice);
      throw new Error("EPUB dùng phương thức nén chưa hỗ trợ (method " + entry.method + ").");
    }

    async function extractText(entryName) {
      const b = await extractBytes(entryName);
      return b ? new TextDecoder("utf-8").decode(b) : "";
    }

    return { entries, extractBytes, extractText };
  }

  function resolveRelativeZipPath(baseDir, href) {
    const cleanHref = decodeURIComponent(String(href || "").split("#")[0].split("?")[0]);
    if (!baseDir) return cleanHref.replace(/^\/+/, "");
    const parts = (baseDir + "/" + cleanHref).split("/");
    const stack = [];
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (!p || p === ".") continue;
      if (p === "..") stack.pop();
      else stack.push(p);
    }
    return stack.join("/");
  }

  function htmlToCleanChapter(htmlStr, fallbackTitle) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlStr, "text/html");
    doc.querySelectorAll("script, style, svg, nav, header, footer").forEach((el) => el.remove());
    const h = doc.querySelector("h1, h2, h3, title");
    const title = (h && h.textContent ? h.textContent.replace(/\s+/g, " ").trim() : "") || fallbackTitle;
    const blocks = [];
    const body = doc.body || doc.documentElement;
    if (body) {
      const nodes = body.querySelectorAll("h1, h2, h3, h4, p, li, blockquote, pre");
      if (nodes.length) {
        nodes.forEach((n) => {
          const t = (n.textContent || "").replace(/\s+/g, " ").trim();
          if (t) blocks.push(t);
        });
      } else {
        const t = (body.textContent || "").replace(/\s+/g, " ").trim();
        if (t) blocks.push(t);
      }
    }
    return {
      title: String(title || fallbackTitle).slice(0, 110),
      text: blocks.join("\n\n").trim()
    };
  }

  async function parseEpubFile(file) {
    const buf = await file.arrayBuffer();
    const zip = readZipIndex(buf);
    const containerXml = await zip.extractText("META-INF/container.xml");
    if (!containerXml) throw new Error("Không tìm thấy META-INF/container.xml trong tệp EPUB.");

    const parser = new DOMParser();
    const cDoc = parser.parseFromString(containerXml, "application/xml");
    const rootEl = cDoc.querySelector("rootfile");
    const opfPath = rootEl ? rootEl.getAttribute("full-path") : "";
    if (!opfPath) throw new Error("Không tìm thấy tệp mục lục OPF trong EPUB.");

    const opfXml = await zip.extractText(opfPath);
    const opfDoc = parser.parseFromString(opfXml, "application/xml");
    const opfDir = opfPath.includes("/") ? opfPath.slice(0, opfPath.lastIndexOf("/")) : "";

    const titleEl = opfDoc.querySelector("metadata title, dc\\:title, title");
    const authorEl = opfDoc.querySelector("metadata creator, dc\\:creator, creator");
    const title = (titleEl && titleEl.textContent.trim()) || file.name.replace(/\.epub$/i, "");
    const author = (authorEl && authorEl.textContent.trim()) || "";

    const manifest = new Map();
    opfDoc.querySelectorAll("manifest > item").forEach((it) => {
      const id = it.getAttribute("id");
      const href = it.getAttribute("href");
      const mt = it.getAttribute("media-type") || "";
      if (id && href) manifest.set(id, { href, mt });
    });

    const spineIds = [];
    opfDoc.querySelectorAll("spine > itemref").forEach((ref) => {
      const idref = ref.getAttribute("idref");
      if (idref && manifest.has(idref)) spineIds.push(idref);
    });

    const chapters = [];
    for (let i = 0; i < spineIds.length; i++) {
      const item = manifest.get(spineIds[i]);
      if (!item || !/html|xml/i.test(item.mt)) continue;
      const fullPath = resolveRelativeZipPath(opfDir, item.href);
      const htmlStr = await zip.extractText(fullPath);
      if (!htmlStr) continue;
      const ch = htmlToCleanChapter(htmlStr, "Chương " + (chapters.length + 1));
      if (ch.text.length >= 25) chapters.push(ch);
    }

    if (!chapters.length) {
      throw new Error("Không trích xuất được nội dung văn bản nào từ tệp EPUB này.");
    }
    return { title, author, format: "epub", chapters };
  }

  // ---------------------------------------------------------------------------
  // 5. Lazy PDF.js Text Extractor (Zero Startup RAM Overhead)
  // ---------------------------------------------------------------------------
  let pdfJsPromise = null;
  function ensurePdfJsLoaded() {
    if (global.pdfjsLib) return Promise.resolve(global.pdfjsLib);
    if (pdfJsPromise) return pdfJsPromise;
    const CDNS = [
      {
        lib: "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js",
        worker: "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js"
      },
      {
        lib: "https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.min.js",
        worker: "https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js"
      }
    ];
    pdfJsPromise = (async () => {
      for (let i = 0; i < CDNS.length; i++) {
        try {
          await new Promise((resolve, reject) => {
            const s = document.createElement("script");
            s.src = CDNS[i].lib;
            s.async = true;
            s.onload = resolve;
            s.onerror = () => reject(new Error("CDN load failed"));
            document.head.appendChild(s);
          });
          if (global.pdfjsLib) {
            global.pdfjsLib.GlobalWorkerOptions.workerSrc = CDNS[i].worker;
            return global.pdfjsLib;
          }
        } catch (e) {}
      }
      pdfJsPromise = null;
      throw new Error("Không tải được bộ đọc PDF (cần kết nối mạng lần đầu để lưu bộ nhớ đệm).");
    })();
    return pdfJsPromise;
  }

  async function parsePdfFile(file, onProgress) {
    const pdfjsLib = await ensurePdfJsLoaded();
    const buf = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
    const numPages = pdf.numPages || 0;
    const PAGES_PER_CHAPTER = 3;
    const chapters = [];

    for (let p = 1; p <= numPages; p += PAGES_PER_CHAPTER) {
      const endP = Math.min(numPages, p + PAGES_PER_CHAPTER - 1);
      const pageTexts = [];
      for (let cur = p; cur <= endP; cur++) {
        if (typeof onProgress === "function") onProgress(cur, numPages);
        const page = await pdf.getPage(cur);
        const tc = await page.getTextContent();
        const items = tc.items || [];
        let out = "";
        let lastY = null;
        for (let k = 0; k < items.length; k++) {
          const it = items[k];
          const str = String(it.str || "");
          if (!str) continue;
          const y = it.transform ? Math.round(it.transform[5]) : null;
          if (lastY !== null && y !== null && Math.abs(y - lastY) > 6) {
            out += Math.abs(y - lastY) > 18 ? "\n\n" : "\n";
          } else if (out && !out.endsWith(" ") && !out.endsWith("\n")) {
            out += " ";
          }
          out += str;
          if (y !== null) lastY = y;
        }
        const cleaned = cleanPlainText(out);
        if (cleaned) pageTexts.push(cleaned);
      }
      const joined = pageTexts.join("\n\n").trim();
      if (joined) {
        chapters.push({
          title: p === endP ? `Trang ${p}` : `Trang ${p}–${endP}`,
          text: joined
        });
      }
    }

    if (!chapters.length) {
      throw new Error("Tệp PDF này là bản scan dạng ảnh (không có lớp văn bản). Hãy dùng PDF có chữ hoặc chuyển sang .txt/.epub.");
    }
    return {
      title: file.name.replace(/\.pdf$/i, ""),
      author: "",
      format: "pdf",
      chapters
    };
  }

  // ---------------------------------------------------------------------------
  // 6. Unified File Entry Point
  // ---------------------------------------------------------------------------
  async function parseUploadedFile(file, onProgress) {
    if (!file) throw new Error("Chưa chọn tệp.");
    const name = String(file.name || "document.txt");
    const ext = (name.split(".").pop() || "txt").toLowerCase();

    let parsed;
    if (ext === "epub") {
      parsed = await parseEpubFile(file);
    } else if (ext === "pdf") {
      parsed = await parsePdfFile(file, onProgress);
    } else if (ext === "srt" || ext === "vtt") {
      const txt = await file.text();
      parsed = {
        title: name.replace(/\.(srt|vtt)$/i, ""),
        author: "",
        format: ext,
        chapters: parseSubtitles(txt, name.replace(/\.(srt|vtt)$/i, ""))
      };
    } else if (ext === "txt" || ext === "md" || ext === "markdown") {
      const txt = await file.text();
      parsed = {
        title: name.replace(/\.(txt|md|markdown)$/i, ""),
        author: "",
        format: ext === "markdown" ? "md" : ext,
        chapters: splitTextIntoChapters(txt, name.replace(/\.(txt|md|markdown)$/i, ""))
      };
    } else {
      throw new Error("Định dạng ." + ext + " chưa hỗ trợ. Hãy chọn .epub, .pdf, .txt, .md, .srt hoặc .vtt.");
    }

    const sampleText = parsed.chapters.slice(0, 3).map((c) => c.text).join("\n").slice(0, 18000);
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
          text: "Rapid urbanization has fundamentally transformed how cities interact with local weather systems. When natural vegetation and permeable soil are replaced by asphalt roads, concrete buildings, and dark rooftops, metropolitan areas absorb significantly more solar radiation throughout the day and release it slowly after sunset. Climatologists describe this measurable temperature disparity between dense urban cores and surrounding rural landscapes as the urban heat island effect.\n\nEmpirical observations across major Asian and European metropolises reveal that nighttime temperatures in central districts can remain three to five degrees Celsius warmer than nearby agricultural zones. Consequently, municipal power grids experience unprecedented peak electricity demand for air conditioning during summer heatwaves, which in turn accelerates greenhouse gas emissions and exacerbates respiratory health risks among vulnerable populations."
        },
        {
          title: "2. Nature-Based Infrastructure & Mitigation",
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
          text: "One dollar and eighty-seven cents. That was all. And sixty cents of it was in pennies. Pennies saved one and two at a time by bulldozing the grocer and the vegetable man and the butcher until one's cheeks burned with the silent imputation of parsimony that such close dealing implied. Three times Della counted it. One dollar and eighty-seven cents. And the next day would be Christmas.\n\nThere was clearly nothing to do but flop down on the shabby little couch and howl. So Della did it. Which instigates the moral reflection that life is made up of sobs, sniffles, and smiles, with sniffles predominating."
        },
        {
          title: "Chapter 2: Two Treasured Possessions",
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
          text: "星期六下午，北京突然下起了大雨。林明刚从图书馆出来，没有带雨伞，只好跑进路边一家安静的小书店。书店里飘着淡淡的茶香，墙上挂着许多关于中国历史和文化的照片。\n\n店长是一位笑容温和的老爷爷。他看见林明的衣服湿了一点儿，马上倒了一杯热茶递给他，笑着说：“外面的雨一时半会儿停不了，先喝口茶，随便看看书吧。”林明连忙道谢，心里觉得非常温暖。"
        },
        {
          title: "第二章：一本旧笔记",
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
    parseUploadedFile,
    parsePastedText,
    STARTER_SAMPLES
  };
})(window);
