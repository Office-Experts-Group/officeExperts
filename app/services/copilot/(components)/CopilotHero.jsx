// app/services/copilot/(components)/CopilotHero.jsx
// Server component for the Copilot hero. Holds the eyebrow, H1, lede, one
// caption per beat and the CTAs, so crawlers read everything in the first HTML
// response. The three.js particles run on tablet and desktop. Phones get the
// CSS-only CopilotHeroMobile instead, and CSS rotates the captions.

import Link from "next/link";
// Same module as the client half, so class names match
import styles from "@/styles/copilotHero.module.scss";
// Phone animation styles: the desktopOnly wrapper and the caption rotation
import mobileStyles from "@/styles/copilotHeroMobile.module.scss";
// Client half: canvas, stage, step buttons and pause (tablet and desktop)
import CopilotHeroScene from "./CopilotHeroScene";
// CSS-only phone animation (server component, no JavaScript)
import CopilotHeroMobile from "./CopilotHeroMobile";

const CopilotHero = () => {
  // One caption per beat, in the same order as BEATS in the timeline. The links
  // jump to the matching card further down the page (CopilotApps.jsx)
  const captions = [
    <>
      Copilot drafts from your own files. With the right{" "}
      <a href="#word">templates in Word</a>, it follows your house style instead
      of producing generic text.
    </>,
    <>
      Ask your spreadsheets questions in plain English. We fit{" "}
      <a href="#excel">Copilot in Excel</a> around the reports and macros you
      already rely on.
    </>,
    <>
      Long email threads become a few clear points and a draft reply, so your
      team spends less of the day in <a href="#outlook">Outlook</a>.
    </>,
    <>
      Meetings turn into decisions and follow-up tasks.{" "}
      <a href="#teams">Copilot in Teams</a> keeps the record, so nobody has to
      replay the call.
    </>,
    <>
      Describe a workflow and watch it take shape in{" "}
      <a href="#power-platform">Power Platform</a>. We have been Microsoft
      specialists since 2000.
    </>,
  ];

  return (
    // data-beat="0" so the first caption shows before (or without) JavaScript
    <section
      className={styles.hero}
      aria-labelledby="copilot-heading"
      data-beat="0"
    >
      <div className={styles.intro}>
        <p className={styles.eyebrow}>Microsoft 365 Copilot</p>
        <h1 id="copilot-heading" className={styles.title}>
          Microsoft 365 Copilot consulting,{" "}
          <span className={styles.accent}>without the AI hype</span>
        </h1>
        <p className={styles.lede}>
          Copilot works inside your Office apps with your own files, emails and
          meetings. We start with a{" "}
          <Link href="#delivery">readiness assessment</Link>, then set it up and
          train your team.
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
        <CopilotHeroScene />
      </div>

      <CopilotHeroMobile />

      {/* tel: clicks are picked up by the existing GTM phone-click trigger */}
      <div className={styles.actions}>
        <a href="#contact" className="btn">
          Get a free assessment
        </a>
        <a href="tel:1300102810" className={styles.link}>
          Call 1300 102 810
        </a>
      </div>
    </section>
  );
};

export default CopilotHero;
