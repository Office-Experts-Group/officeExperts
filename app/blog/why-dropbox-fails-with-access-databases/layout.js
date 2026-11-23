// /app/blog/why-dropbox-fails-with-access-databases/layout.js
import React from "react";

// Keep these three in sync with the same constants in page.js
const PAGE_URL =
  "https://www.officeexperts.com.au/blog/why-dropbox-fails-with-access-databases";
const PAGE_TITLE = "Why Dropbox Fails with Access Databases | Office Experts";
const PAGE_DESCRIPTION =
  "Storing an Access database in Dropbox risks corruption and lost data. See why file syncing fails and the reliable fixes: SQL Server, Azure SQL and more.";

const PAGE_KEYWORDS = [
  "access database dropbox problems",
  "access database in dropbox",
  "access database onedrive corruption",
  "access database conflicted copy",
  "move access backend to sql server",
];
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
        alt: "Office Experts logo",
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

export default function RootLayout({ children }) {
  return <>{children}</>;
}
