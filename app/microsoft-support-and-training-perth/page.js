// app/microsoft-support-and-training-perth/page.js
import React from "react";
import dynamic from "next/dynamic";

// Static imports: above the fold
import ServiceHero from "@/components/ServiceHero";
import PerthSupportIntro from "./(components)/PerthSupportIntro";

// Dynamically imported: below the fold
const PerthSupportFixes = dynamic(
  () => import("./(components)/PerthSupportFixes"),
);
const PerthSupportTraining = dynamic(
  () => import("./(components)/PerthSupportTraining"),
);
const RelatedLinks = dynamic(() => import("@/components/RelatedLinks"));
const YourArea = dynamic(() => import("@/components/YourArea"));
const PerthSupportFaq = dynamic(() => import("./(components)/PerthSupportFaq"));
const Contact = dynamic(() => import("@/components/Contact"));

// Schema generators shared across the site (no LocalBusiness on support pages, so
// this page and /microsoft-consultants-perth don't compete as the same entity)
import {
  generateProfessionalServiceSchema,
  generateWebSiteSchema,
} from "@/utils/schemaGenerators";

// Hero images
import perth from "@/public/pageHeros/perth.webp";
import perthMob from "@/public/pageHeros/mob/perthMob.webp";

// Kept in sync with the constants in layout.js
const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-perth";
const PAGE_TITLE = "Microsoft Support and Training Perth | Office Experts";
const PAGE_DESCRIPTION =
  "Perth-based Microsoft specialists part of a national team. We fix Excel, Access, Power BI and Power Platform problems, then train your team to use them.";

const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateProfessionalServiceSchema(),
    generateWebSiteSchema(),

    // ── Service ──────────────────────────────
    {
      "@type": "Service",
      "@id": `${PAGE_URL}#service`,
      name: "Microsoft Support and Training in Perth",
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
        { "@type": "City", name: "Perth" },
        { "@type": "AdministrativeArea", name: "Western Australia" },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Microsoft support and training in Perth",
        itemListElement: [
          "Excel and VBA repair and health checks",
          "Access and SQL Server database support",
          "Power BI report repair and clean-up",
          "Power Automate and Power Apps fixes",
          "Word, PowerPoint and Outlook template support",
          "Microsoft 365, Teams and SharePoint support",
          "Copilot and AI tool training",
          "Microsoft Office training for teams",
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
      isPartOf: {
        "@id": "https://www.officeexperts.com.au#website",
      },
      datePublished: "2025-03-13T00:00:00+00:00",
      dateModified: "2026-12-01T00:00:00+08:00",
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

    // ── BreadcrumbList: Home > page (no Locations level) ──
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
          name: "Microsoft Support and Training Perth",
        },
      ],
    },
  ],
};

const PerthSupportTrainingPage = () => {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
      />

      <main>
        <ServiceHero
          title="Microsoft Support and Training Perth"
          desktopImage={perth}
          mobileImage={perthMob}
          altDesk="Perth, Western Australia"
          altMob="Perth, Western Australia"
        />
        <PerthSupportIntro />
        <PerthSupportFixes />
        <YourArea
          place="Perth"
          locations={["perth"]}
          heading="Two Perth specialists,"
          headingAccent="one national team."
          theme="dark"
        >
          <p>
            Two of our senior analyst programmers are based in Perth, covering
            Power Platform, Excel, VBA, Access, SQL Server and Power BI. They
            work Perth hours and can run training and workshops across the metro
            area, with the wider national team joining when a job needs more
            depth.
          </p>
        </YourArea>
        <PerthSupportTraining />
        <RelatedLinks
          theme="dark"
          eyebrow="Case Studies"
          heading="Repair and rebuild work"
          headingAccent="in practice"
          links={[
            {
              href: "/case-studies/community-services-excel-consolidation-rebuild",
              linkText: "See how the workbook was rebuilt",
              title: "Rebuilding a 400MB Excel reporting file",
              description:
                "A community services organisation ran its reporting from an Excel file that had grown to around 400MB. We consolidated the data and rebuilt the workbook so it opens quickly and can be maintained by the team that uses it.",
              image: "/case-studies/community-services-excelLg.png",
              imageAlt:
                "Excel reporting workbook rebuilt for a community services organisation",
            },
            {
              href: "/case-studies/retail-analytics-automated-review-deck-generator",
              linkText: "Explore the deck generator",
              title: "Turning Power BI figures into review decks automatically",
              description:
                "A retail analytics team was building its review presentations by hand from reporting data. We automated the deck generation from Power BI, so each review starts from a finished, consistent PowerPoint.",
              image: "/case-studies/retail-analytics-deck-generatorLg.png",
              imageAlt:
                "Automated PowerPoint review deck generated from Power BI data",
            },
            {
              href: "/case-studies/film-crew-booking-system-access-nextjs-rebuild",
              linkText: "See the Azure SQL migration",
              title: "Migrating a VM-locked Access 2000 database to Azure",
              description:
                "The client's entire crew booking operation ran on a native Access 2000 database that would only work inside a virtual machine, with no way for its website to connect to it. We moved the data onto Azure SQL Server, rebuilt the Access front end on the OEG Access framework, and rewrote the WordPress website in Next.js with a direct connection to the cloud database. The new site loads 10x faster.",
              image: "/case-studies/film-crew-booking-system-rebuildLg.png",
              imageAlt:
                "Access booking system and Next.js website on Azure SQL Server for a freelance film and screen crew agency",
            },
          ]}
        />
        <PerthSupportFaq />
        <Contact />
      </main>
    </>
  );
};

export default PerthSupportTrainingPage;
