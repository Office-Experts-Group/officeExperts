// app/microsoft-support-and-training-wollongong/(components)/WollongongSupportTraining.jsx
import React from "react";

import AnimateOnScroll from "@/components/AnimateOnScroll";

// Client component: the platform tabs need state. The wrapper stays a server component.
import WollongongTrainingTabs from "./WollongongTrainingTabs";

import styles from "@/styles/wollongongSupportTraining.module.scss";

// The four ways a session can be built around how an Illawarra week actually runs
const formats = [
  {
    id: "handover",
    title: "Handover-window sessions",
    text: "Short blocks at a shift change or a quiet hour, repeated so every crew gets the same session.",
  },
  {
    id: "hybrid",
    title: "Hybrid-week workshops",
    text: "Booked for the days a Wollongong and Sydney team are on the same call, or in the same room.",
  },
  {
    id: "term",
    title: "Out-of-term intensives",
    text: "Compressed, hands-on days for university, TAFE and school-calendar teams between teaching periods.",
  },
  {
    id: "clinic",
    title: "Bring-a-file clinics",
    text: "Open a real file on screen-share and fix it with someone while you watch, alone or as a small group.",
  },
];

const WollongongSupportTraining = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Training for your people</p>
          <h2 className={styles.heading}>
            Training that fits around{" "}
            <span className={styles.accent}>
              shifts, semesters and the Sydney commute.
            </span>
          </h2>
        </div>
        <p className={styles.lead}>
          Most of our training is live and hands-on, delivered over Teams, or in
          the room when a visit is worthwhile. The format changes with how your
          week is built, and the topics below change with who is in the session.
        </p>
      </div>

      <ul className={styles.formats}>
        {formats.map((format) => (
          <li key={format.id} className={styles.format}>
            <h3 className={styles.formatTitle}>{format.title}</h3>
            <p className={styles.formatText}>{format.text}</p>
          </li>
        ))}
      </ul>

      <WollongongTrainingTabs />
    </div>
  </section>
);

export default WollongongSupportTraining;
