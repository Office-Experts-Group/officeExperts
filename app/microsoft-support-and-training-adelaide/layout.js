// app/microsoft-support-and-training-adelaide/layout.js
// Route metadata. PAGE_URL / PAGE_TITLE / PAGE_DESCRIPTION are kept in sync
// with the same constants in page.js (used there for the schema).
import React from "react";

const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-adelaide";
const PAGE_TITLE = "Microsoft Support and Training Adelaide | Office Experts";
const PAGE_DESCRIPTION =
  "Microsoft support and training for Adelaide teams, booked on SA time: Excel, Word, Access, Power Platform and Copilot fixes, plus training on your own files.";

// Shared social image (site logo) until a page-specific OG image exists
const OG_IMAGE = {
  url: "/logo.png",
  width: 1200,
  height: 630,
  alt: "Office Experts Group logo",
};

export const metadata = {
  // `absolute` stops the root layout's title template being appended
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,

  keywords: ["Microsoft support Adelaide"],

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
    canonical: "/microsoft-support-and-training-adelaide",
  },
};

export default function AdelaideSupportLayout({ children }) {
  return <>{children}</>;
}
