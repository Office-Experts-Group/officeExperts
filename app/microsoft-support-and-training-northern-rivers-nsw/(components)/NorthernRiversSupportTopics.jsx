// app/microsoft-support-and-training-northern-rivers-nsw/(components)/NorthernRiversSupportTopics.jsx
// Client component nested inside the Training section: one tab per platform.
// Every panel is rendered in the HTML and the inactive ones are only `hidden`,
// so the content stays in the page source for search engines and screen readers.
"use client";

import React, { useState } from "react";
import Link from "next/link";

import styles from "@/styles/northernRiversSupportTopics.module.scss";

// Topics by platform, each with the service pages that go deeper
const topics = [
  {
    platform: "Excel",
    text: "Reports that look after themselves, and formulas people can trust.",
    points: [
      "Power Query to clean and combine data",
      "Pivot tables and charts that refresh themselves",
      "Formula habits that stop quotes drifting",
    ],
    links: [
      {
        href: "/services/microsoft-excel/pivot-tables-charts-and-reporting-solutions",
        label: "Pivot tables and reporting",
      },
    ],
  },
  {
    platform: "Word and PowerPoint",
    text: "Documents and decks that hold their shape and brand across the whole team.",
    points: [
      "Styles that keep formatting together",
      "Templates and content controls",
      "Slide masters and brand layouts",
    ],
    links: [
      {
        href: "/services/microsoft-word/brand-template",
        label: "Word brand templates",
      },
      { href: "/services/microsoft-powerpoint", label: "PowerPoint" },
    ],
  },
  {
    platform: "Access",
    text: "For the people who use the database every day, and whoever looks after it.",
    points: [
      "Forms, queries and reports",
      "Looking after a shared database",
      "Knowing when it is time to move on",
    ],
    links: [
      {
        href: "/services/microsoft-access/is-access-right-for-your-company",
        label: "Is Access right for you?",
      },
    ],
  },
  {
    platform: "Outlook, Teams and SharePoint",
    text: "Set up once, so the whole team finds things in one place.",
    points: [
      "Shared mailboxes and rules",
      "Teams channels without the sprawl",
      "SharePoint libraries and permissions",
    ],
    links: [
      { href: "/services/microsoft-office-365", label: "Microsoft 365" },
    ],
  },
  {
    platform: "Power Platform",
    text: "Enough hands-on practice to build small things and read the big picture.",
    points: [
      "Building your first Power App",
      "Flows for approvals and reminders",
      "Reading and filtering a Power BI report",
    ],
    links: [
      {
        href: "/services/microsoft-power-platform/power-apps",
        label: "Power Apps",
      },
      { href: "/services/dashboards", label: "Dashboards" },
    ],
  },
  {
    platform: "Copilot and AI agents",
    text: "Where Copilot genuinely helps, and where a custom agent does better.",
    points: [
      "Asking Copilot well",
      "Checking what it produces",
      "What a custom agent could take off your plate",
    ],
    links: [
      { href: "/services/ai-agent-development", label: "AI agent development" },
      {
        href: "/services/microsoft-power-platform/ai-with-power-platform",
        label: "AI with Power Platform",
      },
    ],
  },
  {
    platform: "Macros and VBA",
    text: "So the next change takes minutes rather than a call-out.",
    points: [
      "Recording and reading macros",
      "Making small, safe edits",
      "Looking after code someone else wrote",
    ],
    links: [
      { href: "/services/vba-macro-development", label: "VBA and macros" },
    ],
  },
];

const NorthernRiversSupportTopics = () => {
  const [active, setActive] = useState(0);

  // Arrow keys, Home and End move between tabs, as screen-reader users expect
  const handleKeyDown = (event) => {
    const last = topics.length - 1;
    const moves = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    };

    if (!(event.key in moves)) return;

    event.preventDefault();
    const next = moves[event.key];
    setActive(next);
    document.getElementById(`nr-topic-tab-${next}`)?.focus();
  };

  return (
    <div>
      <div
        className={styles.tabs}
        role="tablist"
        aria-label="Training topics by platform"
        onKeyDown={handleKeyDown}
      >
        {topics.map((t, i) => (
          <button
            key={t.platform}
            type="button"
            role="tab"
            id={`nr-topic-tab-${i}`}
            aria-selected={active === i}
            aria-controls={`nr-topic-panel-${i}`}
            // Roving tabindex: only the active tab is in the tab order
            tabIndex={active === i ? 0 : -1}
            className={styles.tab}
            onClick={() => setActive(i)}
          >
            {t.platform}
          </button>
        ))}
      </div>

      {topics.map((t, i) => (
        <div
          key={t.platform}
          role="tabpanel"
          id={`nr-topic-panel-${i}`}
          aria-labelledby={`nr-topic-tab-${i}`}
          hidden={active !== i}
          className={styles.panel}
        >
          <h3 className={styles.platform}>{t.platform}</h3>
          <p className={styles.text}>{t.text}</p>

          <ul className={styles.points}>
            {t.points.map((p) => (
              <li key={p} className={styles.point}>
                {p}
              </li>
            ))}
          </ul>

          <div className={styles.links}>
            {t.links.map((l) => (
              <Link key={l.href} href={l.href}>
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default NorthernRiversSupportTopics;
