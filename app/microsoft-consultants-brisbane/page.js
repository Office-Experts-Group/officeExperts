// app/microsoft-consultants-brisbane/page.js
import React from "react";
import dynamic from "next/dynamic";

import ServiceHero from "@/components/ServiceHero";
import BrisbaneIntro from "./(components)/BrisbaneIntro";

const BrisbaneServices = dynamic(
  () => import("./(components)/BrisbaneServices"),
);
const BrisbaneContext = dynamic(() => import("./(components)/BrisbaneContext"));
const BrisbaneWhy = dynamic(() => import("./(components)/BrisbaneWhy"));
const Contact = dynamic(() => import("@/components/Contact"));
const YourArea = dynamic(() => import("@/components/YourArea"));
const RelatedLinks = dynamic(() => import("@/components/RelatedLinks"));

import {
  generateLocalBusinessSchema,
  generateWebSiteSchema,
  generateProfessionalServiceSchema,
} from "@/utils/schemaGenerators";

import brisbane from "@/public/pageHeros/brisbane.webp";
import brisbaneMob from "@/public/pageHeros/mob/brisbaneMob.webp";

const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-consultants-brisbane";

const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateLocalBusinessSchema({
      pageUrl: PAGE_URL,
      city: "Brisbane",
      regionCode: "QLD",
      nearbyAreas: [], // optional
    }),
    generateProfessionalServiceSchema(),
    generateWebSiteSchema(),

    // ── WebPage ──────────────────────────────
    {
      "@type": "WebPage",
      "@id": PAGE_URL,
      url: PAGE_URL,
      name: "Microsoft Consultants Brisbane | Office Experts Group",
      description:
        "Nationwide Microsoft consultants with a local Brisbane team. 25+ years helping Australian businesses with software solutions. Get a free assessment today.",
      about: { "@id": `${PAGE_URL}#localbusiness` },
      isPartOf: {
        "@id": "https://www.officeexperts.com.au#website",
      },
      datePublished: "2026-05-19T00:00:00+10:00",
      dateModified: "2026-05-19T00:00:00+10:00",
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
          name: "Microsoft Consultants Brisbane",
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
          title="Microsoft Consultants Brisbane"
          desktopImage={brisbane}
          mobileImage={brisbaneMob}
          altDesk="Brisbane city skyline"
          altMob="Brisbane city skyline"
        />
        <BrisbaneIntro />
        <YourArea
          place="Brisbane"
          locations={["brisbane"]}
          theme="dark"
          heading="Your Brisbane"
          headingAccent="consulting team."
        ></YourArea>
        <RelatedLinks
          theme="light"
          eyebrow="Related work"
          heading="Less admin,"
          headingAccent="more momentum"
          links={[
            {
              href: "/case-studies/manufacturing-project-setup-automation",
              title: "Job folders built in under a minute",
              description:
                "A Power Automate flow reads the new project email and creates the SharePoint folders and templates.",
              image: "/case-studies/manufacturing-project-setupLg.webp",
              linkText: "See our automated project folder setup",
            },
            {
              href: "/case-studies/building-consultants-inspection-crm",
              title: "From inspection enquiry to emailed quote",
              description:
                "SharePoint and Power Platform now receive enquiries, track them through to completion and produce quotes.",
              image:
                "/case-studies/gm-building-consultants-inspection-crmLg.png",
              linkText: "Explore our enquiry-to-quote automation",
            },
            {
              href: "/case-studies/professional-services-sharepoint-foundation-workshops",
              title: "Moving a team away from shared logins",
              description:
                "Live workshops produced a proper SharePoint structure, access model and plan to retire shared accounts.",
              image:
                "/case-studies/professional-services-sharepoint-foundationLg.png",
              linkText: "Explore our SharePoint Foundation Workshops",
            },
          ]}
        />
        <BrisbaneServices />
        <BrisbaneContext />
        <BrisbaneWhy />
        <Contact />
      </main>
    </>
  );
};

export default Page;
