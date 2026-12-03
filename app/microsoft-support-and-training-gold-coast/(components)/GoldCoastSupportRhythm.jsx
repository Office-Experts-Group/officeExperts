// app/microsoft-support-and-training-gold-coast/(components)/GoldCoastSupportRhythm.jsx
// Local rhythm: how we plan support around a Gold Coast trading calendar.
// Layout: accent callout strip with three notes (before, during and after a peak).
import React from "react";

import styles from "@/styles/goldCoastSupportRhythm.module.scss";

const notes = [
  {
    id: "before",
    label: "Before the peak",
    body: "Ask for a health check a few weeks ahead. We open the workbooks, flows, templates and databases you will lean on hardest, fix what looks fragile and write down how each one works.",
  },
  {
    id: "during",
    label: "During the peak",
    body: "Changes to live files wait. If something breaks mid-rush, we aim for the smallest repair that gets you trading again and save the proper fix for later.",
  },
  {
    id: "after",
    label: "After the peak",
    body: "Quiet weeks are for the real work: rebuilding the clumsy workbook, training whoever starts next season and tidying templates ready for the next round.",
  },
];

const GoldCoastSupportRhythm = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      <div className={styles.header}>
        <p className={styles.eyebrow}>Working around your calendar</p>
        <h2 className={styles.heading}>
          We plan around your trading year,{" "}
          <span className={styles.accent}>not the other way round.</span>
        </h2>
        <p className={styles.lead}>
          School holidays, long weekends, the Gold Coast Marathon weekend and
          Schoolies all put pressure on the same few files. So we schedule
          support in three beats.
        </p>
      </div>

      <ul className={styles.notes}>
        {notes.map((note) => (
          <li key={note.id} className={styles.note}>
            <h3 className={styles.label}>{note.label}</h3>
            <p className={styles.body}>{note.body}</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default GoldCoastSupportRhythm;
