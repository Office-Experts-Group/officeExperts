// app/microsoft-support-and-training-darwin/(components)/DarwinSupportFixes.jsx
// Every platform as a typical problem and what we do about it, laid out as a
// bento grid. Sizes and colours come from the `variant` classes below; on
// phones the grid collapses to a single column.
import React from "react";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";
// Keyed set of tile illustrations (one per `id` in the array below)
import { fixArt } from "../(svgs)/DarwinFixArt";

import styles from "@/styles/darwinSupportFixes.module.scss";

// One entry per card. Order matters: the grid packs tall and wide tiles
// around the plain ones (see the stylesheet).
const fixes = [
  {
    id: "excel",
    platform: "Excel",
    problem: "A workbook that takes minutes to open on a slow connection.",
    fix: "We find what is bloating it, usually pictures pasted at full size, years of unused formatting and formulas that recalculate constantly, and slim it down. Where the data has outgrown the sheet, we move the heavy lifting into Power Query so the file stays small and the numbers stay current.",
    links: [
      {
        href: "/services/microsoft-excel/data-manipulation",
        text: "Excel data manipulation",
      },
    ],
    variant: `${styles.tall} ${styles.accentCard}`,
  },
  {
    id: "word",
    platform: "Word",
    problem: "A report emailed around five times, now with five versions.",
    fix: "We merge the copies, repair broken styles, numbering and headings, then set up a template and a shared location so the next report starts from one clean file.",
    links: [
      {
        href: "/services/microsoft-word/word-template-conversions",
        text: "Word template conversions",
      },
    ],
    variant: "",
  },
  {
    id: "access",
    platform: "Access",
    problem:
      "A front end copied onto every laptop, each one slightly different.",
    fix: "We split and relink the database properly, set up a single front end that updates itself and tidy the tables behind it. If it has outgrown Access, we say so and plan a staged move to SQL Server.",
    links: [
      {
        href: "/services/database-development-and-solutions",
        text: "Database development",
      },
    ],
    variant: "",
  },
  {
    id: "microsoft-365",
    platform: "Microsoft 365, SharePoint & OneDrive",
    problem:
      "Files in conflicted copies, or the only good version sitting in someone's personal OneDrive.",
    fix: "We untangle the sync errors, work out which version is the real one and move shared files into libraries with sensible permissions. We also switch on the settings that stop a thin connection from choking, such as downloading files only when they are opened.",
    links: [
      {
        href: "/services/cloud-backup-with-onedrive",
        text: "Cloud backup with OneDrive",
      },
    ],
    variant: styles.wide,
  },
  {
    id: "powerpoint",
    platform: "PowerPoint & Outlook",
    problem:
      "A funding deck whose charts stop updating on another machine, and a shared mailbox nobody can sort.",
    fix: "We repair the slide masters and chart links, then build the deck so it refreshes from your reporting data. In Outlook we tidy rules and folders, and can add AI sorting to a busy shared inbox.",
    links: [
      {
        href: "/services/microsoft-powerpoint",
        text: "PowerPoint specialists",
      },
      { href: "/services/ai-email-triage", text: "AI email triage" },
    ],
    variant: "",
  },
  {
    id: "power-platform",
    platform: "Power Apps & Power Automate",
    problem: "A field app that says it saved, and a flow that quietly stopped.",
    fix: "We trace the failed step, usually an expired connection or an owner who has left, and repair it. For apps used out of coverage, we check how offline data is stored and synced so a submission made on site reaches the office when the signal returns.",
    links: [
      {
        href: "/services/remote-data-gathering-from-any-device",
        text: "Remote data capture",
      },
    ],
    variant: `${styles.tall} ${styles.darkCard}`,
  },
  {
    id: "power-bi",
    platform: "Power BI",
    problem:
      "A dashboard that is slow to refresh, or shows a different total from the source.",
    fix: "We check the data model, refresh schedule and gateway, then correct the measures that disagree with your records so the report can be trusted again.",
    links: [{ href: "/services/dashboards", text: "Dashboards" }],
    variant: "",
  },
  {
    id: "copilot",
    platform: "Copilot & AI agents",
    problem:
      "Copilot giving patchy answers because the files it reads are scattered and badly named.",
    fix: "We tidy the source material, sharpen the instructions and, where it suits, build a small Copilot Studio agent for one repeat job. Staff learn what to ask and what to check before they trust an answer.",
    links: [{ href: "/services/copilot", text: "Copilot services" }],
    variant: "",
  },
  {
    id: "vba",
    platform: "VBA & legacy macros",
    problem:
      "A macro that worked for years and now fails on a newer version of Office.",
    fix: "We update old 32-bit declarations, replace ActiveX controls that no longer load and rewrite fragile steps. Where a macro is not worth keeping alive, we recommend moving the job to Power Automate or Power Query.",
    links: [
      {
        href: "/services/activex-vbscript-migration",
        text: "ActiveX and VBScript migration",
      },
    ],
    variant: "",
  },
];

// Small arrow used on every link (decorative)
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

const DarwinSupportFixes = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      <AnimateOnScroll animation="fade-up" duration={0.6}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>Support</p>
          <h2 className={styles.heading}>
            What goes wrong,{" "}
            <span className={styles.accent}>and how we fix it.</span>
          </h2>
          <p className={styles.lead}>
            Nine common problems, covering every part of the Microsoft stack.
            Each one is fixed on your own files, and we explain the cause so it
            does not come back.
          </p>
        </div>
      </AnimateOnScroll>

      {/* One animation wrapper around the whole grid, so the tiles themselves
          stay direct grid items and can span rows and columns */}
      <AnimateOnScroll animation="fade-up" duration={0.6} delay={0.05}>
        <ul className={styles.grid}>
          {fixes.map((f) => (
            <li key={f.id} className={`${styles.card} ${f.variant}`}>
              <p className={styles.platform}>{f.platform}</p>
              <h3 className={styles.problem}>{f.problem}</h3>
              <p className={styles.fix}>{f.fix}</p>
              {/* Faint background art on small tiles; fills the free space on
                  the tall tiles (see the stylesheet) */}
              <div className={styles.art} aria-hidden="true">
                {React.createElement(fixArt[f.id])}
              </div>
              <div className={styles.links}>
                {f.links.map((l) => (
                  <Link key={l.href} href={l.href} className={styles.link}>
                    {l.text}
                    <Arrow />
                  </Link>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </AnimateOnScroll>
    </div>
  </section>
);

export default DarwinSupportFixes;
