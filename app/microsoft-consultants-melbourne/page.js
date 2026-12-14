// app/microsoft-consultants-melbourne/page.js
import React from "react";
import dynamic from "next/dynamic";

import ServiceHero from "@/components/ServiceHero";
import MelbourneIntro from "./(components)/MelbourneIntro";

// Dynamically imported below the fold
const MelbourneServices = dynamic(
  () => import("./(components)/MelbourneServices"),
);
const MelbourneContext = dynamic(
  () => import("./(components)/MelbourneContext"),
);
const MelbourneWhy = dynamic(() => import("./(components)/MelbourneWhy"));
const Contact = dynamic(() => import("@/components/Contact"));
const YourArea = dynamic(() => import("@/components/YourArea"));
const RelatedLinks = dynamic(() => import("@/components/RelatedLinks"));

import {
  generateLocalBusinessSchema,
  generateWebSiteSchema,
  generateProfessionalServiceSchema,
} from "@/utils/schemaGenerators";

import melbourne from "@/public/pageHeros/melbourne.webp";
import melbourneMob from "@/public/pageHeros/mob/melbourneMob.webp";

const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-consultants-melbourne";

const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateLocalBusinessSchema({
      pageUrl: PAGE_URL,
      city: "Melbourne",
      regionCode: "VIC",
      nearbyAreas: [], // optional
    }),
    generateProfessionalServiceSchema(),
    generateWebSiteSchema(),

    // ── WebPage ──────────────────────────────
    {
      "@type": "WebPage",
      "@id": PAGE_URL,
      url: PAGE_URL,
      name: "Microsoft Consultants Melbourne | Office Experts Group",
      description:
        "Australian Microsoft consultancy with specialists serving Melbourne and all major cities. Remote and on-site support. Get a free assessment today..",
      about: { "@id": `${PAGE_URL}#localbusiness` },
      isPartOf: {
        "@id": "https://www.officeexperts.com.au#website",
      },
      datePublished: "2026-05-13T00:00:00+10:00",
      dateModified: "2026-05-13T00:00:00+10:00",
      breadcrumb: {
        "@id": `${PAGE_URL}#breadcrumb`,
      },
      inLanguage: "en-AU",
      potentialAction: [
        {
          "@type": "ReadAction",
          target: [PAGE_URL],
        },
      ],
    },

    // ── BreadcrumbList ───────────────────────
    {
      "@type": "BreadcrumbList",
      "@id": `${PAGE_URL}#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://www.officeexperts.com.au",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Microsoft Consultants Melbourne | Office Experts Group",
        },
      ],
    },
  ],
};

const Page = () => {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
      />

      <main>
        <ServiceHero
          title="Microsoft Consultants Melbourne"
          desktopImage={melbourne}
          mobileImage={melbourneMob}
          altDesk="Melbourne skyline"
          altMob="Melbourne skyline"
        />
        <MelbourneIntro />
        <YourArea
          place="Melbourne"
          locations={["melbourne"]}
          theme="dark"
          heading="Melbourne minds on"
          headingAccent="your project."
        >
          <p>
            With a large local presence, our Melbourne team take on projects
            spanning the entire Microsoft suite. They can sit down with your
            team to scope the problem, then bring in the right developers from
            across our national group if needed.
          </p>
        </YourArea>
        <RelatedLinks
          theme="light"
          eyebrow="A few of our recent projects"
          heading="Clearer data,"
          headingAccent="better decisions"
          links={[
            {
              href: "/case-studies/private-client-cashflow-forecasting-tool",
              title: "A cash flow planner for a Melbourne client",
              description:
                "A private web tool turns uneven income into one clear monthly figure, with what-if scenarios.",
              image: "/case-studies/private-client-cashflow-plannerLg.png",
              linkText: "See our private web planning tool",
            },
            {
              href: "/case-studies/retail-power-bi-partner-reporting-security",
              title: "Partner reporting secured in Power BI",
              description:
                "Row-Level Security, tested with a real external account, keeps each retail partner's figures separate.",
              image: "/case-studies/retail-power-bi-partner-securityLg.webp",
              linkText: "See how we secured partner Power BI reports",
            },
            {
              href: "/case-studies/life-insurance-real-time-competitive-intelligence",
              title: "Competitor alerts in minutes",
              description:
                "An AI system on Microsoft 365 cut a life insurer's response time from two weeks to 12 minutes.",
              image:
                "/case-studies/life-insurance-competitive-intelligenceLg.png",
              linkText: "Explore our competitive intelligence system",
            },
          ]}
        />
        <MelbourneServices />
        <MelbourneContext />
        <MelbourneWhy />
        <Contact />
      </main>
    </>
  );
};

export default Page;
