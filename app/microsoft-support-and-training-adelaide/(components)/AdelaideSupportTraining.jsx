// app/microsoft-support-and-training-adelaide/(components)/AdelaideSupportTraining.jsx
// Layout L4: platform switcher (tabs), plus three training formats and a
// single case study shown with its real screenshot.
//
// "use client" only for the tab state. Next still server-renders this
// component, and every panel is in the HTML: inactive panels just get the
// `hidden` attribute, so crawlers see all of the topics.
"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";

import AnimateOnScroll from "@/components/AnimateOnScroll";

import styles from "@/styles/adelaideSupportTraining.module.scss";

const formats = [
  {
    name: "One-on-one",
    text: "A specialist and one person, working through that person’s own files over a shared screen. Ideal for whoever has just inherited a complex workbook or database.",
  },
  {
    name: "Small-team workshop",
    text: "A small group tackling the same change together: a new template, a reporting process or a Copilot rollout. Several short sessions usually stick better than one long day.",
  },
  {
    name: "Train the trainer",
    text: "We teach one or two in-house champions deeply enough to support everyone else, and leave notes they can reuse long after we’ve gone.",
  },
];

const topics = [
  {
    id: "excel",
    tab: "Excel",
    title: "Excel and Power Query",
    intro: "For anyone who builds, maintains or relies on spreadsheets.",
    items: [
      "Formulas that survive new rows: XLOOKUP, dynamic arrays and structured tables",
      "Cleaning and combining exports with Power Query instead of copy and paste",
      "PivotTables and charts that refresh from one source",
      "Reading, and safely editing, someone else’s VBA",
    ],
    href: "/services/power-query",
    linkText: "Getting started with Power Query",
  },
  {
    id: "word",
    tab: "Word & PowerPoint",
    title: "Word and PowerPoint",
    intro: "For admin, bid and communications staff who produce documents all day.",
    items: [
      "Styles and multilevel numbering, so long documents stop drifting",
      "Using your organisation’s templates and content controls as intended",
      "Mail merge for letters, certificates and labels",
      "Slide masters and layouts that keep every deck on brand",
    ],
    href: "/services/microsoft-word/mail-merge",
    linkText: "Word mail merge done properly",
  },
  {
    id: "access",
    tab: "Access",
    title: "Access databases",
    intro: "For the people who use, and quietly look after, an Access database.",
    items: [
      "Queries and forms for day-to-day users",
      "Splitting, compacting and backing up safely",
      "What changes for users when the tables move to SQL Server",
      "Recognising when it’s time to plan the next step",
    ],
    href: "/services/sql-server-and-access-integration",
    linkText: "Access with a SQL Server back end",
  },
  {
    id: "power",
    tab: "Power Platform",
    title: "Power Apps, Automate and BI",
    intro: "For teams inheriting apps, flows and reports they didn’t build.",
    items: [
      "Building and fixing simple Power Automate flows",
      "Editing a Power App form someone else built",
      "Reading Power BI reports, then building a first one from Excel data",
      "SharePoint lists as the data behind apps and flows",
    ],
    href: "/services/dashboards",
    linkText: "Dashboards people actually open",
  },
  {
    id: "ai",
    tab: "Copilot & AI",
    title: "Copilot and AI agents",
    intro: "For organisations that have licences and want them earning their keep.",
    items: [
      "Prompting Copilot in Word, Excel, Outlook and Teams with real tasks",
      "Checking AI output before it reaches a client or the board",
      "Using Copilot Chat and agents safely with business information",
      "Setting up documents so Copilot reads them properly",
    ],
    href: "/services/microsoft-word/ai-ready-word-templates",
    linkText: "AI-ready Word templates",
  },
];

const AdelaideSupportTraining = () => {
  // Index of the visible topic panel
  const [active, setActive] = useState(0);

  // Left and right arrow keys move between tabs (ARIA tabs pattern)
  const handleKeyDown = (event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const step = event.key === "ArrowRight" ? 1 : -1;
    const next = (active + step + topics.length) % topics.length;
    setActive(next);
    document.getElementById(`adelaide-tab-${topics[next].id}`)?.focus();
  };

  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        {/* ── Header ── */}
        <AnimateOnScroll animation="fade-up" duration={0.6}>
          <div className={styles.header}>
            <p className={styles.eyebrow}>Training</p>
            <h2 className={styles.heading}>
              Learn it on your own files,{" "}
              <span className={styles.accent}>not a textbook.</span>
            </h2>
            <p className={styles.lead}>
              Generic courses spend hours on features your team will never
              touch. Our sessions are built around the workbooks, templates and
              apps people open every day, so what they learn on Tuesday gets
              used on Wednesday.
            </p>
          </div>
        </AnimateOnScroll>

        {/* ── Formats ── */}
        <ul className={styles.formats}>
          {formats.map((format) => (
            <li key={format.name} className={styles.format}>
              <h3 className={styles.formatName}>{format.name}</h3>
              <p className={styles.formatText}>{format.text}</p>
            </li>
          ))}
        </ul>

        {/* ── Topic tabs ── */}
        <div className={styles.tabs}>
          <div
            className={styles.tabList}
            role="tablist"
            aria-label="Training topics by platform"
            onKeyDown={handleKeyDown}
          >
            {topics.map((topic, i) => (
              <button
                key={topic.id}
                id={`adelaide-tab-${topic.id}`}
                type="button"
                role="tab"
                aria-selected={active === i}
                aria-controls={`adelaide-panel-${topic.id}`}
                tabIndex={active === i ? 0 : -1}
                className={`${styles.tab} ${active === i ? styles.tabActive : ""}`}
                onClick={() => setActive(i)}
              >
                {topic.tab}
              </button>
            ))}
          </div>

          {/* Every panel is rendered; only `hidden` changes */}
          {topics.map((topic, i) => (
            <div
              key={topic.id}
              id={`adelaide-panel-${topic.id}`}
              role="tabpanel"
              aria-labelledby={`adelaide-tab-${topic.id}`}
              hidden={active !== i}
              className={styles.panel}
            >
              <div>
                <h3 className={styles.panelTitle}>{topic.title}</h3>
                <p className={styles.panelIntro}>{topic.intro}</p>
                <Link href={topic.href} className={styles.panelLink}>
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
              </div>
              <ul className={styles.items}>
                {topic.items.map((item) => (
                  <li key={item} className={styles.item}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ── Case study proof (one study, so no RelatedLinks) ── */}
        <AnimateOnScroll animation="fade-up" duration={0.6}>
          <div className={styles.proof}>
            <div className={styles.proofImage}>
              {/* Confirm this filename exists in /public/case-studies */}
              <Image
                src="/case-studies/legal-firm-word-training-workshopLg.png"
                alt="Legal firm Word training workshop case study"
                fill
                sizes="(max-width: 1024px) 100vw, 520px"
              />
            </div>
            <div>
              <p className={styles.proofLabel}>Case study</p>
              <h3 className={styles.proofTitle}>
                A hands-on Word workshop for a legal team
              </h3>
              <p className={styles.proofText}>
                Read how a Word training workshop for a legal firm was planned
                and run, and the kind of document problems a team session can
                clear up.
              </p>
              <Link
                href="/case-studies/legal-firm-word-training-workshop"
                className={styles.proofLink}
              >
                Read the legal firm training case study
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
            </div>
          </div>
        </AnimateOnScroll>
      </div>
    </section>
  );
};

export default AdelaideSupportTraining;
