// app/microsoft-support-and-training-adelaide/(components)/AdelaideSupportFaq.jsx
// Layout L15: two-column FAQ grouped by topic, native <details> (no JS).
// The FAQPage schema is built from the same `faqs` array as the visible
// questions, so the counts always match (no FAQ_COUNT_MISMATCH).
import React from "react";

import AnimateOnScroll from "@/components/AnimateOnScroll";

import styles from "@/styles/adelaideSupportFaq.module.scss";

const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-adelaide";

// `group` decides which column a question sits in
const faqs = [
  {
    group: "Support",
    question: "Do you have anyone based in Adelaide?",
    answer:
      "No. Nobody on the team lives in South Australia, and we would rather say so up front. Our specialists work remotely across Australia, so an Access fault goes to an Access specialist rather than whoever happens to be nearest. If something genuinely needs hands on a machine, we will talk through whether a visit is practical before committing to one.",
  },
  {
    group: "Support",
    question: "Can you work alongside our IT provider?",
    answer:
      "Yes. Many organisations already have a managed service provider looking after devices, networks and licences. We handle the application side: the workbook, database, template, flow or report. When a problem crosses over, we are happy to join a call with your provider and sort it out together.",
  },
  {
    group: "Support",
    question: "Can you look at a file without access to our systems?",
    answer:
      "Usually, yes. For most Excel, Word and Access problems a copy of the file is enough, and you can remove or scramble sensitive data first. Power Platform and SharePoint issues normally need temporary access to the environment, which your administrator can grant for the job and remove when we finish.",
  },
  {
    group: "Training",
    question: "Does training need to be in person?",
    answer:
      "No. Sessions run over Teams with shared screens, so each person can follow along in their own copy of the file. If you would like, we can record sessions so anyone who misses one can catch up later.",
  },
  {
    group: "Training",
    question: "We aren’t sure what level our team is at. Where do we start?",
    answer:
      "With a short conversation about what people actually do in the software each week, and ideally a look at a couple of the files they use. That tells us far more than a self-rated skills survey, and lets us pitch each session so nobody is bored or lost.",
  },
  {
    group: "Training",
    question: "Should we sort out permissions before rolling out Copilot?",
    answer:
      "Yes. Copilot can surface anything a user already has access to, so oversharing that went unnoticed for years can appear in a single answer. Reviewing SharePoint and Teams permissions first, then training people, keeps the rollout safe and first impressions positive.",
  },
];

const groups = ["Support", "Training"];

// FAQPage schema from the same array as the visible questions
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${PAGE_URL}#faq`,
  mainEntity: faqs.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

const AdelaideSupportFaq = () => (
  <section className={styles.section}>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
    />

    <div className={styles.inner}>
      {/* ── Header ── */}
      <AnimateOnScroll animation="fade-up" duration={0.6}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>Questions</p>
          <h2 className={styles.heading}>
            Worth asking{" "}
            <span className={styles.accent}>before you book.</span>
          </h2>
        </div>
      </AnimateOnScroll>

      {/* ── Two columns, one per group ── */}
      <div className={styles.columns}>
        {groups.map((group) => (
          <div key={group}>
            <h3 className={styles.groupTitle}>{group}</h3>
            {faqs
              .filter((faq) => faq.group === group)
              .map((faq) => (
                // Shared `name` makes each column an exclusive accordion
                <details
                  key={faq.question}
                  name={`adelaide-faq-${group.toLowerCase()}`}
                  className={styles.item}
                >
                  <summary className={styles.question}>{faq.question}</summary>
                  <p className={styles.answer}>{faq.answer}</p>
                </details>
              ))}
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default AdelaideSupportFaq;
