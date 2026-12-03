// microsoft-support-and-training-melbourne/page.js
import React from "react";
import dynamic from "next/dynamic";

// Static imports: above the fold
import ServiceHero from "@/components/ServiceHero";
import MelbourneSupportIntro from "./(components)/MelbourneSupportIntro";

// Dynamically imported: below the fold
const MelbourneSupportFixes = dynamic(
  () => import("./(components)/MelbourneSupportFixes"),
);
const MelbourneSupportTraining = dynamic(
  () => import("./(components)/MelbourneSupportTraining"),
);
const MelbourneSupportFaq = dynamic(
  () => import("./(components)/MelbourneSupportFaq"),
);
const RelatedLinks = dynamic(() => import("@/components/RelatedLinks"));
const YourArea = dynamic(() => import("@/components/YourArea"));
const Contact = dynamic(() => import("@/components/Contact"));

// Schema generators shared across all pages (no LocalBusiness on support pages,
// so this page and the consultants page don't compete as the same entity)
import {
  generateProfessionalServiceSchema,
  generateWebSiteSchema,
} from "@/utils/schemaGenerators";

// Hero images
import melbourne from "@/public/pageHeros/melbourne.webp";
import melbourneMob from "@/public/pageHeros/mob/melbourneMob.webp";

// Constants kept in sync with layout.js
const SITE_URL = "https://www.officeexperts.com.au";
const PAGE_URL = `${SITE_URL}/microsoft-support-and-training-melbourne`;
const PAGE_TITLE = "Microsoft Support and Training Melbourne | Office Experts";
const PAGE_DESCRIPTION =
  "Get expert Microsoft support in Melbourne for Excel, Word, Access, Power BI and Microsoft 365. We troubleshoot issues, repair existing solutions and provide practical training.";

const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateProfessionalServiceSchema(),
    generateWebSiteSchema(),

    // ── Service ──────────────────────────────
    {
      "@type": "Service",
      "@id": `${PAGE_URL}#service`,
      name: "Microsoft Support and Training Melbourne",
      serviceType: "Microsoft software support and training",
      description: PAGE_DESCRIPTION,
      url: PAGE_URL,
      provider: {
        "@type": "Organization",
        name: "Office Experts Group",
        url: SITE_URL,
        telephone: "1300102810",
        email: "consult@officeexperts.com.au",
      },
      areaServed: [
        { "@type": "City", name: "Melbourne" },
        { "@type": "AdministrativeArea", name: "Victoria" },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Support and Training Services",
        itemListElement: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Microsoft file and database repair",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Month-end and EOFY workbook health checks",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Microsoft training for finance and operations teams",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Power BI and Power Platform support",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Copilot training and adoption",
            },
          },
        ],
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
      isPartOf: { "@id": `${SITE_URL}#website` },
      datePublished: "2025-03-13T00:00:00+00:00",
      // Melbourne is on daylight saving (+11:00) on this date
      dateModified: "2026-11-30T00:00:00+11:00",
      breadcrumb: { "@id": `${PAGE_URL}#breadcrumb` },
      inLanguage: "en-AU",
      potentialAction: [{ "@type": "ReadAction", target: [PAGE_URL] }],
    },

    // ── BreadcrumbList: Home › page (no Locations level) ──
    {
      "@type": "BreadcrumbList",
      "@id": `${PAGE_URL}#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: SITE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Microsoft Support and Training Melbourne",
        },
      ],
    },
  ],
};

// The FAQPage schema is rendered inside MelbourneSupportFaq from the same
// array as the visible questions, so the two counts always match.

const Page = () => {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
      />

      <main>
        <ServiceHero
          title="Microsoft Support and Training Melbourne"
          desktopImage={melbourne}
          mobileImage={melbourneMob}
          altDesk="Melbourne city skyline"
          altMob="Melbourne city skyline"
        />
        <MelbourneSupportIntro />
        <MelbourneSupportFixes />
        <RelatedLinks
          theme="dark"
          eyebrow="Case studies"
          heading="Examples of the work"
          headingAccent="behind these fixes"
          links={[
            {
              href: "/case-studies/community-services-excel-consolidation-rebuild",
              linkText: "See the Excel rebuild",
              title: "Rebuilding a 400MB community services workbook",
              description:
                "A community services organisation had outgrown a 400MB Excel file that was slow, fragile and hard to trust. We consolidated the data and rebuilt the workbook so the team could rely on it again.",
              image: "/case-studies/community-services-excelLg.png",
              imageAlt:
                "Consolidated Excel workbook for a community services organisation",
            },
            {
              href: "/case-studies/retail-analytics-automated-review-deck-generator",
              linkText: "See how the decks are produced",
              title: "Review decks generated automatically from analytics data",
              description:
                "A retail analytics team was assembling review presentations by hand each cycle. We built a generator that produces the PowerPoint deck from the reporting data, so the figures always match the source.",
              image: "/case-studies/retail-analytics-deck-generatorLg.png",
              imageAlt:
                "Automatically generated retail analytics review presentation",
            },
            {
              href: "/case-studies/environmental-consultancy-word-template-rebuild",
              linkText: "See how we did it",
              title: "Rebuilding a beautifully designed Word template",
              description:
                "The client’s new Word templates looked exactly right, but hadn’t been built the way Word needs to be built, which made them inefficient to use and prone to formatting errors. We rebuilt the entire suite on proper styles, headings and page structure, keeping the approved design intact.",
              image:
                "/case-studies/environmental-consultancy-word-template-rebuildLg.png",
              imageAlt:
                "Word template suite rebuilt on proper styles and page structure",
            },
          ]}
        />
        <MelbourneSupportTraining />

        {/* Melbourne has four local people in meetTheTeam.js */}
        <YourArea
          place="Melbourne"
          locations={["melbourne"]}
          theme="dark"
          heading="Your local"
          headingAccent="support team."
        >
          <p>
            Four of our consultants are based in Melbourne. They handle most
            fixes and training sessions over Teams and screen-share, and can
            come to your office when being in the room helps. Anything bigger is
            backed by the national team.
          </p>
        </YourArea>

        <MelbourneSupportFaq />
        <Contact />
      </main>
    </>
  );
};

export default Page;
