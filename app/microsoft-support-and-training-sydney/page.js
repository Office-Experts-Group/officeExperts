// app/microsoft-support-and-training-sydney/page.js
import React from "react";
import dynamic from "next/dynamic";

import ServiceHero from "@/components/ServiceHero";
import SydneySupportIntro from "./(components)/SydneySupportIntro";

import sydney from "@/public/pageHeros/sydney.webp";
import sydneyMob from "@/public/pageHeros/mob/sydneyMob.webp";

import {
  generateProfessionalServiceSchema,
  generateWebSiteSchema,
} from "@/utils/schemaGenerators";

// Everything below the first section loads on demand
const SydneySupportFixes = dynamic(
  () => import("./(components)/SydneySupportFixes"),
);
const SydneySupportTraining = dynamic(
  () => import("./(components)/SydneySupportTraining"),
);
const SydneySupportFaq = dynamic(
  () => import("./(components)/SydneySupportFaq"),
);
const RelatedLinks = dynamic(() => import("@/components/RelatedLinks"));
const YourArea = dynamic(() => import("@/components/YourArea"));
const Contact = dynamic(() => import("@/components/Contact"));

// Keep PAGE_URL, PAGE_TITLE and PAGE_DESCRIPTION in sync with layout.js
const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-sydney";
const PAGE_TITLE = "Microsoft Support and Training Sydney | Office Experts";
const PAGE_DESCRIPTION =
  "Microsoft support and training for Sydney teams: template rescue, inherited Excel and Access files, Word, Power Platform fixes and Copilot integration.";

const relatedLinks = [
  {
    href: "/case-studies/research-organisation-access-kanban-planner",
    linkText: "Read the case study",
    title: "An Access planner a research team could run itself",
    description:
      "A planning board built in Access so a research organisation could see and move its work in one place.",
    image: "/case-studies/research-kanban-planner-boardLg.webp",
    imageAlt:
      "Screenshot of the Access kanban planner built for a research organisation",
  },
  {
    href: "/case-studies/manufacturing-project-setup-automation",
    linkText: "Read the case study",
    title: "Project set-up automated with Power Automate",
    description:
      "A manufacturer replaced a manual project set-up routine with a flow that does the repetitive steps for them.",
    image: "/case-studies/manufacturing-project-setupLg.webp",
    imageAlt:
      "Screenshot of the project set-up automation built for a manufacturer",
  },
  {
    href: "/case-studies/retail-power-bi-partner-reporting-security",
    linkText: "Read the case study",
    title: "Power BI reporting with the right people seeing the right data",
    description:
      "Partner reporting in Power BI, set up so each audience sees only the figures meant for them.",
    image: "/case-studies/retail-power-bi-partner-securityLg.webp",
    imageAlt:
      "Screenshot of the secured Power BI partner reports built for a retailer",
  },
];

// Schema data for the page
const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateProfessionalServiceSchema(),
    generateWebSiteSchema(),

    {
      "@type": "Service",
      "@id": `${PAGE_URL}#service`,
      name: "Microsoft Support and Training in Sydney",
      serviceType: "Microsoft software support and training",
      description: PAGE_DESCRIPTION,
      url: PAGE_URL,
      provider: {
        "@type": "Organization",
        name: "Office Experts Group",
        url: "https://www.officeexperts.com.au",
        telephone: "1300102810",
        email: "consult@officeexperts.com.au",
      },
      areaServed: [
        { "@type": "City", name: "Sydney" },
        { "@type": "AdministrativeArea", name: "New South Wales" },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Microsoft support and training in Sydney",
        itemListElement: [
          "Word template and document support",
          "Excel model review and repair",
          "Access database rescue and documentation",
          "PowerPoint and Outlook support",
          "Power Platform support",
          "Microsoft 365 tidy-up",
          "Copilot and AI agent rollout support",
          "Microsoft Office training for teams",
        ].map((name) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name },
        })),
      },
    },

    {
      "@type": "WebPage",
      "@id": PAGE_URL,
      url: PAGE_URL,
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      about: { "@id": `${PAGE_URL}#service` },
      isPartOf: { "@id": "https://www.officeexperts.com.au#website" },
      datePublished: "2025-03-13T00:00:00+00:00",
      dateModified: "2026-12-02T00:00:00+11:00",
      breadcrumb: { "@id": `${PAGE_URL}#breadcrumb` },
      inLanguage: "en-AU",
      potentialAction: [{ "@type": "ReadAction", target: [PAGE_URL] }],
    },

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
          name: "Microsoft Support and Training Sydney",
        },
      ],
    },
  ],
};

const SydneySupportTrainingPage = () => (
  <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
    />

    <main>
      <ServiceHero
        title="Microsoft Support and Training Sydney"
        desktopImage={sydney}
        mobileImage={sydneyMob}
        altDesk="Sydney city view"
        altMob="Sydney city view"
      />

      <SydneySupportIntro />
      <SydneySupportFixes />
      <RelatedLinks
        theme="dark"
        eyebrow="Examples"
        heading="The kind of work"
        headingAccent="behind the fixes."
        links={relatedLinks}
      />
      <SydneySupportTraining />

      {/* Renders only because meetTheTeam.js has Sydney-based people */}
      <YourArea
        place="Sydney"
        locations={["sydney"]}
        theme="dark"
        heading="Three specialists"
        headingAccent="based in Sydney."
      >
        <p>
          Three of our senior analyst programmers live in Sydney, so a workshop
          in your meeting room or a look at a problem at the desk is a realistic
          option. Everything else runs over Teams, with the wider national team
          joining when a job needs more depth.
        </p>
      </YourArea>

      <SydneySupportFaq />
      <Contact />
    </main>
  </>
);

export default SydneySupportTrainingPage;
