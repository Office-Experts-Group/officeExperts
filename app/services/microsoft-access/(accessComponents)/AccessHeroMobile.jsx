// /app/services/microsoft-access/(components)/AccessHeroMobile.jsx
// Phone version of the Access hub hero illustration. Instead of the 3D lift,
// the story plays out on one small board: an old Jobs.mdb file fills towards
// its size limit and gathers problems, rolls over to .accdb when upgraded,
// then its tables slide out to Azure SQL while the file size counts down.
// A secure link, Entra ID sign-in and Excel, Power BI and Teams wire in, a
// nightly backup ticks over, and everything rewinds to the first frame.
//
// Server component: no JavaScript is shipped and there are no images to load.
// Timing lives in styles/accessHeroMobile.module.scss (one 25 second loop that
// the captions in AccessHero.jsx share). Renders as a fragment: the board sits
// in the hero's stage area and the pause toggle at the end of the CTA row.

// Board, glyph and animation styles
import styles from "@/styles/accessHeroMobile.module.scss";

// Stroke glyphs on a 16-unit box (no icon fonts or images)
const glyphs = {
  link: "M6.5 9.5l3-3M5 7.5L3.5 9a2.5 2.5 0 0 0 3.5 3.5L8.5 11M11 8.5L12.5 7A2.5 2.5 0 0 0 9 3.5L7.5 5",
  lock: "M4 7.5h8v6H4zM5.75 7.5V5.25a2.25 2.25 0 0 1 4.5 0V7.5",
  person: "M6 6.5a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5zM1.75 13.5c.5-2.4 2.1-3.75 4.25-3.75s3.75 1.35 4.25 3.75M10.5 8l1.6 1.6 3-3.2",
  server: "M2.5 3.5c0-1.1 2.5-2 5.5-2s5.5.9 5.5 2-2.5 2-5.5 2-5.5-.9-5.5-2zM2.5 3.5v9c0 1.1 2.5 2 5.5 2s5.5-.9 5.5-2v-9M2.5 8c0 1.1 2.5 2 5.5 2s5.5-.9 5.5-2",
  tick: "M3 8.5l3 3 7-7",
};

const Glyph = ({ name, size = 14 }) => (
  <svg
    viewBox="0 0 16 16"
    width={size}
    height={size}
    className={styles.glyph}
    focusable="false"
  >
    <path d={glyphs[name]} />
  </svg>
);

const AccessHeroMobile = () => {
  // Where the data ends up (beat 4). Lines in the SVG below run to each one.
  const apps = ["Excel", "Power BI", "Teams"];

  return (
    <>
      {/* Decorative: the captions beside it carry the meaning */}
      <div className={styles.scene} aria-hidden="true">
        <div className={styles.board}>
          {/* Lines drawn on with stroke-dashoffset: the linked-table connection,
              then one line from the server to each app */}
          <svg viewBox="0 0 288 264" className={styles.wires} focusable="false">
            <path d="M132 123H172" pathLength="1" className={styles.link} />
            <path d="M230 180V204H40V216" pathLength="1" className={styles.wire} />
            <path d="M230 180V204H134V216" pathLength="1" className={styles.wire} />
            <path d="M230 180V216" pathLength="1" className={styles.wire} />
          </svg>

          {/* The Access file: front end on top, tables underneath */}
          <div className={styles.card}>
            <div className={styles.head}>
              <span className={styles.badge}>
                A<span className={styles.badgeOn}>A</span>
              </span>
              <span className={styles.name}>
                Jobs
                <span className={styles.ext}>
                  <span className={styles.extOld}>.mdb</span>
                  <span className={styles.extNew}>.accdb</span>
                </span>
              </span>
            </div>

            <div className={styles.forms}>
              Forms
              <span className={styles.bar} />
              <span className={styles.bar} />
            </div>

            {/* The tables slide out to the server; linked tables take their place */}
            <div className={styles.slot}>
              <div className={styles.tables}>
                Tables
                <span className={styles.bar} />
                <span className={styles.bar} />
              </div>
              <div className={styles.linked}>
                <Glyph name="link" />
                Linked tables
              </div>
            </div>

            {/* File size: the percentage is a CSS counter that counts up, then down */}
            <div className={styles.meter}>
              <span className={styles.sizeRow}>
                File size
                <span className={styles.size} />
              </span>
              <span className={styles.track}>
                <span className={styles.fill} />
                <span className={styles.fillOk} />
              </span>
            </div>
          </div>

          {/* Problems, added one by one. The VBA chip rolls over when upgraded. */}
          <div className={styles.chips}>
            <span className={styles.chip}>
              <span className={styles.face}>2 GB limit</span>
            </span>
            <span className={styles.chip}>
              <span className={`${styles.face} ${styles.faceOld}`}>32-bit VBA</span>
              <span className={`${styles.face} ${styles.faceNew}`}>64-bit VBA</span>
            </span>
            <span className={styles.chip}>
              <span className={styles.face}>USB backups</span>
            </span>
          </div>

          {/* Azure SQL back end, with its glow and backup tick for the last beat */}
          <span className={styles.glow} />
          <div className={styles.server}>
            <Glyph name="server" size={26} />
            <span className={styles.serverName}>Azure SQL</span>
            or SQL Server
            <span className={styles.backup}>
              <Glyph name="tick" />
              Backed up
            </span>
          </div>

          {/* Secure connection */}
          <span className={styles.lock}>
            <Glyph name="lock" />
          </span>
          <span className={styles.entra}>
            <Glyph name="person" />
            Entra ID + MFA
          </span>

          <div>
            {apps.map((app) => (
              <span key={app} className={styles.app}>
                {app}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Pause without JavaScript (WCAG 2.2.2): CSS reads the checked state */}
      <label className={styles.toggle}>
        <input type="checkbox" className={styles.pause} />
        <span className={styles.hidden}>Pause animation</span>
      </label>
    </>
  );
};

export default AccessHeroMobile;
