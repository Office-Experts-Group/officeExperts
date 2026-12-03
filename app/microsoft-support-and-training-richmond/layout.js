// app/microsoft-support-and-training-richmond/layout.js
import React from "react";

// Constants are kept in sync with page.js (PAGE_URL, title and description)
const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-richmond";
const PAGE_TITLE = "Microsoft Support and Training Richmond | Office Experts";
const PAGE_DESCRIPTION =
  "Get expert Microsoft support in Richmond for Excel, Word, Access, Power Platform and Microsoft 365. We troubleshoot issues, improve business solutions and provide practical team training.";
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

  keywords: ["Microsoft training Richmond"],

  twitter: {
    card: "summary_large_image",
    site: "@OfficeExpertsG1",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [OG_IMAGE],
  },

  alternates: {
    canonical: "/microsoft-support-and-training-richmond",
  },
};

export default function RootLayout({ children }) {
  return <>{children}</>;
}
