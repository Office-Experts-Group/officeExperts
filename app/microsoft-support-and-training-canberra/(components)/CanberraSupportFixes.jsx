// app/microsoft-support-and-training-canberra/(components)/CanberraSupportFixes.jsx
import React from "react";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";
import { supportIcons } from "../(svgs)/CanberraSupportIcons";

import styles from "@/styles/canberraSupportFixes.module.scss";

// Large, faint line drawings that sit behind each tile's text.
// They are decorative and kept inline so this component stays self-contained.
// Colour comes from currentColor, which the stylesheet sets per tile tone.
const backdropBase = {
  viewBox: "0 0 200 200",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
};

const backdrops = {
  // Two stacked pages: templates merged into one
  template: () => (
    <svg {...backdropBase}>
      <rect x="62" y="20" width="100" height="130" rx="8" />
      <rect x="38" y="44" width="100" height="130" rx="8" />
      <path d="M56 84h64M56 104h64M56 124h40" />
    </svg>
  ),
  // A page with a tick badge: accessibility checked
  accessibility: () => (
    <svg {...backdropBase}>
      <rect x="40" y="24" width="100" height="140" rx="8" />
      <path d="M60 60h60M60 82h60M60 104h36" />
      <circle cx="140" cy="140" r="30" />
      <path d="M126 140l10 10 18-22" />
    </svg>
  ),
  // A table with one column picked out: the import reads by name
  query: () => (
    <svg {...backdropBase}>
      <rect x="24" y="44" width="152" height="112" rx="8" />
      <path d="M24 81h152M24 118h152M74 44v112M124 44v112" />
      <rect x="74" y="44" width="50" height="112" />
    </svg>
  ),
  // A shield holding code brackets: macro policy
  macro: () => (
    <svg {...backdropBase}>
      <path d="M100 18l64 24v52c0 44-27 74-64 88-37-14-64-44-64-88V42z" />
      <path d="M80 90l-18 18 18 18M120 90l18 18-18 18M108 80l-16 56" />
    </svg>
  ),
  // Stacked database cylinder: linked tables
  database: () => (
    <svg {...backdropBase}>
      <ellipse cx="100" cy="46" rx="62" ry="20" />
      <path d="M38 46v92c0 11 28 20 62 20s62-9 62-20V46" />
      <path d="M38 92c0 11 28 20 62 20s62-9 62-20" />
    </svg>
  ),
  // Two slides and a few bars: briefing pack
  slides: () => (
    <svg {...backdropBase}>
      <rect x="28" y="40" width="120" height="84" rx="8" />
      <rect x="52" y="68" width="120" height="84" rx="8" />
      <path d="M84 134v-20M108 134v-36M132 134v-14" />
    </svg>
  ),
  // Connected nodes with one broken link: a blocked connector
  flow: () => (
    <svg {...backdropBase}>
      <circle cx="44" cy="56" r="18" />
      <circle cx="156" cy="56" r="18" />
      <circle cx="100" cy="152" r="18" />
      <path d="M62 56h24M114 56h24M52 73l38 62M148 73l-38 62" />
      <path d="M92 48l16 16M108 48l-16 16" />
    </svg>
  ),
  // Three bars on a baseline: one KPI, one number
  chart: () => (
    <svg {...backdropBase}>
      <rect x="30" y="108" width="36" height="62" rx="6" />
      <rect x="82" y="68" width="36" height="102" rx="6" />
      <rect x="134" y="28" width="36" height="142" rx="6" />
      <path d="M18 178h164" />
    </svg>
  ),
  // Two people joined by a line: access that follows people
  people: () => (
    <svg {...backdropBase}>
      <circle cx="70" cy="68" r="24" />
      <path d="M24 164c0-30 20-50 46-50s46 20 46 50" />
      <circle cx="146" cy="84" r="17" />
      <path d="M122 164c0-24 10-40 24-40s30 16 30 40" />
    </svg>
  ),
};

