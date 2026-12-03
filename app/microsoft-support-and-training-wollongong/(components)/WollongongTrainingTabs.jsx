"use client";
// app/microsoft-support-and-training-wollongong/(components)/WollongongTrainingTabs.jsx
import React, { useState } from "react";
import Link from "next/link";

import styles from "@/styles/wollongongTrainingTabs.module.scss";

// Training topics by platform. Every panel is rendered into the HTML (hidden, not
// removed) so the content is there for search engines and screen readers.
const tabs = [
  {
    id: "excel",
    label: "Excel",
    heading: "Excel for the people who run the numbers",
    text: "Aimed at coordinators, estimators, finance and admin staff who already live in workbooks and want them to stop breaking.",
    topics: [
      "Tables and structured references, so ranges stop slipping",
      "PivotTables for the monthly cost or hours summary",
      "Power Query to load exports without copy and paste",
      "XLOOKUP and dynamic arrays in place of nested IFs",
      "Protecting input cells and sharing a workbook safely",
    ],
    link: { href: "/services/microsoft-excel", text: "Excel services" },
  },
  {
    id: "documents",
    label: "Word, PowerPoint and Outlook",
    heading: "Documents and decks that behave",
    text: "For anyone who produces reports, letters, quotes or presentations and is tired of fixing the formatting by hand.",
    topics: [
      "Styles and numbering that survive a paste",
      "Templates with content controls and building blocks",
      "Mail merge from a clean Excel source",
      "Slide masters, fonts and packaging a deck for another machine",
      "Outlook rules, signatures and shared mailboxes",
    ],
    link: { href: "/services/microsoft-word", text: "Word services" },
  },
  {
    id: "access",
    label: "Access and databases",
    heading: "Looking after a database you inherited",
    text: "For the person who ended up responsible for the database, and the in-house IT contact who backs them up.",
    topics: [
      "Why a database is split into screens and data",
      "Tables, relationships and queries you can trust",
      "Compact, repair and backup routines",
      "Linking to SQL Server without slowing everyone down",
      "Reading Access or SQL data from Excel and Power BI",
    ],
    link: { href: "/services/microsoft-access", text: "Access services" },
  },
  {
    id: "power-platform",
    label: "Power Platform",
    heading: "Apps, flows and reports without the mystery",
    text: "For power users and team leaders who build small tools, and for the staff who simply use them.",
    topics: [
      "Power Apps forms over a SharePoint list",
      "Power Automate approvals, reminders and failure alerts",
      "Reading, filtering and subscribing to a Power BI report",
      "Who owns what: naming, environments and handover",
      "When a small tool should become a managed solution",
    ],
    link: {
      href: "/services/microsoft-power-platform",
      text: "Power Platform services",
    },
  },
  {
    id: "microsoft-365",
    label: "Microsoft 365 and Copilot",
    heading: "Working in the cloud, and with Copilot, safely",
    text: "For teams moving to SharePoint and Teams, and for anyone about to be handed a Copilot licence.",
    topics: [
      "SharePoint libraries, versions and permissions",
      "Teams channels people can still find things in",
      "Sharing with contractors and guests",
      "Prompts that draw on your own files and show their sources",
      "Choosing a first small task for an AI agent",
    ],
    link: { href: "/services/copilot", text: "Copilot services" },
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

const WollongongTrainingTabs = () => {
  const [active, setActive] = useState(tabs[0].id);

  // Arrow keys, Home and End move between tabs, as people expect from a tab list
  const handleKeyDown = (event, index) => {
    const last = tabs.length - 1;
    let next = null;

    if (event.key === "ArrowRight") next = index === last ? 0 : index + 1;
    if (event.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = last;
    if (next === null) return;

    event.preventDefault();
    setActive(tabs[next].id);
    document.getElementById(`wollongong-tab-${tabs[next].id}`)?.focus();
  };

  return (
    <div className={styles.tabs}>
      <div className={styles.frame}>
        <div
          className={styles.list}
          role="tablist"
          aria-label="Training topics by platform"
        >
          {tabs.map((tab, index) => {
            const isActive = tab.id === active;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`wollongong-tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls={`wollongong-panel-${tab.id}`}
                tabIndex={isActive ? 0 : -1}
                className={`${styles.tab} ${isActive ? styles.active : ""}`}
                onClick={() => setActive(tab.id)}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {tabs.map((tab) => (
          <div
            key={tab.id}
            role="tabpanel"
            id={`wollongong-panel-${tab.id}`}
            aria-labelledby={`wollongong-tab-${tab.id}`}
            hidden={tab.id !== active}
            className={`${styles.panel}`}
          >
            <div>
              <h3 className={styles.panelTitle}>{tab.heading}</h3>
              <p className={styles.panelText}>{tab.text}</p>
              <Link href={tab.link.href} className={styles.link}>
                {tab.link.text}
                <Arrow />
              </Link>
            </div>

            <ul className={styles.topics}>
              {tab.topics.map((topic) => (
                <li key={topic} className={styles.topic}>
                  {topic}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WollongongTrainingTabs;
