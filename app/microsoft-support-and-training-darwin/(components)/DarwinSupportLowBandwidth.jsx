// app/microsoft-support-and-training-darwin/(components)/DarwinSupportLowBandwidth.jsx
// Dark feature band: how we make Microsoft files forgiving on a slow or
// dropping connection, with a before/after diagram and three habits.
import React from "react";

import AnimateOnScroll from "@/components/AnimateOnScroll";
// Before/after bar diagram: what makes a file heavy and what we leave behind
import DarwinFileWeight from "../(svgs)/DarwinFileWeight";

import styles from "@/styles/darwinSupportLowBandwidth.module.scss";

const points = [
  {
    id: "lighter",
    title: "Lighter files",
    text: "A workbook or deck that weighs hundreds of megabytes is usually carrying pictures pasted at full size, old formatting and cached data nobody needs. We trim these, and keep the heavy data in a source the file reads from, so what travels is small.",
  },
  {
    id: "sync",
    title: "Sync that behaves",
    text: "OneDrive and SharePoint libraries can download files only when they are opened and limit the bandwidth they use. We set this up, then teach staff what a conflicted copy is and which one to keep.",
  },
  {
    id: "calls",
    title: "Calls that survive a thin link",
    text: "Teams works best with audio first, video off and files shared as links rather than attachments. We show teams how to run a meeting on a poor connection, and how to keep working on a file when the call drops.",
  },
];

const DarwinSupportLowBandwidth = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      <div className={styles.top}>
        <AnimateOnScroll animation="fade-up" duration={0.6}>
          <div>
            <p className={styles.eyebrow}>Slow links</p>
            <h2 className={styles.heading}>
              Files that behave{" "}
              <span className={styles.accent}>on a thin connection.</span>
            </h2>
            <p className={styles.lead}>
              Teams at remote sites, in the field or on a long drive between
              offices often meet a connection that crawls or drops out. These
              three habits make Microsoft files far more forgiving, and we set
              them up with you during a fix or a training session.
            </p>
          </div>
        </AnimateOnScroll>

        <AnimateOnScroll animation="fade-up" duration={0.6} delay={0.08}>
          <div className={styles.diagram}>
            <DarwinFileWeight />
          </div>
        </AnimateOnScroll>
      </div>

      <AnimateOnScroll animation="fade-up" duration={0.6} delay={0.05}>
        <ul className={styles.points}>
          {points.map((p) => (
            <li key={p.id} className={styles.point}>
              <h3 className={styles.pointTitle}>{p.title}</h3>
              <p className={styles.pointText}>{p.text}</p>
            </li>
          ))}
        </ul>
      </AnimateOnScroll>
    </div>
  </section>
);

export default DarwinSupportLowBandwidth;
