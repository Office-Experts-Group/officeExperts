// app/services/microsoft-word/template-health-check/(components)/ExtendTemplateLife.jsx
// "Extend the life of your templates": the closing call to action before the
// FAQs, with a chart of a template's health declining over the years, then
// recovering and holding after a health check.

// Internal link to upgrades and migration
import Link from "next/link";
// Section, copy and chart styles
import styles from "@/styles/extendTemplateLife.module.scss";
// Health over time: decline, health check, maintained
import TemplateLifeSvg from "../(svgs)/TemplateLifeSvg";
// Arrow for the secondary text link
import ArrowSvg from "../(svgs)/ArrowSvg";

const ExtendTemplateLife = () => (
  <section className={styles.section} aria-labelledby="template-life-title">
    <div className={styles.inner}>
      <div className={styles.copy}>
        <p className={styles.eyebrow}>Extend the life of your templates</p>
        <h2 id="template-life-title" className={styles.title}>
          Templates that keep <span className={styles.accent}>working for years</span>
        </h2>
        <p className={styles.text}>
          A well-maintained template suite saves time, improves document consistency and reduces the frustration that
          comes with formatting issues.
        </p>
        <p className={styles.text}>
          Our Template Review &amp; Health Check gives you a clearer understanding of the condition of your existing
          templates and a practical pathway to improving them. Still on older .dot templates? Our{" "}
          <Link href="/services/upgrades-and-migration">upgrades and migration</Link> team can bring them up to date.
        </p>
        <div className={styles.actions}>
          <a href="#contact" className="btn">
            Discuss a template review
          </a>
          <a href="#template-checker" className={styles.link}>
            Check a template free <ArrowSvg />
          </a>
        </div>
      </div>

      <figure className={styles.chart}>
        <TemplateLifeSvg className={styles.art} />
        <figcaption className={styles.legend}>
          <span data-key="decline">Clutter creeping in</span>
          <span data-key="check">Health check</span>
          <span data-key="fix">Maintained</span>
        </figcaption>
      </figure>
    </div>
  </section>
);

export default ExtendTemplateLife;
