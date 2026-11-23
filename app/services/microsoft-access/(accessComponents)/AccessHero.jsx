// /app/services/microsoft-access/(components)/AccessHero.jsx
// Microsoft Access hub hero: three short frames (who we are, what we do, how we
// work) that rotate beside one continuous animated story (AccessHeroStory).
// Server component. All the copy lives here as plain JSX, so it is in the first
// HTML response. The shared HeroRotator (client) only switches frames; it never
// touches the text.

// Section background and frame typography
import styles from "@/styles/accessHero.module.scss";
// Tabs, progress bars and frame switching, styled for this page
import rotatorStyles from "@/styles/accessHeroRotator.module.scss";
// Shared client wrapper used by the home hero
import HeroRotator from "@/app/(components)/HeroRotator";
// Animated story (client). Its act timings drive the tab durations.
import AccessHeroStory from "./AccessHeroStory";
import { STORY_DURATIONS } from "../(svgs)/accessHeroStoryScene";
import { ArrowIcon, CheckIcon } from "../(svgs)/AccessIcons";

const ACCESS_TRUST = [
  "Microsoft specialists for over 25 years",
  "1000's of projects delivered",
  "Australia-wide team, remote or on site",
];

const ACCESS_HERO_POINTS = [
  {
    title: "Fix slow or corrupt databases",
    text: "Repair and tune databases that freeze, crash or take forever to open.",
  },
  {
    title: "Upgrade without breaking things",
    text: "Bring older Access files up to date and fix what stopped working.",
  },
  {
    title: "Move your data to SQL Server or Azure",
    text: "Keep the Access forms your team knows, with the data somewhere faster and safer.",
  },
  {
    title: "Connect Access to everything else",
    text: "Excel, Outlook, Power BI, accounting packages and other business systems.",
  },
];

const ACCESS_HERO_STEPS = [
  {
    title: "We look at what you have",
    text: "A review of your database, how your team uses it and where it’s struggling, before anything changes.",
  },
  {
    title: "We recommend, you decide",
    text: "Fix it, extend it, move the data to SQL Server or replace it. We’ll tell you honestly if Access is still the right tool.",
  },
  {
    title: "We stay on call",
    text: "Ongoing support from the same Australian team for changes, new features and the odd emergency.",
  },
];

const AccessHero = () => {
  return (
    <section
      className={styles.accessHero}
      aria-labelledby="access-hero-heading"
    >
      {/* Frame order must match the labels order. One duration (seconds) per
          frame, from accessHeroStoryScene.js, so each frame matches its act. */}
      <HeroRotator
        labels={["Access specialists", "What we do", "How we work"]}
        durations={STORY_DURATIONS}
        visual={<AccessHeroStory />}
        label="About our Microsoft Access services"
        idPrefix="access-hero"
        classes={rotatorStyles}
      >
        {/* ── Frame 1: who we are (holds the page's only <h1>) ── */}
        <div
          id="access-hero-frame-0"
          role="tabpanel"
          aria-labelledby="access-hero-tab-0"
          className={styles.frame}
        >
          <span className={styles.eyebrow}>
            Microsoft Access design, development and consulting
          </span>
          <h1 id="access-hero-heading" className={styles.title}>
            Microsoft Access experts{" "}
            <span className={styles.accent}>for Australian businesses</span>
          </h1>
          <p className={styles.lead}>
            We design, build, fix and support Access databases for businesses
            right across Australia. If yours is slow, breaking after an update
            or has outgrown one shared file, our Access consultants can make it
            fast, reliable and ready for more people.
          </p>
          <div className={styles.actions}>
            <a href="#contact" className="btn">
              Talk to an Access expert
            </a>
            <a href="#access-services" className={styles.link}>
              See our Access services <ArrowIcon />
            </a>
          </div>
          <ul className={styles.trust}>
            {ACCESS_TRUST.map((item) => (
              <li key={item}>
                <CheckIcon />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* ── Frame 2: what we do ── */}
        <div
          id="access-hero-frame-1"
          role="tabpanel"
          aria-labelledby="access-hero-tab-1"
          className={styles.frame}
        >
          <span className={styles.eyebrow}>What we can do for you</span>
          <h2 className={styles.heading}>
            Keep the database your team relies on{" "}
            <span className={styles.accent}>and make it better</span>
          </h2>
          <ul className={styles.points}>
            {ACCESS_HERO_POINTS.map((point) => (
              <li key={point.title} className={styles.point}>
                <span className={styles.pointTitle}>{point.title}</span>
                <span className={styles.pointText}>{point.text}</span>
              </li>
            ))}
          </ul>
          <div className={styles.actions}>
            <a href="#contact" className="btn">
              Tell us what you need
            </a>
            <a href="#access-services" className={styles.link}>
              Browse Access services <ArrowIcon />
            </a>
          </div>
        </div>

        {/* ── Frame 3: how we work ── */}
        <div
          id="access-hero-frame-2"
          role="tabpanel"
          aria-labelledby="access-hero-tab-2"
          className={styles.frame}
        >
          <span className={styles.eyebrow}>How we work</span>
          <h2 className={styles.heading}>
            Plain advice first,{" "}
            <span className={styles.accent}>then the right fix</span>
          </h2>
          <dl className={styles.steps}>
            {ACCESS_HERO_STEPS.map((step) => (
              <div key={step.title} className={styles.step}>
                <dt className={styles.stepTitle}>{step.title}</dt>
                <dd className={styles.stepText}>{step.text}</dd>
              </div>
            ))}
          </dl>
          <div className={styles.actions}>
            <a href="#contact" className="btn">
              Book a free consultation
            </a>
            <a href="#access-fit" className={styles.link}>
              Is Access right for you? <ArrowIcon />
            </a>
          </div>
        </div>
      </HeroRotator>
    </section>
  );
};

export default AccessHero;
