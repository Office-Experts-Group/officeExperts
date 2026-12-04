// /app/services/microsoft-excel/excel-formulas-and-custom-formulas/layout.js

const PAGE_URL =
  "https://www.officeexperts.com.au/services/microsoft-excel/excel-formulas-and-custom-formulas";
const PAGE_TITLE =
  "Excel Formula Help & Custom Functions | Office Experts Group";
const PAGE_DESCRIPTION =
  "Stuck on a complex Excel formula? We fix broken formulas, simplify heavy workbooks and build custom functions with LAMBDA or VBA. Remote or onsite.";
const PAGE_KEYWORDS = ["excel custom formula development"];
const SITE_NAME = "Office Experts";
const TWITTER_HANDLE = "@OfficeExpertsG1";
const OG_IMAGE = "/logo.png";

export const metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  keywords: PAGE_KEYWORDS,
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    siteName: SITE_NAME,
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Office Experts Group Logo",
      },
    ],
    locale: "en-AU",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    site: TWITTER_HANDLE,
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [OG_IMAGE],
  },

  alternates: {
    canonical: PAGE_URL,
  },
};

export default function ExcelFormulasLayout({ children }) {
  return children;
}
