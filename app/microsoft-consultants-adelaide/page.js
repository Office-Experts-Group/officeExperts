// app/microsoft-consultants-adelaide/page.js
import React from "react";
import dynamic from "next/dynamic";

import ServiceHero from "@/components/ServiceHero";
import AdelaideIntro from "./(components)/AdelaideIntro";

const AdelaideServices = dynamic(
  () => import("./(components)/AdelaideServices"),
);
const AdelaideContext = dynamic(() => import("./(components)/AdelaideContext"));
const AdelaideWhy = dynamic(() => import("./(components)/AdelaideWhy"));
const Contact = dynamic(() => import("@/components/Contact"));
const RelatedLinks = dynamic(() => import("@/components/RelatedLinks"));

import {
  generateLocalBusinessSchema,
  generateWebSiteSchema,
  generateProfessionalServiceSchema,
} from "@/utils/schemaGenerators";

import adelaide from "@/public/pageHeros/adelaide.webp";
import adelaideMob from "@/public/pageHeros/mob/adelaideMob.webp";

const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-consultants-adelaide";

const PAGE_DESCRIPTION =
  "Microsoft consultants supporting Adelaide businesses with custom Excel tools, Access databases, Power Platform development and practical AI automation.";

const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateLocalBusinessSchema({
      pageUrl: PAGE_URL,
      city: "Adelaide",
      regionCode: "SA",
      nearbyAreas: [], // optional
    }),
    generateProfessionalServiceSchema(),
    generateWebSiteSchema(),

    // ── WebPage ──────────────────────────────
    {
      "@type": "WebPage",
      "@id": PAGE_URL,
      url: PAGE_URL,
      name: "Microsoft Consultants Adelaide | Office Experts Group",
      description: PAGE_DESCRIPTION,
      about: { "@id": `${PAGE_URL}#localbusiness` },
      isPartOf: {
        "@id": "https://www.officeexperts.com.au#website",
      },
      datePublished: "2026-10-20T00:00:00+10:30",
      dateModified: "2026-11-24T00:00:00+10:30",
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
          name: "Microsoft Consultants Adelaide",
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
          title="Microsoft Consultants Adelaide"
          desktopImage={adelaide}
          mobileImage={adelaideMob}
          altDesk="Adelaide city skyline"
          altMob="Adelaide city skyline"
        />
        <AdelaideIntro />
        <RelatedLinks
          theme="light"
          eyebrow="Related work"
          heading="Smarter processes"
          headingAccent="we've built"
          links={[
            {
              href: "/case-studies/rdao-application-ai-review-workflow",
              title: "An AI agent workflow for investment reviews",
              description:
                "A review that took six to seven days of manual research now takes about 90 minutes, with every finding referenced.",
              image: "/case-studies/review-platform.webp",
              linkText: "See our AI agent review workflow",
            },
            {
              href: "/case-studies/insurance-word-quoting-report-popup-form",
              title: "One pop-up form for every quoting report",
              description:
                "Staff complete a single Word form that checks mandatory fields and fills the report automatically.",
              image:
                "/case-studies/insurance-word-quoting-report-popup-form.webp",
              linkText: "See our pop-up form for Word reports",
            },
            {
              href: "/case-studies/legal-firm-template-suite-formatting-tab",
              title: "A law firm style guide built into its templates",
              description:
                "A full document suite and custom Formatting tab make legal numbering easy to apply and hard to override.",
              image: "/case-studies/legal-firm-template-formatting-tabLg.png",
              linkText: "See our law firm Formatting tab",
            },
          ]}
        />
        <AdelaideServices />
        <AdelaideContext />
        <AdelaideWhy />
        <Contact />
      </main>
    </>
  );
};

export default Page;
