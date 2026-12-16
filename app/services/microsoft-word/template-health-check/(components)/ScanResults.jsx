"use client";
// app/services/microsoft-word/template-health-check/(components)/ScanResults.jsx
// Results screen for the template checker: the score and verdict, scores by
// area (click one to filter the issues), file facts, the issue list, checks
// that don't apply, notes and a call to action. Rendered by TemplateScanner
// once a scan finishes.

import { useEffect, useRef, useState } from "react";
// The PDF report builder (../(scanner)/reportPdf) loads only when someone
// downloads a report, keeping it out of the page's initial JavaScript.
// Tabbed list of issues and passed checks
import IssueList from "./IssueList";
// Arrow for the secondary text link
import ArrowSvg from "../(svgs)/ArrowSvg";
import styles from "@/styles/scanResults.module.scss";

// Circumference of the score ring (radius 52 in a 120 × 120 viewBox)
const RING = 2 * Math.PI * 52;

// Builds a safe file name for the downloaded report: letters, digits,
// spaces, dots, underscores and hyphens only
const reportName = (fileName, ext) => {
  const base = fileName
    .replace(/\.[^.]+$/, "")
    .replace(/[^\p{L}\p{N} ._-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  return `${base || "Word file"} health check.${ext}`;
};

// Saves a Blob through a temporary download link
const saveFile = (blob, name) => {
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

// Downloads the report as a branded PDF in the master template's style. A
// PDF keeps the look without handing over the template's Word styles. If
// building it fails for any reason, the visitor still gets a text version.
const downloadReport = async (report) => {
  try {
    const { reportPdf, loadImage } = await import("../(scanner)/reportPdf");
    // Report artwork in /public/template-checker, loaded together. Any that
    // fail are left out of the PDF rather than stopping it.
    const [logoGrey, logo, cover, partner] = await Promise.all(
      ["report-logo-grey.png", "report-logo.png", "report-cover.jpg", "report-partner.png"].map((file) =>
        loadImage(`/template-checker/${file}`),
      ),
    );
    saveFile(await reportPdf(report, { logoGrey, logo, cover, partner }), reportName(report.fileName, "pdf"));
  } catch (error) {
    console.error("Template checker: PDF report failed, saving text instead", error);
    const { reportText } = await import("../(scanner)/reportText");
    saveFile(new Blob([reportText(report)], { type: "text/plain;charset=utf-8" }), reportName(report.fileName, "txt"));
  }
};

// Colour level for a category bar: full marks, fine, or poor
const areaLevel = (c) => (c.score >= c.weight ? "full" : c.score / c.weight < 0.5 ? "low" : "mid");

// Scores show whole numbers where possible (12, not 12.0)
const formatScore = (n) => (Number.isInteger(n) ? n : n.toFixed(1));

const ScanResults = ({ report, onReset }) => {
  const [category, setCategory] = useState(null);
  const [ringValue, setRingValue] = useState(0);
  const [saving, setSaving] = useState(false); // building the PDF report
  const rootRef = useRef(null);
  const headingRef = useRef(null);
  const issuesRef = useRef(null);

  // Move focus to the verdict, bring the results into view and fill the ring
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    rootRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    const frame = requestAnimationFrame(() => setRingValue(report.score));
    return () => cancelAnimationFrame(frame);
  }, [report]);

  // Clicking an area filters the issue list to it (click again to clear)
  const pickCategory = (id) => {
    setCategory((current) => (current === id ? null : id));
    issuesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const { counts } = report;
  // Older saved reports may not have these
  const naCategories = report.naCategories || [];
  const notApplicable = report.notApplicable || [];
  const scoreNotes = report.scoreNotes || [];

  return (
    <div ref={rootRef} className={styles.results}>
      <div className={styles.summary} data-tone={report.band.tone}>
        <div className={styles.scoreBlock}>
          <svg className={styles.ring} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
            <circle className={styles.ringTrack} cx="60" cy="60" r="52" />
            <circle
              className={styles.ringFill}
              cx="60"
              cy="60"
              r="52"
              strokeDasharray={RING}
              strokeDashoffset={RING * (1 - ringValue / 100)}
            />
          </svg>
          <p className={styles.score}>
            <span className={styles.scoreValue}>{report.score}</span>
            <span className={styles.scoreMax}>out of 100</span>
          </p>
        </div>

        <div className={styles.verdict}>
          <p className={styles.checkName}>{report.checkName}</p>
          <h3 ref={headingRef} tabIndex={-1} className={styles.band}>
            {report.band.label}
          </h3>
          <p className={styles.summaryText}>{report.band.summary}</p>
          {/* How the score was reached: areas left out, critical deductions */}
          {scoreNotes.map((note) => (
            <p key={note} className={styles.summaryText}>
              {note}
            </p>
          ))}
          <p className={styles.fileName} title={report.fileName}>
            {report.fileName}
          </p>
          <ul className={styles.counts}>
            <li data-severity="critical">
              <strong>{counts.critical}</strong> critical
            </li>
            <li data-severity="warning">
              <strong>{counts.warning}</strong> {counts.warning === 1 ? "warning" : "warnings"}
            </li>
            <li data-severity="tip">
              <strong>{counts.tip}</strong> {counts.tip === 1 ? "tip" : "tips"}
            </li>
            <li data-severity="passed">
              <strong>{counts.passed}</strong> passed
            </li>
            {notApplicable.length > 0 && (
              <li data-severity="na">
                <strong>{notApplicable.length}</strong> not applicable
              </li>
            )}
          </ul>
        </div>

        <div className={styles.actions}>
          <a href="#contact" className="btn">
            Book a template review
          </a>
          <button
            type="button"
            className={styles.textButton}
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              await downloadReport(report);
              setSaving(false);
            }}
          >
            {saving ? "Preparing report…" : "Download PDF report"}
          </button>
          <button type="button" className={styles.textButton} onClick={onReset}>
            Check another file
          </button>
        </div>
      </div>

      <div className={styles.overview}>
        <div className={styles.panel}>
          <h4 className={styles.panelTitle}>Scores by area</h4>
          <p className={styles.panelHint}>Select an area to see just its issues.</p>
          <ul className={styles.areas}>
            {report.categories.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  className={styles.area}
                  data-level={areaLevel(c)}
                  aria-pressed={category === c.id}
                  onClick={() => pickCategory(c.id)}
                >
                  <span className={styles.areaName}>{c.label}</span>
                  <span className={styles.areaScore}>
                    {formatScore(c.score)}
                    <span className={styles.areaMax}>/{c.weight}</span>
                  </span>
                  {/* --fill drives the bar width (0–1) */}
                  <span className={styles.bar} aria-hidden="true">
                    <span className={styles.barFill} style={{ "--fill": c.score / c.weight }} />
                  </span>
                  <span className={styles.areaIssues}>
                    {c.issues ? `${c.issues} ${c.issues === 1 ? "issue" : "issues"}` : "No issues"}
                  </span>
                </button>
              </li>
            ))}
            {/* Areas with nothing to check: shown so visitors know why they're
                missing from the score, but not selectable */}
            {naCategories.map((c) => (
              <li key={c.id}>
                <div className={styles.area} data-level="na" title={c.reason}>
                  <span className={styles.areaName}>{c.label}</span>
                  <span className={styles.areaScore}>N/A</span>
                  <span className={styles.bar} aria-hidden="true">
                    <span className={styles.barFill} style={{ "--fill": 0 }} />
                  </span>
                  <span className={styles.areaIssues}>{c.reason}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.panel}>
          <h4 className={styles.panelTitle}>File facts</h4>
          <dl className={styles.facts}>
            {report.facts.map(([label, value]) => (
              <div key={label} className={styles.fact}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div ref={issuesRef} className={styles.issues}>
        <IssueList
          findings={report.findings}
          passed={report.passed}
          categories={report.categories}
          category={category}
          onClearCategory={() => setCategory(null)}
        />
      </div>

      {/* Checks that had nothing to look at, kept apart from "passed" so an
          empty file can't look like a well-built one */}
      {notApplicable.length > 0 && (
        <details className={styles.notes}>
          <summary className={styles.naToggle}>Checks that don’t apply to this file ({notApplicable.length})</summary>
          <p className={styles.panelHint}>These aren’t counted in the score, either way.</p>
          {/* Reuses the file facts layout: the check on the left, why it doesn't apply on the right */}
          <dl className={`${styles.facts} ${styles.naFacts}`}>
            {notApplicable.map((n) => (
              <div key={n.id} className={styles.fact}>
                <dt>{n.title}</dt>
                <dd>{n.reason}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}

      {report.notes.length > 0 && (
        <div className={styles.notes}>
          <h4 className={styles.panelTitle}>Good to know</h4>
          <p className={styles.panelHint}>These don’t affect the score.</p>
          <ul className={styles.noteList}>
            {report.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      <div className={styles.cta}>
        <div>
          <p className={styles.ctaTitle}>Want these issues fixed properly?</p>
          <p className={styles.ctaBody}>
            Our Word team has been building and repairing templates since 2000. We’ll review your templates, explain
            what we find, and clean them up or rebuild them so they work the way they should.
          </p>
        </div>
        <div className={styles.ctaActions}>
          <a href="#contact" className="btn">
            Talk to our Word team
          </a>
          <a href="/services/microsoft-word" className={styles.ctaLink}>
            See all our Word services <ArrowSvg />
          </a>
        </div>
      </div>

      <p className={styles.disclaimer}>
        This automated check gives an indication only. Some checks use rules of thumb, so a few results may not apply to
        your file. A review by our team covers what an automated check can’t.
      </p>
    </div>
  );
};

export default ScanResults;
