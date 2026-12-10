// app/services/business-process-automation/(components)/BPAIntro.jsx
import React from "react";

import IntroDropdowns from "./IntroDropdowns";
import Counter from "./Counter";

import styles from "@/styles/bpaIntro.module.scss";
const BPAIntro = () => {
  return (
    <>
      <section className={styles.section}>
        <div className={`${styles.grid} ${styles.gridVisible}`}>
          <div className={styles.leftCol}>
            <h2 className={styles.headline}>
              Your processes are only as fast as the{" "}
              <span className={styles.accentWord}>slowest manual step.</span>
            </h2>
            <div className={styles.body}>
              <p>
                Every business has tasks monotonous tasks that seem to add very
                little value, copying information between systems, sorting
                emails, entering invoices, etc. These jobs consume hours of
                yours or your team's time everyday, when much of the work could
                just be happening automatically.
              </p>
              <p>
                We identify these repetitive tasks and build practical
                automation around the way your business already works. Sometimes
                just an hour of development is enough to eliminate a task that
                would otherwise consume thousands of hours over the years. The
                added benefit is consistency: automated processes follow the
                same steps every time, reducing human error, missed details and
                the need to double-check work. Your team gets more time to focus
                on the work that actually needs them.
              </p>
            </div>

            {/* Stat strip lives here in the server component */}
            <div className={styles.statStrip}>
              <div className={styles.stat}>
                <Counter target={1000} suffix="+" />
                <span className={styles.statLabel}>Processes automated</span>
              </div>
              <div className={styles.statDivider} />
              <div className={styles.stat}>
                <Counter target={25} suffix="+" />
                <span className={styles.statLabel}>Years Established</span>
              </div>
              <div className={styles.statDivider} />
              <div className={styles.stat}>
                <Counter target={100} suffix="%" />
                <span className={styles.statLabel}>Australian owned</span>
              </div>
            </div>
          </div>
          <IntroDropdowns />
        </div>
      </section>
    </>
  );
};

export default BPAIntro;
