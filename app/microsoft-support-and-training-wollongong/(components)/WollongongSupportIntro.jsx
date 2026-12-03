// app/microsoft-support-and-training-wollongong/(components)/WollongongSupportIntro.jsx
import React from "react";
import Link from "next/link";

// The intro's own picture: a week of shifts with short sessions at the handovers
import WollongongRosterWeek from "../(svgs)/WollongongRosterWeek";

import styles from "@/styles/wollongongSupportIntro.module.scss";

// Deliberately no AnimateOnScroll: the intro sits straight under the hero and should
// simply be there. Copy is platform-neutral and names no one from the team.
const WollongongSupportIntro = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      <div className={styles.top}>
        <div>
          <p className={styles.eyebrow}>
            Support and training for the Illawarra
          </p>
          <h2 className={styles.heading}>
            Fix what you already run,{" "}
            <span className={styles.accent}>
              and train the people who use it.
            </span>
          </h2>
        </div>

        <div>
          <div className={styles.copy}>
            <p>
              Excel, Word, Access, SharePoint, the Power Platform or Copilot:
              when one of them stops behaving, or a team needs to get better
              with it, we repair the problem and show your people how it works.
              Most of it happens over Teams and screen-share, but onsite support
              is available in the Illawarra area.
            </p>
            <p>
              If you need something built or redesigned rather than fixed, see
              our{" "}
              <Link href="/microsoft-consultants-wollongong">
                Microsoft consultants in Wollongong
              </Link>{" "}
              page.
            </p>
          </div>
          {/* Outside .copy, so the inline-link styling does not recolour the button text */}
          <div className={styles.cta}>
            <a href="#contact" className="btn">
              Ask about a fix
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default WollongongSupportIntro;
