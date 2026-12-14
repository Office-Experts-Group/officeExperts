// app/microsoft-consultants-canberra/page.js
import React from "react";
import dynamic from "next/dynamic";

import ServiceHero from "@/components/ServiceHero";
import CanberraIntro from "./(components)/CanberraIntro";

const CanberraServices = dynamic(
  () => import("./(components)/CanberraServices"),
);
const CanberraContext = dynamic(() => import("./(components)/CanberraContext"));
const CanberraWhy = dynamic(() => import("./(components)/CanberraWhy"));
const Contact = dynamic(() => import("@/components/Contact"));
const YourArea = dynamic(() => import("@/components/YourArea"));
const RelatedLinks = dynamic(() => import("@/components/RelatedLinks"));

import {
  generateLocalBusinessSchema,
  generateWebSiteSchema,
  generateProfessionalServiceSchema,
} from "@/utils/schemaGenerators";

import canberra from "@/public/pageHeros/canberra.webp";
import canberraMob from "@/public/pageHeros/mob/canberraMob.webp";

const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-consultants-canberra";

const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateLocalBusinessSchema({
      pageUrl: PAGE_URL,
      city: "Canberra",
      regionCode: "ACT",
      nearbyAreas: [], // optional
    }),
    generateProfessionalServiceSchema(),
    generateWebSiteSchema(),

    // ── WebPage ──────────────────────────────
    {
      "@type": "WebPage",
      "@id": PAGE_URL,
      url: PAGE_URL,
      name: "Microsoft Consultants Canberra | Office Experts Group",
      description:
        "Microsoft consultants supporting Canberra businesses. 25+ years improving workflows, reporting, document systems and efficiency with an Australia-wide team.",
      about: { "@id": `${PAGE_URL}#localbusiness` },
      isPartOf: {
        "@id": "https://www.officeexperts.com.au#website",
      },
      datePublished: "2026-05-20T00:00:00+10:00",
      dateModified: "2026-05-20T00:00:00+10:00",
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
          name: "Microsoft Consultants Canberra",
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
          title="Microsoft Consultants Canberra"
          desktopImage={canberra}
          mobileImage={canberraMob}
          altDesk="Canberra city and Parliament House"
          altMob="Canberra city skyline"
        />
        <CanberraIntro />
        <RelatedLinks
          theme="dark"
          eyebrow="Related work"
          heading="Documents that"
          headingAccent="hold their standard"
          links={[
            {
              href: "/case-studies/government-department-enterprise-office-template-suite",
              title: "An enterprise template suite for government",
              description:
                "Seventeen Word templates and a custom ribbon keep a state transport department's documents on-brand.",
              image:
                "/case-studies/government-enterprise-office-templatesLg.webp",
              linkText: "See our custom Word ribbon and templates",
            },
            {
              href: "/case-studies/government-workplace-safety-interactive-word-forms",
              title: "Guided, tamper-proof assessment forms",
              description:
                "A safety authority's staff now tab through locked-down Word forms for assessments, referrals and reporting.",
              image:
                "/case-studies/government-workplace-safety-interactive-formsLg.webp",
              linkText: "Explore our guided, locked-down Word forms",
            },
            {
              href: "/case-studies/committee-report-master-template-pdf-merge",
              title: "A committee report finished over a weekend",
              description:
                "Sections from several authors became one consistent, submission-ready PDF against an urgent deadline.",
              image:
                "/case-studies/committee-report-master-template-pdf-mergeLg.png",
              linkText: "See how we merged Word and PDF reports",
            },
          ]}
        />
        <YourArea
          place="Canberra"
          locations={["canberra"]}
          theme="light"
          heading="Our Canberra"
          headingAccent="Microsoft specialist."
        >
          <p>
            Penny focuses on the needs of government departments, agencies and
            their suppliers, where documents and systems must be accessible,
            consistent and easy to hand over. They can scope your templates,
            forms, reporting or approval workflows, backed by a national team
            that has delivered for state and federal government departments.
          </p>
        </YourArea>
        <CanberraServices />
        <CanberraContext />
        <CanberraWhy />
        <Contact />
      </main>
    </>
  );
};

export default Page;
