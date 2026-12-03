// app/microsoft-support-and-training-central-coast-nsw/layout.js
import React from "react";

// Keep these constants in sync with page.js
const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-central-coast-nsw";
const PAGE_TITLE =
  "Microsoft Support & Training Central Coast | Office Experts";
const PAGE_DESCRIPTION =
  "Rescue broken templates, refresh your brand without starting over and train your admin team. Central Coast support for the whole Microsoft stack.";
const OG_IMAGE = "/logo.png";

export const metadata = {
  // `absolute` stops the root layout's title template adding the brand twice
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,

  keywords: ["Microsoft support Central Coast NSW"],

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

  alternates: {
    canonical: "/microsoft-support-and-training-central-coast-nsw",
  },
};

export default function RootLayout({ children }) {
  return <>{children}</>;
}
