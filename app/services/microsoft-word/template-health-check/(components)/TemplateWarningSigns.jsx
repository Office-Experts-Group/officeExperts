// app/services/microsoft-word/template-health-check/(components)/TemplateWarningSigns.jsx
// "Do your templates need a health check?" Server wrapper with the heading,
// intro and an illustration of a template showing typical symptoms. The
// interactive checklist of warning signs is the client half (SignsChecklist).

// Section layout, copy and illustration colours
import styles from "@/styles/templateWarningSigns.module.scss";
// Client half: tickable warning signs with a live summary and CTAs
import SignsChecklist from "./SignsChecklist";
// A Word page with broken numbering, stray fonts and issue chips
import TemplateSymptomsSvg from "../(svgs)/TemplateSymptomsSvg";

const TemplateWarningSigns = () => (
  <section className={styles.section} aria-labelledby="warning-signs-title">
    <div className={styles.inner}>
      <div className={styles.copy}>
        <p className={styles.eyebrow}>Signs it&rsquo;s time</p>
        <h2 id="warning-signs-title" className={styles.title}>
          Do your templates need <span className={styles.accent}>a health check?</span>
        </h2>
        <p className={styles.lede}>
          Templates rarely break all at once. Problems creep in as they&rsquo;re patched, copied and passed between
          people. Tick the signs that sound familiar.
        </p>
        <TemplateSymptomsSvg className={styles.art} />
      </div>

      <SignsChecklist />
    </div>
  </section>
);

export default TemplateWarningSigns;
