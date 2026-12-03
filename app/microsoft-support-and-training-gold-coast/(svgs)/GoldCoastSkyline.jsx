// app/microsoft-support-and-training-gold-coast/(svgs)/GoldCoastSkyline.jsx
// Decorative Gold Coast skyline: generic towers, a sun and the sea. It shows no
// data and makes no claim, so it is hidden from screen readers. Classes come from
// the intro's own stylesheet.
import React from "react";

import styles from "@/styles/goldCoastSupportIntro.module.scss";

// x, width and height of each tower; the ground line is at y = 270
const towers = [
  { x: 30, w: 40, h: 110 },
  { x: 78, w: 34, h: 170 },
  { x: 120, w: 46, h: 230 },
  { x: 174, w: 36, h: 140 },
  { x: 218, w: 44, h: 190 },
  { x: 270, w: 34, h: 120 },
  { x: 312, w: 40, h: 90 },
];

const GoldCoastSkyline = () => (
  <svg
    className={styles.art}
    viewBox="0 0 400 360"
    aria-hidden="true"
    focusable="false"
  >
    <circle className={styles.skySun} cx="300" cy="84" r="38" />

    {towers.map((t) => (
      <g key={t.x}>
        <rect className={styles.skyTower} x={t.x} y={270 - t.h} width={t.w} height={t.h} rx="3" />
        {/* Three columns of dashed lines read as lit windows */}
        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            className={styles.skyWindows}
            x1={t.x + t.w * f}
            x2={t.x + t.w * f}
            y1={270 - t.h + 16}
            y2="260"
          />
        ))}
      </g>
    ))}

    {/* Spire on the tallest tower */}
    <line className={styles.skyWindows} x1="143" x2="143" y1="14" y2="40" />

    <path className={styles.skyWave} d="M10 296q20-12 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0" />
    <path className={styles.skyWaveSoft} d="M10 322q20-12 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0" />
  </svg>
);

export default GoldCoastSkyline;
