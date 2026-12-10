// app/services/microsoft-word/template-health-check/(scanner)/analyseWord.js
// Reads a Word file (.docx, .dotx, .docm, .dotm) and gathers plain "facts"
// about it: styles, numbering, layout, fields, content controls, macros and
// so on. This file never judges anything; wordRules.js turns the facts into
// findings and scores. Everything runs in the visitor's browser.

// Zip helpers and the error type the UI understands
import { ScanError } from "./readZip";
// DOMParser wrappers and namespace-aware lookups
import {
  NS,
  parseXml,
  dropFallbacks,
  wordTools,
  readRels,
  resolvePart,
  relsPathFor,
  anyNs,
  anyNsText,
} from "./xmlTools";

// Content types of the main part tell us what the file really is,
// whatever its extension says
const MAIN_TYPES = {
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml":
    {
      kind: "document",
      macroEnabled: false,
      ext: ".docx",
    },
  "application/vnd.openxmlformats-officedocument.wordprocessingml.template.main+xml":
    {
      kind: "template",
      macroEnabled: false,
      ext: ".dotx",
    },
  "application/vnd.ms-word.document.macroEnabled.main+xml": {
    kind: "document",
    macroEnabled: true,
    ext: ".docm",
  },
  "application/vnd.ms-word.template.macroEnabledTemplate.main+xml": {
    kind: "template",
    macroEnabled: true,
    ext: ".dotm",
  },
};

// Symbol and dingbat fonts used for bullets, not for body text
const SYMBOL_FONTS =
  /^(symbol|wingdings( 2| 3)?|webdings|marlett|mt extra|segoe ui symbol)$/i;

// Gives the browser a moment to repaint the progress list between stages
const breathe = () => new Promise((resolve) => setTimeout(resolve, 0));

// Shortens text for examples shown to the visitor
export const clip = (text, max = 70) => {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
};

// ─── Package ────────────────────────────────────────────────────────────────

