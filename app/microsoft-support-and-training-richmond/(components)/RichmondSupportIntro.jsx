// app/microsoft-support-and-training-richmond/(components)/RichmondSupportIntro.jsx
// Opening section. Deliberately has no scroll animation (it sits just below the hero).
import React from "react";
import Link from "next/link";

import RichmondIntroBackdrop from "../(svgs)/RichmondIntroBackdrop";

import styles from "@/styles/richmondSupportIntro.module.scss";

// What the page covers, shown as a row of chips under the copy
const offers = [
  "Repairs and rescues",
  "Health checks",
  "Training",
  "Ongoing support",
];

const RichmondSupportIntro = () => (
  <section className={styles.section}>
    {/* Tangled lines resolving into tidy ones (decorative) */}
    <RichmondIntroBackdrop className={styles.backdrop} />

    <div className={styles.inner}>
      <p className={styles.eyebrow}>Help from the experts</p>

      <h2 className={styles.heading}>
        Fast fixes for the files{" "}
        <span className={styles.accent}>your business runs on.</span>
      </h2>

      <div className={styles.columns}>
        <p>
          We support the whole Microsoft stack: Word, Excel, Access, PowerPoint,
          Outlook, SharePoint and Teams, the Power Platform, Copilot and AI
          agents. Sometimes that means repairing a file, a flow or a report.
          Sometimes it means a regular health check, or training your team so
          the problem does not come back.
        </p>

        <p>
          Support and training is delivered mostly by screen-share, with our
          national team of more than 25 consultants, so the right person picks
          up your job without the cost of travel. If you need something new
          built rather than something fixed, our{" "}
          <Link href="/microsoft-consultants-richmond">
            Microsoft consultants in Richmond
          </Link>{" "}
          page is the better place to start.
        </p>
      </div>

      <ul className={styles.chips}>
        {offers.map((offer) => (
          <li key={offer} className={styles.chip}>
            {offer}
          </li>
        ))}
      </ul>

      <div className={styles.cta}>
        <Link href="#contact" className="btn">
          Get Support
        </Link>
      </div>
    </div>
  </section>
);

export default RichmondSupportIntro;
