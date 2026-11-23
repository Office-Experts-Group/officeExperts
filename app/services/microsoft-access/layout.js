// /app/services/microsoft-access/layout.js
// Metadata for the Microsoft Access hub (formerly the accessexperts.com.au
// home page). Every value reads from the constants below.

const PAGE_URL = "https://www.officeexperts.com.au/services/microsoft-access";
const PAGE_TITLE = "Microsoft Access Database Consultants | Office Experts";
const PAGE_DESCRIPTION =
  "Microsoft Access database consultants Australia-wide. We design, build, fix, upgrade and support Access databases, and move your data to SQL Server or Azure.";
const PAGE_KEYWORDS = [
  "Microsoft Access database consulting",
  "Microsoft Access consultants",
  "Access database developers",
  "Access database design and development",
  "Access database support",
  "Access to SQL Server",
  "Access database repair",
  "Microsoft Access experts Australia",
];
const SITE_NAME = "Office Experts";
const TWITTER_HANDLE = "@OfficeExpertsG1";
const OG_IMAGE = "/logo.png"; // confirm it exists in OE /public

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
        height: 620,
        alt: `${SITE_NAME} logo`,
      },
    ],
    locale: "en-AU",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    site: TWITTER_HANDLE,
    creator: TWITTER_HANDLE,
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [OG_IMAGE],
  },
};

export default function MicrosoftAccessLayout({ children }) {
  return children;
}
