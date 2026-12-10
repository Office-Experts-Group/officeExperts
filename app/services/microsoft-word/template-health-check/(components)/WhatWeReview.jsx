// app/services/microsoft-word/template-health-check/(components)/WhatWeReview.jsx
// "What's included" bento: the eight areas a template review by our team
// covers. Every tile is tagged as part of the review; the free checker is
// mentioned once in the footer as a quick first look, so the section sells
// the review rather than suggesting the tool already does the work.

// Internal links inside tile text
import Link from "next/link";
// Section, header and bento tile styles
import styles from "@/styles/whatWeReview.module.scss";
// Corner line drawing for each tile (one variant per area)
import ReviewTileSvg from "../(svgs)/ReviewTileSvg";
// Arrow for the text link
import ArrowSvg from "../(svgs)/ArrowSvg";

const areas = [
  {
    icon: "styles",
    tone: "accent",
    size: "wide",
    title: "Style and formatting assessment",
    text: "We review styles, numbering, fonts, paragraph formatting and other formatting settings for consistency and accuracy.",
  },
  {
    icon: "structure",
    tone: "dark",
    title: "Template structure",
    text: "Section breaks, headers, footers, tables, page layouts and the other structural elements that hold a template together.",
  },
  {
    icon: "integrity",
    tone: "dark",
    size: "tall",
    title: "Document integrity",
    text: "Unnecessary styles, redundant formatting, hidden content and other issues that quietly affect performance, like these leftovers:",
    examples: ["Normal1", "Heading 1 Char Char", "Style12", "Normal (Web)"],
  },
  {
    icon: "indexes",
    tone: "dark",
    size: "wide",
    title: "Tables of contents and indexes",
    text: "We make sure tables of contents, figures and authorities recognise the right headings, captions and references, and that they update as expected.",
  },
  {
    icon: "functionality",
    tone: "accent",
    title: "Functionality review",
    text: (
      <>
        Automated features, fields,{" "}
        <Link href="/services/microsoft-word/fill-in-forms">
          content controls
        </Link>
        , Quick Parts and{" "}
        <Link href="/services/vba-macro-development">macros</Link>.
      </>
    ),
  },
  {
    icon: "consistency",
    tone: "dark",
    title: "Consistency across templates",
    text: "Where your templates form a standardised suite, we find the differences that make them behave differently.",
  },
  {
    icon: "ai",
    tone: "accent",
    size: "wide",
    title: "AI readiness",
    text: "Whether your templates are structured, consistent and optimised for Copilot, other AI tools and emerging document automation technologies.",
  },
  {
    icon: "recommendations",
    tone: "dark",
    title: "Recommendations",
    text: "A clear overview of what we found and the improvements we recommend.",
  },
];

const WhatWeReview = () => (
  <section className={styles.section} aria-labelledby="what-we-review-title">
    <div className={styles.header}>
      <div>
        <p className={styles.eyebrow}>What&rsquo;s included</p>
        <h2 id="what-we-review-title" className={styles.title}>
          A close look at{" "}
          <span className={styles.accent}>every part of your template</span>
        </h2>
      </div>
      <div className={styles.intro}>
        <p>
          Over time, Word templates can become cluttered, inconsistent and
          difficult to maintain. Unnecessary styles, formatting inconsistencies,
          outdated settings and underlying document issues all affect how
          reliably they perform.
        </p>
        <p>
          A professional template Review &amp; Health Check assesses the
          structure, formatting, functionality and overall condition of your
          templates, whether they need a minor tidy-up or a more thorough
          clean-up.
        </p>
      </div>
    </div>

    <ul className={styles.grid}>
      {areas.map((area) => (
        <li
          key={area.title}
          className={styles.tile}
          data-tone={area.tone}
          data-size={area.size}
        >
          <ReviewTileSvg variant={area.icon} className={styles.art} />
          <span className={styles.tag}>Included in your review</span>
          <h3 className={styles.tileTitle}>{area.title}</h3>
          <p className={styles.tileText}>{area.text}</p>
          {area.examples && (
            <ul className={styles.examples}>
              {area.examples.map((example) => (
                <li key={example}>{example}</li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>

    <div className={styles.footer}>
      <p className={styles.legend}>
        The free checker gives you a quick automated score to start with. A
        review by our Word team goes further: we look at how your templates are
        really used, explain what we find and fix it properly.
      </p>
      <a href="#contact" className="btn">
        Book a template review
      </a>
      <a href="#template-checker" className={styles.link}>
        Or try the free check first <ArrowSvg />
      </a>
    </div>
  </section>
);

export default WhatWeReview;
