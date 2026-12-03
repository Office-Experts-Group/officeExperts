// app/microsoft-support-and-training-central-coast-nsw/(components)/CentralCoastSupportFixes.jsx
// Typical problems across the whole Microsoft stack, as a bento grid of
// problem -> fix -> deep link tiles, with a call-to-action tile at the end.
import React from "react";
import Link from "next/link";

import { tileArt } from "../(svgs)/CentralCoastSupportTileArt";

import styles from "@/styles/centralCoastSupportFixes.module.scss";

// `area` maps to a grid-area in the stylesheet; `theme` colours the tile
// ("accentTile" or "darkTile", none for white). Array order is reading order.
const fixes = [
  {
    id: "word-templates",
    area: "word",
    theme: "accentTile",
    platform: "Word",
    title: "Templates that fall apart in the client's hands",
    problem:
      "A quote or proposal looks perfect on your screen, then fonts swap, numbering restarts and the layout shifts once a client opens it or someone pastes in a Canva design.",
    fix: "We rebuild the styles underneath, lock the parts that should not move and test the file on other machines, so the document holds its shape wherever it lands.",
    href: "/services/microsoft-word/brand-template",
    linkText: "Word brand templates",
  },
  {
    id: "brand-refresh",
    area: "brand",
    platform: "Word, PowerPoint & Outlook",
    title: "A new logo and a drawer of old documents",
    problem:
      "The rebrand is signed off, but letterheads, forms, slide decks and email signatures all still carry the old logo and colours.",
    fix: "We update the master templates once, convert the documents that matter to them and show your team how to stay on brand without starting over.",
    href: "/services/microsoft-word/corporate-identity",
    linkText: "Corporate identity in Word",
  },
  {
    id: "powerpoint",
    area: "ppt",
    theme: "darkTile",
    platform: "PowerPoint",
    title: "Pitch decks rebuilt from scratch every time",
    problem:
      "Every proposal starts by copying the last deck, so fonts, logos and slide sizes drift a little further each time.",
    fix: "We build a proper slide master with approved layouts, clean up the decks you reuse most and, where the figures live elsewhere, set them to flow in automatically.",
    href: "/services/microsoft-powerpoint",
    linkText: "PowerPoint specialists",
  },
  {
    id: "excel",
    area: "excel",
    platform: "Excel",
    title: "The pricing sheet nobody can trust",
    problem:
      "A price list or quote workbook has been copied for each job, and now several versions are in circulation with slightly different formulas.",
    fix: "We trace what each version does, merge them into one tidy workbook with protected formulas and write a short guide so the next change is safe.",
    href: "/services/microsoft-excel/custom-excel-development",
    linkText: "Excel workbook repair and development",
  },
  {
    id: "access",
    area: "access",
    theme: "darkTile",
    platform: "Access",
    title: "Reports that print differently on every PC",
    problem:
      "A trusted Access database starts showing misaligned reports, forms that crash after an update or slowdowns once more people use it.",
    fix: "We repair the damage, tune the queries and layouts, and tell you plainly whether Access is still the right home or whether it is time to move the data.",
    href: "/services/microsoft-access/is-access-right-for-your-company",
    linkText: "Is Access right for your company?",
  },
  {
    id: "power-platform",
    area: "power",
    platform: "Power Apps & Power Automate",
    title: "An app or flow that stopped doing its job",
    problem:
      "A form-to-email flow sends customers duplicate messages, or an app that worked in the office is awkward on a phone.",
    fix: "We read the run history, find the step that misfires, correct it and tidy the design so the next person can follow it.",
    href: "/services/business-process-automation",
    linkText: "Business process automation",
  },
  {
    id: "power-bi",
    area: "bi",
    theme: "accentTile",
    platform: "Power BI",
    title: "A dashboard nobody waits for",
    problem:
      "A report takes minutes to open, so people drift back to the spreadsheet it was meant to replace.",
    fix: "We slim the data model, simplify the measures and rebuild the slow pages, then check the figures against your source.",
    href: "/services/microsoft-power-platform/power-bi-data-integration",
    linkText: "Power BI data integration",
  },
  {
    id: "microsoft-365",
    area: "m365",
    platform: "SharePoint, Teams & OneDrive",
    title: "A Team for every client and no way to find anything",
    problem:
      "Channels multiply, files sit in personal OneDrive folders and new starters cannot tell where the current version lives.",
    fix: "We map what exists, agree a simple structure, move the files across and set permissions that follow the work.",
    href: "/services/microsoft-office-365",
    linkText: "Microsoft 365 solutions",
  },
  {
    id: "copilot",
    area: "copilot",
    platform: "Copilot & AI",
    title: "Copilot that ignores your house style",
    problem:
      "Licences are bought, drafts come out generic, and a home-made AI automation starts misfiring with nobody sure how it was built.",
    fix: "We prepare templates Copilot can follow, tune the prompts and settings, and repair or document AI-built automations so they can be maintained.",
    href: "/services/microsoft-word/ai-ready-word-templates",
    linkText: "AI-ready Word templates",
  },
];

const Arrow = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 14 14"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M3 7h8M7 3l4 4-4 4"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Tile class list: base + grid area + optional theme
const tileClass = (item) =>
  [styles.tile, styles[item.area], item.theme && styles[item.theme]]
    .filter(Boolean)
    .join(" ");

const CentralCoastSupportFixes = () => (
  <section className={styles.section}>
    <div className={styles.inner}>
      <div className={styles.header}>
        <p className={styles.eyebrow}>Common Faults</p>
        <h2 className={styles.heading}>
          Typical problems,{" "}
          <span className={styles.accent}>plainly fixed.</span>
        </h2>
        <p className={styles.lead}>
          Many Coast owners come from larger Sydney employers, where documents
          looked consistent without anyone thinking about it. In a smaller
          business that consistency has to be set up on purpose. These are the
          faults we are most often asked to repair across the Microsoft stack,
          and if the fix turns out to be a move to newer software, we handle{" "}
          <Link href="/services/upgrades-and-migration">
            upgrades and migration
          </Link>{" "}
          too.
        </p>
      </div>

      <div className={styles.grid}>
        {fixes.map((item) => (
          <article key={item.id} className={tileClass(item)}>
            {/* Decorative illustration, sits behind the text */}
            <div className={styles.art}>
              {React.createElement(tileArt[item.id])}
            </div>

            <p className={styles.platform}>{item.platform}</p>
            <h3 className={styles.title}>{item.title}</h3>
            <p className={styles.text}>
              <strong>The problem: </strong>
              {item.problem}
            </p>
            <p className={styles.text}>
              <strong>What we do: </strong>
              {item.fix}
            </p>
            <Link href={item.href} className={styles.link}>
              {item.linkText}
              <Arrow />
            </Link>
          </article>
        ))}

        {/* Call-to-action tile */}
        <article className={`${styles.tile} ${styles.cta} ${styles.darkTile}`}>
          <div className={styles.art}>{React.createElement(tileArt.ask)}</div>
          <p className={styles.platform}>Not on the list?</p>
          <h3 className={styles.title}>Something else is going wrong?</h3>
          <p className={styles.text}>
            Tell us what is happening, and we will say whether it is a quick
            repair, a training job or a project.
          </p>
          <div className={styles.ctaBtn}>
            <a href="#contact" className="btn">
              Talk to a specialist
            </a>
          </div>
        </article>
      </div>
    </div>
  </section>
);

export default CentralCoastSupportFixes;
