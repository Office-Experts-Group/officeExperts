// app/microsoft-support-and-training-brisbane/(components)/BrisbaneSupportIntro.jsx
// Opening section: a short positioning statement with the cross-link to the
// consultants page, plus a panel showing which work our Brisbane consultants
// can do on-site and which the national team handles remotely.
// Static import in page.js (first section below the hero).
import React from "react";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";

import styles from "@/styles/brisbaneSupportIntro.module.scss";

// Based on the Brisbane skill sets in meetTheTeam.js (no names on purpose)
const delivery = [
  {
    label: "On-site in Brisbane",
    note: "Workshops and hands-on help at your office",
    items: [
      "Power Apps & Power Automate",
      "SharePoint & Teams",
      "Business analysis",
      "Word & PowerPoint design",
    ],
  },
  {
    label: "Remote, national team",
    note: "Over a screen share, usually the fastest route to a fix",
    items: [
      "Excel & Power Query",
      "Access & SQL Server",
      "VBA, macros & add-ins",
      "Copilot & AI agents",
    ],
  },
];

const BrisbaneSupportIntro = () => (
  <section className={styles.section}>
    <div className={styles.grid}>
      {/* ── Left: short positioning copy ── */}
      <AnimateOnScroll animation="fade-right" duration={0.6}>
        <div>
          <p className={styles.eyebrow}>Brisbane support &amp; training</p>
          <h2 className={styles.heading}>
            Support for what you have.{" "}
            <span className={styles.accent}>Training for who uses it.</span>
          </h2>
          <p className={styles.body}>
            Tell us what&rsquo;s broken or who needs training, and we&rsquo;ll
            match it with the right specialist, whether that&rsquo;s someone
            local or elsewhere in our national team. Need something new built
            instead? Our{" "}
            <Link href="/microsoft-consultants-brisbane">
              Microsoft consultants in Brisbane
            </Link>{" "}
            handle projects.
          </p>
          <a href="#contact" className="btn">
            Tell us what&rsquo;s broken
          </a>
        </div>
      </AnimateOnScroll>

      {/* ── Right: on-site vs remote coverage ── */}
      <AnimateOnScroll animation="fade-left" duration={0.6} delay={0.1}>
        <div className={styles.panel}>
          {delivery.map((group) => (
            <div key={group.label} className={styles.group}>
              <p className={styles.groupLabel}>{group.label}</p>
              <p className={styles.groupNote}>{group.note}</p>
              <ul className={styles.items}>
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </AnimateOnScroll>
    </div>
  </section>
);

export default BrisbaneSupportIntro;
