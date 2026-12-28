// /app/blog/excel-world-championship/layout.js
import React from "react";

// Keep PAGE_URL, PAGE_TITLE and PAGE_DESCRIPTION in sync with page.js.
const PAGE_URL =
  "https://www.officeexperts.com.au/blog/excel-world-championship";
const PAGE_TITLE = "Excel World Championship: How It Works | Office Experts";
const PAGE_DESCRIPTION =
  "Sydney's Andrew Ngai came second at the 2026 Excel World Championship. See how competitive Excel works, try a puzzle and find out how to enter for free.";
const PAGE_KEYWORDS = ["Excel World Championship"];
const SITE_NAME = "Office Experts";
const TWITTER_HANDLE = "@OfficeExpertsG1";
// Social platforms don't accept SVG, so this is a PNG export of the hero art.
const OG_IMAGE = "/blog/excel-world-championship/og.png";
const OG_IMAGE_ALT =
  "Spreadsheet podium showing Andrew Ngai second at the Excel World Championship";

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
        alt: OG_IMAGE_ALT,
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
