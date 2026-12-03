// app/microsoft-support-and-training-richmond/(components)/RichmondSupportRhythm.jsx
// Dark feature band: what tends to catch Richmond teams out, with a diagram of
// the same file on two kinds of computer.
import React from "react";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";
import RichmondDeviceSplit from "../(svgs)/RichmondDeviceSplit";

import styles from "@/styles/richmondSupportRhythm.module.scss";

const RichmondSupportRhythm = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      <AnimateOnScroll animation="fade-up" duration={0.6}>
        <div>
          <p className={styles.eyebrow}>Day to day</p>
          <h2 className={styles.heading}>
            What tends to catch{" "}
            <span className={styles.accent}>Richmond teams out.</span>
          </h2>

          <ul className={styles.points}>
            <li className={styles.point}>
              <h3 className={styles.title}>One file, two kinds of computer</h3>
              <p>
                Many Richmond teams mix Macs and Windows PCs. A workbook,
                template or macro that behaves on one can misbehave on the
                other, and some tools, Access among them, only run on Windows.
                Our notes on{" "}
                <Link href="/blog/excel-problems-on-mac">
                  Excel problems on Mac
                </Link>{" "}
                and{" "}
                <Link href="/blog/microsoft-word-for-mac">Word for Mac</Link>{" "}
                cover the usual culprits.
              </p>
            </li>

            <li className={styles.point}>
              <h3 className={styles.title}>People who come and go</h3>
              <p>
                Contractors, freelancers and short-term staff build things, then
                move on. Files, tools and sites end up owned by someone who has
                left, and nobody is quite sure how they work.
              </p>
            </li>

            <li className={styles.point}>
              <h3 className={styles.title}>Deadlines set the agenda</h3>
              <p>
                Pitches, reporting dates and busy weeks decide when a problem
                has to be fixed. Tell us the date when you get in touch and we
                will say honestly what is realistic.
              </p>
            </li>
          </ul>
        </div>
      </AnimateOnScroll>

      <AnimateOnScroll animation="fade-up" duration={0.6} delay={0.1}>
        <div className={styles.diagramCard}>
          <RichmondDeviceSplit className={styles.diagram} />
        </div>
      </AnimateOnScroll>
    </div>
  </section>
);

export default RichmondSupportRhythm;
