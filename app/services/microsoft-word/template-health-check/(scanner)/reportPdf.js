// app/services/microsoft-word/template-health-check/(scanner)/reportPdf.js
// Lays out the downloadable report as a PDF in the style of the Office
// Experts master template: cover page with logo and photo, contents,
// numbered serif headings, navy-header tables with banded rows, a footer
// with title, page number and logo, and the navy back cover. A PDF keeps the
// look without handing over the Word styles behind it.
//
// reportPdf(report, images) returns a Blob. loadImage(url) prepares a PNG or
// JPEG from /public for it. Any image that fails to load is simply left out.

// Package-free PDF writer: drawing, tags, bookmarks, links
import { createPdf, FONTS, textWidth } from "./pdfWriter";

// Colours from the master template's theme
const C = {
  navy: "142B4D", // accent 1 / text 2: table headers, back cover
  heading: "0F1F39", // headings (accent 1, 25% darker)
  text: "242424", // text 1
  body: "3A3A3A",
  muted: "75747A", // accent 5
  rule: "E8E8E8",
  band: "F2F2F2",
  grey: "CDCDCD", // light 2: back cover band
  taupe: "9E8C7D", // call-out border
  photo: "DCE3EC", // stands in for the cover photo if it can't load
  white: "FFFFFF",
};
// Score band and severity colours, dark enough to read as text
const TONE = { good: "2E7D32", fair: "B7791F", poor: "C53030" };
const SEVERITY = {
  critical: { label: "CRITICAL", color: "C53030" },
  warning: { label: "WARNING", color: "B7791F" },
  tip: { label: "TIP", color: C.navy },
};

// A4 in points, 2 cm margins like the template
const W = 595.28;
const H = 841.89;
const M = 56.69;
const CW = W - M * 2;
const BOTTOM = H - M - 18; // leaves room for the footer
const SITE = "https://www.officeexperts.com.au";
const WORD_SERVICES = `${SITE}/services/microsoft-word`;

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const formatScore = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

// ─── Text wrapping ──────────────────────────────────────────────────────────

// A run is { text, font, size, color }. Missing values take body defaults.
const run = (text, font = FONTS.body, size = 9.5, color = C.body) => ({ text: String(text ?? ""), font, size, color });

// Wraps runs into lines no wider than `width`. Each line is a list of
// segments with their measured widths.
const wrap = (runs, width) => {
  const lines = [];
  let line = [];
  let lineWidth = 0;
  const finish = () => {
    while (line.length && line[line.length - 1].space) lineWidth -= line.pop().w;
    lines.push({ segs: line, width: lineWidth });
    line = [];
    lineWidth = 0;
  };
  const add = (seg) => {
    line.push(seg);
    lineWidth += seg.w;
  };

  for (const r of runs) {
    for (const token of r.text.split(/(\s+)/).filter(Boolean)) {
      if (/^\s+$/.test(token)) {
        if (line.length) add({ ...r, text: " ", space: true, w: textWidth(" ", r.font, r.size) });
        continue;
      }
      let word = token;
      let w = textWidth(word, r.font, r.size);
      if (lineWidth + w > width && line.length) finish();
      // A word longer than the line (a long file name) breaks by character
      while (w > width) {
        let cut = word.length - 1;
        while (cut > 1 && textWidth(word.slice(0, cut), r.font, r.size) > width - lineWidth) cut -= 1;
        add({ ...r, text: word.slice(0, cut), w: textWidth(word.slice(0, cut), r.font, r.size) });
        finish();
        word = word.slice(cut);
        w = textWidth(word, r.font, r.size);
      }
      add({ ...r, text: word, w });
    }
  }
  if (line.length) finish();
  return lines;
};

// ─── Report ─────────────────────────────────────────────────────────────────

