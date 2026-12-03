// app/microsoft-support-and-training-perth/(components)/PerthSupportTraining.jsx
// Training: a sticky left column with the heading and the four session formats, and a
// scrolling right column of topics by platform. Server component; no scroll animation
// here because the sticky column needs a plain, full-height grid item to work.
import React from "react";
import Link from "next/link";

import styles from "@/styles/perthSupportTraining.module.scss";

// Session formats shown in the sticky column
const formats = [
  {
    title: "Month-end clinics",
    text: "A session in the days before close, working on the reports your finance team actually produces.",
  },
  {
    title: "Sessions across both coasts",
    text: "Perth morning, eastern-states lunchtime, so both offices join the same Teams session.",
  },
  {
    title: "Roster-support workshops",
    text: "For the office teams who coordinate rosters, travel and reporting for people working away from the city.",
  },
  {
    title: "Follow-up half hours",
    text: "A short call after the training, once people have tried it on real work.",
  },
];

// Topics by platform, each with one deep link used nowhere else on this page
const topics = [
  {
    platform: "Excel and VBA",
    text: "Power Query for cleaning exports, PivotTables and Power Pivot models, structured tables, lookups, and reading or tidying inherited macros.",
    href: "/services/power-pivot",
    linkText: "Power Pivot training",
  },
  {
    platform: "Word",
    text: "Styles and numbering that hold, templates, mail merge and the structure of long reports and procedures.",
    href: "/services/microsoft-word",
    linkText: "Word templates and training",
  },
  {
    platform: "Access",
    text: "Reading an inherited database, queries that run quickly, forms, and knowing when SQL Server is the better home.",
    href: "/services/microsoft-access",
    linkText: "Access database help",
  },
  {
    platform: "PowerPoint and Outlook",
    text: "Master slides, shared templates, tidy decks, mailbox rules and calendars that behave across time zones.",
  },
  {
    platform: "Power Platform",
    text: "Power Apps for touch screens, Power Automate approvals and schedules, Power BI models and measures, and an introduction to Microsoft Fabric for teams outgrowing single reports.",
    href: "/services/microsoft-power-platform/microsoft-fabric",
    linkText: "Power BI and Microsoft Fabric",
  },
  {
    platform: "Microsoft 365",
    text: "Teams and SharePoint structure, OneDrive habits, permissions, and the settings behind meeting times and shared calendars.",
    href: "/services/microsoft-office-365",
    linkText: "Microsoft 365 training",
  },
  {
    platform: "Copilot and AI agents",
    text: "Copilot in Excel, Word and Teams meetings: how to get useful answers, how to structure your data so it can, and what to check. Includes building small agents.",
    href: "/services/copilot",
    linkText: "Copilot training",
  },
];

const PerthSupportTraining = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>Training</p>
        <h2 className={styles.heading}>
          Short sessions,{" "}
          <span className={styles.accent}>built around real work.</span>
        </h2>
        <p className={styles.lede}>
          Training runs one-to-one or in small groups, over Teams or face to
          face across the Perth metro area, and always uses what your team does
          day to day.
        </p>

        <ul className={styles.formats}>
          {formats.map((format) => (
            <li key={format.title} className={styles.format}>
              <h3 className={styles.formatTitle}>{format.title}</h3>
              <p className={styles.formatText}>{format.text}</p>
            </li>
          ))}
        </ul>

        <Link href="#contact" className="btn">
          Plan a session
        </Link>
      </div>

      <ul className={styles.topics}>
        {topics.map((topic) => (
          <li key={topic.platform} className={styles.topic}>
            <h3 className={styles.platform}>{topic.platform}</h3>
            <p className={styles.topicText}>{topic.text}</p>
            {topic.href && (
              <Link href={topic.href} className={styles.link}>
                {topic.linkText}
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
            )}
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default PerthSupportTraining;
