// app/services/microsoft-word/template-health-check/(scanner)/reportDocx.js
// Builds the downloadable report as a Word document (.docx), entirely in the
// browser. The report is built the way we tell clients to build templates:
// A4, English (Australia), brand colours and fonts in the theme, real
// heading styles, list styles, a table style with repeating header rows,
// page numbers from fields and alt text on the logo. Scan it with the
// checker and it passes.
//
// reportDocx(report, { logo }) returns a Blob. loadLogo(url) turns any web
// image (PNG, WebP, SVG) into the PNG Word needs.

// Package-free zip writer (a .docx is a zip of XML parts)
import { buildZip } from "./zipWriter";

const DOCX_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const SITE = "https://www.officeexperts.com.au";
const WORD_SERVICES = `${SITE}/services/microsoft-word`;

// Brand colours from globals.scss, as Word hex
const BRAND = {
  accent: "046999", // $accent
  ink: "0D1B2A", // $text-primary
  body: "4A5568", // $text-secondary
  muted: "777A7E", // $darkGrayText (darker than $text-muted, so it reads in print)
  line: "E3E8EC", // $line
  tint: "F2F3F5", // $grayBGC
  success: "0E8A0E", // $success, darkened slightly for print contrast
  warning: "B7791F",
  error: "C53030", // $error
};

// A4 in twips (1/1440 inch), with 2 cm side margins
const PAGE = { w: 11906, h: 16838, side: 1134, top: 1418, bottom: 1134 };
const TEXT_WIDTH = PAGE.w - PAGE.side * 2;
// Logo height in the header: 1 cm in EMUs (English Metric Units, 360,000 per cm)
const LOGO_HEIGHT = 360000;

// Namespaces used by the parts below
const NS_W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const NS_R = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const NS_WP = 'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
const NS_A = "http://schemas.openxmlformats.org/drawingml/2006/main";
const NS_PIC = "http://schemas.openxmlformats.org/drawingml/2006/picture";
const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const XML_HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

const SEVERITY = {
  critical: { label: "Critical", style: "CriticalLabel" },
  warning: { label: "Warning", style: "WarningLabel" },
  tip: { label: "Tip", style: "TipLabel" },
};

// ─── XML helpers ────────────────────────────────────────────────────────────

