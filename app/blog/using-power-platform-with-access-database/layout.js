// /app/blog/using-power-platform-with-access-database/layout.js
import React from "react";

// Keep PAGE_URL, PAGE_TITLE and PAGE_DESCRIPTION in sync with page.js.
const PAGE_URL =
  "https://www.officeexperts.com.au/blog/using-power-platform-with-access-database";
const PAGE_TITLE = "Hybrid Access Solutions with Power Apps | Office Experts";
const PAGE_DESCRIPTION =
  "Keep your Access forms, reports and VBA while moving data to Dataverse. See how a hybrid Access and Power Apps setup adds mobile, Teams and automation.";
const PAGE_KEYWORDS = [
  "power platform with access database",
  "hybrid Access Power Apps",
  "Access Dataverse connector",
  "modernise Microsoft Access",
  "connect Access to Power Apps",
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

export default function BlogLayout({ children }) {
  return <>{children}</>;
}
