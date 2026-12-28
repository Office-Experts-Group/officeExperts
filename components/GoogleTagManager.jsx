// /components/GoogleTagManager.jsx
import Script from "next/script";

// Google Tag Manager container for Office Experts.
// Loads on every page, independent of the cookie banner.
const GTM_ID = "GTM-PGD2FFPK";

// gtm-init only sets up dataLayer, so events from ConversionTracking queue safely.
// gtm-script uses lazyOnload: it waits for the window load event and then idle time,
// so GTM's tags don't compete with hydration.
export default function GoogleTagManager() {
  return (
    <>
      <Script id="gtm-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });`}
      </Script>
      <Script
        id="gtm-script"
        src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
        strategy="lazyOnload"
      />
    </>
  );
}

// ChatGpt conversion tracking is now connected to the tag

// Must sit directly after the opening <body> tag (GTM's noscript fallback).
export function GoogleTagManagerNoScript() {
  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
        height="0"
        width="0"
        style={{ display: "none", visibility: "hidden" }}
        title="Google Tag Manager"
      />
    </noscript>
  );
}
