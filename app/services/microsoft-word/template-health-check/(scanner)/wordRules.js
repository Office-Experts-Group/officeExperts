// app/services/microsoft-word/template-health-check/(scanner)/wordRules.js
// Turns the facts from analyseWord.js into findings. Each rule belongs to a
// category, has a severity and a maximum number of points it can take off
// that category's score. Rules return null when the file passes.
//
// Every check ends in one of three states:
//   pass  the file has what the check looks at, and it's right
//   issue the check found a problem (critical, warning or tip)
//   N/A   the check doesn't apply, eg "Images have alt text" in a file with
//         no images. N/A checks are listed separately and never count
//         towards the score, so a file can't score well just by being empty.
// A rule's `applies(facts, ctx)` decides N/A; `naTitle` says why. A whole
// category can be N/A too (see `applies` on WORD_CATEGORIES), in which case
// its weight is shared out among the other categories.
//
// To tune the scoring, change `points` on a rule or `weight` on a category.
// Category weights add up to 100.

// Shortens text for examples
import { clip } from "./analyseWord";

// ─── Helpers ────────────────────────────────────────────────────────────────

const clamp01 = (n) => Math.max(0, Math.min(1, n));
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
// Picks the verb form to match a count, eg verb(1, "has", "have")
const verb = (n, one, many) => (n === 1 ? one : many);
const pct = (n) => `${Math.round(n * 100)}%`;
const topEntries = (map, n = 6) =>
  Array.from(map.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, n);

// Normalises heading and contents text so the two can be compared
const normaliseHeading = (text) =>
  text
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .replace(
      /^(part|section|chapter|appendix|annexure|schedule)\s+[\da-z]{1,3}[.:]?\s+/,
      "",
    )
    .replace(/^(\d+(\.\d+)*\.?|[a-z][.)])\s+/, "")
    .trim();

// A contents line is "number <tab> heading <tab> page": keep the heading
const contentsEntryText = (text) => {
  const parts = text
    .split("\t")
    .map((s) => s.trim())
    .filter(Boolean);
  if (
    parts.length > 1 &&
    /^([\divxlcdm]+|\d+-\d+)$/i.test(parts[parts.length - 1])
  )
    parts.pop();
  if (
    parts.length > 1 &&
    /^(\d+(\.\d+)*\.?|[A-Za-z][.)]|\(?[a-z]\)|\(?[ivx]+\)|(appendix|annexure|schedule|part|section|chapter)\s+[\dA-Z]+[.:]?)$/i.test(
      parts[0],
    )
  ) {
    parts.shift();
  }
  return normaliseHeading(parts.join(" "));
};

// Bullet characters from symbol fonts, shown as their real glyphs
const bulletGlyph = (text, font) => {
  const code = text.charCodeAt(0);
  if (/symbol/i.test(font) && code === 0xf0b7) return "•";
  if (/wingdings/i.test(font))
    return (
      {
        0xf0a7: "▪",
        0xf0d8: "➢",
        0xf0fc: "✓",
        0xf071: "❑",
        0xf076: "❖",
        0xf0a8: "◆",
      }[code] || "◆"
    );
  return text || "•";
};

// Names of custom styles that look like clutter, with the reason
const junkReason = (style, byName) => {
  const name = style.displayName;
  if (/\bchar\s+char\b|\bchar\d+$/i.test(name)) return "corrupted “Char” style";
  if (
    /^(mso|ww8num|wwnum|ww-)|^(western|body a|text body|textbody)$/i.test(name)
  ) {
    return "imported from another app or a web page";
  }
  if (/^style\s?\d+$/i.test(name) || /\s\+\s/.test(name))
    return "created from formatting rather than designed";
  if (/\b\d+(\.\d+)?\s?pt\b/i.test(name)) return "named after its formatting";
  // "Normal1", "List Paragraph2" or "Heading 1 2": a copy of another style
  const tight = name.match(/^(.*[^\s\d])(\d)$/);
  if (tight && byName.has(tight[1].toLowerCase()))
    return `duplicate of “${tight[1]}”`;
  const spaced = name.match(/^(.*\S)\s(\d)$/);
  const base = spaced && byName.get(spaced[1].toLowerCase());
  if (base && !base.custom) return `duplicate of “${spaced[1]}”`;
  return null;
};

// ─── Shared patterns ────────────────────────────────────────────────────────

const TYPED_NUMBER =
  /^(\d{1,2}(\.\d{1,2}){1,3}\.?|\d{1,2}[.)]|\(\d{1,2}\)|\(?[a-z][.)]|\([ivx]{1,4}\)|[ivx]{1,4}\))\s+\S/i;
const TYPED_BULLET = /^[•▪◦●■◆➢✓–*-]\s+\S/;
const TYPED_CAPTION =
  /^(figure|fig\.?|table|chart|graph|diagram|image|photo|exhibit|map|plate)\s+\d+(\.\d+)*\s*[:.\-–—]\s*\S/i;
const PLACEHOLDER =
  /(click or tap here to enter text|click or tap to enter a date|choose an item|click here to enter( a date| text)?|enter text here|type (your )?text here|insert text here|lorem ipsum|\[(insert|enter|add|type|your|client|company|name|date|title|address|tbc|tbd|xx+)\b[^\]]{0,40}\]|\bX{4,}\b)/i;
const ERROR_TEXT = /Error!\s/;
const NO_ENTRIES =
  /No (table of contents|table of figures|table of authorities|index) entries found/i;
const LOOKS_LIKE_LABEL =
  /title|subtitle|cover|caption|header|footer|toc|quote|label|date|address|signature|name|intro/;
// Titles Word or other apps fill in by default, which say nothing useful
const GENERIC_TITLE =
  /^(document\s*\d*|new document|untitled(\s+document)?|doc\s*\d*|title|draft|template|word document|microsoft word\s*-.*)$/i;
// Fields that need a table of contents, caption or bookmark to point at
const REFERENCE_FIELDS = /^(REF|PAGEREF|NOTEREF)$/;
// Fields that make a document do something rather than just display text
const AUTOMATION_FIELDS =
  /^(DOCPROPERTY|DOCVARIABLE|MACROBUTTON|AUTOTEXT|FILLIN|ASK|IF|MERGEFIELD|STYLEREF|FORMTEXT|FORMCHECKBOX|FORMDROPDOWN)$/;

// ─── Hand formatting and fake headings ──────────────────────────────────────

// A whole paragraph made bold by hand. Table cells are left out: bold header
// cells are common and the table checks cover tables.
const wholeBold = (p) =>
  !p.ctx.inTable && p.textChars > 0 && p.boldChars >= p.textChars;

// A paragraph counts as hand formatted when most of its text has a font,
// size or colour changed by hand, or the whole of it is made bold by hand
const isHandFormatted = (p) =>
  wholeBold(p) || p.directChars >= p.textChars * 0.5;

// What was changed by hand on a paragraph, for the report's examples
const handSummary = (p) =>
  [...p.handChanges, ...(wholeBold(p) ? ["bold"] : [])].join(", ");

// Short, stand-alone lines formatted to look like headings (bold, enlarged
// or in capitals) that don't use a heading style. Used by several rules.
const findFakeHeadings = (body, defaultSize) =>
  body.filter((p, i) => {
    if (
      p.ctx.inTable ||
      p.ctx.inTextBox ||
      p.outline ||
      p.numbered ||
      p.isTocEntry
    )
      return false;
    if (LOOKS_LIKE_LABEL.test(p.styleLower)) return false;
    const text = p.trimmed;
    if (text.length < 3 || text.length > 80 || p.words > 10) return false;
    // Sentences, form lines ("Name: ____"), labels ("Prepared for: Client")
    // and captions aren't headings. Question and exclamation marks are
    // allowed: "Why choose us?" is a fair heading.
    if (
      /[.,;:)]$/.test(text) ||
      /_{3,}/.test(text) ||
      /^[^:]{1,30}:\s/.test(text) ||
      TYPED_CAPTION.test(text)
    )
      return false;
    const letters = text.replace(/[^A-Za-z]/g, "");
    const capitals = letters.length >= 4 && letters === letters.toUpperCase();
    const looksLikeHeading =
      p.allBold || p.capsFormat || capitals || p.maxSize >= defaultSize * 1.2;
    // A heading introduces something: the last line of a document doesn't count
    return looksLikeHeading && body.slice(i + 1).some((n) => n.trimmed);
  });

// ─── Shared calculations used by several rules ──────────────────────────────

