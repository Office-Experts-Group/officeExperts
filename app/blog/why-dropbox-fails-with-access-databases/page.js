// /app/blog/why-dropbox-fails-with-access-databases/page.js
import React from "react";
import Image from "next/image";
import Link from "next/link";

import Contact from "@/components/Contact";
import { generateOrganizationSchema } from "@/utils/schemaGenerators";
import { getCaseStudyBySlug } from "@/app/case-studies/caseStudies";

import styles from "@/styles/dropboxAccessBlog.module.scss";

import scott from "@/public/team/scott.webp";

import HeroSvg from "./(svgs)/HeroSvg";
import ConflictSvg from "./(svgs)/ConflictSvg";
import SplitSvg from "./(svgs)/SplitSvg";
import DecisionSvg from "./(svgs)/DecisionSvg";
import {
  MergeSketch,
  FrontEndSketch,
  RepairSketch,
  GrowthSketch,
  BackupSketch,
} from "./(svgs)/MistakeSketches";
import {
  AlertIcon,
  ArrowIcon,
  CheckCircleIcon,
  CloudIcon,
  CoinIcon,
  CopyIcon,
  DatabaseIcon,
  FileIcon,
  FlagIcon,
  GaugeIcon,
  InfoIcon,
  LayersIcon,
  LockIcon,
  PlusIcon,
  QuoteIcon,
  ServerIcon,
  ShieldIcon,
  UsersIcon,
  WrenchIcon,
} from "./(svgs)/Icons";

// Keep PAGE_URL, PAGE_TITLE and PAGE_DESCRIPTION in sync with layout.js
const SITE_URL = "https://www.officeexperts.com.au";
const PAGE_URL = `${SITE_URL}/blog/why-dropbox-fails-with-access-databases`;
const PAGE_TITLE = "Why Dropbox Fails with Access Databases | Office Experts";
const PAGE_DESCRIPTION =
  "Storing an Access database in Dropbox risks corruption and lost data. See why file syncing fails and the reliable fixes: SQL Server, Azure SQL and more.";
const PAGE_HEADLINE =
  "Why Dropbox + Access Is a Disaster Waiting to Happen (and What to Do Instead)";
const BREADCRUMB_NAME = "Why Dropbox Fails with Access Databases";
const AUTHOR_NAME = "Scott Robinson";
const READING_MINUTES = 14;
const READING_TIME = `${READING_MINUTES} min read`;
const WORD_COUNT = 3390;
const HERO_IMAGE_PATH = "/logo.png";
const DATE_PUBLISHED = "2025-12-01T09:00:00+10:00";
// Updated by hand. 23 Nov 2026 is inside AEDT (+11:00).
const DATE_MODIFIED = "2026-11-23T09:00:00+11:00";

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Australia/Sydney",
  });

const CASE_STUDY_SLUGS = [
  "film-crew-booking-system-access-nextjs-rebuild",
  "automated-proposal-generation-in-microsoft",
];

const relatedCaseStudies = CASE_STUDY_SLUGS.map(getCaseStudyBySlug)
  .filter(Boolean)
  .map((s) => ({
    href: `/case-studies/${s.slug}`,
    tag: "Case study",
    title: s.metaTitle || s.title,
    text: s.truncatedDescription,
    linkText: s.linkText || "Read the case study",
  }));

const RELATED = [
  ...relatedCaseStudies,
  {
    href: "/blog/power-apps-with-sql-database",
    tag: "Blog",
    title: "Power Apps with a SQL database",
    text: "Once your data lives in SQL, here’s how modern apps can sit on top of it.",
    linkText: "Read the guide",
  },
];

const TOC = [
  ["intro", "The short answer"],
  ["why", "Why businesses do it"],
  ["technical", "The technical problem"],
  ["can-cant", "What works and what doesn’t"],
  ["red-flags", "Red flags to watch for"],
  ["good-news", "Keep Access, upgrade the back end"],
  ["alternatives", "Better alternatives"],
  ["migrate", "Migrate in stages"],
  ["interim", "If you can’t move yet"],
  ["mistakes", "Common mistakes"],
  ["help", "How we can help"],
  ["faq", "FAQs"],
  ["conclusion", "Conclusion"],
  ["related", "Related reading"],
];

const GLANCE = [
  {
    value: "1 file",
    label: "Everyone shares one .accdb",
    text: "Dropbox copies it to every PC and can’t merge edits made at the same time.",
  },
  {
    value: "2 GB",
    label: "Access file size limit",
    text: "Past about 1 GB, treat the file as at risk, especially over a sync service.",
  },
  {
    value: "3 fixes",
    label: "That actually work",
    text: "SQL Server or SQL Express, Azure SQL, or Dataverse and SharePoint for light systems.",
  },
];

