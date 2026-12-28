// /app/layout.js
import dynamic from "next/dynamic";

import localFont from "next/font/local";
import { EB_Garamond } from "next/font/google";

import HeadTop from "../components/HeadTop";
import Header from "./(components)/Header";

import GoogleTagManager, {
  GoogleTagManagerNoScript,
} from "../components/GoogleTagManager";
import ConversionTracking from "../components/ConversionTracking";

const Footer = dynamic(() => import("./(components)/Footer"));
const Copyright = dynamic(() => import("../components/Copyright"));

import "./global.css";

const aptos = localFont({
  src: [
    {
      path: "../public/fonts/aptos/Aptos.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/aptos/Aptos-SemiBold.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../public/fonts/aptos/Aptos-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-aptos",
});

const garamond = EB_Garamond({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "700"],
  variable: "--font-garamond",
});

const PAGE_URL = "https://www.officeexperts.com.au";
const title = "Microsoft Consultants and Developers | Office Experts";
const description =
  "Leading Microsoft Office consulting and solutions provider in Australia. Specialising in comprehensive Office solutions, integration, and business automation.";

export const metadata = {
  // Basic metadata
  title: title,
  description: description,
  alternates: {
    canonical: PAGE_URL,
    languages: {
      "en-AU": PAGE_URL,
      "x-default": PAGE_URL,
    },
  },

  // OpenGraph
  openGraph: {
    title: title,
    description: description,
    url: PAGE_URL,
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

  verification: {
    google: "BBH8G2GzABtUPV2EssluNW7cQwPIQ9_CDpC1N6lKJMo",
  },

  // Additional metadata
  keywords: [
    // Core Office services
    "Microsoft Office consulting",
  ],

  // Twitter Card
  twitter: {
    card: "summary_large_image",
    site: "@OfficeExpertsG1",
    title: title,
    description: description,
    images: ["/logo.png"],
  },

  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },

  // Icons
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-32x32.png",
    apple: "/apple-touch-icon.png",
  },

  metadataBase: new URL(
    process.env.NODE_ENV === "production" ? PAGE_URL : "http://localhost:3000",
  ),
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-AU">
      <body className={`${aptos.variable} ${garamond.variable}`}>
        <GoogleTagManagerNoScript />
        <HeadTop />
        <Header />
        {children}
        <Footer />
        <Copyright />
        <GoogleTagManager />
        <ConversionTracking />
      </body>
    </html>
  );
}
