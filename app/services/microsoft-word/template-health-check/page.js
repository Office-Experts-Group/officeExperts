// app/services/microsoft-word/template-health-check/page.js
// Word Template Health Check page. The free checker is the hero. Below it:
// what a full review covers, the warning signs, review to remediation,
// document polishing, a closing call to action, FAQs and the contact form.

// Lazy-loads the below-the-fold sections as their own chunks
import dynamic from "next/dynamic";
// Hero: the free template checker (server intro + client scanner)
import TemplateHealthCheck from "./(components)/TemplateHealthCheck";
// First segment: what a template review covers (bento grid)
import WhatWeReview from "./(components)/WhatWeReview";

// Below the fold
const TemplateWarningSigns = dynamic(
  () => import("./(components)/TemplateWarningSigns"),
);
const ReviewToRemediation = dynamic(
  () => import("./(components)/ReviewToRemediation"),
);
const DocumentPolish = dynamic(() => import("./(components)/DocumentPolish"));
const ExtendTemplateLife = dynamic(
  () => import("./(components)/ExtendTemplateLife"),
);
// Shared site components
const FAQSection = dynamic(() => import("@/components/FAQSection"));
const Contact = dynamic(() => import("@/components/Contact"));

// Keep these three in sync with layout.js
const PAGE_URL =
  "https://www.officeexperts.com.au/services/microsoft-word/template-health-check";
const PAGE_TITLE = "Free Word Template Health Check | Office Experts Group";
const PAGE_DESCRIPTION =
  "Check your Microsoft Word template free in seconds: a score out of 100 and a plain-English fix list. Then let our Word team review, clean up or rebuild it.";

const faqs = [
  {
    question: "Is the Word template health check really free?",
    answer:
      "Yes. The checker at the top of this page is free to use as often as you like, with no sign-up. It gives you a score out of 100, scores for each area and a plain-English list of what to fix, which you can download as a report.",
  },
  {
    question: "Is my template uploaded anywhere?",
    answer:
      "No. The check runs entirely in your web browser, so your file is never uploaded, stored or seen by anyone. That makes it safe to check confidential templates and documents.",
  },
  {
    question: "Which file types can I check?",
    answer:
      "Word templates (.dotx and .dotm), Word documents (.docx and .docm) and PDFs, up to 50 MB. Older Word 97–2003 files (.doc and .dot) need to be saved in the newer format first, and an old format is often a sign a template is due for a rebuild.",
  },
  {
    question: "What does the score out of 100 mean?",
    answer:
      "The score is split across seven areas: styles and formatting, numbering and lists, layout and structure, contents and fields, automation, document integrity, and accessibility and AI readiness. A score of 85 or more is healthy, 65 to 84 needs a tidy-up, 40 to 64 needs attention, and below 40 a rebuild is often quicker than a clean-up.",
  },
  {
    question:
      "What does a full template review cover that the free check doesn't?",
    answer:
      "The free check looks at one file at a time against fixed rules. A review by our Word team compares every template in your suite, looks at how your people actually use them, checks the things an automated tool can't judge, and finishes with tailored recommendations that separate essential corrections from optional enhancements.",
  },
  {
    question: "Should we clean up our templates or rebuild them?",
    answer:
      "It depends on their condition. Many templates only need redundant styles removed, numbering corrected and settings standardised. Templates that have been patched for years, pasted into from other documents or saved in old formats are often quicker and more reliable to rebuild. We'll tell you which makes sense after the review.",
  },
  {
    question:
      "Can you make our templates ready for Copilot and other AI tools?",
    answer:
      "Yes. AI tools read a document's structure, so they work best with real heading styles, proper lists, captions, alt text and content that isn't locked in text boxes. Our review checks for all of these and we can restructure templates so documents made from them are AI ready.",
  },
  {
    question: "Can you tidy up a single document before it's submitted?",
    answer:
      "Yes. We regularly polish reports, tenders, proposals and other important documents, fixing inconsistent formatting, numbering issues and awkward page layouts so they're consistent and ready to send.",
  },
  {
    question: "Can the checker look at a PDF?",
    answer:
      "Yes. A PDF can't show Word styles, numbering or fields, so the PDF check covers what's decided when a document is exported: accessibility tags, bookmarks, the document title and language, embedded fonts and page size. For the full health check, upload the original Word file.",
  },
];

// WebPage, breadcrumbs, the review service and the free tool, in one graph
const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${PAGE_URL}#webpage`,
      url: PAGE_URL,
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      inLanguage: "en-AU",
      breadcrumb: { "@id": `${PAGE_URL}#breadcrumb` },
    },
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
          name: "Services",
          item: "https://www.officeexperts.com.au/services",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "Microsoft Word",
          item: "https://www.officeexperts.com.au/services/microsoft-word",
        },
        {
          "@type": "ListItem",
          position: 4,
          name: "Template Health Check",
          item: PAGE_URL,
        },
      ],
    },
    {
      "@type": "Service",
      "@id": `${PAGE_URL}#service`,
      name: "Word Template Review & Health Check",
      serviceType: "Microsoft Word template review, clean-up and rebuild",
      description:
        "A review of existing Microsoft Word templates covering styles, numbering, structure, document integrity, tables of contents, functionality, consistency and AI readiness, followed by clean-up or rebuilding.",
      url: PAGE_URL,
      areaServed: { "@type": "Country", name: "Australia" },
      provider: {
        "@type": "Organization",
        name: "Office Experts Group",
        url: "https://www.officeexperts.com.au",
      },
    },
    {
      "@type": "WebApplication",
      "@id": `${PAGE_URL}#template-checker`,
      name: "Free Word Template Health Check",
      url: `${PAGE_URL}#template-checker`,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any (runs in a web browser)",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "AUD" },
      provider: {
        "@type": "Organization",
        name: "Office Experts Group",
        url: "https://www.officeexperts.com.au",
      },
    },
  ],
};

const TemplateHealthCheckPage = () => (
  <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
    <TemplateHealthCheck />
    <WhatWeReview />
    <TemplateWarningSigns />
    <ReviewToRemediation />
    <DocumentPolish />
    <ExtendTemplateLife />
    <div style={{ marginTop: "6rem" }}>
      <FAQSection faqs={faqs} />
    </div>
    <Contact />
  </>
);

export default TemplateHealthCheckPage;
