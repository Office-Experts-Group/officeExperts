// app/microsoft-support-and-training-adelaide/(components)/AdelaideSupportOptions.jsx
// Layout L12: comparison table of the four ways to engage, with the support
// lifecycle diagram above it. No prices, response times or SLAs (honesty rules).
import React from "react";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";
// Report → diagnose → fix → explain diagram
import AdelaideTicketLifecycle from "../(svgs)/AdelaideTicketLifecycle";

import styles from "@/styles/adelaideSupportOptions.module.scss";

const options = [
  {
    name: "One-off fix",
    when: "One thing is broken and you need it working again.",
    what: "You send the file or describe the fault; we diagnose it, repair it and walk you through the change.",
    result: "A working file and a short note on what caused the problem.",
  },
  {
    name: "Health check",
    when: "Nothing has failed yet, but a critical workbook, database or flow feels fragile.",
    what: "We review structure, performance, permissions and anything that depends on one person’s memory.",
    result:
      "A prioritised list of fixes in plain English, so you decide what gets done.",
  },
  {
    name: "Ongoing arrangement",
    when: "Problems come up regularly and you want the same specialists each time.",
    what: "An agreed way to log requests with consultants who already know your files and set-up.",
    result: "Less explaining each time, because the context is already known.",
  },
  {
    name: "Handover",
    when: "The person who built it is leaving, or a fix needs to stick.",
    what: "We document how the solution works and train whoever will look after it next.",
    result: "Someone in-house who can maintain it with confidence.",
  },
];

const AdelaideSupportOptions = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      {/* ── Header ── */}
      <AnimateOnScroll animation="fade-up" duration={0.6}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>How support works</p>
          <h2 className={styles.heading}>
            Pick the kind of help{" "}
            <span className={styles.accent}>that fits the problem.</span>
          </h2>
        </div>
      </AnimateOnScroll>

      {/* ── Lifecycle diagram ── */}
      <AnimateOnScroll animation="fade-up" duration={0.6} delay={0.05}>
        <div className={styles.diagram}>
          <AdelaideTicketLifecycle className={styles.lifecycle} />
        </div>
      </AnimateOnScroll>

      {/* ── Comparison table: scrolls sideways on small screens ── */}
      <AnimateOnScroll animation="fade-up" duration={0.6} delay={0.1}>
        <div
          className={styles.tableWrap}
          role="region"
          aria-label="Ways to engage Office Experts for support"
          tabIndex={0}
        >
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Option</th>
                <th scope="col">Suits you when</th>
                <th scope="col">What happens</th>
                <th scope="col">What you&rsquo;re left with</th>
              </tr>
            </thead>
            <tbody>
              {options.map((option) => (
                <tr key={option.name}>
                  <th scope="row" className={styles.rowHead}>
                    {option.name}
                  </th>
                  <td>{option.when}</td>
                  <td>{option.what}</td>
                  <td>{option.result}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AnimateOnScroll>

      {/* ── When a fix turns into a project ── */}
      <p className={styles.handoff}>
        Sometimes a repair uncovers a tool that has simply outgrown its design.
        When that happens we say so, and the next step is{" "}
        <Link href="/services/business-analysis">
          business analysis to define what the replacement should do
        </Link>{" "}
        before anyone writes new code.
      </p>
    </div>
  </section>
);

export default AdelaideSupportOptions;
