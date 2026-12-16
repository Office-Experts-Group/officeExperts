// app/services/microsoft-word/document-rebranding-services/(components)/DocumentRebrandingHeroMobile.jsx
// Phone version of the Document Rebranding hero illustration (under 767 px).
// Server component: no JavaScript is shipped and there are no images to load.
// Timing lives in styles/documentRebrandingHeroMobile.module.scss (one 24 s loop,
// 8 s per beat, in step with the three captions).
//
// Story: three pages that should share one brand sit in a messy fan, and red
// problem labels are added one at a time -> a paint roller rolls the new brand
// down each page in turn (the on-brand page is revealed under the roller) ->
// the pages square up into a neat stack while the deliverables stamp on beside
// them -> the brand rolls back up (rewind) for a seamless loop.

// Stage, page and animation styles
import styles from "@/styles/documentRebrandingHeroMobile.module.scss";

// One page face: header band with the logo lockup, title and placeholder lines.
// `look` picks what's wrong with it, or "fixed" for the on-brand version.
const PageFace = ({ title, look }) => (
  <div className={`${styles.face} ${styles[look]}`}>
    <span className={styles.band}>
      <span className={styles.mark} />
      <span className={styles.name}>
        Harbour
        <br />
        Group
      </span>
    </span>
    <span className={styles.title}>{title}</span>
    <span className={styles.rule} />
    <span className={styles.lines} />
    <span className={styles.footer} />
  </div>
);

const DocumentRebrandingHeroMobile = () => {
  // Each page and the way its off-brand version is wrong
  const pages = [
    { title: "Client letter", look: "oldLogo" },
    { title: "Annual report", look: "stretched" },
    { title: "Proposal", look: "wrongBlue" },
  ];
  // Problem labels, added one at a time (top left, top right, bottom left, bottom right)
  const problems = ["Old logo", "Wrong blue", "Wrong font", "Which version?"];
  // What we deliver, stamped on in the last beat
  const deliverables = ["Brand templates", "Style sets", "Bulk conversion"];

  return (
    // Decorative: the captions beside it carry the meaning
    <div className={styles.phone} aria-hidden="true">
      <div className={styles.deck}>
        {pages.map((page) => (
          <div key={page.title} className={styles.page}>
            {/* Off-brand version underneath */}
            <PageFace title={page.title} look={page.look} />
            {/* On-brand version, revealed by a window sliding down over it */}
            <div className={styles.wipe}>
              <div className={styles.reveal}>
                <PageFace title={page.title} look="fixed" />
              </div>
            </div>
            {/* The roller rides the bottom edge of the reveal */}
            <span className={styles.track}>
              <span className={styles.roller} />
            </span>
          </div>
        ))}
      </div>

      {problems.map((problem) => (
        <span key={problem} className={styles.chip}>
          {problem}
        </span>
      ))}

      <div className={styles.labels}>
        {deliverables.map((deliverable) => (
          <span key={deliverable} className={styles.label}>
            {deliverable}
          </span>
        ))}
      </div>
    </div>
  );
};

export default DocumentRebrandingHeroMobile;
