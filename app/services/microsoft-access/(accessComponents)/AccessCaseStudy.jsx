// /app/services/microsoft-access/(components)/AccessCaseStudy.jsx
// One major Access case study told in full, built from caseStudies.js with the
// shared CaseStudyFeature panel. Server component.

import styles from "@/styles/accessCaseStudy.module.scss";
import CaseStudyFeature from "@/components/CaseStudyFeature";
import { getCaseStudyBySlug } from "@/app/case-studies/caseStudies";

const ACCESS_FEATURE_SLUG = "film-crew-booking-system-access-nextjs-rebuild";

const AccessCaseStudy = () => {
  const study = getCaseStudyBySlug(ACCESS_FEATURE_SLUG);
  if (!study) return null;

  return (
    <section
      id="access-case-study"
      className={styles.accessCaseStudy}
      aria-labelledby="access-case-study-heading"
    >
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Case study</p>
          <h2 id="access-case-study-heading" className={styles.heading}>
            From a locked-up Access 2000 file{" "}
            <span className={styles.accent}>to the cloud</span>
          </h2>
          <p className={styles.intro}>
            A crew booking business ran everything on an Access database that
            only worked inside a virtual machine. We moved the data to Azure
            SQL, rebuilt the front end and connected their website straight to
            it.
          </p>
        </header>

        <CaseStudyFeature
          study={study}
          tone="dark"
          imageAlt="The rebuilt crew booking system"
        />
      </div>
    </section>
  );
};

export default AccessCaseStudy;
