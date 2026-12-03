// app/microsoft-support-and-training-wollongong/page.js
import React from "react";
import dynamic from "next/dynamic";

// Static imports: above the fold
import ServiceHero from "@/components/ServiceHero";
import WollongongSupportIntro from "./(components)/WollongongSupportIntro";

// Dynamic imports: below the fold (still rendered on the server)
const WollongongSupportFixes = dynamic(
  () => import("./(components)/WollongongSupportFixes"),
);
const WollongongSupportTraining = dynamic(
  () => import("./(components)/WollongongSupportTraining"),
);
const WollongongSupportFaq = dynamic(
  () => import("./(components)/WollongongSupportFaq"),
);
const RelatedLinks = dynamic(() => import("@/components/RelatedLinks"));
const YourArea = dynamic(() => import("@/components/YourArea"));
const Contact = dynamic(() => import("@/components/Contact"));

// Schema helpers shared across pages. No LocalBusiness here: the consultants page
// owns that entity, so the two Wollongong pages do not compete as one business.
import {
  generateProfessionalServiceSchema,
  generateWebSiteSchema,
} from "@/utils/schemaGenerators";

// Hero images
import wollongong from "@/public/pageHeros/wollongong.webp";
import wollongongMob from "@/public/pageHeros/mob/wollongongMob.webp";

// Kept in step with the same constants in layout.js
const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-wollongong";
const PAGE_TITLE = "Microsoft Support and Training Wollongong | Office Experts";
const PAGE_DESCRIPTION =
  "Support and coaching for Excel, Word, Access, Power Platform and Copilot, delivered to Illawarra teams onsite or remotely by senior developers";

const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateProfessionalServiceSchema(),
    generateWebSiteSchema(),

    // ── Service ──
    {
      "@type": "Service",
      "@id": `${PAGE_URL}#service`,
      name: "Microsoft Support and Training Wollongong",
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
        { "@type": "City", name: "Wollongong" },
        { "@type": "AdministrativeArea", name: "New South Wales" },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Support and training services",
        itemListElement: [
          "Excel, Word and PowerPoint troubleshooting and repair",
          "Access and SQL Server database support",
          "Power Apps, Power Automate and Power BI support",
          "Microsoft 365, SharePoint and Copilot support",
          "Live Microsoft training sessions and workshops",
        ].map((name) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name },
        })),
      },
    },

    // ── WebPage ──
    {
      "@type": "WebPage",
      "@id": PAGE_URL,
      url: PAGE_URL,
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      about: { "@id": `${PAGE_URL}#service` },
      isPartOf: { "@id": "https://www.officeexperts.com.au#website" },
      datePublished: "2025-03-13T00:00:00+00:00",
      // NSW is on daylight saving in December, so +11:00
      dateModified: "2026-12-02T00:00:00+11:00",
      breadcrumb: { "@id": `${PAGE_URL}#breadcrumb` },
      inLanguage: "en-AU",
      potentialAction: [{ "@type": "ReadAction", target: [PAGE_URL] }],
    },

    // ── BreadcrumbList: Home, then the page (no Locations level) ──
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
          name: "Microsoft Support and Training Wollongong",
        },
      ],
    },
  ],
};

const WollongongSupportTrainingPage = () => (
  <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
    />

    <main>
      <ServiceHero
        title="Microsoft Support and Training Wollongong"
        desktopImage={wollongong}
        mobileImage={wollongongMob}
        altDesk="Wollongong city and coastline"
        altMob="Wollongong city and coastline"
      />
      <WollongongSupportIntro />
      <WollongongSupportFixes />
      {/* Case studies: examples of the same kind of problem, never implied to be local clients */}
      <RelatedLinks
        theme="dark"
        eyebrow="Examples of our work"
        heading="Problems from the past we have"
        headingAccent="already solved."
        links={[
          {
            href: "/case-studies/community-services-excel-consolidation-rebuild",
            linkText: "See the rebuild",
            title:
              "Replacing a 400MB linked spreadsheet with a one-click Power Query refresh",
            description:
              "Four location workbooks and a 400MB linked file were rebuilt as a row-based template and consolidated with a single Power Query refresh.",
            image: "/case-studies/community-services-excelLg.png",
            imageAlt:
              "Excel workbooks consolidated with Power Query for a community services organisation",
          },
          {
            href: "/case-studies/sporting-goods-agentic-ai-customer-service",
            linkText: "Explore the AI agents",
            title:
              "Resolving customer service tickets end to end in 3 hours instead of 48",
            description:
              "Chained AI agents on Power Automate and Power Apps now resolve two-thirds of customer service tickets with no human intervention.",
            image:
              "/case-studies/sporting-goods-agentic-customer-serviceLg.png",
            imageAlt:
              "Chained AI agents resolving customer service tickets for a sporting goods business",
          },
          {
            href: "/case-studies/golf-supplier-sales-data-consolidation",
            linkText: "See how the files were combined",
            title:
              "Turning a year of scattered supplier sales files into one automated summary",
            description:
              "Dozens of yearly supplier files were combined automatically with Power Query and Power Pivot, with year-on-year comparisons by supplier, member and quarter.",
            image: "/case-studies/on-course-golf-sales-summaryLg.png",
            imageAlt:
              "Supplier sales summary built from many files with Power Query and Power Pivot",
          },
        ]}
      />
      <WollongongSupportTraining />

      {/* Renders only because meetTheTeam.js has a Wollongong match */}
      <YourArea
        place="Wollongong"
        locations={["wollongong"]}
        theme="dark"
        heading="One person local,"
        headingAccent="a national team behind."
      >
        <p>
          One of our senior analyst programmers is based in Wollongong, so a
          handover or workshop in the room is realistic when it is worth the
          trip. Day to day, support and training usually run over Teams and
          screen-share, with colleagues from the national team joining when a
          job needs another specialty.
        </p>
      </YourArea>

      <WollongongSupportFaq />
      <Contact />
    </main>
  </>
);

export default WollongongSupportTrainingPage;
