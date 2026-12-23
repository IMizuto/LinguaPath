import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { deflateRawSync } from 'node:zlib';

// Minimal CRC32 + PKZIP writer for offline parser unit tests (0 dependencies)
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function buildZipBuffer(entries) {
  const locals = [];
  const centrals = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const rawBuf = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(String(entry.data), 'utf8');
    const method = entry.method === 8 ? 8 : 0;
    const compBuf = method === 8 ? deflateRawSync(rawBuf) : rawBuf;
    const uncompSize = entry.fakeUncompSize ?? rawBuf.length;
    const crc = crc32(rawBuf);

    const local = Buffer.alloc(30 + nameBuf.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(method, 8);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(compBuf.length, 18);
    local.writeUInt32LE(uncompSize, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    nameBuf.copy(local, 30);

    const central = Buffer.alloc(46 + nameBuf.length);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(compBuf.length, 20);
    central.writeUInt32LE(uncompSize, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt32LE(offset, 42);
    nameBuf.copy(central, 46);

    locals.push(local, compBuf);
    centrals.push(central);
    offset += local.length + compBuf.length;
  }

  const cdBuf = Buffer.concat(centrals);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);

  return Buffer.concat([...locals, cdBuf, eocd]);
}

// Tiny XML/XHTML DOMParser sufficient to exercise parseEpubFile sanitization & DRM checks
function decodeXmlEntities(s) {
  return String(s)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

function makeTextNode(val) {
  return { nodeType: 3, nodeValue: val, get textContent() { return val; } };
}

function makeElement(rawName, attrs) {
  const lower = rawName.toLowerCase();
  const colonIdx = lower.indexOf(':');
  const localName = colonIdx >= 0 ? lower.slice(colonIdx + 1) : lower;
  const attrList = Object.entries(attrs).map(([name, value]) => ({ name, value }));
  const node = {
    nodeType: 1,
    tagName: rawName.toUpperCase(),
    localName,
    attributes: attrList,
    childNodes: [],
    get children() { return this.childNodes.filter(c => c.nodeType === 1); },
    get textContent() { return this.childNodes.map(c => c.textContent).join(''); },
    getAttribute(n) {
      const hit = attrList.find(a => a.name.toLowerCase() === String(n).toLowerCase());
      return hit ? hit.value : null;
    },
    hasAttribute(n) { return this.getAttribute(n) !== null; },
    getElementsByTagName(name) {
      const target = String(name).toLowerCase();
      const out = [];
      const walk = (el) => {
        for (const ch of el.childNodes) {
          if (ch.nodeType !== 1) continue;
          if (target === '*' || ch.tagName.toLowerCase() === target || ch.localName === target) out.push(ch);
          walk(ch);
        }
      };
      walk(this);
      return out;
    },
    getElementsByTagNameNS(_ns, name) { return this.getElementsByTagName(name); },
    querySelectorAll(sel) {
      const wanted = new Set(String(sel).split(',').map(s => s.trim().toLowerCase()).filter(Boolean));
      return this.getElementsByTagName('*').filter(el => wanted.has(el.localName));
    },
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  };
  return node;
}

class MiniDOMParser {
  parseFromString(src) {
    const root = makeElement('#doc', {});
    const stack = [root];
    const tokenRe = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!DOCTYPE[\s\S]*?>|<\/([A-Za-z0-9:_-]+)\s*>|<([A-Za-z0-9:_-]+)([^>]*?)(\/?)>|([^<]+)/gi;
    let m;
    while ((m = tokenRe.exec(String(src || ''))) !== null) {
      if (m[1]) {
        const closeName = m[1].toLowerCase();
        while (stack.length > 1) {
          const top = stack.pop();
          if (top.tagName.toLowerCase() === closeName || top.localName === closeName.split(':').pop()) break;
        }
      } else if (m[2]) {
        const tag = m[2];
        const attrRaw = m[3] || '';
        const selfClose = Boolean(m[4]);
        const attrs = {};
        const attrRe = /([A-Za-z0-9:_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
        let am;
        while ((am = attrRe.exec(attrRaw)) !== null) {
          attrs[am[1]] = decodeXmlEntities(am[2] ?? am[3] ?? am[4] ?? '');
        }
        const el = makeElement(tag, attrs);
        stack[stack.length - 1].childNodes.push(el);
        if (!selfClose && !/^(?:img|br|hr|meta|link|input)$/i.test(tag)) {
          stack.push(el);
        }
      } else if (m[5]) {
        stack[stack.length - 1].childNodes.push(makeTextNode(decodeXmlEntities(m[5])));
      }
    }
    const htmlEl = root.getElementsByTagName('html')[0] || root;
    const bodyEl = root.getElementsByTagName('body')[0] || null;
    return {
      documentElement: htmlEl,
      body: bodyEl,
      getElementsByTagName: (n) => root.getElementsByTagName(n),
      getElementsByTagNameNS: (ns, n) => root.getElementsByTagNameNS(ns, n),
      querySelector: (s) => root.querySelector(s),
      querySelectorAll: (s) => root.querySelectorAll(s)
    };
  }
}

function loadParsers() {
  const code = readFileSync(new URL('./lp-library-parsers.js', import.meta.url), 'utf8');
  const ctx = {
    DOMParser: MiniDOMParser,
    Blob,
    TextDecoder,
    Uint8Array,
    DataView,
    ArrayBuffer,
    DecompressionStream,
    atob,
    btoa,
    URL,
    console,
    setTimeout,
    clearTimeout
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  runInNewContext(code, ctx, { filename: 'lp-library-parsers.js' });
  return ctx.LPLibraryParsers;
}

function makeFakeFile(name, buffer) {
  return {
    name,
    size: buffer.length,
    type: '',
    async arrayBuffer() {
      return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
    },
    async text() {
      return buffer.toString('utf8');
    },
    slice(start, end) {
      const sub = buffer.subarray(start, end);
      return {
        async arrayBuffer() {
          return sub.buffer.slice(sub.byteOffset, sub.byteOffset + sub.byteLength);
        }
      };
    }
  };
}

// 1x1 PNG header bytes (valid magic + dimensions)
const TINY_PNG = Buffer.from(
  '89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de0000000c4944415408d763f8ffff3f0005fe02fea73581840000000049454e44ae426082',
  'hex'
);

function buildSampleEpub({ bodyHtml, encryptionXml = null, method = 8 }) {
  const entries = [
    { name: 'mimetype', data: 'application/epub+zip', method: 0 },
    {
      name: 'META-INF/container.xml',
      method,
      data: '<?xml version="1.0"?><container version="1.0"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'
    },
    {
      name: 'OEBPS/content.opf',
      method,
      data: `<?xml version="1.0"?><package version="3.0"><metadata><dc:title>Test Book</dc:title><dc:creator>Author A</dc:creator></metadata><manifest><item id="ch1" href="ch1.xhtml" media-type="application/xhtml+xml"/><item id="img1" href="img.png" media-type="image/png"/></manifest><spine><itemref idref="ch1"/></spine></package>`
    },
    {
      name: 'OEBPS/ch1.xhtml',
      method,
      data: `<?xml version="1.0"?><html xmlns="http://www.w3.org/1999/xhtml"><head><title>Ch1</title></head><body>${bodyHtml}</body></html>`
    },
    { name: 'OEBPS/img.png', data: TINY_PNG, method: 0 }
  ];
  if (encryptionXml) {
    entries.push({ name: 'META-INF/encryption.xml', data: encryptionXml, method });
  }
  return buildZipBuffer(entries);
}

describe('LPLibraryParsers security & format regression', () => {
  const parsers = loadParsers();

  it('parseCbzFile emits chapterIdx/pageLabel/alt matching library.js schema', async () => {
    const entries = [];
    for (let i = 1; i <= 25; i++) {
      entries.push({ name: `page_${String(i).padStart(2, '0')}.png`, data: TINY_PNG, method: 0 });
    }
    const zip = buildZipBuffer(entries);
    const parsed = await parsers.parseCbzFile(makeFakeFile('manga.cbz', zip));
    assert.equal(parsed.chapters.length, 2);
    assert.equal(parsed.illustrations.length, 25);
    assert.equal(parsed.illustrations[0].chapterIdx, 0);
    assert.equal(parsed.illustrations[0].pageLabel, '1');
    assert.equal(parsed.illustrations[0].alt, 'Trang 1');
    assert.equal(parsed.illustrations[20].chapterIdx, 1);
    assert.equal(parsed.illustrations[20].pageLabel, '21');
    assert.equal(parsed.illustrations[20].alt, 'Trang 21');
    assert.equal('chapterIndex' in parsed.illustrations[0], false);
    assert.equal('caption' in parsed.illustrations[0], false);
  });

  it('parseEpubFile sanitizes XSS payloads while preserving safe markup and images', async () => {
    const epubBuf = buildSampleEpub({
      bodyHtml: `<h1>Chapter 1</h1><script>alert(1)</script><iframe src="https://evil.test"></iframe><p>Safe <em>text</em> <a href="javascript:alert(3)">click</a></p><img src="img.png" alt="Diagram" onerror="alert(2)"/>`
    });
    const parsed = await parsers.parseEpubFile(makeFakeFile('safe.epub', epubBuf));
    assert.ok(parsed.chapters.length >= 1);
    const html = parsed.chapters.map(c => c.html).join('\n');
    assert.doesNotMatch(html, /<script/i);
    assert.doesNotMatch(html, /<iframe/i);
    assert.doesNotMatch(html, /onerror\s*=/i);
    assert.doesNotMatch(html, /javascript:/i);
    assert.match(html, /Safe <em>text<\/em>/);
    assert.match(html, /data-lp-asset="/);
  });

  it('parseEpubFile blocks DRM-encrypted XHTML but permits IDPF font obfuscation', async () => {
    const drmBuf = buildSampleEpub({
      bodyHtml: '<p>Secret content</p>',
      encryptionXml: `<encryption><EncryptedData><EncryptionMethod Algorithm="http://www.w3.org/2001/04/xmlenc#aes128-cbc"/><CipherData><CipherReference URI="OEBPS/ch1.xhtml"/></CipherData></EncryptedData></encryption>`
    });
    await assert.rejects(
      () => parsers.parseEpubFile(makeFakeFile('drm.epub', drmBuf)),
      /DRM/i
    );

    const fontObfBuf = buildSampleEpub({
      bodyHtml: '<p>Readable chapter text</p>',
      encryptionXml: `<encryption><EncryptedData><EncryptionMethod Algorithm="http://www.idpf.org/2008/embedding"/><CipherData><CipherReference URI="OEBPS/fonts/custom.otf"/></CipherData></EncryptedData></encryption>`
    });
    const okParsed = await parsers.parseEpubFile(makeFakeFile('font.epub', fontObfBuf));
    assert.match(okParsed.chapters[0].text, /Readable chapter text/);
  });

  it('parseEpubFile rejects zip-bomb entries exceeding safe uncompressed ceiling', async () => {
    const bomb = buildZipBuffer([
      { name: 'META-INF/container.xml', data: '<container/>', method: 0, fakeUncompSize: 30 * 1024 * 1024 }
    ]);
    await assert.rejects(
      () => parsers.parseEpubFile(makeFakeFile('bomb.epub', bomb)),
      /giới hạn dung lượng giải nén an toàn/i
    );
  });

  it('parses CSV, JSON, RTF, SRT and auto-detects language profiles accurately', () => {
    const csv = `chapter,text,translation\nUnit 1,"Hello, ""world""","Xin chào, thế giới"\nUnit 1,"Second line","Dòng hai"`;
    const csvBook = parsers.parseCsvBook(csv, 'bilingual.csv');
    assert.equal(csvBook.chapters.length, 1);
    assert.match(csvBook.chapters[0].text, /Hello, "world"/);
    assert.deepEqual(Array.from(csvBook.initialTranslations[0].paragraphs), ['Xin chào, thế giới', 'Dòng hai']);

    const jsonBook = parsers.parseJsonBook(JSON.stringify({
      title: 'Demo',
      chapters: [{ title: 'Ch 1', paragraphs: [{ text: 'Empirical research matters.', translation: 'Nghiên cứu thực nghiệm rất quan trọng.' }] }]
    }), 'demo.json');
    assert.equal(jsonBook.chapters[0].title, 'Ch 1');
    assert.equal(jsonBook.initialTranslations[0].paragraphs[0], 'Nghiên cứu thực nghiệm rất quan trọng.');

    const rtfText = parsers.decodeRtfToText('{\\rtf1{\\fonttbl Arial;}Hello \\u228? world\\par Next line}');
    assert.match(rtfText, /Hello ä world/);
    assert.match(rtfText, /Next line/);

    const srt = `1\n00:00:01,000 --> 00:00:03,500\nWelcome to LinguaPath.\n\n2\n00:00:04,000 --> 00:00:06,000\nPractice daily.`;
    const srtChapters = parsers.parseSubtitles(srt, 'Talk');
    assert.equal(srtChapters.length, 1);
    assert.equal(srtChapters[0].cues.length, 2);
    assert.equal(srtChapters[0].cues[0].start, 1);

    assert.equal(parsers.detectDocumentProfile('Rapid urbanization threatens biodiversity and ecosystem resilience.').detectedCourse, 'ielts');
    assert.equal(parsers.detectDocumentProfile('Please review the invoice, shipment schedule, warranty, payroll, and headquarters deadline.').detectedCourse, 'toeic');
    assert.equal(parsers.detectDocumentProfile('今天在北京下雨了，我们去书店看中文故事。').detectedCourse, 'hsk');
    assert.equal(parsers.detectDocumentProfile('Learning English together every single day improves memory and reading fluency very fast. 今天我们一起在书店学习中文故事和英文词汇非常有趣。').detectedLang, 'bilingual');
    assert.equal(parsers.detectDocumentProfile('Đây là tài liệu tiếng Việt phục vụ đọc hiểu hằng ngày.').detectedLang, 'vi');
  });
});
