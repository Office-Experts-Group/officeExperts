// app/services/microsoft-word/corporate-global-template-solution/(components)/GlobalTemplateHero.jsx
// Server component for the Corporate Global Template hero. Holds the eyebrow,
// H1, lede, one caption per beat and the CTAs, so crawlers read everything in
// the first HTML response. The 3D scene runs on tablet and desktop; phones get
// the CSS-only GlobalTemplateHeroMobile instead, and CSS rotates the captions.
// id="consistent-branding" keeps the Contents link that pointed at the old
// PageSegmentMain section working.

import Link from "next/link";
// Same module as the client half, so class names match
import styles from "@/styles/globalTemplateHero.module.scss";
// Phone animation styles: the desktopOnly wrapper, caption rotation and pause toggle
import mobileStyles from "@/styles/globalTemplateHeroMobile.module.scss";
// Client half: canvas, stage, step buttons and pause (tablet and desktop)
import GlobalTemplateHeroScene from "./GlobalTemplateHeroScene";
// CSS-only phone animation (server component)
import GlobalTemplateHeroMobile from "./GlobalTemplateHeroMobile";

const GlobalTemplateHero = () => {
  // Each caption gets both modules' classes, plus its index (--i) for the phone rotation
  const captionClass = `${styles.caption} ${mobileStyles.caption}`;

  return (
    // data-beat="0" so the first caption shows before (or without) JavaScript
    <section className={styles.hero} data-beat="0" id="consistent-branding">
      <div className={styles.intro}>
        <p className={styles.eyebrow}>Corporate Global Template Solution</p>
        <h1 className={styles.title}>
          Corporate Global Word Templates for{" "}
          <span className={styles.accent}>Consistent Branding</span>
        </h1>
        <p className={styles.lede}>
          One global template controls the fonts, colours, styles and pasted content your team
          uses, so every entity creates on-brand documents in house.
        </p>
      </div>

      {/* One caption per beat, same order as BEATS in the timeline */}
      <ol className={styles.captions}>
        <li className={captionClass} data-i="0" style={{ "--i": 0 }}>
          Pasted content drags in foreign fonts, off-brand colours and broken headings, and every
          document drifts further from your{" "}
          <Link href="/services/microsoft-word/corporate-identity">corporate branding</Link>.
        </li>
        <li className={captionClass} data-i="1" style={{ "--i": 1 }}>
          A Global Common template holds your approved styles and a{" "}
          <Link href="/case-studies/sporting-organisation-multi-brand-word-template">
            colour theme for every brand
          </Link>
          , so titles and headings always match.
        </li>
        <li className={captionClass} data-i="2" style={{ "--i": 2 }}>
          Our paste control macro strips foreign formatting and applies your approved styles, and
          users can&apos;t change fonts or font sizes from the Home tab.
        </li>
        <li className={captionClass} data-i="3" style={{ "--i": 3 }}>
          Every new table picks up your default table style, with branded header rows and
          banding. We&apos;ve built Word templates for Australian organisations since 2000.
        </li>
        <li className={captionClass} data-i="4" style={{ "--i": 4 }}>
          Each entity gets its own master template on one shared base, as we did to keep{" "}
          <Link href="/case-studies/corporate-group-multi-entity-master-template-suite">
            four entities on-brand
          </Link>
          , and your team builds sub-templates in house.
        </li>
      </ol>

      {/* display: contents from tablet up, so the scene's pieces stay grid items */}
      <div className={mobileStyles.desktopOnly}>
        <GlobalTemplateHeroScene>
          {/* Sits under the stage: the page's video tutorial further down */}
          <a href="#video" className={styles.demo}>
            Watch the video tutorial
          </a>
        </GlobalTemplateHeroScene>
      </div>

      {/* Phones: the same video link sits under the CSS stage */}
      <GlobalTemplateHeroMobile>
        <a href="#video" className={styles.demo}>
          Watch the video tutorial
        </a>
      </GlobalTemplateHeroMobile>

      <div className={styles.actions}>
        <a href="#contact" className="btn">
          Enquire About Templates
        </a>
        {/* The interactive flipbook of sample templates further down the page */}
        <Link href="#template-services" className={styles.link}>
          Flip through sample templates
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M5 12h14M13 6l6 6-6 6"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
        {/* Phones only: pause without JavaScript (WCAG 2.2.2), read by CSS :has() */}
        <label className={mobileStyles.toggle}>
          <input type="checkbox" className={mobileStyles.pause} />
          <span className={mobileStyles.hidden}>Pause animation</span>
        </label>
      </div>
    </section>
  );
};

export default GlobalTemplateHero;
