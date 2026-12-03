// app/microsoft-support-and-training-gold-coast/(components)/GoldCoastSupportTraining.jsx
// Training: how sessions run, plus topics by platform.
// Layout: sticky split, with a tabbed platform switcher on the right. The left column (heading and training illustration) is a
import React from "react";
import Link from "next/link";

import GoldCoastTrainingSession from "../(svgs)/GoldCoastTrainingSession";

// Client component: one platform at a time, switched with tabs
import GoldCoastSupportTrainingTabs from "./GoldCoastSupportTrainingTabs";

import styles from "@/styles/goldCoastSupportTraining.module.scss";

const formats = [
  {
    id: "briefing",
    title: "Pre-rush briefing",
    body: "A short session on the files your team uses most, before the busy weeks.",
  },
  {
    id: "intake",
    title: "New-intake walkthrough",
    body: "A guided tour of your files and templates for each new group, with notes to keep.",
  },
  {
    id: "desk",
    title: "At-the-desk coaching",
    body: "One-to-one help, in person nearby or over screen-share.",
  },
  {
    id: "workshop",
    title: "Team workshop",
    body: "A half-day on one theme, using your real data.",
  },
];

const GoldCoastSupportTraining = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      {/* ── Left: sticky heading and illustration (plain elements) ── */}
      <div className={styles.intro}>
        <p className={styles.eyebrow}>Training</p>
        <h2 className={styles.heading}>
          Teach the people who hold it together,{" "}
          <span className={styles.accent}>on the files they actually use.</span>
        </h2>
        <p className={styles.lead}>
          Short sessions on your own files, written up for each new intake.
        </p>
        <GoldCoastTrainingSession />
      </div>

      {/* ── Right: formats, then topics by platform ── */}
      <div>
        <p className={styles.groupLabel}>How sessions run</p>
        <ul className={styles.formats}>
          {formats.map((format) => (
            <li key={format.id} className={styles.format}>
              <h3 className={styles.formatTitle}>{format.title}</h3>
              <p className={styles.formatBody}>{format.body}</p>
            </li>
          ))}
        </ul>

        <p className={styles.groupLabel}>What we cover</p>
        <GoldCoastSupportTrainingTabs />

        <p className={styles.caseStudy}>
          See a Word template rollout in our{" "}
          <Link href="/case-studies/advisory-branding-template-rollout">
            brand template case study
          </Link>
          .
        </p>
      </div>
    </div>
  </section>
);

export default GoldCoastSupportTraining;
