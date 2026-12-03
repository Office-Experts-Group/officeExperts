// app/microsoft-support-and-training-perth/(components)/PerthSupportFaq.jsx
// FAQ as native <details> elements (no JavaScript). `name` makes the group exclusive,
// so opening one question closes the others. The FAQPage schema is built from the same
// array as the visible questions, so the two can never drift apart.
import React from "react";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";

import styles from "@/styles/perthSupportFaq.module.scss";

// `answer` is plain text so it can be reused as-is in the schema; `href` and
// `linkText` add an optional link beneath the visible answer.
const faqs = [
  {
    question:
      "Do you have people in Perth, or is it all handled from the eastern states?",
    answer:
      "Two of our consultants are based in Perth and work Perth hours, backed by a national team of more than 25. Most support and training is delivered remotely, and visits across the metro area are easy to arrange when they add value.",
    href: "/meet-the-team",
    linkText: "Meet the team",
  },
  {
    question: "Our head office is in Sydney or Melbourne. Can you support both offices?",
    answer:
      "Yes. A nine to five day in Perth shares five hours with Sydney and Melbourne in summer and six in winter, so we run joint sessions in that window. Changes to shared files are best made in the Perth afternoon, after the eastern office has signed off.",
  },
  {
    question:
      "A contractor built our Power BI reports and has moved on. Can you take them over?",
    answer:
      "Yes. We open the model, check how each measure is built and where its data comes from, then fix refresh and performance problems and document what we find, so the next person is not starting from scratch.",
    href: "/services/microsoft-power-platform/power-bi",
    linkText: "Power BI reporting",
  },
  {
    question:
      "Our main workbook takes ages to open. Is it worth fixing, or should we move to something else?",
    answer:
      "Usually it can be fixed first. We look at file size, formulas, pivot caches and macros and tell you plainly what is causing the delay. If the data has genuinely outgrown Excel, we say so and show you the options, such as Power BI or a database.",
    href: "/services/vba-macro-development",
    linkText: "VBA and macro repair",
  },
  {
    question: "Should we keep our Access database or move it to Azure SQL?",
    answer:
      "It depends on how many people use it, how big it has grown and where they work. Access still suits many teams, and a SQL Server back end suits others. We review the database and give you an honest recommendation before any migration work starts.",
    href: "/services/upgrades-and-migration",
    linkText: "Upgrades and migration",
  },
  {
    question: "Can you come on site, or do we need to do everything over Teams?",
    answer:
      "Both work. Our Perth consultants can visit across the metro area for training and workshops. For regional Western Australia, ask us and we will say honestly whether a visit is worth the travel or whether Teams will do the job.",
  },
];

const PerthSupportFaq = () => {
  // FAQPage schema generated from the same array that renders the questions
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <section className={styles.section}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className={styles.inner}>
        <AnimateOnScroll animation="fade-up" duration={0.6}>
          <div className={styles.header}>
            <p className={styles.eyebrow}>FAQ</p>
            <h2 className={styles.heading}>
              Practical questions,{" "}
              <span className={styles.accent}>straight answers.</span>
            </h2>
          </div>

          <div className={styles.list}>
            {faqs.map((faq) => (
              <details key={faq.question} name="perth-support-faq" className={styles.item}>
                <summary className={styles.question}>{faq.question}</summary>
                <div className={styles.answer}>
                  <p>{faq.answer}</p>
                  {faq.href && (
                    <Link href={faq.href} className={styles.link}>
                      {faq.linkText}
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 14 14"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M3 7h8M7 3l4 4-4 4"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </Link>
                  )}
                </div>
              </details>
            ))}
          </div>
        </AnimateOnScroll>
      </div>
    </section>
  );
};

export default PerthSupportFaq;
