// app/services/app-and-custom-development/(components)/CustomDevHero.jsx
// Server component for the custom development hero. Holds the eyebrow, H1,
// lede, one caption per beat and the CTAs, so crawlers read everything in the
// first HTML response. The client half adds the canvas, stage and controls.

import Link from "next/link";
// Same module as the client half, so class names match
import styles from "@/styles/customDevHero.module.scss";
// Client half: canvas, stage, step buttons and pause
import CustomDevHeroScene from "./CustomDevHeroScene";

const CustomDevHero = () => (
  // data-beat="0" so the first caption shows before (or without) JavaScript
  <section className={styles.hero} data-beat="0">
    <div className={styles.intro}>
      <p className={styles.eyebrow}>Built for your business</p>
      <h1 className={styles.title}>
        Custom app and{" "}
        <span className={styles.accent}>software development</span>
      </h1>
      <p className={styles.lede}>
        We work out why it is under-performing, then build the fix: a new
        application, a rebuilt website or a smarter connection between the
        systems you already own.
      </p>
    </div>

    {/* One caption per beat, same order as BEATS in the timeline */}
    <ol className={styles.captions}>
      <li className={styles.caption} data-i="0">
        Slow pages, data typed in twice and tools that only run on one PC all
        cost you time and customers. We start by finding out why.
      </li>
      <li className={styles.caption} data-i="1">
        We rebuild ageing tools as fast Next.js and React applications, with
        validated forms and automatic calculations, like this{" "}
        <Link href="/case-studies/custom-quoting-tool">React quoting tool</Link>
        .
      </li>
      <li className={styles.caption} data-i="2">
        SQL Server, SharePoint, your CRM and AI agents are joined through{" "}
        <Link href="/services/microsoft-365-api-integration">secure APIs</Link>,
        so information is entered once and appears everywhere.
      </li>
      <li className={styles.caption} data-i="3">
        Single sign-on and role-based access let each person use the account
        they already have and see only what they should.
      </li>
      <li className={styles.caption} data-i="4">
        One system, live on phone and desktop, from Australian developers
        building custom software since 2000. See our{" "}
        <Link href="/case-studies/film-crew-booking-system-access-nextjs-rebuild">
          Next.js booking system rebuild
        </Link>
        .
      </li>
    </ol>

    <CustomDevHeroScene />

    <div className={styles.actions}>
      <a href="#contact" className="btn">
        Book a free consultation
      </a>
      <a href="#how-we-can-help" className={styles.link}>
        See how we can help
        <svg
          width="16"
          height="16"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 10h12M12 5l5 5-5 5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </a>
    </div>
  </section>
);

export default CustomDevHero;
