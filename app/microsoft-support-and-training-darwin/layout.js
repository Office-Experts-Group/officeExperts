// app/microsoft-support-and-training-darwin/layout.js
import React from "react";

// Keep these constants in sync with page.js
const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-darwin";
const PAGE_TITLE = "Microsoft Support and Training Darwin | Office Experts";
const PAGE_DESCRIPTION =
  "Fixing Microsoft files that struggle on slow links, plus training for Top End teams across Excel, Word, Access, Power Platform and Copilot.";
const OG_IMAGE = "/logo.png";

export const metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,

  keywords: [
    "Microsoft support Darwin",
    "Microsoft training Darwin",
    "Excel training Darwin",
    "Copilot training Darwin",
    "Access database support Darwin",
  ],

  alternates: {
    canonical: "/microsoft-support-and-training-darwin",
  },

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

  twitter: {
    card: "summary_large_image",
    site: "@OfficeExpertsG1",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [OG_IMAGE],
  },
};

export default function DarwinSupportLayout({ children }) {
  return <>{children}</>;
}