const REASONS = [
  {
    Icon: UsersIcon,
    title: "Everyone already has it",
    text: "So many people already use Dropbox or OneDrive, especially clients, so there’s nothing new to learn or approve.",
  },
  {
    Icon: CoinIcon,
    title: "It’s free or cheap",
    text: "An existing subscription covers it, so there’s no new line item to justify.",
  },
  {
    Icon: ServerIcon,
    title: "No need to buy a server",
    text: "No hardware, no IT contractor and no licensing conversation.",
  },
  {
    Icon: CloudIcon,
    title: "It lets multiple people “share” the file",
    text: "Everyone opens the same shared folder and the database simply appears on their computer.",
  },
  {
    Icon: GaugeIcon,
    title: "It seems fast enough with only one or two users",
    text: "With a small file and a couple of people, nothing looks wrong, which is exactly why the habit sticks.",
  },
];

const RED_FLAGS = [
  "“The database needs to be repaired” messages",
  "The file takes ages to open, crashes randomly or freezes without warning",
  "Data disappearing or being overwritten",
  "Two or more “conflicted copy” files appearing in Dropbox",
  "Duplicate tables such as Table1_backup or Table1_conflict",
  "Severe slowness for staff working remotely",
  "The Access file has grown past 1 GB",
  "You’re regularly compacting and repairing the database",
  "Reports that don’t match from one person to the next",
  "Staff blaming each other for mistakes they didn’t make",
];

const COMPARE = [
  {
    option: "Dropbox or OneDrive sync",
    multi: "Unsafe",
    risk: "High",
    remote: "Yes, with conflicts",
    effort: "None (that’s the appeal)",
  },
  {
    option: "Split Access on a file server",
    multi: "Small teams only",
    risk: "Medium",
    remote: "Poor",
    effort: "Low",
  },
  {
    option: "SQL Server or SQL Express back end",
    multi: "Yes",
    risk: "Low",
    remote: "With a VPN or hosting",
    effort: "Medium",
    best: true,
  },
  {
    option: "Azure SQL back end",
    multi: "Yes",
    risk: "Low",
    remote: "Yes, from anywhere",
    effort: "Medium",
    best: true,
  },
  {
    option: "Dataverse or SharePoint",
    multi: "Yes",
    risk: "Low",
    remote: "Yes",
    effort: "Medium, light data only",
  },
];

const STAGES = [
  {
    title: "Take a clean copy",
    text: "Get everyone to close the database, then copy the file out of the synced folder to a safe, dated location. Keep any “conflicted copy” files too. They’re evidence of what went wrong and may hold records you need.",
    tip: "Name the copy with today’s date and “do not use” so nobody opens it by accident.",
  },
  {
    title: "Assess what you have",
    text: "List the tables, relationships, forms, reports, macros, VBA and any linked Excel files. Note who uses what, how big the file is and where staff work from. This is what turns a vague “it’s a bit flaky” into a plan.",
    tip: "Ask staff which reports and imports they run every week. They’re the ones most likely to be forgotten.",
  },
  {
    title: "Move the data to a proper back end",
    text: "The tables move to SQL Server, SQL Express or Azure SQL, and Access links to them. Staff keep working in the same forms while the data sits on a server built for many users.",
    tip: "Trial it on a copy with two or three staff before the real cut-over.",
  },
  {
    title: "Give every user their own front end",
    text: "Each person gets their own copy of the Access front end, linked to the one shared back end. Updates to forms and reports are then rolled out as a controlled new version.",
    tip: "Show a version number on the main menu so support questions start with “which version are you on?”.",
  },
  {
    title: "Tune, secure and enhance",
    text: "With the data stable you can speed up slow queries, tighten security and add features step by step, such as web access with Power Apps or reporting with Power BI. Replace components only if you need to.",
    tip: "Change one thing at a time so you always know what caused a difference.",
  },
];

const WALKTHROUGHS = [
  {
    Icon: LockIcon,
    title: "Limit who has the file open",
    steps: [
      "Agree that only one person edits the database at a time.",
      "Give everyone else exported reports or PDFs to read.",
      "Close Access completely when you’ve finished, so nothing is open while sync runs.",
    ],
  },
  {
    Icon: CopyIcon,
    title: "Keep real backups",
    steps: [
      "Close the database so nobody is using it.",
      "Copy the file to a dated name. A copy is a backup, a synced file isn’t.",
      "Keep several recent copies and test that one actually opens.",
    ],
  },
  {
    Icon: GaugeIcon,
    title: "Watch the warning signs",
    steps: [
      "Check the file size each month and note the trend.",
      "Record every repair prompt and every conflicted copy.",
      "Treat a repeat of either as a reason to move the data, not a one-off.",
    ],
  },
  {
    Icon: WrenchIcon,
    title: "Don’t fix it by hand",
    steps: [
      "Don’t merge conflicted copies or delete tables like Table1_conflict.",
      "Don’t run compact and repair on your only copy.",
      "Get a second opinion before you touch anything that holds live data.",
    ],
  },
];

const CHECKLIST = [
  "Everyone has closed the database before you copy it.",
  "A clean, dated copy is stored outside the sync folder.",
  "Conflicted copies are kept, not deleted.",
  "Tables and relationships are documented.",
  "Macros, VBA and linked Excel files are listed.",
  "You know who needs remote access, and from where.",
  "Someone owns decisions on security, cost and backups.",
  "A small test group is lined up for a trial run.",
];

