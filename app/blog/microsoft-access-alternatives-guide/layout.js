// /app/blog/microsoft-access-alternatives-guide/layout.js
// Keep PAGE_URL, PAGE_TITLE and PAGE_DESCRIPTION in sync with the constants in page.js.

const PAGE_URL =
  "https://www.officeexperts.com.au/blog/microsoft-access-alternatives-guide";
const PAGE_TITLE = "Microsoft Access Alternatives 2026 | Office Experts";
const PAGE_DESCRIPTION =
  "Compare Microsoft Access alternatives, from an Azure SQL back-end to Power Apps, and see when keeping your Access front-end is the smarter move.";
const PAGE_KEYWORDS = [
  "microsoft access alternatives",
  "access database alternatives",
  "replace microsoft access",
  "access to sql server migration",
  "access database migration",
  "azure sql access front-end",
];
const SITE_NAME = "Office Experts";
const TWITTER_HANDLE = "@OfficeExpertsG1";
const OG_IMAGE = "/logo.png";

export const metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  keywords: PAGE_KEYWORDS,
  authors: [{ name: "Daniel Thomas" }],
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
        alt: `${SITE_NAME} logo`,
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
};

export default function BlogLayout({ children }) {
  return <>{children}</>;
}
