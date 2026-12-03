// app/microsoft-support-and-training-sydney/(components)/SydneySupportFaq.jsx
// FAQ: native <details> accordion (no JavaScript). Items share a `name`, so
// opening one closes the others in browsers that support it. The FAQPage schema
// is built from the same array, so the visible and structured questions always match.
import React from "react";
import Link from "next/link";

import styles from "@/styles/sydneySupportFaq.module.scss";

// `answer` is plain text (used for schema too); an optional link renders after it
const faqs = [
  {
    question: "Can you work inside our change-management process?",
    answer:
      "Yes. Large Sydney organisations usually have release windows, sign-off steps and locked-down devices, and we plan around them. We prepare fixes on a copy, agree the testing and rollout steps with your IT team, and deliver changes in the window you give us.",
  },
  {
    question: "Who should own our Word templates?",
    answer:
      "Someone named, ideally in the team that feels the problem first, with IT as backup. A template with no owner drifts as people add their own styles. We can set up a simple ownership and update routine, then train that person to look after it.",
    href: "/services/microsoft-word/corporate-identity",
    linkText: "Word corporate identity",
  },
  {
    question: "Do you have people in Sydney?",
    answer:
      "Yes. Three of our senior analyst programmers are based in Sydney, so on-site visits and workshops are realistic around the city. Most support is still quicker over Teams and screen-share, with the national team joining when a problem needs more depth.",
    href: "/meet-the-team",
    linkText: "Meet the team",
  },
  {
    question: "Can you train our IT team to maintain macros and templates?",
    answer:
      "Yes, and handover training is common after we repair something. We show your IT staff or power users how the code, templates and flows fit together, what to check when they break and how to keep a documented copy.",
    href: "/services/vba-macro-development",
    linkText: "VBA macro development",
  },
  {
    question: "Can you review a model before it goes to the auditors?",
    answer:
      "Yes. We check formulas, links, hard-coded numbers and version history, then report what we found and what we changed. We normally work on a copy and leave the decision on what to adopt with you. We review how the workbook works; accounting judgement stays with your finance team.",
  },
  {
    question: "Do you support hybrid teams in the office and at home?",
    answer:
      "Yes. Training can run in a meeting room with remote colleagues dialling in, or fully online in shorter blocks. We can agree up front whether a session is recorded for new starters to catch up later.",
  },
];

// FAQPage structured data from the same array as the visible questions
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

const SydneySupportFaq = () => (
  <section className={styles.section}>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
    />

    <div className={styles.inner}>
      <div>
        <p className={styles.eyebrow}>Questions</p>
        <h2 className={styles.heading}>
          What Sydney teams ask{" "}
          <span className={styles.accent}>before they call.</span>
        </h2>
      </div>

      <div>
        {faqs.map((faq) => (
          <details key={faq.question} name="sydney-faq" className={styles.item}>
            <summary className={styles.question}>{faq.question}</summary>
            <div className={styles.answer}>
              <p>{faq.answer}</p>
              {faq.href && <Link href={faq.href}>{faq.linkText}</Link>}
            </div>
          </details>
        ))}
      </div>
    </div>
  </section>
);

export default SydneySupportFaq;
