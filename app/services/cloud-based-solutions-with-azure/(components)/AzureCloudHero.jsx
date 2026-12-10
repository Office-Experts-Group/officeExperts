// app/services/cloud-based-solutions-with-azure/(components)/AzureCloudHero.jsx
// Server component for the Azure cloud hero. Holds the eyebrow, H1, lede,
// one caption per beat and the CTAs, so crawlers read everything in the first
// HTML response. The client half adds the canvas, stage and controls.

import Link from "next/link";
// Same module as the client half, so class names match
import styles from "@/styles/azureCloudHero.module.scss";
// Client half: canvas, stage, step buttons and pause
import AzureCloudHeroScene from "./AzureCloudHeroScene";

const AzureCloudHero = () => (
  // data-beat="0" so the first caption shows before (or without) JavaScript
  <section className={styles.hero} data-beat="0">
    <div className={styles.intro}>
      <p className={styles.eyebrow}>Microsoft cloud solutions</p>
      <h1 className={styles.title}>
        Cloud based solutions{" "}
        <span className={styles.accent}>built on Microsoft Azure</span>
      </h1>
      <p className={styles.lede}>
        We move the database your business already runs on into Azure SQL,
        hosted in Australia, then connect the front end that suits your people.
      </p>
    </div>

    {/* One caption per beat, same order as BEATS in the timeline */}
    <ol className={styles.captions}>
      <li className={styles.caption} data-i="0">
        The database lives on one office PC, so other cities get by on remote
        desktops, emailed copies and phone calls: a sure sign it has{" "}
        <Link href="/blog/your-access-database-needs-a-cloud-strategy">
          outgrown the office
        </Link>
        .
      </li>
      <li className={styles.caption} data-i="1">
        We move the data into{" "}
        <Link href="/services/database-development-and-solutions#sql-server-and-azure">
          Azure SQL Database
        </Link>{" "}
        in Australia East, with Entra ID sign-in, multi-factor authentication
        and up to 35 days of point-in-time restore.
      </li>
      <li className={styles.caption} data-i="2">
        Office staff keep the Access forms they know, relinked to the cloud, or
        move to a{" "}
        <Link href="/services/microsoft-dot-net">.NET desktop app</Link> when
        Access isn&apos;t the right fit.
      </li>
      <li className={styles.caption} data-i="3">
        Customers book through a{" "}
        <Link href="/services/app-and-custom-development">web portal</Link> and
        field staff update jobs from a phone, all working from the same Azure
        database.
      </li>
      <li className={styles.caption} data-i="4">
        One update reaches every office, customer and device at once. Our
        Microsoft developers have been building database solutions for
        Australian businesses since 2000.
      </li>
    </ol>

    <AzureCloudHeroScene />

    <div className={styles.actions}>
      <a href="#contact" className="btn">
        Talk to an Azure developer
      </a>
      <Link
        href="/case-studies/film-crew-booking-system-access-nextjs-rebuild"
        className={styles.link}
      >
        See an Azure SQL migration
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path
            d="M3 7h8M7 3l4 4-4 4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </Link>
    </div>
  </section>
);

export default AzureCloudHero;
