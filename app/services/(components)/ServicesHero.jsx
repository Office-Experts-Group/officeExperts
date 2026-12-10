// app/services/(components)/ServicesHero.jsx
// Server component for the services hub hero. Holds the eyebrow, H1, lede,
// one caption per beat and the CTAs, so crawlers read everything in the first
// HTML response. The client half adds the canvas, stage and controls.

import Link from "next/link";
// Same module as the client half, so class names match
import styles from "@/styles/servicesHero.module.scss";
// Client half: canvas, stage, step buttons and pause
import ServicesHeroScene from "./ServicesHeroScene";
// Arrow used by the secondary CTA (same icon as the rest of the hub)
import { ArrowIcon } from "../(svgs)/ArrowIcon";

const ServicesHero = () => (
  // data-beat="0" so the first caption shows before (or without) JavaScript
  <section className={styles.hero} data-beat="0">
    <div className={styles.intro}>
      <p className={styles.eyebrow}>Office Experts services</p>
      <h1 className={styles.title}>
        Microsoft Consulting and Custom Software Solutions{" "}
        <span className={styles.accent}>for Your Business</span>
      </h1>
      <p className={styles.lede}>
        Excel, Word, Access and PowerPoint, the Power Platform, Microsoft 365,
        Azure and AI, plus custom code in JavaScript, Python, VBA, SQL and .NET.
        One team builds, fixes and supports the whole stack.
      </p>
    </div>

    {/* One caption per beat, same order as BEATS in the timeline */}
    <ol className={styles.captions}>
      <li className={styles.caption} data-i="0">
        Spreadsheets that break, approvals chased by email, files stuck on one
        laptop and macros nobody can maintain. Most businesses have a few of
        these at once, across several platforms.
      </li>
      <li className={styles.caption} data-i="1">
        We start where your team works: Excel workbooks, Access databases,
        PowerPoint decks and{" "}
        <Link href="/services/microsoft-word">Word templates</Link> rebuilt to
        be fast, accurate and on-brand.
      </li>
      <li className={styles.caption} data-i="2">
        Then we connect the work. Power Apps, Power Automate, Power BI and Power
        Pages move data and approvals without anyone chasing them, built by our{" "}
        <Link href="/services/microsoft-power-platform">Power Platform team</Link>.
      </li>
      <li className={styles.caption} data-i="3">
        Underneath sits{" "}
        <Link href="/services/microsoft-office-365">Microsoft 365</Link>,
        SharePoint, Azure and SQL Server, so your data is secure, shared and
        reachable from anywhere.
      </li>
      <li className={styles.caption} data-i="4">
        When off-the-shelf will not do, we write it in JavaScript, Python, VBA,
        SQL, .NET, PHP or React Native, or build{" "}
        <Link href="/services/ai-agent-development">custom AI agents</Link> that
        work across your systems.
      </li>
      <li className={styles.caption} data-i="5">
        One team of 25 plus programmers, established in 2000, covering every
        layer. Tell us the problem and we bring in the right specialists,
        remotely or on-site across Australia.
      </li>
    </ol>

    <ServicesHeroScene />

    <div className={styles.actions}>
      <a href="#contact" className="btn">
        Get a free consultation
      </a>
      <a href="#ai-and-automation" className={styles.link}>
        Explore our services
        <ArrowIcon />
      </a>
    </div>
  </section>
);

export default ServicesHero;
