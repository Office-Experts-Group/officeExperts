// app/microsoft-support-and-training-gold-coast/(svgs)/GoldCoastTideChart.jsx
// Illustrative "tide chart" of a year: crests are holiday and event peaks, the
// shaded troughs are the quiet windows for repair and training. Not real data,
// and the intro caption says so. Classes come from the intro's own stylesheet.
import React from "react";

import styles from "@/styles/goldCoastSupportIntro.module.scss";

// One path for the line, reused (closed to the baseline) for the soft fill
const wave =
  "M20 250 C30 250 35 100 49 100 S85 250 105 250 S150 100 164 100 S200 250 222 250 S266 100 280 100 S316 250 337 250 S381 100 395 100 S430 250 445 250 S470 130 500 110";

const GoldCoastTideChart = () => (
  <svg
    className={styles.chart}
    viewBox="0 0 520 330"
    role="img"
    aria-labelledby="gold-coast-tide-title"
  >
    <title id="gold-coast-tide-title">
      Illustrative chart of a year: busy holiday and event peaks with quieter
      windows between them, which are the best times to repair and train.
    </title>

    {/* Quiet windows between the crests */}
    {[83, 200, 315, 423].map((x) => (
      <rect
        key={x}
        className={styles.tideBand}
        x={x}
        y="56"
        width="44"
        height="224"
        rx="10"
      />
    ))}

    <path className={styles.tideArea} d={`${wave} L500 280 L20 280 Z`} />
    <path className={styles.tideLine} d={wave} />
    <line className={styles.tideBase} x1="20" y1="280" x2="500" y2="280" />

    {/* Month initials, 40 units apart */}
    {["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"].map(
      (month, i) => (
        <text
          key={i}
          className={styles.tideMonth}
          x={40 + i * 40}
          y="306"
        >
          {month}
        </text>
      ),
    )}

    {/* Key */}
    <circle className={styles.tideKeyDot} cx="28" cy="24" r="5" />
    <text className={styles.tideKey} x="40" y="28">
      Busy weeks
    </text>
    <rect className={styles.tideKeyBand} x="150" y="17" width="18" height="14" rx="4" />
    <text className={styles.tideKey} x="176" y="28">
      Quiet window: repair and train
    </text>
  </svg>
);

export default GoldCoastTideChart;
