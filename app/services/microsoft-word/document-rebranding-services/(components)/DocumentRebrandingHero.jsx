// app/services/microsoft-word/document-rebranding-services/(components)/DocumentRebrandingHero.jsx
// Server component for the Document Rebranding hero. Holds the eyebrow, H1, lede,
// one caption per beat and the CTAs, so crawlers read everything in the first
// HTML response. The 3D scene runs on tablet and desktop; phones get the
// CSS-only DocumentRebrandingHeroMobile instead, and CSS rotates the captions.

import Link from "next/link";
// Same module as the client half, so class names match
import styles from "@/styles/documentRebrandingHero.module.scss";
// Phone animation styles: the desktopOnly wrapper, caption rotation and pause toggle
import mobileStyles from "@/styles/documentRebrandingHeroMobile.module.scss";
// Client half: canvas, stage, step buttons and pause (tablet and desktop)
import DocumentRebrandingHeroScene from "./DocumentRebrandingHeroScene";
// CSS-only phone animation (server component)
import DocumentRebrandingHeroMobile from "./DocumentRebrandingHeroMobile";
// Arrow for the secondary text link
import { ArrowIcon } from "../(svgs)/DocumentRebrandingHeroSvgs";

const DocumentRebrandingHero = () => {
  // Each caption gets both modules' classes, plus its index (--i) for the phone rotation
  const captionClass = `${styles.caption} ${mobileStyles.caption}`;

  return (
    // data-beat="0" so the first caption shows before (or without) JavaScript
    <section className={styles.hero} data-beat="0">
      <div className={styles.intro}>
        <p className={styles.eyebrow}>Microsoft Word rebranding</p>
        <h1 className={styles.title}>
          Document Rebranding Services for a{" "}
          <span className={styles.accent}>Fresh, On-Brand Look</span>
        </h1>
        <p className={styles.lede}>
          New logo, colours or fonts? We rebuild your templates on the new brand and bring every
          existing document across, so nothing goes out looking like the old business.
        </p>
      </div>

      {/* One caption per beat, same order as BEATS in the timeline */}
      <ol className={styles.captions}>
        <li className={captionClass} data-i="0" style={{ "--i": 0 }}>
          A new logo has been approved, but every letterhead, report and proposal still carries a
          different version of the old one, in colours nobody signed off.
        </li>
        <li className={captionClass} data-i="1" style={{ "--i": 1 }}>
          We rebuild each template on your new brand with real styles, headers and Quick Parts, then
          bring existing files across through our{" "}
          <Link href="/services/microsoft-word/word-template-conversions">
            Word template conversions
          </Link>
          .
        </li>
        <li className={captionClass} data-i="2" style={{ "--i": 2 }}>
          Every document now leaves the business on brand and stays that way when staff edit it.
          We&apos;ve been building{" "}
          <Link href="/services/microsoft-word">Microsoft Word templates</Link> for Australian
          organisations since 2000.
        </li>
      </ol>

      {/* display: contents from tablet up, so the scene's pieces stay grid items */}
      <div className={mobileStyles.desktopOnly}>
        <DocumentRebrandingHeroScene />
      </div>

      <DocumentRebrandingHeroMobile />

      <div className={styles.actions}>
        <a href="#contact" className="btn">
          Request a rebranding quote
        </a>
        <Link href="/case-studies/advisory-branding-template-rollout" className={styles.link}>
          See a template suite rebuild
          <ArrowIcon />
        </Link>
        {/* Phones only: pause without JavaScript (WCAG 2.2.2), read by CSS :has() */}
        <label className={mobileStyles.toggle}>
          <input type="checkbox" className={mobileStyles.pause} />
          <span className={mobileStyles.hidden}>Pause animation</span>
        </label>
      </div>
    </section>
  );
};

export default DocumentRebrandingHero;
