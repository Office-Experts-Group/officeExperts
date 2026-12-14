// app/microsoft-consultants-sydney/page.js
import React from "react";
import dynamic from "next/dynamic";

// Above-the-fold components loaded eagerly
import ServiceHero from "@/components/ServiceHero";
import SydneyIntro from "./(components)/SydneyIntro";

// Below-the-fold components loaded dynamically for performance
const SydneyServices = dynamic(() => import("./(components)/SydneyServices"));
const SydneyContext = dynamic(() => import("./(components)/SydneyContext"));
const SydneyWhy = dynamic(() => import("./(components)/SydneyWhy"));
const Contact = dynamic(() => import("@/components/Contact"));
const YourArea = dynamic(() => import("@/components/YourArea"));
const RelatedLinks = dynamic(() => import("@/components/RelatedLinks"));

import {
  generateLocalBusinessSchema,
  generateWebSiteSchema,
  generateProfessionalServiceSchema,
} from "@/utils/schemaGenerators";

import sydney from "@/public/pageHeros/sydney.webp";
import sydneyMob from "@/public/pageHeros/mob/sydneyMob.webp";

const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-consultants-sydney";

const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateLocalBusinessSchema({
      pageUrl: PAGE_URL,
      city: "Sydney",
      regionCode: "NSW",
      nearbyAreas: [], // optional
    }),
    generateProfessionalServiceSchema(),
    generateWebSiteSchema(),

    // ── WebPage ──────────────────────────────
    {
      "@type": "WebPage",
      "@id": PAGE_URL,
      url: PAGE_URL,
      name: "Microsoft Consultants Sydney NSW",
      description:
        "Microsoft Office specialists operating nationally since 2000, with local Sydney consultants delivering expert solutions across the entire Microsoft suite.",
      about: { "@id": `${PAGE_URL}#localbusiness` },
      isPartOf: {
        "@id": "https://www.officeexperts.com.au#website",
      },
      datePublished: "2026-05-14T00:00:00+10:00",
      dateModified: "2026-12-06T00:00:00+10:00",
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
          name: "Microsoft Consultants Sydney",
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
          title="Microsoft Consultants Sydney"
          desktopImage={sydney}
          mobileImage={sydneyMob}
          altDesk="Sydney harbour and city skyline"
          altMob="Sydney harbour and city skyline"
        />
        <SydneyIntro />
        <YourArea
          place="Sydney"
          locations={["sydney"]}
          theme="dark"
          heading="Your Sydney"
          headingAccent="development partners."
        >
          <p>
            Our Sydney consultants help organisations get more from the data
            they already hold. They can connect Excel, SQL Server, Power BI and
            your business applications, turning manual month-end routines into
            reliable reporting, with specialists across Australia ready to
            support larger builds.
          </p>
        </YourArea>
        <RelatedLinks
          theme="light"
          eyebrow="Previous work"
          heading="Data-driven solutions"
          headingAccent="in action"
          links={[
            {
              href: "/case-studies/automated-proposal-generation-in-microsoft",
              title: "50-page proposals from a database",
              description:
                "A Sydney window installer's staff select sections and the finished Word document is generated.",
              image: "/case-studies/windowline-proposals-databaseLg.png",
              linkText: "See our Word document generator",
            },
            {
              href: "/case-studies/financial-services-ai-risk-compliance-automation",
              title: "Compliance reviews cut from six hours to one",
              description:
                "A live SharePoint risk register and AI agents gave every identified risk a named owner.",
              image:
                "/case-studies/financial-services-compliance-automationLg.png",
              linkText: "Explore our AI compliance automation",
            },
            {
              href: "/case-studies/retail-analytics-automated-review-deck-generator",
              title: "A 660-slide deck in under five minutes",
              description:
                "A Python tool queries Power BI and assembles a branded retailer review deck in one click.",
              image: "/case-studies/retail-analytics-deck-generatorLg.png",
              linkText: "See our automated PowerPoint deck generator",
            },
          ]}
        />
        <SydneyServices />
        <SydneyContext />
        <SydneyWhy />
        <Contact />
      </main>
    </>
  );
};

export default Page;
