// app/services/microsoft-word/template-health-check/(scanner)/pdfWriter.js
// Minimal, package-free PDF writer for the downloadable report. It draws
// text, shapes and images on A4 pages and writes an accessible PDF: tagged
// (headings, paragraphs, lists, tables and figures with alt text), with a
// title, language, bookmarks and links. Fonts are the PDF standard fonts
// (Helvetica and Times), which every PDF reader has built in, so nothing is
// embedded. Page coordinates here run from the top-left in points, like a
// web page; they're flipped to PDF's bottom-left origin when drawn.

// ─── Fonts ──────────────────────────────────────────────────────────────────

// Character widths (1/1000 em) for codes 32–255 in WinAnsi encoding, from
// the standard Adobe font metrics. Needed to wrap text accurately.
const WIDTHS = {
  helvetica: [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,761,556,0,222,556,333,1000,556,556,333,1000,667,333,1000,0,611,0,0,222,222,333,333,350,556,1000,333,1000,500,333,944,0,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500],
  helveticaBold: [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,761,556,0,278,556,500,1000,556,556,333,1000,667,333,1000,0,611,0,0,278,278,500,500,350,556,1000,333,1000,556,333,944,0,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556],
  times: [250,333,408,500,500,833,778,180,333,333,500,564,250,333,250,278,500,500,500,500,500,500,500,500,500,500,278,278,564,564,564,444,921,722,667,667,722,611,556,722,722,333,389,722,611,889,722,722,556,722,667,556,611,722,722,944,722,722,611,333,278,333,469,500,333,444,500,444,500,444,333,500,500,278,278,500,278,778,500,500,500,500,333,389,278,500,500,722,500,500,444,480,200,480,541,761,500,0,333,500,444,1000,500,500,333,1000,556,333,889,0,611,0,0,333,333,444,444,350,500,1000,333,980,389,333,722,0,444,722,250,333,500,500,500,500,200,500,333,760,276,500,564,333,760,333,400,564,300,300,333,500,453,250,333,300,310,500,750,750,750,444,722,722,722,722,722,722,889,667,611,611,611,611,333,333,333,333,722,722,722,722,722,722,722,564,722,722,722,722,722,722,556,500,444,444,444,444,444,444,667,444,444,444,444,444,278,278,278,278,500,500,500,500,500,500,500,564,500,500,500,500,500,500,500,500],
  timesBold: [250,333,555,500,500,1000,833,278,333,333,500,570,250,333,250,278,500,500,500,500,500,500,500,500,500,500,333,333,570,570,570,500,930,722,667,722,722,667,611,778,778,389,500,778,667,944,722,778,611,778,722,556,667,722,722,1000,722,722,667,333,278,333,581,500,333,500,556,444,556,444,333,500,556,278,333,556,278,833,556,500,556,556,444,389,333,556,500,722,500,500,444,394,220,394,520,761,500,0,333,500,500,1000,500,500,333,1000,556,333,1000,0,667,0,0,333,333,500,500,350,500,1000,333,1000,389,333,722,0,444,722,250,333,500,500,500,500,220,500,333,747,300,500,570,333,747,333,400,570,300,300,333,556,540,250,333,300,330,500,750,750,750,500,722,722,722,722,722,722,1000,722,667,667,667,667,389,389,389,389,722,722,778,778,778,778,778,570,778,722,722,722,722,722,611,556,500,500,500,500,500,500,722,444,444,444,444,444,278,278,278,278,500,556,500,500,500,500,500,570,500,556,556,556,556,500,556,500],
};

// Font keys used in content streams, and the standard font each one names
export const FONTS = {
  body: { key: "F1", base: "Helvetica", widths: WIDTHS.helvetica },
  bodyBold: { key: "F2", base: "Helvetica-Bold", widths: WIDTHS.helveticaBold },
  head: { key: "F3", base: "Times-Roman", widths: WIDTHS.times },
  headBold: { key: "F4", base: "Times-Bold", widths: WIDTHS.timesBold },
};

// Unicode characters in WinAnsi's 0x80–0x9F block (typographic quotes,
// dashes, bullet and so on). Everything else in Latin-1 maps to itself.
const WIN_ANSI = {
  "€": 0x80, "‚": 0x82, ƒ: 0x83, "„": 0x84, "…": 0x85, "†": 0x86, "‡": 0x87, ˆ: 0x88, "‰": 0x89, Š: 0x8a, "‹": 0x8b,
  Œ: 0x8c, Ž: 0x8e, "‘": 0x91, "’": 0x92, "“": 0x93, "”": 0x94, "•": 0x95, "–": 0x96, "—": 0x97, "˜": 0x98, "™": 0x99,
  š: 0x9a, "›": 0x9b, œ: 0x9c, ž: 0x9e, Ÿ: 0x9f,
};
// Close substitutes for common characters the standard fonts don't have
const SUBSTITUTE = { "−": "-", "✓": "v", "✔": "v", "→": "->", "←": "<-", "≥": ">=", "≤": "<=", " ": " ", " ": " ", "​": "" };

