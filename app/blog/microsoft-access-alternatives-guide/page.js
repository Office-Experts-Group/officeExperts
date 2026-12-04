// /app/blog/microsoft-access-alternatives-guide/page.js
// Keep PAGE_URL, PAGE_TITLE and PAGE_DESCRIPTION in sync with the constants in layout.js.

import Image from "next/image";
import Link from "next/link";
import Contact from "@/components/Contact";
import { generateOrganizationSchema } from "@/utils/schemaGenerators";
import dan from "@/public/team/dan.webp";
import styles from "@/styles/microsoftAccessAlternativesGuideBlog.module.scss";

import HeroSvg from "./(svgs)/HeroSvg";
import SplitAnatomySvg from "./(svgs)/SplitAnatomySvg";
import DecisionSvg from "./(svgs)/DecisionSvg";
import {
  SketchRush,
  SketchTraining,
  SketchData,
  SketchTech,
  SketchBuffer,
} from "./(svgs)/MistakeSketches";
import {
  IconGauge,
  IconUsers,
  IconCloud,
  IconLayers,
  IconDatabase,
  IconShield,
  IconWindow,
  IconWrench,
  IconInfo,
  IconBulb,
  IconCheck,
  IconPlus,
  IconMinus,
  IconArrow,
  IconChevron,
  IconApps,
  IconCode,
  IconBolt,
  IconBranch,
  IconClock,
  IconSearch,
  IconClipboard,
} from "./(svgs)/Icons";

const SITE_URL = "https://www.officeexperts.com.au";
const PAGE_URL = `${SITE_URL}/blog/microsoft-access-alternatives-guide`;
const PAGE_TITLE = "Microsoft Access Alternatives 2026 | Office Experts";
const PAGE_DESCRIPTION =
  "Compare Microsoft Access alternatives, from an Azure SQL back-end to Power Apps, and see when keeping your Access front-end is the smarter move.";
const PAGE_HEADLINE =
  "Microsoft Access Alternatives 2026: Choosing the Right Database Solution";
const BREADCRUMB_NAME = "Microsoft Access Alternatives Guide";
const AUTHOR_NAME = "Daniel Thomas";
const READING_TIME = 23;
const HERO_IMAGE_PATH = "/logo.png";
const HERO_IMAGE_ALT = "Office Experts logo";
const DATE_PUBLISHED = "2026-01-15T00:00:00+11:00";
const DATE_MODIFIED = "2026-12-03T00:00:00+11:00";

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Australia/Sydney",
  });

/* ------------------------------------------------------------------ */
/* Link helpers: every inline link carries styles.inlineLink           */
/* ------------------------------------------------------------------ */

const L = ({ href, children }) => (
  <Link href={href} className={styles.inlineLink}>
    {children}
  </Link>
);

const Ext = ({ href, children }) => (
  <a
    href={href}
    className={styles.inlineLink}
    target="_blank"
    rel="nofollow noopener noreferrer"
  >
    {children}
  </a>
);

const URL_OPTIMISE =
  "/services/microsoft-access/access-database-optimisation-and-repair";
const URL_SQL =
  "/services/microsoft-access/sql-server-backend-business-solutions";
const URL_AZURE =
  "/services/microsoft-access/access-azure-cloud-based-solutions";
const URL_POWER_BI =
  "/services/microsoft-access/integrate-access-with-power-bi";
const URL_POWER_APPS = "/services/microsoft-power-platform/power-apps";

/* ------------------------------------------------------------------ */
/* Small presentational helpers                                        */
/* ------------------------------------------------------------------ */

function Callout({ Icon, label, children }) {
  return (
    <aside className={styles.callout}>
      <span className={styles.calloutIcon}>
        <Icon />
      </span>
      <div className={styles.calloutBody}>
        <p className={styles.calloutLabel}>{label}</p>
        <p className={styles.calloutText}>{children}</p>
      </div>
    </aside>
  );
}

function ProTip({ children }) {
  return (
    <p className={styles.proTip}>
      <span className={styles.proTipIcon}>
        <IconBulb />
      </span>
      <span>
        <strong>Pro tip:</strong> {children}
      </span>
    </p>
  );
}

