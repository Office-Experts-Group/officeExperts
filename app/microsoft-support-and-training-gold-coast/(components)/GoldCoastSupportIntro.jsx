// app/microsoft-support-and-training-gold-coast/(components)/GoldCoastSupportIntro.jsx
// Intro: what this page is for, a cross-link to the consultants page, one CTA and
// three selling points. Static import (above the fold) with deliberately no
// AnimateOnScroll.
import React from "react";
import Link from "next/link";

import styles from "@/styles/goldCoastSupportIntro.module.scss";

const points = [
  {
    id: "experience",
    title: "25+ years",
    body: "Fixing and building Microsoft solutions since 2000.",
  },
  {
    id: "team",
    title: "Nationwide team",
    body: "25+ consultants across Australia, including the Gold Coast.",
  },
  {
    id: "suite",
    title: "The whole Microsoft suite",
    body: "Word, Excel, Access, PowerPoint, Power Platform, Microsoft 365 and Copilot.",
  },
];

const GoldCoastSupportIntro = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      <div className={styles.copy}>
        <p className={styles.eyebrow}>Support and training</p>
        <h2 className={styles.heading}>
          Fixes for the Microsoft tools you already use,{" "}
          <span className={styles.accent}>
            and training for the people who use them.
          </span>
        </h2>
        <p className={styles.body}>
          We repair and support your Microsoft tools, then train your staff on
          your own files. Most help is by screen-share, with a visit in person
          when it is worth it.
        </p>
        <p className={styles.body}>
          Need something built instead? See our{" "}
          <Link href="/microsoft-consultants-gold-coast">
            Microsoft consultants on the Gold Coast
          </Link>
          .
        </p>
        <div className={styles.cta}>
          <a href="#contact" className="btn">
            Get help with a fix
          </a>
        </div>
      </div>

      <ul className={styles.points}>
        {points.map((point) => (
          <li key={point.id} className={styles.point}>
            <h3 className={styles.pointTitle}>{point.title}</h3>
            <p className={styles.pointBody}>{point.body}</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default GoldCoastSupportIntro;
