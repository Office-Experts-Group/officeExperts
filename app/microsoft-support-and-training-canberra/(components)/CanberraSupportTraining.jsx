// app/microsoft-support-and-training-canberra/(components)/CanberraSupportTraining.jsx
import React from "react";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";

import styles from "@/styles/canberraSupportTraining.module.scss";

// How training is delivered
const formats = [
  {
    title: "Screen-share coaching",
    text: "One person, one problem, over Teams. You drive, we guide.",
  },
  {
    title: "Small-team workshops",
    text: "Run over Teams, or in the room in Canberra when Penny can be there.",
  },
  {
    title: "Template handover",
    text: "After we rebuild a template, we show the people who use it every day.",
  },
  {
    title: "Admin-team refreshers",
    text: "Short sessions for the people who produce the documents and packs.",
  },
];

// Training topics by platform. The tabs are CSS-only radio inputs, so every
// panel stays in the HTML for crawlers and nothing needs client JavaScript.
// Keep the order here the same as the SCSS tab loop ($tab-count).
const topics = [
  {
    id: "excel",
    tab: "Excel",
    title: "Excel training",
    items: [
      "Power Query for reports you repeat every month",
      "Formulas that survive being handed to someone else",
      "Pivot tables and simple dashboards",
      "Reading and untangling an inherited workbook",
    ],
    note: "Exercises use a copy of your own workbook, with sensitive values swapped out where needed.",
    link: {
      href: "/services/microsoft-excel/excel-formulas-and-custom-formulas",
      text: "Excel formulas and custom functions",
    },
  },
  {
    id: "word",
    tab: "Word",
    title: "Word training",
    items: [
      "Styles and numbering that behave",
      "Content controls and building blocks",
      "Writing accessible documents from the start",
      "Using your agency template without breaking it",
    ],
    note: "Especially useful for executive assistants and policy teams who live in Word every day.",
    link: {
      href: "/services/microsoft-word/quick-parts",
      text: "Quick Parts and building blocks",
    },
  },
  {
    id: "access",
    tab: "Access",
    title: "Access training",
    items: [
      "Reading an inherited database safely",
      "Queries and reports people can maintain",
      "Linking to SQL Server",
      "Deciding what to keep, repair or retire",
    ],
    note: "Aimed at the person who has just been handed a database and told it is theirs now.",
    link: { href: "/services/microsoft-access", text: "Microsoft Access experts" },
  },
  {
    id: "outlook-powerpoint",
    tab: "PowerPoint and Outlook",
    title: "PowerPoint and Outlook training",
    items: [
      "Master slides and layouts that hold their shape",
      "Charts that stay linked to the workbook",
      "Building one pack from many contributors",
      "Outlook rules, templates and shared mailboxes",
    ],
    note: "Best run with the people who actually assemble the pack, using last month's version.",
    link: null,
  },
  {
    id: "power-platform",
    tab: "Power Platform",
    title: "Power Platform training",
    items: [
      "Approval and notification flows in Power Automate",
      "Building a first Power App",
      "Power BI report basics",
      "Knowing what your tenant policy allows before you build",
    ],
    note: "The last point saves the most time: we check what your environment permits first.",
    link: {
      href: "/services/microsoft-power-platform",
      text: "Power Platform experts",
    },
  },
  {
    id: "microsoft-365",
    tab: "365 and SharePoint",
    title: "Microsoft 365 and SharePoint training",
    items: [
      "Libraries, metadata and version history",
      "Permissions people can understand and explain",
      "Teams structure and naming",
      "Habits that keep records tidy",
    ],
    note: "Pitched at site owners who inherited a structure and want to stop it growing wild.",
    link: {
      href: "/services/microsoft-power-platform/sharepoint-consulting-and-development",
      text: "SharePoint consulting",
    },
  },
  {
    id: "copilot",
    tab: "Copilot and AI",
    title: "Copilot and AI agent training",
    items: [
      "Drafting and summarising in Word and PowerPoint",
      "What always needs a human check",
      "Tasks that should stay off Copilot altogether",
      "Where a custom AI agent makes sense instead",
    ],
    note: "Examples are adjusted to what your agency's AI policy permits.",
    link: { href: "/services/copilot", text: "Copilot consulting" },
    link2: {
      href: "/services/ai-agent-development",
      text: "AI agent development",
    },
  },
];

const CanberraSupportTraining = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      <AnimateOnScroll animation="fade-up" duration={0.6}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>Training</p>
          <h2 className={styles.heading}>
            Training for the people who{" "}
            <span className={styles.accent}>produce the documents.</span>
          </h2>
          <p className={styles.lede}>
            Training is delivered mostly over Teams and screen-share. Penny
            leads from Canberra and is often joined by specialists from our
            national team, so a Power Platform question gets a Power Platform
            answer.
          </p>
        </div>
      </AnimateOnScroll>

      {/* ── Delivery formats ── */}
      <AnimateOnScroll animation="fade-up" duration={0.6} delay={0.05}>
        <ul className={styles.formats}>
          {formats.map((format) => (
            <li key={format.title} className={styles.format}>
              <h3 className={styles.formatTitle}>{format.title}</h3>
              <p className={styles.formatText}>{format.text}</p>
            </li>
          ))}
        </ul>
      </AnimateOnScroll>

      {/* ── Platform switcher: radios first, then tab labels, then panels ── */}
      <AnimateOnScroll animation="fade-up" duration={0.6} delay={0.1}>
        <div className={styles.switcher}>
          {topics.map((topic, i) => (
            <input
              key={topic.id}
              type="radio"
              name="canberraTraining"
              id={`canberra-train-${topic.id}`}
              className={styles.radio}
              defaultChecked={i === 0}
            />
          ))}

          <div className={styles.tabList}>
            {topics.map((topic) => (
              <label
                key={topic.id}
                htmlFor={`canberra-train-${topic.id}`}
                className={styles.tab}
              >
                {topic.tab}
              </label>
            ))}
          </div>

          <div className={styles.panels}>
            {topics.map((topic) => (
              <div key={topic.id} className={styles.panel}>
                <div>
                  <h3 className={styles.panelTitle}>{topic.title}</h3>
                  <ul className={styles.items}>
                    {topic.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className={styles.panelSide}>
                  <p className={styles.note}>{topic.note}</p>
                  {topic.link && (
                    <Link href={topic.link.href} className={styles.link}>
                      {topic.link.text}
                    </Link>
                  )}
                  {topic.link2 && (
                    <Link href={topic.link2.href} className={styles.link}>
                      {topic.link2.text}
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </AnimateOnScroll>
    </div>
  </section>
);

export default CanberraSupportTraining;
