// app/(components)/HomeHeroMobile.jsx
// Phone version of the home hero illustration: the same five-beat story as the
// 3D scene, built as a CSS 3D stage (perspective, a tilted platform and cards
// standing on it) instead of WebGL.
// Server component: no JavaScript is shipped and there are no images to load.
// Timing lives in styles/homeHeroMobile.module.scss (one 25 second loop).
//
// Story: four apps float broken and askew -> each flips to its fixed side and
// lands in formation -> data packets loop between them while a Power BI chart
// rises -> an AI agent hub appears and wires up every app -> the camera eases
// round and the "since 2000" badge shows.

// Stage, card and animation styles
import styles from "@/styles/homeHeroMobile.module.scss";

const HomeHeroMobile = () => {
  // One card per platform: what's wrong, then what it looks like fixed
  const cards = [
    { mark: "X", name: "Excel", problem: "#REF! errors", fixed: "Formulas fixed" },
    { mark: "W", name: "Word", problem: "No templates", fixed: "Templated" },
    { mark: "A", name: "Access", problem: "Keeps crashing", fixed: "Stable" },
    { mark: "P", name: "Power Apps", problem: "Old field data", fixed: "Synced live" },
  ];

  return (
    <div className={styles.phone}>
      {/* Decorative: the captions beside it carry the meaning */}
      <div className={styles.scene} aria-hidden="true">
        <div className={styles.camera}>
          <div className={styles.floor}>
            {/* Flat layers painted on the platform */}
            <span className={styles.grid} />
            <span className={styles.glow} />
            <span className={styles.track} />
            {[0, 1, 2, 3].map((spoke) => (
              <span key={`spoke-${spoke}`} className={styles.spoke}>
                <span className={styles.pulse} />
              </span>
            ))}
            {[0, 1].map((ring) => (
              <span key={`ring-${ring}`} className={styles.ring} />
            ))}
            {[0, 1, 2].map((packet) => (
              <span key={`packet-${packet}`} className={styles.packet} />
            ))}

            {/* Centre of the platform: the chart, then the AI agent hub */}
            <div className={styles.centre}>
              <div className={styles.stand}>
                <div className={styles.chart}>
                  <span className={styles.bars}>
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
                  </span>
                  Live Power BI
                </div>
                <div className={styles.hub}>
                  <span className={styles.spark} />
                  AI agent
                </div>
              </div>
            </div>

            {/* The four apps: each slot moves, its stand lifts and its card flips */}
            <div className={styles.tiles}>
              {cards.map((card) => (
                <div key={card.name} className={styles.slot}>
                  <span className={styles.shadow} />
                  <span className={styles.ripple} />
                  <div className={styles.stand}>
                    <div className={styles.tile}>
                      <div className={styles.front}>
                        <span className={styles.app}>
                          <span className={styles.mark}>{card.mark}</span>
                          {card.name}
                        </span>
                        <span className={styles.issue}>
                          <span className={styles.dot} />
                          {card.problem}
                        </span>
                      </div>
                      <div className={styles.back}>
                        <span className={styles.app}>
                          <span className={styles.mark}>{card.mark}</span>
                          {card.name}
                        </span>
                        <span className={styles.ok}>{card.fixed}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Flat label over the stage for the last beat */}
        <span className={styles.badge}>Since 2000 · 25+ experts</span>
      </div>

      {/* Pause without JavaScript (WCAG 2.2.2): CSS reads the checked state */}
      <label className={styles.toggle}>
        <input type="checkbox" className={styles.pause} />
        <span className={styles.hidden}>Pause animation</span>
      </label>
    </div>
  );
};

export default HomeHeroMobile;
