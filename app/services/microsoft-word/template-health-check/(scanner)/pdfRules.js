// app/services/microsoft-word/template-health-check/(scanner)/pdfRules.js
// Rules for the PDF export check. A PDF can't show styles, numbering or
// fields, so these rules cover what the export decides: tags, bookmarks,
// title, language and fonts. Category weights add up to 100.
//
// As with the Word rules, `applies(facts)` returning false makes a check N/A
// (listed separately, never counted in the score) and `naTitle` says why.
// Headings, images and tables are only known from a PDF's tags, so in an
// untagged PDF those checks are N/A rather than passed: the "untagged" check
// already reports the real problem.

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
// Fonts every PDF reader has built in, so they're fine not embedded
const STANDARD = /^(Times|Helvetica|Courier|Symbol|ZapfDingbats)/;
const fromWord = (f) => /word/i.test(`${f.creator} ${f.producer}`);
// Reason shared by the checks that need tags to see anything
const NOT_TAGGED = "Not tagged, so this can’t be checked";

export const PDF_CATEGORIES = [
  {
    id: "access",
    label: "Accessibility and AI readiness",
    weight: 50,
    help: "We build Word templates that export accessible, properly tagged PDFs every time.",
  },
  {
    id: "navigation",
    label: "Navigation and properties",
    weight: 25,
    help: "We set up templates so bookmarks, titles and document properties carry through to the PDF.",
  },
  {
    id: "output",
    label: "Fonts and output",
    weight: 25,
    help: "We check fonts, page sizes and export settings so PDFs look the same on every screen and printer.",
  },
];

export const PDF_RULES = [
  {
    id: "scanned",
    category: "access",
    severity: "critical",
    points: 50,
    title: "Looks like a scanned image, not real text",
    passTitle: "Contains real, selectable text",
    why: "This PDF has images but no fonts, so it’s probably a scan. Screen readers, search and AI tools can’t read any of it.",
    fix: "Export the PDF from the original Word file instead of scanning a printout.",
    check: (f) =>
      f.fonts.size === 0 && f.images >= Math.max(1, f.pages) ? {} : null,
  },
  {
    id: "untagged",
    category: "access",
    severity: "critical",
    points: 25,
    title: "The PDF isn’t tagged",
    passTitle: "The PDF is tagged",
    why: "Tags tell screen readers and AI tools what each part of the page is: headings, lists, tables and images. Without them the content is read as one jumble.",
    fix: "In Word choose File > Save As > PDF > Options and tick “Document structure tags for accessibility”.",
    check: (f) => (!f.tagged ? {} : null),
  },
  {
    id: "no-tagged-headings",
    category: "access",
    severity: "warning",
    points: 8,
    title: "No headings in the tags",
    passTitle: "Headings are tagged",
    naTitle: (f) => (f.tagged ? "Under three pages" : NOT_TAGGED),
    why: "The PDF is tagged but contains no heading tags, usually because the Word file used bold text instead of heading styles.",
    fix: "Apply heading styles in the Word file, then export again.",
    applies: (f) => f.tagged && f.pages >= 3,
    check: (f) => (!f.headings ? {} : null),
  },
  {
    id: "figure-alt",
    category: "access",
    severity: "warning",
    points: 10,
    passTitle: "Images have alt text",
    naTitle: (f) => (f.tagged ? "No tagged images" : NOT_TAGGED),
    why: "Images without alternative text are skipped by screen readers and AI tools, and fail accessibility requirements.",
    fix: "Add alt text to each image in Word (right-click > View Alt Text), then export again.",
    applies: (f) => f.tagged && f.figures > 0,
    check: (f) =>
      f.figuresWithoutAlt
        ? {
            title: `${f.figuresWithoutAlt} of ${plural(f.figures, "image")} have no alt text`,
            scale: Math.min(1, f.figuresWithoutAlt / f.figures + 0.2),
          }
        : null,
  },
  {
    id: "no-language",
    category: "access",
    severity: "warning",
    points: 8,
    title: "No document language set",
    passTitle: "Document language is set",
    why: "Without a language, screen readers may read the text with the wrong pronunciation rules.",
    fix: "Set the proofing language in Word (Review > Language) before exporting.",
    check: (f) => (!f.lang ? {} : null),
  },
  {
    id: "table-headers",
    category: "access",
    severity: "tip",
    points: 4,
    title: "Tables have no header cells",
    passTitle: "Table headers are tagged",
    naTitle: (f) => (f.tagged ? "No tagged tables" : NOT_TAGGED),
    why: "Tables tagged without header cells can’t be navigated by screen readers, and AI tools can’t tell headings from data.",
    fix: "Mark the first row as a header row in Word (Table Layout > Repeat Header Rows), then export again.",
    applies: (f) => f.tagged && f.tables > 0,
    check: (f) => (!f.tableHeaders ? {} : null),
  },
  {
    id: "no-bookmarks",
    category: "navigation",
    severity: "warning",
    points: 12,
    title: "No bookmarks",
    passTitle: "Has bookmarks for navigation",
    naTitle: "Under five pages, so bookmarks aren’t needed",
    why: "Bookmarks give readers a clickable outline of the document. Long PDFs without them are hard to navigate.",
    fix: "In Word’s PDF options, tick “Create bookmarks using: Headings”.",
    applies: (f) => f.pages >= 5,
    check: (f) => (!f.bookmarks ? {} : null),
  },
  {
    id: "no-title",
    category: "navigation",
    severity: "warning",
    points: 8,
    title: "No document title",
    passTitle: "Document title is set",
    why: "PDF readers, browsers and screen readers show the title property. Without it they show the file name.",
    fix: "Add a title in Word under File > Info > Properties before exporting.",
    check: (f) => (!f.title ? {} : null),
  },
  {
    id: "display-title",
    category: "navigation",
    severity: "tip",
    points: 3,
    title: "Shows the file name instead of the title",
    passTitle: "Shows the document title",
    naTitle: "No title to show",
    why: "The PDF is set to show its file name in the title bar. Accessibility checkers expect the document title.",
    fix: "Word sets this automatically when you export with accessibility tags and a title.",
    applies: (f) => Boolean(f.title),
    check: (f) => (!f.displayTitle ? {} : null),
  },
  {
    id: "fonts-missing",
    category: "output",
    severity: "warning",
    points: 15,
    passTitle: "Fonts are embedded",
    naTitle: "No fonts: the PDF has no real text",
    why: "Fonts that aren’t embedded are swapped for substitutes on other computers and printers, which changes the layout and branding.",
    fix: "In Word, tick File > Options > Save > “Embed fonts in the file”, or use the PDF/A option when exporting.",
    applies: (f) => f.fonts.size > 0,
    check: (f) => {
      const missing = Array.from(f.fonts).filter(
        ([name, embedded]) => !embedded && !STANDARD.test(name),
      );
      if (!missing.length) return null;
      return {
        title: `${plural(missing.length, "font")} not embedded`,
        examples: missing.map(([name]) => name),
      };
    },
  },
  {
    id: "letter-paper",
    category: "output",
    severity: "tip",
    points: 5,
    title: "US Letter page size",
    passTitle: "Australian page sizes",
    why: "US Letter pages print with odd margins or scaling on Australian A4 printers.",
    fix: "Set the Word file’s page size to A4 and export again.",
    check: (f) =>
      f.sizes.has("US Letter") || f.sizes.has("US Legal") ? {} : null,
  },
  {
    id: "heavy-file",
    category: "output",
    severity: "tip",
    points: 5,
    passTitle: "A reasonable file size",
    why: "Very large PDFs are slow to email and download, usually because of uncompressed images.",
    fix: "Compress pictures in Word before exporting, or choose “Minimum size” in the export options.",
    check: (f) => {
      const perPage = f.size / Math.max(1, f.pages);
      return f.size > 15 * 1024 * 1024 && perPage > 1024 * 1024
        ? { title: `${(f.size / 1024 / 1024).toFixed(1)} MB file` }
        : null;
    },
  },
];

