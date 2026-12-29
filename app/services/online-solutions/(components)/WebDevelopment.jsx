// app/services/online-solutions/(components)/WebDevelopment.jsx
// What we build outside the Microsoft platforms: websites, web portals, online
// payments and web apps, and the languages we build them in. Server component.

import Link from "next/link";
// Intro, tile grid and language list
import styles from "@/styles/webDevelopment.module.scss";

// The first two tiles are the wide, coloured ones
const builds = [
  {
    title: "Websites",
    text: "Fast, server-rendered websites built with React and Next.js, or WordPress with custom plugins where that suits you better.",
    href: "/case-studies/film-crew-booking-system-access-nextjs-rebuild",
    link: "See a site we rebuilt 10x faster",
  },
  {
    title: "Online payments",
    text: "Take card payments on your website or portal, issue receipts and update your accounts and CRM without anyone retyping a thing.",
    href: "#contact",
    link: "Talk about payments",
  },
  {
    title: "Web portals",
    text: "Secure logins for customers, staff and partners to check bookings, view invoices, upload documents and track progress.",
    href: "/services/microsoft-power-platform/power-pages",
    link: "Portals with Power Pages",
  },
  {
    title: "Web apps and calculators",
    text: "Booking systems, quoting tools and online calculators designed around the way your business already works.",
    href: "/case-studies/custom-quoting-tool",
    link: "See an online calculator",
  },
  {
    title: "Integrations and APIs",
    text: "Connect your website to Microsoft 365, Dynamics, CRMs, accounting software and databases, so data is entered once.",
    href: "/services/microsoft-365-api-integration",
    link: "API integration",
  },
  {
    title: "Dashboards and reporting",
    text: "Live figures from your site, portal and business systems, in Power BI or a dashboard built into your web app.",
    href: "/services/dashboards",
    link: "Business dashboards",
  },
];

const languages = ["JavaScript", "React", "Next.js", "Node.js", "Python", "SQL", ".NET", "VBA"];

const WebDevelopment = () => (
  <section id="web-development" className={styles.section} aria-labelledby="web-development-heading">
    <div className={styles.intro}>
      <p className={styles.eyebrow}>Web development</p>
      <h2 id="web-development-heading" className={styles.title}>
        More than Microsoft:{" "}
        <span className={styles.accent}>websites, portals and payments</span>
      </h2>
      <p className={styles.lede}>
        Most businesses don&rsquo;t need more software, they need their tools to
        work together. Our developers have no one-size-fits-all answer: Power
        Pages may suit a team already on the Power Platform, while a JavaScript
        application can connect you through desktop and mobile, in the office or
        out in the field. Larger builds are covered by our{" "}
        <Link href="/services/app-and-custom-development">
          custom app development
        </Link>{" "}
        team.
      </p>
    </div>

    <ul className={styles.grid}>
      {builds.map((build) => (
        <li key={build.title} className={styles.tile}>
          <h3>{build.title}</h3>
          <p>{build.text}</p>
          <Link href={build.href} className={styles.link}>
            {build.link}
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M4 10h12M12 5l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </li>
      ))}
    </ul>

    <div className={styles.languages}>
      <h3>Languages and frameworks we work in</h3>
      <ul>
        {languages.map((language) => (
          <li key={language}>{language}</li>
        ))}
      </ul>
    </div>
  </section>
);

export default WebDevelopment;
