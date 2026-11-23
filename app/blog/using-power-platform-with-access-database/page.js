// /app/blog/using-power-platform-with-access-database/page.js
import React from "react";
import Image from "next/image";
import Link from "next/link";

import Contact from "@/components/Contact";
import { generateOrganizationSchema } from "@/utils/schemaGenerators";
import styles from "@/styles/usingPowerPlatformWithAccessDatabaseBlog.module.scss";

import scott from "@/public/team/scott.webp";

import HeroSvg from "./(svgs)/HeroSvg";
import MapSvg from "./(svgs)/MapSvg";
import DecisionSvg from "./(svgs)/DecisionSvg";
import AnatomySvg from "./(svgs)/AnatomySvg";
import {
  MistakeSketch1,
  MistakeSketch2,
  MistakeSketch3,
  MistakeSketch4,
  MistakeSketch5,
} from "./(svgs)/MistakeSketches";
import {
  IconArrow,
  IconBolt,
  IconBulb,
  IconChevron,
  IconCloud,
  IconCoin,
  IconDatabase,
  IconForm,
  IconInfo,
  IconLayers,
  IconPhone,
  IconReport,
  IconRoute,
  IconShield,
  IconUsers,
  IconWarn,
  IconCheck,
} from "./(svgs)/Icons";

// Keep PAGE_URL, PAGE_TITLE and PAGE_DESCRIPTION in sync with layout.js.
const SITE_URL = "https://www.officeexperts.com.au";
const PAGE_URL = `${SITE_URL}/blog/using-power-platform-with-access-database`;
const PAGE_TITLE = "Hybrid Access Solutions with Power Apps | Office Experts";
const PAGE_DESCRIPTION =
  "Keep your Access forms, reports and VBA while moving data to Dataverse. See how a hybrid Access and Power Apps setup adds mobile, Teams and automation.";
const PAGE_HEADLINE =
  "Hybrid Access Solutions: Connect to Power Apps Without Losing What Works";
const BREADCRUMB_NAME = "Hybrid Access and Power Apps";
const AUTHOR_NAME = "Scott Robinson";
const READING_MINUTES = 18;
const READING_TIME = `${READING_MINUTES} min read`;
const HERO_IMAGE_PATH = "/logo.png";
const HERO_IMAGE_ALT = "Office Experts logo";
const DATE_PUBLISHED = "2025-07-28T09:00:00+10:00";
// Set by hand when the content really changes. +11:00 is AEDT (first Sunday in
// October to first Sunday in April), otherwise +10:00.
const DATE_MODIFIED = "2026-11-20T09:00:00+11:00";

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Australia/Sydney",
  });
}

const TOC = [
  ["intro", "Introduction"],
  ["why", "Why Access still matters"],
  ["what", "What a hybrid solution is"],
  ["benefits", "Key benefits"],
  ["keep", "What you keep"],
  ["choose", "How to choose"],
  ["alternatives", "Other back ends"],
  ["how", "How it works"],
  ["examples", "Use cases"],
  ["practice", "Best practice"],
  ["mistakes", "Common mistakes"],
  ["help", "Get help"],
  ["faq", "FAQs"],
  ["conclusion", "Conclusion"],
];

const GLANCE = [
  {
    value: "Front end",
    label: "Stays in Access",
    text: "Forms, reports, queries and VBA carry on as they are.",
  },
  {
    value: "Back end",
    label: "Moves to Dataverse",
    text: "Tables sit in the Microsoft cloud, linked back into Access.",
  },
  {
    value: "New reach",
    label: "Mobile, Teams, automation",
    text: "Power Apps and Power Automate work from the same data.",
  },
];

const HOW_CARDS = [
  {
    Icon: IconDatabase,
    title: "Dataverse becomes your new back end",
    text: "Tables from Access are moved to Dataverse (or Dataverse for Teams), Microsoft’s scalable, secure cloud data platform.",
  },
  {
    Icon: IconForm,
    title: "Access remains your front end",
    text: "You keep using Access on the desktop. Linked tables now point at Dataverse instead of local or shared file-based tables.",
  },
  {
    Icon: IconPhone,
    title: "Power Apps unlocks mobility and automation",
    text: "Once your data lives in Dataverse you can build mobile and browser-based Power Apps for people in the field, surface data in Microsoft Teams and trigger workflows with Power Automate.",
  },
  {
    Icon: IconShield,
    title: "Security and scalability come with the platform",
    text: "Dataverse is built on Azure, so you can use enterprise-grade security features, cloud backup options and modern data-protection controls. How you configure them still matters.",
  },
];

const STATS = [
  {
    value: "320 million+",
    text: "monthly active Microsoft Teams users, as reported for 2023.",
    source: "Statista, 2024",
  },
  {
    value: "Up to 50%",
    text: "According to Microsoft, Power Automate can reduce process automation time for routine tasks by up to this much.",
    source: "Forrester Total Economic Impact study, 2022",
  },
  {
    value: "188% ROI",
    text: "Companies using Power Apps have reported this return over three years, with payback in just under three months.",
    source: "Forrester Consulting, 2022",
  },
];

const KEEP = [
  {
    Icon: IconForm,
    title: "Your Access forms, queries and VBA logic",
    text: "Your existing desktop application keeps working as it always has. Forms, macros and VBA code stay in place, and there’s no need to rebuild them in Power Apps unless you choose to.",
  },
  {
    Icon: IconRoute,
    title: "Your workflow and business logic",
    text: "If your processes are built around Access reports, buttons and menus, there’s no need to retrain staff or redesign them. The same Access interface stays while your data layer shifts to the cloud.",
  },
  {
    Icon: IconReport,
    title: "Your reports and print layouts",
    text: "Access remains one of the most powerful tools for complex, print-ready reports. Link your tables to Dataverse and those reports keep working, now drawing on live cloud data.",
  },
  {
    Icon: IconLayers,
    title: "Your familiar environment",
    text: "Users don’t have to learn a brand-new system. Access still opens from the desktop, and the ribbon, navigation pane and datasheet views stay the same. Retraining is expensive and time-consuming, and it adds room for error.",
  },
];

const COMPARE_HEAD = [
  "What matters",
  "Leave Access as it is",
  "Hybrid: Access, Dataverse and Power Apps",
  "Full rebuild in Power Apps",
];

