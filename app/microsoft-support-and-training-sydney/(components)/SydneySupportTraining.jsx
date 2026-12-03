// app/microsoft-support-and-training-sydney/(components)/SydneySupportTraining.jsx
// Training section: heading and intro across the top, four session formats in a
// row, then the platform tabs full width underneath.
// The tabs are a client component; this wrapper stays a server component.
import React from "react";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";
import SydneyTrainingTabs from "./SydneyTrainingTabs";

import styles from "@/styles/sydneySupportTraining.module.scss";

// Repeated cards: one per session format
const formats = [
  {
    title: "Lunch-and-learn series",
    text: "Short, repeatable sessions that fit around the working day.",
    suits: "Whole teams and floors",
  },
  {
    title: "Department rollouts",
    text: "A new template, app or flow introduced to the people who will use it.",
    suits: "Changes going live",
  },
  {
    title: "Champions and train-the-trainer",
    text: "A few people trained in depth so colleagues have someone to ask.",
    suits: "Skills that spread",
  },
  {
    title: "Handover for in-house IT",
    text: "The code, templates and flows explained to the people who keep them running.",
    suits: "After a repair or build",
  },
];

const SydneySupportTraining = () => (
  <section className={styles.section}>
    <AnimateOnScroll animation="fade-up" duration={0.6}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Training</p>
            <h2 className={styles.heading}>
              Training that scales{" "}
              <span className={styles.accent}>
                from one desk to the whole floor.
              </span>
            </h2>
          </div>
          <div>
            <p className={styles.lead}>
              Our training is built around your own files and the way your teams
              are structured, not a textbook. We focus on the handful of
              features that change the working day, and choose the format that
              suits the size of the group.
            </p>
          </div>
        </div>

        <ul className={styles.formats}>
          {formats.map((format) => (
            <li key={format.title} className={styles.format}>
              <h3 className={styles.formatTitle}>{format.title}</h3>
              <p className={styles.formatText}>{format.text}</p>
              <p className={styles.formatSuits}>{format.suits}</p>
            </li>
          ))}
        </ul>

        <SydneyTrainingTabs />
      </div>
    </AnimateOnScroll>
  </section>
);

export default SydneySupportTraining;