// Finds the main document part and works out the file type
const readPackage = async (zip) => {
  const types = parseXml(await zip.readText("[Content_Types].xml"));
  const rootRels = readRels(parseXml(await zip.readText("_rels/.rels")));
  if (!types) throw new ScanError("corrupt");

  const main = Array.from(rootRels.values()).find((r) =>
    r.type.endsWith("/officeDocument"),
  );
  const mainPart = main ? resolvePart("", main.target) : "word/document.xml";

  // Look up the main part's content type in [Content_Types].xml
  const override = Array.from(types.getElementsByTagName("Override")).find(
    (o) =>
      (o.getAttribute("PartName") || "").replace(/^\//, "").toLowerCase() ===
      mainPart.toLowerCase(),
  );
  const contentType = override?.getAttribute("ContentType") || "";
  const info = MAIN_TYPES[contentType];

  // Excel and PowerPoint files are zips too: catch them politely
  if (!info)
    throw new ScanError(
      /spreadsheet|presentation/.test(contentType) ? "not-word" : "corrupt",
    );

  const customUi = Array.from(rootRels.values()).filter((r) =>
    /ui\/extensibility|customui/i.test(r.type),
  );
  return {
    ...info,
    mainPart,
    customUiParts: customUi.map((r) => resolvePart("", r.target)),
  };
};

// Loads the main part's related parts (styles, headers and so on)
const readRelatedParts = async (zip, mainPart) => {
  const rels = readRels(parseXml(await zip.readText(relsPathFor(mainPart))));
  const byType = (suffix) =>
    Array.from(rels.values())
      .filter(
        (r) =>
          !r.external && r.type.toLowerCase().endsWith(suffix.toLowerCase()),
      )
      .map((r) => resolvePart(mainPart, r.target));

  const load = async (part) => {
    const doc = parseXml(await zip.readText(part));
    dropFallbacks(doc);
    return doc;
  };
  const loadFirst = async (suffix) => {
    const [part] = byType(suffix);
    return part ? { part, doc: await load(part) } : { part: null, doc: null };
  };

  const headers = await Promise.all(byType("/header").map(load));
  const footers = await Promise.all(byType("/footer").map(load));

  return {
    rels,
    styles: (await loadFirst("/styles")).doc,
    numbering: (await loadFirst("/numbering")).doc,
    settings: await loadFirst("/settings"),
    theme: (await loadFirst("/theme")).doc,
    footnotes: (await loadFirst("/footnotes")).doc,
    endnotes: (await loadFirst("/endnotes")).doc,
    comments: (await loadFirst("/comments")).doc,
    glossary: (await loadFirst("/glossaryDocument")).doc,
    vbaPart: byType("/vbaProject")[0] || null,
    headers: headers.filter(Boolean),
    footers: footers.filter(Boolean),
  };
};

// ─── Styles ─────────────────────────────────────────────────────────────────

// Reads the run fonts on an rPr element. Returns null when no Latin font is
// set (an rFonts that only names an East Asian or complex-script font
// shouldn't stop the style chain from being followed).
const readFonts = (t, rPr) => {
  const el = t.child(rPr, "rFonts");
  if (!el) return null;
  const ascii = t.attr(el, "ascii") || t.attr(el, "hAnsi");
  const theme = t.attr(el, "asciiTheme") || t.attr(el, "hAnsiTheme");
  return ascii || theme ? { ascii, theme } : null;
};

// Reads every style definition plus document defaults and theme fonts
const readStyles = (stylesDoc, themeDoc) => {
  const t = wordTools(stylesDoc);
  const byId = new Map();
  let defaultParaId = null;

  for (const el of t.all(stylesDoc, "style")) {
    const id = t.attr(el, "styleId");
    if (!id) continue;
    const pPr = t.child(el, "pPr");
    const rPr = t.child(el, "rPr");
    const numPr = t.child(pPr, "numPr");
    const displayName = t.val(el, "name") || id;
    const style = {
      id,
      type: t.attr(el, "type") || "paragraph",
      displayName,
      name: displayName.toLowerCase(),
      custom: ["1", "true", "on"].includes(t.attr(el, "customStyle") || ""),
      isDefault: ["1", "true", "on"].includes(t.attr(el, "default") || ""),
      basedOn: t.val(el, "basedOn"),
      link: t.val(el, "link"),
      quick: t.isOn(el, "qFormat"),
      hidden: t.isOn(el, "hidden") || t.isOn(el, "semiHidden"),
      outline: t.val(pPr, "outlineLvl"),
      numId: t.val(numPr, "numId"),
      ilvl: t.val(numPr, "ilvl"),
      fonts: readFonts(t, rPr),
      size: t.val(rPr, "sz"),
      color: t.val(rPr, "color"),
      themeColor: t.attr(t.child(rPr, "color"), "themeColor"),
      bold: t.child(rPr, "b") ? t.isOn(rPr, "b") : null,
      lang: t.val(rPr, "lang"),
      hasStyleRevision:
        t.all(el, "rPrChange").length + t.all(el, "pPrChange").length > 0,
    };
    byId.set(id, style);
    if (style.type === "paragraph" && style.isDefault) defaultParaId = id;
  }

  // Document defaults sit under w:docDefaults
  const defaults = t.path(
    t.all(stylesDoc, "docDefaults")[0],
    "rPrDefault",
    "rPr",
  );
  // Theme fonts are what "+Body" and "+Headings" point to
  const themeFont = (local) =>
    themeDoc
      ?.getElementsByTagNameNS(NS.a, local)[0]
      ?.getElementsByTagNameNS(NS.a, "latin")[0]
      ?.getAttribute("typeface") || null;

  return {
    byId,
    defaultParaId: defaultParaId || (byId.has("Normal") ? "Normal" : null),
    defaults: {
      fonts: readFonts(t, defaults),
      size: t.val(defaults, "sz"),
      lang: t.val(defaults, "lang"),
    },
    theme: { major: themeFont("majorFont"), minor: themeFont("minorFont") },
  };
};

// Follows basedOn links until a style defines `key`
const resolveStyle = (styles, id, key) => {
  let style = styles.byId.get(id);
  for (let depth = 0; style && depth < 25; depth++) {
    if (style[key] !== null && style[key] !== undefined) return style[key];
    style = styles.byId.get(style.basedOn);
  }
  return null;
};

// Heading level (1–9) of a paragraph style, or 0 for body text
const styleOutline = (styles, id) => {
  const style = styles.byId.get(id);
  if (!style) return 0;
  const builtIn = style.name.match(/^heading ([1-9])$/);
  if (builtIn) return Number(builtIn[1]);
  const lvl = resolveStyle(styles, id, "outline");
  return lvl !== null && Number(lvl) < 9 ? Number(lvl) + 1 : 0;
};

// The real font name a fonts object points to (theme fonts resolved)
const fontName = (styles, fonts) => {
  if (!fonts) return null;
  if (fonts.ascii) return fonts.ascii;
  if (fonts.theme)
    return fonts.theme.startsWith("major")
      ? styles.theme.major
      : styles.theme.minor;
  return null;
};

// ─── Numbering ──────────────────────────────────────────────────────────────

const readNumbering = (numberingDoc) => {
  const t = wordTools(numberingDoc);
  const abstracts = new Map();

  for (const el of t.all(numberingDoc, "abstractNum")) {
    const levels = new Map();
    for (const lvl of t.all(el, "lvl")) {
      levels.set(t.attr(lvl, "ilvl") || "0", {
        format: t.val(lvl, "numFmt") || "decimal",
        text: t.val(lvl, "lvlText") || "",
        font: readFonts(t, t.child(lvl, "rPr"))?.ascii || "",
      });
    }
    abstracts.set(t.attr(el, "abstractNumId"), {
      levels,
      styleLink: t.val(el, "styleLink") || t.val(el, "numStyleLink"),
    });
  }

  const nums = new Map();
  let restartOverrides = 0;
  for (const el of t.all(numberingDoc, "num")) {
    const overrides = t.all(el, "startOverride").length;
    restartOverrides += overrides ? 1 : 0;
    nums.set(t.attr(el, "numId"), {
      abstractId: t.val(el, "abstractNumId"),
      overrides,
    });
  }

  return { abstracts, nums, restartOverrides };
};

// ─── Paragraphs and runs ────────────────────────────────────────────────────

// Context from the paragraph's ancestors: table, text box, placeholder
const paragraphContext = (t, p) => {
  const ctx = { inTable: false, inTextBox: false, inPlaceholder: false };
  for (let n = p.parentNode; n && n.localName !== "body"; n = n.parentNode) {
    if (t.is(n, "tc")) ctx.inTable = true;
    else if (n.localName === "txbxContent" || n.localName === "textbox")
      ctx.inTextBox = true;
    else if (t.is(n, "sdt") && t.child(t.child(n, "sdtPr"), "showingPlcHdr"))
      ctx.inPlaceholder = true;
  }
  return ctx;
};

// Empty run totals that readParagraphs fills in
const emptyRunStats = () => ({
  chars: 0,
  directChars: 0, // characters whose font, size, colour, highlight or caps differ from their style
  boldChars: 0, // characters made bold by hand rather than by a style
  fonts: new Map(), // font name set on runs → characters typed in it
  handFonts: new Map(), // font set by hand that differs from the paragraph style's font → characters
  symbolFonts: new Map(), // real words typed in Wingdings, Symbol and similar → characters
  symbolSamples: [],
  colours: new Map(), // hand-picked hex colour → characters
  sizes: new Map(), // half-point size → characters
  hiddenChars: 0,
  hiddenSamples: [],
  langs: new Map(), // proofing language set directly on runs → characters
  lowContrast: [],
  usedCharStyles: new Set(),
});

// Relative luminance and contrast against white (WCAG formula)
const contrastOnWhite = (hex) => {
  if (!/^[0-9a-f]{6}$/i.test(hex || "")) return { ratio: 21, lum: 0 };
  const channel = (i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const lum = 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
  return { ratio: 1.05 / (lum + 0.05), lum };
};

// Adds characters to a Map tally
const tally = (map, key, n) => map.set(key, (map.get(key) || 0) + n);

// Reads one run's text and direct formatting into the paragraph record.
// Formatting is worked out in three layers, as Word does: the paragraph
// style, then any character style on the run, then formatting set by hand on
// the run itself. Only the last layer counts as hand formatting, and only
// when it actually changes what the style would show.
const readRun = (t, r, rec, stats, styles, inPlaceholder) => {
  const rPr = t.child(r, "rPr");
  const rStyle = t.val(rPr, "rStyle");
  if (rStyle) stats.usedCharStyles.add(rStyle);

  let text = "";
  for (let c = r.firstElementChild; c; c = c.nextElementSibling) {
    if (c.namespaceURI !== t.W) {
      // mc:AlternateContent (Choice only, after dropFallbacks) holds drawings
      if (c.localName === "AlternateContent") rec.hasDrawing = true;
      continue;
    }
    switch (c.localName) {
      case "t":
        text += c.textContent;
        rec.tabRun = c.textContent.trim() ? 0 : rec.tabRun;
        break;
      case "tab":
        text += "\t";
        rec.tabRun += 1;
        rec.maxTabRun = Math.max(rec.maxTabRun, rec.tabRun);
        break;
      case "br":
      case "cr":
        if (t.attr(c, "type") === "page") rec.pageBreaks += 1;
        else text += "\n";
        break;
      case "noBreakHyphen":
        text += "-";
        break;
      case "drawing":
      case "pict":
      case "object":
        rec.hasDrawing = true;
        break;
      case "instrText":
        rec.instr += c.textContent;
        break;
      case "fldChar":
        rec.hasField = true;
        break;
      default:
        break;
    }
  }

  rec.text += text;
  // Text the author typed, as opposed to a content control's placeholder
  if (!inPlaceholder) rec.ownText += text;
  const chars = text.replace(/\s/g, "").length;
  if (!chars || inPlaceholder) return;

  // Bold: set by hand wins, then a character style, then the paragraph style
  const directBold = t.child(rPr, "b") ? t.isOn(rPr, "b") : null;
  const charBold = rStyle ? resolveStyle(styles, rStyle, "bold") : null;
  const bold = directBold ?? charBold ?? rec.styleBold;
  if (!bold) rec.allBold = false;

  // Size actually shown: set by hand, or the paragraph style's
  const size = t.val(rPr, "sz");
  rec.maxSize = Math.max(rec.maxSize, size ? Number(size) : rec.styleSize);
  const caps = t.isOn(rPr, "caps") || t.isOn(rPr, "smallCaps");
  if (!caps) rec.capsFormat = false;

  // Table of contents lines carry their own formatting: leave them out
  if (rec.isTocEntry) return;
  stats.chars += chars;
  rec.textChars += chars;

  // Fonts set on the run, with theme fonts (+Body, +Headings) resolved.
  // Word often repeats the style's own font or size on runs; that's harmless,
  // so only a font or size that differs from the paragraph style counts.
  const font = fontName(styles, readFonts(t, rPr));
  const symbol = Boolean(font && SYMBOL_FONTS.test(font));
  const foreignFont = Boolean(
    font && font.toLowerCase() !== (rec.styleFont || "").toLowerCase(),
  );
  const sizeChanged = Boolean(size && Number(size) !== rec.styleSize);
  // Colours picked by hand (theme colours follow the brand, so they don't count)
  const colourEl = t.child(rPr, "color");
  const colour = t.attr(colourEl, "val");
  const handColour =
    colour && colour !== "auto" && !t.attr(colourEl, "themeColor")
      ? colour.toUpperCase()
      : null;
  const highlight =
    t.child(rPr, "highlight") && t.val(rPr, "highlight") !== "none";

  // What was changed by hand, kept for the report's examples
  const changes = [];
  if (foreignFont) changes.push(font);
  if (sizeChanged) changes.push(`${Number(size) / 2} pt`);
  if (handColour) changes.push(`#${handColour}`);
  if (highlight) changes.push("highlighted");
  if (caps) changes.push("caps");
  if (changes.length) {
    stats.directChars += chars;
    rec.directChars += chars;
    changes.forEach((change) => rec.handChanges.add(change));
  }
  // Bold switched on by hand when neither style makes the text bold
  if (directBold && !charBold && !rec.styleBold) {
    stats.boldChars += chars;
    rec.boldChars += chars;
  }

  if (font && !symbol) tally(stats.fonts, font, chars);
  if (foreignFont && !symbol) tally(stats.handFonts, font, chars);
  // Characters still shown in the paragraph style's own font
  if (!foreignFont) rec.styleFontChars += chars;
  // Words typed in a dingbat font show as symbols. Single characters are
  // usually typed bullets, so only runs of three or more count.
  if (symbol && chars >= 3) {
    tally(stats.symbolFonts, font, chars);
    if (stats.symbolSamples.length < 5)
      stats.symbolSamples.push(`${font}: “${clip(text, 40)}”`);
  }
  if (handColour) tally(stats.colours, handColour, chars);
  if (size) tally(stats.sizes, size, chars);

  // Pale colours that are hard to read on a white page (white text is
  // usually deliberate, on a shaded cell or cover image, so it's skipped)
  if (handColour && !rec.ctx.inTable && !rec.ctx.inTextBox) {
    const { ratio, lum } = contrastOnWhite(handColour);
    if (ratio < 3 && lum < 0.85 && stats.lowContrast.length < 50) {
      stats.lowContrast.push({ colour: handColour, text: clip(text, 40) });
    }
  }

  if (t.isOn(rPr, "vanish")) {
    stats.hiddenChars += chars;
    if (stats.hiddenSamples.length < 5)
      stats.hiddenSamples.push(clip(text, 50));
  }

  const lang = t.val(rPr, "lang");
  if (lang) tally(stats.langs, lang, chars);
};

// Walks a paragraph's own content, skipping text boxes (their paragraphs are
// visited separately) and deleted tracked changes
const walkOwn = (t, node, rec, stats, styles, inPlaceholder) => {
  for (let c = node.firstElementChild; c; c = c.nextElementSibling) {
    if (c.namespaceURI === t.W) {
      if (["pPr", "del", "moveFrom", "rPr"].includes(c.localName)) continue;
      if (c.localName === "r") {
        readRun(t, c, rec, stats, styles, inPlaceholder);
        continue;
      }
      if (c.localName === "fldSimple") {
        rec.hasField = true;
        rec.instr += ` ${t.attr(c, "instr") || ""}`;
      }
      if (c.localName === "sdt") {
        const showing = Boolean(t.child(t.child(c, "sdtPr"), "showingPlcHdr"));
        walkOwn(t, c, rec, stats, styles, inPlaceholder || showing);
        continue;
      }
    }
    if (c.localName === "txbxContent") continue;
    walkOwn(t, c, rec, stats, styles, inPlaceholder);
  }
};

// Reads every paragraph of a part into simple records
const readParagraphs = (doc, styles, numbering, stats) => {
  const t = wordTools(doc);
  const body = t.all(doc, "body")[0] || doc.documentElement;
  const records = [];

  t.all(body, "p").forEach((p, index) => {
    const pPr = t.child(p, "pPr");
    const styleId = t.val(pPr, "pStyle") || styles.defaultParaId;
    const style = styles.byId.get(styleId);
    const ctx = paragraphContext(t, p);

    // Numbering applied directly beats numbering from the style;
    // numId 0 switches numbering off
    const numPr = t.child(pPr, "numPr");
    const directNum = t.val(numPr, "numId");
    const styleNum = resolveStyle(styles, styleId, "numId");
    const numId = directNum ?? styleNum;
    const numbered = Boolean(
      numId && numId !== "0" && numbering.nums.has(numId),
    );
    const ilvl =
      t.val(numPr, "ilvl") ?? resolveStyle(styles, styleId, "ilvl") ?? "0";

    // Outline level set on the paragraph itself overrides the style's
    const directOutline = t.val(pPr, "outlineLvl");
    const outline =
      directOutline !== null
        ? Number(directOutline) < 9
          ? Number(directOutline) + 1
          : 0
        : styleOutline(styles, styleId);

    const rec = {
      index,
      styleId,
      styleName: style?.displayName || styleId || "Normal",
      styleLower: style?.name || "normal",
      // What the paragraph style gives its text, so run formatting can be
      // compared against it (falls back to the document defaults)
      styleFont: fontName(
        styles,
        resolveStyle(styles, styleId, "fonts") || styles.defaults.fonts,
      ),
      styleSize: Number(
        resolveStyle(styles, styleId, "size") || styles.defaults.size || 22,
      ),
      styleBold: Boolean(resolveStyle(styles, styleId, "bold")),
      ctx,
      outline,
      numbered,
      numId,
      ilvl,
      numDirect: numbered && Boolean(directNum) && !styleNum,
      isTocEntry:
        /^toc [1-9]$|^table of figures$|^index [1-9]$|^table of authorities$/.test(
          style?.name || "",
        ),
      text: "",
      ownText: "",
      instr: "",
      hasDrawing: false,
      hasField: false,
      pageBreaks: 0,
      allBold: true,
      capsFormat: true,
      maxSize: 0,
      textChars: 0, // characters counted for the hand-formatting check
      directChars: 0, // of those, characters with font, size or colour changed by hand
      boldChars: 0, // of those, characters made bold by hand
      styleFontChars: 0, // of those, characters shown in the style's own font
      handChanges: new Set(), // what was changed by hand, eg "Arial", "16 pt"
      tabRun: 0,
      maxTabRun: 0,
      hasSectPr: Boolean(t.child(pPr, "sectPr")),
    };
    walkOwn(t, p, rec, stats, styles, ctx.inPlaceholder);

    rec.text = rec.text.replace(/\n/g, " ");
    rec.trimmed = rec.text.trim();
    rec.words = rec.trimmed ? rec.trimmed.split(/\s+/).length : 0;
    rec.hasSeq = /\bSEQ\b/i.test(rec.instr);
    rec.isEmpty =
      !rec.trimmed &&
      !rec.hasDrawing &&
      !rec.hasField &&
      !rec.pageBreaks &&
      !rec.hasSectPr;
    // Paragraphs with no text never set these, so don't leave them "true"
    if (!rec.trimmed) {
      rec.allBold = false;
      rec.capsFormat = false;
    }
    records.push(rec);
  });

  return records;
};

// ─── Fields and bookmarks ───────────────────────────────────────────────────

// Collects every field (complex and simple) in document order, with its
// instruction and the result text Word last displayed
const collectFields = (doc, out) => {
  if (!doc) return;
  const t = wordTools(doc);
  const walker = doc.createTreeWalker(
    doc.documentElement,
    NodeFilter.SHOW_ELEMENT,
  );
  const stack = [];
  const finish = (field) => {
    const instr = field.instr.trim();
    out.push({
      code: (instr.split(/\s+/)[0] || "").toUpperCase(),
      instr,
      result: field.result.trim(),
    });
  };

  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n.namespaceURI !== t.W) continue;
    const top = stack[stack.length - 1];
    if (n.localName === "fldChar") {
      const type = t.attr(n, "fldCharType");
      if (type === "begin")
        stack.push({ instr: "", result: "", phase: "instr" });
      else if (type === "separate" && top) top.phase = "result";
      else if (type === "end" && top) finish(stack.pop());
    } else if (n.localName === "instrText" && top?.phase === "instr") {
      top.instr += n.textContent;
    } else if (n.localName === "t") {
      for (const field of stack)
        if (field.phase === "result") field.result += n.textContent;
    } else if (n.localName === "fldSimple") {
      finish({ instr: t.attr(n, "instr") || "", result: n.textContent });
    }
  }
};

