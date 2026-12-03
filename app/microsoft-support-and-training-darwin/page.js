// app/microsoft-support-and-training-darwin/page.js
import React from "react";
import dynamic from "next/dynamic";

// Above the fold: imported statically so they render with the first paint
import ServiceHero from "@/components/ServiceHero";
import DarwinSupportIntro from "./(components)/DarwinSupportIntro";

import darwin from "@/public/pageHeros/darwin.webp";
import darwinMob from "@/public/pageHeros/mob/darwinMob.webp";

import {
  generateProfessionalServiceSchema,
  generateWebSiteSchema,
} from "@/utils/schemaGenerators";

// Below the fold: still server-rendered, but split into their own chunks
const DarwinSupportFixes = dynamic(
  () => import("./(components)/DarwinSupportFixes"),
);
const DarwinSupportLowBandwidth = dynamic(
  () => import("./(components)/DarwinSupportLowBandwidth"),
);
const DarwinSupportTraining = dynamic(
  () => import("./(components)/DarwinSupportTraining"),
);
const RelatedLinks = dynamic(() => import("@/components/RelatedLinks"));
const DarwinSupportFaq = dynamic(
  () => import("./(components)/DarwinSupportFaq"),
);
const Contact = dynamic(() => import("@/components/Contact"));

// Keep these constants in sync with layout.js
const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-darwin";
const PAGE_TITLE = "Microsoft Support and Training Darwin | Office Experts";
const PAGE_DESCRIPTION =
  "Fixing Microsoft files that struggle on slow links, plus training for Top End teams across Excel, Word, Access, Power Platform and Copilot.";

// Case studies shown as examples of the work (not clients located in Darwin)
const relatedLinks = [
  {
    href: "/case-studies/community-services-excel-consolidation-rebuild",
    title: "Rescuing a 400MB Excel workbook",
    description:
      "A community services team had a reporting workbook too heavy to open reliably. See how it was repaired and consolidated, the same approach we take when a file is slowing everyone down.",
    linkText: "Read the case study",
    image: "/case-studies/community-services-excelLg.png",
    imageAlt: "Excel reporting workbook from the community services case study",
  },
  {
    href: "/case-studies/healthcare-patient-form-followup-automation",
    title: "Taking the chasing out of patient forms",
    description:
      "A healthcare team was following up patient forms by hand. This case study shows how a Power Automate flow took over, the kind of repeat task we also repair when a flow stops running.",
    linkText: "Read the case study",
    image: "/case-studies/healthcare-form-followupLg.webp",
    imageAlt:
      "Patient form follow-up automation from the healthcare case study",
  },
  {
    href: "/case-studies/retail-power-bi-partner-reporting-security",
    title: "Getting a Power BI report to show the right numbers",
    description:
      "A retailer needed partners to see only their own figures. See how the reporting was secured and checked, the same care we bring when a report disagrees with the source.",
    linkText: "Read the case study",
    image: "/case-studies/retail-power-bi-partner-securityLg.webp",
    imageAlt: "Power BI partner reporting from the retail case study",
  },
];

// Schema: Service (not LocalBusiness) so this page and the consultants page
// do not compete as the same entity
const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateProfessionalServiceSchema(),
    generateWebSiteSchema(),
    {
      "@type": "Service",
      "@id": `${PAGE_URL}#service`,
      name: "Microsoft Support and Training Darwin",
      serviceType: "Microsoft software support and training",
      url: PAGE_URL,
      description: PAGE_DESCRIPTION,
      provider: {
        "@type": "ProfessionalService",
        name: "Office Experts Group",
        url: "https://www.officeexperts.com.au",
        telephone: "1300102810",
        email: "consult@officeexperts.com.au",
      },
      areaServed: [
        { "@type": "City", name: "Darwin" },
        { "@type": "AdministrativeArea", name: "Northern Territory" },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Microsoft support and training",
        itemListElement: [
          "Excel support and training",
          "Word support and training",
          "Access database support and training",
          "PowerPoint and Outlook support",
          "Power Apps and Power Automate support",
          "Power BI support",
          "Microsoft 365, SharePoint and OneDrive support",
          "Copilot and AI agent training",
          "VBA and legacy macro repair",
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
      dateModified: "2026-11-30T00:00:00+09:30", // Darwin is ACST (+09:30) all year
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
          name: "Microsoft Support and Training Darwin",
        },
      ],
    },
  ],
};

const DarwinSupportTrainingPage = () => (
  <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
    />

    <main>
      <ServiceHero
        title="Microsoft Support and Training Darwin"
        desktopImage={darwin}
        mobileImage={darwinMob}
        altDesk="Waves crashing onto a beach in Darwin"
        altMob="Waves rolling onto a beach in Darwin"
      />
      <DarwinSupportIntro />
      <DarwinSupportFixes />
      <DarwinSupportLowBandwidth />
      <DarwinSupportTraining />
      <RelatedLinks
        theme="dark"
        eyebrow="Examples of our work"
        heading="Support and fixes"
        headingAccent="in practice."
        links={relatedLinks}
      />
      <DarwinSupportFaq />
      <Contact />
    </main>
  </>
);

export default DarwinSupportTrainingPage;
