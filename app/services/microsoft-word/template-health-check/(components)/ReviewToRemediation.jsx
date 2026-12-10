// app/services/microsoft-word/template-health-check/(components)/ReviewToRemediation.jsx
// "From review to remediation": the four stages after a template review.
// Genuinely sequential, so the steps are numbered along a track, each with
// its own small illustration.

// Internal link to the Word hub
import Link from "next/link";
// Section, track and step card styles
import styles from "@/styles/reviewToRemediation.module.scss";
// Illustration for each stage (one variant per step)
import RemediationStepSvg from "../(svgs)/RemediationStepSvg";

const steps = [
  {
    art: "identify",
    title: "Identify the issues",
    text: "We give you an overview of the issues we find, highlighting anything that affects formatting consistency, functionality or usability.",
  },
  {
    art: "recommend",
    title: "Recommend improvements",
    text: "We outline the recommended work, separating the corrections you need from the enhancements that are worth considering.",
    chips: ["Essential corrections", "Optional enhancements"],
  },
  {
    art: "rebuild",
    title: "Clean up or rebuild",
    text: "Depending on their condition, we clean up and remediate your templates or, where it makes more sense, rebuild them from scratch.",
    list: [
      "Remove redundant styles and formatting",
      "Correct numbering and formatting issues",
      "Standardise settings",
      "Improve the underlying structure",
      "Replace templates that are no longer fit for purpose",
    ],
  },
  {
    art: "align",
    title: "Improve consistency",
    text: "Where you have several templates, we bring them into alignment so they work together as one cohesive document suite.",
  },
];

const ReviewToRemediation = () => (
  <section className={styles.section} aria-labelledby="review-remediation-title">
    <div className={styles.header}>
      <p className={styles.eyebrow}>How it works</p>
      <h2 id="review-remediation-title" className={styles.title}>
        From review <span className={styles.accent}>to remediation</span>
      </h2>
      <p className={styles.intro}>
        Every template is different, so we tailor our recommendations and clean-up work to the condition and
        requirements of your documents. It&rsquo;s the same team behind our{" "}
        <Link href="/services/microsoft-word">Microsoft Word services</Link>, so the review flows straight into the fix.
      </p>
    </div>

    <ol className={styles.steps}>
      {steps.map((step, i) => (
        <li key={step.title} className={styles.step}>
          <span className={styles.number} aria-hidden="true">
            {String(i + 1).padStart(2, "0")}
          </span>
          <div className={styles.card}>
            <RemediationStepSvg variant={step.art} className={styles.art} />
            <h3 className={styles.stepTitle}>{step.title}</h3>
            <p className={styles.stepText}>{step.text}</p>
            {step.chips && (
              <ul className={styles.chips}>
                {step.chips.map((chip) => (
                  <li key={chip}>{chip}</li>
                ))}
              </ul>
            )}
            {step.list && (
              <ul className={styles.list}>
                {step.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  </section>
);

export default ReviewToRemediation;