// Bookmark names, and internal hyperlinks that point at bookmarks
const collectBookmarks = (docs) => {
  const names = new Set();
  const anchors = [];
  for (const doc of docs) {
    if (!doc) continue;
    const t = wordTools(doc);
    for (const el of t.all(doc, "bookmarkStart")) names.add(t.attr(el, "name"));
    for (const el of t.all(doc, "hyperlink")) {
      const anchor = t.attr(el, "anchor");
      if (anchor && anchor !== "_top")
        anchors.push({ anchor, text: clip(el.textContent, 50) });
    }
  }
  return { names, anchors };
};

// ─── Layout ─────────────────────────────────────────────────────────────────

// Names common paper sizes from twips (1/1440 inch)
const paperName = (w, h) => {
  const [short, long] = [Math.min(w, h), Math.max(w, h)];
  const near = (a, b) => Math.abs(a - b) < 60;
  if (near(short, 11906) && near(long, 16838)) return "A4";
  if (near(short, 16838) && near(long, 23811)) return "A3";
  if (near(short, 8391) && near(long, 11906)) return "A5";
  if (near(short, 12240) && near(long, 15840)) return "US Letter";
  if (near(short, 12240) && near(long, 20160)) return "US Legal";
  return "Custom";
};

const toCm = (twips) => (Number(twips || 0) / 566.93).toFixed(2);

