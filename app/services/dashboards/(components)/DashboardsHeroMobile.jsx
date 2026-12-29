// app/services/dashboards/(components)/DashboardsHeroMobile.jsx
// Phone version of the dashboards hero: one live report screen. Its sources
// check in, the figures count up, Queensland drops and an alert, a question and
// its answer arrive. Server component: no JavaScript and no images.
// Timing lives in styles/dashboardsHeroMobile.module.scss.

// Screen, chart and keyframes
import styles from "@/styles/dashboardsHeroMobile.module.scss";

const sources = ["Xero", "SQL", "Excel", "365"];
// Bar heights as a share of the chart, in the same order as the desktop scene
const states = [
  ["NSW", 0.95],
  ["VIC", 0.84],
  ["QLD", 0.74],
  ["WA", 0.55],
  ["SA", 0.42],
  ["TAS", 0.32],
];

const DashboardsHeroMobile = () => (
  <div className={styles.phone}>
    {/* Decorative: the captions underneath carry the meaning */}
    <div className={styles.scene} aria-hidden="true">
      <ul className={styles.sources}>
        {sources.map((source, i) => (
          <li key={source} style={{ "--s": i }}>
            {source}
          </li>
        ))}
      </ul>

      <div className={styles.screen}>
        <div className={styles.kpis}>
          <p>
            Revenue
            {/* The number is drawn by a CSS counter */}
            <strong className={styles.revenue} />
          </p>
          <p>
            Gross margin
            <strong className={styles.margin} />
          </p>
        </div>

        <div className={styles.chart}>
          {states.map(([name, height], i) => (
            <div
              key={name}
              className={`${styles.column} ${name === "QLD" ? styles.problem : ""}`}
              style={{ "--h": height, "--c": i }}
            >
              <span className={styles.bar} />
              <span className={styles.state}>{name}</span>
            </div>
          ))}
        </div>

        <div className={styles.messages}>
          <p className={styles.alert}>QLD margin is down. Alert sent</p>
          <p className={styles.question}>Why did it drop?</p>
          <p className={styles.answer}>Freight costs rose 14%</p>
        </div>
      </div>
    </div>

    {/* Pause without JavaScript (WCAG 2.2.2): CSS reads the checked state */}
    <label className={styles.toggle}>
      <input type="checkbox" className={styles.pause} />
      <span className={styles.hidden}>Pause animation</span>
    </label>
  </div>
);

export default DashboardsHeroMobile;
