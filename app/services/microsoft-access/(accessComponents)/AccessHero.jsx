// /app/services/microsoft-access/(components)/AccessHero.jsx
// Microsoft Access hub hero. Server component: the eyebrow, H1, lede, every
// caption and both CTAs are plain JSX, so Google and AI crawlers read all of
// it in the first HTML response. On tablet and desktop the 3D animation
// (AccessHeroScene) loads after the page is idle and only sets data-beat on
// the section to switch captions. Phones never load three.js: they get the
// CSS-only AccessHeroMobile instead, and CSS rotates the captions in step.

// Layout, captions, controls and the --ah-* palette for the scene
import styles from "@/styles/accessHero.module.scss";
// Client: canvas, stage box, step buttons and pause
import AccessHeroScene from "./AccessHeroScene";
// Phone version of the illustration (CSS only), and the classes that switch to it
import AccessHeroMobile from "./AccessHeroMobile";
import mobileStyles from "@/styles/accessHeroMobile.module.scss";
// Existing arrow used by the old hero's secondary link
import { ArrowIcon } from "../(svgs)/AccessIcons";

const AccessHero = () => {
  // One caption per stage of the animation, in order
  const captions = [
    {
      step: "Legacy",
      lead: "Still running an old .mdb file?",
      text: "Locked records, the 2 GB size limit, 32-bit code and backups on a USB drive are signs your Access database is running out of road.",
    },
    {
      step: "Upgrade",
      lead: "Upgrade.",
      text: "We convert older files to the current .accdb format, repair the database and update the VBA so it runs on 64-bit Microsoft 365.",
    },
    {
      step: "Migrate",
      lead: "Migrate.",
      text: "Your tables move to Azure SQL or SQL Server and the Access front end links to them, so everyone works on the same live data with automatic backups.",
    },
    {
      step: "Connect",
      lead: "Connect securely.",
      text: "Microsoft Entra ID sign-in, multi-factor authentication and encrypted connections let Excel, Power BI and Teams use that data safely.",
    },
    {
      step: "Ready",
      lead: "Ready for what comes next.",
      text: "One secure, backed-up source of truth, looked after by Microsoft specialists established since 2000.",
    },
  ];

  return (
    <section
      className={styles.hero}
      aria-labelledby="access-hero-heading"
      data-access-hero=""
      data-beat="0"
    >
      <div className={styles.head}>
        <span className={styles.eyebrow}>
          Access upgrades, cloud migration and integration
        </span>
        <h1 id="access-hero-heading" className={styles.title}>
          Microsoft Access consulting{" "}
          <span className={styles.accent}>since 2000</span>
        </h1>
        <p className={styles.lede}>
          We upgrade ageing Access databases, move the data to Azure SQL or SQL
          Server and connect it securely to Microsoft 365, while your team keeps
          the forms they already know.
        </p>
      </div>

      {/* All captions are in the HTML; CSS shows the one matching data-beat,
          or on phones rotates them on the phone animation's loop (--i) */}
      <ol className={styles.captions}>
        {captions.map((caption, index) => (
          <li
            key={caption.step}
            className={`${styles.caption} ${mobileStyles.caption}`}
            style={{ "--i": index }}
          >
            <strong>{caption.lead}</strong> {caption.text}
          </li>
        ))}
      </ol>

      <div className={styles.actions}>
        <a href="#contact" className="btn">
          Get A Free Consultation
        </a>
        <a href="#access-services" className={styles.link}>
          See our Access services <ArrowIcon />
        </a>
      </div>

      <div className={mobileStyles.desktopOnly}>
        <AccessHeroScene steps={captions.map((caption) => caption.step)} />
      </div>

      {/* After the CTAs so the pause toggle comes last in tab order; CSS places
          the board in the stage area and the toggle at the end of the CTA row */}
      <AccessHeroMobile />
    </section>
  );
};

export default AccessHero;
