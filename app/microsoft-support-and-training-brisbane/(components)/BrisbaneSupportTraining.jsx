// app/microsoft-support-and-training-brisbane/(components)/BrisbaneSupportTraining.jsx
// Training formats (three columns) and a platform switcher.
//
// The switcher is CSS-only: one visually hidden radio per platform sits
// before the tab labels and panels, and `:checked ~` selectors in the
// stylesheet show the matching panel. No JavaScript, still a server
// component, and every panel is in the HTML so crawlers read all of it.
// Arrow keys move between the radios, as with any radio group.
import React from "react";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";
import { trainingGlyphs } from "../(svgs)/BrisbaneTrainingGlyphs";

import styles from "@/styles/brisbaneSupportTraining.module.scss";

const formats = [
  {
    name: "Rollout workshops",
    text: "When a new SharePoint site, Power App or template suite goes live, we run hands-on sessions with the people who will use it. In Brisbane these can be in your office, with satellite offices joining over Teams.",
  },
  {
    name: "New-starter walkthroughs",
    text: "Short walkthroughs of your own apps, templates and folder structure that you can reuse every time someone joins, instead of a senior person explaining it all from memory.",
  },
  {
    name: "Rotation-friendly modules",
    text: "Focused sessions on one task at a time, repeated across the week so rostered and rotating staff get the same training as everyone else.",
  },
];

// Order here must match the @for loop count in the stylesheet (6)
const topics = [
  {
    id: "excel",
    label: "Excel",
    summary:
      "For anyone who maintains a workbook other people rely on.",
    points: [
      "Power Query in place of copy-paste and links between files",
      "PivotTables and charts for weekly and monthly reporting",
      "Lookup and dynamic array formulas that survive new rows",
      "Laying out a workbook so the next person can follow it",
    ],
    links: [
      {
        href: "/services/microsoft-excel/pivot-tables-charts-and-reporting-solutions",
        text: "Excel reporting and PivotTable help",
      },
    ],
  },
  {
    id: "wordPowerPoint",
    label: "Word & PowerPoint",
    summary:
      "Taught by designers who build templates, not just use them.",
    points: [
      "Working with styles instead of manual formatting",
      "Filling in content controls and forms without breaking them",
      "Building decks from slide layouts so the master stays intact",
      "Keeping Outlook signatures and email templates on brand",
    ],
    links: [
      {
        href: "/services/microsoft-word/brand-template",
        text: "branded Word templates",
      },
      {
        href: "/services/microsoft-powerpoint",
        text: "PowerPoint design and support",
      },
    ],
  },
  {
    id: "access",
    label: "Access",
    summary:
      "For data-entry staff and the person who looks after the database.",
    points: [
      "Entering and finding records through forms, not raw tables",
      "Running and adjusting saved queries and reports",
      "Good habits for working on the database away from the office",
      "Knowing when a Power Apps front end makes more sense",
    ],
    links: [
      {
        href: "/blog/using-power-platform-with-access-database",
        text: "using the Power Platform with an Access database",
      },
    ],
  },
  {
    id: "powerPlatform",
    label: "Power Platform",
    summary:
      "Delivered face to face by our Brisbane Power Platform specialists.",
    points: [
      "Power Apps for the people who use them every day",
      "Owning a flow: service accounts, run history and failure alerts",
      "Reading Power BI reports, filters and drill-throughs with confidence",
      "Maker training for staff who will build their own apps and flows",
    ],
    links: [
      { href: "/services/dashboards", text: "dashboard builds and training" },
    ],
  },
  {
    id: "microsoft365",
    label: "Microsoft 365",
    summary:
      "For teams spread across more than one office.",
    points: [
      "SharePoint libraries, versions and metadata instead of deep folders",
      "When to use a Teams channel, a chat or a shared file",
      "OneDrive sync, sharing links and who can see what",
      "Site owner training for whoever inherits a SharePoint site",
    ],
    links: [
      { href: "/services/microsoft-office-365", text: "Microsoft 365 support" },
    ],
  },
  {
    id: "copilotAi",
    label: "Copilot & AI",
    summary:
      "Practical use in the apps your team already opens each morning.",
    points: [
      "Copilot in Word, Excel, Outlook and Teams for everyday tasks",
      "Prompts that point Copilot at your own files and meetings",
      "Owner training for Copilot Studio agents: sources, testing, publishing",
      "Spotting when a custom-built agent fits better than Copilot",
    ],
    links: [
      { href: "/services/copilot", text: "Copilot training" },
      { href: "/services/ai-agent-development", text: "custom AI agents" },
    ],
  },
];

// Joins a topic's links into a readable sentence: "a", "a and b"
const LinkSentence = ({ links }) => (
  <p className={styles.panelLinks}>
    More on{" "}
    {links.map((link, i) => (
      <React.Fragment key={link.href}>
        {i > 0 && " and "}
        <Link href={link.href}>{link.text}</Link>
      </React.Fragment>
    ))}
    .
  </p>
);

const BrisbaneSupportTraining = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      {/* ── Header ── */}
      <AnimateOnScroll animation="fade-up" duration={0.6}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>Training</p>
          <h2 className={styles.heading}>
            Training that keeps up{" "}
            <span className={styles.accent}>with a growing team.</span>
          </h2>
          <p className={styles.lede}>
            Every session is built around the files, apps and sites your team
            actually uses, so people leave able to do their own job better,
            not just pass a generic course.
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

      {/* ── Platform switcher (CSS-only) ── */}
      <div>
        <p className={styles.tabsLabel} id="brisbaneTrainingTopics">
          Topics by platform
        </p>

        {/* Radios must come first: the stylesheet uses `:checked ~` siblings */}
        {topics.map((topic, i) => (
          <input
            key={topic.id}
            type="radio"
            name="brisbane-training-topic"
            id={`brisbane-topic-${topic.id}`}
            className={styles.radio}
            aria-describedby="brisbaneTrainingTopics"
            defaultChecked={i === 0}
          />
        ))}

        <div className={styles.tabList}>
          {topics.map((topic) => (
            <label
              key={topic.id}
              htmlFor={`brisbane-topic-${topic.id}`}
              className={styles.tab}
            >
              {React.createElement(trainingGlyphs[topic.id])}
              {topic.label}
            </label>
          ))}
        </div>

        <div className={styles.panels}>
          {topics.map((topic) => (
            <div key={topic.id} className={styles.panel}>
              <div>
                <h3 className={styles.panelTitle}>{topic.label} training</h3>
                <p className={styles.panelSummary}>{topic.summary}</p>
                <LinkSentence links={topic.links} />
              </div>
              <ul className={styles.points}>
                {topic.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default BrisbaneSupportTraining;
