// app/services/microsoft-word/document-rebranding-services/(components)/DocumentRebrandingHero.jsx
// Server component for the Document Rebranding hero. Holds the eyebrow, H1, lede,
// one caption per beat and the CTAs, so crawlers read everything in the first
// HTML response. The client half adds the canvas, stage and controls.

import Link from "next/link";
// Same module as the client half, so class names match
import styles from "@/styles/documentRebrandingHero.module.scss";
// Client half: canvas, stage, step buttons and pause
import DocumentRebrandingHeroScene from "./DocumentRebrandingHeroScene";
// Arrow for the secondary text link
import { ArrowIcon } from "../(svgs)/DocumentRebrandingHeroSvgs";

const DocumentRebrandingHero = () => (
  // data-beat="0" so the first caption shows before (or without) JavaScript
  <section className={styles.hero} data-beat="0">
    <div className={styles.intro}>
      <p className={styles.eyebrow}>Microsoft Word rebranding</p>
      <h1 className={styles.title}>
        Document Rebranding Services for a{" "}
        <span className={styles.accent}>Fresh, On-Brand Look</span>
      </h1>
      <p className={styles.lede}>
        New logo, colours or fonts? We rebuild your templates on the new brand and
        bring every existing document across, so nothing goes out looking like the
        old business.
      </p>
    </div>

    {/* One caption per beat, same order as BEATS in the timeline */}
    <ol className={styles.captions}>
      <li className={styles.caption} data-i="0">
        A new logo has been approved, but every letterhead, report and proposal
        still carries a different version of the old one, in colours nobody signed
        off.
      </li>
      <li className={styles.caption} data-i="1">
        We rebuild each template on your new brand with real styles, headers and
        Quick Parts, then bring existing files across through our{" "}
        <Link href="/services/microsoft-word/word-template-conversions">
          Word template conversions
        </Link>
        .
      </li>
      <li className={styles.caption} data-i="2">
        Every document now leaves the business on brand and stays that way when
        staff edit it. We&apos;ve been building{" "}
        <Link href="/services/microsoft-word">Microsoft Word templates</Link> for
        Australian organisations since 2000.
      </li>
    </ol>

    <DocumentRebrandingHeroScene />

    <div className={styles.actions}>
      <a href="#contact" className="btn">
        Request a rebranding quote
      </a>
      <Link href="/case-studies/advisory-branding-template-rollout" className={styles.link}>
        See a template suite rebuild
        <ArrowIcon />
      </Link>
    </div>
  </section>
);

export default DocumentRebrandingHero;
