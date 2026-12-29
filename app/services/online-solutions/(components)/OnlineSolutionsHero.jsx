// app/services/online-solutions/(components)/OnlineSolutionsHero.jsx
// Server component for the online solutions hero. Holds the eyebrow, H1, lede,
// one caption per beat and the CTAs, so crawlers read everything in the first
// HTML response. The three.js scene runs on tablet and desktop. Phones get the
// CSS-only OnlineSolutionsHeroMobile instead, and CSS rotates the captions.

import Link from "next/link";
// Same module as the client half, so class names match
import styles from "@/styles/onlineSolutionsHero.module.scss";
// Phone animation styles: the desktopOnly wrapper and the caption rotation
import mobileStyles from "@/styles/onlineSolutionsHeroMobile.module.scss";
// Client half: canvas, stage, step buttons and pause (tablet and desktop)
import OnlineSolutionsHeroScene from "./OnlineSolutionsHeroScene";
// CSS-only phone animation (server component, no JavaScript)
import OnlineSolutionsHeroMobile from "./OnlineSolutionsHeroMobile";

const OnlineSolutionsHero = () => {
  // One caption per beat, in the same order as BEATS in the timeline
  const captions = [
    <>
      We build fast, custom <a href="#web-development">websites in JavaScript</a>{" "}
      with React and Next.js, designed around your business.
    </>,
    <>
      Give customers and staff a secure web portal for bookings, invoices and
      documents, like the crew portal in our{" "}
      <Link href="/case-studies/film-crew-booking-system-access-nextjs-rebuild">
        Next.js rebuild
      </Link>
      .
    </>,
    <>
      Take payments online through your website or portal, with receipts sent and
      your records updated automatically.
    </>,
    <>
      JavaScript, Node.js, Python and SQL, connected to Microsoft 365 and your
      other systems through{" "}
      <Link href="/services/microsoft-365-api-integration">secure APIs</Link>.
    </>,
    <>
      One system on desktop and phone, from Australian developers building since
      2000. See <a href="#next-section">our Microsoft solutions</a>.
    </>,
  ];

  return (
    // data-beat="0" so the first caption shows before (or without) JavaScript
    <section
      className={styles.hero}
      aria-labelledby="online-solutions-heading"
      data-beat="0"
    >
      <div className={styles.intro}>
        <p className={styles.eyebrow}>Online solutions</p>
        <h1 id="online-solutions-heading" className={styles.title}>
          Custom cloud and{" "}
          <span className={styles.accent}>
            online solutions for your business
          </span>
        </h1>
        <p className={styles.lede}>
          Websites, web portals and online payments, plus cloud solutions on
          Microsoft 365, SharePoint and the Power Platform.
        </p>
      </div>

      {/* --i times each caption's turn in the phone rotation */}
      <ol className={styles.captions}>
        {captions.map((caption, index) => (
          <li
            key={index}
            className={`${styles.caption} ${mobileStyles.caption}`}
            style={{ "--i": index }}
          >
            {caption}
          </li>
        ))}
      </ol>

      {/* Box-less from tablet up, hidden on phones */}
      <div className={mobileStyles.desktopOnly}>
        <OnlineSolutionsHeroScene />
      </div>

      <OnlineSolutionsHeroMobile />

      <div className={styles.actions}>
        <a href="#contact" className="btn">
          Book a free consultation
        </a>
        <a href="#web-development" className={styles.link}>
          See what we build
        </a>
      </div>
    </section>
  );
};

export default OnlineSolutionsHero;