const readSections = (doc) => {
  const t = wordTools(doc);
  return t
    .all(doc, "sectPr")
    .filter((s) => s.parentNode?.localName !== "sectPrChange")
    .map((s, index) => {
      const size = t.child(s, "pgSz");
      const margin = t.child(s, "pgMar");
      const w = Number(t.attr(size, "w") || 11906);
      const h = Number(t.attr(size, "h") || 16838);
      const orient = t.attr(size, "orient") || "portrait";
      const pageNum = t.child(s, "pgNumType");
      return {
        index,
        w,
        h,
        orient,
        landscape: w > h,
        orientMismatch: (orient === "landscape") !== w > h,
        paper: paperName(w, h),
        margins: ["top", "right", "bottom", "left"]
          .map((side) => toCm(t.attr(margin, side)))
          .join(" / "),
        pageStart: t.attr(pageNum, "start"),
        pageFormat: t.attr(pageNum, "fmt") || "decimal",
      };
    });
};

const readTables = (doc, styles) => {
  const t = wordTools(doc);
  const ownRows = (tbl) =>
    Array.from(tbl.children).filter((c) => t.is(c, "tr"));
  const ownCells = (tr) => Array.from(tr.children).filter((c) => t.is(c, "tc"));

  return t.all(doc, "tbl").map((tbl) => {
    let nested = false;
    for (let n = tbl.parentNode; n; n = n.parentNode)
      if (t.is(n, "tc")) nested = true;

    const rows = ownRows(tbl);
    const cells = rows.flatMap(ownCells);
    const styleId = t.path(tbl, "tblPr", "tblStyle")
      ? t.val(t.child(tbl, "tblPr"), "tblStyle")
      : null;
    const fill = (tc) => t.attr(t.path(tc, "tcPr", "shd"), "fill");
    const gridCols = t.all(t.child(tbl, "tblGrid"), "gridCol").length;

    return {
      nested,
      rows: rows.length,
      // The grid can be missing in files from other apps: fall back to the widest row
      cols: Math.max(gridCols, ...rows.map((tr) => ownCells(tr).length), 0),
      styleName: styles.byId.get(styleId)?.name || "",
      // Only "Repeat Header Rows" (w:tblHeader, switched on) marks a real
      // header row. Bold or shaded first rows are just formatting, and
      // <w:tblHeader w:val="0"/> means it's been switched off.
      headerRow: Boolean(
        rows[0] && t.isOn(t.child(rows[0], "trPr"), "tblHeader"),
      ),
      merged: cells.some(
        (tc) =>
          Number(t.val(t.child(tc, "tcPr"), "gridSpan") || 1) > 1 ||
          t.path(tc, "tcPr", "vMerge"),
      ),
      shadedCells: cells.filter((tc) => {
        const f = (fill(tc) || "auto").toUpperCase();
        return f !== "AUTO" && f !== "FFFFFF";
      }).length,
    };
  });
};

