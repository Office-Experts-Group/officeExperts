// app/microsoft-consultants-perth/page.js
import React from "react";
import dynamic from "next/dynamic";

import ServiceHero from "@/components/ServiceHero";
import PerthIntro from "./(components)/PerthIntro";

const PerthServices = dynamic(() => import("./(components)/PerthServices"));
const PerthContext = dynamic(() => import("./(components)/PerthContext"));
const PerthWhy = dynamic(() => import("./(components)/PerthWhy"));
const Contact = dynamic(() => import("@/components/Contact"));
const RelatedLinks = dynamic(() => import("@/components/RelatedLinks"));

import {
  generateLocalBusinessSchema,
  generateWebSiteSchema,
  generateProfessionalServiceSchema,
} from "@/utils/schemaGenerators";

import perth from "@/public/pageHeros/perth.webp";
import perthMob from "@/public/pageHeros/mob/perthMob.webp";

const PAGE_URL = "https://www.officeexperts.com.au/microsoft-consultants-perth";

const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateLocalBusinessSchema({
      pageUrl: PAGE_URL,
      city: "Perth",
      regionCode: "WA",
      nearbyAreas: [], // optional
    }),
    generateProfessionalServiceSchema(),
    generateWebSiteSchema(),

    // ── WebPage ──────────────────────────────────────────────────────────
    {
      "@type": "WebPage",
      "@id": PAGE_URL,
      url: PAGE_URL,
      name: "Microsoft Consultants Perth",
      description:
        "Australia's leading Microsoft consultants with a local Perth team. For over 25 years we have provided software solutions across the entire Microsoft suite. Contact us for a free consultation.",
      about: { "@id": `${PAGE_URL}#localbusiness` },
      isPartOf: {
        "@id": "https://www.officeexperts.com.au#website",
      },
      datePublished: "2026-05-18T00:00:00+08:00",
      dateModified: "2026-12-05T00:00:00+08:00",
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

    // ── BreadcrumbList ───────────────────────────────────────────────────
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
          name: "Microsoft Consultants Perth",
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
          title="Microsoft Consultants Perth"
          desktopImage={perth}
          mobileImage={perthMob}
          altDesk="Perth city skyline along the Swan River"
          altMob="Perth city skyline"
        />
        <PerthIntro />
        <RelatedLinks
          theme="light"
          eyebrow="Past work"
          heading="Microsoft solutions"
          headingAccent="we have delivered"
          links={[
            {
              href: "/case-studies/water-education-program-word-powerpoint-templates",
              title: "Lesson templates for WA curriculum writers",
              description:
                "An InDesign layout became working Word and PowerPoint templates with Quick Parts and Slide Masters.",
              image: "/case-studies/water-education-program-templatesLg.png",
              linkText: "Explore our Word and PowerPoint lesson templates",
            },
            {
              href: "/case-studies/corporate-group-multi-entity-master-template-suite",
              title: "Templates for four resources entities",
              description:
                "A shared Global Common template keeps four brands consistent without four separate rebuilds.",
              image:
                "/case-studies/corporate-group-multi-entity-templatesLg.webp",
              linkText: "See our multi-entity template suite",
            },
            {
              href: "/case-studies/government-health-master-template-document-transfer",
              title: "A whole document set, rebranded",
              description:
                "A health department received a new Master Template and had its existing documents moved into it.",
              image:
                "/case-studies/government-health-master-template-transferLg.png",
              linkText: "See our Master Template transfer process",
            },
          ]}
        />
        <PerthServices />
        <PerthContext />
        <PerthWhy />
        <Contact />
      </main>
    </>
  );
};

export default Page;
