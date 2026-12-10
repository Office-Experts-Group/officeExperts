// app/services/business-process-automation/(components)/BPAHero.jsx
// Server component for the business process automation hero. Holds the
// eyebrow, H1, lede, one caption per beat and the CTAs, so crawlers read
// everything in the first HTML response. The client half adds the canvas,
// stage, step buttons and pause.

// Internal links in captions and the secondary CTA
import Link from "next/link";
// Same module as the client half, so class names match
import styles from "@/styles/bpaHero.module.scss";
// Client half: canvas, stage, step buttons and pause
import BPAHeroScene from "./BPAHeroScene";

const BPAHero = () => (
  // data-beat="0" so the first caption shows before (or without) JavaScript
  <section className={styles.hero} data-beat="0">
    <div className={styles.intro}>
      <p className={styles.eyebrow}>Business process automation</p>
      <h1 className={styles.title}>
        Business process automation that runs{" "}
        <span className={styles.accent}>in the background.</span>
      </h1>
      <p className={styles.lede}>
        We find the manual steps your team repeats every day, then automate them
        inside your Microsoft 365 tenant with Power Automate, AI Builder and
        Copilot.
      </p>
    </div>

    {/* One caption per beat, same order as BEATS in the timeline */}
    <ol className={styles.captions}>
      <li className={styles.caption} data-i="0">
        Shared inboxes, re-keyed invoices and approvals chased by email. Every
        manual step is a place where work stalls, gets lost or picks up an
        error.
      </li>
      <li className={styles.caption} data-i="1">
        Email triage reads every message in accounts@ or info@ as it lands,
        works out intent and urgency, and routes it with{" "}
        <Link href="/services/microsoft-power-platform/power-automate">
          Power Automate
        </Link>{" "}
        before anyone opens the inbox.
      </li>
      <li className={styles.caption} data-i="2">
        AI Builder reads PDF and scanned invoices, extracts the ABN, GST and
        line items, and matches each one to its purchase order. Only genuine
        exceptions reach a person.
      </li>
      <li className={styles.caption} data-i="3">
        Approvals route themselves by spend threshold and availability, arrive
        as a Teams card with a Copilot summary, escalate when overdue and log
        every decision.
      </li>
      <li className={styles.caption} data-i="4">
        Over 1,000 processes automated, and building on Microsoft since 2000.
        See how{" "}
        <Link href="/case-studies/manufacturing-project-setup-automation">
          one project email now builds a full job folder
        </Link>{" "}
        in seconds.
      </li>
    </ol>

    <BPAHeroScene />

    <div className={styles.actions}>
      <a href="#contact" className="btn">
        Talk to our team
      </a>
      <Link href="#process" className={styles.link}>
        See how we work
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3 8h10M9 4l4 4-4 4"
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

export default BPAHero;