// Converts text to WinAnsi codes, replacing what the fonts can't show
export const encode = (text) => {
  const codes = [];
  for (const ch of String(text ?? "").replace(/[\t\r\n]+/g, " ")) {
    const sub = SUBSTITUTE[ch];
    if (sub !== undefined) {
      for (const s of sub) codes.push(s.charCodeAt(0));
      continue;
    }
    const code = ch.codePointAt(0);
    if ((code >= 32 && code <= 126) || (code >= 160 && code <= 255)) codes.push(code);
    else if (WIN_ANSI[ch]) codes.push(WIN_ANSI[ch]);
    else codes.push(63); // "?"
  }
  return codes;
};

// Width of text in points
export const textWidth = (text, font, size) =>
  (encode(text).reduce((sum, code) => sum + (font.widths[code - 32] || 500), 0) * size) / 1000;

// ─── Small helpers ──────────────────────────────────────────────────────────

const num = (n) => (Math.round(n * 100) / 100).toString();
const rgb = (hex) => [0, 2, 4].map((i) => num(parseInt(hex.slice(i, i + 2), 16) / 255)).join(" ");
// A PDF literal string from WinAnsi codes, escaping ( ) and \
const literal = (codes) => `(${codes.map((c) => (c === 40 || c === 41 || c === 92 ? `\\${String.fromCharCode(c)}` : String.fromCharCode(c))).join("")})`;
// Text strings outside content streams (title, alt text, bookmarks) as
// UTF-16 hex, so any character survives
const pdfText = (text) =>
  `<FEFF${Array.from(String(text ?? ""))
    .flatMap((ch) => {
      const code = ch.codePointAt(0);
      if (code <= 0xffff) return [code];
      const c = code - 0x10000;
      return [0xd800 + (c >> 10), 0xdc00 + (c & 0x3ff)];
    })
    .map((c) => c.toString(16).padStart(4, "0").toUpperCase())
    .join("")}>`;
const latin1 = (text) => Uint8Array.from(text, (ch) => ch.charCodeAt(0) & 0xff);

// zlib-compresses bytes with the browser's built-in CompressionStream
// ("deflate" is the zlib format PDF's FlateDecode expects)
const deflate = async (bytes) => {
  const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
};

// ─── Document builder ───────────────────────────────────────────────────────

