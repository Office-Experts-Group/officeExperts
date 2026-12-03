// app/microsoft-support-and-training-richmond/(components)/RichmondSupportProcess.jsx
// How a support job runs: a four-step timeline (horizontal on desktop, vertical on mobile).
// Steps are genuinely sequential, so they are numbered.
import React from "react";

import AnimateOnScroll from "@/components/AnimateOnScroll";
// Keyed set of small step icons
import { processIcons } from "../(svgs)/RichmondProcessIcons";

import styles from "@/styles/richmondSupportProcess.module.scss";

const steps = [
  {
    id: "message",
    title: "Tell us what broke",
    body: "Send the file, describe what is going wrong and tell us the deadline. A short message is plenty.",
  },
  {
    id: "look",
    title: "We take a look",
    body: "A consultant works through the problem with you over screen-share, or reviews a copy of the file, and finds the cause.",
  },
  {
    id: "fix",
    title: "We fix it and explain",
    body: "The repair is made and we note what changed and why, in plain language, so the fix is never a mystery.",
  },
  {
    id: "next",
    title: "You decide what next",
    body: "Some jobs end there. Others suit a regular health check, an ongoing arrangement or a bigger piece of work.",
  },
];

// The ways an engagement can run (no prices or response times promised)
const arrangements = ["One-off fix", "Health check", "Ongoing arrangement"];

const RichmondSupportProcess = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      <AnimateOnScroll animation="fade-up" duration={0.6}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>How support works</p>
          <h2 className={styles.heading}>
            From first message{" "}
            <span className={styles.accent}>to a working solution.</span>
          </h2>
        </div>
      </AnimateOnScroll>

      <ol className={styles.steps}>
        {steps.map((step, index) => {
          const Icon = processIcons[step.id];

          return (
            <li key={step.id} className={styles.step}>
              <div className={styles.icon}>
                <Icon />
              </div>
              <p className={styles.number}>Step {index + 1}</p>
              <h3 className={styles.title}>{step.title}</h3>
              <p className={styles.body}>{step.body}</p>
            </li>
          );
        })}
      </ol>
    </div>
  </section>
);

export default RichmondSupportProcess;
