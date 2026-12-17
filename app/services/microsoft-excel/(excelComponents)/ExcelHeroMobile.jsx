// app/services/microsoft-excel/(excelComponents)/ExcelHeroMobile.jsx
// Phone version of the Excel hub hero: one paper workbook on the dark stage.
// Emailed copies pile up behind a broken .xls, the #REF! cells roll to real
// values as it becomes an .xlsx, the copies merge into one shared workbook,
// Azure SQL feeds its data bars, a sensitivity label stamps on, and "25+
// years" counts up. Then the finished workbook slides off and a fresh broken
// one slides in. The formula bar types each beat's deliverable as it goes.
// Server component: no JavaScript is shipped and there are no images to load.
// Timing lives in styles/excelHeroMobile.module.scss (one 30 second loop).

// Stage, workbook and animation styles
import styles from "@/styles/excelHeroMobile.module.scss";

const ExcelHeroMobile = () => {
  // Workbook rows: value, whether it starts as #REF!, and data bar length (0–1)
  const rows = [
    { name: "Harbour Cafe", value: "$12,480", bar: 0.45 },
    { name: "Ridge Builders", value: "$48,250", broken: true, bar: 0.9 },
    { name: "Bay Freight", value: "$9,760", bar: 0.3 },
    { name: "Total", value: "$70,490", broken: true },
  ];

  // Formula bar, one line per beat (same order as the captions in ExcelHero)
  const formulas = [
    "Microsoft 365 · 64-bit",
    "OneDrive · SharePoint",
    "Power Query · Azure SQL",
    "Entra ID sign-in",
  ];

  return (
    <div className={styles.phone}>
      {/* Decorative: the captions carry the meaning */}
      <div className={styles.stage} aria-hidden="true">
        <div className={styles.scene}>
          {/* Azure SQL sits under the workbook, so its pulses slip in behind */}
          <div className={styles.db}>
            <span className={styles.dbIcon}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <ellipse cx="12" cy="5.5" rx="7" ry="2.75" />
                <path d="M5 5.5v13c0 1.5 3.1 2.75 7 2.75s7-1.25 7-2.75v-13M5 12c0 1.5 3.1 2.75 7 2.75s7-1.25 7-2.75" />
              </svg>
              <span className={styles.pulse} />
              <span className={`${styles.pulse} ${styles.pulseB}`} />
            </span>
            Azure SQL
          </div>

          <div className={styles.book}>
            {/* Emailed copies peeking out behind the sheet */}
            <span className={`${styles.copy} ${styles.copyA}`}>Budget_v2.xls</span>
            <span className={`${styles.copy} ${styles.copyB}`}>Budget (3).xls</span>

            <div className={styles.sheet}>
              <div className={styles.titleBar}>
                <svg className={styles.glyph} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                  <path d="M4 4h16v16H4zM4 10h16M4 15h16M10 4v16" />
                </svg>
                <span className={styles.nameSlot}>
                  <span className={styles.nameRoll}>
                    <span>Budget_FINAL_v3.xls</span>
                    <span>Budget.xlsx</span>
                  </span>
                </span>
                <span className={styles.badges}>
                  <svg className={styles.cloud} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                    <path d="M7.5 18.5h9.5a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.4 3.3 3.3 0 0 0 .7 6.6z" />
                  </svg>
                  <span className={styles.label}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                      <rect x="5" y="11" width="14" height="9" rx="2" />
                      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                    </svg>
                    Confidential
                  </span>
                </span>
              </div>

              {/* Rolls to the next line each beat; the cover types it in */}
              <div className={styles.fxBar}>
                <span className={styles.fx}>fx</span>
                <span className={styles.fxSlot}>
                  <span className={styles.fxRoll}>
                    <span className={styles.fxError}>=[Budget_v2.xls]Q1!B4</span>
                    {formulas.map((formula) => (
                      <span key={formula}>{formula}</span>
                    ))}
                    <span className={styles.fxAccent}>Since 2000</span>
                  </span>
                  <span className={styles.cover} />
                </span>
              </div>

              <div className={styles.grid}>
                {rows.map((row) => (
                  <div key={row.name} className={styles.row}>
                    <span className={styles.cell}>{row.name}</span>
                    <span className={`${styles.cell} ${styles.num}`}>
                      {row.broken ? (
                        <span className={styles.fixSlot}>
                          <span className={styles.fixRoll}>
                            <span className={styles.ref}>#REF!</span>
                            <span>{row.value}</span>
                          </span>
                        </span>
                      ) : (
                        row.value
                      )}
                    </span>
                    <span className={styles.cell}>
                      {row.bar && <span className={styles.bar} style={{ "--w": row.bar }} />}
                    </span>
                  </div>
                ))}

                {/* Co-authors editing the one live copy */}
                <span className={styles.avatar}>
                  <span className={styles.initials}>JL</span>
                </span>
                <span className={`${styles.avatar} ${styles.avatarB}`}>
                  <span className={styles.initials}>MK</span>
                </span>

                <span className={styles.panel}>
                  <span className={styles.count} />
                  years of Excel work
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pause without JavaScript (WCAG 2.2.2): CSS reads the checked state */}
      <label className={styles.toggle}>
        <input type="checkbox" className={styles.pause} />
        <span className={styles.hidden}>Pause animation</span>
      </label>
    </div>
  );
};

export default ExcelHeroMobile;