export const createPdf = ({ width = 595.28, height = 841.89 } = {}) => {
  const pages = []; // { ops: [], annots: [], mcids: [elemIndex per MCID] }
  const images = []; // registered images, drawn by name
  const elems = []; // structure elements: { type, parent, kids, alt }
  const outlines = []; // { title, level, page, y }
  let page = null;

  // The tag tree starts with one Document element
  const root = 0;
  elems.push({ type: "Document", parent: null, kids: [] });

  const out = (op) => page.ops.push(op);
  const flip = (y) => height - y;

  const api = {
    width,
    height,
    get pageIndex() {
      return pages.length - 1;
    },

    addPage() {
      page = { ops: [], annots: [], mcids: [] };
      pages.push(page);
      return pages.length - 1;
    },

    // Switches drawing to an earlier page (for the contents list, whose
    // page numbers are only known once everything else is laid out)
    usePage(index) {
      page = pages[index];
    },

    // ── Tags ──
    // Creates a structure element (H1, P, L, LI, Table, TR, TH, TD, Figure…)
    tag(type, parent = root, { alt } = {}) {
      elems.push({ type, parent, kids: [], alt });
      elems[parent].kids.push({ elem: elems.length - 1 });
      return elems.length - 1;
    },

    // Draws content that belongs to a tag: wraps it in marked content
    // with a new MCID linked to the element
    marked(elem, draw) {
      const mcid = page.mcids.length;
      page.mcids.push(elem);
      elems[elem].kids.push({ page: pages.length - 1, mcid });
      out(`/${elems[elem].type} <</MCID ${mcid}>> BDC`);
      draw();
      out("EMC");
    },

    // Draws decoration screen readers should skip (backgrounds, footers)
    artifact(draw) {
      out("/Artifact BMC");
      draw();
      out("EMC");
    },

    // ── Drawing ──
    // Text with its top-left corner at (x, y). `size` is the font size;
    // the baseline sits at 0.8 of it below the top.
    text(str, x, y, { font = FONTS.body, size = 10, color = "242424", charSpace = 0 } = {}) {
      const codes = encode(str);
      if (!codes.length) return;
      // Character spacing (Tc) carries over between text blocks in PDF, so
      // it's set on every one, even when it's 0
      out(`BT /${font.key} ${num(size)} Tf ${rgb(color)} rg ${num(charSpace)} Tc ${num(x)} ${num(flip(y + size * 0.8))} Td ${literal(codes)} Tj ET`);
    },

    rect(x, y, w, h, { fill, stroke, lineWidth = 1, radius = 0 } = {}) {
      out("q");
      if (fill) out(`${rgb(fill)} rg`);
      if (stroke) out(`${rgb(stroke)} RG ${num(lineWidth)} w`);
      out(radius ? roundedPath(x, flip(y + h), w, h, radius) : `${num(x)} ${num(flip(y + h))} ${num(w)} ${num(h)} re`);
      out(fill && stroke ? "B" : fill ? "f" : "S");
      out("Q");
    },

    line(x1, y1, x2, y2, { color = "E8E8E8", lineWidth = 0.5 } = {}) {
      out(`q ${rgb(color)} RG ${num(lineWidth)} w ${num(x1)} ${num(flip(y1))} m ${num(x2)} ${num(flip(y2))} l S Q`);
    },

    // A tick mark drawn as lines (the standard fonts have no ✓)
    tick(x, y, size, color) {
      const p = (dx, dy) => `${num(x + dx * size)} ${num(flip(y + dy * size))}`;
      out(`q ${rgb(color)} RG ${num(size * 0.16)} w 1 J 1 j ${p(0.1, 0.55)} m ${p(0.4, 0.82)} l ${p(0.92, 0.2)} l S Q`);
    },

    // Registers an image once ({ type: "jpeg", bytes } or { type: "rgba",
    // pixels }, plus width and height) and returns its name
    addImage(img) {
      if (!img) return null;
      const existing = images.find((i) => i.img === img);
      if (existing) return existing.name;
      const name = `Im${images.length + 1}`;
      images.push({ name, img });
      return name;
    },

    image(img, x, y, w, h, { radius = 0 } = {}) {
      const name = api.addImage(img);
      if (!name) return;
      out("q");
      // Rounded corners clip the picture, like the template's cover photo
      if (radius) out(`${roundedPath(x, flip(y + h), w, h, radius)} W n`);
      out(`${num(w)} 0 0 ${num(h)} ${num(x)} ${num(flip(y + h))} cm /${name} Do Q`);
    },

    // ── Links and bookmarks ──
    link(x, y, w, h, target) {
      page.annots.push({ rect: [x, flip(y + h), x + w, flip(y)], target });
    },

    bookmark(title, level, pageIndex = pages.length - 1, y = 0) {
      outlines.push({ title, level, page: pageIndex, y: flip(y) });
    },

    // ── Output ──
    async save({ title, subject, author, creator, lang = "en-AU" }) {
      return serialise({ pages, images, elems, outlines, width, height, title, subject, author, creator, lang });
    },
  };
  return api;
};

// Rounded rectangle path in PDF coordinates (bottom-left origin)
const roundedPath = (x, y, w, h, r) => {
  const k = r * 0.5523; // Bézier handle length for a quarter circle
  return [
    `${num(x + r)} ${num(y)} m`,
    `${num(x + w - r)} ${num(y)} l`,
    `${num(x + w - r + k)} ${num(y)} ${num(x + w)} ${num(y + r - k)} ${num(x + w)} ${num(y + r)} c`,
    `${num(x + w)} ${num(y + h - r)} l`,
    `${num(x + w)} ${num(y + h - r + k)} ${num(x + w - r + k)} ${num(y + h)} ${num(x + w - r)} ${num(y + h)} c`,
    `${num(x + r)} ${num(y + h)} l`,
    `${num(x + r - k)} ${num(y + h)} ${num(x)} ${num(y + h - r + k)} ${num(x)} ${num(y + h - r)} c`,
    `${num(x)} ${num(y + r)} l`,
    `${num(x)} ${num(y + r - k)} ${num(x + r - k)} ${num(y)} ${num(x + r)} ${num(y)} c h`,
  ].join(" ");
};

// ─── Serialising ────────────────────────────────────────────────────────────

