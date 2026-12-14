// app/services/microsoft-power-platform/ai-with-power-platform/(components)/AiPowerPlatformHero.jsx
// Server component for the AI with Power Platform hero. Holds the eyebrow,
// H1, lede, the three sample questions with what happens for each, and the
// CTAs, so crawlers read everything in the first HTML response. The client
// half adds the 3D island, the question tabs and the pause button.

import Link from "next/link";

// Same module as the client half, so class names match
import styles from "@/styles/aiPowerPlatformHero.module.scss";
// Client half: canvas, stage, question tabs and pause
import AiPowerPlatformHeroScene from "./AiPowerPlatformHeroScene";
// Arrow for the secondary link (shared with the rest of the page)
import { AippArrowIcon } from "../(svgs)/AippIcons";

const AiPowerPlatformHero = () => (
  // data-prompt="0" shows the first question's panel before (or without) JavaScript
  <section
    id="aipp-hero"
    className={styles.hero}
    data-prompt="0"
    aria-labelledby="aipp-hero-heading"
  >
    <div className={styles.intro}>
      <p className={styles.eyebrow}>AI with Power Platform</p>
      <h1 id="aipp-hero-heading" className={styles.title}>
        AI inside <span className={styles.accent}>Power Platform</span>
      </h1>
      <p className={styles.lede}>
        We build AI integrations inside Power Apps, Power Automate and Copilot
        Studio. That means AI that can read your documents, answer staff
        questions and make routine decisions, using the data and permissions
        you already have in Microsoft 365.
      </p>
    </div>

    <AiPowerPlatformHeroScene />

    {/* One panel per question, same order as PROMPTS in the timeline.
        Tabs in the client half point at these ids. */}
    <div className={styles.panels}>
      <div
        id="aipp-panel-0"
        role="tabpanel"
        aria-labelledby="aipp-tab-0"
        className={styles.panel}
        data-i="0"
      >
        <p className={styles.question}>“Where’s our current leave policy?”</p>
        <p className={styles.answer}>
          A{" "}
          <Link href="/services/copilot">Copilot Studio</Link> agent searches
          your HR library in SharePoint, answers in plain English and names the
          document. It never opens libraries you can’t, such as payroll.
        </p>
      </div>
      <div
        id="aipp-panel-1"
        role="tabpanel"
        aria-labelledby="aipp-tab-1"
        className={styles.panel}
        data-i="1"
      >
        <p className={styles.question}>“Process this supplier invoice.”</p>
        <p className={styles.answer}>
          A{" "}
          <Link href="/services/microsoft-power-platform/power-automate">
            Power Automate
          </Link>{" "}
          flow reads the invoice, saves the details as a new Dataverse row and
          sends it to the right person to approve.
        </p>
      </div>
      <div
        id="aipp-panel-2"
        role="tabpanel"
        aria-labelledby="aipp-tab-2"
        className={styles.panel}
        data-i="2"
      >
        <p className={styles.question}>
          “What did refunds look like in Victoria last quarter?”
        </p>
        <p className={styles.answer}>
          The agent asks your{" "}
          <Link href="/services/microsoft-power-platform/power-bi">
            Power BI
          </Link>{" "}
          dataset and answers with the figure, so staff don’t have to learn the
          report first.
        </p>
      </div>
    </div>

    <div className={styles.actions}>
      <a href="#contact" className="btn">
        Request a consultation
      </a>
      <Link href="#aipp-layers" className={styles.link}>
        See where AI fits <AippArrowIcon />
      </Link>
    </div>
  </section>
);

export default AiPowerPlatformHero;