// Images, charts and text boxes in the body
const readDrawings = (doc) => {
  const out = {
    images: 0,
    missingAlt: [],
    decorative: 0,
    floating: 0,
    textBoxes: 0,
    textBoxWords: 0,
  };
  if (!doc) return out;

  const drawings = [
    ...Array.from(doc.getElementsByTagNameNS(NS.wp, "inline")),
    ...Array.from(doc.getElementsByTagNameNS(NS.wp, "anchor")),
  ];
  for (const d of drawings) {
    const uri = anyNs(d, "graphicData")?.getAttribute("uri") || "";
    const docPr = d.getElementsByTagNameNS(NS.wp, "docPr")[0];
    if (/picture|chart|diagram/.test(uri)) {
      out.images += 1;
      if (d.localName === "anchor") out.floating += 1;
      const decorative = ["1", "true"].includes(
        anyNs(docPr, "decorative")?.getAttribute("val") || "",
      );
      if (decorative) out.decorative += 1;
      else if (
        !docPr?.getAttribute("descr")?.trim() &&
        !docPr?.getAttribute("title")?.trim()
      ) {
        out.missingAlt.push(docPr?.getAttribute("name") || "Image");
      }
    }
    const box = d.getElementsByTagNameNS(NS.wps, "txbx")[0];
    if (box) {
      out.textBoxes += 1;
      out.textBoxWords += box.textContent
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;
    }
  }

  // Legacy VML shapes (older files)
  for (const shape of Array.from(doc.getElementsByTagNameNS(NS.v, "shape"))) {
    if (shape.getElementsByTagNameNS(NS.v, "imagedata").length) {
      out.images += 1;
      if (!shape.getAttribute("alt")?.trim())
        out.missingAlt.push(shape.getAttribute("id") || "Image");
    }
    const box = shape.getElementsByTagNameNS(NS.v, "textbox")[0];
    if (box) {
      out.textBoxes += 1;
      out.textBoxWords += box.textContent
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;
    }
  }
  return out;
};

