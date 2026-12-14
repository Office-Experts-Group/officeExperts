// app/microsoft-consultants-richmond/page.js
import React from "react";
import dynamic from "next/dynamic";

import ServiceHero from "@/components/ServiceHero";
import RichmondIntro from "./(components)/RichmondIntro";

const RichmondServices = dynamic(
  () => import("./(components)/RichmondServices"),
);
const RichmondContext = dynamic(() => import("./(components)/RichmondContext"));
const RichmondWhy = dynamic(() => import("./(components)/RichmondWhy"));
const Contact = dynamic(() => import("@/components/Contact"));
const YourArea = dynamic(() => import("@/components/YourArea"));
const RelatedLinks = dynamic(() => import("@/components/RelatedLinks"));

import {
  generateLocalBusinessSchema,
  generateWebSiteSchema,
  generateProfessionalServiceSchema,
} from "@/utils/schemaGenerators";

import richmond from "@/public/pageHeros/richmond.webp";
import richmondMob from "@/public/pageHeros/mob/richmondMob.webp";

const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-consultants-richmond";

const PAGE_DESCRIPTION =
  "Bringing Richmond businesses tailored Excel and Access development, Power Platform apps and AI solutions for over 25 years.";

const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateLocalBusinessSchema({
      pageUrl: PAGE_URL,
      city: "Richmond",
      regionCode: "VIC",
      nearbyAreas: [], // optional
    }),
    generateProfessionalServiceSchema(),
    generateWebSiteSchema(),

    // ── WebPage ──────────────────────────────
    {
      "@type": "WebPage",
      "@id": PAGE_URL,
      url: PAGE_URL,
      name: "Microsoft Consultants Richmond | Office Experts Group",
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
          name: "Microsoft Consultants Richmond",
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
          title="Microsoft Consultants Richmond"
          desktopImage={richmond}
          mobileImage={richmondMob}
          altDesk="Richmond and the Melbourne skyline"
          altMob="Richmond and the Melbourne skyline"
        />
        <RichmondIntro />
        <YourArea
          place="Richmond VIC"
          locations={["richmond"]}
          theme="dark"
          heading="Right here in"
          headingAccent="Richmond."
        >
          <p>
            Our Richmond consultants work with small teams, tight deadlines and
            plenty of client-facing documents. From branded Word and PowerPoint
            templates to automated proposals and client trackers, they can shape
            a solution with you and refine it as you use it.
          </p>
        </YourArea>
        <RelatedLinks
          theme="light"
          eyebrow="Some of our work"
          heading="Client documents"
          headingAccent="made easier"
          links={[
            {
              href: "/case-studies/advisory-branding-template-rollout",
              title: "Locking a new brand into Word",
              description:
                "Eleven advisory templates rebuilt with a custom Formatting tab and branded Quick Parts.",
              image: "/case-studies/red-fox-advisory-brand-templatesLg.png",
              linkText: "Explore our branded Word template suite",
            },
            {
              href: "/case-studies/internal-ai-proposal-assistant-azure-migration",
              title: "An AI assistant that drafts proposals",
              description:
                "Call notes and a live rate card become a first-pass proposal inside the real Word template.",
              image: "/case-studies/internal-ai-proposal-assistant.png",
              linkText: "See how our AI proposal assistant works",
            },
            {
              href: "/case-studies/financial-planning-word-document-builder",
              title: "Reports assembled from a heading library",
              description:
                "A pop-up form lets financial planning staff pick only the sections each client report needs.",
              image:
                "/case-studies/financial-planning-word-document-builder-libraryLg.webp",
              linkText: "See our Word document builder",
            },
          ]}
        />
        <RichmondServices />
        <RichmondContext />
        <RichmondWhy />
        <Contact />
      </main>
    </>
  );
};

export default Page;
