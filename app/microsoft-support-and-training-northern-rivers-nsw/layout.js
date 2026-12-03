// app/microsoft-support-and-training-northern-rivers-nsw/layout.js
import React from "react";

// Keep these constants in sync with page.js
const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-northern-rivers-nsw";
const PAGE_TITLE = "Microsoft Support and Training Northern Rivers NSW";
const PAGE_DESCRIPTION =
  "Get expert Microsoft support across the Northern Rivers NSW. We troubleshoot Excel, Word, Access and Power Platform issues, repair existing solutions and provide practical team training.";
const OG_IMAGE = "/logo.png";

export const metadata = {
  // title.absolute stops the root layout appending the site name
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,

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

  keywords: [
    "Microsoft support Northern Rivers",
    "Microsoft training Northern Rivers",
    "Excel training Northern Rivers",
    "Access database support Northern Rivers",
    "Microsoft 365 support Lismore",
  ],

  twitter: {
    card: "summary_large_image",
    site: "@OfficeExpertsG1",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [OG_IMAGE],
  },

  alternates: {
    canonical: "/microsoft-support-and-training-northern-rivers-nsw",
  },
};

export default function NorthernRiversSupportLayout({ children }) {
  return <>{children}</>;
}
