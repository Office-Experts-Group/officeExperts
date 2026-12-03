// microsoft-support-and-training-melbourne/(components)/MelbourneSupportFaq.jsx
import React from "react";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";

import styles from "@/styles/melbourneSupportFaq.module.scss";

// Single source for the visible questions AND the FAQPage schema, so the
// counts always match. Answers are plain text (schema); an optional link
// renders under the answer.
const faqs = [
  {
    id: "healthcheck",
    question:
      "Can you check our month-end and EOFY workbooks before the deadline?",
    answer:
      "Yes. A health check means opening the files that matter, tracing how data flows through them, listing what is fragile and fixing the worst of it. You get a plain list of what we found. Targeted repairs are often enough, and we will say so if a rebuild is the honest answer.",
  },
  {
    id: "accounting",
    question: "Can you repair reports that pull from Xero or Business Central?",
    answer:
      "Usually, yes. When a connection stops working we find out whether it is the credentials, a changed field or the report itself, then fix it at the cause. If the data is only reachable in a clumsy way, we can show you a cleaner route into Power BI or Excel.",
    href: "/blog/xero-to-power-bi",
    linkText: "Connecting Xero to Power BI",
  },
  {
    id: "local",
    question: "Do you have people in Melbourne?",
    answer:
      "Yes. Four of our consultants are based in Melbourne and can attend on site when that is the better way to solve something. Most sessions run over Teams and screen-share, and the national team joins when a problem needs another specialty.",
    href: "/meet-the-team",
    linkText: "Meet the team",
  },
  {
    id: "closetraining",
    question: "Can you train my finance team without disrupting close?",
    answer:
      "We schedule around it. Sessions are short, held outside the busiest days of the month, and can be split into stages so nobody is away from their desk for long. Anything we cover is something your team can try in the same week.",
  },
  {
    id: "access",
    question: "Can you support an Access database that runs our operations?",
    answer:
      "Yes. The first job is learning how people actually use it. Repairs are planned so the database stays usable, and we will tell you plainly if a move to SQL Server is worth considering.",
  },
  {
    id: "copilot",
    question: "Why does Copilot give us wrong numbers from our workbook?",
    answer:
      "Often the workbook is the problem. Copilot copes badly with merged cells, blank rows and headers scattered through the data. Putting the data into proper tables fixes much of it, and we show people how to check an answer against the source before relying on it.",
  },
];

// FAQPage schema built from the same array as the visible list
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

const MelbourneSupportFaq = () => (
  <section id="faq" className={styles.section}>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
    />

    <div className={styles.inner}>
      <AnimateOnScroll animation="fade-up" duration={0.6}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>Questions</p>
          <h2 className={styles.heading}>
            Support and training,{" "}
            <span className={styles.accent}>answered.</span>
          </h2>
        </div>

        {/* Native <details>: shared name makes the group open one at a time, no JS */}
        <div className={styles.list}>
          {faqs.map((faq) => (
            <details
              key={faq.id}
              name="melbourne-support-faq"
              className={styles.item}
            >
              <summary className={styles.question}>{faq.question}</summary>
              <div className={styles.answer}>
                <p>{faq.answer}</p>
                {faq.href && (
                  <Link href={faq.href} className={styles.answerLink}>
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

export default MelbourneSupportFaq;
