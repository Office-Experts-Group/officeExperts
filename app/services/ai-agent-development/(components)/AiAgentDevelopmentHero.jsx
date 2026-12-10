// app/services/ai-agent-development/(components)/AiAgentDevelopmentHero.jsx
// Server component for the AI agent development hero. Holds the eyebrow, H1,
// lede, one caption per beat and the CTAs, so crawlers read everything in the
// first HTML response. The client half adds the canvas, stage and controls.

import Link from "next/link";
// Same module as the client half, so class names match
import styles from "@/styles/aiAgentDevelopmentHero.module.scss";
// Client half: canvas, stage, step buttons and pause
import AiAgentDevelopmentHeroScene from "./AiAgentDevelopmentHeroScene";

// Small arrow used by the secondary CTA and the demo link
const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const AiAgentDevelopmentHero = () => (
  // data-beat="0" so the first caption shows before (or without) JavaScript
  <section className={styles.hero} data-beat="0">
    <div className={styles.intro}>
      <p className={styles.eyebrow}>AI agent development</p>
      <h1 className={styles.title}>
        Custom AI agents <span className={styles.accent}>that do the work</span>
      </h1>
      <p className={styles.lede}>
        An AI agent reads, researches, decides and acts across your systems, then hands the finished result
        to a person to approve.
      </p>
    </div>

    {/* One caption per beat, same order as BEATS in the timeline */}
    <ol className={styles.captions}>
      <li className={styles.caption} data-i="0">
        Every application waits for the one person who knows the checks. Research starts from scratch, nobody
        records the sources and the queue keeps growing.
      </li>
      <li className={styles.caption} data-i="1">
        A research agent looks into the applicant online and links every claim to the page it came from, so a
        reviewer can check it in seconds.
      </li>
      <li className={styles.caption} data-i="2">
        A policy agent checks each item against your own policies and cites the clause it relied on, as our{" "}
        <Link href="/case-studies/financial-services-ai-risk-compliance-automation" className={styles.link}>
          risk and compliance agents
        </Link>{" "}
        do.
      </li>
      <li className={styles.caption} data-i="3">
        A review agent reconciles the figures and flags anything that doesn&apos;t add up. One agent, one job,
        mapped the way we map{" "}
        <Link href="/services/business-process-automation" className={styles.link}>
          business process automation
        </Link>
        .
      </li>
      <li className={styles.caption} data-i="4">
        The agents hand a referenced summary to a person to approve, with every step logged. Building on
        Microsoft since 2000, we took one client&apos;s reviews{" "}
        <Link href="/case-studies/rdao-application-ai-review-workflow" className={styles.link}>
          from days to about 90 minutes
        </Link>
        .
      </li>
    </ol>

    <AiAgentDevelopmentHeroScene>
      {/* In-page anchor to the recorded demo further down, so a plain <a> */}
      <a href="#proposal-demo-heading" className={styles.demoLink}>
        Watch our proposal agent in action <Arrow />
      </a>
    </AiAgentDevelopmentHeroScene>

    <div className={styles.actions}>
      <a href="#contact" className="btn">
        Book a free consultation
      </a>
      {/* Target is the use-cases section's id */}
      <a href="#results" className={styles.secondary}>
        See what our agents have done <Arrow />
      </a>
    </div>
  </section>
);

export default AiAgentDevelopmentHero;
