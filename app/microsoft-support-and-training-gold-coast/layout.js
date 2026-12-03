// app/microsoft-support-and-training-gold-coast/layout.js
import React from "react";

// Keep these constants in sync with page.js
const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-gold-coast";
const PAGE_TITLE = "Microsoft Support and Training Gold Coast | Office Experts";
const PAGE_DESCRIPTION =
  "Excel, Word, Access, Power Platform and Copilot help for Gold Coast teams: fixes before the holiday rush and training on your own files.";
const OG_IMAGE = "/logo.png";

export const metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,

  keywords: [
    "Microsoft support Gold Coast",
    "Microsoft training Gold Coast",
    "Excel training Gold Coast",
    "Excel help Gold Coast",
    "Word template support Gold Coast",
    "Copilot training Gold Coast",
  ],

  alternates: {
    canonical: "/microsoft-support-and-training-gold-coast",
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

export default function RootLayout({ children }) {
  return <>{children}</>;
}
