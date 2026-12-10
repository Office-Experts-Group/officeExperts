// app/services/microsoft-word/template-health-check/(scanner)/readZip.js
// Minimal, package-free zip reader for Word files (.docx, .dotx, .docm, .dotm).
// Word files are ordinary zip archives of XML parts. We read the central
// directory at the end of the file to list every part, then inflate only the
// parts we ask for with the browser's built-in DecompressionStream, so no
// unzip library is needed. Zip64 archives (over 4 GB) aren't supported: no
// real Word file comes close.

// Zip record signatures (little-endian)
const SIG_EOCD = 0x06054b50; // end of central directory
const SIG_CENTRAL = 0x02014b50; // central directory entry
const SIG_LOCAL = 0x04034b50; // local file header

// Limits that protect the visitor's browser from zip bombs and junk files
const MAX_ENTRIES = 5000;
const MAX_PART_BYTES = 80 * 1024 * 1024;

// Thrown with a short code the UI turns into a friendly message
export class ScanError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

// Joins Uint8Array chunks into one array
const concatChunks = (chunks, total) => {
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
};

// Inflates bytes with DecompressionStream, stopping if the output grows past
// `limit`. "deflate-raw" suits zip entries; the PDF check passes "deflate".
export const inflate = async (bytes, format = "deflate-raw", limit = MAX_PART_BYTES) => {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream(format));
  const reader = stream.getReader();
  const chunks = [];
  let total = 0;

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limit) {
      await reader.cancel();
      throw new ScanError("too-large");
    }
    chunks.push(value);
  }
  return concatChunks(chunks, total);
};

// Decodes XML bytes, honouring a UTF-16 byte order mark when present
const decodeText = (bytes) => {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes);
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder("utf-16be").decode(bytes);
  return new TextDecoder("utf-8").decode(bytes);
};

// Scans backwards for the end-of-central-directory record. It sits in the
// last 22 bytes unless the archive has a comment (up to 64 KB).
const findEndRecord = (view) => {
  const stop = Math.max(0, view.byteLength - 22 - 0xffff);
  for (let i = view.byteLength - 22; i >= stop; i--) {
    if (view.getUint32(i, true) === SIG_EOCD) return i;
  }
  return -1;
};

// Reads the central directory into a Map keyed by lower-case part name
// (Office part names are case-insensitive)
const readDirectory = (buffer, view) => {
  const end = findEndRecord(view);
  if (end < 0) throw new ScanError("corrupt");

  const count = view.getUint16(end + 10, true);
  const dirOffset = view.getUint32(end + 16, true);
  if (count === 0xffff || dirOffset === 0xffffffff) throw new ScanError("too-large");
  if (count > MAX_ENTRIES) throw new ScanError("corrupt");

  const utf8 = new TextDecoder();
  const entries = new Map();
  let p = dirOffset;

  for (let i = 0; i < count; i++) {
    if (p + 46 > view.byteLength || view.getUint32(p, true) !== SIG_CENTRAL) {
      throw new ScanError("corrupt");
    }
    const nameLength = view.getUint16(p + 28, true);
    const extraLength = view.getUint16(p + 30, true);
    const commentLength = view.getUint16(p + 32, true);
    const name = utf8.decode(new Uint8Array(buffer, p + 46, nameLength));

    entries.set(name.toLowerCase(), {
      name,
      encrypted: (view.getUint16(p + 8, true) & 1) === 1,
      method: view.getUint16(p + 10, true),
      compressedSize: view.getUint32(p + 20, true),
      size: view.getUint32(p + 24, true),
      localOffset: view.getUint32(p + 42, true),
    });
    p += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
};

// Opens a zip held in an ArrayBuffer and returns helpers for reading parts
export const openZip = (buffer) => {
  const view = new DataView(buffer);
  const entries = readDirectory(buffer, view);

  // Returns the raw (still compressed) bytes of an entry's data
  const rawData = (entry) => {
    const at = entry.localOffset;
    if (view.getUint32(at, true) !== SIG_LOCAL) throw new ScanError("corrupt");
    // The local header repeats the name and has its own extra field length
    const start = at + 30 + view.getUint16(at + 26, true) + view.getUint16(at + 28, true);
    return new Uint8Array(buffer, start, entry.compressedSize);
  };

  const get = (name) => entries.get(name.replace(/^\//, "").toLowerCase());

  const readBytes = async (name) => {
    const entry = get(name);
    if (!entry) return null;
    if (entry.encrypted) throw new ScanError("protected");
    if (entry.size > MAX_PART_BYTES) throw new ScanError("too-large");
    const data = rawData(entry);
    if (entry.method === 0) return data; // stored, not compressed
    if (entry.method === 8) return inflate(data);
    throw new ScanError("corrupt");
  };

  const readText = async (name) => {
    const bytes = await readBytes(name);
    return bytes ? decodeText(bytes) : null;
  };

  return {
    has: (name) => Boolean(get(name)),
    // Every entry as { name, size }, for media, fonts and similar checks
    list: () => Array.from(entries.values(), ({ name, size }) => ({ name, size })),
    readBytes,
    readText,
  };
};
