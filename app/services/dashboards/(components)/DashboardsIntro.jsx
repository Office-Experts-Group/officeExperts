// app/services/dashboards/(components)/DashboardsIntro.jsx
// Positioning copy and proof points under the DashboardsHero.
// Server component, no client JavaScript required.
import Link from "next/link";

// Section layout (source: styles/dashboardsIntro.module.scss)
import styles from "@/styles/dashboardsIntro.module.scss";

// Proof points shown beneath the copy
const stats = [
  { num: "2000", label: "Building reports since" },
  { num: "25+", label: "Developers Australia-wide" },
  { num: "3", label: "Platforms: Power BI, Excel, web" },
];

const DashboardsIntro = () => {
  return (
    <section className={styles.section} aria-labelledby="intro-heading">
      <div className={styles.inner}>
        <header className={styles.header}>
          <span className={styles.eyebrow}>A picture can paint 1000 words</span>
          <h2 id="intro-heading" className={styles.heading}>
            Your numbers in{" "}
            <span className={styles.accent}>one place.</span>
          </h2>
        </header>

        <div>
          <div className={styles.body}>
            <p>
              Most businesses already have the data they need. It's often spread
              across accounting software, a CRM, spreadsheets and Microsoft 365,
              and requires someone to spend hours each month exporting and
              pasting it all together. We build dashboards that do that work
              automatically, by creating a solid foundation and connectivity
              between all your data sources, the important decisions are made
              with live, up-to-date figures.
            </p>
            <p>
              Our developers build reporting dashboards in Power BI, Excel and
              custom web applications, and we can now add{" "}
              <Link href="#ai-dashboards">
                AI that can further automate data manipulation, watch for
                problems and answer questions in plain English
              </Link>
              .
            </p>
          </div>

          <ul className={styles.stats}>
            {stats.map(({ num, label }) => (
              <li key={label}>
                <span className={styles.statNum}>{num}</span>
                <span className={styles.statLabel}>{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default DashboardsIntro;
