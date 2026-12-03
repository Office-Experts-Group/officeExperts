// app/microsoft-support-and-training-canberra/layout.js
import React from "react";

// Keep PAGE_URL, PAGE_TITLE and PAGE_DESCRIPTION in sync with page.js
const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-canberra";
const PAGE_TITLE = "Microsoft Support and Training Canberra | Office Experts";
const PAGE_DESCRIPTION =
  "Blocked macros, merged templates, broken reports and inherited files: Microsoft support and training for Canberra teams.";
const OG_IMAGE = "/logo.png";

export const metadata = {
  // absolute stops the root layout title template being appended
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,

  keywords: ["Microsoft training Canberra"],

  alternates: {
    canonical: "/microsoft-support-and-training-canberra",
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

export default function Layout({ children }) {
  return <>{children}</>;
}
