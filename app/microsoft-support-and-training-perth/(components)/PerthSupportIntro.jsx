// app/microsoft-support-and-training-perth/(components)/PerthSupportIntro.jsx
// Opening section under the ServiceHero: a short introduction, the cross-link to the
// consultants page and a call to action, with the support-job illustration alongside.
// Server component with no scroll animation, so it paints immediately above the fold.
import React from "react";
import Link from "next/link";

// Stylesheet from the shared styles directory (styles/perthSupportIntro.module.scss)
import styles from "@/styles/perthSupportIntro.module.scss";
// Illustration stored with the route
import PerthSupportJourney from "../(svgs)/PerthSupportJourney";

const PerthSupportIntro = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      <div className={styles.content}>
        <span className={styles.eyebrow}>Support and Training in Perth</span>
        <h2 className={styles.heading}>
          Fix what you have.{" "}
          <span className={styles.accent}>Train the people using it.</span>
        </h2>

        <div className={styles.body}>
          <p>
            Word, Excel, Access, PowerPoint, Outlook, SharePoint, Power Platform
            and Copilot: if it is already running in your business and has
            stopped doing its job, or your team needs to get better at it, this
            is the right page. We repair, tune and take over what you have, then
            show your people what changed and why.
          </p>
          <p>
            We work on the files, databases and reports Perth businesses already
            rely on, so there is usually no need to start again. If you need
            something new built instead, our{" "}
            <Link href="/microsoft-consultants-perth">
              Microsoft consultants in Perth
            </Link>{" "}
            take that on.
          </p>
        </div>

        <div className={styles.ctaRow}>
          <Link href="#contact" className="btn">
            Get a free consultation
          </Link>
          <Link href="#fixes" className={styles.ctaSecondary}>
            See common fixes
          </Link>
        </div>
      </div>

      <figure className={styles.panel}>
        <figcaption className={styles.panelLabel}>
          How a support job runs
        </figcaption>
        <PerthSupportJourney />
      </figure>
    </div>
  </section>
);

export default PerthSupportIntro;