export const buildWordContext = (f) => {
  const { styles, numbering, helpers } = f;
  const isTemplate = f.kind === "template";
  const body = f.paragraphs.filter((p) => !p.ctx.inTextBox);
  const words = body.reduce((n, p) => n + p.words, 0);
  const allParagraphs = [...f.paragraphs, ...f.extraParagraphs];

  // Headings: paragraphs with an outline level and some text
  const headings = body.filter(
    (p) =>
      p.outline > 0 &&
      p.trimmed &&
      !p.isTocEntry &&
      p.styleLower !== "toc heading",
  );
  const emptyHeadings = body.filter(
    (p) =>
      p.outline > 0 &&
      !p.trimmed &&
      !p.hasDrawing &&
      p.styleLower !== "toc heading",
  );

  // Styles in use, including the styles they're based on or linked to
  const used = new Set(allParagraphs.map((p) => p.styleId).filter(Boolean));
  f.runStats.usedCharStyles.forEach((id) => used.add(id));
  for (const s of styles.byId.values()) {
    if (s.type === "table" && f.tables.some((tbl) => tbl.styleName === s.name))
      used.add(s.id);
  }
  for (const id of Array.from(used)) {
    let s = styles.byId.get(id);
    for (let d = 0; s && d < 25; d++) {
      if (s.link) used.add(s.link);
      if (!s.basedOn) break;
      used.add(s.basedOn);
      s = styles.byId.get(s.basedOn);
    }
  }
  const allStyles = Array.from(styles.byId.values());
  const custom = allStyles.filter((s) => s.custom);
  const byName = new Map(allStyles.map((s) => [s.name, s]));
  // Heading-like styles in use (custom "Section Title" and similar)
  const headingLookalikes = Array.from(used)
    .map((id) => styles.byId.get(id))
    .filter(
      (s) =>
        s &&
        s.type === "paragraph" &&
        /head|title|chapter|section/i.test(s.name) &&
        !/header|toc/i.test(s.name),
    );

  // Fonts actually carrying text: fonts set on runs, plus the fonts of the
  // styles in use (only for text not overridden by hand). A font set by hand
  // on even a short label still counts.
  const fonts = new Map();
  for (const [font, chars] of f.runStats.fonts)
    if (chars >= 5) fonts.set(font, chars);
  const styleChars = new Map();
  body.forEach((p) =>
    styleChars.set(
      p.styleId,
      (styleChars.get(p.styleId) || 0) + p.styleFontChars,
    ),
  );
  for (const [id, chars] of styleChars) {
    if (chars < 20) continue;
    const font =
      helpers.fontName(styles, helpers.resolveStyle(styles, id, "fonts")) ||
      helpers.fontName(styles, styles.defaults.fonts);
    if (font && !/^(symbol|wingdings)/i.test(font))
      fonts.set(font, (fonts.get(font) || 0) + chars);
  }

  // Default text size in half-points, for spotting oversized "headings"
  const defaultSize = Number(
    helpers.resolveStyle(styles, styles.defaultParaId, "size") ||
      styles.defaults.size ||
      22,
  );

  // Hand formatting, measured over every paragraph with text (table cells
  // included, contents lines and unfilled placeholders left out)
  const textParas = body.filter((p) => p.textChars > 0);
  const handParas = textParas.filter(isHandFormatted);
  const textChars = textParas.reduce((n, p) => n + p.textChars, 0);
  const handChars = textParas.reduce(
    (n, p) => n + (wholeBold(p) ? p.textChars : p.directChars),
    0,
  );

  // Fields worth knowing about
  const tocFields = f.fields.filter((x) => x.code === "TOC");
  const mainToc = tocFields.find((x) => !/\\[cfa]\s/.test(`${x.instr} `));
  const refFields = f.fields.filter((x) => REFERENCE_FIELDS.test(x.code));
  const usedNumIds = new Set([
    ...allParagraphs.filter((p) => p.numbered).map((p) => p.numId),
    ...allStyles.map((s) => s.numId).filter(Boolean),
  ]);
  const listParas = body.filter((p) => p.numbered && !p.isTocEntry);
  const captions = body.filter(
    (p) =>
      !p.isTocEntry &&
      (p.hasSeq ||
        (p.trimmed.length < 250 &&
          (TYPED_CAPTION.test(p.trimmed) ||
            (p.styleLower === "caption" && p.trimmed.length > 2)))),
  );
  const hasErrorText = allParagraphs.some((p) => ERROR_TEXT.test(p.text));
  const hasNoEntriesText = allParagraphs.some((p) => NO_ENTRIES.test(p.text));
  const isLong = headings.length >= 8 && words >= 2500;

  // Is there anything for the "Contents, captions and fields" area to judge?
  const fieldsInUse = Boolean(
    tocFields.length ||
    refFields.length ||
    f.bookmarks.anchors.length ||
    captions.length ||
    hasErrorText ||
    hasNoEntriesText ||
    (isLong && !isTemplate),
  );

  // Is there any automation for the "Automation and functionality" area to
  // judge? A document without macros, content controls or form fields isn't
  // marked down for that: the area simply doesn't apply.
  const attached = f.settings.attachedTemplate || "";
  const customTemplate = Boolean(
    attached && !/(^|[\\/])normal\.dotm?$/i.test(attached),
  );
  const automationInUse = Boolean(
    f.extras.macros.present ||
    f.extras.activeX ||
    f.extras.ribbon.present ||
    f.extras.buildingBlocks.total ||
    f.controls.total ||
    f.externalLinks.length ||
    f.settings.linkStyles ||
    customTemplate ||
    f.fields.some((x) => AUTOMATION_FIELDS.test(x.code)),
  );

  return {
    isTemplate,
    body,
    words,
    allParagraphs,
    headings,
    emptyHeadings,
    headingLookalikes,
    fakeHeadings: findFakeHeadings(body, defaultSize),
    used,
    custom,
    byName,
    fonts,
    defaultSize,
    hand: { paras: handParas, textParas, textChars, handChars },
    tocFields,
    mainToc,
    refFields,
    listParas,
    captions,
    hasErrorText,
    hasNoEntriesText,
    isLong,
    customTemplate,
    fieldsInUse,
    automationInUse,
    // Tables holding data: two or more rows and columns, not nested
    dataTables: f.tables.filter((t) => !t.nested && t.rows >= 2 && t.cols >= 2),
    unusedNums: Array.from(numbering.nums.keys()).filter(
      (id) => !usedNumIds.has(id),
    ).length,
  };
};

// ─── Categories ─────────────────────────────────────────────────────────────
// `applies` (optional) returns false when nothing in the file falls under the
// category. Its weight then moves to the other categories.

export const WORD_CATEGORIES = [
  {
    id: "styles",
    label: "Styles and formatting",
    weight: 25,
    help: "We remove redundant styles, reset hand formatting and rebuild styles so every document follows your brand.",
  },
  {
    id: "numbering",
    label: "Numbering and lists",
    weight: 15,
    help: "We rebuild numbering on proper list styles, so lists restart, indent and cross-reference reliably.",
  },
  {
    id: "structure",
    label: "Layout and structure",
    weight: 15,
    help: "We standardise page setup, section breaks, headers, footers and tables across the template.",
  },
  {
    id: "fields",
    label: "Contents, captions and fields",
    weight: 15,
    help: "We make sure tables of contents, captions, tables of figures and cross-references update correctly.",
    applies: (f, c) => c.fieldsInUse,
    naReason:
      "No table of contents, captions or cross-references, which is fine for a short document.",
    naShort: "No contents, captions or cross-references",
  },
  {
    id: "functionality",
    label: "Automation and functionality",
    weight: 10,
    help: "We review fields, content controls, Quick Parts and macros, and fix or replace anything unreliable.",
    applies: (f, c) => c.automationInUse,
    naReason:
      "No macros, content controls, form fields, Quick Parts or linked files. That’s not a problem: there’s just nothing to check.",
    naShort: "No automation in this file",
  },
  {
    id: "integrity",
    label: "Document integrity",
    weight: 10,
    help: "We strip out leftover revisions, comments, hidden content and settings that slow templates down.",
  },
  {
    id: "access",
    label: "Accessibility and AI readiness",
    weight: 10,
    help: "We structure templates so screen readers, Copilot and other AI tools can read them properly.",
  },
];

// ─── Rules ──────────────────────────────────────────────────────────────────
// check(facts, ctx) returns null for a pass, or an object with any of:
// scale (0–1, default 1), title, examples, severity (to override)

