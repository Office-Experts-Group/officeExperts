// app/microsoft-support-and-training-darwin/(components)/DarwinSupportIntro.jsx
// Short opening call to action on the left, our selling points on the right
// as three tiles (one featured). Includes the signpost sentence to the
// consultants page for project work.
import React from "react";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";

import styles from "@/styles/darwinSupportIntro.module.scss";

// The first point is the featured (full-width, accent) tile
const points = [
  {
    id: "years",
    value: "25+",
    label: "years of Microsoft experience",
    featured: true,
  },
  {
    id: "team",
    value: "Nationwide",
    label: "team of developers, designers and consultants",
  },
  { id: "remote", value: "Remote", label: "support, wherever you work" },
];

const DarwinSupportIntro = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      {/* ── Left: call to action ── */}
      <div>
        <p className={styles.eyebrow}>Support &amp; training &middot; Darwin</p>
        <h2 className={styles.heading}>
          Microsoft support and training for Top End teams,{" "}
          <span className={styles.accent}>wherever you work.</span>
        </h2>
        <p className={styles.text}>
          Fixes for the Word, Excel, Access, PowerPoint, Outlook, Microsoft 365,
          Power Platform and Copilot files you already use, plus training that
          fits around your working week. Need something new built instead? See
          our{" "}
          <Link href="/microsoft-consultants-darwin">
            Microsoft consultants for Darwin
          </Link>
          .
        </p>
        <div className={styles.cta}>
          <a href="#contact" className="btn">
            Describe the problem
          </a>
        </div>
      </div>

      {/* ── Right: selling points ── */}
      <ul className={styles.points}>
        {points.map((p) => (
          <li
            key={p.id}
            className={`${styles.point} ${p.featured ? styles.featured : ""}`}
          >
            <p className={styles.value}>{p.value}</p>
            <p className={styles.label}>{p.label}</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default DarwinSupportIntro;
