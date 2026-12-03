// app/microsoft-support-and-training-gold-coast/(svgs)/GoldCoastTrainingSession.jsx
// A screen-share training session: a shared worksheet on a big screen with a
// cursor on it, and a row of attendee tiles underneath. Decorative, so hidden
// from screen readers. Classes come from the Training stylesheet.
import React from "react";

import styles from "@/styles/goldCoastSupportTraining.module.scss";

const GoldCoastTrainingSession = () => (
  <svg
    className={styles.art}
    viewBox="0 0 320 240"
    aria-hidden="true"
    focusable="false"
  >
    {/* Shared screen */}
    <rect className={styles.artLine} x="20" y="16" width="280" height="150" rx="12" />
    <path className={styles.artLine} d="M20 42H300" />
    <circle className={styles.artFill} cx="38" cy="29" r="3" />
    <circle className={styles.artFill} cx="50" cy="29" r="3" />
    <circle className={styles.artFill} cx="62" cy="29" r="3" />

    {/* Worksheet with one highlighted row */}
    <rect className={styles.artSoft} x="40" y="86" width="240" height="22" />
    <path
      className={styles.artLine}
      d="M40 64H280M40 86H280M40 108H280M40 130H280M120 54V150M200 54V150"
    />

    {/* Cursor pointing at the highlighted row */}
    <path className={styles.artSolid} d="M214 96L214 126L222 118L228 132L234 129L228 116L240 116Z" />

    {/* Attendee tiles */}
    {[20, 92, 164, 236].map((x) => (
      <g key={x}>
        <rect className={styles.artLine} x={x} y="182" width="64" height="46" rx="10" />
        <circle className={styles.artSoft} cx={x + 32} cy="198" r="8" />
        <path className={styles.artLine} d={`M${x + 16} 224C${x + 18} 212 ${x + 46} 212 ${x + 48} 224`} />
      </g>
    ))}
  </svg>
);

export default GoldCoastTrainingSession;
