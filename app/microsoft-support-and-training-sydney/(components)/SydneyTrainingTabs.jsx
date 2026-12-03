"use client";
// app/microsoft-support-and-training-sydney/(components)/SydneyTrainingTabs.jsx
// Client component: folder-style tabs, one per platform. Each panel shows the
// session on the left and what it covers on the right.
// Every panel is rendered in the HTML (inactive ones use the `hidden` attribute),
// so the content is still server rendered and readable by crawlers.
import React, { useState } from "react";
import Link from "next/link";

import styles from "@/styles/sydneyTrainingTabs.module.scss";

// Each platform has the same structure: a title, a description, who it suits,
// three topics and, where a suitable page is free to link, one link.
const topics = [
  {
    id: "word",
    tab: "Word and PowerPoint",
    title: "Templates for the whole team",
    description:
      "For template owners and the people who build documents and decks every day. The aim is one healthy master, so hundreds of people don't each fix it their own way.",
    audience: "Template owners, admin teams, bid and proposal writers",
    points: [
      "Styles, numbering and cross-references",
      "Content controls and fill-in forms",
      "Slide masters, layouts and reusable slides",
    ],
    href: "/services/microsoft-word/fill-in-forms",
    linkText: "Word fill-in forms",
  },
  {
    id: "excel",
    tab: "Excel",
    title: "Models people can trust",
    description:
      "From confident beginner to model builder, with a strong emphasis on checking, documenting and handing over work that someone else will inherit.",
    audience:
      "Analysts, finance staff, anyone who builds reports others rely on",
    points: [
      "Lookups, logic and error checking",
      "Power Query and PivotTables",
      "Documenting a model for review",
    ],
    href: "/services/power-pivot",
    linkText: "Power Pivot",
  },
  {
    id: "access",
    tab: "Access",
    title: "Keeping an inherited database alive",
    description:
      "Practical sessions for the person who has just been handed a database and needs to understand it before something breaks.",
    audience: "New owners of an existing database and the IT staff behind them",
    points: [
      "Reading tables, relationships and queries",
      "Forms, reports and basic VBA",
      "Backups, sharing and the SQL Server upgrade path",
    ],
    href: "/services/microsoft-access",
    linkText: "Access services",
  },
  {
    id: "power-platform",
    tab: "Power Platform",
    title: "Apps, flows and reports you can maintain",
    description:
      "For business users and in-house IT who will own what gets built, with attention to environments, ownership and what happens when staff move on.",
    audience: "Business users who build, and IT who support them",
    points: [
      "Power Automate approvals that survive restructures",
      "Power Apps sharing and environments",
      "Power BI models and refresh basics",
    ],
    href: "/services/microsoft-power-platform",
    linkText: "Power Platform services",
  },
  {
    id: "microsoft-365",
    tab: "Microsoft 365",
    title: "Teams, SharePoint and OneDrive",
    description:
      "Short sessions that set simple rules for where files live and who owns each space, so the structure outlasts the next reorganisation.",
    audience: "Team owners, site owners and new starters",
    points: [
      "Team and channel naming",
      "SharePoint permissions and sharing",
      "OneDrive sync and recovery",
    ],
  },
  {
    id: "copilot",
    tab: "Copilot and AI",
    title: "Rolling Copilot out to a team",
    description:
      "Role-based sessions for staff and champions, covering how to prompt, how to check the output and where Copilot should not be trusted.",
    audience: "Pilot groups, champions and managers deciding who goes next",
    points: [
      "Prompts for each role",
      "Checking and correcting drafts",
      "Agent and email triage ideas",
    ],
    href: "/services/ai-email-triage",
    linkText: "AI email triage",
  },
];

const SydneyTrainingTabs = () => {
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
    document.getElementById(`sydney-training-tab-${topics[next].id}`)?.focus();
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
            id={`sydney-training-tab-${topic.id}`}
            aria-selected={active === topic.id}
            aria-controls={`sydney-training-panel-${topic.id}`}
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
          id={`sydney-training-panel-${topic.id}`}
          aria-labelledby={`sydney-training-tab-${topic.id}`}
          hidden={active !== topic.id}
          className={styles.panel}
        >
          <div>
            <h3 className={styles.title}>{topic.title}</h3>
            <p className={styles.description}>{topic.description}</p>

            <p className={styles.audienceLabel}>Suits</p>
            <p className={styles.audience}>{topic.audience}</p>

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

          <div className={styles.cover}>
            <p className={styles.coverLabel}>What we cover</p>
            <ul className={styles.points}>
              {topic.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SydneyTrainingTabs;
