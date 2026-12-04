import React from "react";

export const metadata = {
  // Basic metadata
  title: "Power Query Excel Consultants & Automation | Office Experts",
  description:
    "Automate Excel data imports and clean-ups with Power Query. Our consultants build refreshable queries, fix broken ones and train your team to maintain them.",

  keywords: ["Power Query"],

  alternates: {
    canonical: "/services/power-query",
  },

  // OpenGraph
  openGraph: {
    title: "Power Query Excel Consultants & Automation | Office Experts",
    description:
      "Automate Excel data imports and clean-ups with Power Query. Our consultants build refreshable queries, fix broken ones and train your team to maintain them.",
    url: "https://www.officeexperts.com.au/services/power-query",
    siteName: "Office Experts Group",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Office Experts Group Logo",
      },
    ],
    locale: "en-AU",
    type: "website",
  },

  // Twitter Card
  twitter: {
    card: "summary_large_image",
    site: "@OfficeExpertsG1",
    title: "Power Query Excel Consultants & Automation | Office Experts",
    description:
      "Automate Excel data imports and clean-ups with Power Query. Our consultants build refreshable queries, fix broken ones and train your team to maintain them.",
    images: ["/logo.png"],
  },
};

export default function RootLayout({ children }) {
  return <>{children}</>;
}
