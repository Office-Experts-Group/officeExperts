// app/microsoft-support-and-training-canberra/page.js
import React from "react";
import dynamic from "next/dynamic";

// Static imports: above the fold
import ServiceHero from "@/components/ServiceHero";
import CanberraSupportIntro from "./(components)/CanberraSupportIntro";

// Dynamically imported: below the fold
const CanberraSupportFixes = dynamic(
  () => import("./(components)/CanberraSupportFixes"),
);
const CanberraSupportLockdown = dynamic(
  () => import("./(components)/CanberraSupportLockdown"),
);
const CanberraSupportTraining = dynamic(
  () => import("./(components)/CanberraSupportTraining"),
);
const CanberraSupportFaq = dynamic(
  () => import("./(components)/CanberraSupportFaq"),
);
const RelatedLinks = dynamic(() => import("@/components/RelatedLinks"));
const YourArea = dynamic(() => import("@/components/YourArea"));
const Contact = dynamic(() => import("@/components/Contact"));

// Schema generators shared across the site
import {
  generateProfessionalServiceSchema,
  generateWebSiteSchema,
} from "@/utils/schemaGenerators";

// Hero images
import canberra from "@/public/pageHeros/canberra.webp";
import canberraMob from "@/public/pageHeros/mob/canberraMob.webp";

// Keep PAGE_URL, PAGE_TITLE and PAGE_DESCRIPTION in sync with layout.js
const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-canberra";
const PAGE_TITLE = "Microsoft Support and Training Canberra | Office Experts";
const PAGE_DESCRIPTION =
  "Blocked macros, merged templates, broken reports and inherited files: Microsoft support and training for Canberra teams.";

const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateProfessionalServiceSchema(),
    generateWebSiteSchema(),

    // ── Service (no LocalBusiness, so this page doesn't compete with the
    //    consultants page as the same entity) ──
    {
      "@type": "Service",
      "@id": `${PAGE_URL}#service`,
      name: "Microsoft Support and Training in Canberra",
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
        { "@type": "City", name: "Canberra" },
        {
          "@type": "AdministrativeArea",
          name: "Australian Capital Territory",
        },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Microsoft Support and Training",
        itemListElement: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Excel and VBA Macro Support",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Word Template and Accessibility Repair",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Access Database Repair and Support",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Power Platform and Microsoft 365 Support",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Microsoft Office, Copilot and AI Training",
            },
          },
        ],
      },
    },

    // ── WebPage ──
    {
      "@type": "WebPage",
      "@id": PAGE_URL,
      url: PAGE_URL,
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      isPartOf: { "@id": "https://www.officeexperts.com.au#website" },
      about: { "@id": `${PAGE_URL}#service` },
      datePublished: "2025-03-13T00:00:00+11:00",
      dateModified: "2026-11-30T00:00:00+11:00",
      breadcrumb: { "@id": `${PAGE_URL}#breadcrumb` },
      inLanguage: "en-AU",
      potentialAction: [{ "@type": "ReadAction", target: [PAGE_URL] }],
    },

    // ── BreadcrumbList: Home, then this page ──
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
          name: "Microsoft Support and Training Canberra",
        },
      ],
    },
  ],
};

const Page = () => (
  <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
    />

    <main>
      <ServiceHero
        title="Microsoft Support and Training Canberra"
        desktopImage={canberra}
        mobileImage={canberraMob}
        altDesk="Canberra, Australian Capital Territory"
        altMob="Canberra, Australian Capital Territory"
      />
      <CanberraSupportIntro />
      <CanberraSupportFixes />
      <CanberraSupportLockdown />
      <CanberraSupportTraining />

      <RelatedLinks
        theme="light"
        eyebrow="Case Studies"
        heading="Government template and forms work"
        headingAccent="we've delivered"
        links={[
          {
            href: "/case-studies/government-department-enterprise-office-template-suite",
            linkText: "See the template suite",
            title:
              "An enterprise Office template suite for a government department",
            description:
              "A department needed its Word and Office templates brought together as one consistent suite instead of a scattering of local copies. We built and rolled out the suite so staff could produce correctly formatted documents without fighting the template.",
            image:
              "/case-studies/government-enterprise-office-templatesLg.webp",
            imageAlt:
              "Enterprise Office template suite built for a government department",
          },
          {
            href: "/case-studies/government-health-master-template-document-transfer",
            linkText: "Read the master template transfer",
            title:
              "Moving a government health master template and its documents across",
            description:
              "A health agency's master template and the documents built on it had to move to a repaired, supportable template without staff retyping their work. We transferred the documents and repaired the template underneath them.",
            image:
              "/case-studies/government-health-master-template-transferLg.png",
            imageAlt:
              "Master template and document transfer for a government health agency",
          },
          {
            href: "/case-studies/government-workplace-safety-interactive-word-forms",
            linkText: "Explore the interactive forms",
            title: "Interactive Word forms for a workplace safety team",
            description:
              "Paper-style safety forms became interactive Word forms that guide the person completing them, so the information arrives complete and in a consistent format.",
            image:
              "/case-studies/government-workplace-safety-interactive-formsLg.webp",
            imageAlt:
              "Interactive Word forms built for a government workplace safety team",
          },
        ]}
      />

      {/* Only renders because Penny's location key is "canberra" in meetTheTeam.js */}
      <YourArea
        place="Canberra"
        locations={["canberra"]}
        theme="dark"
        heading="Local help,"
        headingAccent="national depth."
      >
        <p>
          Penny is the only member of our team based in Canberra, so here is how
          it works. Training and support usually run over Teams and
          screen-share, and we often bring in colleagues from our national team
          so the right specialist is in the session. When a workshop is better
          in the room, Penny can be there.
        </p>
      </YourArea>

      <CanberraSupportFaq />
      <Contact />
    </main>
  </>
);

export default Page;
