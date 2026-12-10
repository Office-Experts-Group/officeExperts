"use client";
// app/services/microsoft-word/template-health-check/(components)/TemplateScanner.jsx
// Client half of the template checker: drop zone, progress list, errors and
// results. Scanning happens in the visitor's browser (../(scanner)/scanFile),
// so files are never uploaded. The root's data-phase (idle, scanning, done or
// error) is read by the hero's stylesheet to change its layout.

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

  const scan = async (file) => {
    if (!file || phase === "scanning") return;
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
    } catch (err) {
      if (!err?.code) console.error("Template checker:", err);
      setError(errorMessage(err));
      setPhase("error");
    }
  };

  // Fetches the sample template from /public and scans it like an upload
  const scanSample = async () => {
    try {
      const response = await fetch(sampleUrl);
      if (!response.ok) throw new Error(`Sample not found (${response.status})`);
      const blob = await response.blob();
      scan(new File([blob], sampleUrl.split("/").pop()));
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
    // Wait for the drop zone to render before moving focus to it
    requestAnimationFrame(() => chooseRef.current?.focus());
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
    onDragOver: (e) => e.preventDefault(),
    onDrop: (e) => {
      e.preventDefault();
      dragDepth.current = 0;
      setDragging(false);
      scan(e.dataTransfer.files?.[0]);
    },
  };

  const announcement = {
    idle: "",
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
          data-dragging={dragging}
          {...dragHandlers}
          // Clicking the empty area opens the file picker too (the buttons
          // below are the keyboard-accessible way in)
          onClick={(e) => e.target === e.currentTarget && inputRef.current?.click()}
        >
          <ScanDocumentSvg className={styles.icon} />
          {/* Touch screens can't drag and drop, so they get different wording */}
          <p className={styles.dropTitle}>
            <span className={styles.pointerText}>Drag and drop your Word file here</span>
            <span className={styles.touchText}>Check your Word file</span>
          </p>
          <p className={styles.dropHint}>
            Templates (.dotx, .dotm), documents (.docx, .docm) or PDFs, up to {MAX_FILE_MB} MB
          </p>
          <input
            ref={inputRef}
            id="template-checker-file"
            className={styles.input}
            type="file"
            tabIndex={-1}
            accept={ACCEPTED}
            onChange={(e) => scan(e.target.files?.[0])}
          />
          <button type="button" ref={chooseRef} className={styles.choose} onClick={() => inputRef.current?.click()}>
            Choose a file
          </button>
          <button type="button" className={styles.sample} onClick={scanSample}>
            No file handy? Try our sample template
          </button>
          <p className={styles.privacy}>
            The check runs entirely in your browser. Your file isn’t uploaded, stored or seen by anyone.
          </p>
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