function Diagram({ children, caption }) {
  return (
    <figure className={styles.figure}>
      <div className={styles.diagram}>
        <div className={styles.diagramScroll}>
          <div className={styles.diagramInner}>{children}</div>
        </div>
      </div>
      <figcaption className={styles.figCaption}>{caption}</figcaption>
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

const TOC = [
  ["start", "Before you jump ship"],
  ["is-access-the-problem", "Is Access the problem?"],
  ["modernise", "Replace or modernise?"],
  ["remote-access", "Working remotely"],
  ["migration-motivation", "Your situation"],
  ["real-alternatives", "The alternatives"],
  ["decision-framework", "Decision framework"],
  ["common-mistakes", "Mistakes to avoid"],
  ["help", "Get a second opinion"],
  ["faq", "FAQs"],
  ["conclusion", "The bottom line"],
  ["related", "Related reading"],
];

const GLANCE = [
  {
    value: "2 GB",
    label: "Access file size limit",
    text: "The ceiling for a single Access file. Moving the data to SQL Server or Azure SQL removes it.",
  },
  {
    value: "10–15",
    label: "Comfortable concurrent users",
    text: "What a well-split Access database can usually handle before it needs a bigger back-end.",
  },
  {
    value: "5",
    label: "Alternatives compared",
    text: "From an Azure SQL back-end to a full custom rebuild, with an honest view of each.",
  },
];

const PROBLEMS = [
  {
    id: "problem-slow",
    Icon: IconGauge,
    title: "“Access is too slow”",
    body: (
      <>
        <p>
          If your Access database crawls along like an old dial-up modem, the
          issue is most likely poor database design. Unindexed tables,
          inefficient queries and files bloated by years of accumulated data are
          the usual culprits.
        </p>
      </>
    ),
    solution: (
      <>
        Database optimisation can restore performance dramatically. We’ve seen
        databases that took 30 seconds to load a form come down to under 2
        seconds through proper indexing and query optimisation. Before
        committing to a migration, find out whether{" "}
        <L href={URL_OPTIMISE}>professional optimisation</L> could solve the
        problem. It often can.
      </>
    ),
  },
  {
    id: "problem-users",
    Icon: IconUsers,
    title: "“Access can’t handle multiple users”",
    body: (
      <>
        <p>
          This one catches a lot of people out. Access <em>is</em> perfectly
          capable of handling 10–15 concurrent users with a proper
          front-end/back-end split and sensible network configuration. If you’re
          hitting conflicts with fewer users than that, the problem is almost
          certainly your database architecture, not Access itself.
        </p>
      </>
    ),
    solution: (
      <>
        A{" "}
        <L href={URL_SQL}>
          SQL Server back-end with your existing Access front-end
        </L>{" "}
        can support far greater numbers of concurrent users whilst keeping the
        interface your team already knows. It’s a much smaller project than a
        complete rebuild, and your staff won’t need retraining.
      </>
    ),
  },
  {
    id: "problem-remote",
    Icon: IconCloud,
    title: "“We can’t access it remotely”",
    body: (
      <>
        <p>
          True, you can’t simply open an Access database over the internet like
          a web app. But that doesn’t mean you need to rebuild everything from
          scratch. The most effective answer for most businesses is moving the{" "}
          <em>back-end data</em> to{" "}
          <L href={URL_AZURE}>Azure SQL in the cloud</L>, whilst keeping your
          familiar Access front-end exactly as it is. Your data lives securely
          in the cloud, and your staff keep using the same forms and reports
          they already know.
        </p>
        <p>
          Azure Virtual Desktop and Terminal Server are also worth knowing
          about. They can be fast, especially when the database and the virtual
          machine are hosted on the same Azure server, because there is very
          little distance between the two. They do come with their own hosting
          to look after, so weigh them against the Azure SQL approach before
          committing.
        </p>
      </>
    ),
    solution: (
      <>
        <strong>The big bonus:</strong> once your data is in the cloud on Azure
        SQL, you’re not locked into Access forever. You can layer on{" "}
        <L href={URL_POWER_APPS}>Power Apps</L>, build web interfaces, create
        mobile apps or connect Power BI dashboards, all talking to the same
        database. It’s a genuine modernisation pathway, not a band-aid.
      </>
    ),
  },
  {
    id: "problem-modern",
    Icon: IconLayers,
    title: "“Access isn’t modern”",
    body: (
      <>
        <p>
          The interface might look dated, but Access 2021 and Microsoft 365
          versions integrate well with modern tools. You can connect Access to
          Power BI for dashboards, Azure for cloud data storage and SharePoint
          for collaboration.
        </p>
      </>
    ),
    solution: (
      <>
        Modern integration rather than replacement. Keep your robust database
        engine whilst adding contemporary reporting and collaboration through{" "}
        <L href={URL_POWER_BI}>Power BI integration</L>.
      </>
    ),
  },
];

const KEEPS = [
  "Your forms and reports, exactly as staff know them",
  "VBA code and the business rules built into it",
  "Most of your saved queries and macros",
  "Your team’s habits, which is the hardest thing to rebuild",
];

const CHANGES = [
  "Where the data lives: a server or the cloud, not a shared drive",
  "How many people can work at once without conflicts",
  "How you reach it remotely, through Azure rather than a VPN to a file share",
  "What you can plug in later: Power Apps, Power BI and web interfaces",
];

const GENUINE_REASONS = [
  {
    Icon: IconShield,
    title: "IT department mandate",
    text: "Compliance requirements, security policies or strategic decisions may force the issue regardless of Access’s technical capabilities. Ask what the mandate actually requires first: it is often about where the data lives, which an Azure SQL back-end addresses.",
  },
  {
    Icon: IconUsers,
    title: "Scalability beyond 20+ concurrent users",
    text: "Upgrading the back-end to SQL Server, either on-premises or in Azure, overcomes this limitation whilst preserving your Access front-end.",
  },
  {
    Icon: IconGauge,
    title: "Complex reporting and analytics needs",
    text: (
      <>
        If you need real-time dashboards and advanced analytics, connecting your
        database to <L href={URL_POWER_BI}>Power BI</L> is often the answer. Not
        a full migration.
      </>
    ),
  },
  {
    Icon: IconBranch,
    title: "Integration with enterprise systems",
    text: "Connecting Access to ERP, CRM or other enterprise applications becomes significantly simpler once your data is hosted in Azure SQL.",
  },
];

const SITUATIONS = [
  {
    Icon: IconDatabase,
    title: "“We’ve outgrown Access”",
    symptoms: [
      <>
        Regularly hitting the{" "}
        <Ext href="https://support.microsoft.com/en-us/office/access-specifications-0cf3c66f-9cf2-4e32-9568-98c1025bb47c">
          2 GB database limit
        </Ext>
      </>,
      "20+ users need concurrent access",
      "Staff need mobile or web access",
      "Performance degrading despite optimisation",
    ],
    best: (
      <>
        <strong>Best starting point:</strong> Azure SQL (cloud) or SQL Server
        (on-premises) as the back-end, keeping your Access front-end. This
        resolves most “outgrown” issues without a full rebuild, and you can add
        web interfaces or Power Apps later if you need them.{" "}
        <L href="/blog/2gb-access-database-limit">
          Read more on the 2GB limit and your options.
        </L>
      </>
    ),
  },
  {
    Icon: IconShield,
    title: "“IT says we must”",
    symptoms: [
      "Corporate policy requiring cloud-only solutions",
      "Security or compliance requirements",
      "Strategic decision to eliminate desktop databases",
      "Microsoft 365 migration removing desktop apps",
    ],
    best: (
      <>
        <strong>Best alternatives:</strong> Azure SQL Database, Power Apps with
        Dataverse, or cloud-hosted Access as an interim step. An Azure SQL
        back-end often satisfies a “data in the cloud” policy while the Access
        front-end carries on.
      </>
    ),
  },
  {
    Icon: IconWindow,
    title: "“We want something more modern”",
    symptoms: [
      "Desire for a better user interface",
      "Modern integration needs (Slack, Teams, mobile apps)",
      "Need for better reporting and dashboards",
      "Seeking an improved user experience",
    ],
    best: (
      <>
        <strong>Best alternatives:</strong> Power Platform, a modern web
        application, or Access with Power BI integration for reporting. Often a
        modern reporting layer on the same data is all that’s needed.
      </>
    ),
  },
  {
    Icon: IconWrench,
    title: "“Access keeps breaking”",
    symptoms: [
      "Frequent database corruption",
      "Performance problems",
      "Multi-user conflicts",
      "Data integrity issues",
    ],
    best: (
      <>
        <strong>Reality check:</strong> this is almost always a setup or design
        problem, <em>not</em> an Access problem. Start with{" "}
        <L href={URL_OPTIMISE}>a professional database assessment</L> to find
        the root cause before committing to migration. It frequently prevents
        far bigger decisions down the track.
      </>
    ),
  },
];

const GLOSSARY = [
  [
    "Front-end",
    "The part of your Access database people actually use: the forms, reports and buttons.",
  ],
  [
    "Back-end",
    "The part that stores the data, meaning the tables. In a split database it can live somewhere different from the front-end.",
  ],
  [
    "Linked table",
    "A shortcut inside Access that points to a table stored elsewhere, such as SQL Server, so the front-end can read and write it.",
  ],
  [
    "Azure SQL",
    "Microsoft’s cloud version of SQL Server. Microsoft looks after the hosting, and you control who can reach your data.",
  ],
  [
    "Dataverse",
    "The data store behind Power Apps. It also lives in Microsoft’s cloud, with its own tables, security and limits.",
  ],
  [
    "Concurrent users",
    "People using the database at the same moment, not the total number of staff who have access to it.",
  ],
];

const REMOTE_ROWS = [
  [
    "Azure SQL back-end, Access on each PC",
    "The data sits in Azure SQL. Each person runs Access on their own computer and links to it over the internet.",
    "Keeps the familiar front-end, protects the data in the cloud, and opens the door to Power Apps and Power BI.",
    "Remote users need a reliable connection, and some forms or queries may need tuning to stay quick.",
  ],
  [
    "Azure Virtual Desktop",
    "Staff sign in to a Windows desktop hosted in Azure that has Access installed.",
    "Can be very fast when the database and the virtual machine sit on the same Azure server. The front-end stays in one controlled place.",
    "A hosted desktop service to set up and look after, and people work inside a remote session.",
  ],
  [
    "Terminal Server (Remote Desktop Services)",
    "The same idea, on a server you run yourself, on-premises or in the cloud.",
    "Familiar to many IT teams, and it suits Access well.",
    "You maintain the server and plan its capacity.",
  ],
  [
    "New front-end on Azure SQL",
    "A Power App or web interface built against the same cloud data.",
    "True browser and mobile access for people who don’t use Windows.",
    "A new interface to build and learn, so it is best added in stages.",
  ],
];

const SQL_STEPS = [
  "Audit the Access file and clean up the data you’re about to move",
  "Create the SQL database and move the tables across",
  "Link the Access front-end to the new tables, then fix any queries and VBA that assumed local data",
  "Pilot with a few users, then switch everyone over",
  "Retire the old shared file and set up backups",
];

const CONSULTANT_QUESTIONS = [
  "Will you check whether the problem is design or configuration before recommending a migration?",
  "Can we keep our existing Access front-end, and what would that look like?",
  "What happens to our VBA code and business rules?",
  "Who owns the code and the database when the project finishes?",
  "What will we need to look after afterwards, and who does it?",
];

const OVERVIEW = [
  [
    "SQL Server or Azure SQL back-end",
    "Yes",
    "Capacity, concurrency and remote access",
    "Minimal",
    "Medium",
  ],
  [
    "Power Platform",
    "No",
    "Mobile and web inside Microsoft 365",
    "Significant",
    "Medium to high",
  ],
  [
    "Custom web application",
    "No",
    "Unique requirements and long-term control",
    "Extensive",
    "High",
  ],
  [
    "SaaS or low-code platform",
    "No",
    "Simple needs and small teams",
    "Moderate",
    "Low to medium",
  ],
  [
    "Open-source database",
    "No",
    "In-house IT and full data control",
    "Moderate to significant",
    "Medium to high",
  ],
];

const OPTIONS = [
  {
    id: "alt-sql-server",
    Icon: IconDatabase,
    featured: true,
    badge: "Our usual recommendation",
    title: "SQL Server back-end with your current Access front-end",
    intro: [
      <>
        This is the most popular modernisation path for Australian businesses,
        and for good reason. You move your data to SQL Server (on-premises or{" "}
        <L href={URL_AZURE}>Azure SQL in the cloud</L>) whilst keeping your
        existing Access forms and reports exactly as they are. Your staff will
        notice that things run better and smoother, but the front-end can look
        identical.
      </>,
      <>
        Once your data is on Azure SQL you also unlock a whole ecosystem of
        modern capabilities: Power Apps for web or mobile access, Power BI for
        real-time dashboards, and custom web interfaces that connect to the same
        database. You don’t have to use any of them immediately, but the option
        is there when you need it.
      </>,
    ],
    lists: [
      {
        heading: "What it is",
        items: [
          "Migrate data tables to SQL Server or Azure SQL Database",
          "Keep Access forms and reports, linked to the SQL back-end",
          <>
            Or rebuild the interface later with .NET, web technologies or{" "}
            <L href={URL_POWER_APPS}>Power Apps</L>
          </>,
          "Retain your business logic and processes",
        ],
      },
      {
        heading: "Best for",
        items: [
          "Businesses already on Windows Server or Azure",
          "Organisations needing 20–100+ concurrent users",
          "Companies with complex business logic built in Access",
          "Teams that want remote access without retraining",
        ],
      },
    ],
    facts: [
      ["Migration complexity", "Medium to high"],
      ["User retraining", "Minimal if you keep the Access front-end"],
      [
        "What it relies on",
        "A SQL Server licence or an Azure subscription, plus someone to look after the database",
      ],
    ],
    pros: [
      "Minimal retraining when you keep the Access front-end",
      "Massive scalability, from gigabytes to terabytes and thousands of users",
      "Enterprise-grade security and backup capabilities",
      "Leverages your existing Access forms and VBA code",
      "Proven, mature technology stack",
      "Opens the door to Power Apps, Power BI and web interfaces later",
    ],
    cons: [
      "SQL Server licensing or an Azure subscription is an ongoing commitment",
      "Needs IT infrastructure or an Azure subscription set up properly",
      "Table structures often need changes, so professional help is usually worthwhile",
      "Ongoing database administration is needed",
      "The Access front-end is still Windows-only",
    ],
    extraHeading: "What the move involves",
    extra: (
      <>
        <ul className={styles.checkGrid}>
          {SQL_STEPS.map((t) => (
            <li key={t}>
              <span className={styles.tickChip}>
                <IconCheck />
              </span>
              <span>{t}</span>
            </li>
          ))}
        </ul>
        <p>
          A few Access features, such as multi-value fields and attachment
          fields, don’t move across cleanly and need to be handled differently.
          A short assessment up front finds these before they turn into
          surprises.
        </p>
      </>
    ),
    tip: "move the tables first, keep a copy of the original file, and pilot with a small group before switching everyone over. Because the front-end only holds links to the data, you can usually re-point it if something needs adjusting.",
    more: <L href={URL_SQL}>Learn more about SQL Server migration →</L>,
  },
  {
    id: "alt-power-platform",
    Icon: IconApps,
    title: "Microsoft Power Platform (Power Apps + Dataverse)",
    intro: [
      <>
        Microsoft’s modern low-code platform, positioned as the “future” of
        Access. <L href={URL_POWER_APPS}>Power Apps</L> provides web and mobile
        interfaces, whilst Dataverse handles data storage in the cloud. Power
        Apps can also sit on top of Azure SQL, a useful middle path if your
        Access data has already moved there. Check the connector and licensing
        requirements for that setup first.
      </>,
    ],
    lists: [
      {
        heading: "What it is",
        items: [
          "Power Apps for creating web and mobile applications",
          "Dataverse for cloud-based data storage",
          "Power Automate for workflow automation",
          "Part of the Microsoft 365 ecosystem",
        ],
      },
      {
        heading: "Best for",
        items: [
          "Organisations already on Microsoft 365",
          "Teams requiring native mobile and web access",
          "Businesses wanting to stay in the Microsoft ecosystem",
          "Business logic that is simple to moderate",
        ],
      },
    ],
    facts: [
      ["Migration complexity", "Medium to high"],
      ["User retraining", "Significant (new interface)"],
      [
        "What it relies on",
        "Per-user Microsoft licensing (check current Microsoft requirements)",
      ],
    ],
    pros: [
      "Native mobile and web applications",
      "Seamless integration with Microsoft 365 (SharePoint, Teams, Outlook)",
      "No server infrastructure needed",
      "Low-code development enables faster changes",
      "Modern UI out of the box",
      "Microsoft support and regular updates",
    ],
    cons: [
      "Per-user Microsoft licensing to plan for",
      "Less flexibility than custom coding",
      "Dataverse has storage and API call limits",
      "Not suited to migrating complex VBA logic",
      "Steeper learning curve than Access",
      "Platform still evolving, so features change frequently",
    ],
    extraHeading: "When it makes sense",
    extra: (
      <>
        <p>
          Power Platform makes most sense when mobile access is critical, your
          business logic is simple to moderate, and you want Microsoft’s support
          and ecosystem integration. Check which Power Apps rights your
          Microsoft 365 plan already includes before assuming anything. They may
          not cover Dataverse or premium connectors.
        </p>
      </>
    ),
    more: (
      <L href="/blog/using-power-platform-with-access-database">
        Learn about Power Platform with Access →
      </L>
    ),
  },
  {
    id: "alt-custom-web",
    Icon: IconCode,
    title: "Custom web application (full rebuild)",
    intro: [
      <>
        A complete rebuild using modern web technologies gives you maximum
        flexibility and control, but it needs a significant investment of time
        and effort.
      </>,
    ],
    lists: [
      {
        heading: "What it is",
        items: [
          "Modern front-end framework (React, Angular, Vue.js)",
          "Backend API (Node.js, .NET Core, Python/Django)",
          "Database (PostgreSQL, MySQL, SQL Server)",
          "Cloud hosting (AWS, Azure, Google Cloud)",
        ],
      },
      {
        heading: "Best for",
        items: [
          "Complex, unique business requirements",
          "Organisations needing complete control and flexibility",
          "Long-term strategic solutions",
          "Companies wanting a modern UX and UI",
        ],
      },
    ],
    facts: [
      ["Migration complexity", "High"],
      ["User retraining", "Extensive"],
      ["What it relies on", "Hosting, plus ongoing maintenance and support"],
    ],
    pros: [
      "Completely tailored to your workflow",
      "Modern, responsive design for any device",
      "True cross-platform web and mobile access",
      "No vendor lock-in, because you own the code",
      "Can scale with the right architecture",
      "Latest technologies and best practices",
    ],
    cons: [
      "A significant upfront investment of time and effort",
      "Long timeline (typically 3–12 months)",
      "Requires ongoing maintenance and support",
      "Complete user retraining",
      "Risk of scope creep and project delays",
      "Needs an experienced development team",
    ],
    tip: "if you’re leaning this way, move the data to Azure SQL first. A custom web app can then be built against the same database in stages, rather than in one big-bang switch-over.",
  },
  {
    id: "alt-saas",
    Icon: IconBolt,
    title: "SaaS and low-code platforms (Airtable, Knack, Caspio)",
    intro: [
      <>
        Cloud-based database platforms give you quick setup and modern
        interfaces without coding, though they may lack the power and
        customisation of other options.
      </>,
    ],
    lists: [
      {
        heading: "Popular options",
        items: [
          <>
            <Ext href="https://www.airtable.com/">Airtable</Ext>: spreadsheet
            and database hybrid with a friendly interface
          </>,
          <>
            <Ext href="https://www.knack.com/">Knack</Ext>: no-code database
            with form builders
          </>,
          <>
            <Ext href="https://www.caspio.com/">Caspio</Ext>: low-code platform
            for business applications
          </>,
          <>
            <Ext href="https://www.zoho.com/creator/">Zoho Creator</Ext>:
            integrated with the Zoho ecosystem
          </>,
          <>
            <Ext href="https://www.quickbase.com/">QuickBase</Ext>:
            enterprise-focused low-code platform
          </>,
        ],
      },
      {
        heading: "Best for",
        items: [
          "Simple to moderate database needs",
          "Small teams (under 20 users)",
          "Businesses wanting fast deployment",
          "Organisations without in-house IT resources",
          "Projects where speed matters more than customisation",
        ],
      },
    ],
    facts: [
      ["Migration complexity", "Low to medium"],
      ["User retraining", "Moderate (new interface, built for non-developers)"],
      ["What it relies on", "An ongoing subscription to the platform"],
    ],
    pros: [
      "Quick setup (days, not months)",
      "No infrastructure needed",
      "Modern, intuitive interfaces",
      "Regular updates and new features",
      "Built-in collaboration features",
      "No-code or low-code configuration",
    ],
    cons: [
      "Limited customisation compared with custom development",
      "An ongoing subscription rather than something you own",
      "Vendor lock-in, so it’s hard to migrate away",
      "May not handle complex business logic",
      "Data stored on third-party servers",
      "Record limits and usage restrictions",
    ],
    table: {
      head: ["Platform", "Suits"],
      rows: [
        ["Airtable", "Visual project management"],
        ["Knack", "Custom business apps"],
        ["Caspio", "Workflow applications"],
        ["QuickBase", "Enterprise solutions"],
      ],
      note: "Plans, limits and data locations change often. Check each platform’s website, and where it stores your data, before you decide.",
    },
    extraHeading: "When it makes sense",
    extra: (
      <>
        <p>
          SaaS platforms work well when your needs are straightforward, you want
          to get up and running quickly, you don’t have complex business logic,{" "}
          <em>and</em> you’re comfortable with a subscription model. They’re
          less suitable for complex workflows, sensitive data that must stay
          on-premises, or highly customised business processes.
        </p>
        <Callout Icon={IconInfo} label="Check the limits">
          Baserow’s{" "}
          <Ext href="https://baserow.io/blog/airtable-pricing">
            breakdown of Airtable’s paid plans
          </Ext>{" "}
          points out that record caps, automation limits and integration add-ons
          can make scaling harder than the headline plans suggest. Whichever
          platform you shortlist, read its limits page before you commit.
        </Callout>
      </>
    ),
  },
  {
    id: "alt-opensource",
    Icon: IconBranch,
    title: "Open-source solutions (LibreOffice Base, PostgreSQL)",
    intro: [
      <>
        For small businesses and organisations that want complete control,
        open-source alternatives can provide some powerful capabilities without
        locking you into a vendor.
      </>,
    ],
    lists: [
      {
        heading: "Popular options",
        items: [
          <>
            <Ext href="https://www.libreoffice.org/discover/base/">
              LibreOffice Base
            </Ext>
            : a direct Access alternative with a familiar interface
          </>,
          <>
            <Ext href="https://www.postgresql.org/">PostgreSQL</Ext>:
            enterprise-grade open-source database
          </>,
          <>
            <Ext href="https://www.mysql.com/">MySQL</Ext>: popular web
            application database
          </>,
          <>
            <Ext href="https://mariadb.org/">MariaDB</Ext>: MySQL fork with
            additional features
          </>,
        ],
      },
      {
        heading: "Best for",
        items: [
          "Teams with in-house IT expertise",
          "Organisations wanting to avoid vendor lock-in",
          "Projects needing complete control of their data",
          "Businesses that prefer to self-host for data sovereignty",
        ],
      },
    ],
    facts: [
      ["Migration complexity", "Medium to high"],
      ["User retraining", "Moderate to significant"],
      ["What it relies on", "Your own hosting and in-house technical skills"],
    ],
    pros: [
      "No licence lock-in",
      "Complete control over your data",
      "Large community support",
      "Can self-host for data sovereignty",
    ],
    cons: [
      "Requires technical expertise",
      "Community-based support only",
      "May lack the polish of commercial products",
      "Fewer integrations and third-party tools",
    ],
    extra: (
      <>
        <p>
          Open-source solutions work best when you have IT expertise in-house,
          want to avoid vendor lock-in, or need complete control of your data.
          They’re rarely a like-for-like replacement for Access forms and
          reports, so expect to rebuild the interface.
        </p>
      </>
    ),
  },
];

const STEP_QUESTIONS = [
  "What specific problems are you experiencing with Access?",
  "Are these problems truly Access limitations, or configuration issues?",
  "How many concurrent users need database access?",
  "What’s your current and projected database size?",
  "Do you need mobile or web access?",
  "What’s your timeline?",
  "How disruptive can the migration be to operations?",
  "Which parts of the current system could you not live without?",
];

const STAY_IF = [
  "Fewer than 15 concurrent users on the current Access back-end",
  "Database under 1.5 GB, with room to grow",
  "Performance problems can be solved through optimisation",
  "Remote access via Azure Virtual Desktop or Terminal Server is acceptable, or you’re moving to an Azure SQL back-end for cloud access",
  "You don’t need native mobile apps or a browser-based front-end",
];

const CHANGE_IF = [
  "Consistently hitting the 2 GB Access limit (a SQL back-end usually fixes this on its own)",
  "Need 20+ concurrent users (an Azure SQL back-end often solves this without a platform change)",
  "Require native mobile apps or a true web front-end, not just remote access",
  "IT mandate or compliance requirements demand change",
  "Integration needs are genuinely enterprise-scale",
];

const MATCH_ROWS = [
  [
    "Need more capacity, keep the interface",
    "SQL Server or Azure SQL + Access front-end",
    "Minimal disruption, proven solution",
  ],
  [
    "Need mobile or web, Microsoft 365 users",
    "Power Platform",
    "Native integration, modern interface",
  ],
  [
    "Unique requirements, long-term project",
    "Custom web application",
    "Maximum flexibility and control",
  ],
  [
    "Simple needs, small team",
    "SaaS platform (Airtable, etc.)",
    "Quick setup, low barrier to entry",
  ],
  [
    "IT expertise in-house, want full control",
    "Open-source solution",
    "No licence lock-in, full control",
  ],
];

const MISTAKES = [
  {
    n: "1",
    Sketch: SketchRush,
    title: "Migrating too quickly",
    problem:
      "Rushing into migration without proper planning leads to scope creep, delays and failed projects.",
    fix: "Invest in a professional database assessment first. It prevents expensive mistakes, gives you a clear roadmap, and often shows that migration isn’t necessary at all.",
  },
  {
    n: "2",
    Sketch: SketchTraining,
    title: "Underestimating user training",
    problem:
      "A technically successful migration becomes a business failure if users can’t or won’t use the new system.",
    fix: "Plan 10–20 hours of training per user for significant interface changes, and put it in the project plan from day one.",
  },
  {
    n: "3",
    Sketch: SketchData,
    title: "Ignoring data quality issues",
    problem:
      "Migrating poor-quality data to a new system doesn’t fix the underlying problems. It just moves them to a shinier platform.",
    fix: "Clean your data before migration. Address duplicate records, inconsistent formatting and missing information in your current Access database first.",
  },
  {
    n: "4",
    Sketch: SketchTech,
    title: "Choosing technology over business needs",
    problem:
      "Selecting a solution because it’s “modern” or “trendy” rather than because it fits your actual requirements.",
    fix: "Start with business requirements, then evaluate technologies. The newest platform isn’t always the right platform.",
  },
  {
    n: "5",
    Sketch: SketchBuffer,
    title: "Underestimating complexity",
    problem:
      "That “simple” Access database contains years of accumulated business logic, custom calculations and special cases that aren’t documented anywhere except in the head of a developer who left three years ago.",
    fix: "Add a 30–50% buffer to your initial time estimates. Complex business logic takes longer to rebuild than it seems.",
  },
];

const CHECKLIST = [
  "Back up the Access file and keep a read-only copy",
  "List every form, report, query and macro that’s actually used",
  "Write down the business rules hidden in VBA and queries",
  "Fix duplicate records and inconsistent formats",
  "Find data linked from Excel, SharePoint or other databases",
  "Agree who owns the data and who signs off the cut-over",
  "Decide how remote users will connect",
  "Test on a copy with a small pilot group",
  "Plan a rollback, so you can return to the old file if needed",
  "Book training before go-live, not after",
];

const FAQS = [
  {
    q: "What is the best alternative to Microsoft Access in 2026?",
    a: (
      <>
        It depends on what’s actually going wrong. For most businesses the best
        first step is a <L href={URL_SQL}>SQL Server or Azure SQL back-end</L>{" "}
        with the existing Access front-end, because it fixes capacity,
        concurrency and remote access without retraining anyone. Power Apps
        suits teams that need native mobile apps inside Microsoft 365, SaaS
        platforms suit simple needs, and a custom web application suits unusual
        requirements and long-term control. A short assessment is the quickest
        way to know which of these applies to you.
      </>
    ),
  },
  {
    q: "Can I still use Microsoft Access in 2026?",
    a: (
      <>
        Yes. Access is still available as part of Microsoft 365 and in perpetual
        versions such as Access 2021, and it connects well with Power BI, Azure
        and SharePoint. Check Microsoft’s lifecycle pages for the support dates
        of the version you run. In many cases, modernising your existing
        database is a better move than migrating to a completely new platform.
      </>
    ),
  },
  {
    q: "What are the main limitations of Microsoft Access?",
    a: (
      <>
        A 2 GB limit per database file, a desktop app that runs on Windows only,
        no native web or mobile front-end, and limited options for connecting to
        other systems. Microsoft’s specifications list 255 concurrent users, but
        in practice a file-based back-end tends to slow down well before that,
        often somewhere around 15–20 active users. Confirm the current figures
        in Microsoft’s documentation. Many of these limits can be addressed
        through optimisation or a hybrid setup before you need a full migration,
        as we explain in our{" "}
        <L href="/blog/2gb-access-database-limit">guide to the 2GB limit</L>.
      </>
    ),
  },
  {
    q: "Is SQL Server better than Access, and can they work together?",
    a: (
      <>
        They do different jobs. SQL Server is built for storing and protecting
        data at scale, with strong security and multi-user performance. Access
        is excellent for building forms, reports and workflows quickly. Because
        Access can connect to SQL Server through linked tables, many businesses
        use both: SQL Server holds the data, and Access stays as the familiar
        front-end. It’s often the most practical migration path, with minimal
        retraining.
      </>
    ),
  },
  {
    q: "Will my users need retraining after migration?",
    a: (
      <>
        That depends on the approach. A SQL Server or Azure SQL back-end with an
        Access front-end needs minimal retraining. Moving to Power Apps or a
        custom web application needs a proper training programme. Plan on 10–20
        hours per user when the interface changes significantly.
      </>
    ),
  },
  {
    q: "How long does an Access migration take?",
    a: (
      <>
        As a rough guide, moving the back-end to SQL Server is usually the
        shortest project, measured in weeks. Power Platform rebuilds take
        longer, and custom web applications typically run for several months.
        Complexity matters more than the platform: undocumented business logic
        is what stretches timelines. A phased migration keeps disruption to the
        business low.
      </>
    ),
  },
  {
    q: "Can I keep using Access remotely once the data is in Azure SQL?",
    a: (
      <>
        Yes. Staff keep opening the Access front-end, either on their own
        computer or in a hosted desktop, and it reads and writes the data in
        Azure SQL over a secure connection. How quick it feels depends on the
        connection and on how the forms and queries are built, so a short test
        with a remote user is worthwhile. Our{" "}
        <a href="#remote-access" className={styles.inlineLink}>
          remote access comparison
        </a>{" "}
        sets out the options.
      </>
    ),
  },
  {
    q: "Is my data safe in Azure SQL?",
    a: (
      <>
        Azure SQL includes encryption, automated backups and access controls,
        and you can choose where it’s hosted. Whether a particular setup meets
        your compliance obligations depends on how it’s configured, so confirm
        the requirements with your IT or compliance team. If data residency
        matters to you, ask about an Australian region.
      </>
    ),
  },
];

const TAKEAWAYS = [
  [
    "Don’t rush…",
    "Many “Access problems” aren’t Access problems at all. They’re configuration or design issues that can be resolved without migrating to a new platform.",
  ],
  [
    "Assess first…",
    "A professional database assessment prevents costly mistakes and gives you a clear, evidence-based roadmap.",
  ],
  [
    "Plan for training…",
    "User adoption determines success. The less your interface changes, the easier the transition, which is one reason the Access front-end plus SQL back-end approach is so popular.",
  ],
  [
    "Consider hybrid approaches…",
    "A SQL Server back-end with an Access front-end, especially on Azure, often provides the best balance of capability and continuity.",
  ],
  [
    "Think long-term…",
    "Migrating to Azure SQL now means you can add Power Apps, web interfaces and mobile apps later, without starting from scratch again.",
  ],
];

const RELATED = [
  {
    href: "/blog/your-access-database-needs-a-cloud-strategy",
    title: "Your Access database needs a cloud strategy",
    text: "Why the data should move first, and what that makes possible afterwards.",
  },
  {
    href: "/blog/2gb-access-database-limit",
    title: "The 2GB Access database limit and your options",
    text: "What happens when a file reaches its ceiling, and the ways to keep going.",
  },
  {
    href: "/blog/using-power-platform-with-access-database",
    title: "Using Power Platform with an Access database",
    text: "How Power Apps, Power Automate and Power BI can sit alongside Access.",
  },
];

/* ------------------------------------------------------------------ */
/* Option block                                                        */
/* ------------------------------------------------------------------ */

function Option({ o }) {
  const { Icon } = o;
  return (
    <section
      className={
        o.featured ? `${styles.option} ${styles.optionFeatured}` : styles.option
      }
      aria-labelledby={`${o.id}-heading`}
    >
      <div className={styles.optionHead}>
        <span className={styles.iconBadge}>
          <Icon />
        </span>
        <div>
          {o.badge && <p className={styles.optionBadge}>{o.badge}</p>}
          <h3 id={o.id} className={styles.optionTitle}>
            <span id={`${o.id}-heading`}>{o.title}</span>
          </h3>
        </div>
      </div>

      {o.intro.map((p, i) => (
        <p key={i}>{p}</p>
      ))}

      <div className={styles.listPair}>
        {o.lists.map((l) => (
          <div key={l.heading} className={styles.listBlock}>
            <h4 className={styles.listHeading}>{l.heading}</h4>
            <ul className={styles.bullets}>
              {l.items.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <dl className={styles.facts}>
        {o.facts.map(([k, v]) => (
          <div key={k} className={styles.fact}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      {o.table && (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  {o.table.head.map((h) => (
                    <th key={h} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {o.table.rows.map((r) => (
                  <tr key={r[0]}>
                    {r.map((c, i) => (
                      <td key={i}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={styles.tableNote}>{o.table.note}</p>
        </>
      )}

      <div className={styles.proscons}>
        <div className={styles.pros}>
          <h4 className={styles.pcHeading}>Pros</h4>
          <ul className={styles.pcList}>
            {o.pros.map((t) => (
              <li key={t}>
                <span className={styles.pcIcon}>
                  <IconPlus />
                </span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.cons}>
          <h4 className={styles.pcHeading}>Cons</h4>
          <ul className={styles.pcList}>
            {o.cons.map((t) => (
              <li key={t}>
                <span className={styles.pcIcon}>
                  <IconMinus />
                </span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {o.extraHeading && (
        <h4 className={styles.listHeading}>{o.extraHeading}</h4>
      )}
      {o.extra}
      {o.tip && <ProTip>{o.tip}</ProTip>}
      {o.more && <p className={styles.moreLink}>{o.more}</p>}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function Page() {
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
        mainEntityOfPage: { "@id": `${PAGE_URL}#webpage` },
        headline: PAGE_HEADLINE,
        description: PAGE_DESCRIPTION,
        image: `${SITE_URL}${HERO_IMAGE_PATH}`,
        datePublished: DATE_PUBLISHED,
        dateModified: DATE_MODIFIED,
        inLanguage: "en-AU",
        author: { "@type": "Person", name: AUTHOR_NAME },
        publisher: { "@id": `${SITE_URL}#organization` },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <div className={styles.page}>
        {/* ---------------- Hero ---------------- */}
        <div className={styles.hero}>
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <h1 className={styles.heroTitle}>
                Microsoft Access Alternatives 2026:{" "}
                <span className={styles.accent}>
                  Choosing the Right Database Solution
                </span>
              </h1>
              <p className={styles.heroLede}>
                Hitting limits in Access, or being pushed to change by IT? Here
                are the real alternatives, with honest pros and cons and a clear
                way to decide. For most businesses the smartest first move is a
                cloud back-end behind the Access front-end your team already
                knows.
              </p>
              <div className={styles.authorRow}>
                <span className={styles.avatar} aria-hidden="true">
                  <Image src={dan} alt={AUTHOR_NAME} width={38} height={38} />
                </span>
                <div className={styles.authorMeta}>
                  <p className={styles.authorName}>By {AUTHOR_NAME}</p>
                  <p className={styles.authorDate}>
                    Updated {formatDate(DATE_MODIFIED)} · {READING_TIME} min
                    read
                  </p>
                </div>
              </div>
            </div>
            <div className={styles.heroArt}>
              <HeroSvg flowClass={styles.flow} liveClass={styles.live} />
            </div>
          </div>
        </div>

        {/* ---------------- At a glance ---------------- */}
        <section className={styles.glance} aria-label="At a glance">
          <div className={styles.glanceGrid}>
            {GLANCE.map((g) => (
              <div key={g.label} className={styles.glanceCard}>
                <p className={styles.glanceValue}>{g.value}</p>
                <p className={styles.glanceLabel}>{g.label}</p>
                <p className={styles.glanceText}>{g.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------------- Contents + article ---------------- */}
        <div className={styles.layout}>
          <nav className={styles.toc} aria-label="Contents">
            <p className={styles.tocTitle}>In this guide</p>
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
            {/* ---- Start ---- */}
            <section
              id="start"
              className={styles.section}
              aria-labelledby="start-heading"
            >
              <h2 id="start-heading" className={styles.sectionTitle}>
                Before you <span className={styles.accent}>jump ship</span>
              </h2>
              <p>
                <strong>You’ve been using Microsoft Access for years</strong>,
                and it’s served you well. But now you’re hitting limitations, or
                your IT department is pushing for change, or you’ve been reading
                about the plethora of modern alternatives and wondering if it’s
                time to move on. Before you invest in a migration, let’s take a
                proper look at your options.
              </p>
              <p>
                This guide covers Microsoft Access alternatives in 2026: when
                Access is still the right choice, the real alternatives with
                honest pros and cons, migration paths that actually work, and
                how to decide for your own situation. Our consistent advice is
                to push towards keeping an Access front-end and moving the data
                to Azure SQL, because it solves the most common problems without
                making your team start again.
              </p>
              <Callout Icon={IconInfo} label="Our view">
                Sometimes the answer <em>is</em> to migrate away from Access.
                But just as often, the best solution is to modernise or optimise
                your existing Access database rather than replace it entirely.
              </Callout>
              <p>
                In a hurry? Read{" "}
                <a href="#is-access-the-problem" className={styles.inlineLink}>
                  Is Access really the problem?
                </a>
                , then jump straight to the{" "}
                <a href="#decision-framework" className={styles.inlineLink}>
                  decision ladder
                </a>
                .
              </p>

              <h3 className={styles.subTitle}>Plain-English glossary</h3>
              <dl className={styles.glossary}>
                {GLOSSARY.map(([term, def]) => (
                  <div key={term} className={styles.glossaryItem}>
                    <dt>{term}</dt>
                    <dd>{def}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* ---- Problem ---- */}
            <section
              id="is-access-the-problem"
              className={styles.section}
              aria-labelledby="is-access-the-problem-heading"
            >
              <h2
                id="is-access-the-problem-heading"
                className={styles.sectionTitle}
              >
                Is Access really{" "}
                <span className={styles.accent}>the problem?</span>
              </h2>
              <p>
                Before we dive into alternatives, we need to address something
                important. Many of the “Access problems” businesses experience
                aren’t Access problems at all. They’re database design problems,
                configuration problems, or a fundamental misunderstanding of how
                to use Microsoft Access in 2026. Here are the four we hear most.
              </p>

              <div className={styles.problemList}>
                {PROBLEMS.map((p) => {
                  const { Icon } = p;
                  return (
                    <div key={p.id} className={styles.problemCard}>
                      <div className={styles.problemHead}>
                        <span className={styles.iconBadge}>
                          <Icon />
                        </span>
                        <h3 id={p.id} className={styles.cardTitle}>
                          {p.title}
                        </h3>
                      </div>
                      {p.body}
                      <div className={styles.solution}>
                        <span className={styles.solutionPill}>Solution</span>
                        <p>{p.solution}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <Callout Icon={IconInfo} label="Microsoft kept Access">
                According to{" "}
                <Ext href="https://www.comparitech.com/net-admin/microsoft-access/">
                  Comparitech
                </Ext>
                , Microsoft once signalled that Access would be removed from
                Microsoft 365, then quietly changed course and kept shipping
                updates and integration improvements. Check Microsoft’s
                lifecycle pages for the support dates of your version.
              </Callout>
            </section>

            {/* ---- Modernise ---- */}
            <section
              id="modernise"
              className={styles.section}
              aria-labelledby="modernise-heading"
            >
              <h2 id="modernise-heading" className={styles.sectionTitle}>
                Does Access really need replacing,{" "}
                <span className={styles.accent}>or just modernising?</span>
              </h2>
              <p>
                Honestly, the vast majority of businesses that come to us
                thinking they need to replace Access actually don’t. What they
                need is a smarter way to run it. That might mean moving the
                back-end data to SQL Server, hosting it in the cloud, or adding
                modern reporting through Power BI. None of that means throwing
                away the Access front-end your team has used for years.
              </p>

              <div className={styles.splitGrid}>
                <div className={`${styles.splitCard} ${styles.keepTile}`}>
                  <h3 className={styles.splitTitle}>What carries across</h3>
                  <ul className={styles.tickList}>
                    {KEEPS.map((t) => (
                      <li key={t}>
                        <span className={styles.tickChip}>
                          <IconCheck />
                        </span>
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className={`${styles.splitCard} ${styles.changeTile}`}>
                  <h3 className={styles.splitTitle}>What changes</h3>
                  <ul className={styles.tickList}>
                    {CHANGES.map((t) => (
                      <li key={t}>
                        <span className={styles.tickChip}>
                          <IconArrow />
                        </span>
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <Diagram caption="A modernised Access setup: the front-end stays, the data moves, and new layers can be added later.">
                <SplitAnatomySvg />
              </Diagram>

              <h3 className={styles.subTitle}>
                When Access genuinely isn’t enough
              </h3>
              <p>
                That said, there are genuine situations where Access on its own
                truly isn’t the right tool anymore. Even then, a new back-end is
                usually the first step rather than the last:
              </p>
              <ul className={styles.reasonList}>
                {GENUINE_REASONS.map((r) => {
                  const { Icon } = r;
                  return (
                    <li key={r.title}>
                      <span className={styles.iconBadge}>
                        <Icon />
                      </span>
                      <div>
                        <h4 className={styles.reasonTitle}>{r.title}</h4>
                        <p>{r.text}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* ---- Remote access ---- */}
            <section
              id="remote-access"
              className={styles.section}
              aria-labelledby="remote-access-heading"
            >
              <h2 id="remote-access-heading" className={styles.sectionTitle}>
                Getting Access to work{" "}
                <span className={styles.accent}>from anywhere</span>
              </h2>
              <p>
                “We can’t access it remotely” is the most common reason we’re
                asked about alternatives, so it deserves its own comparison.
                There are four practical ways to get Access working outside the
                office, and they can be combined.
              </p>

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th scope="col">Approach</th>
                      <th scope="col">How it works</th>
                      <th scope="col">Strengths</th>
                      <th scope="col">Watch out for</th>
                    </tr>
                  </thead>
                  <tbody>
                    {REMOTE_ROWS.map((r) => (
                      <tr key={r[0]}>
                        {r.map((c, i) => (
                          <td key={i}>{i === 0 ? <strong>{c}</strong> : c}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p>
                Our usual advice is to start with the Azure SQL back-end. It’s
                the foundation of every other option on this list, so the work
                is never wasted. If the front-end feels slow over the internet,
                an Azure Virtual Desktop hosted beside the data is often the
                quickest fix. And if you need phones and tablets, add{" "}
                <L href={URL_POWER_APPS}>Power Apps</L> later, against the same
                database. Whichever route you take, keep the Access front-end
                for as long as it’s doing its job.
              </p>
              <ProTip>
                test over a realistic connection, not the office network. Ask
                someone to try the pilot from home on their ordinary internet
                before you commit to an approach.
              </ProTip>
            </section>

            {/* ---- Situation ---- */}
            <section
              id="migration-motivation"
              className={styles.section}
              aria-labelledby="migration-motivation-heading"
            >
              <h2
                id="migration-motivation-heading"
                className={styles.sectionTitle}
              >
                Understanding{" "}
                <span className={styles.accent}>your situation</span>
              </h2>
              <p>
                Most people arrive at this question from one of four places.
                Find the one that sounds like you, then use the symptoms and the
                suggested starting point to narrow your choices.
              </p>
              <div className={styles.situationGrid}>
                {SITUATIONS.map((s) => {
                  const { Icon } = s;
                  return (
                    <div key={s.title} className={styles.situationCard}>
                      <span className={styles.iconBadge}>
                        <Icon />
                      </span>
                      <h3 className={styles.cardTitle}>{s.title}</h3>
                      <p className={styles.miniLabel}>Symptoms</p>
                      <ul className={styles.bullets}>
                        {s.symptoms.map((t, i) => (
                          <li key={i}>{t}</li>
                        ))}
                      </ul>
                      <p className={styles.bestStart}>{s.best}</p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* ---- Options ---- */}
            <section
              id="real-alternatives"
              className={styles.section}
              aria-labelledby="real-alternatives-heading"
            >
              <h2
                id="real-alternatives-heading"
                className={styles.sectionTitle}
              >
                The best Microsoft Access alternatives{" "}
                <span className={styles.accent}>for 2026</span>
              </h2>
              <p>
                Here are the five realistic paths, from the lightest change to
                the heaviest. Only the first keeps your Access front-end. The
                rest replace it. Start with the overview, then read the options
                that fit your situation.
              </p>

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th scope="col">Option</th>
                      <th scope="col">Keeps Access front-end?</th>
                      <th scope="col">Best for</th>
                      <th scope="col">Retraining</th>
                      <th scope="col">Effort</th>
                    </tr>
                  </thead>
                  <tbody>
                    {OVERVIEW.map((r) => (
                      <tr key={r[0]}>
                        {r.map((c, i) => (
                          <td key={i}>{i === 0 ? <strong>{c}</strong> : c}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {OPTIONS.map((o) => (
                <Option key={o.id} o={o} />
              ))}
            </section>

            {/* ---- Choose ---- */}
            <section
              id="decision-framework"
              className={styles.section}
              aria-labelledby="decision-framework-heading"
            >
              <h2
                id="decision-framework-heading"
                className={styles.sectionTitle}
              >
                Your migration{" "}
                <span className={styles.accent}>decision framework</span>
              </h2>
              <p>
                Work through these three steps in order. Most people find that
                they settle the question at step two.
              </p>

              <ol className={styles.timeline}>
                <li className={styles.step}>
                  <span className={styles.stepBadge} aria-hidden="true">
                    1
                  </span>
                  <div className={styles.stepBody}>
                    <h3 className={styles.stepTitle}>
                      Assess your current situation
                    </h3>
                    <p>Answer these questions honestly:</p>
                    <ul className={styles.checklist}>
                      {STEP_QUESTIONS.map((t) => (
                        <li key={t}>
                          <span className={styles.tickChip}>
                            <IconSearch />
                          </span>
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                    <ProTip>
                      ask both the people who use the database every day and the
                      people who sign off the project. Their answers often
                      differ, and the gap is worth knowing about before you
                      start.
                    </ProTip>
                  </div>
                </li>

                <li className={styles.step}>
                  <span className={styles.stepBadge} aria-hidden="true">
                    2
                  </span>
                  <div className={styles.stepBody}>
                    <h3 className={styles.stepTitle}>
                      Decide whether you need modernisation or migration
                    </h3>
                    <div className={styles.twoCols}>
                      <div className={styles.stayCard}>
                        <p className={styles.miniLabel}>Stay with Access if…</p>
                        <p className={styles.miniNote}>
                          Optimise or modernise the back-end.
                        </p>
                        <ul className={styles.bullets}>
                          {STAY_IF.map((t) => (
                            <li key={t}>{t}</li>
                          ))}
                        </ul>
                      </div>
                      <div className={styles.changeCard}>
                        <p className={styles.miniLabel}>
                          Consider a broader platform change if…
                        </p>
                        <p className={styles.miniNote}>
                          Often still starts with a new back-end.
                        </p>
                        <ul className={styles.bullets}>
                          {CHANGE_IF.map((t) => (
                            <li key={t}>{t}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </li>

                <li className={styles.step}>
                  <span className={styles.stepBadge} aria-hidden="true">
                    3
                  </span>
                  <div className={styles.stepBody}>
                    <h3 className={styles.stepTitle}>
                      Match your requirements to a solution
                    </h3>
                    <p>
                      Use the ladder below if you want a quick answer, or the
                      table if you’d rather scan by situation.
                    </p>
                  </div>
                </li>
              </ol>

              <Diagram caption="Answer the questions from the top. The first yes is usually where to start.">
                <DecisionSvg />
              </Diagram>

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th scope="col">Your situation</th>
                      <th scope="col">Best alternative</th>
                      <th scope="col">Why</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MATCH_ROWS.map((r) => (
                      <tr key={r[0]}>
                        {r.map((c, i) => (
                          <td key={i}>{i === 1 ? <strong>{c}</strong> : c}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* ---- Mistakes ---- */}
            <section
              id="common-mistakes"
              className={styles.section}
              aria-labelledby="common-mistakes-heading"
            >
              <h2 id="common-mistakes-heading" className={styles.sectionTitle}>
                Common migration mistakes{" "}
                <span className={styles.accent}>to avoid</span>
              </h2>
              <p>
                Most failed migrations fail for the same handful of reasons, and
                almost none of them are technical.
              </p>

              <div className={styles.mistakeList}>
                {MISTAKES.map((m) => {
                  const { Sketch } = m;
                  return (
                    <div key={m.title} className={styles.mistakeCard}>
                      <span className={styles.mistakeNum} aria-hidden="true">
                        {m.n}
                      </span>
                      <div className={styles.mistakeBody}>
                        <h3 className={styles.mistakeTitle}>{m.title}</h3>
                        <p>{m.problem}</p>
                        <div className={styles.sketch}>
                          <Sketch />
                        </div>
                        <p className={styles.instead}>
                          <span className={styles.insteadPill}>Instead</span>
                          {m.fix}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <h3 className={styles.subTitle}>
                Before you start: a pre-migration checklist
              </h3>
              <ul className={styles.checkGrid}>
                {CHECKLIST.map((t) => (
                  <li key={t}>
                    <span className={styles.tickChip}>
                      <IconClipboard />
                    </span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* ---- Help ---- */}
            <section
              id="help"
              className={styles.section}
              aria-labelledby="help-heading"
            >
              <h3 className={styles.subTitle}>
                Questions to ask any consultant, including us
              </h3>
              <p>
                Whoever you talk to about your database, these questions will
                tell you quickly whether they’re recommending what you need or
                what they sell.
              </p>
              <ul className={styles.bullets}>
                {CONSULTANT_QUESTIONS.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <div className={styles.ctaBand}>
                <h2 id="help-heading" className={styles.ctaTitle}>
                  Not sure which path{" "}
                  <span className={styles.ctaAccent}>fits your database?</span>
                </h2>
                <p className={styles.ctaText}>
                  A short assessment of your Access database usually answers the
                  question in a single conversation: is it a design problem, a
                  capacity problem, or a genuine platform problem? We’ll tell
                  you honestly, including when the answer is “leave it as it
                  is”. Wondering about the cloud side? Start with our{" "}
                  <L href={URL_AZURE}>Azure SQL options for Access</L>.
                </p>
                <div className={styles.ctaActions}>
                  <Link href="/contact-us" className={styles.ctaBtn}>
                    Talk to an Access expert
                  </Link>
                  <Link
                    href="/services/microsoft-access"
                    className={styles.ctaLink}
                  >
                    See our Access services
                    <IconArrow />
                  </Link>
                </div>
              </div>
            </section>

            {/* ---- FAQ ---- */}
            <section
              id="faq"
              className={styles.section}
              aria-labelledby="faq-heading"
            >
              <h2 id="faq-heading" className={styles.sectionTitle}>
                Frequently asked{" "}
                <span className={styles.accent}>questions</span>
              </h2>
              <div className={styles.faqList}>
                {FAQS.map((f) => (
                  <details key={f.q} className={styles.faq}>
                    <summary>
                      <span>{f.q}</span>
                      <span className={styles.faqChevron}>
                        <IconChevron />
                      </span>
                    </summary>
                    <p className={styles.faqBody}>{f.a}</p>
                  </details>
                ))}
              </div>
            </section>

            {/* ---- Conclusion ---- */}
            <section
              id="conclusion"
              className={styles.section}
              aria-labelledby="conclusion-heading"
            >
              <h2 id="conclusion-heading" className={styles.sectionTitle}>
                The bottom line on{" "}
                <span className={styles.accent}>
                  Microsoft Access alternatives
                </span>
              </h2>
              <p>
                <L href="/blog/your-access-database-needs-a-cloud-strategy">
                  Microsoft Access isn’t dead
                </L>
                , but it’s not always running the way it should. The “best”
                alternative depends entirely on your business needs, timeline,
                technical expertise and long-term goals.
              </p>
              <p>
                For most businesses, the answer isn’t to replace Access. It’s to
                modernise it. Moving your data to a{" "}
                <L href={URL_SQL}>SQL Server back-end</L>, whether hosted on
                your own infrastructure or in Azure, is usually a far smaller
                project than a full migration, and your team keeps the interface
                they already know. From there the door is open to add web
                interfaces, Power Apps, mobile access and more, all on your own
                timeline.
              </p>
              <p>
                When migration genuinely is the right answer, we’ll tell you
                honestly. But we’ve found that most people simply need a
                professional eye on the problem and a clear, practical path
                forward.
              </p>

              <h3 className={styles.subTitle}>Key takeaways</h3>
              <ul className={styles.takeaways}>
                {TAKEAWAYS.map(([lead, text]) => (
                  <li key={lead}>
                    <span className={styles.tickChip}>
                      <IconCheck />
                    </span>
                    <span>
                      <strong>{lead}</strong> {text}
                    </span>
                  </li>
                ))}
              </ul>

              <Callout Icon={IconClock} label="From our experience">
                After 25+ years specialising in Access databases across
                Australia, we’ve learned that the best migration is sometimes no
                migration at all. Other times, it’s a complete rebuild. The key
                is making an informed decision based on your specific situation,
                not industry hype or vendor pressure.
              </Callout>

              <div className={styles.authorBox}>
                <span className={styles.avatarLarge} aria-hidden="true">
                  <Image src={dan} alt={AUTHOR_NAME} width={56} height={56} />
                </span>
                <div className={styles.authorText}>
                  <h3 className={styles.authorHeading}>About the author</h3>
                  <p>
                    <strong>{AUTHOR_NAME}</strong> is a developer at Office
                    Experts Group, an Australian Microsoft consultancy
                    established in 2000. He’s a curious mind in the world of
                    programming, design and SEO. If you have any questions,
                    please get in touch via the form below.
                  </p>
                </div>
              </div>
            </section>

            {/* ---- Related ---- */}
            <section
              id="related"
              className={styles.section}
              aria-labelledby="related-heading"
            >
              <h2 id="related-heading" className={styles.sectionTitle}>
                Related <span className={styles.accent}>reading</span>
              </h2>
              <div className={styles.relatedGrid}>
                {RELATED.map((r) => (
                  <Link
                    key={r.href}
                    href={r.href}
                    className={styles.relatedCard}
                  >
                    <span className={styles.relatedTitle}>{r.title}</span>
                    <span className={styles.relatedText}>{r.text}</span>
                    <span className={styles.relatedArrow}>
                      Read the post
                      <IconArrow />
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
