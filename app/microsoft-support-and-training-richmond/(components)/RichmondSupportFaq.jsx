// app/microsoft-support-and-training-richmond/(components)/RichmondSupportFaq.jsx
// FAQ as native <details> elements (no JavaScript). The `name` attribute makes
// them exclusive, so opening one closes the others. The FAQPage schema is built
// from the same array, so the visible and structured questions always match.
import React from "react";

import AnimateOnScroll from "@/components/AnimateOnScroll";

import styles from "@/styles/richmondSupportFaq.module.scss";

const faqs = [
  {
    question: "Do you have people in Richmond?",
    answer:
      "We don't have an office in Richmond. We are a national team of more than 25 consultants and deliver support and training mostly by screen-share, which keeps it quick and affordable. We rarely work on site. If you think a visit would genuinely help, our consultants in Melbourne can arrange an on site visit.",
  },
  {
    question: "Can you take over a file or tool that nobody understands?",
    answer:
      "Yes. It is common for the person who built a workbook, template, database or flow to have moved on. We work out how it behaves, fix what is broken and leave short notes explaining it, whatever it was built in.",
  },
  {
    question: "Do you support Microsoft 365 as well as individual files?",
    answer:
      "Yes. That includes Teams, SharePoint, OneDrive and Outlook rules, and the way your files are organised across them. Our focus is Microsoft applications and what has been built on them, rather than hardware, networks or printers.",
  },
  {
    question: "Can you work to a deadline, such as a pitch or reporting date?",
    answer:
      "Tell us the date when you get in touch. We will say honestly whether it is realistic and, if it is not, what we can do in the time available. We don't promise response times we can't keep.",
  },
  {
    question:
      "Our designers and account managers are not spreadsheet people. Will training still work?",
    answer:
      "Yes. Sessions are pitched at the people in the room, in plain language, and focus on the few features each role actually needs rather than everything the software can do.",
  },
  {
    question: "Is Copilot worth switching on for a small team?",
    answer:
      "It can be, but the value depends on the work. A sensible approach is to start with the few people who write or summarise the most, see what it does well, and then decide whether to extend it. Training helps people get value from it quickly.",
  },
];

// FAQPage structured data, generated from the visible questions above
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

const RichmondSupportFaq = () => (
  <section className={styles.section}>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
    />

    <div className={styles.inner}>
      <AnimateOnScroll animation="fade-up" duration={0.6}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>Questions</p>
          <h2 className={styles.heading}>
            What Richmond teams <span className={styles.accent}>ask us.</span>
          </h2>
        </div>
      </AnimateOnScroll>

      <AnimateOnScroll animation="fade-up" duration={0.6} delay={0.05}>
        <div>
          {faqs.map(({ question, answer }) => (
            <details
              key={question}
              name="richmond-support-faq"
              className={styles.item}
            >
              <summary className={styles.question}>{question}</summary>
              <p className={styles.answer}>{answer}</p>
            </details>
          ))}
        </div>
      </AnimateOnScroll>
    </div>
  </section>
);

export default RichmondSupportFaq;
