// app/microsoft-support-and-training-gold-coast/page.js
// Gold Coast support and training page (help intent: fix what already exists and
// train the people who use it). Its sibling, /microsoft-consultants-gold-coast,
// covers building new things; the two pages link to each other from the intro copy.
import React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";

import ServiceHero from "@/components/ServiceHero";
import GoldCoastSupportIntro from "./(components)/GoldCoastSupportIntro";

import goldCoast from "@/public/pageHeros/goldCoast.webp";
import goldCoastMob from "@/public/pageHeros/mob/goldCoastMob.webp";

// No LocalBusiness on the support pages, so they don't compete with the consultants page
import {
  generateProfessionalServiceSchema,
  generateWebSiteSchema,
} from "@/utils/schemaGenerators";

// Everything below the first segment is split into its own chunk
const GoldCoastSupportFixes = dynamic(
  () => import("./(components)/GoldCoastSupportFixes"),
);
const GoldCoastSupportRhythm = dynamic(
  () => import("./(components)/GoldCoastSupportRhythm"),
);
const GoldCoastSupportTraining = dynamic(
  () => import("./(components)/GoldCoastSupportTraining"),
);
const GoldCoastSupportFaq = dynamic(
  () => import("./(components)/GoldCoastSupportFaq"),
);
const YourArea = dynamic(() => import("@/components/YourArea"));
const Contact = dynamic(() => import("@/components/Contact"));

// Keep these constants in sync with layout.js
const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-gold-coast";
const PAGE_TITLE = "Microsoft Support and Training Gold Coast | Office Experts";
const PAGE_DESCRIPTION =
  "Excel, Word, Access, Power Platform and Copilot help for Gold Coast teams: fixes before the holiday rush and training on your own files.";

// The FAQPage schema is rendered inside GoldCoastSupportFaq from the same
// array as the visible questions, so it is not repeated here.
const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateProfessionalServiceSchema(),
    generateWebSiteSchema(),

    {
      "@type": "Service",
      "@id": `${PAGE_URL}#service`,
      name: "Microsoft Support and Training Gold Coast",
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
        { "@type": "City", name: "Gold Coast" },
        { "@type": "AdministrativeArea", name: "Queensland" },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Microsoft support and training for Gold Coast businesses",
        itemListElement: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Repair and support for Excel, Word, Access, PowerPoint and Outlook",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Fixes for Power Apps, Power Automate and Power BI",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "SharePoint, Teams and Microsoft 365 support",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Copilot and AI agent support",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Health checks before busy periods",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Staff training on your own files and templates",
            },
          },
        ],
      },
    },

    {
      "@type": "WebPage",
      "@id": PAGE_URL,
      url: PAGE_URL,
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      about: { "@id": `${PAGE_URL}#service` },
      isPartOf: {
        "@id": "https://www.officeexperts.com.au#website",
      },
      datePublished: "2025-03-13T00:00:00+00:00",
      // Gold Coast is UTC+10:00 all year (no daylight saving)
      dateModified: "2026-11-30T00:00:00+10:00",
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
          name: "Microsoft Support and Training Gold Coast",
        },
      ],
    },
  ],
};

const GoldCoastSupportTrainingPage = () => (
  <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
    />

    <main>
      <ServiceHero
        title="Microsoft Support and Training Gold Coast"
        desktopImage={goldCoast}
        mobileImage={goldCoastMob}
        altDesk="Gold Coast coastline and city skyline"
        altMob="Gold Coast coastline and city skyline"
      />

      <GoldCoastSupportIntro />
      <GoldCoastSupportFixes />
      <GoldCoastSupportRhythm />
      <GoldCoastSupportTraining />

      {/* Renders only when meetTheTeam.js has Gold Coast people */}
      <YourArea
        place="Gold Coast"
        locations={["goldCoast"]}
        theme="dark"
        heading="Meet your"
        headingAccent="Gold Coast consultants."
      >
        <p>
          Our Gold Coast consultants cover Excel and databases, web-to-Office
          integration, Power Platform and Dynamics 365, and Word and PowerPoint
          design. Most sessions run over Teams, with a visit in person when it
          will genuinely help, such as a workshop for a whole shift roster.{" "}
          <Link href="/meet-the-team">Meet the wider team</Link>.
        </p>
      </YourArea>

      <GoldCoastSupportFaq />
      <Contact />
    </main>
  </>
);

export default GoldCoastSupportTrainingPage;
