// /app/services/microsoft-access/(components)/AccessWhy.jsx
// Why Office Experts for Access: a dark bento explaining the Office Experts
// Group, the ways to work with us, and a closing accent call to action.
// Server component.

import Link from "next/link";

import styles from "@/styles/accessWhy.module.scss";
import {
  ChangeIcon,
  HonestArt,
  OngoingIcon,
  ProjectIcon,
  ReachArt,
  SpecialistArt,
  StackArt,
} from "../(svgs)/AccessWhyArt";
import { ArrowIcon } from "../(svgs)/AccessIcons";

const ACCESS_WAYS = [
  {
    title: "A quoted project",
    text: "For a new database, a rebuild or a move to SQL Server.",
    Icon: ProjectIcon,
  },
  {
    title: "Changes when you need them",
    text: "New forms, reports and fixes, without a long engagement.",
    Icon: ChangeIcon,
  },
  {
    title: "Ongoing support",
    text: "For databases your business can’t afford to have down.",
    Icon: OngoingIcon,
  },
];

const ACCESS_STACK_LINKS = [
  { href: "/services/microsoft-excel", label: "Excel" },
  { href: "/services/microsoft-word", label: "Word" },
  { href: "/services/microsoft-power-platform", label: "Power Platform" },
  { href: "/services/cloud-based-solutions-with-azure", label: "Azure" },
];

const AccessWhy = () => {
  return (
    <section
      id="access-why"
      className={styles.accessWhy}
      aria-labelledby="access-why-heading"
    >
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Why Office Experts</p>
          <h2 id="access-why-heading" className={styles.heading}>
            We deliver <span className={styles.accent}>the best quality</span>
          </h2>
          <p className={styles.intro}>
            Our Access specialists are part of the Office Experts Group, leaders
            in Microsoft technologies for over 25 years. Your database is looked
            after by people who also know the rest of your Microsoft setup.
          </p>
        </header>

        <ul className={styles.grid}>
          <li className={`${styles.tile} ${styles.specialists}`}>
            <div className={styles.art}>
              <SpecialistArt />
            </div>
            <h3 className={styles.title}>
              Access specialists, not generalists
            </h3>
            <p className={styles.text}>
              Each of our Access consultants has more than 15 years’ experience,
              so your problem is rarely a new one to us.
            </p>
          </li>

          <li className={`${styles.tile} ${styles.stack}`}>
            <div className={styles.art}>
              <StackArt />
            </div>
            <div className={styles.body}>
              <h3 className={styles.title}>
                The whole Microsoft stack, one team
              </h3>
              <p className={styles.text}>
                Access rarely works alone. The same team handles the
                spreadsheets, documents, SQL Server, Azure and Power Platform
                tools around it, so nothing falls between two suppliers.
              </p>
              <div className={styles.chips}>
                {ACCESS_STACK_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={styles.chip}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </li>

          <li className={`${styles.tile} ${styles.ways}`}>
            <h3 className={styles.title}>Ways to work with us</h3>
            <ul className={styles.wayList}>
              {ACCESS_WAYS.map(({ title, text, Icon }) => (
                <li key={title} className={styles.way}>
                  <span className={styles.wayIcon}>
                    <Icon />
                  </span>
                  <span className={styles.wayTitle}>{title}</span>
                  <span className={styles.wayText}>{text}</span>
                </li>
              ))}
            </ul>
          </li>

          <li className={`${styles.tile} ${styles.honest}`}>
            <div className={styles.art}>
              <HonestArt />
            </div>
            <h3 className={styles.title}>Honest advice</h3>
            <p className={styles.text}>
              If a small fix will do, we’ll say so. If Access isn’t the right
              tool any more, we’ll tell you that too.
            </p>
          </li>

          <li className={`${styles.tile} ${styles.reach}`}>
            <div className={styles.art}>
              <ReachArt />
            </div>
            <div className={styles.body}>
              <h3 className={styles.title}>
                Australia-wide, remote or on site
              </h3>
              <p className={styles.text}>
                We work remotely right across Australia, and come on site when
                it helps.
              </p>
              <Link href="/locations" className={styles.link}>
                Find a consultant near you <ArrowIcon />
              </Link>
            </div>
          </li>

          <li className={`${styles.tile} ${styles.ctaTile}`}>
            <h3 className={styles.ctaTitle}>Talk to an Access expert</h3>
            <p className={styles.ctaText}>
              Tell us about your database and what’s getting in the way. We’ll
              come back with plain advice and a clear next step.
            </p>
            <a href="#contact" className="btn">
              Get in touch
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
};

export default AccessWhy;
