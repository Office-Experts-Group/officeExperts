"use client";
// app/services/microsoft-word/template-health-check/(components)/TemplateScanner.jsx
// Client half of the template checker: drop zone, progress list, errors and
// results. Scanning happens in the visitor's browser (../(scanner)/scanFile),
// so files are never uploaded. The root's data-phase (idle, scanning, done or
// error) is read by the hero's stylesheet to change its layout. Free checks are
// capped per browser session; once the cap is hit the drop zone switches to a
// limit state that points visitors to the contact form.

import { useEffect, useRef, useState } from "react";
// Accepted file types, size limit, progress steps and messages. The scanner
// itself (../(scanner)/scanFile) loads only when someone picks a file.
import { errorMessage, ACCEPTED, MAX_FILE_MB, STEPS } from "../(scanner)/scanConfig";
// Score, scores by area, issues and file facts
import ScanResults from "./ScanResults";
// Line illustration for the drop zone
import ScanDocumentSvg from "../(svgs)/ScanDocumentSvg";
import styles from "@/styles/templateScanner.module.scss";

// Minimum time each progress step stays on screen, so a fast scan still
// reads as a sequence rather than a flash
const STEP_MS = 280;

// Free checks allowed per visit. sessionStorage clears when the tab closes,
// so this deters repeat use rather than enforcing a hard limit.
const SCAN_LIMIT = 3;
const STORAGE_KEY = "oeg-template-checks";

// Checks used so far this session. Storage can be blocked (private browsing,
// strict privacy settings), so a failed read counts as none used.
const readScanCount = () => {
  try {
    return Number(sessionStorage.getItem(STORAGE_KEY)) || 0;
  } catch {
    return 0;
  }
};

// Adds one check to this session's count and returns the new total
const recordScan = () => {
  const count = readScanCount() + 1;
  try {
    sessionStorage.setItem(STORAGE_KEY, String(count));
  } catch {
    // Storage blocked: the limit can't be kept, so the check stays free
  }
  return count;
};

// Sends a GTM event once a scan succeeds (no file content is sent)
const trackScan = (report) => {
  window.dataLayer?.push({
    event: "template_check_complete",
    check_score: report.score,
    check_band: report.band.id,
    check_file_kind: report.kind,
  });
};

