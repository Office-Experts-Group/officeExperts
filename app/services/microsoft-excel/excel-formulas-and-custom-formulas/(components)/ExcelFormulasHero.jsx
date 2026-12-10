// app/services/microsoft-excel/excel-formulas-and-custom-formulas/(components)/ExcelFormulasHero.jsx
// Server component for the Excel Formulas hero. Holds the eyebrow, H1, lede,
// one caption per beat and the CTAs, so crawlers read everything in the first
// HTML response. The client half adds the canvas, stage and controls.

import Link from "next/link";

// Same module as the client half, so class names match
import styles from "@/styles/excelFormulasHero.module.scss";
// Client half: canvas, stage, step buttons and pause
import ExcelFormulasHeroScene from "./ExcelFormulasHeroScene";
// Arrow for the text links (uses currentColor)
import { ArrowIcon } from "../(svgs)/FormulasIcons";

const ExcelFormulasHero = () => (
  // data-beat="0" so the first caption shows before (or without) JavaScript
  <section
    id="frm-hero"
    className={styles.hero}
    data-beat="0"
    aria-labelledby="frm-hero-title"
  >
    <div className={styles.intro}>
      <p className={styles.eyebrow}>Excel formulas and custom functions</p>
      <h1 id="frm-hero-title" className={styles.title}>
        Excel Formula Help and{" "}
        <span className={styles.accent}>Custom Functions</span>
      </h1>
      <p className={styles.lede}>
        Stuck on a formula, or need one Excel doesn’t have? We fix broken
        formulas, speed up heavy workbooks and build custom functions with
        LAMBDA or VBA, around the way your business works.
      </p>
    </div>

    {/* One caption per beat, same order as BEATS in the timeline */}
    <ol className={styles.captions}>
      <li className={styles.caption} data-i="0">
        A formula nested nine levels deep can break a whole workbook with #N/A
        errors, wrong totals and slow recalculation. Our{" "}
        <Link href="/services/microsoft-excel">Excel experts</Link> have
        untangled formulas like this since 2000.
      </li>
      <li className={styles.caption} data-i="1">
        We pull the formula apart layer by layer. Fragile VLOOKUP chains become
        one XLOOKUP or INDEX/MATCH that survives new columns and says clearly
        when a product is missing.
      </li>
      <li className={styles.caption} data-i="2">
        Rates typed into formulas move into one table, and SUMIFS or SUMPRODUCT
        keeps every total by state right. Messy source data gets{" "}
        <Link href="/services/microsoft-excel/data-manipulation">
          cleaned up first
        </Link>
        .
      </li>
      <li className={styles.caption} data-i="3">
        A business rule pasted into thousands of cells becomes one named
        function, built with LAMBDA or as a{" "}
        <Link href="/services/vba-macro-development">VBA custom function</Link>,
        written and tested once.
      </li>
      <li className={styles.caption} data-i="4">
        The layers collapse back into one short formula your team can read and
        trust, ready to feed a{" "}
        <Link href="/services/dashboards">dashboard</Link> or a monthly report.
      </li>
    </ol>

    <ExcelFormulasHeroScene>
      <Link href="#frm-demo" className={styles.demoLink}>
        Watch a demo
        <ArrowIcon />
      </Link>
    </ExcelFormulasHeroScene>

    <div className={styles.actions}>
      <Link href="#contact" className="btn">
        Talk to a formula expert
      </Link>
      <Link
        href="/case-studies/food-manufacturer-excel-costing-workbook"
        className={styles.link}
      >
        See a costing workbook we built
        <ArrowIcon />
      </Link>
    </div>
  </section>
);

export default ExcelFormulasHero;