const COMPARE_ROWS = [
  [
    "Best when",
    "The app works and nobody needs access away from the desk.",
    "The app works, but you need mobile, Teams or automation.",
    "The app is fragile, poorly documented or already due for replacement.",
  ],
  [
    "What staff notice",
    "Nothing.",
    "Access looks the same, and new Power Apps appear where they help.",
    "A new system, new screens and new training.",
  ],
  [
    "Forms, reports and VBA",
    "Untouched.",
    "Kept, with small fixes where data types need them.",
    "Rebuilt from scratch in a new tool.",
  ],
  [
    "Mobile and Teams access",
    "Not available.",
    "Available through Power Apps on the same data.",
    "Built into the new app.",
  ],
  ["Relative effort", "Low.", "Moderate.", "High."],
  [
    "Main risk",
    "Falling further behind as needs grow.",
    "Licensing and performance need checking up front.",
    "Cost, disruption and lost business logic.",
  ],
];

const SCENARIOS = [
  {
    Icon: IconLayers,
    title: "Manufacturing firm streamlines job tracking",
    challenge:
      "A regional manufacturer relied on a heavily customised Access app to manage production schedules and job tickets. Field staff had no mobile access, and managers wanted real-time oversight.",
    change: [
      "Access data was migrated to Dataverse.",
      "Access remained the main interface for office staff.",
      "A Power App let floor staff update job progress on tablets.",
      "Power Automate triggered status updates in Microsoft Teams.",
    ],
    result:
      "Job tracking improved, communication delays dropped and the existing Access system stayed central, now with added mobility.",
  },
  {
    Icon: IconUsers,
    title: "Accounting office enhances client portals",
    challenge:
      "An accounting firm used Access to manage client tax records but struggled to share data securely with clients.",
    change: [
      "Client records were moved to Dataverse.",
      "The firm kept Access for internal reporting.",
      "A secure Power Apps portal let clients view and update their records.",
    ],
    result:
      "No data duplication, better compliance and fewer calls from clients asking for status updates.",
  },
  {
    Icon: IconShield,
    title: "Healthcare provider improves workflow and compliance",
    challenge:
      "A medical clinic managed appointments and patient records in Access but needed stronger data governance to meet its privacy and compliance obligations.",
    change: [
      "Access tables moved to Dataverse with Azure-backed security.",
      "Access remained the main app for front-desk staff.",
      "Power Automate sent notifications for overdue records.",
      "Reports were shared securely using Power BI.",
    ],
    result:
      "Stronger audit trails and better workflow automation, with Access continuing to work as before.",
  },
];

const WALK = [
  {
    title: "Audit before you move",
    text: "List what you have before you decide what moves.",
    steps: [
      "List every table, field type and relationship.",
      "Note which forms, reports and VBA routines touch each table.",
      "Mark what must work on a phone, in Teams or on a schedule.",
    ],
  },
  {
    title: "Pilot on a copy",
    text: "Prove the approach on something safe.",
    steps: [
      "Copy the database and move one low-risk table.",
      "Relink Access and test every form and report that uses it.",
      "Time the slowest screens and fix them before moving more.",
    ],
  },
  {
    title: "Build only the apps that earn their keep",
    text: "Power Apps shines for mobile work and simple tasks.",
    steps: [
      "Pick one job that people do away from a desk.",
      "Build a small app around that single task.",
      "Gather feedback from the people using it, then decide what’s next.",
    ],
  },
  {
    title: "Plan security and ownership",
    text: "Decide who looks after what, before launch.",
    steps: [
      "Agree roles for viewing, editing and administering data.",
      "Name an owner for the Dataverse environment and its licences.",
      "Set up backups and a simple change process for tables.",
    ],
  },
];

const CHECKLIST = [
  "Full backup of the Access database taken, and a restore tested",
  "List of tables, field types and relationships",
  "List of forms, reports and VBA that touch each table",
  "Slowest screens and queries noted",
  "Licences and storage confirmed for Dataverse and Power Apps",
  "Roles and owners agreed",
  "One pilot table chosen",
  "Test copy of the database ready",
  "Plan for relinking, and for rolling back",
  "Users told what will and won’t change",
];

function Callout({ Icon = IconInfo, label, tone, children }) {
  return (
    <div
      className={
        tone === "warn"
          ? `${styles.callout} ${styles.calloutWarn}`
          : styles.callout
      }
    >
      <span className={styles.calloutIcon}>
        <Icon />
      </span>
      <div className={styles.calloutBody}>
        <span className={styles.calloutLabel}>{label}</span>
        <p className={styles.calloutText}>{children}</p>
      </div>
    </div>
  );
}