const TemplateScanner = ({ sampleUrl = "/downloads/sample-word-template.dotx" }) => {
  const [phase, setPhase] = useState("idle"); // idle | scanning | done | error
  const [limited, setLimited] = useState(false); // free check limit reached
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState("");
  const [steps, setSteps] = useState(STEPS.word);
  const [shown, setShown] = useState(0); // number of steps ticked off on screen
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  const reached = useRef(0); // steps the scanner has actually finished
  const pending = useRef(null); // finished report waiting for the progress list
  const stepIds = useRef(STEPS.word.map((s) => s.id));
  const dragDepth = useRef(0);
  const inputRef = useRef(null);
  const chooseRef = useRef(null);
  const contactRef = useRef(null);

  // Reads this session's usage after hydration, as sessionStorage doesn't
  // exist on the server and reading it during render would mismatch
  useEffect(() => {
    if (readScanCount() >= SCAN_LIMIT) setLimited(true);
  }, []);

  // Ticks progress steps off one at a time, never ahead of the real scan
  useEffect(() => {
    if (phase !== "scanning") return undefined;
    const fast = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setInterval(() => {
      setShown((n) => Math.min(n + 1, pending.current ? stepIds.current.length : reached.current));
    }, fast ? 40 : STEP_MS);
    return () => clearInterval(timer);
  }, [phase]);

  // Shows the results once every step is ticked off
  useEffect(() => {
    if (phase === "scanning" && pending.current && shown >= steps.length) {
      setReport(pending.current);
      setPhase("done");
    }
  }, [phase, shown, steps.length]);

  // counts: false for the sample template, which doesn't use up a free check
  const scan = async (file, { counts = true } = {}) => {
    if (!file || limited || phase === "scanning") return;
    reached.current = 0;
    pending.current = null;
    setFileName(file.name);
    setShown(0);
    setError("");
    setPhase("scanning");

    try {
      // Load the scanning code on first use, keeping it out of the page's initial JavaScript
      const { scanFile } = await import("../(scanner)/scanFile");
      const result = await scanFile(file, {
        onSteps: (list) => {
          stepIds.current = list.map((s) => s.id);
          setSteps(list);
        },
        // A step starting means every step before it has finished
        onStep: (id) => {
          reached.current = Math.max(reached.current, stepIds.current.indexOf(id));
        },
      });
      pending.current = result;
      trackScan(result);
      // Only successful checks count. The results still show; the limit
      // state appears when the visitor goes back to the drop zone.
      if (counts && recordScan() >= SCAN_LIMIT) setLimited(true);
    } catch (err) {
      if (!err?.code) console.error("Template checker:", err);
      setError(errorMessage(err));
      setPhase("error");
    }
  };

  // Fetches the sample template from /public and scans it like an upload
  const scanSample = async () => {
    if (limited) return;
    try {
      const response = await fetch(sampleUrl);
      if (!response.ok) throw new Error(`Sample not found (${response.status})`);
      const blob = await response.blob();
      scan(new File([blob], sampleUrl.split("/").pop()), { counts: false });
    } catch (err) {
      console.error("Template checker:", err);
      setError(errorMessage(err));
      setPhase("error");
    }
  };

  const reset = () => {
    setPhase("idle");
    setReport(null);
    if (inputRef.current) inputRef.current.value = "";
    // Wait for the drop zone to render before moving focus to it. The file
    // button is disabled at the limit, so focus goes to the contact link.
    requestAnimationFrame(() => (limited ? contactRef : chooseRef).current?.focus());
  };

  // Drag events fire for every child element, so count enters and leaves
  const dragHandlers = {
    onDragEnter: (e) => {
      e.preventDefault();
      dragDepth.current += 1;
      setDragging(true);
    },
    onDragLeave: () => {
      dragDepth.current -= 1;
      if (dragDepth.current <= 0) setDragging(false);
    },
    onDragOver: (e) => {
      e.preventDefault();
      // Shows a "not allowed" cursor once the limit is reached
      e.dataTransfer.dropEffect = limited ? "none" : "copy";
    },
    onDrop: (e) => {
      e.preventDefault();
      dragDepth.current = 0;
      setDragging(false);
      scan(e.dataTransfer.files?.[0]);
    },
  };

  const announcement = {
    idle: limited ? `You’ve used the ${SCAN_LIMIT} free checks for this visit.` : "",
    scanning: `Checking ${fileName}`,
    done: report ? `Check complete. ${report.fileName} scored ${report.score} out of 100: ${report.band.label}.` : "",
    error,
  }[phase];

  return (
    // data-phase lets the hero switch to a single column once results show
    <div className={styles.scanner} data-phase={phase}>
      {/* Screen readers hear progress and the result */}
      <p className={styles.srOnly} aria-live="polite">
        {announcement}
      </p>

      {phase === "idle" && (
        <div
          className={styles.dropzone}
          data-dragging={dragging && !limited}
          data-limited={limited}
          {...dragHandlers}
          // Clicking the empty area opens the file picker too (the buttons
          // below are the keyboard-accessible way in)
          onClick={(e) => !limited && e.target === e.currentTarget && inputRef.current?.click()}
        >
          <ScanDocumentSvg className={styles.icon} />
          {limited ? (
            <>
              <p className={styles.dropTitle}>You’ve used your free checks</p>
              <p className={styles.dropHint}>The free check covers {SCAN_LIMIT} files per visit.</p>
            </>
          ) : (
            <>
              {/* Touch screens can't drag and drop, so they get different wording */}
              <p className={styles.dropTitle}>
                <span className={styles.pointerText}>Drag and drop your Word file here</span>
                <span className={styles.touchText}>Check your Word file</span>
              </p>
              <p className={styles.dropHint}>
                Templates (.dotx, .dotm), documents (.docx, .docm) or PDFs, up to {MAX_FILE_MB} MB
              </p>
            </>
          )}
          <input
            ref={inputRef}
            id="template-checker-file"
            className={styles.input}
            type="file"
            tabIndex={-1}
            accept={ACCEPTED}
            disabled={limited}
            onChange={(e) => scan(e.target.files?.[0])}
          />
          <button
            type="button"
            ref={chooseRef}
            className={styles.choose}
            disabled={limited}
            onClick={() => inputRef.current?.click()}
          >
            Choose a file
          </button>
          <button type="button" className={styles.sample} disabled={limited} onClick={scanSample}>
            No file handy? Try our sample template
          </button>
          {limited ? (
            <div className={styles.limit}>
              <p className={styles.limitText}>
                For a proper assessment, our Word team can review your templates in full and fix the issues an
                automated check can’t.
              </p>
              <a href="#contact" ref={contactRef} className={styles.choose}>
                Get your templates reviewed
              </a>
            </div>
          ) : (
            <p className={styles.privacy}>
              The check runs entirely in your browser. Your file isn’t uploaded, stored or seen by anyone.
            </p>
          )}
        </div>
      )}

      {phase === "scanning" && (
        <div className={styles.progress}>
          <p className={styles.progressLabel}>Checking</p>
          <p className={styles.progressFile}>{fileName}</p>
          <ol className={styles.steps}>
            {steps.map((step, i) => (
              <li key={step.id} className={styles.step} data-state={i < shown ? "done" : i === shown ? "active" : "waiting"}>
                {step.label}
              </li>
            ))}
          </ol>
        </div>
      )}

      {phase === "error" && (
        <div className={styles.error}>
          <p className={styles.errorTitle}>We couldn’t check that file</p>
          <p className={styles.errorText}>{error}</p>
          <div className={styles.errorActions}>
            <button type="button" className={styles.choose} onClick={reset}>
              Try another file
            </button>
            <a href="#contact" className={styles.sample}>
              Or send it to our Word team
            </a>
          </div>
        </div>
      )}

      {phase === "done" && report && <ScanResults report={report} onReset={reset} />}
    </div>
  );
};

export default TemplateScanner;
