// app/services/microsoft-word/template-health-check/layout.js
// Metadata for the Word Template Health Check page. PAGE_URL, PAGE_TITLE and
// PAGE_DESCRIPTION are kept in sync with page.js.

const PAGE_URL = "https://www.officeexperts.com.au/services/microsoft-word/template-health-check";
const PAGE_TITLE = "Free Word Template Health Check | Office Experts Group";
const PAGE_DESCRIPTION =
  "Check your Microsoft Word template free in seconds: a score out of 100 and a plain-English fix list. Then let our Word team review, clean up or rebuild it.";
const OG_IMAGE = "https://www.officeexperts.com.au/og/template-health-check.png";

export const metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    siteName: "Office Experts Group",
    locale: "en_AU",
    type: "website",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Free Word template health check from Office Experts Group" }],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [OG_IMAGE],
  },
};

const TemplateHealthCheckLayout = ({ children }) => children;

export default TemplateHealthCheckLayout;
