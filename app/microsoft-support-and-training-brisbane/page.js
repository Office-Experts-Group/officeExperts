// app/microsoft-support-and-training-brisbane/page.js
// Help-intent page: things that are broken, and people who need training.
// The build-intent sibling is /microsoft-consultants-brisbane, which owns the
// LocalBusiness schema, so this page describes a Service instead.
import React from "react";
import dynamic from "next/dynamic";

// Static imports: above the fold
import ServiceHero from "@/components/ServiceHero";
import BrisbaneSupportIntro from "./(components)/BrisbaneSupportIntro";

// Dynamically imported: below the fold
const BrisbaneSupportFixes = dynamic(
  () => import("./(components)/BrisbaneSupportFixes"),
);
const BrisbaneSupportTraining = dynamic(
  () => import("./(components)/BrisbaneSupportTraining"),
);
const BrisbaneSupportCaseStudy = dynamic(
  () => import("./(components)/BrisbaneSupportCaseStudy"),
);
const YourArea = dynamic(() => import("@/components/YourArea"));
const BrisbaneSupportFaq = dynamic(
  () => import("./(components)/BrisbaneSupportFaq"),
);
const Contact = dynamic(() => import("@/components/Contact"));

// Schema generators shared across the site
import {
  generateProfessionalServiceSchema,
  generateWebSiteSchema,
} from "@/utils/schemaGenerators";

// Hero images (the only photos on the page)
import brisbane from "@/public/pageHeros/brisbane.webp";
import brisbaneMob from "@/public/pageHeros/mob/brisbaneMob.webp";

// Keep in sync with layout.js
const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-brisbane";
const PAGE_TITLE = "Microsoft Support and Training Brisbane | Office Experts";
const PAGE_DESCRIPTION =
  "Brisbane Microsoft support and training: we fix broken Excel, Power Apps, SharePoint and Word files, then train your growing team so they stay fixed.";

// The FAQPage node is rendered inside BrisbaneSupportFaq from the same array
// as the visible questions, so the counts can never drift apart.
const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateProfessionalServiceSchema(),
    generateWebSiteSchema(),

    // ── Service ──────────────────────────────
    {
      "@type": "Service",
      "@id": `${PAGE_URL}#service`,
      name: "Microsoft Support and Training in Brisbane",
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
        { "@type": "City", name: "Brisbane" },
        { "@type": "State", name: "Queensland" },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Brisbane Support and Training",
        itemListElement: [
          "One-off Microsoft fixes",
          "Workbook, app and site health checks",
          "Ongoing Microsoft support",
          "Solution handover and owner training",
          "Rollout workshops",
          "New-starter walkthroughs",
        ].map((name) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name },
        })),
      },
    },

    // ── WebPage ──────────────────────────────
    {
      "@type": "WebPage",
      "@id": PAGE_URL,
      url: PAGE_URL,
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      about: { "@id": `${PAGE_URL}#service` },
      isPartOf: { "@id": "https://www.officeexperts.com.au#website" },
      datePublished: "2025-03-13T00:00:00+00:00",
      dateModified: "2026-11-30T00:00:00+10:00",
      breadcrumb: { "@id": `${PAGE_URL}#breadcrumb` },
      inLanguage: "en-AU",
      potentialAction: [{ "@type": "ReadAction", target: [PAGE_URL] }],
    },

    // ── BreadcrumbList: Home › Locations › page ──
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
          name: "Microsoft Support and Training Brisbane",
        },
      ],
    },
  ],
};

const BrisbaneSupportTrainingPage = () => (
  <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
    />

    <main>
      <ServiceHero
        title="Microsoft Support and Training Brisbane"
        desktopImage={brisbane}
        mobileImage={brisbaneMob}
        altDesk="Brisbane city skyline"
        altMob="Brisbane River and city skyline"
      />
      <BrisbaneSupportIntro />
      <BrisbaneSupportFixes />
      <BrisbaneSupportTraining />
      <BrisbaneSupportCaseStudy />
      <YourArea
        place="Brisbane"
        locations={["brisbane"]}
        eyebrow="Brisbane team"
        heading="The people who can"
        headingAccent="be in the room."
        theme="dark"
      ></YourArea>

      <BrisbaneSupportFaq />
      <Contact />
    </main>
  </>
);

export default BrisbaneSupportTrainingPage;
