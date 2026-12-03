// app/microsoft-support-and-training-darwin/(components)/DarwinSupportTraining.jsx
// Training: four ways sessions are delivered, then topics by platform in a
// tabbed client component (DarwinSupportTrainingTabs). This file stays a
// server component; only the tabs ship JavaScript.
import React from "react";

import AnimateOnScroll from "@/components/AnimateOnScroll";
import DarwinSupportTrainingTabs from "./DarwinSupportTrainingTabs";

import styles from "@/styles/darwinSupportTraining.module.scss";

const formats = [
  {
    id: "clinics",
    title: "Screen-share clinics",
    text: "Short, focused sessions on a problem your team is facing right now, with the file open on screen.",
  },
  {
    id: "replays",
    title: "Replayable walk-throughs",
    text: "A recording of each session, so staff who were on site or on leave can catch up later.",
  },
  {
    id: "cover",
    title: "Cover-the-gap sessions",
    text: "For the one person who looks after the spreadsheets, the database and the shared drive. We build confidence on the systems they are expected to know.",
  },
  {
    id: "sheets",
    title: "Quick-reference sheets",
    text: "One-page guides written around your own files and steps, for the moments between sessions.",
  },
];

const DarwinSupportTraining = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      <AnimateOnScroll animation="fade-up" duration={0.6}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>Training</p>
          <h2 className={styles.heading}>
            Training that fits{" "}
            <span className={styles.accent}>around the working week.</span>
          </h2>
          <p className={styles.lead}>
            Sessions are hands-on and run on your own files over screen-share.
            Each one is short enough to fit between jobs, shifts and site
            visits, and your team can join from wherever they are.
          </p>
        </div>
      </AnimateOnScroll>

      <AnimateOnScroll animation="fade-up" duration={0.6} delay={0.05}>
        <ul className={styles.formats}>
          {formats.map((f) => (
            <li key={f.id} className={styles.format}>
              <h3 className={styles.formatTitle}>{f.title}</h3>
              <p className={styles.formatText}>{f.text}</p>
            </li>
          ))}
        </ul>
      </AnimateOnScroll>

      <AnimateOnScroll animation="fade-up" duration={0.6} delay={0.05}>
        <h3 className={styles.topicsHeading}>Topics by platform</h3>
        <DarwinSupportTrainingTabs />
      </AnimateOnScroll>
    </div>
  </section>
);

export default DarwinSupportTraining;
