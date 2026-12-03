// app/microsoft-support-and-training-brisbane/layout.js
// Route metadata. PAGE_URL, PAGE_TITLE and PAGE_DESCRIPTION must stay in sync
// with the same constants in page.js (used there for the WebPage schema).
import React from "react";

const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-brisbane";
const PAGE_TITLE = "Microsoft Support and Training Brisbane | Office Experts";
const PAGE_DESCRIPTION =
  "Brisbane Microsoft support and training: we fix broken Excel, Power Apps, SharePoint and Word files, then train your growing team so they stay fixed.";
const OG_IMAGE = "/logo.png";

export const metadata = {
  // `absolute` skips the root layout's title template
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,

  keywords: ["Microsoft support Brisbane"],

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
        alt: "Office Experts Group logo",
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

  alternates: {
    canonical: "/microsoft-support-and-training-brisbane",
  },
};

export default function BrisbaneSupportLayout({ children }) {
  return <>{children}</>;
}
