// app/services/microsoft-word/template-health-check/(components)/DocumentPolish.jsx

// Section, copy and illustration colours
import styles from "@/styles/documentPolish.module.scss";
// A page split down the middle: messy before, polished after
import DocumentPolishSvg from "../(svgs)/DocumentPolishSvg";
// Arrow for the secondary text link
import ArrowSvg from "../(svgs)/ArrowSvg";

const fixes = [
  "Inconsistent formatting",
  "Numbering issues",
  "Awkward page layouts",
  "A professional tidy-up",
];

const DocumentPolish = () => (
  <section className={styles.section} aria-labelledby="document-polish-title">
    <div className={styles.inner}>
      <DocumentPolishSvg className={styles.art} />

      <div className={styles.copy}>
        <p className={styles.eyebrow}>It isn&rsquo;t just templates</p>
        <h2 id="document-polish-title" className={styles.title}>
          Need a document{" "}
          <span className={styles.accent}>polished before submission?</span>
        </h2>
        <p className={styles.text}>
          If you have an important report, tender, proposal or other business
          document that needs some attention before it goes out, we can review
          it and clean it up so it&rsquo;s polished, consistent and ready to go.
        </p>
        <ul className={styles.fixes} aria-label="What we fix">
          {fixes.map((fix) => (
            <li key={fix}>{fix}</li>
          ))}
        </ul>
        <p className={styles.text}>
          From a quick formatting refresh to a more extensive document overhaul,
          we&rsquo;ll make sure it makes the right impression.
        </p>
        <div className={styles.actions}>
          <a href="#contact" className={`btn ${styles.cta}`}>
            Get a document polished
          </a>
          <a href="#template-checker" className={styles.link}>
            Check a document or PDF free <ArrowSvg />
          </a>
        </div>
      </div>
    </div>
  </section>
);

export default DocumentPolish;
