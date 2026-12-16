// app/services/microsoft-word/corporate-global-template-solution/(components)/GlobalTemplateHeroMobile.jsx
// Phone version of the Corporate Global Template hero illustration (under 767 px).
// Server component: no JavaScript is shipped and there are no images to load.
// Timing lives in styles/globalTemplateHeroMobile.module.scss (one 32 s loop,
// 6.4 s per beat, in step with the five captions).
//
// Story: one Ridge Group report page full of pasted mess, with an "inspector"
// column beside it. A red problem label is added beside each region, one at a
// time -> region by region (headings, pasted text, table) the mess slides off
// and the on-brand version clicks in from the template side, while its label
// turns into the template feature that fixed it -> the header band takes on
// each entity's colour theme as their master templates are listed -> the
// finished page slides off and a new messy one slides in.

// Stage, page and animation styles
import styles from "@/styles/globalTemplateHeroMobile.module.scss";

const GlobalTemplateHeroMobile = ({ children }) => {
  // One row per page region: the problem, then the template feature that fixes it
  const fixes = [
    { problem: "Old styles", feature: "Heading styles" },
    { problem: "Foreign fonts", feature: "Paste control" },
    { problem: "Unstyled table", feature: "Table styles" },
  ];
  // Entities that each get a master template (and a colour theme) on the shared base
  const entities = ["Ridge Build", "Ridge Health", "Ridge Care"];

  return (
    <div className={styles.wrap}>
      {/* Decorative: the captions carry the meaning */}
      <div className={styles.phone} aria-hidden="true">
        <div className={styles.page}>
          {/* Head: logo, title and Heading 1 */}
          <div className={`${styles.region} ${styles.head}`}>
            <div className={`${styles.layer} ${styles.broken}`}>
              <span className={styles.oldLogo}>OLD LOGO</span>
              <span className={styles.pastedTitle}>Annual report</span>
              <span className={styles.pastedHeading}>1. YEAR IN REVIEW</span>
            </div>
            <div className={`${styles.layer} ${styles.fixed}`}>
              <span className={styles.band}>
                RIDGE GROUP
                {/* Each entity's colour theme, shown in the last beat */}
                {entities.map((entity) => (
                  <span key={entity} className={styles.theme}>
                    {entity}
                  </span>
                ))}
              </span>
              <span className={styles.title}>Annual Report</span>
              <span className={styles.heading}>1. Year in review</span>
            </div>
          </div>

          {/* Body: pasted lines in five different formats, then Normal style */}
          <div className={`${styles.region} ${styles.body}`}>
            <div className={`${styles.layer} ${styles.broken}`}>
              {[0, 1, 2, 3, 4].map((line) => (
                <span key={line} className={styles.pasted} />
              ))}
            </div>
            <div className={`${styles.layer} ${styles.fixed}`}>
              <span className={styles.lines} />
            </div>
          </div>

          {/* Table: unstyled and misaligned, then the default table style */}
          <div className={`${styles.region} ${styles.tableRegion}`}>
            <div className={`${styles.layer} ${styles.broken}`}>
              <span className={styles.pastedLabel}>entity results:</span>
              <span className={styles.messyTable}>
                {[0, 1, 2, 3].map((row) => (
                  <span key={row} />
                ))}
              </span>
            </div>
            <div className={`${styles.layer} ${styles.fixed}`}>
              <span className={styles.tableLabel}>Entity results</span>
              <span className={styles.table}>
                {[0, 1, 2, 3].map((row) => (
                  <span key={row} />
                ))}
              </span>
            </div>
          </div>
        </div>

        {/* Inspector column: problem labels, then the features that fixed them */}
        <div className={styles.side}>
          {fixes.map((fix) => (
            <div key={fix.feature} className={styles.slot}>
              <span className={styles.chip}>{fix.problem}</span>
              <span className={styles.tag}>{fix.feature}</span>
            </div>
          ))}
          <div className={styles.entities}>
            <span className={styles.masters}>Entity masters</span>
            {entities.map((entity) => (
              <span key={entity} className={styles.pill}>
                {entity}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Optional link under the stage, such as the video tutorial */}
      {children ? <div className={styles.demoRow}>{children}</div> : null}
    </div>
  );
};

export default GlobalTemplateHeroMobile;