// Escapes text for XML and drops control characters Word refuses
const esc = (text) =>
  String(text ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// A run of text, optionally in a character style
const run = (text, charStyle) =>
  `<w:r>${charStyle ? `<w:rPr><w:rStyle w:val="${charStyle}"/></w:rPr>` : ""}<w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;

// A paragraph in a paragraph style. `content` is plain text or ready-made runs.
const para = (content, style, { raw = false } = {}) =>
  `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ""}${raw ? content : run(content)}</w:p>`;

// "Label: text" with the label in the Strong character style
const labelled = (label, text) => para(`${run(`${label} `, "Strong")}${run(text)}`, null, { raw: true });

// A table in the report's table style. The first row is a real header row
// (repeats on each page and is read as headings by screen readers).
// `widths` are fractions of the text width; `numeric` columns align right.
const table = (headers, rows, { widths, numeric = [] }) => {
  const twips = widths.map((share) => Math.round(TEXT_WIDTH * share));
  const cell = (text, i) =>
    `<w:tc><w:tcPr><w:tcW w:w="${twips[i]}" w:type="dxa"/></w:tcPr>${para(text, numeric.includes(i) ? "TableNumber" : "TableText")}</w:tc>`;
  const row = (cells, header) => `<w:tr>${header ? "<w:trPr><w:tblHeader/></w:trPr>" : ""}${cells.map(cell).join("")}</w:tr>`;
  return (
    "<w:tbl>" +
    '<w:tblPr><w:tblStyle w:val="ReportTable"/><w:tblW w:w="5000" w:type="pct"/>' +
    '<w:tblLook w:val="04A0" w:firstRow="1" w:lastRow="0" w:firstColumn="0" w:lastColumn="0" w:noHBand="1" w:noVBand="1"/></w:tblPr>' +
    `<w:tblGrid>${twips.map((w) => `<w:gridCol w:w="${w}"/>`).join("")}</w:tblGrid>` +
    row(headers, true) +
    rows.map((r) => row(r, false)).join("") +
    "</w:tbl>" +
    // Word needs a paragraph between a table and whatever follows
    para("", "TableSpacer")
  );
};

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const formatScore = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

// ─── Document body ──────────────────────────────────────────────────────────

const bodyXml = (report) => {
  const date = new Date(report.scannedAt).toLocaleString("en-AU", { dateStyle: "long", timeStyle: "short" });
  const { counts } = report;
  const naCategories = report.naCategories || [];
  const notApplicable = report.notApplicable || [];
  const categoryLabel = Object.fromEntries([...report.categories, ...naCategories].map((c) => [c.id, c.label]));
  const categoryHelp = Object.fromEntries(report.categories.map((c) => [c.id, c.help]));
  const tone = { good: "ScoreGood", fair: "ScoreFair", poor: "ScorePoor" }[report.band.tone] || "ScoreFair";
  const out = [];

  // Title block
  out.push(para(report.checkName, "Title"));
  out.push(para(report.fileName, "Subtitle"));
  out.push(para(`Checked ${date} with the Office Experts Group free template checker`, "ReportMeta"));

  // Score: a real heading, so it shows in the navigation pane
  out.push(para(`${report.score} out of 100: ${report.band.label}`, tone));
  out.push(para(report.band.summary));
  (report.scoreNotes || []).forEach((note) => out.push(para(note)));
  out.push(
    para(
      [
        plural(counts.critical, "critical issue"),
        plural(counts.warning, "warning"),
        plural(counts.tip, "tip"),
        `${counts.passed} checks passed`,
        `${notApplicable.length} not applicable`,
      ].join("  ·  "),
      "ReportMeta",
    ),
  );

  // Scores by area
  out.push(para("Scores by area", "Heading1"));
  out.push(
    table(
      ["Area", "Score", "Issues"],
      [
        ...report.categories.map((c) => [c.label, `${formatScore(c.score)} / ${c.weight}`, c.issues ? String(c.issues) : "None"]),
        ...naCategories.map((c) => [c.label, "N/A", "Doesn’t apply"]),
      ],
      { widths: [0.6, 0.22, 0.18], numeric: [1, 2] },
    ),
  );
  if (naCategories.length) {
    naCategories.forEach((c) => out.push(labelled(`${c.label}:`, c.reason)));
  }

  // Issues, most serious first
  out.push(para("Issues to fix", "Heading1"));
  if (!report.findings.length) out.push(para("No issues found. This file is in excellent shape."));
  report.findings.forEach((f) => {
    const severity = SEVERITY[f.severity];
    out.push(para(`${run(severity.label, severity.style)}${run(`  ${f.title}`)}`, "Heading2", { raw: true }));
    out.push(para(`${categoryLabel[f.category] || ""}  ·  ${f.cost} points off this area`, "ReportMeta"));
    out.push(labelled("Why it matters:", f.why));
    out.push(labelled("How to fix it:", f.fix));
    if (f.examples.length) {
      out.push(para("Found in your file:", "StrongParagraph"));
      f.examples.forEach((example) => out.push(para(example, "ListBullet")));
      if (f.moreExamples) out.push(para(`…and ${f.moreExamples} more`, "ListBullet"));
    }
    if (categoryHelp[f.category]) out.push(labelled("How we can help:", categoryHelp[f.category]));
  });

  // Notes that don't affect the score
  if (report.notes.length) {
    out.push(para("Good to know", "Heading1"));
    out.push(para("These don’t affect the score.", "ReportMeta"));
    report.notes.forEach((note) => out.push(para(note, "ListBullet")));
  }

  // Checks passed, with tick bullets
  out.push(para("Checks passed", "Heading1"));
  if (report.passed.length) report.passed.forEach((p) => out.push(para(p.title, "ListCheck")));
  else out.push(para("No checks passed."));

  // Checks with nothing to look at, kept apart from passes
  if (notApplicable.length) {
    out.push(para("Checks that don’t apply", "Heading1"));
    out.push(para("These had nothing in the file to look at, so they aren’t counted in the score, either way."));
    out.push(table(["Check", "Why it doesn’t apply"], notApplicable.map((n) => [n.title, n.reason]), { widths: [0.5, 0.5] }));
  }

  // File facts
  out.push(para("File facts", "Heading1"));
  out.push(table(["Detail", "Value"], report.facts.map(([label, value]) => [label, String(value)]), { widths: [0.4, 0.6] }));

  // Call to action
  out.push(para("Want these issues fixed properly?", "Heading1"));
  out.push(
    para(
      "Our Word team has been building and repairing templates since 2000. We’ll review your templates, explain what we find, and clean them up or rebuild them so they work the way they should.",
    ),
  );
  out.push(
    para(
      `${run("Talk to our Word team: ", "Strong")}<w:hyperlink r:id="rIdWeb" w:history="1">${run(WORD_SERVICES.replace("https://", ""), "Hyperlink")}</w:hyperlink>`,
      null,
      { raw: true },
    ),
  );
  out.push(
    para(
      "This automated check gives an indication only. Some checks use rules of thumb, so a few results may not apply to your file. A review by our team covers what an automated check can’t.",
      "SmallPrint",
    ),
  );

  return out.join("");
};

const documentXml = (report) =>
  `${XML_HEAD}<w:document ${NS_W} ${NS_R}><w:body>${bodyXml(report)}` +
  '<w:sectPr><w:headerReference w:type="default" r:id="rIdHeader"/><w:footerReference w:type="default" r:id="rIdFooter"/>' +
  `<w:pgSz w:w="${PAGE.w}" w:h="${PAGE.h}"/>` +
  `<w:pgMar w:top="${PAGE.top}" w:right="${PAGE.side}" w:bottom="${PAGE.bottom}" w:left="${PAGE.side}" w:header="567" w:footer="567" w:gutter="0"/>` +
  "</w:sectPr></w:body></w:document>";

// ─── Header and footer ──────────────────────────────────────────────────────

// The logo as an inline picture, with alt text
const logoXml = (logo) => {
  const cy = LOGO_HEIGHT;
  const cx = Math.round((cy * logo.width) / logo.height);
  const alt = "Office Experts Group logo";
  return (
    `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/>` +
    `<wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="1" name="Logo" descr="${alt}"/>` +
    `<wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="${NS_A}" noChangeAspect="1"/></wp:cNvGraphicFramePr>` +
    `<a:graphic xmlns:a="${NS_A}"><a:graphicData uri="${NS_PIC}"><pic:pic xmlns:pic="${NS_PIC}">` +
    `<pic:nvPicPr><pic:cNvPr id="0" name="logo.png" descr="${alt}"/><pic:cNvPicPr/></pic:nvPicPr>` +
    '<pic:blipFill><a:blip r:embed="rIdLogo"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
    `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>` +
    "</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>"
  );
};

// Logo on the left, the check name on the right (via the Header style's tab)
const headerXml = (report, logo) =>
  `${XML_HEAD}<w:hdr ${NS_W} ${NS_R} ${NS_WP}><w:p><w:pPr><w:pStyle w:val="Header"/></w:pPr>` +
  `${logo ? logoXml(logo) : run("Office Experts Group", "Strong")}<w:r><w:tab/></w:r>${run(report.checkName)}</w:p></w:hdr>`;

// Website on the left, "Page X of Y" on the right, from fields
const footerXml = () =>
  `${XML_HEAD}<w:ftr ${NS_W}><w:p><w:pPr><w:pStyle w:val="Footer"/></w:pPr>` +
  `${run("Office Experts Group  ·  officeexperts.com.au")}<w:r><w:tab/></w:r>${run("Page ")}` +
  '<w:fldSimple w:instr=" PAGE "><w:r><w:t>1</w:t></w:r></w:fldSimple>' +
  `${run(" of ")}<w:fldSimple w:instr=" NUMPAGES "><w:r><w:t>1</w:t></w:r></w:fldSimple></w:p></w:ftr>`;

// ─── Styles, numbering, theme and settings ──────────────────────────────────

// One style definition. pPr and rPr are passed as ready-made XML.
const style = ({ type = "paragraph", id, name, basedOn, next, link, priority, qFormat, isDefault, pPr = "", rPr = "", extra = "" }) =>
  `<w:style w:type="${type}"${isDefault ? ' w:default="1"' : ""} w:styleId="${id}"><w:name w:val="${name}"/>` +
  `${basedOn ? `<w:basedOn w:val="${basedOn}"/>` : ""}${next ? `<w:next w:val="${next}"/>` : ""}${link ? `<w:link w:val="${link}"/>` : ""}` +
  `${priority !== undefined ? `<w:uiPriority w:val="${priority}"/>` : ""}${qFormat ? "<w:qFormat/>" : ""}` +
  `${pPr ? `<w:pPr>${pPr}</w:pPr>` : ""}${rPr ? `<w:rPr>${rPr}</w:rPr>` : ""}${extra}</w:style>`;

// Run properties in the order Word's schema expects
const rPr = ({ heading, bold, colour, themeColour, size }) =>
  `${heading ? '<w:rFonts w:asciiTheme="majorHAnsi" w:hAnsiTheme="majorHAnsi" w:cstheme="majorBidi"/>' : ""}` +
  `${bold ? "<w:b/><w:bCs/>" : ""}` +
  `${colour ? `<w:color w:val="${colour}"${themeColour ? ` w:themeColor="${themeColour}"` : ""}/>` : ""}` +
  `${size ? `<w:sz w:val="${size * 2}"/><w:szCs w:val="${size * 2}"/>` : ""}`;

// Spacing in points (Word stores twentieths of a point)
const spacing = (before, after) => `<w:spacing w:before="${before * 20}" w:after="${after * 20}"/>`;

const stylesXml = () => {
  const heading = (id, name, level, size, before, after, colour = BRAND.ink, themeColour = "text2") =>
    style({
      id,
      name,
      basedOn: "Normal",
      next: "Normal",
      priority: 9,
      qFormat: true,
      pPr: `<w:keepNext/><w:keepLines/>${spacing(before, after)}<w:outlineLvl w:val="${level}"/>`,
      rPr: rPr({ heading: true, bold: true, colour, themeColour, size }),
    });
  // Score headings: Heading 1 at display size, coloured by the score band
  const score = (id, name, colour) =>
    style({ id, name, basedOn: "Heading1", next: "Normal", priority: 10, qFormat: true, pPr: spacing(18, 6), rPr: rPr({ colour, size: 26 }) });
  const charStyle = (id, name, colour) =>
    style({ type: "character", id, name, priority: 20, qFormat: true, rPr: rPr({ bold: true, colour }) });

  return (
    `${XML_HEAD}<w:styles ${NS_W}>` +
    // Defaults: theme body font (Aptos), 10.5 pt, English (Australia).
    // Spacing lives here rather than in Normal so the table style can tighten it.
    "<w:docDefaults><w:rPrDefault><w:rPr>" +
    '<w:rFonts w:asciiTheme="minorHAnsi" w:eastAsiaTheme="minorHAnsi" w:hAnsiTheme="minorHAnsi" w:cstheme="minorBidi"/>' +
    `<w:color w:val="${BRAND.body}"/><w:sz w:val="21"/><w:szCs w:val="21"/><w:lang w:val="en-AU" w:eastAsia="en-AU" w:bidi="ar-SA"/>` +
    `</w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="140" w:line="288" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>` +
    style({ id: "Normal", name: "Normal", isDefault: true, qFormat: true }) +
    style({
      id: "Title",
      name: "Title",
      basedOn: "Normal",
      next: "Subtitle",
      priority: 10,
      qFormat: true,
      pPr: spacing(0, 2),
      rPr: rPr({ heading: true, bold: true, colour: BRAND.ink, themeColour: "text2", size: 26 }),
    }) +
    style({ id: "Subtitle", name: "Subtitle", basedOn: "Normal", next: "Normal", priority: 11, qFormat: true, pPr: spacing(0, 2), rPr: rPr({ bold: true, colour: BRAND.accent, themeColour: "accent1", size: 13 }) }) +
    heading("Heading1", "heading 1", 0, 16, 22, 8) +
    heading("Heading2", "heading 2", 1, 12, 16, 2) +
    score("ScoreGood", "Score Good", BRAND.success) +
    score("ScoreFair", "Score Fair", BRAND.accent) +
    score("ScorePoor", "Score Poor", BRAND.error) +
    style({ id: "ReportMeta", name: "Report Meta", basedOn: "Normal", next: "Normal", priority: 12, pPr: spacing(0, 6), rPr: rPr({ colour: BRAND.muted, size: 9 }) }) +
    style({ id: "StrongParagraph", name: "Strong Paragraph", basedOn: "Normal", next: "ListBullet", priority: 12, pPr: `<w:keepNext/>${spacing(4, 2)}`, rPr: rPr({ bold: true, colour: BRAND.ink }) }) +
    style({
      id: "ListBullet",
      name: "List Bullet",
      basedOn: "Normal",
      priority: 13,
      qFormat: true,
      pPr: '<w:numPr><w:numId w:val="1"/></w:numPr><w:spacing w:after="40"/><w:ind w:left="360" w:hanging="360"/>',
    }) +
    style({
      id: "ListCheck",
      name: "List Check",
      basedOn: "Normal",
      priority: 13,
      qFormat: true,
      pPr: '<w:numPr><w:numId w:val="2"/></w:numPr><w:spacing w:after="40"/><w:ind w:left="360" w:hanging="360"/>',
    }) +
    style({ id: "TableText", name: "Table Text", basedOn: "Normal", priority: 14, pPr: '<w:spacing w:before="40" w:after="40"/>' }) +
    style({ id: "TableNumber", name: "Table Number", basedOn: "TableText", priority: 14, pPr: '<w:jc w:val="right"/>' }) +
    style({ id: "TableSpacer", name: "Table Spacer", basedOn: "Normal", priority: 14, pPr: '<w:spacing w:after="120"/>', rPr: rPr({ size: 6 }) }) +
    style({ id: "SmallPrint", name: "Small Print", basedOn: "Normal", priority: 15, pPr: spacing(18, 0), rPr: rPr({ colour: BRAND.muted, size: 8.5 }) }) +
    style({
      id: "Header",
      name: "header",
      basedOn: "Normal",
      priority: 99,
      pPr: `<w:tabs><w:tab w:val="right" w:pos="${TEXT_WIDTH}"/></w:tabs><w:spacing w:after="0"/>`,
      rPr: rPr({ colour: BRAND.muted, size: 9 }),
    }) +
    style({
      id: "Footer",
      name: "footer",
      basedOn: "Normal",
      priority: 99,
      pPr: `<w:tabs><w:tab w:val="right" w:pos="${TEXT_WIDTH}"/></w:tabs><w:spacing w:after="0"/>`,
      rPr: rPr({ colour: BRAND.muted, size: 8.5 }),
    }) +
    style({ type: "character", id: "DefaultParagraphFont", name: "Default Paragraph Font", isDefault: true, priority: 1 }) +
    charStyle("Strong", "Strong", BRAND.ink) +
    charStyle("CriticalLabel", "Critical Label", BRAND.error) +
    charStyle("WarningLabel", "Warning Label", BRAND.warning) +
    charStyle("TipLabel", "Tip Label", BRAND.accent) +
    style({ type: "character", id: "Hyperlink", name: "Hyperlink", priority: 99, rPr: rPr({ bold: true, colour: BRAND.accent, themeColour: "hyperlink" }) }) +
    style({
      type: "table",
      id: "TableNormal",
      name: "Normal Table",
      isDefault: true,
      priority: 99,
      extra: '<w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr>',
    }) +
    // The report's table style: hairline rules, and an accent header row
    // with white text, set once here rather than cell by cell
    style({
      type: "table",
      id: "ReportTable",
      name: "Report Table",
      basedOn: "TableNormal",
      priority: 40,
      rPr: rPr({ size: 9.5 }),
      extra:
        `<w:tblPr><w:tblBorders><w:bottom w:val="single" w:sz="4" w:space="0" w:color="${BRAND.line}"/>` +
        `<w:insideH w:val="single" w:sz="4" w:space="0" w:color="${BRAND.line}"/></w:tblBorders>` +
        '<w:tblCellMar><w:top w:w="40" w:type="dxa"/><w:left w:w="120" w:type="dxa"/><w:bottom w:w="40" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tblCellMar></w:tblPr>' +
        `<w:tblStylePr w:type="firstRow"><w:rPr><w:b/><w:bCs/><w:color w:val="FFFFFF"/></w:rPr><w:tcPr><w:shd w:val="clear" w:color="auto" w:fill="${BRAND.accent}"/></w:tcPr></w:tblStylePr>`,
    }) +
    "</w:styles>"
  );
};

// Two bullet lists: a dot for ordinary lists, a tick for passed checks.
// Plain characters in the body font, so no Symbol or Wingdings.
const numberingXml = () => {
  const bullet = (id, glyph, colour, styleId) =>
    `<w:abstractNum w:abstractNumId="${id}"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/>` +
    `<w:numFmt w:val="bullet"/><w:pStyle w:val="${styleId}"/><w:lvlText w:val="${glyph}"/><w:lvlJc w:val="left"/>` +
    `<w:pPr><w:ind w:left="360" w:hanging="360"/></w:pPr><w:rPr><w:color w:val="${colour}"/></w:rPr></w:lvl></w:abstractNum>`;
  return (
    `${XML_HEAD}<w:numbering ${NS_W}>` +
    bullet(0, "•", BRAND.accent, "ListBullet") +
    bullet(1, "✓", BRAND.success, "ListCheck") +
    '<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num><w:num w:numId="2"><w:abstractNumId w:val="1"/></w:num>' +
    "</w:numbering>"
  );
};

// A small theme: brand colours and Aptos fonts, so styles point at the theme
// (+Headings, +Body) and a rebrand is one change
const themeXml = () => {
  const colour = (name, hex) => `<a:${name}><a:srgbClr val="${hex}"/></a:${name}>`;
  const fill = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>';
  const line = `<a:ln w="9525">${fill}</a:ln>`;
  const effect = "<a:effectStyle><a:effectLst/></a:effectStyle>";
  return (
    `${XML_HEAD}<a:theme xmlns:a="${NS_A}" name="Office Experts Group"><a:themeElements>` +
    '<a:clrScheme name="Office Experts Group">' +
    '<a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1><a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1>' +
    colour("dk2", BRAND.ink) +
    colour("lt2", BRAND.tint) +
    colour("accent1", BRAND.accent) +
    colour("accent2", "034E72") +
    colour("accent3", "6FC3E8") +
    colour("accent4", BRAND.success) +
    colour("accent5", BRAND.warning) +
    colour("accent6", BRAND.error) +
    colour("hlink", BRAND.accent) +
    colour("folHlink", "034E72") +
    "</a:clrScheme>" +
    '<a:fontScheme name="Office Experts Group">' +
    '<a:majorFont><a:latin typeface="Aptos Display"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont>' +
    '<a:minorFont><a:latin typeface="Aptos"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont>' +
    "</a:fontScheme>" +
    '<a:fmtScheme name="Office Experts Group">' +
    `<a:fillStyleLst>${fill}${fill}${fill}</a:fillStyleLst>` +
    `<a:lnStyleLst>${line}${line}${line}</a:lnStyleLst>` +
    `<a:effectStyleLst>${effect}${effect}${effect}</a:effectStyleLst>` +
    `<a:bgFillStyleLst>${fill}${fill}${fill}</a:bgFillStyleLst>` +
    "</a:fmtScheme></a:themeElements></a:theme>"
  );
};

// Current Word (no Compatibility Mode), Australian English
const settingsXml = () =>
  `${XML_HEAD}<w:settings ${NS_W}><w:zoom w:percent="100"/><w:defaultTabStop w:val="720"/>` +
  '<w:characterSpacingControl w:val="doNotCompress"/>' +
  '<w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat>' +
  '<w:themeFontLang w:val="en-AU"/>' +
  '<w:clrSchemeMapping w:bg1="light1" w:t1="dark1" w:bg2="light2" w:t2="dark2" w:accent1="accent1" w:accent2="accent2" w:accent3="accent3" w:accent4="accent4" w:accent5="accent5" w:accent6="accent6" w:hyperlink="hyperlink" w:followedHyperlink="followedHyperlink"/>' +
  "</w:settings>";

// ─── Package parts ──────────────────────────────────────────────────────────

const contentTypesXml = (hasLogo) => {
  const main = "application/vnd.openxmlformats-officedocument.wordprocessingml";
  const override = (part, type) => `<Override PartName="/${part}" ContentType="${type}"/>`;
  return (
    `${XML_HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    `${hasLogo ? '<Default Extension="png" ContentType="image/png"/>' : ""}` +
    override("word/document.xml", `${main}.document.main+xml`) +
    override("word/styles.xml", `${main}.styles+xml`) +
    override("word/settings.xml", `${main}.settings+xml`) +
    override("word/numbering.xml", `${main}.numbering+xml`) +
    override("word/header1.xml", `${main}.header+xml`) +
    override("word/footer1.xml", `${main}.footer+xml`) +
    override("word/theme/theme1.xml", "application/vnd.openxmlformats-officedocument.theme+xml") +
    override("docProps/core.xml", "application/vnd.openxmlformats-package.core-properties+xml") +
    override("docProps/app.xml", "application/vnd.openxmlformats-officedocument.extended-properties+xml") +
    "</Types>"
  );
};

