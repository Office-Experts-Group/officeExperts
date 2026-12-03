// app/microsoft-support-and-training-canberra/(components)/CanberraSupportLockdown.jsx
import React from "react";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";
import CanberraMacroGate from "../(svgs)/CanberraMacroGate";

import styles from "@/styles/canberraSupportLockdown.module.scss";

const CanberraSupportLockdown = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      {/* ── Left: copy and three working principles ── */}
      <AnimateOnScroll animation="fade-up" duration={0.6}>
        <div>
          <p className={styles.eyebrow}>Locked-down environments</p>
          <h2 className={styles.heading}>
            Support that respects{" "}
            <span className={styles.accent}>your IT policy.</span>
          </h2>
          <p className={styles.lede}>
            Canberra IT teams restrict things for good reasons: macros blocked
            unless signed, no local admin rights, managed devices and
            restricted connectors. Settings such as the Essential Eight macro
            controls are the reason many Office files suddenly stop working. We
            treat them as design requirements, not obstacles.
          </p>

          <ul className={styles.points}>
            <li className={styles.point}>
              <h3 className={styles.pointTitle}>Macros that can be approved</h3>
              <p className={styles.pointText}>
                We write and document code so a security team can review it,
                and where an add-in is the safer route we say so. Our{" "}
                <Link href="/services/add-in-creation">
                  Office add-in development
                </Link>{" "}
                covers the centrally deployed option.
              </p>
            </li>
            <li className={styles.point}>
              <h3 className={styles.pointTitle}>Support without admin rights</h3>
              <p className={styles.pointText}>
                You hold the mouse and we guide over a screen-share, or we work
                on a sanitised copy and hand back a file you can check first.
              </p>
            </li>
            <li className={styles.point}>
              <h3 className={styles.pointTitle}>Handover your IT team can own</h3>
              <p className={styles.pointText}>
                Every fix is documented in plain language, so whoever supports
                it next does not have to reverse-engineer what we did.
              </p>
            </li>
          </ul>
        </div>
      </AnimateOnScroll>

      {/* ── Right: macro policy gate diagram ── */}
      <AnimateOnScroll animation="fade-up" duration={0.7} delay={0.12}>
        <figure className={styles.diagram}>
          <CanberraMacroGate className={styles.gate} />
          <figcaption className={styles.caption}>
            The policy is not the problem. An unreviewed macro is blocked, and
            the same logic, reviewed and signed, runs as intended.
          </figcaption>
        </figure>
      </AnimateOnScroll>
    </div>
  </section>
);

export default CanberraSupportLockdown;
