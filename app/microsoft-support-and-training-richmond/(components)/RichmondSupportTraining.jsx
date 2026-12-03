// app/microsoft-support-and-training-richmond/(components)/RichmondSupportTraining.jsx
// Training section: copy on the left, platform tabs on the right.
// The tabs are a client component; this wrapper stays a server component.
import React from "react";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";
import RichmondTrainingTabs from "./RichmondTrainingTabs";

import styles from "@/styles/richmondSupportTraining.module.scss";

const RichmondSupportTraining = () => (
  <section className={styles.section}>
    <AnimateOnScroll animation="fade-up" duration={0.6}>
      <div className={styles.inner}>
        <div>
          <p className={styles.eyebrow}>Training</p>
          <h2 className={styles.heading}>
            Training that fits{" "}
            <span className={styles.accent}>the way your team works.</span>
          </h2>
          <p className={styles.lead}>
            Our training is short, practical and pitched at the people in the
            room. Pick the platform your team needs to get better at and we
            focus on the handful of features that will make the biggest
            difference to their day, rather than walking through every menu.
            Sessions run over screen-share for one person or a small team.
          </p>
          <Link href="#contact" className="btn">
            Ask About Training
          </Link>
        </div>

        <RichmondTrainingTabs />
      </div>
    </AnimateOnScroll>
  </section>
);

export default RichmondSupportTraining;
