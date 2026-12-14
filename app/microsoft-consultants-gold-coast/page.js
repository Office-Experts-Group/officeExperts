// app/microsoft-consultants-gold-coast/page.js
import React from "react";
import dynamic from "next/dynamic";

import ServiceHero from "@/components/ServiceHero";
import GoldCoastIntro from "./(components)/GoldCoastIntro";

const GoldCoastServices = dynamic(
  () => import("./(components)/GoldCoastServices"),
);
const GoldCoastContext = dynamic(
  () => import("./(components)/GoldCoastContext"),
);
const GoldCoastWhy = dynamic(() => import("./(components)/GoldCoastWhy"));
const Contact = dynamic(() => import("@/components/Contact"));
const YourArea = dynamic(() => import("@/components/YourArea"));
const RelatedLinks = dynamic(() => import("@/components/RelatedLinks"));

import {
  generateLocalBusinessSchema,
  generateWebSiteSchema,
  generateProfessionalServiceSchema,
} from "@/utils/schemaGenerators";

import goldCoast from "@/public/pageHeros/goldCoast.webp";
import goldCoastMob from "@/public/pageHeros/mob/goldCoastMob.webp";

const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-consultants-gold-coast";

const PAGE_DESCRIPTION =
  "Need better business systems on the Gold Coast? Our Microsoft consultants build custom AI agents, databases, Power Apps and more.";

const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateLocalBusinessSchema({
      pageUrl: PAGE_URL,
      city: "Gold Coast",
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
      name: "Microsoft Consultants Gold Coast | Office Experts Group",
      description: PAGE_DESCRIPTION,
      about: { "@id": `${PAGE_URL}#localbusiness` },
      isPartOf: {
        "@id": "https://www.officeexperts.com.au#website",
      },
      datePublished: "2026-10-20T00:00:00+10:00",
      dateModified: "2026-10-20T00:00:00+10:00",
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
          name: "Microsoft Consultants Gold Coast",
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
          title="Microsoft Consultants Gold Coast"
          desktopImage={goldCoast}
          mobileImage={goldCoastMob}
          altDesk="Gold Coast skyline and beach"
          altMob="Gold Coast skyline and beach"
        />
        <GoldCoastIntro />
        <GoldCoastServices />
        <YourArea
          place="Gold Coast"
          locations={["goldCoast"]}
          theme="dark"
          heading="Your Gold Coast"
          headingAccent="consultants."
        >
          <p>
            Busy seasons expose weak systems quickly. Our Gold Coast consultants
            work with growing businesses to automate bookings, rosters, quoting
            and reporting, so your team can handle more work without adding more
            spreadsheets. We can start small and extend the solution as you
            grow.
          </p>
        </YourArea>
        <GoldCoastContext />
        <RelatedLinks
          theme="dark"
          eyebrow="Previous work"
          heading="Built to handle"
          headingAccent="more demand"
          links={[
            {
              href: "/case-studies/sporting-goods-agentic-ai-customer-service",
              title: "Customer tickets resolved in hours, not days",
              description:
                "Chained AI agents cut average resolution time from 48 hours to three, with people handling escalations.",
              image:
                "/case-studies/sporting-goods-agentic-customer-serviceLg.png",
              linkText: "Explore our agentic AI customer service",
            },
            {
              href: "/case-studies/sporting-organisation-multi-brand-word-template",
              title: "One Word template for many brands",
              description:
                "Colour themes give each sporting discipline its own identity from a single Master Template.",
              image: "/case-studies/theme-swap-sample.webp",
              linkText: "Explore our multi-brand Word template",
            },
            {
              href: "/case-studies/building-consultants-inspection-crm",
              title: "Quoting that keeps up with enquiries",
              description:
                "An automated pipeline replaced manual logging and quoting, freeing the owners to focus on clients.",
              image:
                "/case-studies/gm-building-consultants-inspection-crmLg.png",
              linkText: "Explore our enquiry-to-quote automation",
            },
          ]}
        />
        <GoldCoastWhy />
        <Contact />
      </main>
    </>
  );
};

export default Page;
