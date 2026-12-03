// app/microsoft-support-and-training-wollongong/(components)/WollongongSupportFixes.jsx
import React from "react";
import Link from "next/link";

// Keyed set of tile drawings: the tile id is also the key
import { tileArt } from "../(svgs)/WollongongSupportTileArt";

import styles from "@/styles/wollongongSupportFixes.module.scss";

// Every platform as a symptom, then what we do about it. Order here is the reading
// order on tablets and phones; on desktop the stylesheet places each tile by its id.
// theme picks the tile colour ("accent", "dark" or "light"); the stylesheet class is theme + "Tile".
const tiles = [
  {
    id: "access",
    theme: "dark",
    tag: "Access, SQL Server and web front ends",
    title: "The database that is nearly full",
    description:
      "A shared Access file creeping towards its 2 GB limit, or records locking when two people edit at once. We compact and repair it, split the screens from the data, then move the tables to SQL Server or Azure SQL when that makes sense. Web front ends written in ASP.NET Core or PHP are fair game too.",
    links: [
      {
        href: "/services/database-development-and-solutions",
        text: "Database development and solutions",
      },
      {
        href: "/blog/2gb-access-database-limit",
        text: "Surviving the 2 GB limit",
      },
    ],
  },
  {
    id: "excel",
    theme: "accent",
    tag: "Excel",
    title: "Rosters overwritten by whoever saves last",
    description:
      "Supervisors share one workbook and edits quietly disappear. We lock the formulas, move the file to proper co-authoring, and turn the monthly summary into a PivotTable so nobody re-keys it.",
    links: [
      {
        href: "/services/microsoft-excel/pivot-tables-charts-and-reporting-solutions",
        text: "PivotTables and reporting",
      },
    ],
  },
  {
    id: "word",
    theme: "light",
    tag: "Word",
    title: "The mail merge that worked last year",
    description:
      "Blank fields or the wrong record usually mean the data source moved or a column was renamed. We repair the merge, lock the source down and, for big runs, swap it for a document builder.",
    links: [
      {
        href: "/services/microsoft-word/mail-merge",
        text: "Mail merge solutions",
      },
    ],
  },
  {
    id: "ppt",
    theme: "accent",
    tag: "PowerPoint and Outlook",
    title: "The deck that falls apart on someone else's laptop",
    description:
      "Missing fonts, broken video links and 4:3 slides on a widescreen display almost always trace back to the slide master. We tidy the master, package the media and fix the Outlook signatures and rules that only work on one machine.",
    links: [
      {
        href: "/services/microsoft-powerpoint",
        text: "PowerPoint specialists",
      },
    ],
  },
  {
    id: "bi",
    theme: "light",
    tag: "Power BI",
    title: "Reports that think in calendar years",
    description:
      "Finance counts July to June, but the report groups January to December, so the totals never agree with the ledger. We build a proper financial-year date table and fix the measures that depend on it.",
    links: [
      {
        href: "/services/microsoft-power-platform/power-bi",
        text: "Power BI support",
      },
    ],
  },
  {
    id: "apps",
    theme: "dark",
    tag: "Power Apps",
    title: "An app that breaks when a column is renamed",
    description:
      "Someone tidies a SharePoint list and every screen shows errors. We repair the formulas, stop the app depending on display names and agree naming rules so it does not happen again.",
    links: [
      {
        href: "/services/microsoft-power-platform/power-apps",
        text: "Power Apps support",
      },
    ],
  },
  {
    id: "automate",
    theme: "accent",
    tag: "Power Automate",
    title: "Flows that queue up or run out of requests",
    description:
      "A flow that was fine in testing slows or fails once real volumes arrive. We restructure the loops, check your licence limits and add alerts, so a failure reaches a person instead of sitting in a run history.",
    links: [
      {
        href: "/services/microsoft-power-platform/power-automate",
        text: "Power Automate support",
      },
    ],
  },
  {
    id: "m365",
    theme: "dark",
    tag: "SharePoint, Teams and Microsoft 365",
    title: "Contractor access that never expires",
    description:
      "Guests invited for one shutdown or one job are still sitting in your sites months later. We review guest and sharing settings, add expiry dates and tidy permissions so outside people see only what they should.",
    links: [
      { href: "/services/microsoft-office-365", text: "Microsoft 365 support" },
    ],
  },
  {
    id: "copilot",
    theme: "accent",
    tag: "Copilot and AI agents",
    title: "The AI pilot that struggles with real documents",
    description:
      "A Copilot or custom agent that impressed in the demo, then met scanned PDFs and out-of-date files. We test it against your own documents, make it cite its sources and keep a person approving anything it sends out.",
    links: [
      { href: "/services/ai-agent-development", text: "AI agent development" },
    ],
  },
  {
    id: "legacy",
    theme: "light",
    tag: "VBA, integrations and upgrades",
    title: "The macro that types into another system",
    description:
      "Some macros drive other software by pretending to be a user, then stop the day that software changes a screen or upgrades. We replace the keystrokes with a supported export or connection, and map what depends on what before any Windows or Office upgrade.",
    links: [
      {
        href: "/services/3rd-party-application-or-office-integration",
        text: "Third-party integration",
      },
      {
        href: "/services/upgrades-and-migration",
        text: "Upgrades and migration",
      },
    ],
  },
];

const Arrow = () => (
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
);

const WollongongSupportFixes = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Support, platform by platform</p>
          <h2 className={styles.heading}>
            Something you rely on has stopped behaving.{" "}
            <span className={styles.accent}>
              Here is how we usually fix it.
            </span>
          </h2>
        </div>
        <p className={styles.lead}>
          Each tile starts with a symptom we are often called about and ends
          with what we actually do. Whatever the platform, the first step is
          understanding what your current pain points are and finding the
          simplest solution to get to where you want to be.
        </p>
      </div>

      <div className={styles.grid}>
        {tiles.map((tile) => {
          const Art = tileArt[tile.id];

          return (
            <article
              key={tile.id}
              className={`${styles.tile} ${styles[tile.id]} ${styles[`${tile.theme}Tile`]}`}
            >
              <div className={styles.art}>
                <Art />
              </div>
              <p className={styles.tag}>{tile.tag}</p>
              <h3 className={styles.title}>{tile.title}</h3>
              <p className={styles.desc}>{tile.description}</p>
              <div className={styles.links}>
                {tile.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={styles.link}
                  >
                    {link.text}
                    <Arrow />
                  </Link>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  </section>
);

export default WollongongSupportFixes;
