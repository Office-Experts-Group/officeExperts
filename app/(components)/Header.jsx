// components/Header.jsx
"use client";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
// usePathname lets the mega menu close itself after any route change
import { usePathname } from "next/navigation";

import styles from "@/styles/header.module.scss";
import { navigationData } from "@/navigationData";
// MegaMenu renders both panels; MegaMenuTrigger is the matching nav button
import MegaMenu, { MegaMenuTrigger } from "@/components/MegaMenu/MegaMenu";
import MobileNav from "@/components/MobileNavigation/MobileNav";

import logo from "@/public/logo300x130.webp";
import certified from "@/public/microsoft/partnerLogo.webp";
import ideaBlue from "@/public/icons/ideaBlue.webp";

// Hover timings (ms): a short open delay stops the menu flashing open as the pointer
// crosses the header, and the close delay lets it travel from the nav down into the panel
const OPEN_DELAY = 120;
const CLOSE_DELAY = 250;

const Header = () => {
  const [activePanel, setActivePanel] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [logoHover, setLogoHover] = useState(false);
  const hoverTimer = useRef(null);
  const headerRef = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    // Check initial scroll position
    setIsScrolled(window.scrollY > 10);

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close the menu whenever the route changes
  useEffect(() => {
    setActivePanel(null);
  }, [pathname]);

  // While a panel is open: Escape closes it, as does clicking anywhere outside the header
  useEffect(() => {
    if (!activePanel) return;

    const handleKey = (event) => {
      if (event.key === "Escape") setActivePanel(null);
    };
    const handlePointer = (event) => {
      if (!headerRef.current?.contains(event.target)) setActivePanel(null);
    };

    document.addEventListener("keydown", handleKey);
    document.addEventListener("pointerdown", handlePointer);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("pointerdown", handlePointer);
    };
  }, [activePanel]);

  // Hovering a trigger opens its panel; switching between open panels is instant
  const hoverOpen = (panel) => {
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(
      () => setActivePanel(panel),
      activePanel ? 0 : OPEN_DELAY,
    );
  };

  const scheduleClose = () => {
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setActivePanel(null), CLOSE_DELAY);
  };

  // Pointer reached the panel: cancel any pending close
  const cancelClose = () => clearTimeout(hoverTimer.current);

  const closeMenu = () => {
    clearTimeout(hoverTimer.current);
    setActivePanel(null);
  };

  // Click and keyboard support (touch laptops, tabbing users). A pointer click only ever
  // opens, so clicking a trigger the hover has just opened doesn't snap it shut again.
  // Keyboard activation (event.detail === 0) toggles.
  const togglePanel = (panel, event) => {
    clearTimeout(hoverTimer.current);
    if (event.detail !== 0) return setActivePanel(panel);
    setActivePanel((current) => (current === panel ? null : panel));
  };

  return (
    <header
      ref={headerRef}
      className={`${styles.header} ${isScrolled ? styles.scrolled : ""}`}
    >
      <div
        className={`${styles.logo} ${isScrolled ? styles.scrolledLogo : ""}`}
      >
        <Link prefetch={false} href="/">
          <Image
            src={logo}
            alt="Office experts logo"
            width={300}
            height={130}
            className={styles.logoImg}
            priority
          />
        </Link>
      </div>

      <nav className={styles.nav}>
        <ul className={styles.navList}>
          {/* Services and Locations open the mega menu panels */}
          {["services", "locations"].map((panel) => (
            <li
              key={panel}
              className={styles.navItem}
              onMouseEnter={() => hoverOpen(panel)}
              onMouseLeave={scheduleClose}
            >
              <MegaMenuTrigger
                panelId={`mega-${panel}`}
                label={navigationData[panel].label}
                isOpen={activePanel === panel}
                onToggle={(event) => togglePanel(panel, event)}
                className={styles.navLink}
              />
            </li>
          ))}

          {/* Static Links */}
          {navigationData.staticLinks.map((link) => (
            <li key={link.href} className={styles.navItem}>
              <Link
                prefetch={false}
                href={link.href}
                className={styles.navLink}
              >
                <span>{link.label}</span>
              </Link>
            </li>
          ))}

          <li className={styles.navItem}>
            <Link
              prefetch={false}
              href="/case-studies"
              className={styles.navLink}
            >
              <span>Case Studies</span>
            </Link>
          </li>
        </ul>
      </nav>

      {/* Positioned against the header, so it is a direct child rather than inside a nav item */}
      <MegaMenu
        activePanel={activePanel}
        onEnter={cancelClose}
        onLeave={scheduleClose}
        onNavigate={closeMenu}
        className={"navLink"}
      />

      <div
        className={
          isScrolled ? styles.microContainerScrolled : styles.microContainer
        }
        onMouseEnter={() => setLogoHover(true)}
        onMouseLeave={() => setLogoHover(false)}
      >
        <Image
          src={certified}
          alt="Microsoft certified logo"
          width={130}
          height={85}
          className={isScrolled ? styles.microLogoScrolled : styles.microLogo}
        />

        {logoHover && (
          <div
            className={`${styles.logoHover} ${isScrolled && styles.logoHoverScrolled}`}
          >
            <Image src={ideaBlue} alt="Idea Blue Logo" width={60} height={60} />
            <p>
              We are officially Microsoft Certified, Microsoft Partners and
              Certified Solutions Associates!
            </p>
          </div>
        )}
      </div>

      <div className={styles.headerContacts}>
        <Link
          prefetch={false}
          href="/contact-us"
          className="btn"
          aria-label="contact us page link"
        >
          Contact Us
        </Link>
      </div>

      <MobileNav />
    </header>
  );
};

export default Header;
