// app/microsoft-support-and-training-richmond/page.js
import React from "react";
import dynamic from "next/dynamic";

import ServiceHero from "@/components/ServiceHero";
// Above the fold, so imported statically
import RichmondSupportIntro from "./(components)/RichmondSupportIntro";

import richmond from "@/public/pageHeros/richmond.webp";
import richmondMob from "@/public/pageHeros/mob/richmondMob.webp";

import {
  generateProfessionalServiceSchema,
  generateWebSiteSchema,
} from "@/utils/schemaGenerators";

// Below the fold: split into separate chunks (still server rendered)
const RichmondSupportFixes = dynamic(
  () => import("./(components)/RichmondSupportFixes"),
);
const RichmondSupportProcess = dynamic(
  () => import("./(components)/RichmondSupportProcess"),
);
const RichmondSupportRhythm = dynamic(
  () => import("./(components)/RichmondSupportRhythm"),
);
const RichmondSupportTraining = dynamic(
  () => import("./(components)/RichmondSupportTraining"),
);
const RelatedLinks = dynamic(() => import("@/components/RelatedLinks"));
const RichmondSupportFaq = dynamic(
  () => import("./(components)/RichmondSupportFaq"),
);
const Contact = dynamic(() => import("@/components/Contact"));

// Constants are kept in sync with layout.js
const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-richmond";
const PAGE_TITLE = "Microsoft Support and Training Richmond | Office Experts";
const PAGE_DESCRIPTION =
  "Get expert Microsoft support in Richmond for Excel, Word, Access, Power Platform and Microsoft 365. We troubleshoot issues, improve business solutions and provide practical team training.";

// Real offers on the page, listed in the Service schema's offer catalogue
const offers = [
  "Word template repair",
  "Excel workbook rescue and rebuild",
  "PowerPoint master and template repair",
  "Access database repair and SQL Server migration",
  "Power Automate and Power Apps fixes",
  "Power BI report tuning",
  "Microsoft 365, Teams and SharePoint tidy-up",
  "Copilot and AI agent set-up",
  "Google Docs and Sheets to Microsoft file conversion",
  "Microsoft application training",
];

// Schema data for the page. This is a Service (not a LocalBusiness) so it
// doesn't compete with the consultants page as the same entity.
const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateProfessionalServiceSchema(),
    generateWebSiteSchema(),
    {
      "@type": "Service",
      "@id": `${PAGE_URL}#service`,
      name: "Microsoft Support and Training Richmond",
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
        { "@type": "City", name: "Richmond" },
        { "@type": "AdministrativeArea", name: "Victoria" },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Microsoft support and training",
        itemListElement: offers.map((name) => ({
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
      // Victoria is on daylight saving (+11:00) on this date
      dateModified: "2026-12-01T00:00:00+11:00",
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
          name: "Microsoft Support and Training Richmond",
        },
      ],
    },
  ],
};

// Case studies shown as examples of the work (no location is implied).
// Image paths and copy are taken from caseStudies.js.
const caseStudies = [
  {
    href: "/case-studies/water-education-program-word-powerpoint-templates",
    linkText: "Read the case study",
    title: "Word and PowerPoint templates built from an InDesign design",
    description:
      "A lesson design from InDesign became working Word and PowerPoint templates, with Quick Parts and a Slide Master system for consistent, branded lessons.",
    image: "/case-studies/water-education-program-templatesLg.png",
    imageAlt:
      "Word and PowerPoint lesson templates for a water education program",
  },
  {
    href: "/case-studies/food-manufacturer-excel-costing-workbook",
    linkText: "Read the case study",
    title: "One automated costing workbook in place of many Excel files",
    description:
      "Disconnected in-house workbooks were merged into a single Excel costing system with a forms interface, automatic cost updates and an admin-only view.",
    image: "/case-studies/food-manufacturer-excel-costing-workbookLg.png",
    imageAlt: "Excel costing workbook for a food manufacturer",
  },
  {
    href: "/case-studies/manufacturing-project-setup-automation",
    linkText: "Read the case study",
    title: "A new project email turned into a built job folder in seconds",
    description:
      "A Power Automate flow reads the project email and sets up the SharePoint folders and templates automatically, cutting around 30 minutes to under a minute.",
    image: "/case-studies/manufacturing-project-setupLg.webp",
    imageAlt: "Power Automate project folder setup for a manufacturing company",
  },
];

const RichmondSupportTrainingPage = () => (
  <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
    />

    <main>
      <ServiceHero
        title="Microsoft Support and Training Richmond"
        desktopImage={richmond}
        mobileImage={richmondMob}
        altDesk="Richmond, Melbourne"
        altMob="Richmond, Melbourne"
      />
      <RichmondSupportIntro />
      <RichmondSupportFixes />
      <RichmondSupportProcess />
      <RichmondSupportRhythm />
      <RichmondSupportTraining />
      <RelatedLinks
        theme="dark"
        eyebrow="Examples of our work"
        heading="A few projects we have"
        headingAccent=" delivered recently."
        links={caseStudies}
      />
      <RichmondSupportFaq />
      <Contact />
    </main>
  </>
);

export default RichmondSupportTrainingPage;
