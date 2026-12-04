// /app/services/microsoft-excel/data-manipulation/layout.js

const PAGE_URL =
  "https://www.officeexperts.com.au/services/microsoft-excel/data-manipulation";
const PAGE_TITLE =
  "Excel Data Manipulation: Merge & Clean Data | Office Experts";
const PAGE_DESCRIPTION =
  "Merge Excel files, consolidate data and clean messy spreadsheets automatically. Excel data manipulation with VBA and Power Query by Australian specialists.";
const PAGE_KEYWORDS = ["Excel data manipulation"];
const SITE_NAME = "Office Experts";
const TWITTER_HANDLE = "@OfficeExpertsG1";
const OG_IMAGE = "/logo.png";

export const metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  keywords: PAGE_KEYWORDS,
  alternates: { canonical: PAGE_URL },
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

export default function DataManipulationLayout({ children }) {
  return children;
}
