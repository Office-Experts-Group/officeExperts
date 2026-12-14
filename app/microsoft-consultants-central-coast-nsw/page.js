// app/microsoft-consultants-central-coast-nsw/page.js
import React from "react";
import dynamic from "next/dynamic";

import ServiceHero from "@/components/ServiceHero";
import CentralCoastIntro from "./(components)/CentralCoastIntro";

const CentralCoastServices = dynamic(
  () => import("./(components)/CentralCoastServices"),
);
const CentralCoastContext = dynamic(
  () => import("./(components)/CentralCoastContext"),
);
const CentralCoastFaq = dynamic(() => import("./(components)/CentralCoastFaq"));
const Contact = dynamic(() => import("@/components/Contact"));
const YourArea = dynamic(() => import("@/components/YourArea"));
const RelatedLinks = dynamic(() => import("@/components/RelatedLinks"));

import {
  generateLocalBusinessSchema,
  generateWebSiteSchema,
  generateProfessionalServiceSchema,
} from "@/utils/schemaGenerators";

import centralCoast from "@/public/pageHeros/centralCoast.webp";
import centralCoastMob from "@/public/pageHeros/mob/centralCoastMob.webp";

const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-consultants-central-coast-nsw";

const PAGE_DESCRIPTION =
  "Microsoft consultants for the NSW Central Coast, helping businesses improve reporting, streamline manual processes and connect their systems.";

const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateLocalBusinessSchema({
      pageUrl: PAGE_URL,
      city: "Central Coast",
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
      name: "Microsoft Consultants Central Coast NSW | Office Experts",
      description: PAGE_DESCRIPTION,
      about: { "@id": `${PAGE_URL}#localbusiness` },
      isPartOf: {
        "@id": "https://www.officeexperts.com.au#website",
      },
      datePublished: "2026-10-20T00:00:00+11:00",
      dateModified: "2026-10-20T00:00:00+11:00",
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
          name: "Microsoft Consultants Central Coast NSW",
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
          title="Microsoft Consultants Central Coast NSW"
          desktopImage={centralCoast}
          mobileImage={centralCoastMob}
          altDesk="Central Coast NSW coastline"
          altMob="Central Coast NSW coastline"
        />
        <CentralCoastIntro />
        <CentralCoastServices />
        <RelatedLinks
          theme="dark"
          eyebrow="A few of our projects"
          heading="Practical tools"
          headingAccent="at work"
          links={[
            {
              href: "/case-studies/food-manufacturer-excel-costing-workbook",
              title: "One costing system for a food manufacturer",
              description:
                "Disconnected workbooks became a single Excel system that updates costs and margins automatically.",
              image:
                "/case-studies/food-manufacturer-excel-costing-workbookLg.png",
              linkText: "See our Excel costing workbook",
            },
            {
              href: "/case-studies/golf-supplier-sales-data-consolidation",
              title: "A year of supplier files in one summary",
              description:
                "Power Query and Power Pivot combine supplier sales files and compare results year on year.",
              image: "/case-studies/on-course-golf-sales-summaryLg.png",
              linkText: "See our supplier sales consolidation",
            },
            {
              href: "/case-studies/research-organisation-access-kanban-planner",
              title: "A Kanban planner inside Microsoft Access",
              description:
                "Drag and drop task columns and due date highlighting, built into the database the client already used.",
              image: "/case-studies/research-kanban-planner-boardLg.webp",
              linkText: "See our Kanban planner for Access",
            },
          ]}
        />
        <CentralCoastContext />
        <YourArea
          place="Central Coast NSW"
          locations={["centralCoast"]}
          theme="dark"
          heading="Consultants on the"
          headingAccent="Central Coast."
        >
          <p>
            You don't need to head to Sydney or Newcastle for Microsoft
            expertise. Our Central Coast consultants help manufacturers, trades
            and service businesses replace double handling with connected Excel,
            Access and Power Platform tools, starting with the process that
            costs you the most time.
          </p>
        </YourArea>
        <CentralCoastFaq />
        <Contact />
      </main>
    </>
  );
};

export default Page;
