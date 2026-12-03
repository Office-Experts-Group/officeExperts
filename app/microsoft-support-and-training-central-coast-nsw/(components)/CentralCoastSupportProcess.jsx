// app/microsoft-support-and-training-central-coast-nsw/(components)/CentralCoastSupportProcess.jsx
// How a support request runs, from first message to explained fix.
// Numbering is deliberate: the steps really are sequential.
import React from "react";

import AnimateOnScroll from "@/components/AnimateOnScroll";

import styles from "@/styles/centralCoastSupportProcess.module.scss";

const steps = [
  {
    id: "tell",
    title: "Tell us what is happening",
    text: "Describe the fault or send the file. A screenshot or a short screen recording is usually enough.",
  },
  {
    id: "diagnose",
    title: "We diagnose it",
    text: "We reproduce the problem, find the cause and explain in plain terms what is wrong and what a fix involves, before any work begins.",
  },
  {
    id: "fix",
    title: "We fix it",
    text: "Small repairs are done directly. If the fix is bigger than it first looked, we say so and agree the scope with you first.",
  },
  {
    id: "explain",
    title: "We explain it",
    text: "You get a short note on what changed and why, plus training if the team needs it, so the same fault is less likely to return.",
  },
];

// Ways of working together, shown as pills under the steps (no prices or SLAs)
const arrangements = [
  "One-off repairs",
  "Health checks",
  "Ongoing support arrangements",
];

const CentralCoastSupportProcess = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      <AnimateOnScroll animation="fade-up" duration={0.6}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>How Support Works</p>
          <h2 className={styles.heading}>
            From &ldquo;it&rsquo;s broken&rdquo;{" "}
            <span className={styles.accent}>to explained.</span>
          </h2>
        </div>
      </AnimateOnScroll>

      <AnimateOnScroll animation="fade-up" duration={0.6} delay={0.05}>
        <ol className={styles.steps}>
          {steps.map((step, i) => (
            <li key={step.id} className={styles.step}>
              <span className={styles.num} aria-hidden="true">
                {i + 1}
              </span>
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <p className={styles.stepText}>{step.text}</p>
            </li>
          ))}
        </ol>

        <div className={styles.arrangements}>
          <p className={styles.arrangementsLabel}>Ways we work together</p>
          <ul className={styles.chips}>
            {arrangements.map((item) => (
              <li key={item} className={styles.chip}>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </AnimateOnScroll>
    </div>
  </section>
);

export default CentralCoastSupportProcess;
