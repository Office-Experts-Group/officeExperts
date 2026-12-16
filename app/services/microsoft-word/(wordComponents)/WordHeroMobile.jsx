// app/services/microsoft-word/(components)/WordHeroMobile.jsx
// Phone version of the Word hub hero (under 767 px), shown in place of the
// three.js scene. Paper on a dark desk, told in five beats that match the
// captions in WordHero.jsx:
//   0  a messy quote with two stray copies fanned behind it (different logos,
//      a serif title, a spelling error, terms pasted from an old quote)
//   1  the copies merge into the page and an ink wipe runs down it, turning it
//      into the master template while Word style names appear beside each line
//   2  the fill-in fields type themselves and a Quick Parts block docks
//   3  identical copies are dealt from the master to the team
//   4  the copies swap for existing PDF and InDesign files, then the ink rolls
//      back up to the messy copy and the cycle starts again
// Server component: no JavaScript is shipped and there are no images. Timing
// lives in styles/wordHeroMobile.module.scss (one 32 second loop).

// Phone stage, paper, keyframes and the pause toggle
import styles from "@/styles/wordHeroMobile.module.scss";

const WordHeroMobile = () => {
  // Label above the page, one per beat, in the same order as the captions
  const labels = [
    "3 copies, 3 logos",
    "Brand styles",
    "Fill-in form",
    "Global template",
    "Rebrand and convert",
  ];

  // Sheets fanned behind the page: a stray copy (beat 0), a team member's
  // quote made from the master (beat 3), an existing file to convert (beat 4)
  const sheets = [
    { side: "left", version: "v2.docx", team: "Sam ✓", source: "PDF" },
    { side: "right", version: "v3 FINAL", team: "Priya ✓", source: "InDesign" },
  ];

  // Fill-in fields on the master; each value types itself in beat 2
  const fields = [
    { label: "Client", value: "Harbour Cafe" },
    { label: "Total", value: "$4,850.00" },
  ];

  // Word style names shown in the style area as the ink passes each line
  const styleNames = ["Header", "Title", "Normal"];

  return (
    <div className={styles.phone}>
      {/* Decorative: the captions in WordHero.jsx carry the meaning */}
      <div className={styles.scene} aria-hidden="true">
        <span className={styles.alert} />
        <span className={styles.glow} />

        <div className={styles.desk}>
          <div className={styles.labels}>
            {labels.map((label, index) => (
              <span
                key={label}
                className={styles.label}
                style={{ "--i": index }}
              >
                {label}
              </span>
            ))}
          </div>

          {sheets.map((sheet) => (
            <div
              key={sheet.side}
              className={`${styles.sheet} ${styles[sheet.side]}`}
            >
              <span className={styles.marks}>
                <span className={styles.oldMark} />
                <span className={styles.newMark} />
              </span>
              <span className={styles.lines} />
              <span className={styles.tags}>
                <span className={styles.version}>{sheet.version}</span>
                <span className={styles.team}>{sheet.team}</span>
                <span className={styles.source}>{sheet.source}</span>
              </span>
            </div>
          ))}

          <div className={styles.page}>
            {/* The messy copy: wrong logo, wrong font, a typo, pasted terms */}
            <div className={styles.layer}>
              <span className={styles.strip}>Quote v4 (copy).docx</span>
              <div className={styles.body}>
                <span className={`${styles.logo} ${styles.oldLogo}`}>
                  <span className={styles.mark} />
                  your brand
                </span>
                <span className={styles.titleOld}>Quotation</span>
                <span className={styles.field}>
                  Client: <span className={styles.typo}>harbor</span> cafe
                </span>
                <span className={styles.field}>Total: 4850</span>
                <span className={styles.termsOld}>
                  Old terms (copied)
                  <span className={styles.bar} />
                  <span className={styles.bar} />
                </span>
              </div>
            </div>

            {/* The master template, revealed top to bottom by the ink wipe */}
            <div className={styles.wipe}>
              <div className={`${styles.layer} ${styles.branded}`}>
                <span className={styles.strip}>Master template.dotx</span>
                <div className={styles.body}>
                  <span className={styles.logo}>
                    <span className={styles.mark} />
                    YOUR BRAND
                  </span>
                  <span className={styles.rule} />
                  <span className={styles.title}>Quotation</span>
                  {fields.map((field) => (
                    <span key={field.label} className={styles.field}>
                      <span className={styles.fieldLabel}>{field.label}</span>
                      <span className={styles.value}>
                        {field.value}
                        <span className={styles.cover} />
                      </span>
                    </span>
                  ))}
                  <span className={styles.bar} />
                  <span className={styles.terms}>Terms</span>
                </div>
              </div>
              <span className={styles.ink} />
            </div>

            {/* Style area: Word's style names beside the lines they format */}
            <div className={styles.styleArea}>
              {styleNames.map((name) => (
                <span key={name} className={styles.styleTag}>
                  {name}
                </span>
              ))}
            </div>

            {/* Quick Parts block that slides in and docks over "Terms" */}
            <div className={styles.block}>
              <span className={styles.pill}>Quick Parts</span>
              <span className={styles.blockHead}>Payment terms</span>
              <span className={styles.bar} />
              <span className={styles.bar} />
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

export default WordHeroMobile;
