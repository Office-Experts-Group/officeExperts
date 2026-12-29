// app/services/microsoft-office-365/(components)/Microsoft365Hero.jsx
// Server component for the Microsoft 365 hero. Holds the eyebrow, H1, lede, one
// caption per beat and the CTAs, so crawlers read everything in the first HTML
// response. The three.js iceberg runs on tablet and desktop. Phones get the
// CSS-only Microsoft365HeroMobile instead, and CSS rotates the captions.

import Link from "next/link";
// Same module as the client half, so class names match
import styles from "@/styles/microsoft365Hero.module.scss";
// Phone animation styles: the desktopOnly wrapper and the caption rotation
import mobileStyles from "@/styles/microsoft365HeroMobile.module.scss";
// Client half: canvas, stage, step buttons and pause (tablet and desktop)
import Microsoft365HeroScene from "./Microsoft365HeroScene";
// CSS-only phone animation (server component, no JavaScript)
import Microsoft365HeroMobile from "./Microsoft365HeroMobile";
// Arrow used by the secondary CTA
import { ArrowIcon } from "../../../(svgs)/HeroIcons";

const Microsoft365Hero = () => {
  // One caption per beat, in the same order as BEATS in the timeline
  const captions = [
    <>
      Word, Excel and Outlook are the part of Microsoft 365 most teams see every
      day. There is a lot more sitting underneath.
    </>,
    <>
      Power Automate moves approvals and data between your systems, and Power
      Apps replaces paper forms. Our{" "}
      <Link href="/services/microsoft-power-platform">Power Platform team</Link>{" "}
      builds both around how you work.
    </>,
    <>
      SharePoint gives every file one home with the right permissions, as in
      this{" "}
      <Link href="/case-studies/professional-services-sharepoint-foundation-workshops">
        SharePoint foundation project
      </Link>
      . Power BI turns your data into reports you can trust.
    </>,
    <>
      Copilot drafts, summarises and finds answers inside your apps, while{" "}
      <Link href="/services/cloud-based-solutions-with-azure">Azure</Link> hosts
      the databases and custom apps behind them.
    </>,
    <>
      We set up, migrate and support all of it. Established in 2000, our team
      can show you what your licences already cover and what is worth adding.
    </>,
  ];

  return (
    // data-beat="0" so the first caption shows before (or without) JavaScript
    <section
      className={styles.hero}
      aria-labelledby="microsoft-365-heading"
      data-beat="0"
    >
      <div className={styles.intro}>
        <p className={styles.eyebrow}>Microsoft 365 consulting</p>
        <h1 id="microsoft-365-heading" className={styles.title}>
          {/* &nbsp; keeps "Office 365" together when the heading wraps */}
          Microsoft 365 and{" "}
          <span className={styles.accent}>Office&nbsp;365 consultants</span>
        </h1>
        <p className={styles.lede}>
          Most businesses use a fraction of what Microsoft 365 can do. We help
          Australian teams put the rest to work.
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
        <Microsoft365HeroScene />
      </div>

      <Microsoft365HeroMobile />

      <div className={styles.actions}>
        <a href="#contact" className="btn">
          Talk to a consultant
        </a>
        <Link href="/case-studies" className={styles.link}>
          See our case studies <ArrowIcon />
        </Link>
      </div>
    </section>
  );
};

export default Microsoft365Hero;
