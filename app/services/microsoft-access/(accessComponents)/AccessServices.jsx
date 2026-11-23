// /app/services/microsoft-access/(components)/AccessServices.jsx
// Every Microsoft Access service in one bento: a tall feature tile for custom
// development, then cloud, SQL Server, upgrades, repair, integration, Power BI
// and support. Server component.
//
// Sibling Access pages use their planned slugs under /services/microsoft-access
// (same path as on accessexperts.com.au). They go nowhere until each page is
// migrated. If a page lands on a different slug, update it here and in
// ACCESS_OFFERS in page.js.

import Link from "next/link";

import styles from "@/styles/accessServices.module.scss";
import {
  BuildArt,
  CloudArt,
  IntegrateArt,
  ReportArt,
  SqlArt,
  SupportArt,
  TuneArt,
  UpgradeArt,
} from "../(svgs)/AccessServiceArt";
import { ArrowIcon, CheckIcon } from "../(svgs)/AccessIcons";

const ACCESS_BUILDS = [
  "Job, project and booking systems",
  "Client records and simple CRMs",
  "Quoting, proposals and invoicing",
  "Stock, asset and equipment registers",
  "Compliance, inspection and audit logs",
];

const ACCESS_SERVICES = [
  {
    id: "cloud",
    title: "Access online and in the cloud",
    text: "Use your Access database with Microsoft 365, SharePoint or Azure, so staff can work from anywhere without putting the data at risk.",
    links: [
      {
        href: "/services/online-solutions",
        label: "Access online",
      },
      {
        href: "/services/cloud-based-solutions-with-azure",
        label: "Access and Azure",
      },
    ],
    Art: CloudArt,
    tone: "accentTile",
    layout: "wideTile",
  },
  {
    id: "sql",
    title: "SQL Server back ends",
    text: "Move your tables to SQL Server and keep the Access forms your team already knows. Room for more people, more data and far fewer corruption scares.",
    links: [
      {
        href: "/services/microsoft-access/sql-server-solutions",
        label: "SQL Server back end solutions",
      },
    ],
    Art: SqlArt,
    tone: "lightTile",
    layout: "wideTile",
  },
  {
    id: "upgrades",
    title: "Upgrades and conversions",
    text: "Databases that need upgrading or are failing after an upgrade, and conversions from or to another format.",
    links: [
      {
        href: "/services/upgrades-and-migration",
        label: "Upgrades and migration",
      },
    ],
    Art: UpgradeArt,
    tone: "lightTile",
    layout: "smallTile",
  },
  {
    id: "repair",
    title: "Optimisation and repair",
    text: "Speed up slow databases, fix corruption and tidy the design so it stays reliable as you grow.",
    links: [
      {
        href: "/services/microsoft-access/access-database-optimisation-and-repair",
        label: "Optimisation and repair",
      },
    ],
    Art: TuneArt,
    tone: "lightTile",
    layout: "smallTile",
  },
  {
    id: "integration",
    title: "3rd party integration",
    text: "Link Access to your accounting package, CRM, Office apps or other systems, or extend what they can do.",
    links: [
      {
        href: "/services/microsoft-access/3rd-party-application-or-office-integration",
        label: "Product integration",
      },
    ],
    Art: IntegrateArt,
    tone: "lightTile",
    layout: "smallTile",
  },
  {
    id: "power-bi",
    title: "Access and Power BI",
    text: "Turn the data in your Access database into live Power BI dashboards and reports that managers can open anywhere.",
    links: [
      {
        href: "/services/microsoft-access/integrate-access-with-power-bi",
        label: "Integrate Access with Power BI",
      },
    ],
    Art: ReportArt,
    tone: "darkTile",
    layout: "wideTile",
  },
  {
    id: "support",
    title: "Help and training",
    text: "Have a database but nobody to support it? We look after existing databases, make changes and additions, and train your team to use them well.",
    links: [
      {
        href: "/microsoft-support-and-training-australia",
        label: "Access support",
      },
    ],
    Art: SupportArt,
    tone: "accentTile",
    layout: "wideTile",
  },
];

const AccessServices = () => {
  return (
    <section
      id="access-services"
      className={styles.accessServices}
      aria-labelledby="access-services-heading"
    >
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>What we do</p>
          <h2 id="access-services-heading" className={styles.heading}>
            Our Microsoft Access <span className={styles.accent}>services</span>
          </h2>
          <p className={styles.intro}>
            New databases, fixes, upgrades and moves to the cloud. Whatever
            state your database is in, there’s an Access specialist on our team
            who has seen it before.
          </p>
        </header>

        <ul className={styles.grid}>
          {/* Feature tile: custom development */}
          <li className={`${styles.tile} ${styles.featureTile}`}>
            <div className={styles.featureArt}>
              <BuildArt />
            </div>
            <div className={styles.body}>
              <h3 className={styles.title}>
                Custom Access database development
              </h3>
              <p className={styles.text}>
                We design and build Access databases around how your business
                actually works, from a single form to a full system that
                produces its own reports, emails and documents.
              </p>
              <p className={styles.listLabel}>Databases we build</p>
              <ul className={styles.list}>
                {ACCESS_BUILDS.map((item) => (
                  <li key={item}>
                    <CheckIcon />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/services/database-development-and-solutions"
                className={styles.link}
              >
                Database development and solutions <ArrowIcon />
              </Link>
            </div>
          </li>

          {ACCESS_SERVICES.map(
            ({ id, title, text, links, Art, tone, layout }) => (
              <li
                key={id}
                className={`${styles.tile} ${styles[tone]} ${styles[layout]}`}
              >
                <div className={styles.art}>
                  <Art />
                </div>
                <div className={styles.body}>
                  <h3 className={styles.title}>{title}</h3>
                  <p className={styles.text}>{text}</p>
                  <div className={styles.links}>
                    {links.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className={styles.link}
                      >
                        {link.label} <ArrowIcon />
                      </Link>
                    ))}
                  </div>
                </div>
              </li>
            ),
          )}
        </ul>
      </div>
    </section>
  );
};

export default AccessServices;