const serialise = async ({ pages, images, elems, outlines, width, height, title, subject, author, creator, lang }) => {
  // Object numbers are handed out up front so objects can refer to each other
  let next = 1;
  const id = () => next++;
  const ids = {
    catalog: id(),
    pages: id(),
    info: id(),
    structRoot: id(),
    parentTree: id(),
    outlines: id(),
    fonts: Object.fromEntries(Object.values(FONTS).map((f) => [f.key, id()])),
  };
  const pageIds = pages.map(() => ({ page: id(), content: id() }));
  const imageIds = images.map(() => ({ image: id(), mask: id() }));
  const elemIds = elems.map(() => id());
  const outlineIds = outlines.map(() => id());
  const annotIds = pages.map((p) => p.annots.map(() => id()));

  const objects = new Map(); // object number → bytes or string
  const put = (n, body) => objects.set(n, body);
  const stream = (dict, data) => [latin1(`<< ${dict} /Length ${data.length} >>\nstream\n`), data, latin1("\nendstream")];

  // Fonts: standard Type 1 fonts with WinAnsi encoding, nothing embedded
  Object.values(FONTS).forEach((f) => put(ids.fonts[f.key], `<< /Type /Font /Subtype /Type1 /BaseFont /${f.base} /Encoding /WinAnsiEncoding >>`));

  // Images: JPEGs go in as they are; others as compressed RGB plus an
  // alpha mask when they have transparency
  for (let i = 0; i < images.length; i++) {
    const { img } = images[i];
    const base = `/Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /BitsPerComponent 8`;
    if (img.type === "jpeg") {
      put(imageIds[i].image, stream(`${base} /ColorSpace /DeviceRGB /Filter /DCTDecode`, img.bytes));
      continue;
    }
    const count = img.width * img.height;
    const rgbBytes = new Uint8Array(count * 3);
    const alpha = new Uint8Array(count);
    let translucent = false;
    for (let p = 0; p < count; p++) {
      rgbBytes[p * 3] = img.pixels[p * 4];
      rgbBytes[p * 3 + 1] = img.pixels[p * 4 + 1];
      rgbBytes[p * 3 + 2] = img.pixels[p * 4 + 2];
      alpha[p] = img.pixels[p * 4 + 3];
      if (alpha[p] < 255) translucent = true;
    }
    const mask = translucent ? ` /SMask ${imageIds[i].mask} 0 R` : "";
    put(imageIds[i].image, stream(`${base} /ColorSpace /DeviceRGB /Filter /FlateDecode${mask}`, await deflate(rgbBytes)));
    if (translucent) {
      put(imageIds[i].mask, stream(`/Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /BitsPerComponent 8 /ColorSpace /DeviceGray /Filter /FlateDecode`, await deflate(alpha)));
    }
  }

  // Pages, their compressed content and their links
  const fontRes = Object.values(FONTS).map((f) => `/${f.key} ${ids.fonts[f.key]} 0 R`).join(" ");
  const imageRes = images.map((im, i) => `/${im.name} ${imageIds[i].image} 0 R`).join(" ");
  const dest = (pageIndex, y) => `[${pageIds[pageIndex].page} 0 R /XYZ 0 ${num(y)} 0]`;
  for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    put(pageIds[i].content, stream("/Filter /FlateDecode", await deflate(latin1(p.ops.join("\n")))));
    p.annots.forEach((a, j) => {
      const action = a.target.uri ? `/A << /S /URI /URI ${pdfText(a.target.uri)} >>` : `/Dest ${dest(a.target.page, height - a.target.y)}`;
      put(annotIds[i][j], `<< /Type /Annot /Subtype /Link /Rect [${a.rect.map(num).join(" ")}] /Border [0 0 0] ${action} >>`);
    });
    const annots = p.annots.length ? ` /Annots [${annotIds[i].map((n) => `${n} 0 R`).join(" ")}]` : "";
    put(
      pageIds[i].page,
      `<< /Type /Page /Parent ${ids.pages} 0 R /MediaBox [0 0 ${num(width)} ${num(height)}] ` +
        `/Resources << /Font << ${fontRes} >>${imageRes ? ` /XObject << ${imageRes} >>` : ""} >> ` +
        `/Contents ${pageIds[i].content} 0 R /StructParents ${i} /Tabs /S${annots} >>`,
    );
  }
  put(ids.pages, `<< /Type /Pages /Kids [${pageIds.map((p) => `${p.page} 0 R`).join(" ")}] /Count ${pages.length} >>`);

  // Tags: each element lists its child elements and marked content in order
  elems.forEach((e, i) => {
    const kids = e.kids
      .map((k) => (k.elem !== undefined ? `${elemIds[k.elem]} 0 R` : `<< /Type /MCR /Pg ${pageIds[k.page].page} 0 R /MCID ${k.mcid} >>`))
      .join(" ");
    const parent = e.parent === null ? `${ids.structRoot} 0 R` : `${elemIds[e.parent]} 0 R`;
    put(elemIds[i], `<< /Type /StructElem /S /${e.type} /P ${parent} /K [${kids}]${e.alt ? ` /Alt ${pdfText(e.alt)}` : ""} >>`);
  });
  // Parent tree: for each page, which element owns each MCID
  put(ids.parentTree, `<< /Nums [${pages.map((p, i) => `${i} [${p.mcids.map((e) => `${elemIds[e]} 0 R`).join(" ")}]`).join(" ")}] >>`);
  put(ids.structRoot, `<< /Type /StructTreeRoot /K [${elemIds[0]} 0 R] /ParentTree ${ids.parentTree} 0 R /ParentTreeNextKey ${pages.length} >>`);

  // Bookmarks: level 1 items, each with its level 2 children
  const tops = outlines.map((o, i) => ({ ...o, i })).filter((o) => o.level === 1);
  const childrenOf = (top) => {
    const start = top.i + 1;
    const kids = [];
    for (let j = start; j < outlines.length && outlines[j].level > 1; j++) kids.push({ ...outlines[j], i: j });
    return kids;
  };
  const linkSiblings = (list, parentId) =>
    list.forEach((o, k) => {
      const kids = o.level === 1 ? childrenOf(o) : [];
      if (kids.length) linkSiblings(kids, outlineIds[o.i]);
      const prev = k ? ` /Prev ${outlineIds[list[k - 1].i]} 0 R` : "";
      const nextSib = k < list.length - 1 ? ` /Next ${outlineIds[list[k + 1].i]} 0 R` : "";
      const children = kids.length ? ` /First ${outlineIds[kids[0].i]} 0 R /Last ${outlineIds[kids[kids.length - 1].i]} 0 R /Count -${kids.length}` : "";
      put(outlineIds[o.i], `<< /Title ${pdfText(o.title)} /Parent ${parentId} 0 R${prev}${nextSib}${children} /Dest ${dest(o.page, o.y)} >>`);
    });
  linkSiblings(tops, ids.outlines);
  put(
    ids.outlines,
    tops.length ? `<< /Type /Outlines /First ${outlineIds[tops[0].i]} 0 R /Last ${outlineIds[tops[tops.length - 1].i]} 0 R /Count ${tops.length} >>` : "<< /Type /Outlines /Count 0 >>",
  );

  // Catalogue: tagged, with a language, the title shown in the window and
  // the bookmarks panel open
  put(
    ids.catalog,
    `<< /Type /Catalog /Pages ${ids.pages} 0 R /Outlines ${ids.outlines} 0 R /PageMode /UseOutlines /Lang ${pdfText(lang)} ` +
      `/MarkInfo << /Marked true >> /StructTreeRoot ${ids.structRoot} 0 R /ViewerPreferences << /DisplayDocTitle true >> >>`,
  );
  const date = new Date();
  const stamp = `D:${date.toISOString().replace(/[-:T]/g, "").slice(0, 14)}Z`;
  put(
    ids.info,
    `<< /Title ${pdfText(title)} /Subject ${pdfText(subject)} /Author ${pdfText(author)} /Creator ${pdfText(creator)} /Producer ${pdfText(creator)} /CreationDate (${stamp}) >>`,
  );

  // Write the file: header, objects, cross-reference table, trailer
  const chunks = [latin1("%PDF-1.7\n%âãÏÓ\n")];
  let offset = chunks[0].length;
  const offsets = [];
  for (let n = 1; n < next; n++) {
    const body = objects.get(n);
    if (body === undefined) {
      // Reserved but unused (eg an alpha mask for an opaque image)
      offsets[n] = null;
      continue;
    }
    offsets[n] = offset;
    const parts = [latin1(`${n} 0 obj\n`), ...(typeof body === "string" ? [latin1(body)] : body), latin1("\nendobj\n")];
    parts.forEach((part) => {
      chunks.push(part);
      offset += part.length;
    });
  }
  const xref = [`xref\n0 ${next}\n0000000000 65535 f \n`];
  for (let n = 1; n < next; n++) xref.push(offsets[n] === null ? "0000000000 65535 f \n" : `${String(offsets[n]).padStart(10, "0")} 00000 n \n`);
  chunks.push(latin1(`${xref.join("")}trailer\n<< /Size ${next} /Root ${ids.catalog} 0 R /Info ${ids.info} 0 R >>\nstartxref\n${offset}\n%%EOF\n`));
  return new Blob(chunks, { type: "application/pdf" });
};