export const WORD_RULES = [
  // ── Styles and formatting ──
  {
    id: "junk-styles",
    category: "styles",
    severity: "warning",
    points: 8,
    passTitle: "No junk or duplicate styles",
    why: "Duplicate and corrupted styles (like “Normal1” or “Heading 1 Char Char”) creep in when content is pasted from other documents. They clutter the styles list and users pick the wrong one.",
    fix: "Merge each duplicate into the correct style, then delete it from the template’s style set.",
    check: (f, c) => {
      const junk = c.custom
        .map((s) => ({ s, reason: junkReason(s, c.byName) }))
        .filter((j) => j.reason);
      if (!junk.length) return null;
      return {
        title: `${plural(junk.length, "junk or duplicate style")} found`,
        scale: clamp01(junk.length / 12),
        examples: junk.map((j) => `${j.s.displayName}: ${j.reason}`),
      };
    },
  },
  {
    id: "direct-formatting",
    category: "styles",
    severity: "warning",
    points: 10,
    passTitle: "Text is formatted with styles, not by hand",
    naTitle: "Too little text to judge",
    why: "Fonts, sizes, colours and bold applied by hand override your styles, so documents drift off-brand, headings made this way are invisible to the navigation pane, and copy-pasted content keeps its foreign formatting.",
    fix: "Clear the hand formatting (Ctrl + Space) and apply the right paragraph or character styles instead.",
    applies: (f, c) => c.hand.textChars >= 40,
    // Measured two ways, so a few hand-formatted headings in a short file
    // aren't hidden by long, plain paragraphs: share of paragraphs, and share
    // of characters. The worse of the two decides.
    check: (f, c) => {
      const { paras, textParas, textChars, handChars } = c.hand;
      const charShare = handChars / textChars;
      const paraShare = paras.length / textParas.length;
      if (charShare < 0.1 && paraShare < 0.15) return null;
      const share = Math.max(charShare, paraShare);
      return {
        title: `${paras.length} of ${plural(textParas.length, "paragraph")} formatted by hand rather than by styles (${pct(charShare)} of the text)`,
        severity: share > 0.35 ? "critical" : "warning",
        scale: clamp01((share - 0.05) / 0.4),
        examples: paras.map(
          (p) => `“${clip(p.trimmed, 45)}” (${handSummary(p)})`,
        ),
      };
    },
  },
  {
    id: "too-many-fonts",
    category: "styles",
    severity: "warning",
    points: 4,
    passTitle: "A consistent set of fonts",
    why: "More than two or three fonts, or fonts picked by hand over the styles’ fonts, usually means content has been pasted in from elsewhere or users are choosing their own. It’s the quickest way for documents to look off-brand.",
    fix: "Set your brand fonts in the styles (ideally in the theme) and remove fonts applied by hand.",
    check: (f, c) => {
      const hand = topEntries(f.runStats.handFonts, 20).filter(
        ([, n]) => n >= 5,
      );
      if (c.fonts.size <= 3 && hand.length < 2) return null;
      const total = Array.from(c.fonts.values()).reduce((a, b) => a + b, 0);
      const handSet = new Set(hand.map(([font]) => font));
      return {
        title:
          c.fonts.size > 3
            ? `${c.fonts.size} different fonts carry text`
            : `${plural(hand.length, "font")} applied by hand over the styles’ fonts`,
        scale: clamp01((c.fonts.size - 2) / 4 + hand.length / 6),
        examples: topEntries(c.fonts, 8).map(
          ([font, n]) =>
            `${font} (${pct(n / total)} of text${handSet.has(font) ? ", applied by hand" : ""})`,
        ),
      };
    },
  },
  {
    id: "hand-colours",
    category: "styles",
    severity: "tip",
    points: 2,
    passTitle: "Text colours come from the theme",
    why: "Colours picked by hand (rather than from your theme colours) won’t update if your brand colours change, and they rarely match exactly.",
    fix: "Use theme colours in your styles, and replace hand-picked colours with the matching style.",
    check: (f) => {
      const colours = topEntries(f.runStats.colours, 20).filter(
        ([, n]) => n >= 5,
      );
      if (colours.length <= 3) return null;
      return {
        title: `${colours.length} hand-picked text colours`,
        scale: clamp01((colours.length - 3) / 6),
        examples: colours.slice(0, 8).map(([hex]) => `#${hex}`),
        swatches: true,
      };
    },
  },
  {
    id: "size-mix",
    category: "styles",
    severity: "tip",
    points: 2,
    passTitle: "Text sizes come from styles",
    why: "Lots of font sizes applied by hand makes documents look uneven and breaks the visual hierarchy your styles set up.",
    fix: "Let styles control text size and clear the sizes applied by hand.",
    check: (f) => {
      const sizes = topEntries(f.runStats.sizes, 20).filter(([, n]) => n >= 4);
      if (sizes.length <= 3) return null;
      return {
        title: `${sizes.length} different text sizes applied by hand`,
        scale: clamp01((sizes.length - 3) / 6),
        examples: sizes.slice(0, 8).map(([half]) => `${Number(half) / 2} pt`),
      };
    },
  },
  {
    id: "fake-headings",
    category: "styles",
    severity: "warning",
    points: 5,
    passTitle: "Headings use heading styles",
    naTitle: "No headings or heading-like text",
    why: "Bold, enlarged or capitalised text that isn’t a heading style won’t appear in the table of contents or navigation pane, and screen readers and AI tools can’t see the document’s structure.",
    fix: "Apply Heading 1, Heading 2 and so on (or your template’s heading styles) to these lines.",
    applies: (f, c) => c.headings.length > 0 || c.fakeHeadings.length > 0,
    check: (f, c) => {
      const fakes = c.fakeHeadings;
      // With real headings in place, one odd bold line can be deliberate
      if (fakes.length < (c.headings.length ? 2 : 1)) return null;
      return {
        title: `${plural(fakes.length, "line")} ${verb(fakes.length, "looks like a heading but isn’t", "look like headings but aren’t")} styled as one`,
        scale: clamp01(fakes.length / 6),
        examples: fakes.map(
          (p) =>
            `“${clip(p.trimmed, 50)}” (${p.styleName}${p.handChanges.size || wholeBold(p) ? `, ${handSummary(p)}` : ""})`,
        ),
      };
    },
  },
  {
    id: "custom-headings",
    title: "Custom heading styles aren’t linked to outline levels",
    category: "styles",
    severity: "warning",
    points: 3,
    passTitle: "Heading styles are recognised by Word",
    naTitle: "No heading styles in use",
    why: "Your heading styles aren’t linked to Word’s outline levels, so tables of contents, the navigation pane, PDF bookmarks and AI tools treat them as ordinary text.",
    fix: "Base your headings on Word’s built-in Heading 1–9 styles, or set an outline level on each custom heading style.",
    applies: (f, c) => c.headings.length > 0 || c.headingLookalikes.length > 0,
    check: (f, c) =>
      c.headings.length
        ? null
        : { examples: c.headingLookalikes.map((s) => s.displayName) },
  },
  {
    id: "web-paste",
    category: "styles",
    severity: "tip",
    points: 2,
    passTitle: "No content pasted from web pages",
    why: "Styles like “Normal (Web)” and “HTML Preformatted” show content was pasted from a web page or email, bringing hidden formatting with it.",
    fix: "Re-apply your template’s styles to this content, or paste as plain text and style it.",
    check: (f, c) => {
      const pasted = c.body.filter(
        (p) =>
          p.trimmed && /^(normal \(web\)|html |msonormal)/.test(p.styleLower),
      );
      if (pasted.length < 2) return null;
      return {
        title: `${plural(pasted.length, "paragraph")} pasted from web pages or emails`,
        scale: clamp01(pasted.length / 15),
        examples: pasted.map(
          (p) => `“${clip(p.trimmed, 50)}” (${p.styleName})`,
        ),
      };
    },
  },
  {
    id: "gallery-clutter",
    title: "Too many styles in the Styles gallery",
    category: "styles",
    severity: "tip",
    points: 1,
    passTitle: "A tidy Styles gallery",
    why: "When the Styles gallery shows dozens of styles, users struggle to find the right one and reach for hand formatting instead.",
    fix: "Show only the styles people need in the gallery, and hide the rest.",
    check: (f) => {
      const quick = Array.from(f.styles.byId.values()).filter(
        (s) => s.quick && !s.hidden,
      );
      if (quick.length <= 30) return null;
      return { title: `${quick.length} styles shown in the Styles gallery` };
    },
  },
  {
    id: "style-bloat",
    category: "styles",
    severity: "tip",
    points: 2,
    passTitle: "A manageable number of styles",
    why: "A very long list of custom styles, many of them never used, is a sign of years of patching. It makes the template harder to maintain and slower to work with.",
    fix: "Review the style set, keep what your documents need and delete the rest.",
    check: (f, c) => {
      const unused = c.custom.filter((s) => !c.used.has(s.id)).length;
      const limit = c.isTemplate ? 150 : 110;
      if (c.custom.length <= limit && unused <= limit / 2) return null;
      return {
        title: `${c.custom.length} custom styles (${unused} never used)`,
        scale: clamp01((c.custom.length - limit / 2) / limit),
      };
    },
  },
  {
    id: "hardcoded-fonts",
    title: "Brand fonts are set style by style, not in the theme",
    category: "styles",
    severity: "tip",
    points: 1,
    passTitle: "Fonts are set through the theme",
    naTitle: "No heading styles in use",
    why: "Your brand fonts are typed into each style rather than set in the theme. That works, but rebranding, or one template serving several entities, means editing every style.",
    fix: "Set the heading and body fonts in the theme and point styles at +Headings and +Body.",
    // Only meaningful when the file actually uses heading styles
    applies: (f, c) => c.headings.length > 0,
    check: (f) => {
      const { styles, helpers } = f;
      const normal =
        helpers.resolveStyle(styles, styles.defaultParaId, "fonts") ||
        styles.defaults.fonts;
      const heading = Array.from(styles.byId.values()).find(
        (s) => s.name === "heading 1",
      );
      const headingFonts =
        heading && helpers.resolveStyle(styles, heading.id, "fonts");
      if (!normal?.ascii || !headingFonts?.ascii) return null;
      return {
        examples: [`Body: ${normal.ascii}`, `Headings: ${headingFonts.ascii}`],
      };
    },
  },

  // ── Numbering and lists ──
  {
    id: "typed-numbers",
    category: "numbering",
    severity: "warning",
    points: 6,
    passTitle: "No numbers or bullets typed by hand",
    why: "Numbers and bullets typed by hand don’t renumber when items move, can’t be cross-referenced, and aren’t recognised as lists by screen readers or AI tools.",
    fix: "Delete the typed numbers and apply a numbered or bulleted list style. For headings, link a multilevel list to the heading styles (Home > Multilevel List > Define New Multilevel List).",
    check: (f, c) => {
      const typed = c.body.filter(
        (p) =>
          !p.numbered &&
          !p.isTocEntry &&
          !p.ctx.inTable &&
          (TYPED_NUMBER.test(p.trimmed) || TYPED_BULLET.test(p.trimmed)),
      );
      if (typed.length < 3 && !typed.some((p) => p.outline)) return null;
      const onHeadings = typed.filter((p) => p.outline).length;
      return {
        title: onHeadings
          ? `${plural(typed.length, "paragraph")} numbered by hand (${onHeadings} of them ${verb(onHeadings, "a heading", "headings")})`
          : `${plural(typed.length, "paragraph")} numbered or bulleted by hand`,
        scale: clamp01(typed.length / 15 + onHeadings / 5),
        examples: typed.map((p) => `“${clip(p.trimmed, 50)}”`),
      };
    },
  },
  {
    id: "direct-lists",
    category: "numbering",
    severity: "warning",
    points: 4,
    passTitle: "Lists are driven by list styles",
    naTitle: "No lists in the document",
    why: "Lists switched on with the toolbar button (rather than built into a style) are behind most “numbering won’t restart” and “wrong indent” problems, especially after copying and pasting.",
    fix: "Create List Number and List Bullet styles linked to a multilevel list, and apply those instead.",
    applies: (f, c) => c.listParas.length > 0,
    check: (f, c) => {
      const direct = c.listParas.filter((p) => p.numDirect);
      if (direct.length < 5 || direct.length / c.listParas.length < 0.3)
        return null;
      return {
        title: `${plural(direct.length, "list paragraph")} numbered with the toolbar button, not a list style`,
        scale: clamp01(direct.length / 30),
        examples: direct.map(
          (p) => `“${clip(p.trimmed, 45)}” (${p.styleName})`,
        ),
      };
    },
  },
  {
    id: "list-bloat",
    category: "numbering",
    severity: "tip",
    points: 3,
    passTitle: "A clean set of list definitions",
    why: "Every paste from another document can bring its own list definitions. Hundreds of them make numbering unpredictable and can corrupt the multilevel list linked to your headings.",
    fix: "Rebuild numbering on a small set of list styles and remove the leftovers.",
    check: (f, c) => {
      const total = f.numbering.nums.size;
      const limit = c.isTemplate ? 80 : 60;
      if (total <= limit && c.unusedNums <= limit * 0.6) return null;
      return {
        title: `${total} list definitions (${c.unusedNums} not used)`,
        scale: clamp01((total - limit / 2) / (limit * 2)),
      };
    },
  },
  {
    id: "list-restarts",
    category: "numbering",
    severity: "tip",
    points: 2,
    passTitle: "Lists restart on their own",
    naTitle: "No lists in the document",
    why: "Lists have been restarted by hand many times. A well-built template restarts numbering automatically after headings or body text.",
    fix: "Use list styles with automatic restarts so users don’t have to fix numbering manually.",
    applies: (f, c) => c.listParas.length > 0,
    check: (f) => {
      const n = f.numbering.restartOverrides;
      if (n <= 15) return null;
      return {
        title: `Lists restarted by hand ${n} times`,
        scale: clamp01(n / 60),
      };
    },
  },
  {
    id: "bullet-mix",
    category: "numbering",
    severity: "tip",
    points: 2,
    passTitle: "Consistent bullet symbols",
    naTitle: "No bulleted lists",
    why: "Different first-level bullet symbols in one document suggest bullets were copied in from different sources rather than coming from one bullet style.",
    fix: "Use one bullet list style so every list looks the same.",
    applies: (f, c) => c.listParas.length > 0,
    check: (f, c) => {
      const glyphs = new Set();
      for (const p of c.listParas) {
        if (p.ilvl !== "0") continue;
        const abstract = f.numbering.abstracts.get(
          f.numbering.nums.get(p.numId)?.abstractId,
        );
        const lvl = abstract?.levels.get("0");
        if (lvl?.format === "bullet")
          glyphs.add(bulletGlyph(lvl.text, lvl.font));
      }
      if (glyphs.size <= 2) return null;
      return {
        title: `${glyphs.size} different first-level bullet symbols`,
        examples: Array.from(glyphs),
      };
    },
  },

  // ── Layout and structure ──
  {
    id: "letter-paper",
    category: "structure",
    severity: "warning",
    points: 4,
    passTitle: "Australian paper sizes (A4/A3)",
    why: "US Letter or Legal pages print with odd margins or scaling on Australian A4 printers, and usually mean the template started life on a US default.",
    fix: "Set every section to A4 (or A3 where needed) in Layout > Size.",
    check: (f) => {
      const us = f.sections.filter((s) => s.paper.startsWith("US"));
      if (!us.length) return null;
      return {
        title: `${plural(us.length, "section")} set to ${us[0].paper} paper`,
        examples: us.map((s) => `Section ${s.index + 1}: ${s.paper}`),
      };
    },
  },
  {
    id: "margin-mismatch",
    category: "structure",
    severity: "warning",
    points: 3,
    passTitle: "Consistent margins across sections",
    naTitle: "Only one section",
    why: "Sections with different margins usually come from pasted content or landscape pages set up by hand. Text jumps position from page to page.",
    fix: "Apply the template’s standard margins to every portrait section, and a matching set to landscape sections.",
    applies: (f) => f.sections.length > 1,
    check: (f) => {
      const groups = { portrait: new Map(), landscape: new Map() };
      f.sections.forEach((s) => {
        const group = groups[s.landscape ? "landscape" : "portrait"];
        if (!group.has(s.margins)) group.set(s.margins, s.index + 1);
      });
      const mixed = Object.entries(groups).filter(([, m]) => m.size > 1);
      if (!mixed.length) return null;
      return {
        title: "Margins differ between sections",
        examples: mixed.flatMap(([orient, m]) =>
          Array.from(m.entries()).map(
            ([margins, section]) =>
              `Section ${section} (${orient}): ${margins} cm`,
          ),
        ),
      };
    },
  },
  {
    id: "empty-spacing",
    category: "structure",
    severity: "warning",
    points: 4,
    passTitle: "Spacing comes from paragraph settings",
    why: "Blank paragraphs used for spacing shift every time text is edited, push headings to the wrong page and show up as blank lines to screen readers.",
    fix: "Delete the blank paragraphs and use Spacing Before/After or Page Break Before in the styles.",
    check: (f, c) => {
      let runs = 0;
      let streak = 0;
      const top = c.body.filter((p) => !p.ctx.inTable);
      for (const p of top) {
        streak = p.isEmpty ? streak + 1 : 0;
        if (streak === 3) runs += 1;
      }
      const empties = top.filter((p) => p.isEmpty).length;
      const share = top.length >= 20 ? empties / top.length : 0;
      if (runs < 2 && share < 0.2) return null;
      return {
        title: runs
          ? `${plural(runs, "place")} where blank paragraphs are stacked for spacing`
          : `${pct(share)} of paragraphs are blank`,
        scale: clamp01(runs / 10 + share),
      };
    },
  },
  {
    id: "spaces-tabs",
    category: "structure",
    severity: "tip",
    points: 2,
    passTitle: "No spaces or tabs used to line things up",
    why: "Rows of spaces or tabs used to position text break as soon as the font, margin or wording changes.",
    fix: "Use tab stops, indents or a table for alignment instead.",
    check: (f, c) => {
      const hits = c.body.filter(
        (p) =>
          !p.isTocEntry &&
          (/\S {4,}\S|^ {4,}\S/.test(p.text) || p.maxTabRun >= 3),
      );
      if (hits.length < 3) return null;
      return {
        title: `${plural(hits.length, "paragraph")} ${verb(hits.length, "uses", "use")} spaces or tabs to line things up`,
        scale: clamp01(hits.length / 20),
        examples: hits.map((p) => `“${clip(p.trimmed, 45)}”`),
      };
    },
  },
  {
    id: "manual-tables",
    category: "structure",
    severity: "warning",
    points: 3,
    passTitle: "Tables use table styles",
    naTitle: "No tables",
    why: "Tables shaded and bordered by hand look different in every document and lose their formatting when copied. A table style keeps them on-brand automatically.",
    fix: "Create a branded table style and apply it to these tables, then clear the manual shading.",
    applies: (f) => f.tables.length > 0,
    check: (f) => {
      const manual = f.tables.filter(
        (t) =>
          (!t.styleName || /^(table grid|normal table)$/.test(t.styleName)) &&
          t.shadedCells >= 3,
      );
      if (!manual.length) return null;
      return {
        title: `${plural(manual.length, "table")} formatted by hand instead of with a table style`,
        scale: clamp01(manual.length / 6),
      };
    },
  },
  {
    id: "empty-headings",
    category: "structure",
    severity: "tip",
    points: 1,
    passTitle: "No empty heading paragraphs",
    naTitle: "No headings",
    why: "Empty paragraphs in a heading style appear as blank lines in the table of contents and navigation pane.",
    fix: "Delete the empty heading paragraphs or change them to body text.",
    applies: (f, c) => c.headings.length + c.emptyHeadings.length > 0,
    check: (f, c) =>
      c.emptyHeadings.length
        ? {
            title: `${plural(c.emptyHeadings.length, "empty heading paragraph")}`,
          }
        : null,
  },
  {
    id: "page-restarts",
    category: "structure",
    severity: "tip",
    points: 1,
    passTitle: "Page numbering flows through the document",
    naTitle: "Only one section",
    why: "Page numbering restarts part-way through. That’s right after roman-numbered front pages, but elsewhere it’s usually a leftover from pasted sections.",
    fix: "Check each section’s page number format and set numbering to continue from the previous section.",
    applies: (f) => f.sections.length > 1,
    check: (f) => {
      const restarts = f.sections.filter(
        (s, i) =>
          i > 0 &&
          s.pageStart &&
          !/roman/i.test(f.sections[i - 1].pageFormat || ""),
      );
      if (!restarts.length) return null;
      return {
        title: `Page numbering restarts in ${plural(restarts.length, "section")}`,
        examples: restarts.map(
          (s) => `Section ${s.index + 1} starts at ${s.pageStart}`,
        ),
      };
    },
  },
  {
    id: "orientation-mismatch",
    title: "Some pages are landscape in size but not in orientation",
    category: "structure",
    severity: "tip",
    points: 1,
    passTitle: "Page orientation set correctly",
    why: "Some pages have been made landscape by swapping the page width and height rather than changing the orientation, which confuses printers and headers.",
    fix: "Reset these sections and use Layout > Orientation > Landscape.",
    check: (f) => {
      const odd = f.sections.filter((s) => s.orientMismatch);
      return odd.length
        ? { examples: odd.map((s) => `Section ${s.index + 1}`) }
        : null;
    },
  },
  {
    id: "nested-tables",
    category: "structure",
    severity: "tip",
    points: 1,
    passTitle: "No tables inside tables",
    naTitle: "No tables",
    why: "Tables inside tables are fragile to edit, hard for screen readers and often break when converted to PDF or read by AI tools.",
    fix: "Flatten nested tables into a single table, or use merged cells sparingly.",
    applies: (f) => f.tables.length > 0,
    check: (f) => {
      const n = f.tables.filter((t) => t.nested).length;
      return n
        ? { title: `${plural(n, "table")} nested inside other tables` }
        : null;
    },
  },

  // ── Contents, captions and fields ──
  {
    id: "broken-references",
    category: "fields",
    severity: "critical",
    points: 8,
    passTitle: "No broken cross-references",
    naTitle: "No cross-references",
    why: "“Error! Reference source not found” and similar messages print on the page. They happen when the heading, caption or bookmark a cross-reference points to has been deleted.",
    fix: "Re-insert each cross-reference to its target, then update all fields (Ctrl + A, F9).",
    applies: (f, c) =>
      c.refFields.length > 0 ||
      f.bookmarks.anchors.length > 0 ||
      c.hasErrorText,
    check: (f, c) => {
      const errors = c.allParagraphs
        .filter((p) => ERROR_TEXT.test(p.text))
        .map((p) => `“${clip(p.trimmed, 60)}”`);
      const broken = c.refFields
        .map((x) => (x.instr.split(/\s+/)[1] || "").replace(/"/g, ""))
        .filter(
          (name) =>
            name && !name.startsWith("_Toc") && !f.bookmarks.names.has(name),
        )
        .map((name) => `Cross-reference to missing bookmark “${name}”`);
      const links = f.bookmarks.anchors
        .filter(
          (a) =>
            !a.anchor.startsWith("_Toc") && !f.bookmarks.names.has(a.anchor),
        )
        .map((a) => `Link “${a.text}” points to a missing bookmark`);
      const all = [...errors, ...broken, ...links];
      if (!all.length) return null;
      // A broken field usually shows both its "Error!" text and a missing
      // bookmark: count the field once, not twice
      const count = Math.max(errors.length, broken.length) + links.length;
      return {
        title: `${plural(count, "broken cross-reference")}`,
        scale: clamp01(count / 5),
        examples: all,
      };
    },
  },
  {
    id: "contents-empty",
    title: "A table of contents or figures shows “No entries found”",
    category: "fields",
    severity: "critical",
    points: 6,
    passTitle: "Tables of contents find their entries",
    naTitle: "No table of contents",
    why: "A table of contents, figures or authorities that shows “No entries found” means the headings or captions it looks for don’t use the styles it expects.",
    fix: "Apply the correct heading or caption styles, or adjust the table’s settings, then update it.",
    applies: (f, c) => c.tocFields.length > 0 || c.hasNoEntriesText,
    check: (f, c) => {
      const hits = c.allParagraphs.filter((p) => NO_ENTRIES.test(p.text));
      return hits.length
        ? { examples: hits.map((p) => `“${clip(p.trimmed, 60)}”`) }
        : null;
    },
  },
  {
    id: "contents-stale",
    category: "fields",
    severity: "warning",
    points: 5,
    passTitle: "Table of contents matches the headings",
    naTitle: "No table of contents",
    why: "The table of contents no longer matches the document’s headings, so readers see missing or renamed sections and the page numbers may be wrong.",
    fix: "Right-click the table of contents and choose Update Field > Update entire table. If headings are still missing, check they use heading styles.",
    applies: (f, c) => Boolean(c.mainToc),
    check: (f, c) => {
      const entries = c.body.filter(
        (p) => /^toc [1-9]$/.test(p.styleLower) && p.trimmed,
      );
      if (!entries.length) return null;

      // Which levels and styles this contents table collects
      const range = c.mainToc.instr.match(/\\o\s*"?\s*(\d)\s*-\s*(\d)/);
      const custom = c.mainToc.instr.match(/\\t\s*"([^"]*)"/);
      const [lo, hi] = range
        ? [Number(range[1]), Number(range[2])]
        : custom
          ? [0, -1]
          : [1, 9];
      const extraStyles = new Set(
        (custom?.[1] || "")
          .split(/[,;]/)
          .filter((_, i) => i % 2 === 0)
          .map((s) => s.trim().toLowerCase()),
      );
      const headings = f.paragraphs.filter(
        (p) =>
          p.trimmed &&
          !p.ctx.inTextBox &&
          !p.isTocEntry &&
          p.styleLower !== "toc heading" &&
          ((p.outline >= lo && p.outline <= hi) ||
            extraStyles.has(p.styleLower)),
      );

      // Automatic numbers (eg "Part A:" or "2.1") show in the contents but
      // not in the heading text, so an entry may end with its heading
      const headingTexts = headings.map((p) => normaliseHeading(p.trimmed));
      const entryTexts = entries.map((p) => contentsEntryText(p.text));
      const matches = (entry, heading) =>
        entry === heading || entry.endsWith(` ${heading}`);
      const stale = entries.filter(
        (_, i) => !headingTexts.some((h) => matches(entryTexts[i], h)),
      );
      const missing = headings.filter(
        (_, i) => !entryTexts.some((e) => matches(e, headingTexts[i])),
      );
      const lostBookmarks = new Set([
        ...f.fields
          .filter((x) => x.code === "PAGEREF")
          .map((x) => x.instr.split(/\s+/)[1])
          .filter((n) => n?.startsWith("_Toc") && !f.bookmarks.names.has(n)),
        ...f.bookmarks.anchors
          .map((a) => a.anchor)
          .filter((n) => n.startsWith("_Toc") && !f.bookmarks.names.has(n)),
      ]).size;

      if (!stale.length && !missing.length && !lostBookmarks) return null;
      const bits = [];
      if (missing.length)
        bits.push(`${plural(missing.length, "heading")} missing`);
      if (stale.length)
        bits.push(`${plural(stale.length, "entry", "entries")} out of date`);
      if (lostBookmarks && !stale.length)
        bits.push(`${plural(lostBookmarks, "broken link")}`);
      return {
        title: `Table of contents is out of date (${bits.join(", ")})`,
        scale: clamp01(
          (stale.length + missing.length + lostBookmarks) /
            Math.max(6, entries.length * 0.5),
        ),
        examples: [
          ...missing.map((p) => `Missing: “${clip(p.trimmed, 50)}”`),
          ...stale.map(
            (p) =>
              `Old entry: “${clip(p.text.split("\t").filter(Boolean)[0] || p.trimmed, 50)}”`,
          ),
        ],
      };
    },
  },
  {
    id: "typed-captions",
    category: "fields",
    severity: "warning",
    points: 3,
    passTitle: "Captions number themselves",
    naTitle: "No captions",
    why: "Captions typed by hand (“Figure 3: …”) don’t renumber when figures move and won’t appear in a table of figures or cross-references.",
    fix: "Replace them with References > Insert Caption, which adds automatic numbering.",
    applies: (f, c) => c.captions.length > 0,
    check: (f, c) => {
      const typed = c.captions.filter((p) => !p.hasSeq);
      if (!typed.length) return null;
      return {
        title: `${plural(typed.length, "caption")} typed by hand`,
        scale: clamp01(typed.length / 8),
        examples: typed.map((p) => `“${clip(p.trimmed, 50)}”`),
      };
    },
  },
  {
    id: "no-contents",
    title: "Long document without a table of contents",
    category: "fields",
    severity: "tip",
    points: 2,
    for: "document",
    passTitle: "Long document has a table of contents",
    naTitle: "Not long enough to need one",
    why: "A long document with many headings but no table of contents is hard to navigate, in print and as a PDF.",
    fix: "Insert a table of contents (References > Table of Contents) after the cover page.",
    applies: (f, c) => c.isLong,
    check: (f, c) => (!c.tocFields.length ? {} : null),
  },

  // ── Automation and functionality ──
  // This whole area is N/A when the file has no automation (see categories)
  {
    id: "network-template",
    category: "functionality",
    severity: "warning",
    points: 4,
    passTitle: "Not tied to a template on a network drive",
    naTitle: "Attached to Normal, not a custom template",
    why: "Documents attached to a template on a network or personal drive can take a long time to open when that location isn’t available, a classic cause of “Word hangs on open”.",
    fix: "Attach documents to Normal or to a template in the standard Workgroup Templates location.",
    applies: (f, c) => c.customTemplate,
    check: (f) => {
      const path = f.settings.attachedTemplate || "";
      if (/^https?:/i.test(path)) return null;
      const network =
        /^(file:\/\/\/?)?(\\\\|\/\/)/i.test(path) ||
        /^file:\/\/[^/]/i.test(path);
      const local = /^(file:\/\/\/)?[a-z]:[\\/]/i.test(path);
      if (!network && !local) return null;
      return {
        title: network
          ? "Attached to a template on a network drive"
          : "Attached to a template on someone’s computer",
        examples: [path],
      };
    },
  },
  {
    id: "link-styles",
    title: "Styles update automatically from the attached template",
    category: "functionality",
    severity: "warning",
    points: 3,
    passTitle: "Styles don’t change when the document opens",
    naTitle: "Attached to Normal, not a custom template",
    why: "“Automatically update document styles” is switched on, so every time the document opens its styles are overwritten from the attached template, which can reformat finished documents.",
    fix: "Switch it off under Developer > Document Template, unless you rely on it deliberately.",
    applies: (f, c) => c.customTemplate || f.settings.linkStyles,
    check: (f) => (f.settings.linkStyles ? {} : null),
  },
  {
    id: "unsigned-macros",
    title: "Macros aren’t digitally signed",
    category: "functionality",
    severity: "warning",
    points: 3,
    passTitle: "Macros are digitally signed",
    naTitle: "No macros",
    why: "The macros in this file aren’t digitally signed. Many IT departments block unsigned macros, so buttons and automation can stop working without warning.",
    fix: "Sign the VBA project with a code-signing certificate (we can apply ours) and re-sign after every change.",
    applies: (f) => f.extras.macros.present,
    check: (f) => (!f.extras.macros.signed ? {} : null),
  },
  {
    id: "macro-document",
    title: "Macros are stored in the document itself",
    category: "functionality",
    severity: "tip",
    points: 1,
    for: "document",
    passTitle: "No macros stored in the document",
    why: "Macros stored in a document trigger security warnings for everyone who opens it. Automation usually belongs in a template or add-in instead.",
    fix: "Move the macros into a macro-enabled template (.dotm) and save documents as .docx.",
    check: (f) => (f.extras.macros.present ? {} : null),
  },
  {
    id: "activex",
    category: "functionality",
    severity: "warning",
    points: 3,
    passTitle: "No ActiveX controls",
    why: "ActiveX controls are blocked by many security settings, don’t work on Mac or in Word for the web, and are being phased out.",
    fix: "Replace them with content controls, or a custom ribbon button for anything that runs code.",
    check: (f) =>
      f.extras.activeX
        ? { title: `${plural(f.extras.activeX, "ActiveX control")} found` }
        : null,
  },
  {
    id: "legacy-forms",
    category: "functionality",
    severity: "tip",
    points: 2,
    passTitle: "No legacy form fields",
    why: "Legacy form fields only work when the document is protected for forms, and they don’t suit modern Word, Word for the web or mobile.",
    fix: "Rebuild the form with content controls, which work everywhere and can link to document properties.",
    check: (f) => {
      const n = f.fields.filter((x) =>
        /^FORM(TEXT|CHECKBOX|DROPDOWN)$/.test(x.code),
      ).length;
      return n ? { title: `${plural(n, "legacy form field")} found` } : null;
    },
  },
  {
    id: "untitled-controls",
    category: "functionality",
    severity: "tip",
    points: 2,
    passTitle: "Content controls are named",
    naTitle: "No content controls",
    why: "Content controls without a title or tag are hard to fill in by automation, confusing for screen readers and impossible to map to data.",
    fix: "Give each content control a clear title and tag in its Properties.",
    applies: (f) => f.controls.total > 0,
    check: (f) => {
      const { total, untitled } = f.controls;
      if (untitled < 3 || untitled / total < 0.3) return null;
      return {
        title: `${untitled} of ${total} content controls ${verb(untitled, "has", "have")} no title or tag`,
        scale: clamp01(untitled / 15),
      };
    },
  },
  {
    id: "external-links",
    category: "functionality",
    severity: "warning",
    points: 3,
    passTitle: "No links to outside files",
    why: "Links to images, spreadsheets or documents stored elsewhere break when files move or are emailed, and can trigger security prompts.",
    fix: "Embed the content, or break the links once it’s final (File > Info > Edit Links to Files).",
    check: (f) => {
      const n = f.externalLinks.length;
      return n
        ? {
            title: `${plural(n, "link")} to outside files`,
            examples: f.externalLinks,
            scale: clamp01(n / 4),
          }
        : null;
    },
  },

  // ── Document integrity ──
  {
    id: "tracked-changes",
    category: "integrity",
    severity: "warning",
    points: 6,
    passTitle: "No tracked changes left in",
    why: "Unaccepted tracked changes travel with the file. In a template every new document inherits them, and in a submission they reveal earlier wording.",
    fix: "Review > Accept All Changes (or reject them), then save.",
    check: (f, c) =>
      f.revisions
        ? {
            title: `${plural(f.revisions, "tracked change")} not yet accepted`,
            severity: c.isTemplate ? "critical" : "warning",
            scale: clamp01(f.revisions / 20 + 0.3),
          }
        : null,
  },
  {
    id: "track-changes-on",
    title: "Track Changes is switched on",
    category: "integrity",
    severity: "tip",
    points: 2,
    passTitle: "Track Changes is off",
    why: "Track Changes is switched on in the file. In a template, every new document starts out tracking changes, which surprises users.",
    fix: "Turn off Track Changes (Review > Track Changes) and save.",
    check: (f, c) =>
      f.settings.trackChanges
        ? { severity: c.isTemplate ? "warning" : "tip" }
        : null,
  },
  {
    id: "comments",
    category: "integrity",
    severity: "warning",
    points: 3,
    passTitle: "No comments left in",
    why: "Comments left in the file travel with every copy and can expose internal notes.",
    fix: "Review > Delete > Delete All Comments in Document.",
    check: (f) =>
      f.comments
        ? {
            title: `${plural(f.comments, "comment")} left in the file`,
            scale: clamp01(f.comments / 5 + 0.4),
          }
        : null,
  },
  {
    id: "placeholders-left",
    category: "integrity",
    severity: "warning",
    points: 6,
    for: "document",
    passTitle: "No placeholder text left behind",
    why: "Placeholder text like “Click or tap here to enter text” or “[Insert name]” is easy to miss and looks unprofessional in a finished document.",
    fix: "Fill in or delete each placeholder before sending.",
    check: (f, c) => {
      const typed = c.body
        .filter((p) => PLACEHOLDER.test(p.ownText))
        .map((p) => `“${clip(p.ownText.trim(), 55)}”`);
      const all = [...f.controls.placeholders, ...typed];
      if (!all.length) return null;
      return {
        title: `${plural(all.length, "placeholder")} still to fill in`,
        severity: all.length >= 5 ? "critical" : "warning",
        scale: clamp01(all.length / 6),
        examples: all,
      };
    },
  },
  {
    id: "compat-mode",
    category: "integrity",
    severity: "warning",
    points: 3,
    passTitle: "Uses current Word features",
    why: "The file’s own settings tell Word to open it in Compatibility Mode, which switches off newer Word features and can change layout and numbering behaviour. Files made by other apps and code libraries often carry this setting.",
    fix: "File > Info > Convert, then save. Check numbering and layout afterwards.",
    // Read from word/settings.xml (see readSettings in analyseWord.js).
    // Word 2010 mode changes little day to day, so it's a tip, not a warning.
    check: (f) => {
      const mode = f.settings.compatMode;
      if (mode && mode >= 15) return null;
      const version =
        { 11: "Word 2003", 12: "Word 2007", 14: "Word 2010" }[mode] ||
        "an older version of Word";
      return {
        title: `Opens in Compatibility Mode (${version})`,
        severity: mode === 14 ? "tip" : "warning",
        scale: mode === 14 ? 0.5 : 1,
      };
    },
  },
  {
    id: "hidden-text",
    category: "integrity",
    severity: "tip",
    points: 2,
    passTitle: "No hidden text",
    why: "Hidden text can reappear when printing settings change, and search engines and AI tools still read it.",
    fix: "Show hidden text (Ctrl + Shift + 8), then delete or unhide it.",
    check: (f) =>
      f.runStats.hiddenChars
        ? {
            title: `${f.runStats.hiddenChars.toLocaleString("en-AU")} characters of hidden text`,
            examples: f.runStats.hiddenSamples,
          }
        : null,
  },
  {
    id: "edit-history",
    category: "integrity",
    severity: "tip",
    points: 2,
    passTitle: "A lean editing history",
    why: "Word has logged thousands of editing sessions in this file. That’s typical of templates patched over many years and adds weight and quirks.",
    fix: "Rebuilding the template (or copying content into a fresh one) resets the history.",
    check: (f) => {
      const n = f.settings.rsids;
      return n > 1500
        ? {
            title: `${n.toLocaleString("en-AU")} editing sessions recorded`,
            scale: clamp01((n - 1500) / 4000 + 0.3),
          }
        : null;
    },
  },
  {
    id: "heavy-images",
    category: "integrity",
    severity: "tip",
    points: 2,
    passTitle: "Images are a sensible size",
    naTitle: "No images",
    why: "Large or uncompressed images make templates slow to open, email and sync.",
    fix: "Compress pictures (Picture Format > Compress Pictures) and use PNG or JPG rather than BMP or TIFF.",
    applies: (f) => f.extras.media.count > 0,
    check: (f) => {
      const { large, uncompressed, bytes } = f.extras.media;
      if (!large.length && !uncompressed.length && bytes < 8 * 1024 * 1024)
        return null;
      return {
        title: `${(bytes / 1024 / 1024).toFixed(1)} MB of images${large.length ? `, ${plural(large.length, "image")} over 1 MB` : ""}`,
        examples: [
          ...large.map(
            (m) => `${m.name} (${(m.size / 1024 / 1024).toFixed(1)} MB)`,
          ),
          ...uncompressed,
        ],
      };
    },
  },
  {
    id: "hidden-proofing",
    title: "Spelling or grammar marks are hidden",
    category: "integrity",
    severity: "tip",
    points: 1,
    passTitle: "Spelling errors are visible",
    why: "Spelling or grammar marks are switched off in this file, so real errors go unnoticed by everyone who uses it.",
    fix: "Untick “Hide spelling errors in this document only” under File > Options > Proofing.",
    check: (f) => (f.settings.hidesProofing ? {} : null),
  },

  // ── Accessibility and AI readiness ──
  {
    id: "no-headings",
    category: "access",
    severity: "warning",
    points: 5,
    passTitle: "Document has a heading structure",
    naTitle: "Short document with no heading-like text",
    why: "Without heading styles, screen-reader users can’t navigate, Word can’t build a table of contents or navigation pane, and AI tools see one long block of text. Bold or large text looks like a heading but tells Word nothing.",
    fix: "Apply Heading 1, Heading 2 and so on to the section titles.",
    // Applies to any file with real or fake headings, or enough text to need them
    applies: (f, c) =>
      c.headings.length > 0 || c.fakeHeadings.length > 0 || c.words >= 150,
    check: (f, c) => {
      if (c.headings.length) return null;
      const fakes = c.fakeHeadings;
      return {
        title: fakes.length
          ? `No heading styles used: ${plural(fakes.length, "line is", "lines are")} only formatted to look like headings`
          : "No headings in a document of this length",
        // Visible structure that Word can't see is the worst case
        severity: fakes.length >= 2 ? "critical" : "warning",
        examples: fakes.map((p) => `“${clip(p.trimmed, 50)}”`),
      };
    },
  },
  {
    id: "heading-skips",
    category: "access",
    severity: "warning",
    points: 5,
    passTitle: "Heading levels in order",
    naTitle: "No headings to check",
    why: "Jumping from Heading 1 straight to Heading 3 breaks the outline screen readers and AI tools rely on, and leaves gaps in the table of contents.",
    fix: "Use heading levels in order: Heading 2 under Heading 1, Heading 3 under Heading 2.",
    applies: (f, c) => c.headings.length > 0,
    check: (f, c) => {
      const skips = [];
      let previous = 0;
      for (const p of c.headings) {
        if (p.outline > previous + 1) {
          skips.push(
            previous
              ? `“${clip(p.trimmed, 40)}” jumps from level ${previous} to ${p.outline}`
              : `“${clip(p.trimmed, 40)}” starts at level ${p.outline}, with no Heading 1 before it`,
          );
        }
        previous = p.outline;
      }
      // Even one skip breaks the outline, so it costs at least half the points
      return skips.length
        ? {
            title: `${plural(skips.length, "heading")} ${verb(skips.length, "skips", "skip")} a level`,
            scale: clamp01(0.5 + skips.length / 6),
            examples: skips,
          }
        : null;
    },
  },
  {
    id: "alt-text",
    category: "access",
    severity: "warning",
    points: 4,
    passTitle: "Images have alt text",
    naTitle: "No images",
    why: "Images without alternative text are invisible to screen readers and AI tools, and fail accessibility requirements for government and many corporate documents.",
    fix: "Right-click each image > View Alt Text, and describe it (or mark it as decorative).",
    applies: (f) => f.drawings.images > 0,
    check: (f) => {
      const { images, missingAlt } = f.drawings;
      if (!missingAlt.length) return null;
      return {
        title: `${missingAlt.length} of ${plural(images, "image")} ${verb(missingAlt.length, "has", "have")} no alt text`,
        scale: clamp01(missingAlt.length / images + 0.2),
        examples: missingAlt,
      };
    },
  },
  {
    id: "table-headers",
    category: "access",
    severity: "warning",
    points: 3,
    passTitle: "Tables have header rows",
    naTitle: "No data tables",
    why: "Tables without a marked header row don’t repeat it on new pages, and screen readers and AI tools can’t tell column headings from data. Making the first row bold or shaded doesn’t mark it as a header.",
    fix: "Select the first row and tick Table Layout > Repeat Header Rows.",
    // Any table with two or more rows and columns counts as a data table
    applies: (f, c) => c.dataTables.length > 0,
    check: (f, c) => {
      const missing = c.dataTables.filter((t) => !t.headerRow);
      if (!missing.length) return null;
      return {
        title: `${missing.length} of ${plural(c.dataTables.length, "table")} ${verb(missing.length, "has", "have")} no header row`,
        scale: clamp01(missing.length / c.dataTables.length),
      };
    },
  },
  {
    id: "symbol-text",
    category: "access",
    severity: "warning",
    points: 3,
    passTitle: "No words typed in symbol fonts",
    why: "Words typed in Wingdings, Symbol or similar fonts display as pictures. Screen readers, search and AI tools read the underlying letters, so what they read doesn’t match what people see.",
    fix: "Change the text to a normal font. For symbols, use Insert > Symbol or a bullet list style.",
    check: (f) => {
      const total = Array.from(f.runStats.symbolFonts.values()).reduce(
        (a, b) => a + b,
        0,
      );
      if (total < 5) return null;
      return {
        title: `${total} characters of text typed in a symbol font`,
        examples: f.runStats.symbolSamples,
      };
    },
  },
  {
    id: "text-boxes",
    category: "access",
    severity: "tip",
    points: 2,
    passTitle: "Text sits in the main flow",
    why: "Text in text boxes and floating shapes is often skipped by screen readers, read out of order by AI tools and doesn’t reflow on mobile.",
    fix: "Move body text out of text boxes into normal paragraphs, using styles for any shading or borders.",
    check: (f) =>
      f.drawings.textBoxWords >= 30
        ? {
            title: `${f.drawings.textBoxWords} words sit in ${plural(f.drawings.textBoxes, "text box", "text boxes")}`,
          }
        : null,
  },
  {
    id: "merged-cells",
    category: "access",
    severity: "tip",
    points: 1,
    passTitle: "Tables have simple structure",
    naTitle: "No tables",
    why: "Merged cells confuse screen readers and make tables hard for AI tools to extract accurately.",
    fix: "Simplify the table layout where you can, or add clear header rows.",
    applies: (f) => f.tables.length > 0,
    check: (f) => {
      const n = f.tables.filter((t) => t.merged && t.rows >= 3).length;
      return n >= 2
        ? { title: `${plural(n, "table")} with merged cells` }
        : null;
    },
  },
  {
    id: "language",
    category: "access",
    severity: "tip",
    points: 2,
    passTitle: "Proofing language is English (Australia)",
    why: "Word checks spelling against the proofing language. Set to US English, it flags Australian spelling like “colour” and lets US spellings through.",
    fix: "Set English (Australia) as the language in the Normal style and the default (Review > Language).",
    check: (f) => {
      const { styles, helpers } = f;
      const base =
        helpers.resolveStyle(styles, styles.defaultParaId, "lang") ||
        styles.defaults.lang;
      const usChars = f.runStats.langs.get("en-US") || 0;
      if (base && base !== "en-US" && usChars < 200) return null;
      if (!base) return { title: "No proofing language set" };
      return {
        title:
          base === "en-US"
            ? "Proofing language set to English (United States)"
            : "Some text is checked as US English",
      };
    },
  },
  {
    id: "low-contrast",
    category: "access",
    severity: "tip",
    points: 2,
    passTitle: "Text colours are easy to read",
    why: "Pale text colours don’t meet contrast guidelines and are hard to read in print and on screen.",
    fix: "Use darker theme colours for text (contrast of at least 4.5:1 against the page).",
    check: (f) => {
      const hits = f.runStats.lowContrast;
      if (!hits.length) return null;
      return {
        title: `${plural(hits.length, "piece")} of pale, hard-to-read text`,
        examples: hits.map((h) => `#${h.colour}: “${h.text}”`),
        swatches: true,
      };
    },
  },
  {
    id: "no-title",
    title: "No document title set",
    category: "access",
    severity: "tip",
    points: 2,
    for: "document",
    passTitle: "Document title is set",
    why: "The document title property is what PDF readers, screen readers and search tools show. Without a real title they show the file name or a meaningless default.",
    fix: "Add a descriptive title under File > Info > Properties.",
    check: (f) => {
      const title = f.props.title.trim();
      if (!title) return {};
      // "Document1", "Untitled" and similar defaults are as good as no title
      return GENERIC_TITLE.test(title)
        ? { title: `Document title is a meaningless default (“${title}”)` }
        : null;
    },
  },
];

// ─── Good to know (no score impact) ─────────────────────────────────────────

export const wordNotes = (f, c) => {
  const notes = [];
  const { extras, controls, settings, props } = f;

  if (extras.ribbon.present) {
    const tabs = extras.ribbon.tabs.length
      ? `: ${extras.ribbon.tabs.map((t) => `“${t}”`).join(", ")}`
      : "";
    notes.push(
      `Custom ribbon tab${tabs} with ${plural(extras.ribbon.controls, "control")}.`,
    );
  }
  if (extras.macros.present) {
    notes.push(
      `Contains macros${extras.macros.signed ? " (digitally signed)" : ""}${
        extras.macros.names.length
          ? `, ${plural(extras.macros.names.length, "assigned to a shortcut or button", "assigned to shortcuts or buttons")}`
          : ""
      }. Macros don’t run in Word for the web or on most mobile devices.`,
    );
  }
  if (extras.buildingBlocks.total) {
    const list = topEntries(extras.buildingBlocks.galleries)
      .map(([g, n]) => `${g.replace(/([a-z])([A-Z])/g, "$1 $2")} ${n}`)
      .join(", ");
    notes.push(
      `${plural(extras.buildingBlocks.total, "building block")} stored in the file (${list}).`,
    );
  }
  if (controls.total) {
    notes.push(
      `${plural(controls.total, "content control")}${controls.bound ? `, ${controls.bound} linked to document properties or data` : ""}.`,
    );
  }
  const automation = f.fields.filter((x) =>
    /^(DOCPROPERTY|DOCVARIABLE|MACROBUTTON|AUTOTEXT|FILLIN|ASK|IF|MERGEFIELD|STYLEREF)$/.test(
      x.code,
    ),
  );
  if (automation.length) {
    const codes = topEntries(
      automation.reduce(
        (m, x) => m.set(x.code, (m.get(x.code) || 0) + 1),
        new Map(),
      ),
    )
      .map(([code, n]) => `${code} ${n}`)
      .join(", ");
    notes.push(`${plural(automation.length, "automation field")} (${codes}).`);
  }
  // Headings numbered by a multilevel list linked to the heading styles:
  // the proper way to number headings, worth saying when it's done right
  if (
    c.headings.length &&
    c.headings.every((p) => p.numbered && !p.numDirect)
  ) {
    notes.push(
      "Headings are numbered automatically by a list linked to the heading styles.",
    );
  }
  if (settings.protection?.enforced) {
    notes.push(
      `Editing restrictions are on (${settings.protection.edit})${settings.protection.formatting ? " with formatting restrictions" : ""}. Formatting restrictions can stop add-ins and formatting tabs from working.`,
    );
  }
  if (settings.mailMerge)
    notes.push(
      "Set up as a mail merge document, which may ask for its data source when opened.",
    );
  if (extras.embeddedFonts)
    notes.push(
      `${plural(extras.embeddedFonts, "embedded font file")}, which adds to the file size.`,
    );
  if (!c.isTemplate && (props.creator || props.lastModifiedBy)) {
    notes.push(
      `Author “${props.creator || "unknown"}”, last saved by “${props.lastModifiedBy || "unknown"}”. Check these before sending externally.`,
    );
  }
  return notes;
};

// ─── File facts panel ───────────────────────────────────────────────────────

export const wordFacts = (f, c, fileSize) => {
  const typeLabel = {
    ".docx": "Word document (.docx)",
    ".dotx": "Word template (.dotx)",
    ".docm": "Macro-enabled document (.docm)",
    ".dotm": "Macro-enabled template (.dotm)",
  }[f.ext];
  const landscape = f.sections.filter((s) => s.landscape).length;
  const papers = Array.from(new Set(f.sections.map((s) => s.paper))).join(", ");
  const allStyles = Array.from(f.styles.byId.values());
  const fakes = c.fakeHeadings.length;
  const headerRows = c.dataTables.filter((t) => t.headerRow).length;

  return [
    ["File type", typeLabel],
    [
      "File size",
      fileSize < 1024 * 1024
        ? `${Math.max(1, Math.round(fileSize / 1024))} KB`
        : `${(fileSize / 1024 / 1024).toFixed(1)} MB`,
    ],
    ["Words", c.words.toLocaleString("en-AU")],
    ["Title", f.props.title || "Not set"],
    [
      "Styles",
      `${allStyles.length} defined, ${c.custom.length} custom, ${c.used.size} in use`,
    ],
    [
      "Headings",
      `${c.headings.length.toLocaleString("en-AU")}${fakes ? ` (plus ${plural(fakes, "line")} formatted to look like headings)` : ""}`,
    ],
    [
      "Hand-formatted paragraphs",
      `${c.hand.paras.length} of ${c.hand.textParas.length}`,
    ],
    [
      "Sections",
      `${f.sections.length} (${papers}${landscape ? `, ${landscape} landscape` : ""})`,
    ],
    ["List definitions", f.numbering.nums.size.toLocaleString("en-AU")],
    [
      "Tables",
      `${f.tables.length.toLocaleString("en-AU")}${c.dataTables.length ? ` (${headerRows} with a header row)` : ""}`,
    ],
    ["Images", f.drawings.images.toLocaleString("en-AU")],
    ["Fields", f.fields.length.toLocaleString("en-AU")],
    ["Content controls", f.controls.total.toLocaleString("en-AU")],
    [
      "Macros",
      f.extras.macros.present
        ? f.extras.macros.signed
          ? "Yes, signed"
          : "Yes, not signed"
        : "None",
    ],
    ["Custom ribbon", f.extras.ribbon.present ? "Yes" : "No"],
    ["Building blocks", f.extras.buildingBlocks.total.toLocaleString("en-AU")],
    [
      "Compatibility mode",
      f.settings.compatMode >= 15
        ? "No"
        : `Yes (${f.settings.compatMode || "not set"})`,
    ],
    ["Last saved in", f.props.application || "Unknown"],
  ];
};
