// app/microsoft-support-and-training-sydney/(components)/SydneySupportIntro.jsx
// Intro: short copy and one call to action over a dark panel with a large
// decorative SVG behind it. No AnimateOnScroll here (first section after the hero).
import React from "react";
import Link from "next/link";

import SydneyDeskHub from "../(svgs)/SydneyDeskHub";

import styles from "@/styles/sydneySupportIntro.module.scss";

const SydneySupportIntro = () => (
  <section className={styles.section}>
    <div className={styles.art} aria-hidden="true">
      <SydneyDeskHub />
    </div>

    <div className={styles.inner}>
      <div className={styles.content}>
        <p className={styles.eyebrow}>Support and training</p>
        <h2 className={styles.heading}>
          Fix what you have.{" "}
          <span className={styles.accent}>Train the people who use it.</span>
        </h2>
        <p className={styles.copy}>
          When a Word template misbehaves for one person it is an annoyance;
          when it misbehaves for hundreds it is an incident. We repair and
          support Word, Excel, Access, PowerPoint, Outlook, SharePoint, Power
          Platform and Copilot for Sydney teams, then train your people so the
          fix holds. Sessions run on-site around the city or over Teams.
          Planning something new rather than repairing something old? See our{" "}
          <Link href="/microsoft-consultants-sydney">
            Microsoft consultants in Sydney
          </Link>
          .
        </p>
        <div className={styles.cta}>
          <Link href="#contact" className="btn">
            Get Support or Training
          </Link>
        </div>
      </div>
    </div>
  </section>
);

export default SydneySupportIntro;
