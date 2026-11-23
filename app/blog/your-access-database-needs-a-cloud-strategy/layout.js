// /app/blog/your-access-database-needs-a-cloud-strategy/layout.js
// Keep PAGE_URL, PAGE_TITLE and PAGE_DESCRIPTION in sync with page.js.

const PAGE_URL =
  "https://www.officeexperts.com.au/blog/your-access-database-needs-a-cloud-strategy";
const PAGE_TITLE =
  "Your Access Database Needs a Cloud Strategy | Office Experts";
const PAGE_DESCRIPTION =
  "Don't abandon Microsoft Access. See how Azure SQL, SharePoint and Power Platform fix size, multi-user and remote limits while keeping your forms.";
const PAGE_KEYWORDS = ["Access database cloud strategy"];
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
        alt: "Office Experts Group logo",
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
