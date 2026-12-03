// app/microsoft-support-and-training-central-coast-nsw/page.js
import React from "react";
import dynamic from "next/dynamic";

// Loaded with the page: the hero and the first section
import ServiceHero from "@/components/ServiceHero";
import CentralCoastSupportIntro from "./(components)/CentralCoastSupportIntro";

// Below the fold: split into separate chunks, still server rendered
const CentralCoastSupportFixes = dynamic(
  () => import("./(components)/CentralCoastSupportFixes"),
);
const CentralCoastSupportProcess = dynamic(
  () => import("./(components)/CentralCoastSupportProcess"),
);
const RelatedLinks = dynamic(() => import("@/components/RelatedLinks"));
const YourArea = dynamic(() => import("@/components/YourArea"));
const CentralCoastSupportFaq = dynamic(
  () => import("./(components)/CentralCoastSupportFaq"),
);
const Contact = dynamic(() => import("@/components/Contact"));

import centralCoast from "@/public/pageHeros/centralCoast.webp";
import centralCoastMob from "@/public/pageHeros/mob/centralCoastMob.webp";

import {
  generateProfessionalServiceSchema,
  generateWebSiteSchema,
} from "@/utils/schemaGenerators";

// Keep these constants in sync with layout.js
const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-central-coast-nsw";
const PAGE_NAME = "Microsoft Support and Training Central Coast, NSW";
const PAGE_DESCRIPTION =
  "Rescue broken templates, refresh your brand without starting over and train your admin team. Central Coast support for the whole Microsoft stack.";

// Case studies shown as examples of the work (not tied to the Central Coast).
// Image paths come from each case study's own `image` key.
const relatedLinks = [
  {
    href: "/case-studies/advisory-branding-template-rollout",
    linkText: "Read the case study",
    title: "Brand templates rolled out across an advisory firm",
    description:
      "Word templates that keep proposals and reports on brand, whoever writes them.",
    image: "/case-studies/red-fox-advisory-brand-templatesLg.png",
    imageAlt: "Branded Word templates created for an advisory firm",
  },
  {
    href: "/case-studies/retail-analytics-automated-review-deck-generator",
    linkText: "Read the case study",
    title: "Review decks that build themselves from Power BI",
    description:
      "A PowerPoint deck that assembles from the latest figures, ready for each review.",
    image: "/case-studies/retail-analytics-deck-generatorLg.png",
    imageAlt: "Automatically generated PowerPoint review deck",
  },
  {
    href: "/case-studies/community-services-excel-consolidation-rebuild",
    linkText: "Read the case study",
    title: "A 400MB workbook consolidated and rebuilt",
    description:
      "An oversized, fragile Excel file turned into something the team can rely on.",
    image: "/case-studies/community-services-excelLg.png",
    imageAlt: "Rebuilt Excel workbook for a community services organisation",
  },
];

// Schema: a Service (not a LocalBusiness) so this page and the consultants
// page do not compete as the same entity. The FAQPage schema is rendered
// inside CentralCoastSupportFaq from the same array as the visible questions.
const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateProfessionalServiceSchema(),
    generateWebSiteSchema(),

    {
      "@type": "Service",
      "@id": `${PAGE_URL}#service`,
      name: PAGE_NAME,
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
        { "@type": "City", name: "Central Coast" },
        { "@type": "AdministrativeArea", name: "New South Wales" },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Microsoft support and training",
        itemListElement: [
          "Word template repair and brand templates",
          "Brand refresh across Word, PowerPoint and Outlook",
          "PowerPoint master and pitch deck support",
          "Excel workbook repair",
          "Access database repair",
          "Power Apps and Power Automate repair",
          "Power BI performance fixes",
          "Microsoft 365 and SharePoint tidy-ups",
          "Copilot and AI automation support",
          "Microsoft Office training",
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
      name: `${PAGE_NAME} | Office Experts Group`,
      description: PAGE_DESCRIPTION,
      about: { "@id": `${PAGE_URL}#service` },
      isPartOf: { "@id": "https://www.officeexperts.com.au#website" },
      datePublished: "2025-03-13T00:00:00+00:00",
      // NSW is on daylight saving on this date (+11:00)
      dateModified: "2026-11-30T00:00:00+11:00",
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
          name: PAGE_NAME,
        },
      ],
    },
  ],
};

const CentralCoastSupportTrainingPage = () => (
  <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
    />

    <main>
      <ServiceHero
        title={PAGE_NAME}
        desktopImage={centralCoast}
        mobileImage={centralCoastMob}
        altDesk="Yachts moored in a large bay on the Central Coast, NSW"
        altMob="Yachts moored in a large bay on the Central Coast, NSW"
      />

      <CentralCoastSupportIntro />
      <CentralCoastSupportFixes />
      <CentralCoastSupportProcess />

      <RelatedLinks
        theme="light"
        eyebrow="Examples of the work"
        heading="Support and training"
        headingAccent="in practice."
        links={relatedLinks}
      />

      {/* Renders only because meetTheTeam.js has Central Coast people */}
      <YourArea
        place="Central Coast NSW"
        locations={["centralCoast"]}
        theme="dark"
        heading="Sessions in person,"
        headingAccent="support from anywhere."
      >
        {" "}
        <p>
          Two of our designers live and work on the Central Coast, so training
          sessions and template workshops can happen face to face. Repairs to
          files, flows and databases are shared with our wider national team
          over Teams and screen-share.
        </p>
      </YourArea>

      <CentralCoastSupportFaq />

      <Contact />
    </main>
  </>
);

export default CentralCoastSupportTrainingPage;
