// app/microsoft-support-and-training-adelaide/(components)/AdelaideSupportFixes.jsx
// Layout L1: bento grid, four columns by four rows. Excel and SharePoint span
// two columns, Access spans two rows, and a CTA tile closes the last row.
// Tiles alternate between three tones (accent, dark and white) with no two
// neighbours alike, and each illustration sits large and faint in a corner
// behind the text.
// Symptoms are registered to Adelaide in location-pages-plan.md (10.2), so
// no other city uses them.
import React from "react";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";
// Keyed set of tile illustrations (ids match `id` below)
import { fixIcons } from "../(svgs)/AdelaideFixIcons";

import styles from "@/styles/adelaideSupportFixes.module.scss";

// `size` is "wide" (two columns) or "tall" (two rows). `tone` is a stylesheet
// class ("accentTile" or "darkTile"); leave it out for a white tile. `corner`
// (tr, bl or br) is where the illustration sits. Order is the reading order
// and the grid fills in that order, so changing it moves the tiles.
const fixes = [
  {
    id: "excel",
    size: "wide",
    tone: "accentTile",
    corner: "br",
    platform: "Excel",
    problem: "The costing workbook takes minutes to recalculate",
    text: "Every new vintage or price list adds another tab and lookup, until someone switches calculation to manual and forgets. We trace the calculation chain, replace volatile formulas and restructure the data so it recalculates in seconds.",
    href: "/services/microsoft-excel/custom-excel-development",
    linkText: "Custom Excel development and repair",
    example: {
      href: "/case-studies/food-manufacturer-excel-costing-workbook",
      text: "Example: a food manufacturer’s costing workbook",
    },
  },
  {
    id: "word",
    corner: "tr",
    platform: "Word",
    problem: "Numbering restarts halfway through the policy manual",
    text: "Policy manuals and grant applications pass through so many hands that the styles fork. We rebuild the multilevel list and turn it into a template that holds.",
    href: "/services/microsoft-word/word-template-conversions",
    linkText: "Reliable Word templates",
  },
  {
    id: "access",
    size: "tall",
    tone: "darkTile",
    corner: "br",
    platform: "Access",
    problem: "The database corrupts on the shared drive",
    text: "A laptop drops off Wi-Fi mid-save and on Monday the file won’t open. We recover the data and split the front end from the tables.",
    // Extra content for the tall tile, so its height is used rather than empty
    signsLabel: "Early warning signs",
    signs: [
      "“Could not lock table” messages",
      "Forms that take a minute to open",
      "A lock file that never goes away",
    ],
    href: "/services/microsoft-access/access-database-optimisation-and-repair",
    linkText: "Access repair and tuning",
  },
  {
    id: "powerpoint",
    corner: "bl",
    platform: "PowerPoint & Outlook",
    problem: "Charts in the board deck won’t update",
    text: "Charts still point at a file on someone’s old laptop, and mailbox rules misfile the mail. We relink the deck to one source and untangle the rules.",
    href: "/case-studies/retail-analytics-automated-review-deck-generator",
    linkText: "Auto-built review decks",
  },
  {
    id: "automate",
    tone: "darkTile",
    corner: "tr",
    platform: "Power Automate",
    problem: "An approval flow stopped and nobody noticed",
    text: "A password changed, the flow failed silently and a supplier chased an invoice. We repair the connections, add failure alerts and document the flow.",
    href: "/services/microsoft-power-platform/power-automate",
    linkText: "Power Automate support",
  },
  {
    id: "apps",
    tone: "accentTile",
    corner: "br",
    platform: "Power Apps",
    problem: "The app broke after a column was renamed",
    text: "Someone tidied the SharePoint list behind the form and now it saves blanks. We reconnect the app and limit who can change the structure.",
    href: "/services/microsoft-power-platform/power-apps",
    linkText: "Power Apps troubleshooting",
  },
  {
    id: "bi",
    tone: "darkTile",
    corner: "bl",
    platform: "Power BI",
    problem: "Yesterday’s numbers on today’s dashboard",
    text: "The gateway restarted or a source file moved, and the report quietly shows stale figures. We stabilise the refresh and alert on any failure.",
    href: "/services/microsoft-power-platform/power-bi",
    linkText: "Power BI help",
  },
  {
    id: "sharepoint",
    size: "wide",
    corner: "tr",
    platform: "SharePoint & M365",
    problem: "Old links still open, and last week’s edit is gone",
    text: "Years-old sharing links still work for people who left, and versioning is off. We audit sharing and switch on version history.",
    href: "/services/microsoft-power-platform/sharepoint-consulting-and-development",
    linkText: "SharePoint support",
  },
  {
    id: "ai",
    tone: "accentTile",
    corner: "br",
    platform: "AI-built tools and agents",
    problem: "Built with AI, and nobody can fix it",
    text: "A macro from ChatGPT or a weekend-built agent works most of the time. We fix the logic, add error handling, or say when it should be rebuilt.",
    href: "/services/microsoft-power-platform/ai-with-power-platform",
    linkText: "AI with the Power Platform",
  },
  {
    id: "copilot",
    corner: "tr",
    platform: "Copilot",
    problem: "Licences used like a search box",
    text: "The licences were bought and usage tailed off. We show each team where Copilot saves time in their own Word, Excel, Outlook and Teams work.",
    href: "/services/copilot",
    linkText: "Copilot adoption",
  },
  {
    id: "vba",
    tone: "accentTile",
    corner: "bl",
    platform: "VBA & legacy code",
    problem: "Macros broke when Office went 64-bit",
    text: "Old API declarations and 32-bit controls stop long-serving macros after an upgrade. We update them and test on the Office versions you run.",
    href: "/services/vba-macro-development",
    linkText: "VBA macro support",
  },
];

