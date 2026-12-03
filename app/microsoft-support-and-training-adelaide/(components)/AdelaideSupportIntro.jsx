// app/microsoft-support-and-training-adelaide/(components)/AdelaideSupportIntro.jsx
// Layout L18: split intro. Copy on the left (who the page is for and how
// delivery really works), dark signpost card on the right that sends
// build-intent visitors to the consultants page.
import React from "react";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";
// Fork graphic: support path vs project path (decorative)
import AdelaideSupportFork from "../(svgs)/AdelaideSupportFork";

import styles from "@/styles/adelaideSupportIntro.module.scss";

// The two routes shown in the signpost card
const paths = [
  {
    name: "Stay on this page if",
    text: "something already exists and is broken, slow or poorly understood, or your people need to get more out of it.",
  },
  {
    name: "Head to consulting if",
    text: "you need a new database, app, template suite or AI agent designed and built from the ground up.",
  },
];

const AdelaideSupportIntro = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      {/* ── Copy ── */}
      <AnimateOnScroll animation="fade-up" duration={0.6}>
        <div>
          <p className={styles.eyebrow}>Support and training in Adelaide</p>
          <h2 className={styles.heading}>
            Help with the Microsoft tools{" "}
            <span className={styles.accent}>you already rely on.</span>
          </h2>

          <p className={styles.lead}>
            This page is for Adelaide organisations that already have the
            software and need it working properly: the costing workbook that has
            slowed to a crawl, the approval flow that quietly stopped, or the
            team that bought Copilot licences and still isn&rsquo;t sure what to
            ask it. We fix the problem, explain what went wrong and, where it
            helps, train the people who use it every day.
          </p>
          <p className={styles.body}>
            Office Experts Group has looked after Australian businesses since
            2000. Our 25+ specialists cover Excel, Word, Access, PowerPoint,
            Outlook, the Power Platform, SharePoint, Copilot and the AI agents
            now being built on top of them, so each request goes to whoever
            knows that tool best.
          </p>

          <div className={styles.cta}>
            <a href="#contact" className="btn">
              Describe the problem
            </a>
          </div>
        </div>
      </AnimateOnScroll>

      {/* ── Signpost card ── */}
      <AnimateOnScroll animation="fade-up" duration={0.6} delay={0.1}>
        <aside className={styles.card}>
          <p className={styles.cardLabel}>Right page?</p>
          <h3 className={styles.cardTitle}>Support, or a project?</h3>

          <AdelaideSupportFork className={styles.fork} />

          <ul className={styles.paths}>
            {paths.map((path) => (
              <li key={path.name}>
                <p className={styles.pathName}>{path.name}</p>
                <p className={styles.pathText}>{path.text}</p>
              </li>
            ))}
          </ul>

          <Link
            href="/microsoft-consultants-adelaide"
            className={styles.cardLink}
          >
            Microsoft consultants in Adelaide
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
        </aside>
      </AnimateOnScroll>
    </div>
  </section>
);

export default AdelaideSupportIntro;
