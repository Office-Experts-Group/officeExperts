// app/microsoft-support-and-training-wollongong/layout.js
import React from "react";

// Kept in step with the same constants in page.js
const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-wollongong";
const PAGE_TITLE = "Microsoft Support and Training Wollongong | Office Experts";
const PAGE_DESCRIPTION =
  "Support and coaching for Excel, Word, Access, Power Platform and Copilot, delivered to Illawarra teams onsite or remotely by senior developers";
const OG_IMAGE = "/logo.png";

export const metadata = {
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
    "Microsoft support Wollongong",
    "Microsoft training Wollongong",
    "Excel training Wollongong",
    "Access database support Illawarra",
    "Power BI support Wollongong",
    "Copilot training Wollongong",
  ],

  twitter: {
    card: "summary_large_image",
    site: "@OfficeExpertsG1",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [OG_IMAGE],
  },

  alternates: {
    canonical: "/microsoft-support-and-training-wollongong",
  },
};

export default function WollongongSupportLayout({ children }) {
  return <>{children}</>;
}