const MISTAKES = [
  {
    Sketch: MergeSketch,
    title: "Merging conflicted copies by hand",
    fix: "Pick one copy as the master, keep the others untouched as a record, and have a specialist compare the data before anything is merged.",
  },
  {
    Sketch: FrontEndSketch,
    title: "Sharing one front end through the synced folder",
    fix: "Give every user their own front end that links to one shared back end, so nobody is editing the same file.",
  },
  {
    Sketch: RepairSketch,
    title: "Treating compact and repair as the fix",
    fix: "Read repair prompts as a symptom. Move the data to a database designed for many users and the prompts stop.",
  },
  {
    Sketch: GrowthSketch,
    title: "Ignoring file growth",
    fix: "Track the file size each month and move the data well before it nears the 2 GB limit.",
  },
  {
    Sketch: BackupSketch,
    title: "Waiting for a catastrophic failure",
    fix: "Plan the move while you still have a healthy copy and a working backup. It’s far cheaper than recovering after a crash.",
  },
];

const HELP_ITEMS = [
  "Moving Access backends safely to SQL Server or the cloud",
  "Fixing or repairing corrupt Access databases",
  "Improving speed and stability",
  "Migrating to Azure or Power Platform",
  "A future roadmap",
  "Ongoing support and maintenance",
];

const FAQS = [
  {
    q: "Can I run an Access database from OneDrive or SharePoint instead?",
    a: (
      <>
        The same problem applies. OneDrive and SharePoint sync folders work like
        Dropbox: they copy whole files after the fact and can’t merge two
        people’s changes to one Access file. For several users, the safer
        pattern is to link Access to a proper database back end. Check
        Microsoft’s current guidance for your version of Access before you
        decide, and talk to us about{" "}
        <Link
          href="/services/sql-server-and-access-integration"
          className={styles.inlineLink}
        >
          SQL Server and Access integration
        </Link>
        .
      </>
    ),
  },
  {
    q: "Is it safe if only one person uses the database?",
    a: (
      <>
        It’s safer, but not risk-free. Sync can still upload the file while
        Access is open, and a laptop that sleeps or loses its connection
        mid-save can damage it. Close Access before you leave, keep dated backup
        copies, and keep an eye on the file size. The{" "}
        <a
          href="https://www.accessexperts.com.au/blog/2gb-access-database-limit"
          className={styles.inlineLink}
        >
          2 GB Access database limit
        </a>{" "}
        applies to a single-user file too.
      </>
    ),
  },
  {
    q: "How do I fix an Access database that’s already corrupt?",
    a: (
      <>
        Stop using it, make a copy and work on the copy. Access has built-in
        compact and repair tools, but running them repeatedly on your only file
        can make things worse. Restoring a recent backup is often the cleanest
        route. If the damage is serious, a specialist can often recover tables
        and queries. We regularly help with{" "}
        <Link
          href="/services/database-development-and-solutions"
          className={styles.inlineLink}
        >
          repairing and rebuilding Access databases
        </Link>
        .
      </>
    ),
  },
  {
    q: "Do we have to rebuild the whole database?",
    a: (
      <>
        No. In most cases the forms, reports and workflows your staff know stay
        exactly as they are, and only the back end changes. We call it an
        upgrade, not a rebuild, and it can be done in stages so there’s no
        big-bang cut-over.
      </>
    ),
  },
  {
    q: "How long does a move to SQL Server take?",
    a: (
      <>
        It depends on the size of the data, the number of tables, how much VBA
        you have and how many people use it. A short review of your file gives a
        realistic estimate. Because the work is staged, staff can keep working
        throughout. See our{" "}
        <Link
          href="/services/upgrades-and-migration"
          className={styles.inlineLink}
        >
          upgrades and migration service
        </Link>{" "}
        for how we approach it.
      </>
    ),
  },
];

const schema = {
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
      inLanguage: "en-AU",
      datePublished: DATE_PUBLISHED,
      dateModified: DATE_MODIFIED,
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
      mainEntityOfPage: { "@id": `${PAGE_URL}#webpage` },
      headline: PAGE_HEADLINE,
      alternativeHeadline:
        "Why Dropbox Fails with Access Databases: Better Cloud Solutions",
      description: PAGE_DESCRIPTION,
      image: `${SITE_URL}${HERO_IMAGE_PATH}`,
      author: { "@type": "Person", name: AUTHOR_NAME },
      publisher: { "@id": `${SITE_URL}#organization` },
      datePublished: DATE_PUBLISHED,
      dateModified: DATE_MODIFIED,
      articleSection: "Access Database Management",
      keywords: "access database dropbox problems",
      wordCount: WORD_COUNT,
      timeRequired: `PT${READING_MINUTES}M`,
      inLanguage: "en-AU",
    },
  ],
};

