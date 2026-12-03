// app/microsoft-support-and-training-darwin/(components)/DarwinSupportTrainingTabs.jsx
"use client";

// Client component nested inside DarwinSupportTraining (a server component).
// A bar of platform names with the content for the chosen platform below it.
// All panels are rendered in the HTML and the inactive ones are only `hidden`,
// so the text is still in the server response for crawlers. The tabs follow
// the standard ARIA pattern: arrow keys, Home and End move between them.
import React, { useState } from "react";
import Link from "next/link";

import styles from "@/styles/darwinSupportTrainingTabs.module.scss";

// Link URLs are different from the Fixes section because each URL appears
// only once on the page.
const topics = [
  {
    id: "excel",
    tab: "Excel",
    gist: "Formulas, Power Query, pivot tables",
    text: "Excel training is built around the workbooks your team already uses, so people leave able to fix and extend them rather than start again.",
    covers: [
      "Writing formulas that keep working when rows are added or copied",
      "Cleaning up a messy export with Power Query in a few clicks",
      "Pivot tables and charts that update when the data does",
      "Protecting a workbook so others can edit it safely",
    ],
    href: "/services/microsoft-excel",
    linkText: "Excel services",
  },
  {
    id: "word",
    tab: "Word",
    gist: "Styles, templates, mail merge",
    text: "Most Word problems come from formatting done by hand. We teach the few settings that make long documents behave, then show how to turn a good one into a template.",
    covers: [
      "Styles and heading levels that make numbering and contents tables behave",
      "Building a template for reports, letters and forms",
      "Mail merge for letters, notices and labels",
      "Tracked changes and comments on a shared document",
    ],
    href: "/services/microsoft-word/mail-merge",
    linkText: "Word mail merge",
  },
  {
    id: "access",
    tab: "Access",
    gist: "Tables, queries, forms, and when to move on",
    text: "For the person who inherited an Access database, we explain how it fits together and what keeps it healthy, and we are honest about when it has outgrown Access.",
    covers: [
      "How tables, queries, forms and reports fit together",
      "Splitting a database so every user has a clean front end",
      "Backing up and compacting so a shared file stays healthy",
      "Signs it is time to move the data to SQL Server",
    ],
    href: "/services/microsoft-access/is-access-right-for-your-company",
    linkText: "Is Access right for your company?",
  },
  {
    id: "powerpoint",
    tab: "PowerPoint & Outlook",
    gist: "Slide masters, linked charts, shared mailboxes",
    text: "Decks and inboxes both go wrong through small habits repeated by many people. We train teams to set them up once and keep them tidy.",
    covers: [
      "Slide masters and layouts that keep every deck on brand",
      "Charts and tables linked to live data",
      "Outlook rules, folders and categories for a busy inbox",
      "Setting up and using a shared mailbox",
    ],
  },
  {
    id: "power-platform",
    tab: "Power Platform",
    gist: "Power Apps, Power Automate, Power BI",
    text: "A first step into the Power Platform is usually one small app or flow that saves a repeat job. We build it with your team so they can look after it afterwards.",
    covers: [
      "Building a simple Power App for a form or checklist",
      "Automating an approval or reminder in Power Automate",
      "Reading and filtering a Power BI report with confidence",
      "Spotting a failed flow and what to check first",
    ],
    href: "/services/microsoft-power-platform",
    linkText: "Power Platform services",
  },
  {
    id: "microsoft-365",
    tab: "Microsoft 365 & Teams",
    gist: "OneDrive, SharePoint, permissions, meetings",
    text: "Shared files are only as reliable as the habits around them. We focus on the everyday behaviours that cause conflicted copies and lost versions.",
    covers: [
      "OneDrive and SharePoint habits that avoid conflicted copies",
      "Sharing files with the right permissions",
      "Running Teams meetings and calls on a poor connection",
      "Finding a file again with search instead of folders",
    ],
    href: "/services/microsoft-office-365",
    linkText: "Microsoft 365 services",
  },
  {
    id: "ai",
    tab: "Copilot & AI",
    gist: "Prompts, checking results, small agents",
    text: "Copilot is most useful on small, repeatable jobs, with a person checking the result. We help teams find those jobs and learn what to look for.",
    covers: [
      "Writing prompts that produce a useful first draft",
      "Checking what Copilot produces before you rely on it",
      "Choosing safe, repetitive jobs to start with",
      "What a small agent can and cannot do for your team",
    ],
    href: "/services/ai-agent-development",
    linkText: "AI agent development",
  },
];

// Small arrow used on the topic links (decorative)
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

const DarwinSupportTrainingTabs = () => {
  const [active, setActive] = useState(topics[0].id);

  const select = (id) => {
    setActive(id);
    // Every tab is already in the DOM, so focus can follow straight away
    document.getElementById(`darwin-training-tab-${id}`)?.focus();
  };

  // Arrow keys wrap around; Home and End jump to the first and last tab
  const handleKeyDown = (event, index) => {
    const last = topics.length - 1;
    const keys = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    };
    if (!(event.key in keys)) return;
    event.preventDefault();
    select(topics[keys[event.key]].id);
  };

  return (
    <div>
      <div className={styles.bar} role="tablist" aria-label="Training topics by platform">
        {topics.map((t, i) => {
          const isActive = t.id === active;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`darwin-training-tab-${t.id}`}
              aria-selected={isActive}
              aria-controls={`darwin-training-panel-${t.id}`}
              tabIndex={isActive ? 0 : -1}
              className={`${styles.tab} ${isActive ? styles.active : ""}`}
              onClick={() => setActive(t.id)}
              onKeyDown={(event) => handleKeyDown(event, i)}
            >
              {t.tab}
            </button>
          );
        })}
      </div>

      {topics.map((t) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`darwin-training-panel-${t.id}`}
          aria-labelledby={`darwin-training-tab-${t.id}`}
          hidden={t.id !== active}
          className={styles.panel}
        >
          <div className={styles.copy}>
            <p className={styles.gist}>{t.gist}</p>
            <h4 className={styles.title}>{t.tab} training</h4>
            <p className={styles.text}>{t.text}</p>
            {t.href && (
              <Link href={t.href} className={styles.link}>
                {t.linkText}
                <Arrow />
              </Link>
            )}
          </div>

          <div className={styles.covers}>
            <p className={styles.coversLabel}>Sessions often cover</p>
            <ul className={styles.list}>
              {t.covers.map((c) => (
                <li key={c} className={styles.item}>
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DarwinSupportTrainingTabs;
