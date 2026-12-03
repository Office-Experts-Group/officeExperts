// app/microsoft-support-and-training-central-coast-nsw/(components)/CentralCoastSupportIntro.jsx
// Opening section: who this page is for, how support is delivered and the
// signpost to the consultants page. Imported statically so it is part of the first paint.
import React from "react";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";

import styles from "@/styles/centralCoastSupportIntro.module.scss";

const CentralCoastSupportIntro = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      <div className={styles.header}>
        <p className={styles.eyebrow}>Support &amp; Training</p>
        <h2 className={styles.heading}>
          Fix what you already have.{" "}
          <span className={styles.accent}>Train the people who use it.</span>
        </h2>
      </div>

      <div className={styles.copy}>
        <p>
          Most Central Coast businesses that contact us are not after anything
          new. They already have Word templates, Excel workbooks, an Access
          database, PowerPoint decks, Outlook, SharePoint and now Copilot, and
          something in that mix has stopped behaving, or the person who
          understood it has moved on.
        </p>
        <p>
          This page is for repairing the files, flows and apps you already own,
          and for teaching your team to use them well. We explain every change
          we make, so you are never handed a fixed file you cannot follow.
          Training can run in person on the Coast or over screen-share,
          whichever suits the people involved.
        </p>
        <p>
          If what you need is designed and built from scratch, that is a project
          rather than a support job, and our{" "}
          <Link href="/microsoft-consultants-central-coast-nsw">
            Microsoft consultants on the Central Coast
          </Link>{" "}
          take it from there. Not sure which side your problem sits on? Describe
          it and we will tell you honestly.
        </p>
      </div>

      <div className={styles.ctaRow}>
        <a href="#contact" className="btn">
          Describe your problem
        </a>
      </div>
    </div>
  </section>
);

export default CentralCoastSupportIntro;
