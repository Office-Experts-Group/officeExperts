// app/microsoft-support-and-training-gold-coast/(components)/GoldCoastSupportFaq.jsx
// FAQ: six Gold Coast questions in native <details> (exclusive via the shared name,
// no JavaScript). The FAQPage schema is built from the same array as the visible
// questions, so the two can never disagree.
import React from "react";

import AnimateOnScroll from "@/components/AnimateOnScroll";

import styles from "@/styles/goldCoastSupportFaq.module.scss";

// Answers are plain strings (no JSX) because they are reused as schema text
const faqs = [
  {
    question: "Do you have people on the Gold Coast?",
    answer:
      "Yes. A few of our consultants are based here, covering Excel and databases, web-to-Office integration, Power Platform and Dynamics 365, and Word and PowerPoint design. The rest of the team works from around Australia, so you get the right specialist for the job, and a visit in person is possible when it is worth arranging.",
  },
  {
    question: "Can you help in the middle of a school holiday rush?",
    answer:
      "We can, with realistic expectations. Mid-rush the aim is the smallest repair that gets you trading again, with bigger changes saved for a quieter week. Tell us how urgent it is when you get in touch and we will say honestly what is possible. A health check beforehand is easier on everyone than a rescue during.",
  },
  {
    question:
      "Our website enquiry form stopped feeding our spreadsheet. Do you fix that?",
    answer:
      "Yes. A plugin update, a renamed field or an expired connection is a common cause. We check the form, the connection and the workbook together, repair the break and can add a simple alert so you hear about the next one before your customers do.",
  },
  {
    question: "Can you train seasonal staff in an hour rather than a full day?",
    answer:
      "Yes. For people who start next week, a short session on your own files works better than a general course. We can run it over screen-share, write up the steps and repeat it for each new intake.",
  },
  {
    question:
      "Our staff keep changing the fonts and logo in our documents. Can that be stopped?",
    answer:
      "Mostly, yes. A template with locked styles, content controls and ready-made building blocks makes the right way the easy way. We can also repair documents that have already drifted and show your team how to use the template.",
  },
  {
    question:
      "Is Copilot worth it for a small team that answers the same enquiries all week?",
    answer:
      "It can be, for first-draft replies, summaries of long threads and tidying tables. It will not know your booking rules or prices unless it is given them, and anything customer-facing still needs a person to check it. We help with the setup, train the whole team to use it the same way and can build a simple agent for one repetitive job where that makes sense.",
  },
];

const GoldCoastSupportFaq = () => (
  <section className={styles.section}>
    {/* FAQPage schema from the same array as the visible questions */}
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: { "@type": "Answer", text: faq.answer },
          })),
        }),
      }}
    />

    <div className={styles.inner}>
      <AnimateOnScroll animation="fade-up" duration={0.6}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>Questions</p>
          <h2 className={styles.heading}>
            Straight answers for{" "}
            <span className={styles.accent}>Gold Coast teams.</span>
          </h2>
        </div>
      </AnimateOnScroll>

      <AnimateOnScroll animation="fade-up" duration={0.6} delay={0.08}>
        <div>
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className={styles.item}
              name="gold-coast-support-faq"
            >
              <summary className={styles.question}>{faq.question}</summary>
              <p className={styles.answer}>{faq.answer}</p>
            </details>
          ))}
        </div>
      </AnimateOnScroll>
    </div>
  </section>
);

export default GoldCoastSupportFaq;
