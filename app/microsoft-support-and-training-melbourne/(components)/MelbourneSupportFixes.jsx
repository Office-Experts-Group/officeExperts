// microsoft-support-and-training-melbourne/(components)/MelbourneSupportFixes.jsx
import React from "react";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";

// Keyed illustrations: faint background glyphs on the small tiles, larger
// scenes on the `large` tiles
import { fixArt } from "../(svgs)/MelbourneFixArt";

import styles from "@/styles/melbourneSupportFixes.module.scss";

// One entry per bento tile. The id doubles as the grid-area class on desktop.
// - theme: optional colour (themeAccent, themeDark, themeBlack); none = white
// - large: the illustration fills the empty space instead of sitting faintly behind the text
// - row: large tile that puts its illustration beside the text on desktop
const fixes = [
  {
    id: "excel",
    theme: "themeAccent",
    large: true,
    platform: "Excel",
    title: "The board pack and the working file disagree",
    problem:
      "Hardcoded overrides and a hidden circular reference mean nobody can say which number is right at month-end.",
    fix: "We trace every override, restore the logic and add reconciliation checks, ideally before EOFY.",
    href: "/services/microsoft-excel/pivot-tables-charts-and-reporting-solutions",
    linkText: "Pivot tables and reporting",
  },
  {
    id: "word",
    platform: "Word",
    title: "Statements print the wrong amounts",
    problem:
      "A mail merge prints wrong amounts or skips records after someone adds a column to the sheet.",
    fix: "We rebuild the connection to read columns by name and test a sample run.",
    href: "/services/microsoft-word/mail-merge",
    linkText: "Mail merge solutions",
  },
  {
    id: "access",
    theme: "themeBlack",
    large: true,
    platform: "Access",
    title: "Two shifts, one database",
    problem:
      "Record-lock errors and duplicate batch numbers appear when both shifts edit at once.",
    fix: "We repair the locking and numbering, split the front ends and feed Power BI.",
    href: "/services/microsoft-access/integrate-access-with-power-bi",
    linkText: "Access with Power BI",
  },
  {
    id: "powerpoint",
    platform: "PowerPoint and Outlook",
    title: "Last month’s figures in this month’s deck",
    problem:
      "Figures retyped by hand drift from the model by the time of the meeting.",
    fix: "We link charts to their source and fix the master, layouts and Outlook templates.",
    href: "/services/microsoft-powerpoint",
    linkText: "PowerPoint services",
  },
  {
    id: "powerbi",
    theme: "themeDark",
    large: true,
    platform: "Power BI",
    title: "A report that takes minutes to open",
    problem: "The whole ledger loads into one wide table on every refresh.",
    fix: "We reshape the model, load only what is needed and set up incremental refresh.",
    href: "/services/microsoft-power-platform/power-bi-data-integration",
    linkText: "Power BI data integration",
  },
  {
    id: "flow",
    large: true,
    row: true,
    platform: "Power Automate and Power Apps",
    title: "Approvals stall when the approver is on leave",
    problem: "Requests sit in one inbox with no delegate and no reminder.",
    fix: "We add delegation, reminders and escalation, and log every step.",
    href: "/services/business-process-automation",
    linkText: "Business process automation",
  },
  {
    id: "sharepoint",
    platform: "SharePoint and Teams",
    title: "Teams with no owners",
    problem:
      "Sites multiply, naming drifts and old guest access is never reviewed.",
    fix: "We audit what exists, assign owners and set naming and archive rules.",
    href: "/services/microsoft-office-365",
    linkText: "Microsoft 365 support",
  },
  {
    id: "copilot",
    platform: "Copilot and AI agents",
    title: "Copilot gets the numbers wrong",
    problem:
      "Merged cells and blank rows in the workbook give it patchy answers.",
    fix: "We restructure the data into clean tables and show people how to check results.",
    href: "/services/copilot",
    linkText: "Copilot services",
  },
  {
    id: "vba",
    large: true,
    row: true,
    platform: "VBA and legacy tools",
    title: "Month-end macros and old connectors break after an upgrade",
    problem:
      "A macro or a Dynamics NAV report stops after an Office update or a move to Business Central, and the person who wrote it left years ago.",
    fix: "We repair and comment the code, then replace fragile parts with Power Query or Office Scripts where that makes sense.",
    href: "/services/vba-macro-development",
    linkText: "VBA and macro development",
  },
];

const MelbourneSupportFixes = () => (
  <section id="fixes" className={styles.section}>
    <div className={styles.inner}>
      <AnimateOnScroll animation="fade-up" duration={0.6}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>Common fixes</p>
          <h2 className={styles.heading}>
            What goes wrong, and{" "}
            <span className={styles.accent}>how we fix it.</span>
          </h2>
        </div>
      </AnimateOnScroll>

      <AnimateOnScroll animation="fade-up" duration={0.6} delay={0.05}>
        <div className={styles.grid}>
          {fixes.map((fix) => {
            // Look up this tile's illustration by id
            const Art = fixArt[fix.id];

            // Tile classes: base, grid area, optional theme, and size/layout modifiers
            const tileClass = [
              styles.tile,
              styles[fix.id],
              styles[fix.theme],
              fix.large && styles.large,
              fix.row && styles.row,
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <article key={fix.id} className={tileClass}>
                <div className={styles.art} aria-hidden="true">
                  <Art />
                </div>

                <div className={styles.body}>
                  <span className={styles.platform}>{fix.platform}</span>
                  <h3 className={styles.tileTitle}>{fix.title}</h3>
                  <p className={styles.tileText}>{fix.problem}</p>
                  <p className={styles.tileFix}>{fix.fix}</p>
                  <Link href={fix.href} className={styles.tileLink}>
                    {fix.linkText}
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 14 14"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M3 7h8M7 3l4 4-4 4"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </Link>
                </div>
              </article>
            );
          })}

          {/* Call-to-action tile completes the bento */}
          <article
            className={`${styles.tile} ${styles.cta} ${styles.themeAccent}`}
          >
            <div className={styles.body}>
              <span className={styles.platform}>Not sure where to start?</span>
              <h3 className={styles.tileTitle}>Tell us what is going wrong</h3>
              <p className={styles.tileText}>
                Describe the problem and we will tell you what it will take to
                sort out.
              </p>
              <Link href="#contact" className={`btn ${styles.ctaButton}`}>
                Describe Your Problem
              </Link>
            </div>
          </article>
        </div>
      </AnimateOnScroll>
    </div>
  </section>
);

export default MelbourneSupportFixes;
