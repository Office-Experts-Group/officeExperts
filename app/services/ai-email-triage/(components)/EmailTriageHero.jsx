// app/services/ai-email-triage/(components)/EmailTriageHero.jsx
// Server component for the AI email triage hero. Holds the eyebrow, H1, lede,
// one caption per beat and the CTAs, so crawlers read everything in the first
// HTML response. The three.js prism runs on tablet and desktop. Phones get the
// CSS-only EmailTriageHeroMobile instead, and CSS rotates the captions.

import Link from "next/link";
// Same module as the client half, so class names match
import styles from "@/styles/emailTriageHero.module.scss";
// Phone animation styles: the desktopOnly wrapper and the caption rotation
import mobileStyles from "@/styles/emailTriageHeroMobile.module.scss";
// Client half: canvas, stage, step buttons and pause (tablet and desktop)
import EmailTriageHeroScene from "./EmailTriageHeroScene";
// CSS-only phone animation (server component, no JavaScript)
import EmailTriageHeroMobile from "./EmailTriageHeroMobile";

const EmailTriageHero = () => {
  // One caption per beat, in the same order as BEATS in the timeline
  const captions = [
    <>
      Complaints, invoices and sales leads all land in the same shared inbox, and
      someone has to open every one to find out which is which.
    </>,
    <>
      AI reads each email for meaning, so &ldquo;our site is down&rdquo; is
      treated as urgent even though nobody wrote that word.
    </>,
    <>
      Every message gets a category and a priority. Compare the{" "}
      <a href="#approaches">three ways we can build it</a>.
    </>,
    <>
      Urgent issues alert Teams, invoices are filed and enquiries reach your CRM,
      often through{" "}
      <Link href="/services/microsoft-power-platform">Power Platform</Link>{" "}
      flows.
    </>,
    <>
      We fit it to the Microsoft 365 you already own, or code a custom agent. We
      have been Microsoft specialists since 2000.
    </>,
  ];

  return (
    // data-beat="0" so the first caption shows before (or without) JavaScript
    <section
      className={styles.hero}
      aria-labelledby="email-triage-heading"
      data-beat="0"
    >
      <div className={styles.intro}>
        <p className={styles.eyebrow}>AI email triage</p>
        <h1 id="email-triage-heading" className={styles.title}>
          Let AI read the inbox,{" "}
          <span className={styles.accent}>so your team doesn&apos;t have to</span>
        </h1>
        <p className={styles.lede}>
          We build AI email triage that sorts, prioritises and routes your
          incoming mail inside Microsoft 365.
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
        <EmailTriageHeroScene />
      </div>

      <EmailTriageHeroMobile />

      {/* tel: clicks are picked up by the existing GTM phone-click trigger */}
      <div className={styles.actions}>
        <a href="#contact" className="btn">
          Get a free consultation
        </a>
        <a href="tel:1300102810" className={styles.link}>
          Call 1300 102 810
        </a>
      </div>
    </section>
  );
};

export default EmailTriageHero;
