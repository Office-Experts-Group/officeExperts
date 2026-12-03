// app/microsoft-support-and-training-northern-rivers-nsw/(components)/NorthernRiversSupportTraining.jsx
// Split layout: intro, session formats and call to action on the left, a
// tabbed topics browser on the right. This component stays a server component,
// only the nested tabs (NorthernRiversSupportTopics) run on the client.
import React from "react";

import NorthernRiversSupportTopics from "./NorthernRiversSupportTopics";

import styles from "@/styles/northernRiversSupportTraining.module.scss";

// How a session can be delivered
const formats = [
  {
    title: "At your desk",
    text: "One-to-one, in person around the Northern Rivers.",
  },
  {
    title: "Team workshop",
    text: "A morning or afternoon for a small group in your meeting room.",
  },
  {
    title: "Screen-share top-ups",
    text: "Short remote sessions when questions come up.",
  },
  {
    title: "Design and brand sessions",
    text: "Word and PowerPoint styling and templates, taught by our local designers.",
  },
];

const NorthernRiversSupportTraining = () => (
  <section className={styles.section}>
    <div className={styles.grid}>
      {/* ── Left: intro, formats and call to action ── */}
      <div className={styles.intro}>
        <p className={styles.eyebrow}>Training</p>
        <h2 className={styles.heading}>
          Skills for the people{" "}
          <span className={styles.accent}>doing the work.</span>
        </h2>
        <p className={styles.lead}>
          Sessions are short, practical and pitched at the person in front of
          us, whether that is a first-week admin or the colleague who looks
          after the macros.
        </p>

        <ul className={styles.formats}>
          {formats.map((f) => (
            <li key={f.title}>
              <h3 className={styles.formatTitle}>{f.title}</h3>
              <p className={styles.formatText}>{f.text}</p>
            </li>
          ))}
        </ul>

        <a href="#contact" className="btn">
          Ask about training
        </a>
      </div>

      {/* ── Right: tabs, one per platform ── */}
      <NorthernRiversSupportTopics />
    </div>
  </section>
);

export default NorthernRiversSupportTraining;
