// app/services/online-solutions/layout.js
import React from "react";

export const metadata = {
  // Basic metadata
  title: "Microsoft Cloud & Online Solutions | Office Experts Group",
  description:
    "Custom online solutions: JavaScript websites, web portals and online payments, plus Microsoft 365, SharePoint and Power Platform.",

  keywords: [
    // Core online services
    "custom online solutions",
  ],

  alternates: {
    canonical: "/services/online-solutions",
  },

  // OpenGraph
  openGraph: {
    title: "Microsoft Cloud & Online Solutions | Office Experts Group",
    description:
      "Custom online solutions: JavaScript websites, web portals and online payments, plus Microsoft 365, SharePoint and Power Platform.",
    url: "https://www.officeexperts.com.au/services/online-solutions",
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
    title: "Microsoft Cloud & Online Solutions | Office Experts Group",
    description:
      "Custom online solutions: JavaScript websites, web portals and online payments, plus Microsoft 365, SharePoint and Power Platform.",
    images: ["/logo.png"],
  },
};

export default function RootLayout({ children }) {
  return <>{children}</>;
}
