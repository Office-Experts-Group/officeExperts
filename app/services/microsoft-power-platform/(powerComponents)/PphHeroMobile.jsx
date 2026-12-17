// /app/services/microsoft-power-platform/(components)/PphHeroMobile.jsx
// Phone version (under 767 px) of the Power Platform hub hero illustration, shown in
// place of the three.js scene, which phones never download. One job card (a leaking
// valve at the Penrith depot) sits at the bottom of the stage the whole time, and
// each tab's act plays above it, then stamps the job's new status onto the card:
//   Act 1 (Build apps)     a Power Apps form is filled in on site and saved   → New
//   Act 2 (Automate work)  a flow checks the photo with AI, gets approval and
//                          sends the work order to the on-call tech         → Approved
//   Act 3 (See results)    Power BI counts the job in, and the customer sees
//                          it booked on a Power Pages portal                → Booked
//
// Server component: no JavaScript of its own and no images. PphHeroScene renders it
// inside the visual and sets data-act and data-playing on the hero root; the
// stylesheet plays the matching act from those attributes. Act lengths live in
// styles/pphHeroMobile.module.scss (--len-0 to --len-2).

// Stage, act and animation styles
import styles from "@/styles/pphHeroMobile.module.scss";

// Tick drawn as a stroke path (no icon font or image)
const Tick = () => (
  <svg viewBox="0 0 24 24" className={styles.tick}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

const PphHeroMobile = () => {
  // Act 1: what the site worker types into the app
  const fields = [
    { label: "Site", value: "Penrith depot" },
    { label: "Issue", value: "Leaking valve" },
  ];

  // Act 2: each step of the flow and what it produces
  const steps = [
    { title: "AI checks the photo", result: "Urgent · plumbing" },
    { title: "Manager approves", result: "Approved by Sam" },
    { title: "Work order sent", result: "Priya: on my way, Thu 10am" },
  ];

  // Act 3: jobs per day in the report; the new job lands on Friday
  const bars = [
    { day: "Mon", value: 8 },
    { day: "Tue", value: 9 },
    { day: "Wed", value: 7 },
    { day: "Thu", value: 11 },
    { day: "Fri", value: 7, added: true },
  ];

  // Act 3: where the job is up to on the customer portal
  const track = ["Logged", "Approved", "Booked"];

  // Status stamped onto the job card at the end of each act
  const stamps = ["New", "Approved", "Booked"];

  return (
    // Decorative: the frame copy and tabs beside it carry the meaning
    <div className={styles.phone} aria-hidden="true">
      <div className={styles.acts}>
        {/* ── Act 1: Power Apps ── */}
        <div className={styles.act}>
          <span className={styles.name}>
            Power Apps <span>Site check app</span>
          </span>
          <div className={styles.app}>
            {fields.map(({ label, value }) => (
              <div key={label} className={styles.field}>
                <span className={styles.fieldLabel}>{label}</span>
                <span className={styles.input}>
                  {/* The cover steps off the value so it looks typed */}
                  <span className={styles.value}>
                    {value}
                    <span className={styles.cover} />
                  </span>
                </span>
              </div>
            ))}
            <div className={styles.submitRow}>
              <span className={styles.photo}>
                {/* Empty photo slot, then the photo of the leaking valve */}
                <svg viewBox="0 0 72 44" className={styles.camera}>
                  <rect x="26" y="16" width="20" height="14" rx="3" />
                  <circle cx="36" cy="23" r="4" />
                  <path d="M31 16l2-3h6l2 3" />
                </svg>
                <svg viewBox="0 0 72 44" className={styles.shot}>
                  <rect className={styles.shotBg} width="72" height="44" />
                  <path className={styles.wall} d="M0 34H72" />
                  <path
                    className={styles.pipe}
                    d="M4 20H68"
                    pathLength="1"
                  />
                  {/* Valve body and its handle */}
                  <rect
                    className={styles.valve}
                    x="29"
                    y="14"
                    width="14"
                    height="12"
                    rx="2"
                  />
                  <path className={styles.handle} d="M36 14V8M30 8H42" />
                  <path
                    className={styles.drip}
                    d="M41 28c0 0-2.6 3.4-2.6 5a2.6 2.6 0 005.2 0c0-1.6-2.6-5-2.6-5z"
                  />
                  <ellipse
                    className={styles.puddle}
                    cx="44"
                    cy="39"
                    rx="12"
                    ry="2"
                  />
                </svg>
              </span>
              <span className={styles.submit}>
                Submit
                <span className={styles.ripple} />
                <span className={styles.saved}>
                  <Tick />
                  Saved
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* ── Act 2: Power Automate + AI ── */}
        <div className={styles.act}>
          <span className={styles.name}>Power Automate + AI</span>
          <div className={styles.flow}>
            {/* Line through the status dots; the job token rides it */}
            <span className={styles.rail}>
              <span className={styles.railFill} />
              <span className={styles.token} />
            </span>
            <div className={styles.steps}>
              {steps.map(({ title, result }) => (
                <div key={title} className={styles.step}>
                  <span className={styles.status}>
                    <span className={styles.done}>
                      <Tick />
                    </span>
                  </span>
                  <span className={styles.stepCopy}>
                    <span className={styles.stepTitle}>{title}</span>
                    <span className={styles.result}>{result}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Act 3: Power BI and Power Pages ── */}
        <div className={`${styles.act} ${styles.results}`}>
          <div className={styles.card}>
            <span className={styles.name}>Power BI</span>
            <span className={styles.muted}>Jobs this week</span>
            {/* The number is a CSS counter, so it counts up without JavaScript */}
            <span className={styles.metric} />
            <div className={styles.bars}>
              {bars.map(({ day, value, added }) => (
                <span key={day} className={styles.bar}>
                  {added && <span className={styles.added} />}
                  <span className={styles.barFill} style={{ "--v": value }} />
                  <span className={styles.day}>{day.charAt(0)}</span>
                </span>
              ))}
            </div>
          </div>

          <div className={styles.card}>
            <span className={styles.name}>Power Pages</span>
            <span className={styles.muted}>Job 1048</span>
            <div className={styles.track}>
              {track.map((label, i) => (
                <div key={label} className={styles.trackItem}>
                  <span className={styles.pin}>
                    <span className={styles.pinLit}>{i < 2 && <Tick />}</span>
                    {i === 2 && <span className={styles.ring} />}
                  </span>
                  {label}
                  {i === 2 && <span className={styles.when}>Thu 10am</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* The job card every act works on */}
      <div className={styles.ticket}>
        <span>
          <span className={styles.ticketTitle}>Job 1048 · Penrith</span>
          <span className={styles.ticketText}>Leaking valve</span>
        </span>
        <span className={styles.stamps}>
          {stamps.map((label) => (
            <span key={label} className={styles.stamp}>
              {label}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
};

export default PphHeroMobile;
