// app/microsoft-support-and-training-northern-rivers-nsw/(components)/NorthernRiversSupportIntro.jsx
// Short intro plus call to action. No AnimateOnScroll here: this is the first
// thing visitors see under the hero, so it renders immediately.
import React from "react";
import Link from "next/link";

import NorthernRiversSupportDesk from "../(svgs)/NorthernRiversSupportDesk";

import styles from "@/styles/northernRiversSupportIntro.module.scss";

const NorthernRiversSupportIntro = () => (
  <section className={styles.section}>
    <div className={styles.grid}>
      {/* ── Left: who this page is for ── */}
      <div className={styles.copy}>
        <p className={styles.eyebrow}>Support and training</p>
        <h2 className={styles.headline}>
          Something not working, or a team that needs to catch up?{" "}
          <span className={styles.accent}>We sort both.</span>
        </h2>

        <p>
          Word, Excel, Access, PowerPoint, Outlook, SharePoint, the Power
          Platform and Copilot each fail in their own way. We repair what you
          already run and teach your people to look after it, by screen-share or
          in person around the Northern Rivers.
        </p>
        <p>
          Want something new designed and built? That is a project for our{" "}
          <Link href="/microsoft-consultants-northern-rivers-nsw">
            Northern Rivers Microsoft consultants
          </Link>
          .
        </p>

        <a href="#contact" className="btn">
          Ask for help
        </a>
      </div>

      {/* ── Right: illustration ── */}
      <div className={styles.panel}>
        <NorthernRiversSupportDesk className={styles.art} />
      </div>
    </div>
  </section>
);

export default NorthernRiversSupportIntro;
