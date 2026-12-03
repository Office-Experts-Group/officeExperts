// app/microsoft-support-and-training-gold-coast/(components)/GoldCoastSupportFixes.jsx
// Fixes: every platform as a typical problem and what we do about it.
// Layout: asymmetric three-column bento grid (one tall tile, one wide tile), each
// tile with its own custom illustration from (svgs)/GoldCoastFixArt.
import React from "react";
import Link from "next/link";

// Keyed set of illustrations, one per tile id below
import { fixArt } from "../(svgs)/GoldCoastFixArt";

import styles from "@/styles/goldCoastSupportFixes.module.scss";

// Tiles are placed in this order (see the grid in the SCSS), so keep the
// tall tile first and the wide tile second from last.
const fixes = [
  {
    id: "excel",
    variant: "tall",
    platform: "Excel",
    title: "The booking and roster workbook that cracks under pressure",
    body: "One workbook holds the bookings, another the roster and a third counts the stock, all tied together by formulas nobody wrote down. When a busy season doubles the rows, totals crawl, links snap and a double-booking slips through. We trace the dependencies, repair or rebuild the fragile parts and leave a short note on how it all hangs together.",
    links: [
      {
        href: "/services/microsoft-excel/custom-excel-development",
        text: "Custom Excel development",
      },
    ],
  },
  {
    id: "word",
    platform: "Word",
    title: "Brand templates that casual staff keep breaking",
    body: "New starters paste in an old letterhead, fonts drift and the logo shifts a little with every save. We lock down styles, headers and content controls so the template holds, and repair the documents that have already wandered.",
    links: [
      {
        href: "/services/microsoft-word/brand-template",
        text: "Word brand templates",
      },
    ],
  },
  {
    id: "access",
    platform: "Access",
    title: "A shared database that slows when everyone opens it at once",
    body: "Seasonal staff all logging on the same morning can freeze a file that coped happily with three users. We compact and repair it, tune the queries and, where it makes sense, move the data to SQL Server behind the same screens.",
    links: [
      {
        href: "/services/sql-server-and-access-integration",
        text: "Access and SQL Server support",
      },
    ],
  },
  {
    id: "powerpoint",
    platform: "PowerPoint and Outlook",
    title: "Proposals that start as a copy of last month's deck",
    body: "Last month's prices are still hiding on slide nine. We rebuild the master so layouts hold, wire in current figures, and sort out the Outlook templates and shared signatures that go with it.",
    links: [
      {
        href: "/services/microsoft-powerpoint",
        text: "PowerPoint specialists",
      },
    ],
  },
  {
    id: "automate",
    platform: "Power Apps and Power Automate",
    title: "Approvals that stall when the approver is away",
    body: "Quotes and bookings wait on one manager who is at an event all weekend. We add delegates, reminders and a clear fallback to your flows and apps, and renew the connections that have expired.",
    links: [
      {
        href: "/services/business-process-automation",
        text: "Business process automation",
      },
    ],
  },
  {
    id: "powerbi",
    platform: "Power BI",
    title: "A Monday report rebuilt by hand every week",
    body: "Someone exports from the booking, till and accounting systems, pastes it all into Excel and redraws the same charts. We connect the sources so the report refreshes itself, and fix visuals that show the wrong period.",
    links: [
      {
        href: "/services/dashboards",
        text: "Power BI dashboards",
      },
    ],
  },
  {
    id: "microsoft365",
    platform: "SharePoint, Teams and Microsoft 365",
    title: "A new intake, set up by hand again",
    body: "Each season brings fresh staff and another round of Teams, shared mailboxes and folders. We build a repeatable starter setup in Microsoft 365 and tidy the access left behind by last season's crew.",
    links: [
      {
        href: "/services/microsoft-office-365",
        text: "Microsoft 365 support",
      },
    ],
  },
  {
    id: "copilot",
    platform: "Copilot and AI agents",
    title: "An enquiry inbox that misroutes at peak",
    body: "Enquiries multiply in school holidays, and a rule or AI triage set up in a quiet month starts sending bookings to the wrong person. We retune the routing, add a human hand-off for anything unclear and show your team how Copilot can draft replies safely.",
    links: [
      {
        href: "/services/ai-email-triage",
        text: "AI email triage",
      },
    ],
  },
  {
    id: "web",
    variant: "wide",
    platform: "Websites, forms and integrations",
    title: "Website forms and booking exports that stop landing in Excel",
    body: "A plugin update or a changed export, and enquiries quietly stop reaching the spreadsheet your team works from. Our Gold Coast consultants also work with WordPress and PHP, so we can follow the data from the web form to the workbook, repair the connection and make it tell you when it breaks.",
    links: [
      {
        href: "/services/3rd-party-application-or-office-integration",
        text: "Third-party app integration",
      },
      {
        href: "/services/microsoft-365-api-integration",
        text: "Microsoft 365 API integration",
      },
    ],
  },
  {
    id: "legacy",
    platform: "VBA and legacy tools",
    title: "A homemade tool nobody dares touch",
    body: "Something built years ago by someone who has since moved on still runs the quotes or the bookings. We document it, make the repair it needs and, if it has run its course, plan a staged replacement.",
    links: [
      {
        href: "/services/upgrades-and-migration",
        text: "Upgrades and migration",
      },
      {
        href: "/services/app-and-custom-development",
        text: "Custom app development",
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

const GoldCoastSupportFixes = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      <div className={styles.header}>
        <p className={styles.eyebrow}>Fixes</p>
        <h2 className={styles.heading}>
          Ten things that tend to break,{" "}
          <span className={styles.accent}>and what we do about them.</span>
        </h2>
        <p className={styles.lead}>
          Pick the one that sounds like your week. Each card links to the page
          that goes deeper.
        </p>
      </div>

      <ul className={styles.grid}>
        {fixes.map((fix) => {
          const Art = fixArt[fix.id];

          return (
            <li
              key={fix.id}
              className={`${styles.tile} ${
                fix.variant === "tall" ? styles.tall : ""
              } ${fix.variant === "wide" ? styles.wide : ""}`}
            >
              <div className={styles.art}>
                <Art />
              </div>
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
                    <Arrow />
                  </Link>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  </section>
);

export default GoldCoastSupportFixes;
