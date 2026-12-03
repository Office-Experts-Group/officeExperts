// microsoft-support-and-training-melbourne/layout.js
import React from "react";

// Constants kept in sync with page.js
const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-melbourne";
const PAGE_TITLE = "Microsoft Support and Training Melbourne | Office Experts";
const PAGE_DESCRIPTION =
  "Get expert Microsoft support in Melbourne for Excel, Word, Access, Power BI and Microsoft 365. We troubleshoot issues, repair existing solutions and provide practical training.";
const OG_IMAGE = "/logo.png";

export const metadata = {
  // Basic metadata ({ absolute } stops the root layout template adding a second suffix)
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

  // City + intent + the platforms that matter here
  keywords: ["Microsoft support Melbourne"],

  // Twitter Card
  twitter: {
    card: "summary_large_image",
    site: "@OfficeExpertsG1",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [OG_IMAGE],
  },

  alternates: {
    canonical: "/microsoft-support-and-training-melbourne",
  },
};

export default function MelbourneSupportLayout({ children }) {
  return <>{children}</>;
}
