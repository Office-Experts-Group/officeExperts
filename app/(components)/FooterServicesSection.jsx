"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import styles from "@/styles/footerServices.module.scss";

const FooterServicesSection = () => {
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    setIsTouchDevice("ontouchstart" in window);

    const handleClickOutside = (event) => {
      if (!event.target.closest(`.${styles.dropdownSection}`)) {
        setActiveDropdown(null);
      }
    };

    document.addEventListener("click", handleClickOutside);

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  const handleDropdownClick = (section, e) => {
    if (isTouchDevice) {
      e.preventDefault();
      e.stopPropagation();
      setActiveDropdown(activeDropdown === section ? null : section);
    }
  };

  return (
    <div className={styles.servicesSection}>
      {/* Main Business Links - Always Visible */}
      <div className={styles.mainLinks}>
        <h3>Our Business</h3>
        <Link prefetch={false} href="/about-us">
          Our Company
        </Link>
        <Link prefetch={false} href="/meet-the-team">
          Our Team
        </Link>
        <Link prefetch={false} href="/client-testimonials">
          Testimonials
        </Link>
        <Link prefetch={false} href={"/blog"}>
          Blog
        </Link>
      </div>

      {/* Power Platform Services Dropdown */}
      <div
        className={`${styles.dropdownSection} ${
          activeDropdown === "platform" ? styles.active : ""
        }`}
        onClick={(e) => handleDropdownClick("platform", e)}
      >
        <h3 className={styles.dropdownHeader}>
          Microsoft Power Platform Services
        </h3>
        <div className={styles.dropdownContainer}>
          <div className={styles.dropdownBackground}></div>
          <div className={styles.dropdownContent}>
            <Link prefetch={false} href="/services/microsoft-power-platform">
              Power Platform Services
            </Link>
            <Link
              prefetch={false}
              href="/services/microsoft-power-platform/power-apps"
            >
              Microsoft Power Apps
            </Link>
            <Link
              prefetch={false}
              href="/services/microsoft-power-platform/power-bi"
            >
              Microsoft Power BI
            </Link>
            <Link
              prefetch={false}
              href="/services/microsoft-power-platform/power-automate"
            >
              Microsoft Power Automate
            </Link>
            <Link
              prefetch={false}
              href="/services/microsoft-power-platform/power-pages"
            >
              Microsoft Power Pages
            </Link>
          </div>
        </div>
      </div>

      {/* Office Services Dropdown */}
      <div
        className={`${styles.dropdownSection} ${
          activeDropdown === "office" ? styles.active : ""
        }`}
        onClick={(e) => handleDropdownClick("office", e)}
      >
        <h3 className={styles.dropdownHeader}>Microsoft Office Services</h3>
        <div className={styles.dropdownContainer}>
          <div className={styles.dropdownBackground}></div>
          <div className={styles.dropdownContent}>
            <Link prefetch={false} href="/services/microsoft-excel">
              Microsoft Excel
            </Link>
            <Link prefetch={false} href="/services/microsoft-access">
              Microsoft Access
            </Link>
            <Link prefetch={false} href="/services/microsoft-word">
              Microsoft Word
            </Link>
            <Link prefetch={false} href="/services/microsoft-powerpoint">
              Microsoft PowerPoint
            </Link>
            <Link prefetch={false} href="/services/microsoft-office-365">
              Microsoft Office 365
            </Link>
          </div>
        </div>
      </div>

      {/* Other Microsoft Services Dropdown */}
      <div
        className={`${styles.dropdownSection} ${
          activeDropdown === "other" ? styles.active : ""
        }`}
        onClick={(e) => handleDropdownClick("other", e)}
      >
        <h3 className={styles.dropdownHeader}>Other Microsoft Services</h3>
        <div className={styles.dropdownContainer}>
          <div className={styles.dropdownBackground}></div>
          <div className={styles.dropdownContent}>
            <Link
              prefetch={false}
              href="/services/cloud-based-solutions-with-azure"
            >
              Microsoft Azure
            </Link>
            <Link
              prefetch={false}
              href="/services/sql-server-and-access-integration"
            >
              Microsoft SQL Server
            </Link>
            <Link prefetch={false} href="/services/online-solutions">
              Microsoft SharePoint
            </Link>
            <Link prefetch={false} href="/services/microsoft-dot-net">
              Microsoft .NET
            </Link>
            <Link prefetch={false} href="/services/custom-office-solutions">
              Microsoft Outlook
            </Link>
            <Link prefetch={false} href="/services/microsoft-publisher">
              Microsoft Publisher
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FooterServicesSection;