// Each tile: the platform, a typical problem, what we do and where to read more.
// tone sets the bento colour (dark, brand or light); backdrop picks the drawing.
// The first tile is the large featured one.
const fixes = [
  {
    id: "merged-templates",
    tone: "dark",
    icon: "template",
    backdrop: "template",
    platform: "Word templates",
    title: "Two departments merged and their templates disagree",
    body: "After a machinery-of-government change, staff are left with two sets of styles, two header designs and a ribbon that only works for half the building. We rebuild one template suite that carries the new branding, keeps the content controls and building blocks people rely on, and moves existing documents across without retyping. Then we run a short session so authors know which template to reach for and why.",
    links: [
      {
        href: "/services/microsoft-word/government-departments",
        text: "Word for government departments",
      },
      {
        href: "/services/microsoft-word/document-rebranding-services",
        text: "Document rebranding",
      },
    ],
  },
  {
    id: "accessibility",
    tone: "brand",
    icon: "accessibility",
    backdrop: "accessibility",
    platform: "Word accessibility",
    title: "Published documents fail the accessibility check",
    body: "Headings that are really bold text, images without alt text, tables with no header row. We repair the files already published and fix the template underneath, so the next report starts compliant.",
    links: [
      {
        href: "/services/microsoft-word/accessibility",
        text: "Accessible Word documents",
      },
    ],
  },
  {
    id: "export-changes",
    tone: "light",
    icon: "query",
    backdrop: "query",
    platform: "Excel",
    title: "The monthly report breaks when the source export changes",
    body: "A system upgrade reorders a column or renames a field and the pivot tables fall over. We rebuild the import in Power Query so it reads columns by name, checks what arrives and tells you what changed.",
    links: [{ href: "/services/power-query", text: "Power Query help" }],
  },
  {
    id: "blocked-macros",
    tone: "dark",
    icon: "macro",
    backdrop: "macro",
    platform: "Excel and VBA",
    title: "Macros blocked after a security hardening change",
    body: "Policies that block unsigned or downloaded macros are sensible, and they can silently stop a tool that has run for years. We restructure the code to work within your policy, document what it does so it can be approved, and prepare it for your IT team's signing process.",
    links: [
      {
        href: "/services/vba-macro-development",
        text: "VBA macro development",
      },
    ],
  },
  {
    id: "linked-tables",
    tone: "light",
    icon: "database",
    backdrop: "database",
    platform: "Access",
    title: "Linked tables fail after a server or driver change",
    body: "A database moved, a driver was retired or a back end was migrated, and now the front end throws errors or crawls. We repair the links, update the connection handling and tune the queries that suffered.",
    links: [
      {
        href: "/services/microsoft-access/access-database-optimisation-and-repair",
        text: "Access repair and optimisation",
      },
    ],
  },
  {
    id: "briefing-decks",
    tone: "brand",
    icon: "slides",
    backdrop: "slides",
    platform: "PowerPoint and Outlook",
    title: "Briefing packs assembled by ten different authors",
    body: "Fonts and spacing drift, charts pasted from Excel stop updating, and the final merge swallows an evening. We tidy the master, restore the chart links and set up a repeatable way to build the pack, including the Outlook templates that feed it.",
    links: [
      {
        href: "/services/microsoft-powerpoint",
        text: "PowerPoint support",
      },
    ],
  },
  {
    id: "blocked-connectors",
    tone: "light",
    icon: "flow",
    backdrop: "flow",
    platform: "Power Automate and Power Apps",
    title: "A flow stops because a policy blocks its connector",
    body: "Tenant data-loss policies can switch off a connector overnight, and a licence change can stop an app opening. We find which policy or licence is responsible, rebuild the step with an approved connector where we can, and tell you plainly when the answer needs a decision from your admins.",
    links: [
      {
        href: "/services/microsoft-power-platform/power-automate",
        text: "Power Automate",
      },
      {
        href: "/services/microsoft-power-platform/power-apps",
        text: "Power Apps",
      },
    ],
  },
  {
    id: "kpi-mismatch",
    tone: "dark",
    icon: "chart",
    backdrop: "chart",
    platform: "Power BI",
    title: "The same KPI shows a different number in each branch",
    body: "Three reports, three definitions. We trace each figure back to its measure, agree one definition with you and repair the model so every report draws on it.",
    links: [
      {
        href: "/services/microsoft-power-platform/power-bi",
        text: "Power BI support",
      },
    ],
  },
  {
    id: "access-after-moves",
    tone: "brand",
    icon: "people",
    backdrop: "people",
    platform: "SharePoint and Microsoft 365",
    title: "Access doesn't follow people when they change teams",
    body: "Sites, Teams and shared mailboxes keep permissions for people who have moved on while new starters wait for access. We audit who can see what, tidy the structure and leave you a simple rule for the next restructure.",
    links: [
      {
        href: "/services/microsoft-office-365",
        text: "Microsoft 365 support",
      },
    ],
  },
];

const CanberraSupportFixes = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      <AnimateOnScroll animation="fade-up" duration={0.6}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>What we fix</p>
          <h2 className={styles.heading}>
            Problems we&rsquo;re asked about{" "}
            <span className={styles.accent}>in Canberra offices.</span>
          </h2>
          <p className={styles.lede}>
            Each tile is a situation we see regularly, with what we do about it.
            If yours isn&rsquo;t here, describe it and we will tell you honestly
            whether we can help.
          </p>
        </div>
      </AnimateOnScroll>

      {/* Bento grid: tile positions are set in the stylesheet by order */}
      <div className={styles.grid}>
        {fixes.map((fix, i) => (
          <AnimateOnScroll
            key={fix.id}
            animation="fade-up"
            duration={0.55}
            delay={(i % 3) * 0.07}
          >
            <article
              className={`${styles.tile} ${styles[fix.tone]} ${i === 0 ? styles.large : ""}`}
            >
              <span className={styles.backdrop}>
                {React.createElement(backdrops[fix.backdrop])}
              </span>

              <div className={styles.content}>
                <span className={styles.icon}>
                  {React.createElement(supportIcons[fix.icon])}
                </span>
                <p className={styles.platform}>{fix.platform}</p>
                <h3 className={styles.title}>{fix.title}</h3>
                <p className={styles.body}>{fix.body}</p>
                <div className={styles.links}>
                  {fix.links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={styles.link}
                    >
                      {link.text}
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
                  ))}
                </div>
              </div>
            </article>
          </AnimateOnScroll>
        ))}
      </div>

      <p className={styles.more}>
        Running something old that needs more than a fix? That is a job for{" "}
        <Link href="/services/upgrades-and-migration">
          upgrades and migration
        </Link>
        .
      </p>
    </div>
  </section>
);

export default CanberraSupportFixes;