// ─── Content controls and revisions ─────────────────────────────────────────

// Content control types Word knows, in priority order
const CONTROL_TYPES = [
  "dropDownList",
  "comboBox",
  "date",
  "picture",
  "checkbox",
  "repeatingSection",
  "docPartList",
  "group",
  "citation",
  "bibliography",
  "equation",
  "text",
];

const readContentControls = (docs) => {
  const out = {
    total: 0,
    untitled: 0,
    placeholders: [],
    bound: 0,
    types: new Map(),
  };
  for (const doc of docs) {
    if (!doc) continue;
    const t = wordTools(doc);
    for (const sdt of t.all(doc, "sdt")) {
      const pr = t.child(sdt, "sdtPr");
      // Built-in galleries (TOC wrapper, cover pages, page numbers) aren't
      // really content controls from the user's point of view
      if (t.child(pr, "docPartObj")) continue;
      out.total += 1;
      if (!t.val(pr, "alias") && !t.val(pr, "tag")) out.untitled += 1;
      if (t.child(pr, "dataBinding")) out.bound += 1;
      if (t.child(pr, "showingPlcHdr")) {
        const text = clip(t.child(sdt, "sdtContent")?.textContent || "", 50);
        out.placeholders.push(
          t.val(pr, "alias") ? `${t.val(pr, "alias")}: “${text}”` : `“${text}”`,
        );
      }
      const type =
        CONTROL_TYPES.find(
          (name) =>
            pr && Array.from(pr.children).some((c) => c.localName === name),
        ) || "richText";
      out.types.set(type, (out.types.get(type) || 0) + 1);
    }
  }
  return out;
};

