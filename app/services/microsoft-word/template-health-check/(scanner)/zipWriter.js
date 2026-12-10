// app/services/microsoft-word/template-health-check/(scanner)/zipWriter.js
// Minimal, package-free zip writer, the partner to readZip.js. A Word file is
// a zip of XML parts, so this is all that's needed to build a .docx in the
// browser. Parts are compressed with the browser's built-in
// CompressionStream ("deflate-raw" is exactly what zip entries use).

// CRC-32 lookup table, built once. Zip stores a CRC of every part so Word
// can tell the file isn't damaged.
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

const crc32 = (bytes) => {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

// Compresses bytes with the browser's built-in deflate
const deflate = async (bytes) => {
  const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
};

// Zip stores times in the old MS-DOS format: 2-second steps, years from 1980
const dosDateTime = (date) => ({
  time: (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2),
  date: ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate(),
});

// Builds a zip from [{ name, data }] where data is a string (written as
// UTF-8) or a Uint8Array. Returns a Blob of the given MIME type.
export const buildZip = async (files, type = "application/zip") => {
  const encoder = new TextEncoder();
  const { time, date } = dosDateTime(new Date());
  const chunks = [];
  const directory = [];
  let offset = 0;

  for (const file of files) {
    const name = encoder.encode(file.name);
    const raw = typeof file.data === "string" ? encoder.encode(file.data) : file.data;
    const packed = await deflate(raw);
    // Already-compressed data (like PNG images) is stored as-is when
    // deflating would make it bigger
    const method = packed.length < raw.length ? 8 : 0;
    const body = method === 8 ? packed : raw;
    const crc = crc32(raw);

    // Local file header (30 bytes) + name, then the data
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true); // signature
    local.setUint16(4, 20, true); // version needed (2.0)
    local.setUint16(6, 0x0800, true); // flags: names are UTF-8
    local.setUint16(8, method, true);
    local.setUint16(10, time, true);
    local.setUint16(12, date, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, body.length, true);
    local.setUint32(22, raw.length, true);
    local.setUint16(26, name.length, true);
    local.setUint16(28, 0, true); // no extra field
    chunks.push(new Uint8Array(local.buffer), name, body);

    // Matching central directory entry (46 bytes) + name, written at the end
    const entry = new DataView(new ArrayBuffer(46));
    entry.setUint32(0, 0x02014b50, true); // signature
    entry.setUint16(4, 20, true); // version made by
    entry.setUint16(6, 20, true); // version needed
    entry.setUint16(8, 0x0800, true);
    entry.setUint16(10, method, true);
    entry.setUint16(12, time, true);
    entry.setUint16(14, date, true);
    entry.setUint32(16, crc, true);
    entry.setUint32(20, body.length, true);
    entry.setUint32(24, raw.length, true);
    entry.setUint16(28, name.length, true);
    // Extra field, comment, disk number and attributes stay 0
    entry.setUint32(42, offset, true); // where the local header starts
    directory.push(new Uint8Array(entry.buffer), name);

    offset += 30 + name.length + body.length;
  }

  // End of central directory record (22 bytes)
  const directorySize = directory.reduce((n, part) => n + part.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true); // entries on this disk
  end.setUint16(10, files.length, true); // entries in total
  end.setUint32(12, directorySize, true);
  end.setUint32(16, offset, true); // where the directory starts

  return new Blob([...chunks, ...directory, new Uint8Array(end.buffer)], { type });
};