function Ticks({ items }) {
  return (
    <ul className={styles.tickList}>
      {items.map((item, i) => (
        <li key={i}>
          <span className={styles.tickIcon}>
            <IconCheck />
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function ProTip({ children }) {
  return (
    <div className={styles.proTip}>
      <IconBulb />
      <div>
        <span className={styles.proTipLabel}>Pro tip</span>
        <p className={styles.proTipText}>{children}</p>
      </div>
    </div>
  );
}

export default function UsingPowerPlatformWithAccessDatabasePage() {
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      generateOrganizationSchema(),
      {
        "@type": "WebPage",
        "@id": `${PAGE_URL}#webpage`,
        url: PAGE_URL,
        name: PAGE_TITLE,
        description: PAGE_DESCRIPTION,
        isPartOf: { "@id": `${SITE_URL}#website` },
        breadcrumb: { "@id": `${PAGE_URL}#breadcrumb` },
        mainEntity: { "@id": `${PAGE_URL}#article` },
        datePublished: DATE_PUBLISHED,
        dateModified: DATE_MODIFIED,
        inLanguage: "en-AU",
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${PAGE_URL}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: "Blog",
            item: `${SITE_URL}/blog`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: BREADCRUMB_NAME,
            item: PAGE_URL,
          },
        ],
      },
      {
        "@type": "Article",
        "@id": `${PAGE_URL}#article`,
        headline: PAGE_HEADLINE,
        description: PAGE_DESCRIPTION,
        image: {
          "@type": "ImageObject",
          url: `${SITE_URL}${HERO_IMAGE_PATH}`,
          caption: HERO_IMAGE_ALT,
        },
        author: { "@type": "Person", name: AUTHOR_NAME },
        publisher: { "@id": `${SITE_URL}#organization` },
        datePublished: DATE_PUBLISHED,
        dateModified: DATE_MODIFIED,
        mainEntityOfPage: { "@id": `${PAGE_URL}#webpage` },
        articleSection: "Access Development",
        keywords: "power platform with access database",
        timeRequired: `PT${READING_MINUTES}M`,
        inLanguage: "en-AU",
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
      />
      <div className={styles.page}>
        {/* ── hero ─────────────────────────────────────────────────────── */}
        <header className={styles.hero}>
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <h1 className={styles.title}>
                Hybrid Access Solutions: Connect to Power Apps{" "}
                <span className={styles.accentOnDark}>
                  Without Losing What Works
                </span>
              </h1>
              <p className={styles.lede}>
                Your Access database is the backbone of your day, so you
                shouldn’t have to throw it out to get mobile access, Teams and
                automation. A hybrid setup moves your data to the Microsoft
                cloud, keeps your forms, reports and VBA, and lets Power Apps
                reach the same information.
              </p>
              <div className={styles.authorRow}>
                <span className={styles.avatar} aria-hidden="true">
                  <Image src={scott} alt={AUTHOR_NAME} width={38} height={38} />
                </span>
                <div className={styles.authorMeta}>
                  <span className={styles.authorName}>By {AUTHOR_NAME}</span>
                  <span>
                    Updated {formatDate(DATE_MODIFIED)} · {READING_TIME}
                  </span>
                </div>
              </div>
            </div>
            <div className={styles.heroArt}>
              <HeroSvg flowClass={styles.flow} />
            </div>
          </div>
        </header>

        {/* ── at a glance ──────────────────────────────────────────────── */}
        <section className={styles.glance} aria-label="At a glance">
          <div className={styles.glanceGrid}>
            {GLANCE.map((g) => (
              <div key={g.value} className={styles.glanceCard}>
                <div className={styles.glanceValue}>{g.value}</div>
                <div className={styles.glanceLabel}>{g.label}</div>
                <p className={styles.glanceText}>{g.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── contents rail + article ──────────────────────────────────── */}
        <div className={styles.layout}>
          <nav className={styles.toc} aria-label="Contents">
            <span className={styles.tocTitle}>In this guide</span>
            <ul>
              {TOC.map(([id, label]) => (
                <li key={id}>
                  <a className={styles.tocLink} href={`#${id}`}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <article className={styles.article}>
            {/* intro */}
            <section
              id="intro"
              className={styles.section}
              aria-labelledby="intro-heading"
            >
              <h2 id="intro-heading">
                The best of both worlds{" "}
                <span className={styles.accent}>
                  for Microsoft Access users
                </span>
              </h2>
              <p>
                If you’re like many businesses, your Microsoft Access
                applications are the backbone of daily operations. They were
                built over years, tailored to your processes, and they work just
                the way you need them to. But as cloud-first tools like
                Microsoft Power Apps become the norm, you’re probably feeling
                the pressure to modernise. The problem? A full migration is
                risky, costly and often unnecessary.
              </p>
              <p>That’s where hybrid Access solutions come in.</p>
              <p>
                Microsoft now offers a practical way to bridge your existing
                Access database with the Power Platform, without sacrificing the
                stability of the system you already have. By connecting Access
                to Dataverse, you can open up mobile access, cloud automation
                and secure team collaboration, all while keeping your existing
                forms, reports and VBA logic.
              </p>
              <p>
                This guide explains how hybrid Access and Power Apps setups help
                businesses stay current without overhauling their whole
                ecosystem. You’ll see what a hybrid solution is, what you keep,
                how to decide between staying put, going hybrid or rebuilding,
                how the build works step by step, and the mistakes that trip
                people up.
              </p>
              <Callout label="In short">
                A hybrid setup moves your data, not your application. Access
                stays your front end, the tables live in Dataverse, and Power
                Apps and Power Automate work from the same information. You can
                stop at any step.
              </Callout>
            </section>

            {/* why */}
            <section
              id="why"
              className={styles.section}
              aria-labelledby="why-heading"
            >
              <h2 id="why-heading">
                Why Microsoft Access{" "}
                <span className={styles.accent}>still matters in 2026</span>
              </h2>
              <p>
                Despite being labelled “legacy” software, Microsoft Access
                remains a cornerstone of business systems across industries,
                from accounting firms and manufacturing to healthcare and
                logistics. Why? Because it works, and for many organisations it
                works exceptionally well.
              </p>
              <p>
                Access offers a low-code environment that lets business users,
                not just developers, build robust applications for tracking
                inventory, managing clients and automating a near-endless list
                of processes. It works closely with Excel, Outlook and SQL
                Server, and its form and report builder still beats many modern
                tools for speed and ease of use.
              </p>

              <h3>Still widely used, and still supported</h3>
              <p>
                Microsoft continues to support Access in Microsoft 365, and its
                Dataverse connector signals a commitment to Access as a bridge
                to the cloud. That’s a sensible signal for anyone planning the
                next few years of a database that already runs the business.
                Check Microsoft’s current documentation for the Access versions
                and features the connector supports.
              </p>

              <h3>Trusted by the people who built it</h3>
              <p>
                For long-term users, Access is more than a tool. It’s an
                essential part of the business’s day. Staff are trained on it,
                systems are built around it and the codebase is understood.
                Throwing all that away to chase the latest trend can feel like
                burning down a house just to upgrade the plumbing.
              </p>

              <h3>Where Access starts to show its age</h3>
              <p>
                None of this means Access is perfect. Most teams come to us when
                one or more of these starts to bite:
              </p>
              <Ticks
                items={[
                  "Nobody can reach the data from a phone or tablet while they’re out on a job.",
                  "Staff email spreadsheets back to the office because the database lives on a file share.",
                  "Remote workers rely on a VPN or remote desktop just to open the application.",
                  "Security and auditing are limited to what the file share and Access itself provide.",
                  "Automations such as alerts and approvals have to be written in VBA and run from a desktop.",
                ]}
              />

              <div className={styles.pullQuote}>
                <p className={styles.pullText}>
                  So… how can we keep using Access, while also gaining the
                  benefits of cloud technology?
                </p>
              </div>
              <p>That question is exactly what a hybrid approach answers.</p>
            </section>

            {/* what */}
            <section
              id="what"
              className={styles.section}
              aria-labelledby="what-heading"
            >
              <h2 id="what-heading">
                What is a hybrid Access – Power Apps{" "}
                <span className={styles.accent}>solution?</span>
              </h2>
              <p>
                A hybrid Access – Power Apps solution is exactly what it sounds
                like: a smart, integrated approach that lets your existing
                Microsoft Access front end connect to a modern cloud-based back
                end, specifically Microsoft Dataverse, while extending its reach
                through Power Apps.
              </p>
              <p>
                Instead of discarding your Access database and rebuilding the
                application from scratch, you{" "}
                <strong>
                  keep your Access forms, reports, queries and VBA code
                </strong>{" "}
                and migrate the data layer to the cloud. That gives you a
                working connection between Access and Dataverse and opens the
                door to modern features without abandoning what already works.
                Our{" "}
                <Link
                  href="/services/microsoft-power-platform/power-apps"
                  className={styles.inlineLink}
                >
                  Power Apps development
                </Link>{" "}
                and{" "}
                <Link
                  href="/services/database-development-and-solutions"
                  className={styles.inlineLink}
                >
                  database development
                </Link>{" "}
                teams work on both sides of that connection.
              </p>

              <h3>How it works, in simple terms</h3>
              <div className={styles.reasonGrid}>
                {HOW_CARDS.map(({ Icon, title, text }) => (
                  <div key={title} className={styles.reasonCard}>
                    <span className={styles.reasonIcon}>
                      <Icon />
                    </span>
                    <h4 className={styles.reasonTitle}>{title}</h4>
                    <p className={styles.reasonText}>{text}</p>
                  </div>
                ))}
              </div>

              <figure className={styles.diagram}>
                <div className={styles.diagramScroll}>
                  <div className={styles.diagramInner}>
                    <MapSvg />
                  </div>
                </div>
                <figcaption className={styles.diagramCaption}>
                  What stays in Access, what changes underneath and what becomes
                  possible.
                </figcaption>
              </figure>

              <h3>Why this matters</h3>
              <Ticks
                items={[
                  <>
                    <strong>Keep what works.</strong> Your staff continue using
                    familiar forms and reports in Access.
                  </>,
                  <>
                    <strong>Gain cloud flexibility.</strong> Mobile apps,
                    dashboards and automated workflows become possible with
                    minimal disruption.
                  </>,
                  <>
                    <strong>Modernise at your own pace.</strong> There’s no
                    major overhaul that brings the business to a halt. You move
                    step by step and keep running throughout.
                  </>,
                ]}
              />
              <Callout Icon={IconWarn} tone="warn" label="Worth knowing">
                Dataverse isn’t a drop-in copy of an Access file. Some Access
                field types and features, such as attachments, multi-value
                fields and OLE objects, may need rework, and speed over the
                internet is different from a local file. Always test on a copy
                first.
              </Callout>
            </section>

            {/* benefits */}
            <section
              id="benefits"
              className={styles.section}
              aria-labelledby="benefits-heading"
            >
              <h2 id="benefits-heading">
                Key benefits and statistics of{" "}
                <span className={styles.accent}>
                  going hybrid with Access and Power Apps
                </span>
              </h2>
              <p>
                A hybrid approach to modernising your Microsoft Access
                application offers a powerful path forward, one that balances
                stability and innovation without the cost or disruption of a
                complete rebuild.
              </p>
              <p>
                By moving your back-end data to Microsoft Dataverse while you
                keep your Access front end, you can unlock secure cloud
                functionality, mobile access, real-time collaboration and
                workflow automation, all while keeping the system your team
                knows and trusts. Microsoft’s Dataverse connector for Access is
                designed to let you do this without rewriting your application
                from scratch.
              </p>

              <div className={styles.benefitList}>
                <div className={styles.benefit}>
                  <span className={styles.benefitIcon}>
                    <IconPhone />
                  </span>
                  <div>
                    <h3 className={styles.benefitTitle}>
                      Modern mobility, without rebuilding
                    </h3>
                    <p className={styles.benefitText}>
                      By moving your data to Microsoft Dataverse, you can build
                      Power Apps that work on mobile phones, tablets and
                      browsers, while your Access desktop app keeps working the
                      way it always has. Field teams can capture job notes and
                      photos on site, and the office sees them straight away.
                    </p>
                  </div>
                </div>

                <div className={styles.benefit}>
                  <span className={styles.benefitIcon}>
                    <IconUsers />
                  </span>
                  <div>
                    <h3 className={styles.benefitTitle}>
                      Better collaboration with Microsoft Teams
                    </h3>
                    <p className={styles.benefitText}>
                      Access data can now be surfaced in Teams through connected
                      Power Apps. Frontline or remote staff no longer need to
                      email spreadsheets or call back to the office, because
                      they can work with live data inside the Teams interface.
                    </p>
                  </div>
                </div>

                <div className={styles.benefit}>
                  <span className={styles.benefitIcon}>
                    <IconShield />
                  </span>
                  <div>
                    <h3 className={styles.benefitTitle}>
                      Enterprise-grade security and compliance
                    </h3>
                    <p className={styles.benefitText}>
                      Moving your data from on-premises Access tables or shared
                      network folders into Dataverse puts it behind Azure
                      security infrastructure. That gives you access to:
                    </p>
                    <Ticks
                      items={[
                        "Role-based access control",
                        "Data loss prevention policies",
                        "Backup and recovery options",
                        "Secure sharing and auditing",
                      ]}
                    />
                    <p className={styles.benefitText}>
                      This can help you work towards standards such as ISO, GDPR
                      and, where applicable, HIPAA. Compliance still depends on
                      how you configure the platform and on your own
                      obligations, so confirm requirements with your compliance
                      adviser.
                    </p>
                  </div>
                </div>

                <div className={styles.benefit}>
                  <span className={styles.benefitIcon}>
                    <IconBolt />
                  </span>
                  <div>
                    <h3 className={styles.benefitTitle}>
                      Streamlined workflows with Power Automate
                    </h3>
                    <p className={styles.benefitText}>
                      With your data hosted in the cloud, you can set up
                      automated workflows without touching your Access front
                      end:
                    </p>
                    <Ticks
                      items={[
                        "Send notifications",
                        "Trigger approvals",
                        "Create reminders",
                        "Connect to SharePoint, Outlook and Dynamics 365",
                      ]}
                    />
                    <p className={styles.benefitText}>
                      Our{" "}
                      <Link
                        href="/services/microsoft-power-platform/power-automate"
                        className={styles.inlineLink}
                      >
                        Power Automate services
                      </Link>{" "}
                      cover everything from a single alert to multi-step
                      approvals.
                    </p>
                  </div>
                </div>

                <div className={styles.benefit}>
                  <span className={styles.benefitIcon}>
                    <IconCoin />
                  </span>
                  <div>
                    <h3 className={styles.benefitTitle}>
                      Cost efficiency and ROI
                    </h3>
                    <p className={styles.benefitText}>
                      Rebuilding an Access app in Power Apps from the ground up
                      can be expensive. A hybrid model can cut development
                      effort significantly by reusing your existing Access
                      assets while still enabling modern features. Licensing is
                      part of the cost picture too, so see the FAQs below for
                      what to confirm.
                    </p>
                  </div>
                </div>
              </div>

              <h3>What the numbers say</h3>
              <div className={styles.statsPanel}>
                <div className={styles.statsGrid}>
                  {STATS.map((s) => (
                    <div key={s.value}>
                      <span className={styles.statValue}>{s.value}</span>
                      <p className={styles.statText}>{s.text}</p>
                      <span className={styles.statSource}>{s.source}</span>
                    </div>
                  ))}
                </div>
                <p className={styles.statNote}>
                  These figures come from third-party and vendor-commissioned
                  studies and describe other organisations. Treat them as
                  context, not a forecast for your business.
                </p>
              </div>
            </section>

            {/* keep */}
            <section
              id="keep"
              className={styles.section}
              aria-labelledby="keep-heading"
            >
              <h2 id="keep-heading">
                Avoiding migration pain:{" "}
                <span className={styles.accent}>
                  what you keep in a hybrid setup
                </span>
              </h2>
              <p>
                One of the biggest fears when modernising a legacy system is
                losing what already works: carefully built forms, customised
                logic and user-friendly reports. The good news is that a hybrid
                approach with Microsoft Access and Power Apps lets you move
                forward without leaving everything behind.
              </p>

              <div className={styles.keepGrid}>
                {KEEP.map(({ Icon, title, text }) => (
                  <div key={title} className={styles.keepTile}>
                    <span className={styles.keepIcon}>
                      <Icon />
                    </span>
                    <h4 className={styles.keepTitle}>{title}</h4>
                    <p className={styles.keepText}>{text}</p>
                  </div>
                ))}
              </div>

              <Callout Icon={IconBulb} label="Our view">
                Rewriting VBA-heavy apps in Power Apps can take a long time. A
                hybrid approach lets you preserve that investment.
              </Callout>

              <p>
                By keeping these components intact, a hybrid solution offers a
                low-risk path to modernisation. You don’t lose what’s already
                working. You just expand what’s possible.
              </p>

              <h3>What you may still need to adjust</h3>
              <Ticks
                items={[
                  "Field types that don’t map neatly, such as attachments, multi-value fields and OLE objects.",
                  "Queries that lean on Access-specific functions, which may need tweaking to run well against cloud tables.",
                  "Screens that pull large amounts of data, which can feel slower over an internet connection than from a local file.",
                  "Who can see and change what, because Dataverse security works differently from file-share permissions.",
                ]}
              />
              <p>
                None of these are deal-breakers. They’re the reason a pilot on a
                copy of your data is worth doing before you move anything for
                real.
              </p>
            </section>

            {/* choose */}
            <section
              id="choose"
              className={styles.section}
              aria-labelledby="choose-heading"
            >
              <h2 id="choose-heading">
                How to choose between{" "}
                <span className={styles.accent}>
                  staying, going hybrid or rebuilding
                </span>
              </h2>
              <p>
                Hybrid isn’t right for every database. A quick way to judge is
                to work through the three questions below, then check the
                comparison table.
              </p>

              <figure className={styles.diagram}>
                <div className={styles.diagramScroll}>
                  <div className={styles.diagramInner}>
                    <DecisionSvg />
                  </div>
                </div>
                <figcaption className={styles.diagramCaption}>
                  Follow the yes and no answers to the option that suits your
                  database today.
                </figcaption>
              </figure>

              <h3>The three options side by side</h3>
              <div
                className={styles.tableWrap}
                role="region"
                aria-label="Comparison of staying, going hybrid and rebuilding"
                tabIndex={0}
              >
                <table className={styles.table}>
                  <caption className={styles.srOnly}>
                    Leave Access as it is, go hybrid, or rebuild in Power Apps,
                    compared across six points.
                  </caption>
                  <thead>
                    <tr>
                      {COMPARE_HEAD.map((h, i) => (
                        <th
                          key={h}
                          scope="col"
                          className={i === 2 ? styles.tableHybrid : undefined}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARE_ROWS.map(([label, ...cells]) => (
                      <tr key={label}>
                        <th scope="row">{label}</th>
                        {cells.map((c) => (
                          <td key={c}>{c}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <Callout Icon={IconBulb} label="Rule of thumb">
                If the app still does its job but people keep asking for access
                away from the desk, a hybrid setup is usually the lowest-risk
                first step. If the design itself is the problem, fix that first.
                Putting a cloud back end behind a tangled database won’t
                untangle it.
              </Callout>
            </section>

            {/* alternatives */}
            <section
              id="alternatives"
              className={styles.section}
              aria-labelledby="alternatives-heading"
            >
              <h2 id="alternatives-heading">
                Other back ends{" "}
                <span className={styles.accent}>worth considering</span>
              </h2>
              <p>
                Dataverse isn’t the only way to give Access and Power Apps a
                shared back end. Power Apps can connect to many data sources,
                and the right one depends on how much data you have, how it’s
                related, who needs access and what your licences cover.
              </p>
              <div className={styles.altGrid}>
                <div className={styles.altCard}>
                  <span className={styles.altTag}>Larger data</span>
                  <h3 className={styles.altTitle}>SQL Server or Azure SQL</h3>
                  <p className={styles.altText}>
                    A strong choice for larger or highly relational data, and
                    for databases that have outgrown Access. Access links to SQL
                    tables well, and Power Apps can read them too. See our guide
                    to{" "}
                    <Link
                      href="/blog/power-apps-with-sql-database"
                      className={styles.inlineLink}
                    >
                      Power Apps with a SQL database
                    </Link>{" "}
                    or our{" "}
                    <Link
                      href="/services/sql-server-and-access-integration"
                      className={styles.inlineLink}
                    >
                      SQL Server and Access integration
                    </Link>{" "}
                    service.
                  </p>
                </div>
                <div className={styles.altCard}>
                  <span className={styles.altTag}>Lightweight</span>
                  <h3 className={styles.altTitle}>SharePoint lists</h3>
                  <p className={styles.altText}>
                    Handy for simple lists, small teams and Microsoft 365
                    setups, but less suited to complex relationships and heavy
                    reporting. Our{" "}
                    <Link
                      href="/blog/sharepoint-lists"
                      className={styles.inlineLink}
                    >
                      SharePoint lists guide
                    </Link>{" "}
                    covers where the limits sit.
                  </p>
                </div>
              </div>
              <p>
                Not sure where yours fits? Our{" "}
                <a
                  href="https://www.accessexperts.com.au/access-azure-cloud-based-solutions"
                  className={styles.inlineLink}
                >
                  Access cloud and Azure solutions
                </a>{" "}
                page explains the wider options, and we can compare them against
                your data in a short review.
              </p>
            </section>

            {/* how */}
            <section
              id="how"
              className={styles.section}
              aria-labelledby="how-heading"
            >
              <h2 id="how-heading">
                How hybrid Access – Power Apps solutions{" "}
                <span className={styles.accent}>work</span>
              </h2>
              <p>
                For decision-makers and technical teams alike, it helps to know
                how the pieces connect under the hood. A hybrid Access – Power
                Apps solution isn’t about bolting on extras. It’s about moving
                your data layer somewhere flexible and secure while keeping the
                front end stable and familiar.
              </p>

              <ol className={styles.timeline}>
                <li className={styles.step}>
                  <span className={styles.stepBadge} aria-hidden="true">
                    1
                  </span>
                  <div className={styles.stepBody}>
                    <h3 className={styles.stepTitle}>
                      Migrate your data to Dataverse
                    </h3>
                    <p className={styles.stepText}>
                      Using Microsoft’s Dataverse connector for Access, you move
                      selected tables to <strong>Microsoft Dataverse</strong>,
                      Microsoft’s enterprise-grade cloud data platform. This
                      step is often handled by an Access developer or IT
                      consultant. Check Microsoft’s current documentation for
                      the Access versions and data types the connector supports.
                    </p>
                    <Ticks
                      items={[
                        "Tables become Dataverse tables.",
                        "Relationships, fields and data types are carried across where the connector supports them.",
                        "Primary keys and auto-number style fields are handled, but check how each one maps.",
                      ]}
                    />
                    <ProTip>
                      Start with a copy of the database and one low-risk table.
                      You’ll learn how your data types behave before you touch
                      anything important.
                    </ProTip>
                  </div>
                </li>

                <li className={styles.step}>
                  <span className={styles.stepBadge} aria-hidden="true">
                    2
                  </span>
                  <div className={styles.stepBody}>
                    <h3 className={styles.stepTitle}>
                      Link Access to the cloud
                    </h3>
                    <p className={styles.stepText}>
                      Once your tables live in Dataverse, you relink them in
                      your Access front end using the connector. From then on,
                      your Access forms, queries and reports read and write{" "}
                      <strong>live cloud data</strong>, just as they used to
                      with local tables.
                    </p>
                    <ProTip>
                      Keep the old local tables, renamed, until you’ve checked
                      every form and report against the linked versions.
                    </ProTip>
                  </div>
                </li>

                <li className={styles.step}>
                  <span className={styles.stepBadge} aria-hidden="true">
                    3
                  </span>
                  <div className={styles.stepBody}>
                    <h3 className={styles.stepTitle}>
                      Build Power Apps interfaces (optional)
                    </h3>
                    <p className={styles.stepText}>
                      Now that your data lives in Dataverse, you can build
                      mobile-friendly Power Apps for specific jobs:
                    </p>
                    <Ticks
                      items={[
                        "Field staff submitting job data from tablets",
                        "Managers reviewing reports on the go",
                        "Clients using self-service portals",
                      ]}
                    />
                    <p className={styles.stepText}>
                      These apps read from the same tables Access uses, which
                      keeps <strong>data consistent</strong> across platforms.
                    </p>
                    <ProTip>
                      Design each app around one task, not a copy of an Access
                      form. Small, focused apps are quicker to build and easier
                      for people to use.
                    </ProTip>
                  </div>
                </li>

                <li className={styles.step}>
                  <span className={styles.stepBadge} aria-hidden="true">
                    4
                  </span>
                  <div className={styles.stepBody}>
                    <h3 className={styles.stepTitle}>
                      Automate workflows with Power Automate
                    </h3>
                    <p className={styles.stepText}>
                      You can now trigger actions when data in Dataverse
                      changes:
                    </p>
                    <Ticks
                      items={[
                        "When a new record is added, send a Teams alert.",
                        "When a status changes, create an Outlook task.",
                        "When a payment is marked complete, notify finance.",
                      ]}
                    />
                    <ProTip>
                      Begin with a single alert that saves someone a daily
                      chore. Once it’s trusted, add approvals and reminders.
                    </ProTip>
                  </div>
                </li>

                <li className={styles.step}>
                  <span className={styles.stepBadge} aria-hidden="true">
                    5
                  </span>
                  <div className={styles.stepBody}>
                    <h3 className={styles.stepTitle}>
                      Secure and govern with Microsoft Entra ID
                    </h3>
                    <p className={styles.stepText}>
                      Because Dataverse is part of the Microsoft Power Platform
                      and Azure, you can use:
                    </p>
                    <Ticks
                      items={[
                        "Microsoft Entra ID (formerly Azure AD) sign-in",
                        "Role-based permissions",
                        "Audit trails",
                        "Conditional access policies",
                      ]}
                    />
                    <ProTip>
                      Decide who should see and edit which tables before you
                      invite anyone in. It’s far easier to start strict and
                      loosen up than the reverse.
                    </ProTip>
                  </div>
                </li>
              </ol>

              <h3>What a first project usually looks like</h3>
              <p>
                Most teams begin small. They pick a copy of the database, move a
                single table, relink it and put the result in front of a few
                everyday users. Once that works, they add tables in small groups
                and build the first Power App for one job that happens away from
                the desk. The pace is set by how much testing you want, not by a
                deadline for switching everything over.
              </p>

              <p>
                A hybrid setup doesn’t require full re-engineering. It
                repositions your data in a secure, scalable cloud system and
                lets Access keep doing what it does best. If you’d like a hand
                with any step, our{" "}
                <Link
                  href="/services/upgrades-and-migration"
                  className={styles.inlineLink}
                >
                  upgrades and migration
                </Link>{" "}
                team can take care of the move.
              </p>
            </section>

            {/* examples */}
            <section
              id="examples"
              className={styles.section}
              aria-labelledby="examples-heading"
            >
              <h2 id="examples-heading">
                Real-world use cases{" "}
                <span className={styles.accent}>and examples</span>
              </h2>
              <p>
                Hybrid Access – Power Apps solutions aren’t a theoretical
                workaround. They’re a practical way to modernise operations,
                empower teams and extend the life of legacy Access applications.
                The scenarios below are generalised, with no client names.
              </p>

              {SCENARIOS.map(({ Icon, title, challenge, change, result }) => (
                <div key={title} className={styles.scenario}>
                  <div className={styles.scenarioHead}>
                    <span className={styles.reasonIcon}>
                      <Icon />
                    </span>
                    <h3 className={styles.scenarioTitle}>{title}</h3>
                  </div>
                  <div className={styles.scenarioCols}>
                    <div className={styles.scenarioCol}>
                      <span className={styles.scenarioLabel}>Challenge</span>
                      <p className={styles.scenarioText}>{challenge}</p>
                    </div>
                    <div
                      className={`${styles.scenarioCol} ${styles.scenarioChange}`}
                    >
                      <span className={styles.scenarioLabel}>What changed</span>
                      <ul className={styles.scenarioList}>
                        {change.map((c) => (
                          <li key={c}>{c}</li>
                        ))}
                      </ul>
                    </div>
                    <div
                      className={`${styles.scenarioCol} ${styles.scenarioResult}`}
                    >
                      <span className={styles.scenarioLabel}>Result</span>
                      <p className={styles.scenarioText}>{result}</p>
                    </div>
                  </div>
                </div>
              ))}

              <Callout label="See a real Access rebuild">
                Our{" "}
                <Link
                  href="/case-studies/film-crew-booking-system-access-nextjs-rebuild"
                  className={styles.inlineLink}
                >
                  Access 2000 to Azure SQL case study
                </Link>{" "}
                shows what’s possible when an ageing Access database gets a
                modern cloud back end.
              </Callout>
            </section>

            {/* practice */}
            <section
              id="practice"
              className={styles.section}
              aria-labelledby="practice-heading"
            >
              <h2 id="practice-heading">
                Best practice for{" "}
                <span className={styles.accent}>a smooth hybrid rollout</span>
              </h2>
              <p>
                The projects that go smoothly tend to share a few habits.
                They’re cautious with data, generous with testing and selective
                about what they build in Power Apps. The diagram shows what a
                well-planned setup looks like, and the cards below turn it into
                a plan.
              </p>

              <figure className={styles.diagram}>
                <div className={styles.diagramScroll}>
                  <div className={styles.diagramInnerWide}>
                    <AnatomySvg />
                  </div>
                </div>
                <figcaption className={styles.diagramCaption}>
                  Anatomy of a hybrid setup. The numbered pins match the notes
                  either side.
                </figcaption>
              </figure>

              <div className={styles.walkGrid}>
                {WALK.map((w) => (
                  <div key={w.title} className={styles.walkCard}>
                    <h3 className={styles.walkTitle}>{w.title}</h3>
                    <p className={styles.walkText}>{w.text}</p>
                    <ol className={styles.miniSteps}>
                      {w.steps.map((s, i) => (
                        <li key={s}>
                          <span className={styles.miniNum}>{i + 1}</span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>

              <p>
                If your database is slow or has grown messy, tidy it first. Our{" "}
                <a
                  href="https://www.accessexperts.com.au/access-database-optimisation-and-repair"
                  className={styles.inlineLink}
                >
                  Access database optimisation and repair
                </a>{" "}
                service is a good first step before any move.
              </p>
            </section>

            {/* mistakes */}
            <section
              id="mistakes"
              className={styles.section}
              aria-labelledby="mistakes-heading"
            >
              <h2 id="mistakes-heading">
                Common mistakes <span className={styles.accent}>to avoid</span>
              </h2>
              <p>
                Most hybrid projects that struggle make one of the same five
                mistakes. Here’s what each one looks like, and what to do
                instead.
              </p>

              <div className={styles.mistakeList}>
                {[
                  {
                    Sketch: MistakeSketch1,
                    title: "Moving every table at once",
                    text: "It feels efficient, but a single data-type surprise can then break dozens of forms and reports at the same time.",
                    fix: "Move one table, test it, then move the next in small groups.",
                  },
                  {
                    Sketch: MistakeSketch2,
                    title: "Rebuilding every Access form in Power Apps",
                    text: "Copying a desktop form onto a phone rarely works well, and it throws away the part of the system that already works.",
                    fix: "Keep Access for office work and build small Power Apps only for tasks that happen away from a desk.",
                  },
                  {
                    Sketch: MistakeSketch3,
                    title: "Ignoring data types and keys",
                    text: "Attachments, multi-value fields and unusual keys can behave differently in Dataverse, and the problems often show up late.",
                    fix: "Map every field and key on paper first, and sort out the awkward ones before you move any data.",
                  },
                  {
                    Sketch: MistakeSketch4,
                    title: "Skipping licence and capacity checks",
                    text: "Plans differ in what they include, and surprises after launch are expensive.",
                    fix: "Confirm licences, storage and limits with Microsoft or a licensing partner before you commit.",
                  },
                  {
                    Sketch: MistakeSketch5,
                    title: "Changing live data without testing a copy",
                    text: "One bad relink on the live database can stop the whole office.",
                    fix: "Back up, test on a copy and only then switch the live front end across.",
                  },
                ].map(({ Sketch, title, text, fix }, i) => (
                  <div key={title} className={styles.mistake}>
                    <div>
                      <span className={styles.mistakeNum} aria-hidden="true">
                        {i + 1}
                      </span>
                      <h3 className={styles.mistakeTitle}>{title}</h3>
                      <p className={styles.mistakeText}>{text}</p>
                      <p className={styles.mistakeText}>
                        <span className={styles.insteadPill}>Instead</span>
                        <span className={styles.insteadText}>{fix}</span>
                      </p>
                    </div>
                    <div className={styles.sketch}>
                      <Sketch />
                    </div>
                  </div>
                ))}
              </div>

              <h3>Pre-migration checklist</h3>
              <p>Tick these off before you move any data.</p>
              <ul className={styles.checklist}>
                {CHECKLIST.map((item) => (
                  <li key={item}>
                    <span className={styles.tickIcon}>
                      <IconCheck />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* help */}
            <aside
              id="help"
              className={styles.ctaBand}
              aria-labelledby="help-heading"
            >
              <div>
                <h2 id="help-heading">
                  Not sure which path fits?{" "}
                  <span className={styles.accentOnDark}>
                    Talk to us before you move any data
                  </span>
                </h2>
                <p className={styles.ctaText}>
                  We’ll review your Access database, tell you honestly whether a
                  hybrid setup makes sense and map out a safe first step.
                  There’s no pressure to rebuild anything.
                </p>
              </div>
              <div className={styles.ctaActions}>
                <a href="#contact" className={styles.ctaButton}>
                  Talk to an expert
                </a>
                <Link
                  href="/services/microsoft-power-platform/power-apps"
                  className={styles.ctaLink}
                >
                  Explore Power Apps services <IconArrow />
                </Link>
              </div>
            </aside>

            {/* faq */}
            <section
              id="faq"
              className={styles.section}
              aria-labelledby="faq-heading"
            >
              <h2 id="faq-heading">
                Frequently asked{" "}
                <span className={styles.accent}>questions</span>
              </h2>
              <div className={styles.faqList}>
                <details className={styles.faqItem}>
                  <summary>
                    Can I keep using my Access forms, reports and VBA after
                    moving data to Dataverse?
                    <IconChevron />
                  </summary>
                  <div className={styles.faqAnswer}>
                    <p>
                      That’s the idea of a hybrid setup. The forms, reports,
                      queries and VBA stay in Access and read the linked
                      Dataverse tables. Some items, such as unusual field types,
                      may need small changes, which is why we test on a copy
                      first.
                    </p>
                  </div>
                </details>

                <details className={styles.faqItem}>
                  <summary>
                    Do I have to rebuild my database in Power Apps?
                    <IconChevron />
                  </summary>
                  <div className={styles.faqAnswer}>
                    <p>
                      No. Power Apps is optional and works best for specific
                      tasks such as field data capture or approvals. Many
                      businesses keep Access as the main desktop tool and add
                      only a few small apps.
                    </p>
                  </div>
                </details>

                <details className={styles.faqItem}>
                  <summary>
                    Is Dataverse the only back end I can use?
                    <IconChevron />
                  </summary>
                  <div className={styles.faqAnswer}>
                    <p>
                      No. SQL Server, Azure SQL and SharePoint lists are common
                      alternatives. The right choice depends on data volume,
                      relationships, security needs and licensing. See our guide
                      to{" "}
                      <Link
                        href="/blog/power-apps-with-sql-database"
                        className={styles.inlineLink}
                      >
                        Power Apps with a SQL database
                      </Link>{" "}
                      for the SQL route.
                    </p>
                  </div>
                </details>

                <details className={styles.faqItem}>
                  <summary>
                    Will a hybrid setup cost more in licences?
                    <IconChevron />
                  </summary>
                  <div className={styles.faqAnswer}>
                    <p>
                      It can. Dataverse and Power Apps are licensed separately
                      from Access, and what you need depends on your Microsoft
                      plan, the number of users and how the apps are used.
                      Confirm current licensing with Microsoft or a licensing
                      partner before you commit, and ask us to include it when
                      we scope the work.
                    </p>
                  </div>
                </details>

                <details className={styles.faqItem}>
                  <summary>
                    Will Access run slower with a cloud back end?
                    <IconChevron />
                  </summary>
                  <div className={styles.faqAnswer}>
                    <p>
                      It can, particularly on screens that load a lot of data
                      over a slower internet connection. Careful query design,
                      filtering data at the source and testing early usually
                      keep things comfortable, which is a key reason to run a
                      pilot first. If performance is already a concern, our{" "}
                      <a
                        href="https://www.accessexperts.com.au/access-database-optimisation-and-repair"
                        className={styles.inlineLink}
                      >
                        Access database optimisation and repair
                      </a>{" "}
                      service can help.
                    </p>
                  </div>
                </details>
              </div>
            </section>

            {/* conclusion */}
            <section
              id="conclusion"
              className={styles.section}
              aria-labelledby="conclusion-heading"
            >
              <h2 id="conclusion-heading">
                Move forward{" "}
                <span className={styles.accent}>without losing ground</span>
              </h2>
              <p>
                For many businesses, Microsoft Access is not just a tool. It’s
                an entire ecosystem of workflows, logic and user habits built up
                over years. Ripping it out in favour of a trendy new platform
                can be risky, expensive and often entirely unnecessary.
              </p>
              <Callout Icon={IconCloud} label="The takeaway">
                Modernise where it matters, and preserve what already works.
              </Callout>
              <p>
                By moving your back end to Dataverse, you unlock secure cloud
                access, automation and mobility, while your Access application
                stays fully functional and familiar to users. It’s a path that
                doesn’t throw away legacy value. It brings that value forward
                into the modern Microsoft ecosystem.
              </p>
              <p>
                Ready to explore it? Read about our{" "}
                <Link
                  href="/services/microsoft-power-platform/power-apps"
                  className={styles.inlineLink}
                >
                  Power Apps
                </Link>
                ,{" "}
                <Link
                  href="/services/microsoft-power-platform/power-automate"
                  className={styles.inlineLink}
                >
                  Power Automate
                </Link>{" "}
                and{" "}
                <Link
                  href="/services/microsoft-power-platform/power-bi"
                  className={styles.inlineLink}
                >
                  Power BI
                </Link>{" "}
                services, or{" "}
                <a href="#contact" className={styles.inlineLink}>
                  get in touch
                </a>{" "}
                and we’ll take a look at your database.
              </p>

              <div className={styles.authorBox}>
                <span className={styles.avatarLarge} aria-hidden="true">
                  <Image src={scott} alt={AUTHOR_NAME} width={56} height={56} />
                </span>
                <div>
                  <h3 className={styles.authorBoxTitle}>
                    About the author: {AUTHOR_NAME}
                  </h3>
                  <p className={styles.authorBoxText}>
                    Scott founded Office Experts Group, an Australian Microsoft
                    consultancy, in 2000. With decades of experience in design,
                    programming and consulting, he helps businesses unlock more
                    from their Microsoft solutions.
                  </p>
                </div>
              </div>
            </section>

            {/* related */}
            <section
              id="related"
              className={`${styles.section} ${styles.related}`}
              aria-labelledby="related-heading"
            >
              <h2 id="related-heading">
                Related <span className={styles.accent}>reading</span>
              </h2>
              <div className={styles.relatedGrid}>
                {[
                  {
                    href: "/blog/power-apps-with-sql-database",
                    type: "Blog",
                    title: "Power Apps with a SQL database",
                    text: "When SQL Server or Azure SQL is the better back end for your Power Apps.",
                  },
                  {
                    href: "/blog/file-attachments-in-power-apps",
                    type: "Blog",
                    title: "File attachments in Power Apps",
                    text: "Handling documents and photos once your data lives in the cloud.",
                  },
                  {
                    href: "/case-studies/film-crew-booking-system-access-nextjs-rebuild",
                    type: "Case study",
                    title: "Access 2000 to Azure SQL, with a faster website",
                    text: "A VM-locked Access database rebuilt on Azure SQL Server, with a Next.js website that loads 10x faster.",
                  },
                  {
                    href: "/services/microsoft-power-platform/power-apps",
                    type: "Service",
                    title: "Power Apps development",
                    text: "See how we build focused apps on top of the data you already have.",
                  },
                ].map((r) => (
                  <Link
                    key={r.href}
                    href={r.href}
                    className={styles.relatedCard}
                  >
                    <span className={styles.relatedType}>{r.type}</span>
                    <span className={styles.relatedTitle}>{r.title}</span>
                    <span className={styles.relatedText}>{r.text}</span>
                    <span className={styles.relatedMore}>
                      Read more <IconArrow />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          </article>
        </div>
      </div>
      <Contact />
    </>
  );
}
