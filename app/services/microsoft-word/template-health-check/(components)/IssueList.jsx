"use client";
// app/services/microsoft-word/template-health-check/(components)/IssueList.jsx
// Browser-style tabs (All, Critical, Warnings, Tips, Passed) over the list of
// findings. Each finding expands to show why it matters, how to fix it,
// examples from the file and how our team can help. Follows the WAI-ARIA
// tabs pattern: arrow keys, Home and End move between tabs.

import { useRef, useState } from "react";
import styles from "@/styles/issueList.module.scss";

const TABS = [
  { id: "all", label: "All issues" },
  { id: "critical", label: "Critical" },
  { id: "warning", label: "Warnings" },
  { id: "tip", label: "Tips" },
  { id: "passed", label: "Passed" },
];

const SEVERITY_LABEL = { critical: "Critical", warning: "Warning", tip: "Tip" };

// Examples list, with colour swatches when the examples are hex colours
const Examples = ({ finding }) => (
  <div className={styles.block}>
    <p className={styles.blockTitle}>Found in your file</p>
    <ul className={styles.examples}>
      {finding.examples.map((example) => (
        <li key={example}>
          {finding.swatches && (
            // The swatch colour comes from the scanned file, not our palette
            <span
              className={styles.swatch}
              style={{ backgroundColor: example.match(/#[0-9a-f]{6}/i)?.[0] }}
              aria-hidden="true"
            />
          )}
          {example}
        </li>
      ))}
      {finding.moreExamples > 0 && (
        <li className={styles.more}>…and {finding.moreExamples} more</li>
      )}
    </ul>
  </div>
);

const IssueList = ({
  findings,
  passed,
  categories,
  category,
  onClearCategory,
}) => {
  const [tab, setTab] = useState("all");
  const tabRefs = useRef([]);
  const byId = Object.fromEntries(categories.map((c) => [c.id, c]));

  // Everything is filtered by the chosen area first, then by the tab
  const inArea = (item) => !category || item.category === category;
  const areaFindings = findings.filter(inArea);
  const areaPassed = passed.filter(inArea);
  const count = (id) =>
    id === "all"
      ? areaFindings.length
      : id === "passed"
        ? areaPassed.length
        : areaFindings.filter((f) => f.severity === id).length;
  const visible =
    tab === "all"
      ? areaFindings
      : areaFindings.filter((f) => f.severity === tab);

  // Arrow keys, Home and End move focus and selection between tabs
  const onKeyDown = (e, index) => {
    const moves = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: TABS.length - 1,
    };
    if (!(e.key in moves)) return;
    e.preventDefault();
    const next = (moves[e.key] + TABS.length) % TABS.length;
    setTab(TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.tabs} role="tablist" aria-label="Filter results">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            id={`checker-tab-${t.id}`}
            type="button"
            role="tab"
            className={styles.tab}
            aria-selected={tab === t.id}
            aria-controls="checker-panel"
            tabIndex={tab === t.id ? 0 : -1}
            data-severity={t.id}
            onClick={() => setTab(t.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {t.label}
            <span className={styles.count}>{count(t.id)}</span>
          </button>
        ))}
      </div>

      <div
        className={styles.panel}
        id="checker-panel"
        role="tabpanel"
        aria-labelledby={`checker-tab-${tab}`}
      >
        {category && (
          <p className={styles.filter}>
            Showing <strong>{byId[category]?.label}</strong> only.
            <button
              type="button"
              className={styles.clear}
              onClick={onClearCategory}
            >
              Show all areas
            </button>
          </p>
        )}

        {tab === "passed" ? (
          // Checks with nothing to look at are N/A, not passed, so this list
          // can now be empty (eg an area where every check found a problem)
          areaPassed.length ? (
            <ul className={styles.passed}>
              {areaPassed.map((p) => (
                <li key={p.id}>{p.title}</li>
              ))}
            </ul>
          ) : (
            <p className={styles.empty}>
              No checks passed{category ? " in this area" : ""}.
            </p>
          )
        ) : visible.length ? (
          <ul className={styles.list}>
            {visible.map((f) => (
              <li key={f.id}>
                <details className={styles.issue}>
                  <summary className={styles.summary}>
                    <span className={styles.chip} data-severity={f.severity}>
                      {SEVERITY_LABEL[f.severity]}
                    </span>
                    <span className={styles.issueTitle}>{f.title}</span>
                    <span className={styles.meta}>
                      {byId[f.category]?.label}
                      <span className={styles.cost}>−{f.cost} pts</span>
                    </span>
                  </summary>
                  <div className={styles.body}>
                    <div className={styles.block}>
                      <p className={styles.blockTitle}>Why it matters</p>
                      <p>{f.why}</p>
                    </div>
                    <div className={styles.block}>
                      <p className={styles.blockTitle}>How to fix it</p>
                      <p>{f.fix}</p>
                    </div>
                    {f.examples.length > 0 && <Examples finding={f} />}
                    <p className={styles.help}>
                      <strong>How we can help:</strong> {byId[f.category]?.help}
                    </p>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.empty}>Nothing to fix here. Nice work.</p>
        )}
      </div>
    </div>
  );
};

export default IssueList;
