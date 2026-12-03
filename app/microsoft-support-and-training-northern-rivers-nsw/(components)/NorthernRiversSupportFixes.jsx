// app/microsoft-support-and-training-northern-rivers-nsw/(components)/NorthernRiversSupportFixes.jsx
// Bento grid of typical problems, one tile per part of the Microsoft stack,
// finished with a call-to-action tile. Each tile has its own background drawing
// from (svgs)/NorthernRiversFixArt.jsx, matched by id.
//
// `area` is the grid-area class (the desktop layout is in the stylesheet),
// `tone` is optional: "dark" or "accentTile" for a coloured tile, otherwise white,
// `large` marks the tiles that get bigger type and a bigger drawing.
import React from "react";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";
import { fixArt } from "../(svgs)/NorthernRiversFixArt";

import styles from "@/styles/northernRiversSupportFixes.module.scss";

// Typical problems, written as examples of the work rather than client stories
const fixes = [
  {
    id: "access",
    area: "areaA",
    tone: "dark",
    large: true,
    platform: "Access",
    problem:
      "Everyone has their own copy of the database, and no two behave the same.",
    fix: "Copies passed around by email and synced folders drift apart until forms disagree and records go missing. We split the database properly, keep one shared back end and set the front end to update itself, so every launch matches.",
    link: {
      href: "/blog/why-dropbox-fails-with-access-databases",
      label: "Why synced folders and Access clash",
    },
  },
  {
    id: "excel",
    area: "areaB",
    platform: "Excel",
    problem: "Someone typed over a formula and the quote is now wrong.",
    fix: "We trace every overwritten cell, lock what should not change and rebuild the logic as proper formulas, so quotes and rosters total correctly again.",
    link: {
      href: "/services/microsoft-excel/custom-excel-development",
      label: "Custom Excel development",
    },
  },
  {
    id: "wordPowerPoint",
    area: "areaC",
    platform: "Word and PowerPoint",
    problem:
      "Mail merge fills in blanks, and styles fall apart on other computers.",
    fix: "We repair the data link and the merge fields, then reset the styles and slide masters so the same file looks right on every machine.",
    link: {
      href: "/services/microsoft-word/mail-merge",
      label: "Mail merge help",
    },
  },
  {
    id: "outlook",
    area: "areaD",
    platform: "Outlook",
    problem: "Years of mail sit in old files on each computer.",
    fix: "We bring those archives into Microsoft 365, rebuild rules and shared mailboxes, and look at automatic sorting if volume is the real trouble.",
    link: { href: "/services/ai-email-triage", label: "AI email triage" },
  },
  {
    id: "powerApps",
    area: "areaE",
    tone: "accentTile",
    large: true,
    platform: "Power Apps and Power Automate",
    problem: "Approvals sit in the wrong inbox, and the app breaks on a phone.",
    fix: "We repair the approval path so requests reach the right person and chase themselves, and rework app screens that were only ever tested on a desktop.",
    link: {
      href: "/services/microsoft-power-platform/power-automate",
      label: "Power Automate repairs",
    },
  },
  {
    id: "copilot",
    area: "areaF",
    tone: "accentTile",
    large: true,
    platform: "Copilot and AI",
    problem: "Copilot cannot make sense of your spreadsheets.",
    fix: "Merged cells, blank rows and missing headers confuse it. We turn the data into clean tables and lay the groundwork so its answers can be trusted.",
    link: { href: "/services/copilot", label: "Copilot support" },
  },
  {
    id: "powerBi",
    area: "areaG",
    platform: "Power BI",
    problem: "The report takes minutes to open, so nobody does.",
    fix: "We slim the data model, trim heavy visuals and schedule refreshes properly, until the numbers appear when people ask for them.",
    link: {
      href: "/services/microsoft-power-platform/power-bi-data-integration",
      label: "Power BI data integration",
    },
  },
  {
    id: "sharePoint",
    area: "areaH",
    platform: "SharePoint and Microsoft 365",
    problem: "The shared drive moved to SharePoint and every shortcut broke.",
    fix: "We re-map libraries, repair links inside documents and set permissions by team, so people find files where they expect them.",
    link: {
      href: "/services/microsoft-power-platform/sharepoint-consulting-and-development",
      label: "SharePoint consulting",
    },
  },
  {
    id: "vba",
    area: "areaI",
    platform: "VBA and legacy",
    problem:
      "A macro points at a folder or printer that is about to disappear.",
    fix: "We remove hard-coded paths, update the code for current Office and test it on the new machine before the old one is retired.",
    link: {
      href: "/services/activex-vbscript-migration",
      label: "ActiveX and VBScript migration",
    },
  },
];

// Drawing for the call-to-action tile
const CtaArt = fixArt.cta;

// Builds the class list for a tile from its layout flags
const tileClass = (fix) =>
  [
    styles.tile,
    styles[fix.area],
    fix.tone && styles[fix.tone],
    fix.large && styles.large,
  ]
    .filter(Boolean)
    .join(" ");

const Arrow = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M6 3l5 5-5 5"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const NorthernRiversSupportFixes = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      {/* ── Header ── */}
      <AnimateOnScroll animation="fade-up" duration={0.6}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>Fixes</p>
          <h2 className={styles.heading}>
            Typical problems,{" "}
            <span className={styles.accent}>sorted properly.</span>
          </h2>
          <p className={styles.lead}>
            Nine typical jobs, one for each part of the Microsoft stack. If
            yours is not here, send it anyway.
          </p>
        </div>
      </AnimateOnScroll>

      {/* ── Bento grid: tiles are direct children of the grid ── */}
      <ul className={styles.grid}>
        {fixes.map((fix) => {
          const Art = fixArt[fix.id];

          return (
            <li key={fix.id} className={tileClass(fix)}>
              <Art className={styles.art} />

              <div className={styles.content}>
                <p className={styles.platform}>{fix.platform}</p>
                <h3 className={styles.problem}>{fix.problem}</h3>
                <p className={styles.fix}>{fix.fix}</p>
                <Link href={fix.link.href} className={styles.link}>
                  {fix.link.label}
                  <Arrow />
                </Link>
              </div>
            </li>
          );
        })}

        {/* Call-to-action tile closes the grid */}
        <li className={`${styles.tile} ${styles.areaCta} ${styles.dark}`}>
          <CtaArt className={styles.art} />

          <div className={styles.content}>
            <p className={styles.platform}>Not on the list?</p>
            <h3 className={styles.problem}>
              Send us the file that is giving you trouble.
            </h3>
            <p className={styles.fix}>
              Tell us what is happening and we will say honestly whether it is a
              quick fix, a health check or a bigger job.
            </p>
            <a href="#contact" className={`btn ${styles.cta}`}>
              Ask for help
            </a>
          </div>
        </li>
      </ul>
    </div>
  </section>
);

export default NorthernRiversSupportFixes;
