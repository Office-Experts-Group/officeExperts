"use client";
// app/microsoft-support-and-training-richmond/(components)/RichmondTrainingTabs.jsx
// Client component: one tab per platform, each revealing its training topics.
// Every panel is rendered in the HTML (inactive ones use the `hidden` attribute),
// so the content is still server rendered and readable by crawlers.
import React, { useState } from "react";
import Link from "next/link";

import styles from "@/styles/richmondTrainingTabs.module.scss";

// Each platform has the same structure: a title, a description, three topics
// and, where a suitable page is free to link, one link.
const topics = [
  {
    id: "word",
    tab: "Word",
    title: "Templates and long documents",
    description:
      "For the people who write and format documents every day, so the template does the work and the document stays on brand.",
    points: [
      "Styles and numbering that behave",
      "Content controls and fill-in forms",
      "Mail merge for client and bulk mail",
    ],
    href: "/services/microsoft-word/mail-merge",
    linkText: "Word mail merge",
  },
  {
    id: "excel",
    tab: "Excel",
    title: "Formulas, tables and models",
    description:
      "From confident beginner to model builder, with the habits that keep a workbook understandable by the next person who opens it.",
    points: [
      "Lookup and logic formulas",
      "PivotTables and Power Query",
      "Recording macros and tidying VBA",
    ],
    href: "/services/microsoft-excel",
    linkText: "Excel services",
  },
  {
    id: "powerpoint",
    tab: "PowerPoint",
    title: "Decks built under pressure",
    description:
      "Hands-on sessions for anyone who builds presentations to a deadline, centred on masters and layouts rather than one-off slide tweaks.",
    points: [
      "Slide masters and layouts",
      "Charts linked to Excel",
      "Reusing slides without breaking the formatting",
    ],
  },
  {
    id: "access",
    tab: "Access",
    title: "Looking after the database you have",
    description:
      "Learn to maintain the database you already depend on, from the tables and queries through to sharing it safely with colleagues.",
    points: [
      "Tables, relationships and queries",
      "Forms and reports",
      "Backups and knowing when to move to SQL Server",
    ],
  },
  {
    id: "power-platform",
    tab: "Power Platform",
    title: "Apps, flows and reports",
    description:
      "Power Apps, Power Automate and Power BI for people who want to build and maintain their own tools without waiting for a developer.",
    points: [
      "Approval and notification flows",
      "Forms and apps on SharePoint lists",
      "Reading and filtering Power BI reports",
    ],
  },
  {
    id: "microsoft-365",
    tab: "Microsoft 365",
    title: "Teams, SharePoint and Outlook",
    description:
      "The everyday collaboration tools set up and explained, so files live in one place and everyone knows who can see what.",
    points: [
      "Teams channels and naming",
      "SharePoint libraries and permissions",
      "Outlook rules and shared mailboxes",
    ],
  },
  {
    id: "copilot",
    tab: "Copilot and AI",
    title: "Using Copilot well",
    description:
      "Practical sessions on writing good prompts, checking what comes back and preparing documents so the answers draw on the right material.",
    points: [
      "Prompts that fit your work",
      "Checking and editing AI drafts",
      "Getting documents ready for Copilot",
    ],
    href: "/services/microsoft-word/ai-ready-word-templates",
    linkText: "AI-ready Word templates",
  },
];

const RichmondTrainingTabs = () => {
  // The first platform is open by default
  const [active, setActive] = useState(topics[0].id);

  // Arrow keys, Home and End move between tabs (standard tabs keyboard pattern)
  const handleKeyDown = (event) => {
    const index = topics.findIndex((topic) => topic.id === active);
    let next;

    if (event.key === "ArrowRight") next = (index + 1) % topics.length;
    else if (event.key === "ArrowLeft")
      next = (index - 1 + topics.length) % topics.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = topics.length - 1;
    else return;

    event.preventDefault();
    setActive(topics[next].id);
    document.getElementById(`training-tab-${topics[next].id}`)?.focus();
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label="Training by platform"
        className={styles.list}
        onKeyDown={handleKeyDown}
      >
        {topics.map((topic) => (
          <button
            key={topic.id}
            type="button"
            role="tab"
            id={`training-tab-${topic.id}`}
            aria-selected={active === topic.id}
            aria-controls={`training-panel-${topic.id}`}
            tabIndex={active === topic.id ? 0 : -1}
            className={`${styles.tab} ${
              active === topic.id ? styles.active : ""
            }`}
            onClick={() => setActive(topic.id)}
          >
            {topic.tab}
          </button>
        ))}
      </div>

      {topics.map((topic) => (
        <div
          key={topic.id}
          role="tabpanel"
          id={`training-panel-${topic.id}`}
          aria-labelledby={`training-tab-${topic.id}`}
          hidden={active !== topic.id}
          className={styles.panel}
        >
          <h3 className={styles.title}>{topic.title}</h3>
          <p className={styles.description}>{topic.description}</p>

          <ul className={styles.points}>
            {topic.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>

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
        </div>
      ))}
    </div>
  );
};

export default RichmondTrainingTabs;