const REVISION_TAGS = [
  "ins",
  "del",
  "moveFrom",
  "moveTo",
  "rPrChange",
  "pPrChange",
  "sectPrChange",
  "tblPrChange",
  "trPrChange",
  "tcPrChange",
  "numberingChange",
];

const countRevisions = (docs) =>
  docs.reduce((sum, doc) => {
    if (!doc) return sum;
    const t = wordTools(doc);
    return (
      sum + REVISION_TAGS.reduce((n, tag) => n + t.all(doc, tag).length, 0)
    );
  }, 0);

// ─── Settings, package extras and properties ────────────────────────────────

const readSettings = async (zip, settings) => {
  const out = {
    attachedTemplate: null,
    linkStyles: false,
    trackChanges: false,
    protection: null,
    compatMode: null,
    rsids: 0,
    hidesProofing: false,
    mailMerge: false,
    embedFonts: false,
  };
  const { part, doc } = settings;
  if (!doc) return out;
  const t = wordTools(doc);
  const root = doc.documentElement;

  const attached = t.child(root, "attachedTemplate");
  if (attached) {
    const rels = readRels(parseXml(await zip.readText(relsPathFor(part))));
    const target = rels.get(attached.getAttributeNS(NS.r, "id"))?.target || "";
    try {
      out.attachedTemplate = decodeURIComponent(target);
    } catch {
      out.attachedTemplate = target;
    }
  }

  out.linkStyles = t.isOn(root, "linkStyles");
  out.trackChanges = t.isOn(root, "trackRevisions");
  out.hidesProofing =
    t.isOn(root, "hideSpellingErrors") || t.isOn(root, "hideGrammaticalErrors");
  out.mailMerge = Boolean(t.child(root, "mailMerge"));
  out.embedFonts = t.isOn(root, "embedTrueTypeFonts");
  out.rsids = t.all(t.child(root, "rsids"), "rsid").length;

  const protection = t.child(root, "documentProtection");
  if (protection) {
    out.protection = {
      edit: t.attr(protection, "edit") || "none",
      formatting: ["1", "true", "on"].includes(
        t.attr(protection, "formatting") || "",
      ),
      enforced: ["1", "true", "on"].includes(
        t.attr(protection, "enforcement") || "",
      ),
    };
  }

  // The real Compatibility Mode switch: w:compat/w:compatSetting named
  // "compatibilityMode" in word/settings.xml (15 = current Word). The app
  // that saved the file plays no part.
  const compat = t
    .all(root, "compatSetting")
    .find((el) => t.attr(el, "name") === "compatibilityMode");
  out.compatMode = compat ? Number(t.attr(compat, "val")) : null;
  return out;
};