export const reportPdf = async (report, images = {}) => {
  const doc = createPdf({ width: W, height: H });
  const date = new Date(report.scannedAt).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" });
  const tone = TONE[report.band.tone] || TONE.fair;
  const naCategories = report.naCategories || [];
  const notApplicable = report.notApplicable || [];

  // Layout cursor: y runs down the current page from the top
  let y = 0;
  let atTop = true;
  const bodyPages = []; // pages that get the footer
  const newPage = () => {
    bodyPages.push(doc.addPage());
    y = M;
    atTop = true;
  };
  const ensure = (h) => {
    if (y + h > BOTTOM) newPage();
  };
  const gap = (h) => {
    if (!atTop) y += h;
  };

  // Draws one wrapped line's segments, merging runs of the same style
  const drawLine = (line, x, top, lineHeight) => {
    let cx = x;
    const big = Math.max(...line.segs.map((s) => s.size));
    for (let i = 0; i < line.segs.length; ) {
      const s = line.segs[i];
      let text = s.text;
      let w = s.w;
      let j = i + 1;
      while (j < line.segs.length && line.segs[j].font === s.font && line.segs[j].size === s.size && line.segs[j].color === s.color) {
        text += line.segs[j].text;
        w += line.segs[j].w;
        j += 1;
      }
      // Smaller runs share the baseline of the biggest one
      doc.text(text, cx, top + (lineHeight - big) / 2 + (big - s.size) * 0.8, { font: s.font, size: s.size, color: s.color });
      cx += w;
      i = j;
    }
  };

  // A tagged paragraph. `keep` is extra space that must fit with its first
  // lines (keeps headings with what follows).
  const paragraph = (runs, { type = "P", parent, indent = 0, width = CW - indent, leading = 1.45, before = 0, after = 6, keep = 0, align = "left" } = {}) => {
    const list = (Array.isArray(runs) ? runs : [runs]).filter((r) => r.text);
    if (!list.length) return null;
    const size = Math.max(...list.map((r) => r.size));
    const lineHeight = size * leading;
    const lines = wrap(list, width);
    gap(before);
    ensure(Math.min(lines.length, 2) * lineHeight + keep);
    const elem = doc.tag(type, parent);
    for (const line of lines) {
      ensure(lineHeight);
      const x = M + indent + (align === "right" ? width - line.width : 0);
      doc.marked(elem, () => drawLine(line, x, y, lineHeight));
      y += lineHeight;
    }
    y += after;
    atTop = false;
    return elem;
  };

  // Numbered section heading, like the template's Heading 1
  const sections = [];
  const section = (title) => {
    const number = sections.length + 1;
    gap(22);
    ensure(70);
    const entry = { title, number, page: doc.pageIndex, y };
    sections.push(entry);
    doc.bookmark(`${number}. ${title}`, 1, doc.pageIndex, y);
    paragraph([run(`${number}.  ${title}`, FONTS.head, 21, C.heading)], { type: "H2", after: 10, leading: 1.2 });
  };

  // Issue heading: severity pill, then the title in the heading font
  const issueHeading = (finding, number) => {
    const severity = SEVERITY[finding.severity];
    const pillW = textWidth(severity.label, FONTS.bodyBold, 6.8) + 12;
    const titleSize = 13;
    const lines = wrap([run(finding.title, FONTS.head, titleSize, C.heading)], CW - pillW - 10);
    const lineHeight = titleSize * 1.3;
    gap(14);
    ensure(lines.length * lineHeight + 70);
    doc.bookmark(`${number} ${finding.title}`, 2, doc.pageIndex, y);
    const elem = doc.tag("H3");
    doc.marked(elem, () => {
      doc.rect(M, y + 2.5, pillW, 12, { fill: severity.color, radius: 6 });
      doc.text(severity.label, M + 6, y + 5.2, { font: FONTS.bodyBold, size: 6.8, color: C.white, charSpace: 0.3 });
    });
    lines.forEach((line) => {
      doc.marked(elem, () => drawLine(line, M + pillW + 10, y, lineHeight));
      y += lineHeight;
    });
    y += 2;
    atTop = false;
  };

  // "Label: text" with a bold label
  const labelled = (label, text, opts) => paragraph([run(`${label} `, FONTS.bodyBold, 9.5, C.text), run(text)], opts);

  // Bulleted list. `marker` is "bullet" or "tick".
  const list = (items, { marker = "bullet", indent = 4 } = {}) => {
    if (!items.length) return;
    const listElem = doc.tag("L");
    items.forEach((text) => {
      const lines = wrap([run(text)], CW - indent - 14);
      const lineHeight = 9.5 * 1.4;
      ensure(lineHeight);
      const item = doc.tag("LI", listElem);
      lines.forEach((line, i) => {
        ensure(lineHeight);
        if (i === 0) {
          if (marker === "tick") doc.artifact(() => doc.tick(M + indent, y + 2.8, 8, TONE.good));
          else doc.artifact(() => doc.text("•", M + indent + 1, y + 2, { size: 9.5, color: C.navy, font: FONTS.bodyBold }));
        }
        doc.marked(item, () => drawLine(line, M + indent + 14, y, lineHeight));
        y += lineHeight;
      });
      y += 1.5;
    });
    y += 5;
    atTop = false;
  };

  // Table in the template's "Table Grid with Options" style: navy header
  // row (repeated on each page), light banding, hairline rules
  const table = (headers, rows, { widths, numeric = [] }) => {
    const colW = widths.map((f) => f * CW);
    const size = 8.75;
    const lineHeight = size * 1.35;
    const padX = 6;
    const padY = 4.5;
    const cellLines = (text, i, font) => wrap([run(text, font, size)], colW[i] - padX * 2);
    const rowHeight = (cells) => Math.max(...cells.map((c) => c.length)) * lineHeight + padY * 2;
    const tableElem = doc.tag("Table");
    const header = headers.map((h, i) => cellLines(h, i, FONTS.bodyBold));
    const headerH = rowHeight(header);

    const drawCells = (cells, color, { tag, cellType, rowElem }) => {
      let x = M;
      cells.forEach((lines, i) => {
        const cellElem = tag ? doc.tag(cellType, rowElem) : null;
        lines.forEach((line, k) => {
          const lx = numeric.includes(i) ? x + colW[i] - padX - line.width : x + padX;
          const draw = () => drawLine({ ...line, segs: line.segs.map((s) => ({ ...s, color })) }, lx, y + padY + k * lineHeight, lineHeight);
          if (cellElem !== null) doc.marked(cellElem, draw);
          else doc.artifact(draw);
        });
        x += colW[i];
      });
    };
    // The real header row is tagged; repeats on later pages are decoration
    const drawHeader = (repeat) => {
      doc.artifact(() => doc.rect(M, y, CW, headerH, { fill: C.navy }));
      drawCells(header, C.white, repeat ? { tag: false } : { tag: true, cellType: "TH", rowElem: doc.tag("TR", tableElem) });
      y += headerH;
    };

    gap(4);
    ensure(headerH + rowHeight(rows[0] ? rows[0].map((c, i) => cellLines(c, i, FONTS.body)) : header));
    drawHeader(false);
    rows.forEach((row, r) => {
      const cells = row.map((c, i) => cellLines(c, i, FONTS.body));
      const h = rowHeight(cells);
      if (y + h > BOTTOM) {
        newPage();
        drawHeader(true);
      }
      doc.artifact(() => {
        if (r % 2 === 1) doc.rect(M, y, CW, h, { fill: C.band });
        doc.line(M, y + h, M + CW, y + h, { color: C.rule, lineWidth: 0.6 });
      });
      drawCells(cells, C.body, { tag: true, cellType: "TD", rowElem: doc.tag("TR", tableElem) });
      y += h;
    });
    y += 12;
    atTop = false;
  };

  // ── Cover page ──
  doc.addPage();
  doc.artifact(() => doc.text(date, M, 40, { size: 8, color: C.muted }));
  if (images.logoGrey) {
    const h = 46;
    const w = (h * images.logoGrey.width) / images.logoGrey.height;
    doc.marked(doc.tag("Figure", undefined, { alt: "Office Experts Group" }), () => doc.image(images.logoGrey, W - M - w, 30, w, h));
  }
  y = 128;
  paragraph([run(report.checkName, FONTS.headBold, 34, C.text)], { type: "H1", leading: 1.1, width: CW * 0.8, after: 8 });
  paragraph([run(report.fileName, FONTS.body, 15, C.text)], { leading: 1.3, after: 18 });
  const photoH = Math.min(CW / 1.8, 250);
  doc.artifact(() => {
    if (images.cover) doc.image(images.cover, M, y, CW, photoH, { radius: 14 });
    else doc.rect(M, y, CW, photoH, { fill: C.photo, radius: 14 });
  });
  y += photoH + 26;
  doc.artifact(() => doc.text("OVERALL SCORE", M, y, { font: FONTS.bodyBold, size: 7.5, color: C.muted, charSpace: 1.2 }));
  y += 14;
  const scoreText = String(report.score);
  const scoreW = textWidth(scoreText, FONTS.headBold, 58);
  doc.marked(doc.tag("P"), () => {
    doc.text(scoreText, M, y, { font: FONTS.headBold, size: 58, color: tone });
    doc.text("/ 100", M + scoreW + 8, y + 58 * 0.8 - 22 * 0.8, { font: FONTS.head, size: 22, color: C.muted });
  });
  y += 62;
  atTop = false;
  paragraph([run(report.band.label, FONTS.headBold, 20, tone)], { leading: 1.2, after: 4 });
  paragraph([run(report.band.summary, FONTS.body, 10.5, C.body)], { after: 4, width: CW * 0.85 });
  (report.scoreNotes || []).forEach((note) => paragraph([run(note, FONTS.body, 8.5, C.muted)], { after: 2, width: CW * 0.85 }));
  const { counts } = report;
  paragraph(
    [
      run(
        [plural(counts.critical, "critical issue"), plural(counts.warning, "warning"), plural(counts.tip, "tip"), `${counts.passed} passed`, `${notApplicable.length} not applicable`].join("   ·   "),
        FONTS.bodyBold,
        8.5,
        C.text,
      ),
    ],
    { before: 6 },
  );

  // ── Contents (page numbers filled in once the rest is laid out) ──
  newPage();
  paragraph([run("Contents", FONTS.head, 21, C.heading)], { type: "H2", leading: 1.2, after: 12 });
  const planned = [
    "Scores by area",
    "Issues to fix",
    ...(report.notes.length ? ["Good to know"] : []),
    "Checks passed",
    ...(notApplicable.length ? ["Checks that don’t apply"] : []),
    "File facts",
    "Next steps",
  ];
  const tocElem = doc.tag("TOC");
  const tocPage = doc.pageIndex;
  const tocSlots = planned.map(() => {
    const slot = { y, elem: doc.tag("TOCI", tocElem) };
    y += 19;
    return slot;
  });
  y += 8;
  atTop = false;

  // ── 1. Scores by area ──
  section("Scores by area");
  table(
    ["Area", "Score", "Issues"],
    [
      ...report.categories.map((c) => [c.label, `${formatScore(c.score)} / ${c.weight}`, c.issues ? String(c.issues) : "None"]),
      ...naCategories.map((c) => [c.label, "N/A", "Doesn’t apply"]),
    ],
    { widths: [0.6, 0.22, 0.18], numeric: [1, 2] },
  );
  naCategories.forEach((c) => labelled(`${c.label}:`, c.reason, { after: 4 }));

  // ── 2. Issues to fix ──
  section("Issues to fix");
  const categoryLabel = Object.fromEntries([...report.categories, ...naCategories].map((c) => [c.id, c.label]));
  const categoryHelp = Object.fromEntries(report.categories.map((c) => [c.id, c.help]));
  if (!report.findings.length) paragraph([run("No issues found. This file is in excellent shape.")]);
  report.findings.forEach((f, i) => {
    issueHeading(f, `${sections.length}.${i + 1}`);
    paragraph([run(`${categoryLabel[f.category] || ""}   ·   ${f.cost} points off this area`, FONTS.body, 8, C.muted)], { after: 5 });
    labelled("Why it matters:", f.why, { after: 4 });
    labelled("How to fix it:", f.fix, { after: 4 });
    if (f.examples.length) {
      paragraph([run("Found in your file:", FONTS.bodyBold, 9.5, C.text)], { after: 3, keep: 14 });
      list([...f.examples, ...(f.moreExamples ? [`…and ${f.moreExamples} more`] : [])]);
    }
    if (categoryHelp[f.category]) labelled("How we can help:", categoryHelp[f.category], { after: 4 });
  });

  // ── Good to know ──
  if (report.notes.length) {
    section("Good to know");
    paragraph([run("These don’t affect the score.", FONTS.body, 8.5, C.muted)], { after: 6 });
    list(report.notes);
  }

  // ── Checks passed ──
  section("Checks passed");
  if (report.passed.length) list(report.passed.map((p) => p.title), { marker: "tick" });
  else paragraph([run("No checks passed.")]);

  // ── Checks that don't apply ──
  if (notApplicable.length) {
    section("Checks that don’t apply");
    paragraph([run("These had nothing in the file to look at, so they aren’t counted in the score, either way.")], { after: 6 });
    table(["Check", "Why it doesn’t apply"], notApplicable.map((n) => [n.title, n.reason]), { widths: [0.5, 0.5] });
  }

  // ── File facts ──
  section("File facts");
  table(["Detail", "Value"], report.facts.map(([label, value]) => [label, String(value)]), { widths: [0.38, 0.62] });

  // ── Next steps: call-out box in the template's quote style ──
  section("Next steps");
  const calloutLines = wrap([run("Want these issues fixed properly?", FONTS.headBold, 15, C.navy)], CW - 44);
  const bodyText =
    "Our Word team has been building and repairing templates since 2000. We’ll review your templates, explain what we find, and clean them up or rebuild them so they work the way they should.";
  const bodyLines = wrap([run(bodyText, FONTS.body, 9.5, C.body)], CW - 44);
  const boxH = 30 + calloutLines.length * 19.5 + 6 + bodyLines.length * 13.8 + 26 + 18;
  gap(6);
  ensure(boxH);
  const boxTop = y;
  doc.artifact(() => {
    doc.rect(M + 2, boxTop + 2, CW - 4, boxH - 4, { stroke: C.taupe, lineWidth: 4 });
    doc.text("”", M + 20, boxTop + 10, { font: FONTS.headBold, size: 34, color: C.navy });
  });
  y = boxTop + 40;
  const ctaElem = doc.tag("P");
  calloutLines.forEach((line) => {
    doc.marked(ctaElem, () => drawLine(line, M + 22, y, 19.5));
    y += 19.5;
  });
  y += 6;
  const ctaBody = doc.tag("P");
  bodyLines.forEach((line) => {
    doc.marked(ctaBody, () => drawLine(line, M + 22, y, 13.8));
    y += 13.8;
  });
  y += 10;
  const linkLabel = WORD_SERVICES.replace("https://", "");
  doc.marked(doc.tag("Link"), () => {
    doc.text("Talk to our Word team:", M + 22, y, { font: FONTS.bodyBold, size: 9.5, color: C.text });
    doc.text(linkLabel, M + 22 + textWidth("Talk to our Word team: ", FONTS.bodyBold, 9.5), y, { font: FONTS.bodyBold, size: 9.5, color: C.navy });
  });
  doc.link(M + 22, y - 2, textWidth(`Talk to our Word team: ${linkLabel}`, FONTS.bodyBold, 9.5), 14, { uri: WORD_SERVICES });
  y = boxTop + boxH + 14;
  atTop = false;
  paragraph(
    [
      run(
        "This automated check gives an indication only. Some checks use rules of thumb, so a few results may not apply to your file. A review by our team covers what an automated check can’t.",
        FONTS.body,
        7.5,
        C.muted,
      ),
    ],
    { before: 4 },
  );

  // ── Contents entries, now that every section's page is known ──
  doc.usePage(tocPage);
  sections.forEach((s, i) => {
    const slot = tocSlots[i];
    if (!slot) return;
    const label = `${s.number}.  ${s.title}`;
    const pageNo = String(s.page); // the cover is unnumbered, so page index = page number
    const pageW = textWidth(pageNo, FONTS.body, 10);
    const labelW = textWidth(label, FONTS.body, 10);
    doc.marked(slot.elem, () => {
      doc.text(label, M, slot.y, { size: 10, color: C.text });
      doc.text(pageNo, M + CW - pageW, slot.y, { size: 10, color: C.text });
    });
    // Dot leaders between title and page number
    doc.artifact(() => {
      const dot = textWidth(".", FONTS.body, 10) + 1.6;
      let dots = "";
      for (let x = M + labelW + 8; x < M + CW - pageW - 8; x += dot) dots += ".";
      doc.text(dots, M + labelW + 8, slot.y, { size: 10, color: C.muted, charSpace: 1.6 });
    });
    doc.link(M, slot.y - 2, CW, 16, { page: s.page, y: s.y });
  });

  // ── Footer on every body page: title, page number, small logo ──
  const footerTitle = `${report.checkName}  |  ${report.fileName}`;
  bodyPages.forEach((index) => {
    doc.usePage(index);
    doc.artifact(() => {
      let label = footerTitle;
      while (textWidth(label, FONTS.body, 7.5) > CW * 0.42 && label.length > 4) label = `${label.slice(0, -2)}…`;
      doc.text(label, M, H - 40, { size: 7.5, color: C.muted });
      const n = String(index);
      doc.text(n, W / 2 - textWidth(n, FONTS.body, 8) / 2, H - 40, { size: 8, color: C.text });
      if (images.logo) {
        const h = 20;
        const w = (h * images.logo.width) / images.logo.height;
        doc.image(images.logo, W - M - w, H - 46, w, h);
      }
    });
  });

  // ── Back cover: grey band with the logo, navy panel with contact details ──
  doc.addPage();
  const band = H * 0.3;
  doc.artifact(() => {
    doc.rect(0, 0, W, band, { fill: C.grey });
    doc.rect(0, band, W, H - band, { fill: C.navy });
  });
  if (images.logo) {
    const h = 72;
    const w = (h * images.logo.width) / images.logo.height;
    doc.marked(doc.tag("Figure", undefined, { alt: "Office Experts Group logo" }), () => doc.image(images.logo, M, 52, w, h));
  }
  // Contact details sit in the bottom margin, so they're drawn directly
  // rather than through paragraph() (which would start a new page)
  const contact = [
    ["Office Experts Group", FONTS.bodyBold],
    ["ABN: 32 093 067 737", FONTS.body],
    ["Phone: 1300 10 28 10", FONTS.body],
    ["Email: consult@officeexperts.com.au", FONTS.body],
    ["www.officeexperts.com.au", FONTS.body],
  ];
  const contactTop = H - M - 82;
  contact.forEach(([text, font], i) => {
    doc.marked(doc.tag("P"), () => doc.text(text, M, contactTop + i * 15, { font, size: 8.5, color: C.white }));
  });
  doc.link(M, contactTop + 4 * 15 - 2, textWidth("www.officeexperts.com.au", FONTS.body, 8.5), 13, { uri: SITE });
  if (images.partner) {
    const h = 50;
    const w = (h * images.partner.width) / images.partner.height;
    doc.marked(doc.tag("Figure", undefined, { alt: "Microsoft Partner" }), () => doc.image(images.partner, W - M - w, H - M - 64, w, h));
  }

  return doc.save({
    title: `${report.checkName}: ${report.fileName}`,
    subject: `Score ${report.score} out of 100 (${report.band.label})`,
    author: "Office Experts Group",
    creator: "Office Experts Group template checker",
    lang: "en-AU",
  });
};

// Loads an image from /public for the report: JPEGs as they are, anything
// else decoded to pixels. Returns null if it can't be loaded.
export const loadImage = async (url) => {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const blob = await response.blob();
    const bitmap = await createImageBitmap(blob);
    const { width, height } = bitmap;
    if (/jpe?g/i.test(blob.type)) return { type: "jpeg", bytes: new Uint8Array(await blob.arrayBuffer()), width, height };
    const canvas = Object.assign(document.createElement("canvas"), { width, height });
    const context = canvas.getContext("2d");
    context.drawImage(bitmap, 0, 0);
    return { type: "rgba", pixels: new Uint8Array(context.getImageData(0, 0, width, height).data.buffer), width, height };
  } catch {
    return null;
  }
};
