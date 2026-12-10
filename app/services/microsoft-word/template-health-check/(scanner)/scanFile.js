// app/services/microsoft-word/template-health-check/(scanner)/scanFile.js
// Entry point for the checker. Works out what kind of file it's been given,
// runs the matching analysis and returns a finished report. Everything
// happens in the browser: the file is never uploaded anywhere.

// Zip reading and the error type the UI understands
import { openZip, ScanError } from "./readZip";
// Word: facts, then rules, notes and the facts panel
import { analyseWord } from "./analyseWord";
import { WORD_CATEGORIES, WORD_RULES, buildWordContext, wordNotes, wordFacts } from "./wordRules";
// PDF: facts, then rules, notes and the facts panel
import { analysePdf } from "./analysePdf";
import { PDF_CATEGORIES, PDF_RULES, pdfNotes, pdfFacts } from "./pdfRules";
// Scoring shared by both
import { buildReport } from "./scoreReport";
// Size limit and progress steps
import { MAX_FILE_MB, STEPS } from "./scanConfig";

// Identifies a file from its first bytes rather than trusting the extension
const sniff = (head) => {
  if (head[0] === 0x50 && head[1] === 0x4b && head[2] === 0x03 && head[3] === 0x04) return "zip";
  if (head[0] === 0x25 && head[1] === 0x50 && head[2] === 0x44 && head[3] === 0x46) return "pdf";
  // OLE compound file: Word 97–2003, or an encrypted (password-protected) file
  if (head[0] === 0xd0 && head[1] === 0xcf && head[2] === 0x11 && head[3] === 0xe0) return "ole";
  return "unknown";
};

export const scanFile = async (file, { onSteps = () => {}, onStep = () => {} } = {}) => {
  if (typeof DecompressionStream === "undefined" || typeof DOMParser === "undefined") throw new ScanError("browser");
  if (!file.size) throw new ScanError("empty");
  if (file.size > MAX_FILE_MB * 1024 * 1024) throw new ScanError("too-large");

  const buffer = await file.arrayBuffer();
  const type = sniff(new Uint8Array(buffer, 0, Math.min(8, buffer.byteLength)));

  if (type === "ole") throw new ScanError(/\.(doc|dot)$/i.test(file.name) ? "old-format" : "protected");

  if (type === "pdf") {
    onSteps(STEPS.pdf);
    onStep("open");
    const facts = await analysePdf(buffer, onStep);
    onStep("score");
    return buildReport({
      fileName: file.name,
      kind: "pdf",
      typeLabel: "PDF",
      categories: PDF_CATEGORIES,
      rules: PDF_RULES,
      facts,
      ctx: {},
      notes: pdfNotes(facts),
      factList: pdfFacts(facts),
    });
  }

  if (type !== "zip") throw new ScanError("unsupported");

  onSteps(STEPS.word);
  onStep("open");
  const zip = openZip(buffer);
  const facts = await analyseWord(zip, onStep);
  const ctx = buildWordContext(facts);
  onStep("score");
  return buildReport({
    fileName: file.name,
    kind: facts.kind,
    typeLabel: facts.ext,
    categories: WORD_CATEGORIES,
    rules: WORD_RULES,
    facts,
    ctx,
    notes: wordNotes(facts, ctx),
    factList: wordFacts(facts, ctx, file.size),
  });
};
