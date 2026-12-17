// app/services/microsoft-excel/(excelComponents)/ExcelHero.jsx
// Microsoft Excel hub hero. Server component: the eyebrow, H1, lede, every
// caption and the CTAs are plain JSX, so Google and AI crawlers read the whole
// story in the first HTML response.
// Tablet and desktop: ExcelHeroScene (client) adds the 3D canvas, the stage box
// and the step and pause controls, and switches the visible caption through the
// section's data-beat attribute.
// Phones: ExcelHeroMobile (CSS only) replaces the 3D, and CSS rotates the
// captions on the same loop. Three.js is never downloaded on phones.

import Link from "next/link";

// Hero layout, captions, controls and the --xl-* palette for the scene
import styles from "@/styles/excelHero.module.scss";
// Phone animation styles: the desktopOnly wrapper and the caption rotation
import mobileStyles from "@/styles/excelHeroMobile.module.scss";

// Client half: canvas, stage, step buttons and pause (tablet and desktop)
import ExcelHeroScene from "./ExcelHeroScene";
// CSS-only phone animation (server component)
import ExcelHeroMobile from "./ExcelHeroMobile";
import { ArrowIcon } from "../(svgs)/ExcelIcons";

// Each caption gets both caption classes; --i sets its slot in the phone loop
const captionClass = `${styles.caption} ${mobileStyles.caption}`;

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
        <li className={captionClass} data-i="0" style={{ "--i": 0 }}>
          Old .xls files, emailed copies and fragile links leave your data
          slow, scattered and exposed.
        </li>
        <li className={captionClass} data-i="1" style={{ "--i": 1 }}>
          We{" "}
          <Link href="/services/upgrades-and-migration">
            upgrade legacy workbooks
          </Link>{" "}
          and 32-bit macros so they run on 64-bit Microsoft 365.
        </li>
        <li className={captionClass} data-i="2" style={{ "--i": 2 }}>
          Shared-drive files move into{" "}
          <Link href="/services/cloud-backup-with-onedrive">
            OneDrive and SharePoint
          </Link>
          : one live workbook your team edits together.
        </li>
        <li className={captionClass} data-i="3" style={{ "--i": 3 }}>
          Power Query connects Excel straight to{" "}
          <Link href="/services/sql-server-and-access-integration">
            SQL Server and Azure SQL
          </Link>
          , with no broken links or stored passwords.
        </li>
        <li className={captionClass} data-i="4" style={{ "--i": 4 }}>
          Microsoft Entra ID sign-in and sensitivity labels decide exactly who
          can open and edit each file.
        </li>
        <li className={captionClass} data-i="5" style={{ "--i": 5 }}>
          Future-proofing Australian business data in Excel since 2000.
        </li>
      </ol>

      {/* Hidden on phones; display: contents keeps its grid placement */}
      <div className={mobileStyles.desktopOnly}>
        <ExcelHeroScene />
      </div>

      <ExcelHeroMobile />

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
