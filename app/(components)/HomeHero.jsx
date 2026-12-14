// app/(components)/HomeHero.jsx
// Home page hero: a looping three.js story (HeroScene, about 20 seconds) beside copy
// that stays put. Broken spreadsheets, untemplated documents, crashing systems
// and out-of-date field devices are fixed one by one by Microsoft platforms
// and custom software, then joined into one connected platform with an AI agent.
//
// Server component. The H1 and every explainer caption are plain HTML in the
// first response, so they are indexable and readable without JavaScript.
// HeroScene (client) only sets data-beat on this section to show the caption
// that matches the animation, and renders the canvas and its controls.
// On phones HomeHeroMobile replaces the 3D, and CSS rotates the captions.

// next/link for internal page links; "#contact" stays a plain <a> (in-page anchor)
import Link from "next/link";

// Layout, typography and the --hs-* colours the WebGL scene reads
import styles from "@/styles/homeHero.module.scss";

// Client: canvas, stage box, step buttons and the pause button
import HeroScene from "./HeroScene";
// Phone version of the illustration (CSS only), and the classes that switch to it
import HomeHeroMobile from "./HomeHeroMobile";
import mobileStyles from "@/styles/homeHeroMobile.module.scss";
import { ArrowIcon } from "../(svgs)/HeroIcons";

const HomeHero = () => {
  // One caption per beat of the animation, in order (see utils/heroScene/heroTimeline.js)
  const captions = [
    {
      step: "Issues",
      label: "Sound familiar?",
      text: "Broken spreadsheets, documents without templates, systems that crash and field teams working from out-of-date information.",
    },
    {
      step: "Fix",
      label: "We fix what's broken",
      text: "We repair and rebuild in Excel, Word, Access, SQL Server and the Power Platform, and write custom software when off-the-shelf won't do.",
    },
    {
      step: "Automate",
      label: "Save time, report better",
      text: "Automations take the busywork off your team, and live Power BI reporting gives you numbers you can trust.",
    },
    {
      step: "Connect",
      label: "Everything connected",
      text: "Your systems, documents and field devices share one source of truth, with AI agents triaging enquiries and keeping work moving.",
    },
    {
      step: "Solution",
      label: "Established in 2000",
      text: "Our team of 25+ developers, programmers and designers works with businesses right across Australia.",
    },
  ];

  return (
    <section
      className={styles.hero}
      aria-labelledby="home-hero-heading"
      data-beat="0"
    >
      <div className={styles.intro}>
        <span className={styles.eyebrow}>
          Australian Microsoft specialists since 2000
        </span>
        <h1 id="home-hero-heading" className={styles.title}>
          Microsoft consultants and developers{" "}
          <span className={styles.accent}>for Australian businesses</span>
        </h1>
      </div>

      {/* All captions stay in the HTML; CSS shows the one matching data-beat */}
      <ol className={styles.captions}>
        {captions.map((caption, index) => (
          <li
            key={caption.step}
            className={`${styles.caption} ${mobileStyles.caption}`}
            style={{ "--i": index }}
          >
            <span className={styles.captionLabel}>{caption.label}</span>
            <span className={styles.captionText}>{caption.text}</span>
          </li>
        ))}
      </ol>

      <div className={mobileStyles.desktopOnly}>
        <HeroScene steps={captions.map((caption) => caption.step)} />
      </div>

      <HomeHeroMobile />

      <div className={styles.actions}>
        <a href="#contact" className="btn">
          Talk to an expert
        </a>
        <Link href="/case-studies" className={styles.link}>
          See our case studies <ArrowIcon />
        </Link>
      </div>
    </section>
  );
};

export default HomeHero;
