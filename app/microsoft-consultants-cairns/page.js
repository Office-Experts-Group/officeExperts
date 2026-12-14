// app/microsoft-consultants-cairns/page.js
import React from "react";
import dynamic from "next/dynamic";

import ServiceHero from "@/components/ServiceHero";
import CairnsIntro from "./(components)/CairnsIntro";

const CairnsIndustries = dynamic(
  () => import("./(components)/CairnsIndustries"),
);
const CairnsServices = dynamic(() => import("./(components)/CairnsServices"));
const CairnsApproach = dynamic(() => import("./(components)/CairnsApproach"));
const CairnsWhy = dynamic(() => import("./(components)/CairnsWhy"));
const Contact = dynamic(() => import("@/components/Contact"));
const YourArea = dynamic(() => import("@/components/YourArea"));
const RelatedLinks = dynamic(() => import("@/components/RelatedLinks"));

import {
  generateLocalBusinessSchema,
  generateWebSiteSchema,
  generateProfessionalServiceSchema,
} from "@/utils/schemaGenerators";

import cairns from "@/public/pageHeros/cairns.webp";
import cairnsMob from "@/public/pageHeros/mob/cairnsMob.webp";

const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-consultants-cairns";

const schemaData = {
  "@context": "https://schema.org",
  "@graph": [
    generateLocalBusinessSchema({
      pageUrl: PAGE_URL,
      city: "Cairns",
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
      name: "Microsoft Consultants Cairns QLD | Office Experts",
      description:
        "Microsoft consultants backed by a national team of 25+ specialists. 25+ years helping FNQ businesses streamline operations with sturdy software solutions.",
      about: { "@id": `${PAGE_URL}#localbusiness` },
      isPartOf: {
        "@id": "https://www.officeexperts.com.au#website",
      },
      datePublished: "2026-05-21T00:00:00+10:00",
      dateModified: "2026-12-10T00:00:00+10:00",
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
          name: "Microsoft Consultants Cairns QLD | Office Experts",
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
          title="Microsoft Consultants Cairns QLD"
          desktopImage={cairns}
          mobileImage={cairnsMob}
          altDesk="Cairns beaches, Far North Queensland"
          altMob="Palm Cove, Far North Queensland"
        />
        <CairnsIntro />
        <YourArea
          place="Cairns"
          locations={["cairns"]}
          theme="dark"
          heading="Your Cairns"
          headingAccent="consultant."
        >
          <p>
            Dan gives Far North Queensland businesses a local point of contact.
            Talk through the booking sheet, database or manual process that is
            slowing you down with someone in the area, and draw on developers
            across Australia when the project calls for more hands or a
            different speciality.
          </p>
        </YourArea>
        <RelatedLinks
          theme="light"
          eyebrow="Related work"
          heading="Bookings and enquiries,"
          headingAccent="sorted"
          links={[
            {
              href: "/case-studies/film-crew-booking-system-access-nextjs-rebuild",
              title: "A crew booking system moved to the cloud",
              description:
                "An Access 2000 database became an Azure SQL system with a Next.js website that loads 10 times faster.",
              image: "/case-studies/film-crew-booking-system-rebuildLg.png",
              linkText: "See our Access to Azure migration",
            },
            {
              href: "/case-studies/custom-quoting-tool",
              title: "Instant online estimates for property investors",
              description:
                "A custom React calculator emails a branded depreciation estimate to the customer and the client's team.",
              image: "/case-studies/custom-quoting-tool.png",
              linkText: "See our online quote calculator",
            },
            {
              href: "/case-studies/healthcare-patient-form-followup-automation",
              title: "Patient form follow-ups without the chasing",
              description:
                "Two scheduled Power Automate flows send reminders, escalate overdue cases and close completed forms.",
              image: "/case-studies/healthcare-form-followupLg.webp",
              linkText: "Explore our patient form follow-up flows",
            },
          ]}
        />
        <CairnsIndustries />
        <CairnsServices />
        <CairnsApproach />
        <CairnsWhy />
        <Contact />
      </main>
    </>
  );
};

export default Page;
