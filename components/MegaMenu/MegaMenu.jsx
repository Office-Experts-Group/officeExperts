// components/MegaMenu/MegaMenu.jsx
// Desktop mega menu: one wide panel (about 80vw) that shows every service at once,
// plus a matching Locations panel. Both panels are always rendered, so every link is in
// the server-rendered HTML for crawlers; Header.jsx only toggles which one is visible.
// No hooks here: open/close state and hover timing live in Header.jsx.

import Link from "next/link";

// All service and location links, with the short labels and descriptions shown here
import { navigationData } from "@/navigationData";
// Custom line icons for each platform heading
import PlatformIcon from "@/components/MegaMenu/PlatformIcon";
import styles from "@/styles/megaMenu.module.scss";

// Small arrow used on "view all" style links
function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

// Nav button that opens a panel. Header passes its own navLink class so it matches the other items.
export function MegaMenuTrigger({
  panelId,
  label,
  isOpen,
  onToggle,
  className,
}) {
  return (
    <button
      type="button"
      className={`${className} ${styles.trigger}`}
      aria-expanded={isOpen}
      aria-controls={panelId}
      onClick={onToggle}
    >
      <span>{label}</span>
      <svg
        className={styles.chevron}
        viewBox="0 0 12 12"
        width="11"
        height="11"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m3 4.5 3 3 3-3" />
      </svg>
    </button>
  );
}

// One platform: icon tile, name, short description, then its links
function ServiceGroup({ group }) {
  return (
    <div className={styles.group}>
      <Link prefetch={false} href={group.href} className={styles.groupHead}>
        <span className={styles.icon}>
          <PlatformIcon id={group.id} />
        </span>
        <strong>{group.shortLabel}</strong>
        <small>{group.description}</small>
      </Link>
      <ul className={styles.links}>
        {group.items.map((link) => (
          <li key={link.label}>
            <Link prefetch={false} href={link.href}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ServicesPanel({ isOpen }) {
  const { items } = navigationData.services;
  // Groups placed by id so the columns stay balanced (Word's 16 links get a column to itself)
  const columns = [
    ["office"],
    ["word"],
    ["excel", "access"],
    ["power-platform", "copilot"],
    ["other"],
  ];

  return (
    <div
      id="mega-services"
      className={`${styles.panel} ${isOpen ? styles.panelOpen : ""}`}
      inert={!isOpen}
    >
      <div className={styles.servicesGrid}>
        {columns.map((ids, index) => (
          // --i staggers each column's entrance in the stylesheet
          <div key={ids[0]} className={styles.column} style={{ "--i": index }}>
            {ids.map((id) => (
              <ServiceGroup
                key={id}
                group={items.find((item) => item.id === id)}
              />
            ))}
          </div>
        ))}
      </div>

      <div className={styles.footer}>
        <p>
          Microsoft specialists since 2000.{" "}
          <span>
            Not sure which platform fits? We&apos;ll point you to the right
            solution.
          </span>
        </p>
        <div className={styles.footerLinks}>
          <Link prefetch={false} href="/services" className={styles.arrowLink}>
            All services <ArrowIcon />
          </Link>
          <Link prefetch={false} href="/contact-us" className="btn">
            Talk to a consultant
          </Link>
        </div>
      </div>
    </div>
  );
}

function LocationsPanel({ isOpen }) {
  const { items } = navigationData.locations;
  // Counted from the data so the intro stays right when cities are added
  const cityCount = items.reduce(
    (total, state) => total + state.items.length,
    0,
  );

  return (
    <div
      id="mega-locations"
      className={`${styles.panel} ${isOpen ? styles.panelOpen : ""}`}
      inert={!isOpen}
    >
      <div className={styles.locationsGrid}>
        <div className={styles.locationsIntro}>
          <span className={styles.icon}>
            <PlatformIcon id="location" />
          </span>
          <p className={styles.introTitle}>
            Microsoft consultants{" "}
            <span className={styles.accent}>Australia-wide</span>
          </p>
          <p className={styles.introText}>
            Local consultants in {cityCount} cities, with remote support for
            teams anywhere in Australia.
          </p>
          <Link prefetch={false} href="/locations" className={styles.arrowLink}>
            View all locations <ArrowIcon />
          </Link>
        </div>

        {items.map((state, index) => (
          <div
            key={state.label}
            className={styles.state}
            style={{ "--i": index }}
          >
            <p className={styles.stateName}>
              <strong>{state.short}</strong> {state.label}
            </p>
            <ul className={styles.cities}>
              {state.items.map((city) => (
                <li key={city.href}>
                  <Link prefetch={false} href={city.href}>
                    {city.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {/* Fills the last grid cell with the one call to action in this panel */}
        <Link
          prefetch={false}
          href="/contact-us"
          className={styles.remoteTile}
          style={{ "--i": items.length }}
        >
          <strong>Anywhere else?</strong>
          <span>We support teams remotely right across Australia.</span>
          <span className={styles.remoteCta}>
            Book a call <ArrowIcon />
          </span>
        </Link>
      </div>
    </div>
  );
}

export default function MegaMenu({
  activePanel,
  onEnter,
  onLeave,
  onNavigate,
}) {
  // One delegated handler: clicking any link inside a panel closes the menu
  const handleClick = (event) => {
    if (event.target.closest("a")) onNavigate();
  };

  return (
    <div
      className={`${styles.megaMenu} ${activePanel ? styles.open : ""}`}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onClick={handleClick}
    >
      <ServicesPanel isOpen={activePanel === "services"} />
      <LocationsPanel isOpen={activePanel === "locations"} />
    </div>
  );
}