// A .rels part from [id, type, target, external?]
const relsXml = (rels) =>
  `${XML_HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  rels
    .map(([id, type, target, external]) => `<Relationship Id="${id}" Type="${type}" Target="${esc(target)}"${external ? ' TargetMode="External"' : ""}/>`)
    .join("") +
  "</Relationships>";

// Title, author and dates: what File > Info, PDF readers and screen readers show
const coreXml = (report) => {
  const now = new Date().toISOString().replace(/\.\d+Z$/, "Z");
  return (
    `${XML_HEAD}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" ` +
    'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
    `<dc:title>${esc(`${report.checkName}: ${report.fileName}`)}</dc:title>` +
    `<dc:subject>Score ${report.score} out of 100 (${esc(report.band.label)})</dc:subject>` +
    "<dc:creator>Office Experts Group</dc:creator><cp:lastModifiedBy>Office Experts Group</cp:lastModifiedBy><dc:language>en-AU</dc:language>" +
    `<dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified>` +
    "</cp:coreProperties>"
  );
};

const appXml = () =>
  `${XML_HEAD}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">` +
  "<Application>Office Experts Group template checker</Application><Company>Office Experts Group</Company></Properties>";

// ─── Public API ─────────────────────────────────────────────────────────────

// Builds the report as a .docx Blob. `logo` is { bytes, width, height } of a
// PNG (see loadLogo), or null to use the company name instead.
export const reportDocx = async (report, { logo = null } = {}) => {
  const files = [
    { name: "[Content_Types].xml", data: contentTypesXml(Boolean(logo)) },
    {
      name: "_rels/.rels",
      data: relsXml([
        ["rId1", `${REL}/officeDocument`, "word/document.xml"],
        ["rId2", "http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties", "docProps/core.xml"],
        ["rId3", `${REL}/extended-properties`, "docProps/app.xml"],
      ]),
    },
    { name: "docProps/core.xml", data: coreXml(report) },
    { name: "docProps/app.xml", data: appXml() },
    { name: "word/document.xml", data: documentXml(report) },
    {
      name: "word/_rels/document.xml.rels",
      data: relsXml([
        ["rIdStyles", `${REL}/styles`, "styles.xml"],
        ["rIdSettings", `${REL}/settings`, "settings.xml"],
        ["rIdNumbering", `${REL}/numbering`, "numbering.xml"],
        ["rIdTheme", `${REL}/theme`, "theme/theme1.xml"],
        ["rIdHeader", `${REL}/header`, "header1.xml"],
        ["rIdFooter", `${REL}/footer`, "footer1.xml"],
        ["rIdWeb", `${REL}/hyperlink`, WORD_SERVICES, true],
      ]),
    },
    { name: "word/styles.xml", data: stylesXml() },
    { name: "word/settings.xml", data: settingsXml() },
    { name: "word/numbering.xml", data: numberingXml() },
    { name: "word/theme/theme1.xml", data: themeXml() },
    { name: "word/header1.xml", data: headerXml(report, logo) },
    { name: "word/footer1.xml", data: footerXml() },
  ];
  if (logo) {
    files.push({ name: "word/_rels/header1.xml.rels", data: relsXml([["rIdLogo", `${REL}/image`, "media/logo.png"]]) });
    files.push({ name: "word/media/logo.png", data: logo.bytes });
  }
  return buildZip(files, DOCX_TYPE);
};

// Loads a logo from the site and redraws it as a PNG (Word can't show WebP,
// and SVG needs a PNG fallback). Capped at 600 px wide, which is plenty for
// 1 cm high. Returns null if the image can't be loaded, so the report still
// downloads with the company name instead.
export const loadLogo = async (url) => {
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 600 / image.naturalWidth);
    const width = Math.round(image.naturalWidth * scale);
    const height = Math.round(image.naturalHeight * scale);
    const canvas = Object.assign(document.createElement("canvas"), { width, height });
    canvas.getContext("2d").drawImage(image, 0, 0, width, height);
    const png = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    return png ? { bytes: new Uint8Array(await png.arrayBuffer()), width, height } : null;
  } catch {
    return null;
  }
};
