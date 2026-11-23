// /app/services/microsoft-access/page.js
// Microsoft Access hub (formerly the accessexperts.com.au home page).
// Schema graph, section order and case study links. Copy lives in each section.

import dynamic from "next/dynamic";

import {
  generateOrganizationSchema,
  generateProfessionalServiceSchema,
  generateWebSiteSchema,
} from "@/utils/schemaGenerators";
import { getCaseStudyBySlug } from "@/app/case-studies/caseStudies";

// Static imports: above the fold on desktop and mobile
import AccessHero from "./(accessComponents)/AccessHero";
import AccessIntro from "./(accessComponents)/AccessIntro";

// Dynamic imports: below the fold
const AccessSigns = dynamic(() => import("./(accessComponents)/AccessSigns"));
const AccessServices = dynamic(
  () => import("./(accessComponents)/AccessServices"),
);
const AccessFit = dynamic(() => import("./(accessComponents)/AccessFit"));
const AccessCaseStudy = dynamic(
  () => import("./(accessComponents)/AccessCaseStudy"),
);
const AccessTestimonials = dynamic(
  () => import("./(accessComponents)/AccessTestimonials"),
);
const AccessWhy = dynamic(() => import("./(accessComponents)/AccessWhy"));
const AccessFaq = dynamic(() => import("./(accessComponents)/AccessFaq"));
const RelatedLinks = dynamic(() => import("@/components/RelatedLinks"));
const Contact = dynamic(() => import("@/components/Contact"));

const SITE_URL = "https://www.officeexperts.com.au";
const PAGE_URL = `${SITE_URL}/services/microsoft-access`;
const PAGE_NAME = "Microsoft Access Database Consultants";
const PAGE_DESCRIPTION =
  "Microsoft Access database consultants Australia-wide. We design, build, fix, upgrade and support Access databases, and move your data to SQL Server or Azure.";
// datePublished kept from the accessexperts.com.au home page
const DATE_PUBLISHED = "2024-10-27T00:00:00+00:00";
// Update by hand on each content change (+11:00 during AEDT)
const DATE_MODIFIED = "2026-11-23T00:00:00+11:00";

// One Offer per service tile. Sibling Access pages use their planned slugs;
// keep these in step with AccessServices.jsx.
const ACCESS_OFFERS = [
  {
    name: "Custom Access database development",
    url: `${SITE_URL}/services/database-development-and-solutions`,
  },
  {
    name: "Access online solutions",
    url: `${PAGE_URL}/access-online`,
  },
  {
    name: "Access and Azure cloud solutions",
    url: `${PAGE_URL}/access-azure-cloud-based-solutions`,
  },
  {
    name: "SQL Server back end solutions",
    url: `${PAGE_URL}/sql-server-backend-business-solutions`,
  },
  {
    name: "Access upgrades and conversions",
    url: `${PAGE_URL}/upgrades-and-migration`,
  },
  {
    name: "Access database optimisation and repair",
    url: `${PAGE_URL}/access-database-optimisation-and-repair`,
  },
  {
    name: "3rd party product integration",
    url: `${PAGE_URL}/3rd-party-product-integration`,
  },
  {
    name: "Access and Power BI integration",
    url: `${PAGE_URL}/integrate-access-with-power-bi`,
  },
  {
    name: "Access support and training",
    url: `${PAGE_URL}/access-support`,
  },
];

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    generateOrganizationSchema(),
    generateProfessionalServiceSchema(),
    generateWebSiteSchema(),
    {
      "@type": "WebPage",
      "@id": `${PAGE_URL}#webpage`,
      url: PAGE_URL,
      name: PAGE_NAME,
      description: PAGE_DESCRIPTION,
      isPartOf: { "@id": `${SITE_URL}#website` },
      about: { "@id": `${SITE_URL}#organization` },
      breadcrumb: { "@id": `${PAGE_URL}#breadcrumb` },
      mainEntity: { "@id": `${PAGE_URL}#service` },
      datePublished: DATE_PUBLISHED,
      dateModified: DATE_MODIFIED,
      inLanguage: "en-AU",
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${PAGE_URL}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        {
          "@type": "ListItem",
          position: 2,
          name: "Services",
          item: `${SITE_URL}/services`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "Microsoft Access",
          item: PAGE_URL,
        },
      ],
    },
    {
      "@type": "Service",
      "@id": `${PAGE_URL}#service`,
      name: "Microsoft Access database consulting and development",
      serviceType: "Microsoft Access database consulting",
      description:
        "Design, development, repair, upgrades, SQL Server and Azure migration, integration and ongoing support for Microsoft Access databases.",
      url: PAGE_URL,
      provider: { "@id": `${SITE_URL}#organization` },
      areaServed: { "@type": "Country", name: "Australia" },
      audience: {
        "@type": "BusinessAudience",
        audienceType: "Australian businesses and government organisations",
      },
      serviceOutput:
        "Reliable Microsoft Access databases, SQL Server and Azure back ends, reports and integrations",
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Microsoft Access services",
        itemListElement: ACCESS_OFFERS.map((offer) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: offer.name,
            url: offer.url,
          },
        })),
      },
    },
  ],
};

// Case study cards, built from caseStudies.js by slug
const ACCESS_CASE_STUDY_SLUGS = [
  "automated-proposal-generation-in-microsoft",
  "research-organisation-access-kanban-planner",
  "internal-ai-proposal-assistant-azure-migration",
];
const accessCaseStudyLinks = ACCESS_CASE_STUDY_SLUGS.map(getCaseStudyBySlug)
  .filter(Boolean)
  .map((study) => ({
    href: `/case-studies/${study.slug}`,
    title: study.title,
    description: study.truncatedDescription,
    image: study.image,
    linkText: study.linkText,
  }));

const MicrosoftAccessPage = () => {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <AccessHero />
      <AccessIntro />
      <AccessSigns />
      <AccessServices />
      <AccessFit />
      <AccessCaseStudy />
      <AccessTestimonials />
      <AccessWhy />
      <AccessFaq />
      <RelatedLinks
        eyebrow="Case studies"
        heading="More Access work"
        headingAccent="from our team"
        text="Databases we’ve built, rebuilt and moved to SQL Server and Azure for Australian businesses."
        links={accessCaseStudyLinks}
      />
      <Contact />
    </>
  );
};

export default MicrosoftAccessPage;
