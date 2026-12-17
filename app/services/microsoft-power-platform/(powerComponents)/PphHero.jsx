// /app/services/microsoft-power-platform/(components)/PphHero.jsx
// Power Platform hub hero. The H1 stays on screen the whole time; beneath it three
// frames (build apps, automate work, see results) rotate in step with a 3D story of
// one site job travelling through the platform. Each frame has a call to action,
// then the tabs and pause button, then links out to the matching sub-services.
// Server component: the H1, every frame and the trust row are plain JSX in the first
// HTML response, so Google and AI crawlers can read all of it. Each frame is split
// into its copy and its links so the tabs and pause button can sit between them.
// PphHeroScene (client) adds the canvas, tabs and pause button and switches frames.
// On phones the 3D never loads: PphHeroMobile (CSS only) plays in its place.

import Link from "next/link";

import styles from "@/styles/pphHero.module.scss";
// Client: canvas, stage, tabs, pause, frame switching and the lazy-loaded 3D scene
import PphHeroScene from "./PphHeroScene";
// CSS-only phone animation (server component), shown in place of the 3D under 767 px
import PphHeroMobile from "./PphHeroMobile";
import {
  PphArrowIcon,
  PphYearsIcon,
  PphPinIcon,
  PphTagIcon,
} from "../(svgs)/PphIcons";
import {
  PphAiIcon,
  PphAppsIcon,
  PphChevronIcon,
  PphFlowIcon,
  PphMergeIcon,
  PphMigrateIcon,
  PphPagesIcon,
  PphProcessIcon,
  PphReportIcon,
  PphSitesIcon,
  PphSupportIcon,
} from "../(svgs)/PphHeroLinkIcons";

const BASE = "/services/microsoft-power-platform";

