// app/microsoft-support-and-training-sydney/layout.js
import React from "react";

// Keep PAGE_URL, PAGE_TITLE and PAGE_DESCRIPTION in sync with page.js
const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-sydney";
const PAGE_TITLE = "Microsoft Support and Training Sydney | Office Experts";
const PAGE_DESCRIPTION =
  "Microsoft support and training for Sydney teams: template rescue, inherited Excel and Access files, Word, Power Platform fixes and Copilot integration.";

const OG_IMAGE = {
  url: "/logo.png",
  width: 1200,
  height: 630,
  alt: "Office Experts Group Logo",
};

export const metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  keywords: ["Microsoft training Sydney"],

  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    siteName: "Office Experts Group",
    images: [OG_IMAGE],
    locale: "en-AU",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    site: "@OfficeExpertsG1",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [OG_IMAGE.url],
  },

  alternates: {
    canonical: "/microsoft-support-and-training-sydney",
  },
};

export default function RootLayout({ children }) {
  return <>{children}</>;
}
