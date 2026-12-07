// /app/services/microsoft-excel/(components)/ExcelHero.jsx
// Microsoft Excel hub hero. Server component: the eyebrow, H1, lede, every
// caption and the CTAs are plain JSX, so Google and AI crawlers read the whole
// story in the first HTML response. ExcelHeroScene (client) adds the 3D
// canvas, the stage box and the step and pause controls, and switches the
// visible caption through the section's data-beat attribute.

import Link from "next/link";

// Hero layout, captions, controls and the --xl-* palette for the scene
import styles from "@/styles/excelHero.module.scss";

import ExcelHeroScene from "./ExcelHeroScene";
import { ArrowIcon } from "../(svgs)/ExcelIcons";

const ExcelHero = () => {
  return (
    <section
      className={styles.excelHero}
      aria-labelledby="excel-hero-heading"
      data-beat="0"
    >
      <span className={styles.eyebrow}>
        Microsoft Excel consulting and development
      </span>
      <h1 id="excel-hero-heading" className={styles.title}>
        Australia’s leading{" "}
        <span className={styles.accent}>Excel consultants</span>
      </h1>
      <p className={styles.lede}>
        Senior Excel developers who upgrade legacy workbooks, move them safely
        into Microsoft 365 and connect them to secure, live data.
      </p>

      {/* One caption per stage of the animation; all stay in the HTML */}
      <ol className={styles.captions}>
        <li className={styles.caption} data-i="0">
          Old .xls files, emailed copies and fragile links leave your data
          slow, scattered and exposed.
        </li>
        <li className={styles.caption} data-i="1">
          We{" "}
          <Link href="/services/upgrades-and-migration">
            upgrade legacy workbooks
          </Link>{" "}
          and 32-bit macros so they run on 64-bit Microsoft 365.
        </li>
        <li className={styles.caption} data-i="2">
          Shared-drive files move into{" "}
          <Link href="/services/cloud-backup-with-onedrive">
            OneDrive and SharePoint
          </Link>
          : one live workbook your team edits together.
        </li>
        <li className={styles.caption} data-i="3">
          Power Query connects Excel straight to{" "}
          <Link href="/services/sql-server-and-access-integration">
            SQL Server and Azure SQL
          </Link>
          , with no broken links or stored passwords.
        </li>
        <li className={styles.caption} data-i="4">
          Microsoft Entra ID sign-in and sensitivity labels decide exactly who
          can open and edit each file.
        </li>
        <li className={styles.caption} data-i="5">
          Future-proofing Australian business data in Excel since 2000.
        </li>
      </ol>

      <ExcelHeroScene />

      <div className={styles.actions}>
        <a href="#contact" className="btn">
          Talk to an Excel expert
        </a>
        <a href="#excel-services" className={styles.link}>
          See our Excel services <ArrowIcon />
        </a>
      </div>
    </section>
  );
};

export default ExcelHero;
