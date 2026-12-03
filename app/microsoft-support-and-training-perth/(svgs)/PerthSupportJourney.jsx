// app/microsoft-support-and-training-perth/(svgs)/PerthSupportJourney.jsx
// Intro illustration: the four stages of a support job, top to bottom. Original line
// glyphs only. Colours come from perthSupportIntro.module.scss, which owns the intro styling.
import React from "react";

import styles from "@/styles/perthSupportIntro.module.scss";

const PerthSupportJourney = () => (
  <svg
    viewBox="0 0 560 400"
    className={styles.chart}
    role="img"
    aria-labelledby="perth-journey-title perth-journey-desc"
  >
    <title id="perth-journey-title">How a support job runs</title>
    <desc id="perth-journey-desc">
      Four stages: you describe the problem, we find the cause, we fix and test
      it, and your team learns what changed and why.
    </desc>

    {/* Dashed path joining the four stages */}
    <path className={styles.path} d="M52 60V340" />

    {/* 1. Describe: a speech bubble with an exclamation mark */}
    <circle className={styles.node} cx="52" cy="60" r="30" />
    <path className={styles.glyph} d="M38 52h28v14H56l-6 7v-7h-12z M52 56v5" />
    <text
      className={styles.stageTitle}
      x="108"
      y="56"
      fontFamily="var(--font-aptos)"
    >
      You describe it
    </text>
    <text
      className={styles.stageText}
      x="108"
      y="82"
      fontFamily="var(--font-aptos)"
    >
      A file, report or flow that has stopped behaving
    </text>

    {/* 2. Diagnose: a magnifying glass */}
    <circle className={styles.node} cx="52" cy="160" r="30" />
    <circle className={styles.glyph} cx="49" cy="157" r="9" />
    <path className={styles.glyph} d="M56 164l9 9" />
    <text
      className={styles.stageTitle}
      x="108"
      y="156"
      fontFamily="var(--font-aptos)"
    >
      We find the cause
    </text>
    <text
      className={styles.stageText}
      x="108"
      y="182"
      fontFamily="var(--font-aptos)"
    >
      Not just the symptom you can see
    </text>

    {/* 3. Fix: a tick */}
    <circle className={styles.node} cx="52" cy="260" r="30" />
    <path className={styles.glyph} d="M40 260l9 9 15-18" />
    <text
      className={styles.stageTitle}
      x="108"
      y="256"
      fontFamily="var(--font-aptos)"
    >
      We fix and test it
    </text>
    <text
      className={styles.stageText}
      x="108"
      y="282"
      fontFamily="var(--font-aptos)"
    >
      Repaired and checked before hand-back
    </text>

    {/* 4. Teach: two people, drawn as heads and shoulders; the end of the path is filled */}
    <circle className={styles.nodeEnd} cx="52" cy="340" r="30" />
    <circle className={styles.glyphDark} cx="44" cy="333" r="5" />
    <circle className={styles.glyphDark} cx="60" cy="333" r="5" />
    <path
      className={styles.glyphDark}
      d="M35 351c0-6 4-9 9-9s9 3 9 9M51 351c0-6 4-9 9-9s9 3 9 9"
    />
    <text
      className={styles.stageTitle}
      x="108"
      y="336"
      fontFamily="var(--font-aptos)"
    >
      Your team learns why
    </text>
    <text
      className={styles.stageText}
      x="108"
      y="362"
      fontFamily="var(--font-aptos)"
    >
      A short walkthrough of what changed
    </text>
  </svg>
);

export default PerthSupportJourney;
