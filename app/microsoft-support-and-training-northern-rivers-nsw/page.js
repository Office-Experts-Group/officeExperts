// app/microsoft-support-and-training-northern-rivers-nsw/page.js
import React from "react";
import dynamic from "next/dynamic";

// Static imports: above the fold
import ServiceHero from "@/components/ServiceHero";
import NorthernRiversSupportIntro from "./(components)/NorthernRiversSupportIntro";

// Dynamically imported: below the fold
const NorthernRiversSupportFixes = dynamic(
  () => import("./(components)/NorthernRiversSupportFixes"),
);
const NorthernRiversSupportTraining = dynamic(
  () => import("./(components)/NorthernRiversSupportTraining"),
);
const NorthernRiversSupportFaq = dynamic(
  () => import("./(components)/NorthernRiversSupportFaq"),
);
const RelatedLinks = dynamic(() => import("@/components/RelatedLinks"));
const YourArea = dynamic(() => import("@/components/YourArea"));
const Contact = dynamic(() => import("@/components/Contact"));

// Schema generators shared across all pages (no LocalBusiness here: the
// consultants page is the Northern Rivers entity, this page is the service)
import {
  generateWebSiteSchema,
  generateProfessionalServiceSchema,
} from "@/utils/schemaGenerators";

// Hero images
import northernRivers from "@/public/pageHeros/northernRivers.webp";
import northernRiversMob from "@/public/pageHeros/mob/northernRiversMob.webp";

// Keep these constants in sync with layout.js
const SITE_URL = "https://www.officeexperts.com.au";
const PAGE_URL = `${SITE_URL}/microsoft-support-and-training-northern-rivers-nsw`;
const PAGE_TITLE = "Microsoft Support and Training Northern Rivers NSW";
const PAGE_DESCRIPTION =
  "Get expert Microsoft support across the Northern Rivers NSW. We troubleshoot Excel, Word, Access and Power Platform issues, repair existing solutions and provide practical team training.";

// Places we can visit in person, used for areaServed
const placesServed = ["Tweed Heads", "Byron Bay", "Lismore", "Ballina"];

const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateProfessionalServiceSchema(),
    generateWebSiteSchema(),

    // ── Service ──────────────────────────────
    {
      "@type": "Service",
      "@id": `${PAGE_URL}#service`,
      name: "Microsoft support and training in the Northern Rivers",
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
        { "@type": "AdministrativeArea", name: "Northern Rivers" },
        { "@type": "State", name: "New South Wales" },
        ...placesServed.map((name) => ({ "@type": "City", name })),
      ],
      availableChannel: {
        "@type": "ServiceChannel",
        serviceType:
          "Remote by screen-share, or on site in the Northern Rivers",
        availableLanguage: "English",
      },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Support and training",
        itemListElement: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Repair of Excel, Word, Access, Outlook and Power Platform files",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Microsoft 365 and SharePoint support",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Staff training in Microsoft Office, Power Platform and Copilot",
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
      datePublished: "2025-03-13T00:00:00+11:00",
      dateModified: "2026-12-01T00:00:00+11:00",
      breadcrumb: { "@id": `${PAGE_URL}#breadcrumb` },
      inLanguage: "en-AU",
      potentialAction: [{ "@type": "ReadAction", target: [PAGE_URL] }],
    },

    // ── BreadcrumbList: Home > page, no Locations level ──
    {
      "@type": "BreadcrumbList",
      "@id": `${PAGE_URL}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        {
          "@type": "ListItem",
          position: 2,
          name: "Microsoft Support and Training Northern Rivers NSW",
        },
      ],
    },
  ],
};

const NorthernRiversSupport = () => (
  <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
    />

    <main>
      <ServiceHero
        title="Microsoft Support and Training Northern Rivers, NSW"
        desktopImage={northernRivers}
        mobileImage={northernRiversMob}
        altDesk="Coffs Harbour Jetty"
        altMob="Northern Rivers region of New South Wales"
      />
      <NorthernRiversSupportIntro />
      <NorthernRiversSupportFixes />
      {/* Case studies are from clients across Australia, none is presented as local */}
      <RelatedLinks
        theme="dark"
        eyebrow="Case studies"
        heading="Real fixes and builds"
        headingAccent="from clients across Australia"
        links={[
          {
            href: "/case-studies/building-consultants-inspection-crm",
            linkText: "See the inspection pipeline",
            title: "Building inspection enquiries to ready-to-send quotes",
            description:
              "Manual enquiry handling gave way to a connected SharePoint, Power Apps and Power Automate pipeline that produces quotes ready to email.",
            image: "/case-studies/gm-building-consultants-inspection-crmLg.png",
            imageAlt:
              "Building inspection enquiry and quote pipeline built with the Power Platform",
          },
          {
            href: "/case-studies/food-manufacturer-excel-costing-workbook",
            linkText: "See the costing workbook",
            title: "One costing system for a food manufacturer",
            description:
              "A set of disconnected Excel workbooks became one costing system, with entry forms, state-based margins and Admin-only data protection.",
            image:
              "/case-studies/food-manufacturer-excel-costing-workbookLg.png",
            imageAlt:
              "Automated Excel costing workbook for a food manufacturer",
          },
          {
            href: "/case-studies/healthcare-patient-form-followup-automation",
            linkText: "Read the automation case study",
            title: "Patient form follow-up for around 1,000 patients",
            description:
              "Scheduled Power Automate flows remind, escalate and close off patient forms automatically.",
            image: "/case-studies/healthcare-form-followupLg.webp",
            imageAlt: "Power Automate patient form follow-up flows",
          },
        ]}
      />
      <NorthernRiversSupportTraining />

      {/* Renders only because meetTheTeam.js has five Northern Rivers people */}
      <YourArea
        place="Northern Rivers NSW"
        locations={["northernRivers"]}
        theme="dark"
        eyebrow="Local support"
        heading="Support from people"
        headingAccent="who live here."
      >
        <p>
          Five of our team are based in the Northern Rivers, from our managing
          director to the designers behind our Word and PowerPoint work and our
          Access and Excel specialist.
        </p>
      </YourArea>

      <NorthernRiversSupportFaq />
      <Contact />
    </main>
  </>
);

export default NorthernRiversSupport;
