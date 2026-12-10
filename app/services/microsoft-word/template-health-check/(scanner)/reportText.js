// app/services/microsoft-word/template-health-check/(scanner)/reportText.js
// Builds a plain-text copy of a report for the "Download report" button.
// Plain text opens anywhere and is easy to paste into an email.

const SEVERITY_LABEL = { critical: "CRITICAL", warning: "WARNING", tip: "TIP" };

export const reportText = (report) => {
  const line = "─".repeat(64);
  const date = new Date(report.scannedAt).toLocaleString("en-AU", {
    dateStyle: "long",
    timeStyle: "short",
  });
  const naCategories = report.naCategories || [];
  const notApplicable = report.notApplicable || [];
  const out = [
    `${report.checkName.toUpperCase()}: ${report.fileName}`,
    `Scanned ${date} with the Office Experts Group free template checker`,
    line,
    `Score: ${report.score} / 100 (${report.band.label})`,
    report.band.summary,
    ...(report.scoreNotes || []),
    "",
    `${report.counts.critical} critical · ${report.counts.warning} warnings · ${report.counts.tip} tips · ${report.counts.passed} checks passed · ${notApplicable.length} not applicable`,
    "",
    "SCORES BY AREA",
    ...report.categories.map(
      (c) =>
        `  ${c.label.padEnd(36, " ")} ${String(c.score).padStart(4, " ")} / ${c.weight}`,
    ),
    ...naCategories.map(
      (c) => `  ${c.label.padEnd(36, " ")}  N/A   (${c.reason})`,
    ),
    "",
    line,
    "ISSUES FOUND",
    line,
  ];

  if (!report.findings.length) out.push("No issues found.");
  report.findings.forEach((f, i) => {
    out.push(
      "",
      `${i + 1}. [${SEVERITY_LABEL[f.severity]}] ${f.title}`,
      `   Why it matters: ${f.why}`,
      `   How to fix: ${f.fix}`,
    );
    if (f.examples.length) {
      out.push("   Examples:", ...f.examples.map((e) => `     - ${e}`));
      if (f.moreExamples) out.push(`     …and ${f.moreExamples} more`);
    }
  });

  if (report.notes.length)
    out.push(
      "",
      line,
      "GOOD TO KNOW",
      line,
      ...report.notes.map((n) => `- ${n}`),
    );

  out.push(
    "",
    line,
    "CHECKS PASSED",
    line,
    ...(report.passed.length
      ? report.passed.map((p) => `✓ ${p.title}`)
      : ["None"]),
  );

  // Checks with nothing to look at: listed so it's clear they weren't "passed"
  if (notApplicable.length) {
    out.push(
      "",
      line,
      "NOT APPLICABLE (not counted in the score)",
      line,
      ...notApplicable.map((n) => `– ${n.title}: ${n.reason}`),
    );
  }

  out.push(
    "",
    line,
    "FILE FACTS",
    line,
    ...report.facts.map(([label, value]) => `${label}: ${value}`),
    "",
    line,
    "This automated check gives an indication only. For a full review and clean-up of your",
    "templates, contact Office Experts Group: www.officeexperts.com.au",
  );
  return out.join("\n");
};