const Section = ({ id, title, accent, children }) => (
  <section id={id} className={styles.section} aria-labelledby={`${id}-heading`}>
    <h2 id={`${id}-heading`}>
      {title} <span className={styles.accent}>{accent}</span>
    </h2>
    {children}
  </section>
);

const Callout = ({ Icon, label, children }) => (
  <div className={styles.callout}>
    <svg
      className={styles.calloutRings}
      viewBox="0 0 150 150"
      aria-hidden="true"
      focusable="false"
    >
      <circle
        cx="75"
        cy="75"
        r="28"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle
        cx="75"
        cy="75"
        r="48"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle
        cx="75"
        cy="75"
        r="68"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
    <span className={styles.calloutIcon}>
      <Icon />
    </span>
    <div className={styles.calloutBody}>
      <p className={styles.calloutLabel}>{label}</p>
      <p className={styles.calloutText}>{children}</p>
    </div>
  </div>
);

const Diagram = ({ caption, children }) => (
  <figure className={styles.figure}>
    <div className={styles.diagram}>
      <div className={styles.diagramScroll}>
        <div className={styles.diagramInner}>{children}</div>
      </div>
    </div>
    <p className={styles.caption}>{caption}</p>
  </figure>
);

const ProTip = ({ children }) => (
  <p className={styles.proTip}>
    <span className={styles.proTipLabel}>Pro tip</span>
    <span>{children}</span>
  </p>
);

