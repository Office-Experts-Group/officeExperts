// next-sitemap.config.js

/**
 * next-sitemap configuration.
 * Runs after `next build` (via the "postbuild" script in package.json)
 * and writes sitemap.xml and robots.txt into /public.
 */

// Allows each site in the group to set its own domain via .env, falling back to Office Experts
const SITE_URL = process.env.SITE_URL || "https://www.officeexperts.com.au";

// Pages whose canonical points to another domain in the group (e.g. wordexperts.com.au).
// They're kept out of this sitemap so we don't submit non-canonical URLs to Google.
// Note: don't Disallow these in robots.txt, or Google can't crawl them to see the canonical tag.
const pathsWithDifferentCanonicals = new Set([
  // word
  // "/services/microsoft-word/corporate-global-template-solution",
  // "/services/microsoft-word/corporate-identity",
  // "/services/microsoft-word/custom-toolbars-and-ribbons",
  // "/services/microsoft-word/fill-in-forms",
  // "/services/microsoft-word/government-departments",
  // "/services/microsoft-word/popup-forms",
  // "/services/microsoft-word/quick-parts",
  // "/services/microsoft-word/remove-repetition-and-increase-productivity",
  // "/services/microsoft-word/training",
  // "/services/microsoft-word/upgrades-and-migration",
  // "/services/microsoft-word/word-document-template-creation",
  // "/services/microsoft-word/word-template-conversions",
  // excel
  // "/services/microsoft-excel",
  "/services/microsoft-excel/add-in-development",
  "/services/microsoft-excel/custom-design-and-development",
  // "/services/microsoft-excel/data-manipulation",
  // "/services/microsoft-excel/excel-formulas-and-custom-formulas",
  "/services/microsoft-excel/excel-support",
  // "/services/microsoft-excel/pivot-tables-charts-and-reporting-solutions",
  "/services/microsoft-excel/upgrades-and-migration",
  "/services/microsoft-excel/vba-macro-development",
  // access
  // "/services/microsoft-access",
  "/services/microsoft-access/3rd-party-product-integration",
  "/services/microsoft-access/access-azure-cloud-based-solutions",
  "/services/microsoft-access/access-online",
  "/services/microsoft-access/access-support",
  // "/services/microsoft-access/is-access-right-for-your-company",
  "/services/microsoft-access/upgrades-and-migration",
  // power platform
  // "/services/microsoft-power-platform",
  // "/services/microsoft-power-platform/microsoft-power-apps",
  // "/services/microsoft-power-platform/microsoft-power-automate",
  // "/services/microsoft-power-platform/microsoft-power-bi",
  // "/services/microsoft-power-platform/microsoft-power-pages",
  // powerpoint
  "/services/microsoft-powerpoint/automate-presentations-with-vba",
  "/services/microsoft-powerpoint/custom-powerpoint-templates-and-presentations",
  "/services/microsoft-powerpoint/powerpoint-user-training-and-assistance",
  "/services/microsoft-powerpoint/existing-presentation-redesign",
  // locations
  "/office-excel-access-and-365-experts-adelaide",
  "/office-excel-access-and-365-consultants-brisbane",
  "/office-excel-access-and-365-experts-brisbane",
  "/word-and-powerpoint-experts-canberra",
  "/office-and-office-365-experts-canberra",
  "/excel-and-access-experts-central-coast-nsw",
  "/office-and-office-365-experts-central-coast-nsw",
  "/office-excel-access-and-365-experts-darwin",
  "/office-and-office-365-experts-gold-coast",
  "/word-and-powerpoint-experts-gold-coast",
  "/word-and-powerpoint-experts-sydney",
  "/office-and-office-365-experts-sydney",
  "/excel-and-access-experts-sydney",
  "/excel-and-access-experts-melbourne",
  "/office-and-office-365-experts-melbourne",
  "/office-excel-access-and-365-experts-melbourne",
  "/word-and-powerpoint-experts-melbourne",
  "/office-excel-access-and-365-experts-northern-rivers-nsw",
  "/word-and-powerpoint-experts-perth",
  "/office-excel-access-and-365-consultants-perth",
  "/office-excel-access-and-365-experts-perth",
  "/word-and-powerpoint-experts-richmond",
  "/office-and-office-365-experts-richmond",
  "/excel-and-access-experts-richmond",
  "/office-excel-access-and-365-experts-wollongong",

  // blogs
  // "/blog/20-advanced-excel-shortcuts",
  // "/blog/convert-canva-to-word",
  // "/blog/convert-custom-excel-shortcuts-with-macros",
  // "/blog/export-to-pdf-in-power-apps",
  // "/blog/fields-and-repeating-data-in-word",
  // "/blog/file-attachments-in-power-apps",
  // "/blog/power-apps-pdf-function",
  // "/blog/power-apps-with-sql-database",
  // "/blog/sharepoint-lists",
  // "/blog/spreadsheet-errors-in-excel",
  // "/blog/ultimate-guide-to-word-templates",
  // "/blog/word-templates-for-legal-firms",
  // "/blog/custom-excel-shortcuts-with-macros",
  // office 365
  "/services/microsoft-office-365/office-365-implementation",
  "/services/microsoft-office-365/office-365-migration",
  "/services/microsoft-office-365/support-and-managed-services",
  "/services/microsoft-office-365/exchange-online-setup-and-support",
  // service
  "/services/by-office-product",
  "/services/by-business-solution",
  // other
  "/services/microsoft-office",
  "/test-page",
  "/test-page-word",
  "/case-study-submission",
  "/services/microsoft-vbscript",
  "/services/office-and-sql-server-integration",
  "/services/microsoft-word/video-portal",
  "/contact-us/request-a-quote",
]);

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: SITE_URL,
  generateRobotsTxt: true,
  generateIndexSitemap: false,
  trailingSlash: false,
  autoLastmod: false, // Without this, every URL gets the build time as its lastmod

  // Excluded from the sitemap entirely (supports wildcards)
  exclude: ["/api/*", "/test-invoice"],

  robotsTxtOptions: {
    // (leave policies, additionalSitemaps and transformRobotsTxt unchanged)
  },
  additionalPaths: async (config) => [
    await config.transform(config, "/case-studies"),
  ],

  transform: async (_config, path) => {
    // Strip any trailing slash so "/foo/" and "/foo" match the same Set entry
    const normalisedPath = path.length > 1 ? path.replace(/\/$/, "") : path;

    if (pathsWithDifferentCanonicals.has(normalisedPath)) {
      return null; // Returning null excludes the path from the sitemap
    }

    // Only the URL is listed; lastmod is omitted until real per-page dates exist
    return { loc: path };
  },
};
