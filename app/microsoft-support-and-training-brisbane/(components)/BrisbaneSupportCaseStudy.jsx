// app/microsoft-support-and-training-brisbane/(components)/BrisbaneSupportCaseStudy.jsx
// Single training case study as proof, with the real case-study screenshot.
// (RelatedLinks is only used when a page has two or more studies.)
// Facts and figures come from the case study page itself; the client's
// location isn't stated there, so the copy doesn't tie it to Brisbane.
import React from "react";
import Image from "next/image";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";

import styles from "@/styles/brisbaneSupportCaseStudy.module.scss";

const CASE_STUDY_URL =
  "/case-studies/professional-services-sharepoint-foundation-workshops";

// Figures stated on the case study page
const figures = [
  { value: "3", label: "live workshops" },
  { value: "2", label: "shared logins on a retirement plan" },
  { value: "0", label: "individual logins left with the wrong access" },
];

const BrisbaneSupportCaseStudy = () => (
  <section className={styles.section}>
    <div className={styles.grid}>
      {/* ── Screenshot (string path from /public, so fill + sized wrapper) ── */}
      <AnimateOnScroll animation="fade-right" duration={0.6}>
        <div className={styles.media}>
          <Image
            src="/case-studies/professional-services-sharepoint-foundationLg.png"
            alt="SharePoint foundation workshop plan for a professional services team"
            fill
            sizes="(max-width: 1024px) 100vw, 560px"
            className={styles.image}
          />
        </div>
      </AnimateOnScroll>

      {/* ── Story ── */}
      <AnimateOnScroll animation="fade-left" duration={0.6} delay={0.1}>
        <div>
          <p className={styles.eyebrow}>Training in practice</p>
          <h2 className={styles.heading}>
            From shared logins{" "}
            <span className={styles.accent}>to a proper SharePoint setup.</span>
          </h2>

          <p className={styles.body}>
            A small professional services team ran email, files and calendar
            through one shared login, with a second shared login for bookings.
            Files clashed, nothing could be traced to a person, and departing
            staff couldn&rsquo;t be removed cleanly.
          </p>
          <p className={styles.body}>
            Rather than reorganise it for them, we ran live SharePoint
            Foundation Workshops built around how the team actually worked. The
            team mapped their own files with us, agreed a new library
            structure and an Owners, Members and Visitors access model, and
            left with a staged plan to retire both shared logins. Exactly the
            fix-then-train approach we use for Brisbane teams.
          </p>

          <ul className={styles.figures}>
            {figures.map((figure) => (
              <li key={figure.label}>
                <span className={styles.value}>{figure.value}</span>
                <span className={styles.label}>{figure.label}</span>
              </li>
            ))}
          </ul>

          <Link href={CASE_STUDY_URL} className={styles.link}>
            Read the SharePoint workshops case study
            <svg
              width="13"
              height="13"
              viewBox="0 0 14 14"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 7h8M7 3l4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>
      </AnimateOnScroll>
    </div>
  </section>
);

export default BrisbaneSupportCaseStudy;