export default function DropboxAccessBlogPost() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <div className={styles.page}>
        <section className={styles.hero} aria-labelledby="dbx-title">
          <div className={styles.heroInner}>
            <div>
              <h1 id="dbx-title" className={styles.title}>
                Why Dropbox + Access Is a Disaster Waiting to Happen{" "}
                <span className={styles.accent}>(and What to Do Instead)</span>
              </h1>
              <p className={styles.lede}>
                Keeping a Microsoft Access database in Dropbox, OneDrive or any
                file-syncing folder feels like the easy way to share it. It
                usually works at the start. Then the error messages, “conflicted
                copies” and corrupt files begin. Here’s why it fails and what to
                do instead.
              </p>
              <div className={styles.authorRow}>
                <span className={styles.avatar} aria-hidden="true">
                  <Image src={scott} alt={AUTHOR_NAME} width={38} height={38} />
                </span>
                <div className={styles.authorMeta}>
                  <p className={styles.authorName}>By {AUTHOR_NAME}</p>
                  <p className={styles.authorSub}>
                    Updated{" "}
                    <time dateTime={DATE_MODIFIED}>
                      {formatDate(DATE_MODIFIED)}
                    </time>{" "}
                    · {READING_TIME}
                  </p>
                </div>
              </div>
            </div>
            <div className={styles.heroArt}>
              <HeroSvg flowClass={styles.flow} liveClass={styles.live} />
            </div>
          </div>
        </section>

        <div className={styles.glance}>
          {GLANCE.map((g) => (
            <div key={g.label} className={styles.glanceCard}>
              <p className={styles.glanceValue}>{g.value}</p>
              <p className={styles.glanceLabel}>{g.label}</p>
              <p className={styles.glanceText}>{g.text}</p>
            </div>
          ))}
        </div>

        <div className={styles.layout}>
          <nav className={styles.toc} aria-label="Contents">
            <p className={styles.tocTitle}>In this article</p>
            <ul>
              {TOC.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} className={styles.tocLink}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <article className={styles.article}>
            <Section id="intro" title="Does Access work" accent="in Dropbox?">
              <p>
                If your business uses Microsoft Access and you’ve been storing
                the database in Dropbox, OneDrive or any other file-syncing
                service, you’re not alone. Plenty of Aussie SMEs take this
                approach because it seems like the simplest way to let multiple
                staff access the same information.
              </p>
              <p>
                And to be fair… it usually works <em>at the start</em>.
              </p>
              <p>But then the problems soon begin.</p>
              <p>
                If your team is seeing random error messages, slow performance,
                corrupted files, or “conflicted copies” appearing out of
                nowhere, there’s a good chance your Access database is on the
                edge of breaking (or already has). This article explains why
                Access and Dropbox simply don’t mix and what alternatives
                actually work.
              </p>
              <Callout Icon={InfoIcon} label="The short answer">
                Sync tools copy whole files after the fact. Access needs to lock
                and write to one shared file in real time. Those two ideas can’t
                coexist once more than one person is working. The fix is rarely
                a rebuild: move the data to a proper database and keep the
                Access screens your team already know.
              </Callout>
              <p>
                We’ve used Dropbox as the example throughout, but the same
                reasoning applies to OneDrive, Google Drive, iCloud Drive and
                any other tool that syncs a folder between computers.
              </p>
            </Section>

            <Section
              id="why"
              title="Why Businesses Put Access Databases"
              accent="in Dropbox in the First Place"
            >
              <p>The appeal is obvious…</p>
              <div className={styles.reasonGrid}>
                {REASONS.map(({ Icon, title, text }) => (
                  <div key={title} className={styles.reasonCard}>
                    <span className={styles.badge}>
                      <Icon />
                    </span>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                ))}
              </div>
              <p>
                The idea is good… simple shared access, but the underlying
                technology just isn’t built for it.
              </p>
              <p>
                It’s rarely a bad decision at the time. A database usually
                starts as one person’s tool and quietly becomes the thing the
                business runs on. By the time the team has grown to five or ten
                people, nobody has stopped to ask whether the way the file is
                shared still fits.
              </p>
            </Section>

            <Section id="technical" title="The Technical" accent="Problem">
              <p>
                There are four separate ways this goes wrong. Any one of them
                can damage your file, and together they make damage likely over
                time.
              </p>
              <div className={styles.problemList}>
                <div className={styles.problem}>
                  <span className={styles.badge}>
                    <FileIcon />
                  </span>
                  <div>
                    <h3>Access Uses a Single Shared File</h3>
                    <p>
                      Your entire database lives inside one <em>.accdb</em>{" "}
                      file. When anyone opens it, Access writes directly to that
                      shared file. This means if two people write at once, you
                      get conflicts. If someone loses internet, you get
                      corruption. If Dropbox tries to sync mid-edit, you get
                      corruption. Access is fundamentally <em>not designed</em>{" "}
                      for syncing across the internet.
                    </p>
                  </div>
                </div>
                <div className={styles.problem}>
                  <span className={styles.badge}>
                    <CloudIcon />
                  </span>
                  <div>
                    <h3>Dropbox Is a File-Syncing Tool, NOT a Database Host</h3>
                    <p>
                      Dropbox works by storing a copy of the file on each user’s
                      computer and syncing changes after they happen. This is
                      perfect for{" "}
                      <Link
                        href="/services/microsoft-word"
                        className={styles.inlineLink}
                      >
                        Word
                      </Link>{" "}
                      and{" "}
                      <Link
                        href="/services/microsoft-excel"
                        className={styles.inlineLink}
                      >
                        Excel
                      </Link>
                      , but it’s catastrophic for Access.
                    </p>
                    <p>
                      When two people make changes, Dropbox can’t merge them.
                      Instead, it creates “conflicted copy” versions. Access
                      tries to write two different things at once, data becomes
                      out of sync, and the file becomes corrupt. Once corruption
                      creeps in, it gets worse and more frequent.
                    </p>
                  </div>
                </div>
                <div className={styles.problem}>
                  <span className={styles.badge}>
                    <LockIcon />
                  </span>
                  <div>
                    <h3>Access Lock Files Don’t Sync Properly</h3>
                    <p>
                      Access relies on a tiny temporary file (<em>.laccdb</em>)
                      to manage who is editing what. Dropbox often ignores it,
                      syncs it too late, or syncs multiple versions. This means
                      Access can no longer prevent two people from overwriting
                      each other’s edits.
                    </p>
                  </div>
                </div>
                <div className={styles.problem}>
                  <span className={styles.badge}>
                    <LayersIcon />
                  </span>
                  <div>
                    <h3>Each User Ends Up With a Slightly Different Version</h3>
                    <p>
                      Because Dropbox stores local copies, you actually end up
                      with different users seeing different data, different
                      “current” versions, and changes applying to old versions
                      instead of the newest one. This leads to missing records,
                      duplicate records, reports that make no sense, and staff
                      blaming each other for mistakes they didn’t make.
                    </p>
                  </div>
                </div>
              </div>

              <div className={styles.pullQuote}>
                <span className={styles.pullQuoteIcon}>
                  <QuoteIcon />
                </span>
                <p>
                  “Once corruption creeps in, it gets worse and more frequent.
                  The file becomes increasingly unstable with each sync
                  conflict.”
                </p>
              </div>

              <h3>What a sync clash looks like</h3>
              <p>
                Here’s one ordinary morning. Nobody does anything wrong, and the
                file still ends up with a conflicted copy.
              </p>
              <Diagram caption="Two people, one synced Access file: how a conflicted copy appears.">
                <ConflictSvg />
              </Diagram>
              <p>
                The damage often stays hidden. Access can frequently open a file
                that has been partly overwritten, so the first sign may be a
                missing record or a “needs to be repaired” prompt weeks later,
                long after the clash that caused it.
              </p>
            </Section>

            <Section
              id="can-cant"
              title="What you can and can’t do"
              accent="with Access in Dropbox"
            >
              <p>
                Not every use is equally risky. Here’s where the line sits
                between “lower risk” and “asking for trouble”.
              </p>
              <div className={styles.panelPair}>
                <div className={styles.panel}>
                  <div className={styles.panelHead}>
                    <span className={styles.panelChip}>
                      <ShieldIcon />
                    </span>
                    <h3>Lower risk (still not ideal)</h3>
                  </div>
                  <ul className={styles.panelList}>
                    <li>
                      One person, one computer, using the file on their own.
                    </li>
                    <li>
                      Dropbox as a backup copy of a closed file, copied in when
                      nobody is using it.
                    </li>
                    <li>
                      Exported reports or PDFs for people who only need to read
                      results.
                    </li>
                    <li>
                      A split database where the data back end lives on a proper
                      server, not in the sync folder.
                    </li>
                  </ul>
                </div>
                <div className={`${styles.panel} ${styles.panelRisk}`}>
                  <div className={styles.panelHead}>
                    <span
                      className={`${styles.panelChip} ${styles.panelChipRisk}`}
                    >
                      <AlertIcon />
                    </span>
                    <h3>Asking for trouble</h3>
                  </div>
                  <ul className={styles.panelList}>
                    <li>
                      Two or more people opening the same .accdb file at once.
                    </li>
                    <li>
                      Working over a patchy connection, or on a laptop that
                      sleeps mid-edit.
                    </li>
                    <li>
                      Leaving Access open while sync runs in the background.
                    </li>
                    <li>Merging “conflicted copy” files by hand.</li>
                    <li>
                      A file creeping towards the 2 GB limit (see our guide to
                      the{" "}
                      <a
                        href="https://www.accessexperts.com.au/blog/2gb-access-database-limit"
                        className={styles.inlineLink}
                      >
                        2 GB Access database limit
                      </a>
                      ).
                    </li>
                  </ul>
                </div>
              </div>
            </Section>

            <Section
              id="red-flags"
              title="Common Red Flags"
              accent="You’re on the Brink of a Failure"
            >
              <p>
                If you’re seeing “The database needs to be repaired” messages,
                your Access file is at risk. Here’s a quick checklist. Tick off
                how many apply to you.
              </p>
              <ul className={styles.checkGrid}>
                {RED_FLAGS.map((flag) => (
                  <li key={flag} className={styles.checkItem}>
                    <span className={styles.checkIcon}>
                      <FlagIcon />
                    </span>
                    <span>{flag}</span>
                  </li>
                ))}
              </ul>
              <Callout Icon={AlertIcon} label="How many did you tick?">
                One or two is a prompt to start planning. Three or more suggests
                the file is already unstable. The fact that you’re regularly
                compacting and repairing is itself a warning sign. Make a clean
                copy now and get advice before the next crash.
              </Callout>
              <p>
                Slow performance for remote staff is a common early signal. If
                that’s your main symptom, our guide to{" "}
                <a
                  href="https://www.accessexperts.com.au/blog/access-database-slow-performance"
                  className={styles.inlineLink}
                >
                  slow Access database performance
                </a>{" "}
                covers the other causes to rule out.
              </p>
            </Section>

            <Section
              id="good-news"
              title="The Good News…"
              accent="You Don’t Need to Throw Access Away"
            >
              <p>
                Many businesses think the solution is a complete rebuild. That’s
                not true. You can keep everything your staff are familiar with…
                The forms, buttons, layout, and workflows. Just simply upgrade
                the <em>back end</em>.
              </p>
              <p>
                An Access database has two halves: the screens people use (the
                front end) and the tables that hold the data (the back end). A
                synced file mixes both in one place. Splitting them lets each
                half do what it’s good at.
              </p>
              <Diagram caption="Each person keeps their own Access front end, linked to one shared database.">
                <SplitSvg />
              </Diagram>
              <div className={styles.panelPair}>
                <div className={styles.panel}>
                  <div className={styles.panelHead}>
                    <span className={styles.panelChip}>
                      <CheckCircleIcon />
                    </span>
                    <h3>Stays the same</h3>
                  </div>
                  <ul className={styles.panelList}>
                    <li>Forms, buttons and layout</li>
                    <li>Reports and queries</li>
                    <li>The workflows your team has learned</li>
                  </ul>
                </div>
                <div className={styles.panel}>
                  <div className={styles.panelHead}>
                    <span className={styles.panelChip}>
                      <DatabaseIcon />
                    </span>
                    <h3>Changes underneath</h3>
                  </div>
                  <ul className={styles.panelList}>
                    <li>Where the tables live</li>
                    <li>How locking works between users</li>
                    <li>How backups and remote access are handled</li>
                  </ul>
                </div>
              </div>
            </Section>

            <Section
              id="alternatives"
              title="Better Alternatives"
              accent="(That Actually Work)"
            >
              <p>
                Which back end suits you depends on how many people use the
                database, where they work and how complex the data is. This flow
                gives you a starting point.
              </p>
              <Diagram caption="A starting point only. Your data size, users and security needs may change the answer.">
                <DecisionSvg />
              </Diagram>

              <div className={styles.methodGrid}>
                <div className={`${styles.methodCard} ${styles.methodFeature}`}>
                  <span className={styles.methodTag}>
                    Our usual first choice
                  </span>
                  <h3>Move the Backend to SQL Server or SQL Express</h3>
                  <p>
                    This is the best low-cost, high-reliability option. Data is
                    stored in a real database server while Access becomes the
                    front-end only. Multi-users are fully supported, there’s no
                    corruption, and it’s heaps faster. Windows security works
                    properly, and SQL Express is even free, so this is often
                    cheaper than people expect.
                  </p>
                  <p>
                    SQL Express has size and resource limits, so check them
                    against your data before you commit. See our{" "}
                    <Link
                      href="/services/sql-server-and-access-integration"
                      className={styles.methodLink}
                    >
                      SQL Server and Access integration
                    </Link>{" "}
                    service.
                  </p>
                </div>

                <div className={styles.methodCard}>
                  <span className={styles.methodTag}>For anywhere access</span>
                  <h3>Move to Azure SQL for Cloud Access</h3>
                  <p>
                    If you want true “anywhere” access without VPN headaches,
                    Azure SQL is your answer. It’s a fully managed cloud
                    database that’s secure, backed up, and always-on. It’s great
                    for teams across multiple locations and works with Access,
                    PowerApps, Power BI, and modern apps. This is the modern
                    replacement for the “Access file on a server” model.
                  </p>
                  <p>
                    Read more about{" "}
                    <Link
                      href="/services/cloud-based-solutions-with-azure"
                      className={styles.inlineLink}
                    >
                      cloud-based solutions with Azure
                    </Link>
                    .
                  </p>
                </div>

                <div className={styles.methodCard}>
                  <span className={styles.methodTag}>For light systems</span>
                  <h3>Use Dataverse or SharePoint for Lightweight Scenarios</h3>
                  <p>
                    For very simple systems or small tables, Microsoft’s cloud
                    platforms work well. They integrate seamlessly with
                    Microsoft 365, provide an easy future path to{" "}
                    <Link
                      href="/services/microsoft-power-platform/power-apps"
                      className={styles.inlineLink}
                    >
                      Power Apps
                    </Link>
                    , and are good for basic apps and lists. Larger or more
                    complex data can hit service limits, so check those first,
                    and see our notes on{" "}
                    <Link
                      href="/blog/sharepoint-lists"
                      className={styles.inlineLink}
                    >
                      SharePoint lists
                    </Link>
                    .
                  </p>
                </div>

                <div className={styles.methodCard}>
                  <span className={styles.methodTag}>Stopgap</span>
                  <h3>Split Access on a shared file server</h3>
                  <p>
                    For a small office-based team on the same network, a split
                    Access database (a front end per user, a back end on a file
                    server) is a legitimate step up from syncing. It’s still
                    file-based, so it’s weaker over Wi-Fi or remote links and
                    isn’t a good fit for remote staff.
                  </p>
                </div>

                <div className={styles.methodCard}>
                  <span className={styles.methodTag}>
                    Works, with trade-offs
                  </span>
                  <h3>Host Access on a remote desktop</h3>
                  <p>
                    Putting Access on a remote desktop server means everyone
                    works in one place. It needs a server and the right
                    licensing, and it moves the problem rather than solving it,
                    so it’s best seen as a bridge to a real back end.
                  </p>
                </div>
              </div>

              <h3>How the options compare</h3>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th scope="col">Option</th>
                      <th scope="col">Several users at once</th>
                      <th scope="col">Corruption risk</th>
                      <th scope="col">Remote access</th>
                      <th scope="col">Effort to set up</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARE.map((row) => (
                      <tr
                        key={row.option}
                        className={row.best ? styles.tableBest : undefined}
                      >
                        <th scope="row">{row.option}</th>
                        <td>{row.multi}</td>
                        <td>{row.risk}</td>
                        <td>{row.remote}</td>
                        <td>{row.effort}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className={styles.caption}>
                Indicative only. Highlighted rows are the options we recommend
                most often. For more on the cloud side, see{" "}
                <a
                  href="https://www.accessexperts.com.au/blog/your-access-database-needs-a-cloud-strategy"
                  className={styles.inlineLink}
                >
                  your Access database needs a cloud strategy
                </a>
                .
              </p>
            </Section>

            <Section id="migrate" title="Migrate" accent="in Stages">
              <p>
                A smart migration path usually keeps your Access front-end while
                moving data to SQL Server or Azure SQL. You can then enhance
                features step-by-step and eventually replace components only if
                needed. This avoids downtime and lets the business adapt at a
                comfortable pace.
              </p>
              <ol className={styles.timeline}>
                {STAGES.map((stage, i) => (
                  <li key={stage.title} className={styles.timelineItem}>
                    <span className={styles.timelineNum}>{i + 1}</span>
                    <h3>{stage.title}</h3>
                    <p>{stage.text}</p>
                    <ProTip>{stage.tip}</ProTip>
                  </li>
                ))}
              </ol>
            </Section>

            <Section
              id="interim"
              title="If you can’t move yet,"
              accent="reduce the risk today"
            >
              <p>
                Sometimes budget or timing means the move has to wait. These
                habits reduce the risk while you plan. They don’t remove it.
              </p>
              <div className={styles.walkGrid}>
                {WALKTHROUGHS.map(({ Icon, title, steps }) => (
                  <div key={title} className={styles.walkCard}>
                    <div className={styles.walkHead}>
                      <span className={styles.panelChip}>
                        <Icon />
                      </span>
                      <h3>{title}</h3>
                    </div>
                    <ol className={styles.walkSteps}>
                      {steps.map((step, i) => (
                        <li key={step}>
                          <span className={styles.walkNum}>{i + 1}</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            </Section>

            <Section
              id="mistakes"
              title="Common mistakes"
              accent="when fixing a synced Access database"
            >
              <p>
                These are the five we see most often. Each one feels sensible at
                the time and makes the underlying problem harder to fix.
              </p>
              <div className={styles.mistakeGrid}>
                {MISTAKES.map(({ Sketch, title, fix }, i) => (
                  <div key={title} className={styles.mistakeCard}>
                    <span className={styles.mistakeNum} aria-hidden="true">
                      {i + 1}
                    </span>
                    <h3>{title}</h3>
                    <div className={styles.sketch}>
                      <Sketch />
                    </div>
                    <span className={styles.insteadPill}>Instead</span>
                    <p>{fix}</p>
                  </div>
                ))}
              </div>

              <h3>Before you move the back end</h3>
              <ul className={styles.checkGrid}>
                {CHECKLIST.map((item) => (
                  <li key={item} className={styles.checkItem}>
                    <span className={styles.checkIcon}>
                      <CheckCircleIcon />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Section>

            <section
              id="help"
              className={styles.section}
              aria-labelledby="help-heading"
            >
              <div className={styles.ctaBand}>
                <h2 id="help-heading">
                  How We Can <span className={styles.accent}>Help</span>
                </h2>
                <p>
                  We regularly assist businesses using Access in old, fragile
                  setups, especially those stored in Dropbox, OneDrive or remote
                  desktop environments. We can help with{" "}
                  <Link
                    href="/services/sql-server-and-access-integration"
                    className={styles.ctaLink}
                  >
                    moving Access backends safely to SQL Server or the cloud
                  </Link>
                  , fixing or repairing corrupt Access databases, improving
                  speed and stability, migrating to Azure or{" "}
                  <Link
                    href="/services/microsoft-power-platform"
                    className={styles.ctaLink}
                  >
                    Power Platform
                  </Link>
                  , providing a future roadmap, and ongoing support and
                  maintenance.
                </p>
                <ul className={styles.ctaChips}>
                  {HELP_ITEMS.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className={styles.ctaActions}>
                  <Link href="#contact" className="btn">
                    Talk to us about your Access database
                  </Link>
                  <Link
                    href="/services/upgrades-and-migration"
                    className={styles.ctaSecondary}
                  >
                    Upgrades and migration <ArrowIcon />
                  </Link>
                </div>
              </div>
            </section>

            <Section id="faq" title="Frequently asked" accent="questions">
              <div className={styles.faqList}>
                {FAQS.map(({ q, a }) => (
                  <details key={q} className={styles.faqItem}>
                    <summary>
                      {q}
                      <span className={styles.faqIcon}>
                        <PlusIcon />
                      </span>
                    </summary>
                    <div className={styles.faqAnswer}>
                      <p>{a}</p>
                    </div>
                  </details>
                ))}
              </div>
            </Section>

            <Section
              id="conclusion"
              title="Don’t wait for"
              accent="a catastrophic failure"
            >
              <p>
                Access and Dropbox look like a neat pairing and behave like a
                slow-moving accident. The good news is that the fix is usually
                an upgrade, not a rebuild: the same forms and workflows on a
                back end built to be shared. The earlier you move, the more of
                your data and your team’s goodwill you keep.
              </p>
              <div className={styles.closingQuote}>
                <p>
                  Don’t wait for a catastrophic failure. If you’re seeing
                  warning signs, it’s time to upgrade your backend before you
                  lose critical data.
                </p>
              </div>
              <div className={styles.authorBox}>
                <span
                  className={`${styles.avatar} ${styles.avatarLarge}`}
                  aria-hidden="true"
                >
                  <Image src={scott} alt={AUTHOR_NAME} width={56} height={56} />
                </span>
                <div>
                  <h3>About the Author</h3>
                  <p>
                    {AUTHOR_NAME} founded Office Experts Group in 2000, an
                    Australian Microsoft consultancy that helps businesses get
                    more from Microsoft solutions, including Access, Excel, Word
                    and the Power Platform. Learn more about our{" "}
                    <Link href="/about-us" className={styles.inlineLink}>
                      team
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </Section>

            <Section id="related" title="Related" accent="reading">
              <ul className={styles.relatedGrid}>
                {RELATED.map((r) => (
                  <li key={r.href}>
                    <div className={styles.relatedCard}>
                      <p className={styles.relatedTag}>{r.tag}</p>
                      <h3>{r.title}</h3>
                      <p>{r.text}</p>
                      <Link href={r.href} className={styles.relatedLink}>
                        {r.linkText} <ArrowIcon />
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            </Section>
          </article>
        </div>
      </div>

      <Contact />
    </>
  );
}
