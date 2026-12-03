// app/microsoft-support-and-training-canberra/(components)/CanberraSupportIntro.jsx
import React from "react";
import Link from "next/link";

import CanberraStackWeb from "../(svgs)/CanberraStackWeb";

import styles from "@/styles/canberraSupportIntro.module.scss";

const CanberraSupportIntro = () => (
  <section className={styles.section}>
    <div className={styles.grid}>
      {/* ── Left: headline and copy ── */}
      <div>
        <p className={styles.eyebrow}>Support and training</p>
        <h2 className={styles.headline}>
          Keep your Microsoft tools working{" "}
          <span className={styles.accent}>
            inside the rules your IT team set.
          </span>
        </h2>

        <div className={styles.body}>
          <p>
            From Word to Excel, Access, SharePoint, the Power Platform or
            Copilot, we fix the problem and then show your people how the fix
            works so it stays fixed. Most support is done remotely over Teams or
            a screen-share, with your staff driving where policy says they must,
            so nothing needs installing on a managed device.
          </p>
          <p>
            Our{" "}
            <Link href="/meet-the-team">national team of 25+ consultants</Link>{" "}
            has worked across the whole Microsoft stack since 2000, and we bring
            in the right specialist for each job. If you need something new
            built rather than something fixed, that is a project for our{" "}
            <Link href="/microsoft-consultants-canberra">
              Microsoft consultants in Canberra
            </Link>
            .
          </p>
        </div>

        <div className={styles.cta}>
          <Link href="#contact" className="btn">
            Get Support Now
          </Link>
        </div>
      </div>

      <figure className={styles.figure}>
        <CanberraStackWeb className={styles.web} />
      </figure>
    </div>
  </section>
);

export default CanberraSupportIntro;