export const pdfNotes = (f) => {
  const notes = [
    "PDFs don’t keep Word styles, numbering or fields. Upload the original .docx or .dotx for the full template health check.",
  ];
  if (fromWord(f) && (!f.tagged || !f.bookmarks)) {
    notes.push(
      "Exported from Word: the PDF options under File > Save As > PDF > Options switch on tags and bookmarks.",
    );
  }
  if (f.encrypted)
    notes.push(
      "This PDF is encrypted, so some details (like its title) couldn’t be read.",
    );
  if (f.forms) notes.push("Contains fillable form fields.");
  return notes;
};

export const pdfFacts = (f) => {
  const fonts = Array.from(f.fonts.values());
  return [
    ["File type", "PDF"],
    [
      "File size",
      f.size < 1024 * 1024
        ? `${Math.max(1, Math.round(f.size / 1024))} KB`
        : `${(f.size / 1024 / 1024).toFixed(1)} MB`,
    ],
    ["Pages", f.pages.toLocaleString("en-AU")],
    ["Page sizes", Array.from(f.sizes.keys()).join(", ") || "Unknown"],
    ["Tagged", f.tagged ? "Yes" : "No"],
    ["Bookmarks", f.bookmarks ? "Yes" : "No"],
    ["Title", f.title || "Not set"],
    ["Language", f.lang || "Not set"],
    ["Fonts", `${fonts.length} (${fonts.filter(Boolean).length} embedded)`],
    ["Images", f.images.toLocaleString("en-AU")],
    [
      "Created with",
      [f.creator, f.producer].filter(Boolean).join(" / ") || "Unknown",
    ],
  ];
};