// "Explore" block under each frame's call to action
const PphSubLinks = ({ title, links }) => (
  <div className={styles.explore}>
    <p className={styles.exploreLabel}>{title}</p>
    <ul className={styles.subLinks}>
      {links.map(({ href, name, text, Icon }) => (
        <li key={href}>
          <Link href={href} className={styles.subLink}>
            <span className={styles.subIcon}>
              <Icon />
            </span>
            <span className={styles.subCopy}>
              <span className={styles.subName}>{name}</span>
              <span className={styles.subText}>{text}</span>
            </span>
            <span className={styles.subArrow}>
              <PphChevronIcon />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

const PphHero = () => {
  const trust = [
    { Icon: PphYearsIcon, text: "25+ years of Microsoft experience" },
    { Icon: PphPinIcon, text: "Australia-wide, remote or onsite" },
    { Icon: PphTagIcon, text: "Quote or hourly rate" },
  ];

  return (
    <section
      id="pph-hero"
      className={styles.pphHero}
      aria-labelledby="pph-hero-heading"
    >
      {/* Frame order must match the tab labels and the acts in pphTimeline.js */}
      <PphHeroScene
        labels={["Build apps", "Automate work", "See results"]}
        label="Microsoft Power Platform services"
        idPrefix="pph-hero"
        mobile={<PphHeroMobile />}
        intro={
          <>
            <h1 id="pph-hero-heading" className={styles.heading}>
              Microsoft Power Platform{" "}
              <span className={styles.accent}>Consultants</span>
            </h1>
            <p className={styles.sub}>
              Custom design and development for the Microsoft Power Platform.
            </p>
          </>
        }
        frames={[
          // ── Frame 1: apps and portals ──
          {
            content: (
              <>
                <span className={styles.eyebrow}>Apps and portals</span>
                <h2 className={styles.frameHeading}>
                  Business apps{" "}
                  <span className={styles.accent}>built around your work</span>
                </h2>
                <p className={styles.lede}>
                  The Power Platform is Microsoft’s set of tools for building
                  business apps, automating repetitive work, reporting on your
                  data and publishing secure portals for customers. We design,
                  build and support them for organisations across Australia, so
                  your team spends less time on admin and more time on the work
                  that matters.
                </p>
                <div className={styles.actions}>
                  <a href="#contact" className="btn">
                    Talk to an expert
                  </a>
                  <a href="#pph-tools" className={styles.link}>
                    See what we build <PphArrowIcon />
                  </a>
                </div>
              </>
            ),
            links: (
              <PphSubLinks
                title="Apps and portals"
                links={[
                  {
                    href: `${BASE}/power-apps`,
                    name: "Power Apps",
                    text: "Apps for the office, the site and the phone",
                    Icon: PphAppsIcon,
                  },
                  {
                    href: `${BASE}/power-pages`,
                    name: "Power Pages",
                    text: "Secure websites for customers and partners",
                    Icon: PphPagesIcon,
                  },
                  {
                    href: `${BASE}/sharepoint-consulting-and-development`,
                    name: "SharePoint development",
                    text: "Sites, lists and document libraries your apps can build on",
                    Icon: PphSitesIcon,
                  },
                ]}
              />
            ),
          },

          // ── Frame 2: automation and AI ──
          {
            content: (
              <>
                <span className={styles.eyebrow}>Automation and AI</span>
                <h2 className={styles.frameHeading}>
                  Let the busywork{" "}
                  <span className={styles.accent}>run itself</span>
                </h2>
                <p className={styles.lede}>
                  Power Automate moves information between the systems you
                  already use, chases approvals and builds documents from your
                  own templates. We add AI where it genuinely helps, like
                  reading a photo or sorting incoming requests, and keep a
                  person in charge of the decisions that matter.
                </p>
                <div className={styles.actions}>
                  <a href="#contact" className="btn">
                    Tell us what to automate
                  </a>
                </div>
              </>
            ),
            links: (
              <PphSubLinks
                title="Automation services"
                links={[
                  {
                    href: `${BASE}/power-automate`,
                    name: "Power Automate",
                    text: "Flows, approvals and documents that run themselves",
                    Icon: PphFlowIcon,
                  },
                  {
                    href: `${BASE}/ai-with-power-platform`,
                    name: "AI with Power Platform",
                    text: "AI steps that work inside your own Microsoft 365",
                    Icon: PphAiIcon,
                  },
                  {
                    href: "/services/business-process-automation",
                    name: "Business process automation",
                    text: "Map the whole process first, then automate the parts that pay off",
                    Icon: PphProcessIcon,
                  },
                ]}
              />
            ),
          },

          // ── Frame 3: reporting, portals and support ──
          {
            content: (
              <>
                <span className={styles.eyebrow}>Reports and portals</span>
                <h2 className={styles.frameHeading}>
                  Clear reports for you,{" "}
                  <span className={styles.accent}>
                    clear updates for customers
                  </span>
                </h2>
                <p className={styles.lede}>
                  Power BI turns what your apps and flows collect into reports
                  your team can check without chasing anyone, and a Power Pages
                  portal lets customers see where their job is up to. Already
                  have apps, flows or reports that need work? Our support team
                  picks them up.
                </p>
                <div className={styles.actions}>
                  <a href="#contact" className="btn">
                    Book a free consultation
                  </a>
                </div>
              </>
            ),
            links: (
              <PphSubLinks
                title="Reporting and support"
                links={[
                  {
                    href: `${BASE}/power-bi`,
                    name: "Power BI",
                    text: "Reports and dashboards your team can check any time",
                    Icon: PphReportIcon,
                  },
                  {
                    href: `${BASE}/excel-to-power-bi-migration`,
                    name: "Excel to Power BI",
                    text: "Move spreadsheet reporting into Power BI",
                    Icon: PphMigrateIcon,
                  },
                  {
                    href: `${BASE}/power-bi-data-integration`,
                    name: "Data integration",
                    text: "Bring your systems into one data model",
                    Icon: PphMergeIcon,
                  },
                  {
                    href: "/microsoft-support-and-training-australia",
                    name: "Power Platform support",
                    text: "Fixes and changes to what you already have",
                    Icon: PphSupportIcon,
                  },
                ]}
              />
            ),
          },
        ]}
        trust={
          <ul className={styles.trust}>
            {trust.map(({ Icon, text }) => (
              <li key={text}>
                <span className={styles.trustIcon}>
                  <Icon />
                </span>
                {text}
              </li>
            ))}
          </ul>
        }
      />
    </section>
  );
};

export default PphHero;
