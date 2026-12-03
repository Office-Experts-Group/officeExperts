"use client";

// app/microsoft-support-and-training-gold-coast/(components)/GoldCoastSupportTrainingTabs.jsx
// Client component nested inside the Training section: one platform at a time,
// switched with tabs. Every panel is still rendered in the HTML (inactive ones use
// the hidden attribute), so crawlers and the server render see all of the content.
import React, { useState } from "react";
import Link from "next/link";

import styles from "@/styles/goldCoastSupportTrainingTabs.module.scss";

const topics = [
  {
    id: "excel",
    tab: "Excel",
    name: "Excel",
    body: "Formulas that survive new rows, pivot tables and Power Query for tidying exports.",
    link: {
      href: "/services/microsoft-excel/data-manipulation",
      text: "Excel data manipulation",
    },
  },
  {
    id: "word",
    tab: "Word and PowerPoint",
    name: "Word and PowerPoint",
    body: "Using your brand template: styles, content controls, slide masters and mail merge.",
    link: {
      href: "/services/microsoft-word/mail-merge",
      text: "Word mail merge",
    },
  },
  {
    id: "access",
    tab: "Access",
    name: "Access",
    body: "Entering and finding records, backups, and what to do when it slows.",
  },
  {
    id: "power-platform",
    tab: "Power Platform",
    name: "Power Platform",
    body: "Small Power Apps, flows and Power BI reports your team can maintain.",
    link: {
      href: "/services/microsoft-power-platform",
      text: "Power Platform support",
    },
  },
  {
    id: "microsoft-365",
    tab: "Microsoft 365",
    name: "Microsoft 365 and Outlook",
    body: "Where files live, shared mailboxes, and a new-starter checklist.",
  },
  {
    id: "copilot",
    tab: "Copilot",
    name: "Copilot",
    body: "First-draft replies, thread summaries and the checks to run on its output.",
    link: {
      href: "/services/copilot",
      text: "Copilot training",
    },
  },
  {
    id: "agents",
    tab: "AI agents",
    name: "AI agents",
    body: "Scoping one job, choosing what an agent may read and when it hands over to a person.",
    link: {
      href: "/services/ai-agent-development",
      text: "AI agent development",
    },
  },
];

const GoldCoastSupportTrainingTabs = () => {
  const [active, setActive] = useState(topics[0].id);

  // Left and right arrows move between tabs, as the tabs pattern expects
  const handleKeyDown = (event, index) => {
    const step =
      event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;

    event.preventDefault();
    const next = topics[(index + step + topics.length) % topics.length];
    setActive(next.id);
    document.getElementById(`gc-training-tab-${next.id}`)?.focus();
  };

  return (
    <div>
      <div className={styles.tabs} role="tablist" aria-label="Training topics">
        {topics.map((topic, index) => (
          <button
            key={topic.id}
            id={`gc-training-tab-${topic.id}`}
            type="button"
            role="tab"
            className={styles.tab}
            aria-selected={active === topic.id}
            aria-controls={`gc-training-panel-${topic.id}`}
            tabIndex={active === topic.id ? 0 : -1}
            onClick={() => setActive(topic.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {topic.tab}
          </button>
        ))}
      </div>

      {topics.map((topic) => (
        <div
          key={topic.id}
          id={`gc-training-panel-${topic.id}`}
          role="tabpanel"
          aria-labelledby={`gc-training-tab-${topic.id}`}
          className={styles.panel}
          hidden={active !== topic.id}
        >
          <h3 className={styles.panelTitle}>{topic.name}</h3>
          <p className={styles.panelBody}>{topic.body}</p>
          {topic.link && (
            <Link href={topic.link.href} className={styles.panelLink}>
              {topic.link.text}
            </Link>
          )}
        </div>
      ))}
    </div>
  );
};

export default GoldCoastSupportTrainingTabs;
