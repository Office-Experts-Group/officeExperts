// app/services/dashboards/(components)/DashboardsHero.jsx
// Server component for the dashboards hero. Holds the eyebrow, H1, lede, one
// caption per beat and the CTAs, so crawlers read everything in the first HTML
// response. The three.js blocks run on tablet and desktop. Phones get the
// CSS-only DashboardsHeroMobile instead, and CSS rotates the captions.

import Link from "next/link";
// Same module as the client half, so class names match
import styles from "@/styles/dashboardsHero.module.scss";
// Phone animation styles: the desktopOnly wrapper and the caption rotation
import mobileStyles from "@/styles/dashboardsHeroMobile.module.scss";
// Client half: canvas, stage, step buttons and pause (tablet and desktop)
import DashboardsHeroScene from "./DashboardsHeroScene";
// CSS-only phone animation (server component, no JavaScript)
import DashboardsHeroMobile from "./DashboardsHeroMobile";

const DashboardsHero = () => {
  // One caption per beat, in the same order as BEATS in the timeline
  const captions = [
    <>
      Your figures sit in accounting software, databases, spreadsheets and
      Microsoft 365. We <a href="#sources-heading">connect every source</a> into
      one model.
    </>,
    <>
      We build the dashboard on top, so nobody spends hours each month exporting
      and pasting it all together.
    </>,
    <>
      <a href="#ai-dashboards">AI watches each refresh</a> and tells the right
      person when something moves.
    </>,
    <>
      Ask why a number changed in plain English and get an answer drawn from your
      own data.
    </>,
    <>
      Building reports since 2000.{" "}
      <a href="#platforms-heading">Compare the three platforms</a> to see which
      suits you.
    </>,
  ];

  return (
    // data-beat="0" so the first caption shows before (or without) JavaScript
    <section
      className={styles.hero}
      aria-labelledby="dashboards-heading"
      data-beat="0"
    >
      <div className={styles.intro}>
        <p className={styles.eyebrow}>Dashboard development</p>
        <h1 id="dashboards-heading" className={styles.title}>
          Business dashboards that are{" "}
          <span className={styles.accent}>always up to date</span>
        </h1>
        <p className={styles.lede}>
          Power BI, Excel and web dashboards that bring all your data into one
          view.
        </p>
      </div>

      {/* --i times each caption's turn in the phone rotation */}
      <ol className={styles.captions}>
        {captions.map((caption, index) => (
          <li
            key={index}
            className={`${styles.caption} ${mobileStyles.caption}`}
            style={{ "--i": index }}
          >
            {caption}
          </li>
        ))}
      </ol>

      {/* Box-less from tablet up, hidden on phones */}
      <div className={mobileStyles.desktopOnly}>
        <DashboardsHeroScene />
      </div>

      <DashboardsHeroMobile />

      <div className={styles.actions}>
        <a href="#contact" className="btn">
          Book a free consultation
        </a>
        <Link href="#dashboard-demos" className={styles.link}>
          Watch the demos
        </Link>
      </div>
    </section>
  );
};

export default DashboardsHero;
