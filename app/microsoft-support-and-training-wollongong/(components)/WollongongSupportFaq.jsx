// app/microsoft-support-and-training-wollongong/(components)/WollongongSupportFaq.jsx
import React from "react";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";

import styles from "@/styles/wollongongSupportFaq.module.scss";

// One array feeds both the visible questions and the FAQPage schema, so the counts can
// never drift apart. Answers are plain strings for that reason; an optional link renders
// under the answer and is not part of the schema.
const faqs = [
  {
    id: "local",
    question: "Is anyone from your team actually based in the Illawarra?",
    answer:
      "Yes. One of our senior analyst programmers lives and works in Wollongong, so a visit for a handover or a workshop is realistic when it is worth the trip. Most support still runs over Teams and screen-share, and colleagues from the national team join in when a job needs a different specialty.",
    link: { href: "/meet-the-team", text: "Meet the team" },
  },
  {
    id: "shifts",
    question: "Our crews work shifts. How does training fit around that?",
    answer:
      "We run the same short session more than once, at a handover or a quiet hour, so each crew gets identical material without staying back. A one-page guide for each topic stays with you for anyone who still misses it.",
  },
  {
    id: "access",
    question: "Our Access database has outgrown its file. Where do we start?",
    answer:
      "With a look at how big it is, how it is built and who depends on it. Often a compact and repair, plus splitting the screens from the data, buys breathing room. If the tables have genuinely outgrown Access, we move them to SQL Server or Azure SQL and keep the forms people already know.",
    link: {
      href: "/services/microsoft-access/is-access-right-for-your-company",
      text: "Is Access still right for your company?",
    },
  },
  {
    id: "web",
    question:
      "We have a web page or portal that reads our Excel or Access data. Can you support that too?",
    answer:
      "Yes. Our programmers also support web front ends written in ASP.NET Core and PHP over SQL Server and MySQL, so a broken report page and the spreadsheet behind it can be fixed together instead of being passed between suppliers.",
    link: { href: "/services/online-solutions", text: "Online solutions" },
  },
  {
    id: "confidential",
    question:
      "Some of our files hold confidential client or staff information. How do you handle them?",
    answer:
      "We can work on a copy with names and figures masked, or join a screen-share in your own environment so the files never leave it. We agree the approach before we open anything, and it follows your own privacy and security rules.",
  },
  {
    id: "ready",
    question: "What should we have ready before we ask for help?",
    answer:
      "A copy of the file or a screenshot of the error, a note of what changed just before it broke (an update, a move, a new starter, a renamed column) and who relies on it day to day. Even a rough version of that saves a round of questions.",
  },
];

// FAQPage schema built from the same array as the visible questions
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

const WollongongSupportFaq = () => (
  <section className={styles.section}>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
    />

    <div className={styles.inner}>
      <AnimateOnScroll animation="fade-up" duration={0.6}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>Support questions</p>
          <h2 className={styles.heading}>
            Straight answers{" "}
            <span className={styles.accent}>before you ask for help.</span>
          </h2>
        </div>
      </AnimateOnScroll>

      {/* Native details elements, so every answer is in the server HTML. The shared name
          makes them open one at a time without any JavaScript. */}
      <AnimateOnScroll animation="fade-up" duration={0.6} delay={0.08}>
        <div className={styles.list}>
          {faqs.map((faq, index) => (
            <details
              key={faq.id}
              className={styles.item}
              name="wollongong-support-faq"
              open={index === 0}
            >
              <summary className={styles.question}>{faq.question}</summary>
              <div className={styles.answer}>
                <p>{faq.answer}</p>
                {faq.link && (
                  <Link href={faq.link.href} className={styles.link}>
                    {faq.link.text}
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

export default WollongongSupportFaq;
