// app/microsoft-support-and-training-richmond/(components)/RichmondSupportFixes.jsx
// Bento grid of typical fixes, one tile per platform. Every platform carries the
// same weight: tile sizes vary for the layout only (see the grid areas in the SCSS).
import React from "react";
import Link from "next/link";

// Keyed set of background SVGs, sized to each tile's span
import { fixBackdrops } from "../(svgs)/RichmondFixBackdrops";

import styles from "@/styles/richmondSupportFixes.module.scss";

// Order matters: the SCSS maps the nth tile to a named grid area
const fixes = [
  {
    id: "word",
    platform: "Word",
    title: "Templates that break when they leave the building",
    body: "Proposals and reports look right on one screen and wrong on the next: fonts swap, spacing drifts and pasted text overrides the styles. We repair the template so every document keeps its brand, whoever edits it.",
    href: "/services/microsoft-word/brand-template",
    linkText: "Word brand templates",
  },
  {
    id: "excel",
    platform: "Excel",
    title: "The workbook the whole business leans on",
    body: "A forecast, price list or job tracker that began as a quick file now runs the business, with hard-coded numbers and formulas nobody dares touch. We trace it, fix what is wrong, tame any macros and document it.",
    href: "/services/microsoft-excel/custom-excel-development",
    linkText: "Excel rescue and rebuild",
  },
  {
    id: "powerpoint",
    platform: "PowerPoint",
    title: "Decks that fall apart on the second edit",
    body: "Pitch decks and board packs with hand-placed logos, charts pasted as pictures and fonts that go missing. We rebuild the slide masters and relink the charts, so the deck survives other people.",
    href: "/services/microsoft-powerpoint",
    linkText: "PowerPoint specialists",
  },
  {
    id: "access",
    platform: "Access",
    title: "A database that only one person understands",
    body: "Job trackers and client lists built years ago in Access, running from a single computer with copies drifting apart. We repair and speed them up, split them properly and move the data to SQL Server when more people need it.",
    href: "/services/sql-server-and-access-integration",
    linkText: "Access and SQL Server",
  },
  {
    id: "power-platform",
    platform: "Power Apps and Power Automate",
    title: "A flow that emails the client twice",
    body: "A flow or form built as a quick fix starts sending duplicates or skipping steps. We untangle the triggers and conditions, add checks so it fails loudly instead of quietly, and write down how it works.",
    href: "/services/business-process-automation",
    linkText: "Power Automate help",
  },
  {
    id: "power-bi",
    platform: "Power BI",
    title: "Reports that are slow to open and hard to read",
    body: "Dozens of visuals on a page, refreshes that crawl and numbers nobody can explain. We tidy the data model, speed the report up and simplify the pages so the right people can read them in seconds.",
    href: "/services/dashboards",
    linkText: "Dashboards and reporting",
  },
  {
    id: "microsoft-365",
    platform: "Microsoft 365",
    title: "A Teams that grew a channel for every client",
    body: "Channels, folders and permissions multiply until nobody can find anything or knows who can see what. We tidy the structure, set naming and access rules, and sort out the Outlook and SharePoint pieces that hang off it.",
    href: "/services/microsoft-office-365",
    linkText: "Microsoft 365 support",
  },
  {
    id: "ai",
    platform: "Copilot and AI agents",
    title: "Copilot is on, but the drafts sound generic",
    body: "Copilot is switched on across the business, yet the writing is bland and off-brand. We set up prompts, templates and agents that draw on your own documents and suit the way you write.",
    href: "/services/copilot",
    linkText: "Copilot and AI",
  },
  {
    id: "migration",
    platform: "Upgrades and migration",
    title: "Started in Google, now needs Microsoft files",
    body: "Many start-ups begin in Google Docs and Sheets, then need Word and Excel for clients and finance. We convert the files, rebuild the formatting and tidy the structure so nothing is lost on the way.",
    href: "/services/microsoft-word/google-docs-to-word-migration",
    linkText: "Google Docs to Word",
  },
];

const RichmondSupportFixes = () => (
  <section className={styles.section} id="fixes">
    <div className={styles.inner}>
      <div className={styles.header}>
        <p className={styles.eyebrow}>Typical fixes</p>
        <h2 className={styles.heading}>
          Common Microsoft problems,{" "}
          <span className={styles.accent}>and how we fix them.</span>
        </h2>
      </div>

      {/* One animation wrapper around the whole grid, so the tiles stay direct
          children of the grid and can be placed by area */}
      <div className={styles.grid}>
        {fixes.map((fix) => {
          const Backdrop = fixBackdrops[fix.id];

          return (
            <article key={fix.id} className={styles.tile}>
              <Backdrop className={styles.backdrop} />

              <div className={styles.content}>
                <p className={styles.platform}>{fix.platform}</p>
                <h3 className={styles.title}>{fix.title}</h3>
                <p className={styles.body}>{fix.body}</p>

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

export default RichmondSupportFixes;
