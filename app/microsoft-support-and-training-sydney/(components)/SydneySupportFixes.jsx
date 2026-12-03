// app/microsoft-support-and-training-sydney/(components)/SydneySupportFixes.jsx
// Bento grid of common support problems for large teams. Every tile has its
// own background SVG (sized to the tile), and a theme: dark, accent or light.
import React from "react";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";
import { tileArt } from "../(svgs)/SydneySupportTileArt";

import styles from "@/styles/sydneySupportFixes.module.scss";

// id doubles as the grid area name and the key into tileArt
const tiles = [
  {
    id: "word",
    theme: "Dark",
    tag: "Word and templates",
    title: "One broken template, hundreds of affected desks",
    text: "When a shared template or Normal.dotm goes wrong, the fault travels to every document built on it. We trace the damaged styles, ribbons or building blocks, repair the master, and plan how the fixed version reaches everyone without a repeat.",
    href: "/services/microsoft-word/custom-toolbars-and-ribbons",
    linkText: "Word ribbons and toolbars",
  },
  {
    id: "excel",
    theme: "Accent",
    tag: "Excel",
    title: "A model nobody on the current team built",
    text: "Before it goes to the auditors or the board, we walk the formulas, hard-coded values and links, document what the workbook does, and repair or rebuild the weak spots.",
    href: "/services/microsoft-excel/custom-excel-development",
    linkText: "Custom Excel development",
  },
  {
    id: "access",
    theme: "Light",
    tag: "Access",
    title: "The tool everyone uses and nobody understands",
    text: "The person who built it has moved on and nothing is written down. We document the tables, queries and code, repair what is fragile, and plan the move to SQL Server when it is due.",
    href: "/services/microsoft-access/sql-server-solutions",
    linkText: "Access with SQL Server",
  },
  {
    id: "powerpoint",
    theme: "Dark",
    tag: "PowerPoint and Outlook",
    title: "Decks too heavy to send",
    text: "Duplicate slide masters and oversized images swell a file until the mail gateway rejects it. We clean the masters, compress the media and sort out how the deck is shared.",
    href: "/services/microsoft-powerpoint",
    linkText: "PowerPoint services",
  },
  {
    id: "automate",
    theme: "Accent",
    tag: "Power Automate",
    title: "Approvals stuck after a restructure",
    text: "A flow still routes to a manager who has changed teams, and requests sit unseen. We fix the routing, add fallbacks and make ownership survive the next reshuffle.",
    href: "/services/business-process-automation",
    linkText: "Business process automation",
  },
  {
    id: "apps",
    theme: "Light",
    tag: "Power Apps",
    title: "Works for its builder, nobody else",
    text: "An app that behaves in testing fails for real users because of connections, sharing or environment settings. We untangle the move into production and make it supportable.",
    href: "/services/microsoft-power-platform/power-apps",
    linkText: "Power Apps support",
  },
  {
    id: "bi",
    theme: "Accent",
    tag: "Power BI",
    title: "Reports that crawl as the data grows",
    text: "Refresh times stretch and visuals lag once the model doubles. We reshape the model, tighten the measures and get the report back to something people will open.",
    href: "/services/dashboards",
    linkText: "Dashboards",
  },
  {
    id: "m365",
    theme: "Light",
    tag: "Microsoft 365",
    title: "Teams and sites nobody owns",
    text: "Reorganisations leave Teams, channels and SharePoint sites without an owner or a naming pattern. We map what exists, assign owners and set simple rules that stick.",
    href: "/services/microsoft-office-365",
    linkText: "Microsoft 365 services",
  },
  {
    id: "copilot",
    theme: "Accent",
    tag: "Copilot and AI agents",
    title: "From a small Copilot pilot to a rollout that works",
    text: "A pilot with a few licences is easy; rolling it out to hundreds is not. We help decide which teams go first, what each group is trained on and how to tell whether it is paying off, and we build custom agents where Copilot alone falls short.",
    href: "/services/copilot",
    linkText: "Copilot support",
  },
  {
    id: "legacy",
    theme: "Dark",
    tag: "VBA and legacy tools",
    title: "A critical tool on one old PC",
    text: "Decades-old VBA or .NET software with no backup and no source control is a business risk. We secure it, document it and move it somewhere safe.",
    href: "/services/microsoft-dot-net",
    linkText: ".NET and legacy migration",
  },
];

const SydneySupportFixes = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      <AnimateOnScroll animation="fade-up" duration={0.6}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>Support</p>
          <h2 className={styles.heading}>
            What goes wrong in big teams,{" "}
            <span className={styles.accent}>and how we fix it.</span>
          </h2>
          <p className={styles.subtitle}>
            The same few problems turn up across Word, Excel, Access and the
            Power Platform once more people depend on a file. These are the
            ones we are asked to fix most.
          </p>
        </div>
      </AnimateOnScroll>

      {/* One animation wrapper around the whole grid so tiles stay direct grid items */}
      <AnimateOnScroll animation="fade-up" duration={0.6} delay={0.05}>
        <div className={styles.grid}>
          {tiles.map((tile) => {
            const Art = tileArt[tile.id];

            return (
              <article
                key={tile.id}
                className={`${styles.tile} ${styles[`theme${tile.theme}`]} ${
                  styles[tile.id]
                }`}
              >
                <div className={styles.art} aria-hidden="true">
                  <Art />
                </div>

                <div className={styles.content}>
                  <p className={styles.tag}>{tile.tag}</p>
                  <h3 className={styles.title}>{tile.title}</h3>
                  <p className={styles.text}>{tile.text}</p>
                  <Link href={tile.href} className={styles.link}>
                    {tile.linkText}
                    <svg
                      width="12"
                      height="12"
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
      </AnimateOnScroll>
    </div>
  </section>
);

export default SydneySupportFixes;
