// app/services/microsoft-word/template-health-check/(components)/TemplateHealthCheck.jsx
// Hero for the Word Template Health Check page: the free checker is the hero.
// The eyebrow, H1, lede and proof points are server-rendered here so crawlers
// read them in the first HTML response. The client half (TemplateScanner)
// adds the drop zone, scanning and results. Text sits on the left and the
// drop zone on the right; once results show, the hero stacks into one column
// and the results get a white panel (see templateHealthCheck.module.scss).

// Hero layout, heartbeat backdrop and checker panel
import styles from "@/styles/templateHealthCheck.module.scss";
// Client half: drop zone, progress, results
import TemplateScanner from "./TemplateScanner";
// Faint heartbeat line running behind the hero
import PulseLineSvg from "../(svgs)/PulseLineSvg";
// Tick for the proof points
import TickSvg from "../(svgs)/TickSvg";

const TemplateHealthCheck = () => (
  <section className={styles.hero} aria-labelledby="template-checker-title">
    <PulseLineSvg className={styles.pulse} />

    <div className={styles.intro}>
      <p className={styles.eyebrow}>Free Word template review</p>
      <h1 id="template-checker-title" className={styles.title}>
        Free Word template <span className={styles.accent}>health check</span>
      </h1>
      <p className={styles.lede}>
        Find out in seconds whether your template is working as it should. Drop
        in a file for a score out of 100 and a plain-English list of what needs
        fixing.
      </p>
      <ul className={styles.points}>
        <li>
          <TickSvg />
          Your file never leaves your computer
        </li>
        <li>
          <TickSvg />
          Over 50 checks from our Word team
        </li>
        <li>
          <TickSvg />
          .dotx, .dotm, .docx, .docm and PDF
        </li>
      </ul>
      <p className={styles.after}>
        Want the issues fixed properly?{" "}
        <a href="#contact">Book a review with our Word team</a>, building and
        repairing templates since 2000.
      </p>
    </div>

    {/* Anchor for every "check your template" link on the page */}
    <div id="template-checker" className={styles.panel}>
      <TemplateScanner />
    </div>
  </section>
);

export default TemplateHealthCheck;
