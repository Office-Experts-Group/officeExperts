// microsoft-support-and-training-melbourne/(components)/MelbourneSupportIntro.jsx
import React from "react";
import Link from "next/link";

import styles from "@/styles/melbourneSupportIntro.module.scss";

// Quick links: on-page anchors (ids set on the sections below) and related internal pages.
// Kept as data so the markup stays a single map per group.
const onThisPage = [
  { href: "#fixes", label: "Common fixes by platform" },
  { href: "#training", label: "Training formats and topics" },
  { href: "#faq", label: "Support and training FAQs" },
  { href: "#contact", label: "Contact the Melbourne team" },
];

const relatedPages = [
  {
    href: "/microsoft-consultants-melbourne",
    label: "Microsoft consultants in Melbourne",
  },
  { href: "/meet-the-team", label: "Meet the team" },
  { href: "/blog/xero-to-power-bi", label: "Xero to Power BI guide" },
  { href: "/services/copilot", label: "Copilot services" },
];

// Static and unanimated: the first section under the hero paints immediately.
// Short intro and call to action on the left, quick links panel on the right.
const MelbourneSupportIntro = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      <div className={styles.main}>
        <p className={styles.eyebrow}>Support and training</p>
        <h2 className={styles.headline}>
          Keep the Microsoft tools you rely on{" "}
          <span className={styles.accent}>working for your team.</span>
        </h2>

        <div className={styles.copy}>
          <p>
            Most Melbourne businesses we speak to already run on Word templates,
            Excel workbooks, Access databases, SharePoint, Power BI and Copilot.
            When one of them stops behaving, or a team needs to get more from
            it, we diagnose and repair the problem and train the people who rely
            on it.
          </p>
          <p>
            Need something new built instead? See our{" "}
            <Link href="/microsoft-consultants-melbourne">
              Microsoft consultants in Melbourne
            </Link>
            . Not sure which you need? Send us a description and we will tell
            you.
          </p>
        </div>

        <Link href="#contact" className="btn">
          Ask About Support or Training
        </Link>
      </div>

      <nav className={styles.quickLinks} aria-label="Quick links">
        <h3 className={styles.quickTitle}>Quick links</h3>

        <p className={styles.groupLabel}>On this page</p>
        <ul>
          {onThisPage.map((link) => (
            <li key={link.href}>
              <Link href={link.href}>{link.label}</Link>
            </li>
          ))}
        </ul>

        <p className={styles.groupLabel}>Related pages</p>
        <ul>
          {relatedPages.map((link) => (
            <li key={link.href}>
              <Link href={link.href}>{link.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  </section>
);

export default MelbourneSupportIntro;
