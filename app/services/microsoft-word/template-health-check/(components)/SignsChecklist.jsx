"use client";
// app/services/microsoft-word/template-health-check/(components)/SignsChecklist.jsx
// Tickable list of the warning signs that a template needs a review. Ticking
// signs updates a live summary and nudges towards the free check or a review.
// All nine signs are still in the server-rendered HTML, so crawlers read them.

import { useState } from "react";
// Checklist, item and summary styles
import styles from "@/styles/signsChecklist.module.scss";
// Tick shown inside a checked box
import TickSvg from "../(svgs)/TickSvg";
// Arrow for the secondary text link
import ArrowSvg from "../(svgs)/ArrowSvg";

const signs = [
  "Your templates have been in use for several years",
  "Users are seeing unexpected formatting or numbering issues",
  "Different templates are producing inconsistent results",
  "Your templates have been modified or maintained by several people",
  "Copying and pasting content between documents causes problems",
  "Tables of contents, figures or authorities show the wrong headings or won’t update",
  "You want more reliable templates without a complete redesign",
  "You’re considering updating or consolidating your template suite",
  "You want templates structured and optimised for AI tools and document automation",
];

// Summary for the number of signs ticked
const verdictFor = (n) => {
  if (n === 0) return { level: "none", title: "Tick any that apply", body: "Each one is a common sign that a template needs attention." };
  if (n < 3) {
    return {
      level: "low",
      title: "Worth a quick check",
      body: "Run the free checker to see where your template stands, or ask our Word team for a second opinion.",
    };
  }
  if (n < 6) {
    return {
      level: "mid",
      title: "Time for a health check",
      body: "Several of these usually point to deeper issues. A review by our Word team will pinpoint what to fix first.",
    };
  }
  return {
    level: "high",
    title: "A clean-up or rebuild is likely",
    body: "When this many signs apply, a rebuild is often quicker than patching. We’ll tell you honestly which makes sense.",
  };
};

const SignsChecklist = () => {
  const [ticked, setTicked] = useState(() => new Set());

  const toggle = (index) =>
    setTicked((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  const verdict = verdictFor(ticked.size);

  return (
    <div className={styles.checklist}>
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Which of these sound familiar?</legend>
        <ul className={styles.list}>
          {signs.map((sign, i) => (
            <li key={sign}>
              <label className={styles.item}>
                <input type="checkbox" className={styles.input} checked={ticked.has(i)} onChange={() => toggle(i)} />
                <span className={styles.box} aria-hidden="true">
                  <TickSvg bare />
                </span>
                <span className={styles.text}>{sign}</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>

      <div className={styles.result} data-level={verdict.level}>
        {/* Screen readers hear the new summary when a sign is ticked */}
        <div aria-live="polite" aria-atomic="true">
          <p className={styles.tally}>
            {ticked.size} of {signs.length} signs apply
          </p>
          <p className={styles.verdict}>{verdict.title}</p>
          <p className={styles.body}>{verdict.body}</p>
        </div>
        <div className={styles.actions}>
          <a href="#contact" className="btn">
            Book a template review
          </a>
          <a href="#template-checker" className={styles.link}>
            Run the free check <ArrowSvg />
          </a>
        </div>
      </div>
    </div>
  );
};

export default SignsChecklist;
