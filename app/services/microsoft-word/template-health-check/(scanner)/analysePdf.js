// app/services/microsoft-word/template-health-check/(scanner)/analysePdf.js
// A light, package-free look inside a PDF: is it tagged, does it have
// bookmarks, a title and a language, are its fonts embedded? These are the
// things decided when a Word document is exported to PDF. Styles, numbering
// and fields don't survive into a PDF, so the full health check needs the
// Word file. Compressed object streams are inflated with DecompressionStream.

// Inflate helper and the error type the UI understands
import { inflate, ScanError } from "./readZip";

const breathe = () => new Promise((resolve) => setTimeout(resolve, 0));

// Longest slice of any one object we keep (dictionaries are small; this stops
// a huge content stream from being copied around)
const MAX_OBJECT_CHARS = 20000;

// Decodes a PDF string token: (literal) or <hex>, including UTF-16 text
export const decodePdfString = (token) => {
  if (!token) return "";
  let bytes;
  if (token.startsWith("<")) {
    const hex = token.slice(1, -1).replace(/\s/g, "");
    bytes = Uint8Array.from(hex.match(/../g) || [], (h) => parseInt(h, 16));
  } else {
    const body = token
      .slice(1, -1)
      .replace(/\\([nrtbf()\\]|[0-7]{1,3})/g, (_, e) => {
        const map = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f", "(": "(", ")": ")", "\\": "\\" };
        return map[e] ?? String.fromCharCode(parseInt(e, 8));
      });
    bytes = Uint8Array.from(body, (ch) => ch.charCodeAt(0) & 0xff);
  }
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder("utf-16be").decode(bytes.slice(2)).trim();
  return new TextDecoder("latin1").decode(bytes).trim();
};

// Pulls a string value for a key out of a dictionary's text
const stringValue = (text, key) => {
  const match = text?.match(new RegExp(`/${key}\\s*(\\((?:\\\\.|[^\\\\)])*\\)|<[0-9A-Fa-f\\s]*>)`));
  return match ? decodePdfString(match[1]) : "";
};

// Object number a key refers to, eg /Root 12 0 R → "12"
const refValue = (text, key) => text?.match(new RegExp(`/${key}\\s+(\\d+)\\s+\\d+\\s+R`))?.[1] || null;

// Indexes plain "12 0 obj … endobj" objects by number
const indexPlainObjects = (raw, objects) => {
  const re = /(\d+)\s+\d+\s+obj\b/g;
  for (let m = re.exec(raw); m; m = re.exec(raw)) {
    const start = m.index + m[0].length;
    const end = raw.indexOf("endobj", start);
    const streamAt = raw.indexOf("stream", start);
    const stop = streamAt > -1 && streamAt < end ? streamAt : end;
    objects.set(m[1], raw.slice(start, Math.min(stop > -1 ? stop : start + MAX_OBJECT_CHARS, start + MAX_OBJECT_CHARS)));
  }
};

// Finds the raw bytes of the stream that follows a dictionary
const streamBytes = (raw, bytes, dictStart, objects) => {
  const keyword = raw.indexOf("stream", dictStart);
  if (keyword < 0) return null;
  let start = keyword + 6;
  if (raw[start] === "\r") start += 1;
  if (raw[start] === "\n") start += 1;

  const dict = raw.slice(dictStart, keyword);
  const direct = dict.match(/\/Length\s+(\d+)(?!\s+\d+\s+R)/);
  const indirect = refValue(dict, "Length");
  const length = direct ? Number(direct[1]) : Number(objects.get(indirect)?.trim().match(/^\d+/)?.[0]);
  const end = length > 0 ? start + length : raw.indexOf("endstream", start);
  return end > start ? bytes.subarray(start, end) : null;
};

// Inflates object streams (PDF 1.5+) and indexes the objects inside them
const indexObjectStreams = async (raw, bytes, objects) => {
  const re = /\/Type\s*\/ObjStm\b/g;
  for (let m = re.exec(raw); m; m = re.exec(raw)) {
    const dictStart = raw.lastIndexOf("obj", m.index);
    const dict = raw.slice(dictStart, raw.indexOf("stream", m.index));
    const data = streamBytes(raw, bytes, dictStart, objects);
    if (!data) continue;

    let text;
    try {
      const plain = /FlateDecode/.test(dict) ? await inflate(data, "deflate", 40 * 1024 * 1024) : data;
      text = new TextDecoder("latin1").decode(plain);
    } catch {
      continue; // encrypted or unusual filter: skip this stream
    }

    // Header: N pairs of "object number, offset", then the objects from /First
    const count = Number(dict.match(/\/N\s+(\d+)/)?.[1] || 0);
    const first = Number(dict.match(/\/First\s+(\d+)/)?.[1] || 0);
    const pairs = text.slice(0, first).trim().split(/\s+/).map(Number);
    for (let i = 0; i < count; i++) {
      const num = pairs[i * 2];
      const from = first + pairs[i * 2 + 1];
      const to = i + 1 < count ? first + pairs[i * 2 + 3] : text.length;
      objects.set(String(num), text.slice(from, Math.min(to, from + MAX_OBJECT_CHARS)));
    }
  }
};

