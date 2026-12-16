// app/services/microsoft-word/(components)/WordHero.jsx
// Microsoft Word hub hero (/services/microsoft-word, formerly the wordexperts.com.au
// home page). Copy on the left, a looping three.js story on the right (stacked
// under the copy on tablet): broken Word documents → the master template, brand
// styles, fill-in forms and Quick Parts fix them → one click sends the same
// standard to everyone. Phones get WordHeroMobile instead, a CSS-only animation
// of the same five beats, and never download three.js.
// Server component. The eyebrow, H1, every caption and the CTAs are in the first
// HTML response, so Google and AI crawlers can read all of it. WordHeroScene
// (client) only switches which caption shows by writing data-beat on the section;
// on phones the captions rotate in CSS instead.

// next/link for internal page links; "#contact" stays a plain <a> (in-page anchor)
import Link from "next/link";

// SCSS module: layout, captions, controls and the CSS fallback stage
import styles from "@/styles/wordHero.module.scss";

// Phone styles: the desktopOnly wrapper and the phone caption rotation
import mobileStyles from "@/styles/wordHeroMobile.module.scss";

// Client component: canvas, stage box, step buttons and pause button (tablet and desktop)
import WordHeroScene from "./WordHeroScene";

// CSS-only phone animation (server component, no JavaScript)
import WordHeroMobile from "./WordHeroMobile";
import { ArrowIcon } from "../(svgs)/HeroIcons";

// "Watch a demo" button + video modal, sits under the stage at every width
import WatchDemo from "./WatchDemo";

// Video opened by the "Watch a demo" button (swap for the real file path)
const DEMO_VIDEO_SRC = "/videos/word-template-solutions.mp4";

const WordHero = () => {
  return (
    <section
      className={styles.hero}
      aria-labelledby="word-hero-heading"
      data-beat="0"
    >
      <div className={styles.intro}>
        <span className={styles.eyebrow}>Our Word Experts Team</span>
        <h1 id="word-hero-heading" className={styles.title}>
          Microsoft Word solutions{" "}
          <span className={styles.accent}>built around your brand</span>
        </h1>
      </div>

      {/* One caption per stage of the animation, in the same order as BEATS
          in utils/wordScene/wordTimeline.js. All stay in the HTML; CSS shows
          the one that matches data-beat, or on phones rotates them in step
          with the animation (--i is each caption's beat). Under the H1
          on desktop, under the stage on tablet and phone. */}
      <ol className={styles.captions}>
        <li
          className={`${styles.caption} ${mobileStyles.caption}`}
          style={{ "--i": 0 }}
        >
          Sound familiar? One quote gets copied, re-copied and re-typed until
          every version has a different logo, font and set of terms.
        </li>
        <li
          className={`${styles.caption} ${mobileStyles.caption}`}
          style={{ "--i": 1 }}
        >
          We set up your{" "}
          <Link href="/services/microsoft-word/corporate-identity">
            corporate identity
          </Link>{" "}
          as Word styles, then build{" "}
          <Link href="/services/microsoft-word/word-document-template-creation">
            templates
          </Link>{" "}
          with layouts and numbering that hold together, rolled out as one{" "}
          <Link href="/services/microsoft-word/corporate-global-template-solution">
            global template
          </Link>
          .
        </li>
        <li
          className={`${styles.caption} ${mobileStyles.caption}`}
          style={{ "--i": 2 }}
        >
          <Link href="/services/microsoft-word/fill-in-forms">Fill-in</Link> and{" "}
          <Link href="/services/microsoft-word/popup-forms">popup forms</Link>{" "}
          mean client details are typed once, and{" "}
          <Link href="/services/microsoft-word/quick-parts">Quick Parts</Link>{" "}
          insert approved clauses and sign-off blocks in a click.
        </li>
        <li
          className={`${styles.caption} ${mobileStyles.caption}`}
          style={{ "--i": 3 }}
        >
          Since 2000, our 25+ developers, programmers and designers across
          Australia have rolled out templates for businesses and government
          organisations, so everyone sends the same standard.
        </li>
        <li
          className={`${styles.caption} ${mobileStyles.caption}`}
          style={{ "--i": 4 }}
        >
          Already have templates? We can{" "}
          <Link href="/services/microsoft-word/document-rebranding-services">
            rebrand them
          </Link>
          ,{" "}
          <Link href="/services/microsoft-word/word-template-conversions">
            convert PDF and InDesign designs
          </Link>
          , move you{" "}
          <Link href="/services/microsoft-word/google-docs-to-word-migration">
            from Google Docs
          </Link>{" "}
          or make every document{" "}
          <Link href="/services/microsoft-word/accessibility">accessible</Link>.
        </li>
      </ol>

      <div className={styles.actions}>
        <a href="#contact" className="btn">
          Talk to a Word expert
        </a>
        <Link
          href="/case-studies/advisory-branding-template-rollout"
          className={styles.link}
        >
          See a template rollout <ArrowIcon />
        </Link>
      </div>

      {/* Tablet and desktop: three.js scene. Hidden on phones, where the
          client component also skips loading three.js */}
      <div className={mobileStyles.desktopOnly}>
        <WordHeroScene />
      </div>

      {/* Phones: CSS-only animation plus its pause toggle in the CTA row */}
      <WordHeroMobile />

      {/* Outside desktopOnly so phones keep the demo too */}
      <div className={styles.demo}>
        <WatchDemo src={DEMO_VIDEO_SRC} />
      </div>
    </section>
  );
};

export default WordHero;
