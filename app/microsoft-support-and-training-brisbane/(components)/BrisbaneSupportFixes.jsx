// app/microsoft-support-and-training-brisbane/(components)/BrisbaneSupportFixes.jsx
// Bento grid of nine common fixes, one per platform. Wide, tall and accent
// tiles break up the rhythm; each tile has its own custom line drawing as a
// backdrop. Every deep link is used once on the page.
import React from "react";
import Link from "next/link";

import { fixBackdrops } from "../(svgs)/BrisbaneFixBackdrops";

import styles from "@/styles/brisbaneSupportFixes.module.scss";

// Order matters: with grid-auto-flow: dense, this sequence produces the
// 4-column bento on desktop (see the stylesheet comment).
// size: "wide" spans two columns, "tall" spans two rows. accent: solid accent tile.
const fixes = [
  {
    id: "excel",
    platform: "Excel",
    title: "Tender workbooks linked to other files",
    text: "A renamed folder or emailed copy breaks every link to the rate files. We swap fragile links for Power Query connections to one source, then show your estimators how to refresh it.",
    href: "/services/power-query",
    linkText: "Power Query help",
    size: "wide",
    accent: true,
  },
  {
    id: "wordPowerPoint",
    platform: "Word, PowerPoint & Outlook",
    title: "Everything after the logo refresh",
    text: "Forms, slide masters and signatures still carry the old brand. We rebuild them properly and show staff how to use them without breaking them.",
    href: "/services/microsoft-word/fill-in-forms",
    linkText: "Word fill-in forms",
  },
  {
    id: "access",
    platform: "Access",
    title: "Fine in the office, timing out on the VPN",
    text: "Satellite offices wait minutes for forms to open. We move heavy queries to SQL Server, trim what crosses the connection and test it from a remote site.",
    href: "/services/sql-server-and-access-integration",
    linkText: "Access and SQL Server",
    size: "tall",
    accent: true,
  },
  {
    id: "powerAutomate",
    platform: "Power Automate",
    title: "Flows owned by someone who left",
    text: "Their account was disabled and approvals quietly stopped. We move flows to a service account and add failure alerts.",
    href: "/services/microsoft-power-platform/power-automate",
    linkText: "Power Automate support",
  },
  {
    id: "powerApps",
    platform: "Power Apps",
    title: "Records missing from searches",
    text: "Delegation limits skip rows once a list grows. We rewrite the filters, or move the data to Dataverse or SQL.",
    href: "/services/microsoft-power-platform/power-apps",
    linkText: "Power Apps support",
  },
  {
    id: "powerBi",
    platform: "Power BI",
    title: "Totals that don't match the source",
    text: "We trace the model from source to visual, fix relationships and measures, and record where each figure comes from.",
    href: "/services/microsoft-power-platform/power-bi-data-integration",
    linkText: "Power BI data integration",
  },
  {
    id: "sharePoint",
    platform: "SharePoint & Teams",
    title: "A new site for every job",
    text: "Dozens of sites, all organised differently. We build one standard template and move current work into it, history intact.",
    href: "/services/microsoft-power-platform/sharepoint-consulting-and-development",
    linkText: "SharePoint support",
  },
  {
    id: "copilotStudio",
    platform: "Copilot Studio",
    title: "An agent quoting last year's policy",
    text: "Staff ask about leave or site procedures and get answers from replaced documents. We point it at current sources, remove superseded ones and test it before republishing.",
    href: "/services/microsoft-power-platform/ai-with-power-platform",
    linkText: "AI in the Power Platform",
    size: "wide",
    accent: true,
  },
  {
    id: "legacy",
    platform: "Macros & add-ins",
    title: "Broken after the 365 rollout",
    text: "ActiveX controls stop responding and a 32-bit add-in won't load. We replace or rework them so templates behave as before.",
    href: "/services/activex-vbscript-migration",
    linkText: "ActiveX and VBScript migration",
  },
];

// Builds the tile's class list, skipping modifiers it doesn't have
const tileClass = (item) =>
  [styles.tile, item.size && styles[item.size], item.accent && styles.onAccent]
    .filter(Boolean)
    .join(" ");

// Small arrow used on every tile link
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

const BrisbaneSupportFixes = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      {/* ── Header ── */}
      <div className={styles.header}>
        <p className={styles.eyebrow}>Common fixes</p>
        <h2 className={styles.heading}>
          Fix it first.{" "}
          <span className={styles.accent}>
            Then train it so it stays fixed.
          </span>
        </h2>
        <p className={styles.lede}>
          Most of what breaks worked fine for a smaller team. We repair it,
          explain what went wrong and show the people who use it how to keep it
          healthy.
        </p>
      </div>

      {/* ── Bento ── */}
      <ul className={styles.bento}>
        {fixes.map((item, i) => (
          <li key={item.id} className={tileClass(item)}>
            <div className={styles.content}>
              <p className={styles.platform}>{item.platform}</p>
              <h3 className={styles.title}>{item.title}</h3>
              <p className={styles.text}>{item.text}</p>
              <Link href={item.href} className={styles.link}>
                {item.linkText}
                <Arrow />
              </Link>
            </div>

            {/* Backdrop sits outside the animation wrapper so it stays pinned */}
            {React.createElement(fixBackdrops[item.id], {
              className: styles.backdrop,
            })}
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default BrisbaneSupportFixes;
