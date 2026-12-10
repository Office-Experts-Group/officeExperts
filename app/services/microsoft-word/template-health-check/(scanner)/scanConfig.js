// app/services/microsoft-word/template-health-check/(scanner)/scanConfig.js
// Small settings shared by the scanner and the UI: size limit, accepted file
// types, progress steps and error messages. Kept apart from scanFile.js so
// the page can show the drop zone without loading the scanning code.

export const MAX_FILE_MB = 50;
export const ACCEPTED = ".docx,.dotx,.docm,.dotm,.pdf";

// Progress lists shown while scanning. Ids match the onStep calls.
export const STEPS = {
  word: [
    { id: "open", label: "Opening the file" },
    { id: "styles", label: "Reading styles and formatting" },
    { id: "numbering", label: "Checking numbering and lists" },
    { id: "layout", label: "Checking layout and tables" },
    { id: "fields", label: "Checking contents, captions and fields" },
    { id: "integrity", label: "Checking macros, settings and leftovers" },
    { id: "score", label: "Working out your score" },
  ],
  pdf: [
    { id: "open", label: "Opening the PDF" },
    { id: "structure", label: "Reading the document structure" },
    { id: "fonts", label: "Checking fonts and pages" },
    { id: "tags", label: "Checking accessibility tags" },
    { id: "score", label: "Working out your score" },
  ],
};

// Friendly messages for every ScanError code
export const ERROR_MESSAGES = {
  "too-large": `That file is over ${MAX_FILE_MB} MB, which is more than this checker can handle in a browser. Get in touch and we’ll review it for you.`,
  empty: "That file is empty. Check you’ve picked the right one and try again.",
  "old-format":
    "That’s an older Word 97–2003 file (.doc or .dot). Open it in Word, save it as .docx or .dotx, then scan it again. Old formats are often a sign a template is due for a rebuild.",
  protected:
    "This file is password protected or encrypted, so it can’t be read. Remove the password (File > Info > Protect Document), save a copy and try again.",
  "not-word": "That looks like an Excel or PowerPoint file. This checker reads Word files (.docx, .dotx, .docm, .dotm) and PDFs.",
  unsupported: "We couldn’t recognise that file. Choose a Word file (.docx, .dotx, .docm or .dotm) or a PDF.",
  corrupt: "We couldn’t read that file. It may be damaged: try opening it in Word and saving a fresh copy.",
  browser: "Your browser is too old to run this checker. Try the latest Chrome, Edge, Firefox or Safari.",
  unknown: "Something went wrong reading that file. Try again, or get in touch and we’ll take a look.",
};

// Turns any thrown error into a message for the visitor
export const errorMessage = (error) => ERROR_MESSAGES[error?.code] || ERROR_MESSAGES.unknown;