// Macros, custom ribbon, Quick Parts, media, fonts and other package parts
const readExtras = async (zip, related, customUiParts) => {
  const entries = zip.list();
  const names = entries.map((e) => e.name.toLowerCase());

  // Macros: signed projects carry a signature part next to vbaProject.bin
  const macros = {
    present: Boolean(related.vbaPart),
    signed: names.some((n) => /vbaprojectsignature(agile|v3)?\.bin$/.test(n)),
    names: [],
  };
  // vbaData.xml lists macros wired to keyboard shortcuts or toolbar buttons
  const vbaData = parseXml(await zip.readText("word/vbaData.xml"));
  if (vbaData) {
    macros.names = Array.from(vbaData.getElementsByTagNameNS("*", "mcd"))
      .map(
        (el) =>
          el.getAttributeNS?.(
            "http://schemas.microsoft.com/office/word/2006/wordml",
            "macroName",
          ) || el.getAttribute("wne:macroName"),
      )
      .filter(Boolean);
  }

  // Custom ribbon tabs (like our Formatting Tab)
  const ribbon = { present: false, tabs: [], controls: 0 };
  for (const part of customUiParts) {
    const ui = parseXml(await zip.readText(part));
    if (!ui) continue;
    ribbon.present = true;
    ribbon.tabs.push(
      ...Array.from(ui.getElementsByTagNameNS("*", "tab"))
        .map((tab) => tab.getAttribute("label"))
        .filter(Boolean),
    );
    ribbon.controls += [
      "button",
      "toggleButton",
      "splitButton",
      "menu",
      "gallery",
      "dropDown",
      "comboBox",
      "checkBox",
    ].reduce((n, local) => n + ui.getElementsByTagNameNS("*", local).length, 0);
  }

  // Building blocks (Quick Parts, AutoText, cover pages) live in the glossary
  const buildingBlocks = { total: 0, galleries: new Map() };
  if (related.glossary) {
    const t = wordTools(related.glossary);
    for (const part of t.all(related.glossary, "docPart")) {
      const gallery =
        t.val(t.path(part, "docPartPr", "category"), "gallery") || "Other";
      if (gallery === "placeholder") continue; // content control placeholders
      buildingBlocks.total += 1;
      buildingBlocks.galleries.set(
        gallery,
        (buildingBlocks.galleries.get(gallery) || 0) + 1,
      );
    }
  }

  const media = entries.filter((e) => /^word\/media\//i.test(e.name));
  return {
    macros,
    ribbon,
    buildingBlocks,
    activeX: names.filter((n) => /^word\/activex\/activex\d*\.xml$/.test(n))
      .length,
    oleObjects: names.filter((n) =>
      /^word\/embeddings\/oleobject\d*\.bin$/.test(n),
    ).length,
    embeddedFonts: names.filter((n) => /^word\/fonts\/.*\.odttf$/.test(n))
      .length,
    customXml: names.filter((n) => /^customxml\/item\d+\.xml$/.test(n)).length,
    media: {
      count: media.length,
      bytes: media.reduce((sum, e) => sum + e.size, 0),
      large: media
        .filter((e) => e.size > 1024 * 1024)
        .map((e) => ({ name: e.name.split("/").pop(), size: e.size })),
      uncompressed: media
        .filter((e) => /\.(bmp|tiff?)$/i.test(e.name))
        .map((e) => e.name.split("/").pop()),
    },
  };
};

const readProps = async (zip) => {
  const core = parseXml(await zip.readText("docProps/core.xml"));
  const app = parseXml(await zip.readText("docProps/app.xml"));
  return {
    title: anyNsText(core, "title"),
    creator: anyNsText(core, "creator"),
    lastModifiedBy: anyNsText(core, "lastModifiedBy"),
    company: anyNsText(app, "Company"),
    template: anyNsText(app, "Template"),
    application: anyNsText(app, "Application"),
    pages: Number(anyNsText(app, "Pages")) || null,
  };
};

// External links that can break when files move (linked images, OLE links,
// INCLUDETEXT and similar). Ordinary web hyperlinks aren't counted.
const externalLinks = (rels, fields) => {
  const fromRels = Array.from(rels.values())
    .filter(
      (r) => r.external && !/\/(hyperlink|attachedTemplate)$/i.test(r.type),
    )
    .map((r) => r.target);
  const fromFields = fields
    .filter((f) =>
      /^(INCLUDETEXT|INCLUDEPICTURE|LINK|DDEAUTO|DDE)$/.test(f.code),
    )
    .map((f) => clip(f.instr, 60));
  return [...fromRels, ...fromFields];
};

// ─── Main entry ─────────────────────────────────────────────────────────────

// Runs every reader and returns one facts object. `onStep(id)` lets the UI
// tick off its progress list as each stage starts.
export const analyseWord = async (zip, onStep = () => {}) => {
  onStep("styles");
  const pkg = await readPackage(zip);
  const main = parseXml(await zip.readText(pkg.mainPart));
  if (!main) throw new ScanError("corrupt");
  dropFallbacks(main);
  const related = await readRelatedParts(zip, pkg.mainPart);
  const styles = readStyles(related.styles, related.theme);
  await breathe();

  onStep("numbering");
  const numbering = readNumbering(related.numbering);
  const runStats = emptyRunStats();
  const paragraphs = readParagraphs(main, styles, numbering, runStats);
  await breathe();

  onStep("layout");
  const sections = readSections(main);
  const tables = readTables(main, styles);
  const drawings = readDrawings(main);
  await breathe();

  onStep("fields");
  const contentParts = [
    main,
    ...related.headers,
    ...related.footers,
    related.footnotes,
    related.endnotes,
  ];
  const fields = [];
  contentParts.forEach((doc) => collectFields(doc, fields));
  const bookmarks = collectBookmarks(contentParts);
  // Header, footer and note text is needed for the "Error!" checks
  const extraParagraphs = [
    ...related.headers,
    ...related.footers,
    related.footnotes,
    related.endnotes,
  ]
    .filter(Boolean)
    .flatMap((doc) => readParagraphs(doc, styles, numbering, emptyRunStats()));
  const controls = readContentControls(contentParts);
  await breathe();

  onStep("integrity");
  const settings = await readSettings(zip, related.settings);
  const extras = await readExtras(zip, related, pkg.customUiParts);
  const props = await readProps(zip);
  const revisions = countRevisions(contentParts);
  const styleRevisions = Array.from(styles.byId.values()).filter(
    (s) => s.hasStyleRevision,
  ).length;
  const comments = related.comments
    ? wordTools(related.comments).all(related.comments, "comment").length
    : 0;
  await breathe();

  return {
    ...pkg,
    styles,
    numbering,
    paragraphs,
    extraParagraphs,
    runStats,
    sections,
    tables,
    drawings,
    fields,
    bookmarks,
    controls,
    settings,
    extras,
    props,
    revisions: revisions + styleRevisions,
    comments,
    externalLinks: externalLinks(related.rels, fields),
    helpers: { resolveStyle, styleOutline, fontName },
  };
};
