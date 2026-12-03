// app/microsoft-support-and-training-perth/(components)/PerthSupportFixes.jsx
// Bento grid of typical problems, one tile per part of the Microsoft stack. Each tile
// has its own custom background artwork; the larger tiles use larger artwork.
import React from "react";
import Link from "next/link";

import { fixArt } from "../(svgs)/PerthFixArt";

import styles from "@/styles/perthSupportFixes.module.scss";

// One entry per tile. `layout` sets the grid span (feature = 2x2, wide = 2x1,
// none = 1x1) and `accent` swaps the tile to the accent background.
const fixes = [
  {
    id: "excel",
    layout: "feature",
    platform: "Excel and VBA",
    title: "The workbook that runs the week",
    problem:
      "A weekly operations or finance workbook that gained another tab and another macro every month. It now takes minutes to open, the pivot tables crawl, and the one person who understood the VBA has moved on.",
    fix: "We trim the file, move the heavy data into Power Query, rebuild the slow pivots and tidy and document the macros so someone else can maintain them. Where Excel has simply run out of road, we show you the cleanest way to move the reporting layer to Power BI.",
    href: "/services/microsoft-excel/pivot-tables-charts-and-reporting-solutions",
    linkText: "Excel reporting fixes",
  },
  {
    id: "powerbi",
    platform: "Power BI",
    title: "Reports built in a hurry",
    problem:
      "A report assembled by a contractor who imported every column of every table. It refreshes slowly, breaks when a source changes and nobody can say where a figure comes from.",
    fix: "We slim the model, set up proper relationships and scheduled refresh, and trace each measure back to its source so month-end numbers can be trusted.",
    href: "/services/microsoft-power-platform/power-bi-data-integration",
    linkText: "Power BI data fixes",
  },
  {
    id: "access",
    platform: "Access",
    title: "A copy in every depot",
    problem:
      "A database copied out to each office or site, every copy slightly different, with a monthly job to stitch the numbers back together.",
    fix: "We split the front end from the data, move the back end to SQL Server or Azure SQL and give every site the same, current front end.",
    href: "/services/microsoft-access/sql-server-solutions",
    linkText: "Access and SQL Server",
  },
  {
    id: "word",
    platform: "Word",
    title: "Mail merges that stop merging",
    problem:
      "A run of letters, notices or certificates that worked last quarter and now cannot find its data source or leaves fields blank.",
    fix: "We repair the link to the source, rebuild the merge fields and, where the same job runs monthly, replace the manual steps with a template that fills itself.",
    href: "/services/microsoft-word/mail-merge",
    linkText: "Word mail merge help",
  },
  {
    id: "powerpoint",
    layout: "wide",
    platform: "PowerPoint and Outlook",
    title: "Decks and inboxes too heavy to move",
    problem:
      "Induction, toolbox and board decks that balloon past what anyone can email, carrying a dozen duplicate slide masters. Outlook signatures and templates that differ from person to person.",
    fix: "We strip the bloat, consolidate to a single master, lock fonts and layouts, and set up shared Outlook templates so every slide and every message looks the same.",
    href: "/services/microsoft-powerpoint",
    linkText: "PowerPoint design and automation",
  },
  {
    id: "automate",
    layout: "wide",
    accent: true,
    platform: "Power Automate",
    title: "Flows that run on the wrong clock",
    problem:
      "Flows keep time in UTC, eight hours behind Perth, so a reminder can fire mid-afternoon rather than first thing and an approval due Friday can lapse on the wrong day.",
    fix: "We set time zones explicitly, convert dates where people see them, and test the flow across a Perth day and an eastern-states day before we call it fixed.",
    href: "/services/microsoft-power-platform/power-automate",
    linkText: "Power Automate fixes",
  },
  {
    id: "powerapps",
    platform: "Power Apps",
    title: "Apps that fight the tablet",
    problem:
      "An inspection or checklist app designed on a desktop, with tiny controls and photo uploads that stall on a patchy connection.",
    fix: "We rebuild the screens for touch, resize photos before they upload and tighten the data connection so the form submits first time.",
    href: "/services/microsoft-power-platform/power-apps",
    linkText: "Power Apps repair",
  },
  {
    id: "sharepoint",
    platform: "Teams and SharePoint",
    title: "Two copies of every procedure",
    problem:
      "A library where the approved procedure and the working draft sit side by side, and people open whichever one search finds first.",
    fix: "We separate draft from approved with versioning and an approval step, so the current document is the only one people can find.",
    href: "/services/microsoft-power-platform/sharepoint-consulting-and-development",
    linkText: "SharePoint and Teams help",
  },
  {
    id: "ai",
    layout: "wide",
    platform: "Copilot and AI tools",
    title: "AI helped build it. Now it needs a human.",
    problem:
      "A script, app or automation built with an AI assistant that worked in the demo, then fell over on real data. Meanwhile Copilot gives vague answers because the files underneath it are not structured.",
    fix: "We read what was generated, repair it and wrap it in something maintainable. We also tidy the source data so Copilot has something solid to work from.",
    href: "/services/ai-agent-development",
    linkText: "AI agents and AI-built tools",
  },
];

const PerthSupportFixes = () => (
  <section id="fixes" className={styles.section}>
    <div className={styles.inner}>
      <div className={styles.header}>
        <p className={styles.eyebrow}>Common fixes</p>
        <h2 className={styles.heading}>
          What goes wrong,{" "}
          <span className={styles.accent}>and how we put it right.</span>
        </h2>
        <p className={styles.lede}>
          Nine typical problems, covering the whole Microsoft stack. Yours will
          not match exactly, so describe it and we will tell you honestly
          whether it is a quick repair or a bigger job.
        </p>
      </div>

      <div className={styles.grid}>
        {fixes.map((fix) => {
          // Look up this tile's artwork by id
          const Art = fixArt[fix.id];

          return (
            <article
              key={fix.id}
              className={`${styles.tile} ${fix.layout ? styles[fix.layout] : ""} ${fix.accent ? styles.accentTile : ""}`}
            >
              <div className={styles.art} aria-hidden="true">
                <Art />
              </div>

              <div className={styles.body}>
                <p className={styles.platform}>{fix.platform}</p>
                <h3 className={styles.title}>{fix.title}</h3>

                <div className={styles.block}>
                  <p className={styles.kicker}>Typical problem</p>
                  <p className={styles.text}>{fix.problem}</p>
                </div>

                <div className={styles.block}>
                  <p className={styles.kicker}>What we do</p>
                  <p className={styles.text}>{fix.fix}</p>
                </div>

                <Link href={fix.href} className={styles.link}>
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
      </div>
    </div>
  </section>
);

export default PerthSupportFixes;
