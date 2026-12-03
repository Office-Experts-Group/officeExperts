// app/microsoft-support-and-training-perth/layout.js
import React from "react";

// Kept in sync with the constants in page.js
const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-perth";
const PAGE_TITLE = "Microsoft Support and Training Perth | Office Experts";
const PAGE_DESCRIPTION =
  "Perth-based Microsoft specialists part of a national team. We fix Excel, Access, Power BI and Power Platform problems, then train your team to use them.";
const OG_IMAGE = "/logo.png";

export const metadata = {
  // Basic metadata
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,

  // OpenGraph
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    siteName: "Office Experts Group",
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

  // Keywords: city + intent + the platforms that matter on this page
  keywords: ["Microsoft training Perth"],

  // Twitter Card
  twitter: {
    card: "summary_large_image",
    site: "@OfficeExpertsG1",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [OG_IMAGE],
  },

  alternates: {
    canonical: "/microsoft-support-and-training-perth",
  },
};

export default function PerthSupportLayout({ children }) {
  return <>{children}</>;
}
