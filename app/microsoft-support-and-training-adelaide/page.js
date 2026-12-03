// app/microsoft-support-and-training-adelaide/page.js
// Support and training page for Adelaide (help intent). The build-intent
// sibling is /microsoft-consultants-adelaide; the two are cross-linked from
// their intro components and use different schema so they don't compete.
import React from "react";
import dynamic from "next/dynamic";

// Static imports: above the fold
import ServiceHero from "@/components/ServiceHero";
import AdelaideSupportIntro from "./(components)/AdelaideSupportIntro";

// Dynamically imported: below the fold
const AdelaideSupportFixes = dynamic(
  () => import("./(components)/AdelaideSupportFixes"),
);
const AdelaideSupportOptions = dynamic(
  () => import("./(components)/AdelaideSupportOptions"),
);
const AdelaideSupportTraining = dynamic(
  () => import("./(components)/AdelaideSupportTraining"),
);
const AdelaideSupportFaq = dynamic(
  () => import("./(components)/AdelaideSupportFaq"),
);
const Contact = dynamic(() => import("@/components/Contact"));

// Shared schema nodes (Organisation-level ProfessionalService and WebSite).
// No LocalBusiness here: that belongs to the consultants page for Adelaide.
import {
  generateWebSiteSchema,
  generateProfessionalServiceSchema,
} from "@/utils/schemaGenerators";

// Hero images (same stock skyline as the consultants page; the only photo here)
import adelaide from "@/public/pageHeros/adelaide.webp";
import adelaideMob from "@/public/pageHeros/mob/adelaideMob.webp";

const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-adelaide";
const PAGE_TITLE = "Microsoft Support and Training Adelaide | Office Experts";
const PAGE_DESCRIPTION =
  "Microsoft support and training for Adelaide teams, booked on SA time: Excel, Word, Access, Power Platform and Copilot fixes, plus training on your own files.";

// The real offers on this page, listed in the Service node's OfferCatalog
const offers = [
  "One-off Microsoft fixes",
  "Health checks for critical files, databases and flows",
  "Ongoing support arrangement",
  "Handover and train-the-trainer sessions",
  "One-on-one training on your own files",
  "Small-team Microsoft training workshops",
  "Microsoft 365 Copilot adoption training",
];

const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateProfessionalServiceSchema(),
    generateWebSiteSchema(),

    // ── Service ──────────────────────────────
    {
      "@type": "Service",
      "@id": `${PAGE_URL}#service`,
      name: "Microsoft Support and Training in Adelaide",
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
        { "@type": "City", name: "Adelaide" },
        { "@type": "State", name: "South Australia" },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Microsoft support and training services",
        itemListElement: offers.map((name) => ({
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
      // Matches the other pages for now; the #website @id mismatch is being
      // fixed once, site-wide, in utils/schemaGenerators.js
      isPartOf: {
        "@id": "https://www.officeexperts.com.au#website",
      },
      datePublished: "2025-03-13T00:00:00+10:30",
      dateModified: "2026-11-24T00:00:00+10:30",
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
          name: "Locations",
          item: "https://www.officeexperts.com.au/locations",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "Microsoft Support and Training Adelaide",
        },
      ],
    },

    // FAQPage is rendered inside AdelaideSupportFaq from the same array as
    // the visible questions, so the two counts always match.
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
          title="Microsoft Support and Training Adelaide"
          desktopImage={adelaide}
          mobileImage={adelaideMob}
          altDesk="Adelaide city skyline"
          altMob="Adelaide city skyline"
        />
        <AdelaideSupportIntro />
        <AdelaideSupportFixes />
        <AdelaideSupportOptions />
        <AdelaideSupportTraining />
        <AdelaideSupportFaq />
        <Contact />
      </main>
    </>
  );
};

export default Page;