const Arrow = () => (
  <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path
      d="M3 7h8M7 3l4 4-4 4"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const AdelaideSupportFixes = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      {/* ── Header ── */}
      <AnimateOnScroll animation="fade-up" duration={0.6}>
        <div className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Common fixes</p>
            <h2 className={styles.heading}>
              What breaks, <span className={styles.accent}>and what we do.</span>
            </h2>
          </div>
          <p className={styles.lead}>
            One typical fault for each part of the Microsoft stack, the kind
            that quietly costs an Adelaide office hours every week. If yours
            isn&rsquo;t here, describe it anyway: the pattern is usually
            familiar.
          </p>
        </div>
      </AnimateOnScroll>

      {/* ── Bento grid ── */}
      <div className={styles.grid}>
        {fixes.map((item) => (
          <article
            key={item.id}
            className={`${styles.tile} ${item.size ? styles[item.size] : ""} ${item.tone ? styles[item.tone] : ""}`}
          >
            {/* Decorative illustration, sitting behind the text in a corner */}
            <div className={`${styles.icon} ${styles[item.corner]}`} aria-hidden="true">
              {React.createElement(fixIcons[item.id])}
            </div>

            <div className={styles.body}>
              <p className={styles.platform}>{item.platform}</p>
              <h3 className={styles.problem}>{item.problem}</h3>
              <p className={styles.text}>{item.text}</p>

              {item.signs && (
                <>
                  <p className={styles.signsLabel}>{item.signsLabel}</p>
                  <ul className={styles.signs}>
                    {item.signs.map((sign) => (
                      <li key={sign} className={styles.sign}>
                        {sign}
                      </li>
                    ))}
                  </ul>
                </>
              )}

              <Link href={item.href} className={styles.link}>
                {item.linkText}
                <Arrow />
              </Link>

              {item.example && (
                <Link href={item.example.href} className={styles.example}>
                  {item.example.text}
                </Link>
              )}
            </div>
          </article>
        ))}

        {/* CTA tile: closes the grid and fills the last two columns */}
        <aside className={`${styles.tile} ${styles.wide} ${styles.darkTile}`}>
          <div className={`${styles.icon} ${styles.tr}`} aria-hidden="true">
            {React.createElement(fixIcons.cta)}
          </div>

          <div className={styles.body}>
            <p className={styles.platform}>Not on the list?</p>
            <h3 className={styles.problem}>Tell us what is slowing the office down</h3>
            <p className={styles.text}>
              We will say plainly whether it is a quick fix, a health check or
              a job for the consulting team.
            </p>
            <a href="#contact" className={`btn ${styles.ctaBtn}`}>
              Ask about your fix
            </a>
          </div>
        </aside>
      </div>
    </div>
  </section>
);

export default AdelaideSupportFixes;
