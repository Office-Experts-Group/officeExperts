// microsoft-support-and-training-melbourne/(components)/MelbourneSupportTraining.jsx
import React from "react";
import Link from "next/link";

import styles from "@/styles/melbourneSupportTraining.module.scss";

// Delivery formats (left, sticky on desktop)
const formats = [
  {
    id: "pathway",
    name: "Power Query to Power BI pathway",
    text: "A short series that takes accountants and analysts from tidying exports to a report that refreshes itself, one stage per session.",
  },
  {
    id: "clinic",
    name: "Post-close clinic",
    text: "A focused session in the quiet days after close, to work through the questions the last cycle raised.",
  },
  {
    id: "refresher",
    name: "EOFY refresher",
    text: "Rolling workbooks forward, checking links and preparing templates for the new financial year.",
  },
  {
    id: "operations",
    name: "Operations team session",
    text: "Practical Access and Power Apps training for the supervisors and coordinators who run day-to-day operations.",
  },
];

// Topics by platform (right). Links only where the pool has a distinct URL
// not already used elsewhere on this page.
const topics = [
  {
    id: "excel",
    platform: "Excel",
    text: "Power Query, Power Pivot and the data model, lookups and error-proof formulas, and reconciliation checks that catch problems early.",
    href: "/services/power-pivot",
    linkText: "Power Pivot training",
  },
  {
    id: "word",
    platform: "Word",
    text: "Templates for finance documents, styles, content controls, and mail merge for statements and letters.",
    href: "/services/microsoft-word/word-document-template-creation",
    linkText: "Templates in Word",
  },
  {
    id: "access",
    platform: "Access",
    text: "Multi-user design, queries and reports for operations teams, and how to tell when it is time to move to SQL Server.",
    href: "/services/sql-server-and-access-integration",
    linkText: "Access and SQL Server",
  },
  {
    id: "powerpoint",
    platform: "PowerPoint and Outlook",
    text: "Master slides, linked charts and reusable packs, plus Outlook templates and Quick Steps for repeat emails.",
    href: "/services/microsoft-powerpoint",
    linkText: "Powerpoint Solutions",
  },
  {
    id: "platform",
    platform: "Power Platform",
    text: "Power BI report design, Power Automate approvals and Power Apps for simple internal tools.",
    href: "/services/dashboards",
    linkText: "Dashboards and reporting",
  },
  {
    id: "sharepoint",
    platform: "SharePoint and Teams",
    text: "Libraries, permissions and versioning, and keeping documents in one place instead of five.",
    href: "/services/microsoft-power-platform/sharepoint-consulting-and-development",
    linkText: "Sharepoint Optimisation",
  },
  {
    id: "ai",
    platform: "Copilot and AI agents",
    text: "Writing reliable requests, checking results against the source, and knowing when an agent is worth building.",
    href: "/services/ai-agent-development",
    linkText: "AI agent development",
  },
];

const MelbourneSupportTraining = () => (
  <section id="training" className={styles.section}>
    <div className={styles.grid}>
      {/* ── Left: heading + formats (sticky on desktop) ── */}
      <div className={styles.left}>
        <p className={styles.eyebrow}>Training</p>
        <h2 className={styles.heading}>
          Hands-on training for the tools{" "}
          <span className={styles.accent}>your team uses daily.</span>
        </h2>
        <p className={styles.intro}>
          Short, practical sessions for the people who build and use your
          reports, packs and databases. Pick a format, then the topics your team
          needs.
        </p>

        <ul className={styles.formats}>
          {formats.map((format) => (
            <li key={format.id}>
              <h3 className={styles.formatName}>{format.name}</h3>
              <p className={styles.formatText}>{format.text}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* ── Right: topics by platform ── */}
      <ul className={styles.topics}>
        {topics.map((topic) => (
          <li key={topic.id} className={styles.topic}>
            <h3 className={styles.topicPlatform}>{topic.platform}</h3>
            <div>
              <p className={styles.topicText}>{topic.text}</p>
              {topic.href && (
                <Link href={topic.href} className={styles.topicLink}>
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
            </div>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default MelbourneSupportTraining;
