// app/services/cloud-based-solutions-with-azure/(components)/AzureIntro.jsx
// Cloud based options jump list and the "Why Azure" panel, straight under the hero.
// The H1, intro copy, CTAs and AzureCloudSvg moved into AzureCloudHero.jsx, so this
// component now holds only what the hero doesn't: the numbered options and why Azure.
// Replaces PageSegment4 (the "Cloud Based Options" tick list).
// SCSS module (source: styles/azureIntro.module.scss)
import styles from "@/styles/azureIntro.module.scss";

// Anchors match the id on each section further down the page.
// The original ids are kept so existing links to this page still land in the right place.
const onThisPage = [
  { href: "#access", label: "Access with an Azure back end" },
  { href: "#visual-studio", label: "Desktop apps built in Visual Studio" },
  {
    href: "#integrated-solutions",
    label: "Web, mobile and database integration",
  },
  { href: "#sharePoint-solutions", label: "SharePoint and Microsoft 365" },
  { href: "#cloud-based-solutions", label: "How we get you on the cloud" },
];

// Short facts shown in the accent panel
const facts = [
  {
    value: "Up to 35 days",
    text: "of point-in-time restore, so a bad import can be rolled back",
  },
  {
    value: "Entra ID",
    text: "Microsoft sign-in with multi-factor authentication for every user",
  },
  {
    value: "Pay monthly",
    text: "and scale up or down without buying or replacing a server",
  },
];

// Small right arrow on each jump link, coloured through currentColor so the hover state applies
const ArrowRight = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M3 8h10M9 4l4 4-4 4"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const AzureIntro = () => {
  return (
    <section className={styles.section} id="cloud-based-options">
      <div className={styles.inner}>
        <div className={styles.bottom}>
          {/* ── Numbered jump list ── */}
          <nav className={styles.toc} aria-label="On this page">
            <span className={styles.tocLabel}>Cloud based options</span>
            <ol>
              {onThisPage.map((item, i) => (
                <li key={item.href}>
                  <a href={item.href}>
                    <span className={styles.tocNum}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className={styles.tocText}>{item.label}</span>
                    <ArrowRight />
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {/* ── Why Azure: accent panel with light text ── */}
          <div className={styles.why}>
            <p className={styles.whyLabel}>
              Why Azure for Australian businesses
            </p>
            <h2 className={styles.whyHeading}>
              Your data stays onshore, backed up and behind Microsoft sign-in
            </h2>
            <p>
              Azure has four data centre regions in Australia: Australia East
              in New South Wales, Australia Southeast in Victoria and two
              Australia Central regions in Canberra. We host your database in
              the region that suits you, so your data is stored at rest in
              Australia.
            </p>
            <dl className={styles.facts}>
              {facts.map((fact) => (
                <div key={fact.value} className={styles.fact}>
                  <dt>{fact.value}</dt>
                  <dd>{fact.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AzureIntro;