// Names standard paper sizes from points (1/72 inch)
const pagePaper = (w, h) => {
  const [short, long] = [Math.min(w, h), Math.max(w, h)];
  const near = (a, b) => Math.abs(a - b) < 4;
  if (near(short, 595) && near(long, 842)) return "A4";
  if (near(short, 842) && near(long, 1191)) return "A3";
  if (near(short, 612) && near(long, 792)) return "US Letter";
  if (near(short, 612) && near(long, 1008)) return "US Legal";
  return "Custom";
};

export const analysePdf = async (buffer, onStep = () => {}) => {
  const bytes = new Uint8Array(buffer);
  const raw = new TextDecoder("latin1").decode(bytes);
  if (!raw.startsWith("%PDF")) throw new ScanError("unsupported");

  onStep("structure");
  const objects = new Map();
  indexPlainObjects(raw, objects);
  await indexObjectStreams(raw, bytes, objects);
  await breathe();

  // Trailer keys live in the last trailer or cross-reference stream
  const tail = raw.slice(Math.max(0, raw.length - 4096));
  const trailerText = tail.includes("/Root") ? tail : raw;
  const encrypted = /\/Encrypt\s+\d+\s+\d+\s+R/.test(trailerText) || /\/Encrypt\s*<</.test(trailerText);
  const catalog = objects.get(refValue(trailerText, "Root")) || "";
  const info = objects.get(refValue(trailerText, "Info")) || "";
  if (!catalog) throw new ScanError(encrypted ? "protected" : "corrupt");

  onStep("fonts");
  const all = Array.from(objects.values());
  const pages = all.filter((o) => /\/Type\s*\/Page\b(?!s)/.test(o));
  const sizes = new Map();
  for (const o of [...pages, ...all.filter((x) => /\/Type\s*\/Pages\b/.test(x))]) {
    const box = o.match(/\/MediaBox\s*\[\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)/);
    if (box) {
      const name = pagePaper(Math.abs(box[3] - box[1]), Math.abs(box[4] - box[2]));
      sizes.set(name, (sizes.get(name) || 0) + 1);
    }
  }

  // Embedded fonts have a FontFile, FontFile2 or FontFile3 in their descriptor
  const fonts = new Map();
  for (const o of all.filter((x) => /\/Type\s*\/FontDescriptor\b/.test(x))) {
    const name = (o.match(/\/FontName\s*\/([^\s/<>[\]()]+)/)?.[1] || "Unknown").replace(/^[A-Z]{6}\+/, "").replace(/#20/g, " ");
    const embedded = /\/FontFile[23]?\s+\d+/.test(o);
    fonts.set(name, fonts.get(name) || embedded);
  }
  // Simple fonts with no descriptor at all are never embedded
  for (const o of all.filter((x) => /\/Type\s*\/Font\b/.test(x) && !/\/FontDescriptor|\/DescendantFonts|\/Subtype\s*\/Type3/.test(x))) {
    const name = o.match(/\/BaseFont\s*\/([^\s/<>[\]()]+)/)?.[1];
    if (name && !fonts.has(name)) fonts.set(name.replace(/#20/g, " "), false);
  }
  await breathe();

  onStep("tags");
  const structure = all.filter((o) => /\/S\s*\/[A-Za-z0-9]+/.test(o) && /\/P\s+\d+\s+\d+\s+R/.test(o));
  const tagCount = (tag) => structure.filter((o) => new RegExp(`/S\\s*/${tag}\\b`).test(o)).length;
  const figures = structure.filter((o) => /\/S\s*\/Figure\b/.test(o));
  const outlines = objects.get(refValue(catalog, "Outlines")) || "";
  await breathe();

  return {
    encrypted,
    pages: pages.length,
    sizes,
    tagged: /\/StructTreeRoot\s+\d+/.test(catalog),
    marked: /\/Marked\s+true/.test(catalog) || /\/Marked\s+true/.test(objects.get(refValue(catalog, "MarkInfo")) || ""),
    lang: encrypted ? (/\/Lang\s*[(<]/.test(catalog) ? "set" : "") : stringValue(catalog, "Lang"),
    title: encrypted ? (/\/Title\s*[(<]/.test(info) ? "set" : "") : stringValue(info, "Title") || raw.match(/<dc:title>[\s\S]*?<rdf:li[^>]*>([^<]+)</)?.[1]?.trim() || "",
    displayTitle: /\/DisplayDocTitle\s+true/.test(catalog) || /\/DisplayDocTitle\s+true/.test(objects.get(refValue(catalog, "ViewerPreferences")) || ""),
    bookmarks: /\/First\s+\d+\s+\d+\s+R/.test(outlines),
    fonts,
    // Images are streams, so they're always plain objects
    images: all.filter((o) => /\/Subtype\s*\/Image\b/.test(o)).length,
    headings: tagCount("H[1-6]?"),
    tables: tagCount("Table"),
    tableHeaders: tagCount("TH"),
    figures: figures.length,
    figuresWithoutAlt: figures.filter((o) => !/\/Alt\s*[(<]/.test(o) && !/\/ActualText\s*[(<]/.test(o)).length,
    forms: /\/AcroForm\s*(\d+\s+\d+\s+R|<<)/.test(catalog),
    producer: encrypted ? "" : stringValue(info, "Producer"),
    creator: encrypted ? "" : stringValue(info, "Creator"),
    size: bytes.byteLength,
  };
};
