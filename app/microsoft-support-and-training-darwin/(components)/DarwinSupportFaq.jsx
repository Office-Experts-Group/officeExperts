// app/microsoft-support-and-training-darwin/(components)/DarwinSupportFaq.jsx
// Two-column FAQ using native <details>. The FAQPage schema is built from the
// same array as the visible questions, so the counts always match.
import React from "react";

import AnimateOnScroll from "@/components/AnimateOnScroll";

import styles from "@/styles/darwinSupportFaq.module.scss";

const groups = [
  {
    id: "working",
    title: "Working with us",
    items: [
      {
        q: "Do you have people in Darwin?",
        a: "No. We have no Darwin office and no staff based in the Territory. Our consultants work from across Australia and help by screen-share on your own files. If a session would be better in person, ask, and we will tell you honestly whether the trip is worth it.",
      },
      {
        q: "We are a small team. Can you be our overflow?",
        a: "Yes. A small team often has one person looking after every spreadsheet, database and shared drive. You can bring us in for a single problem, a regular check-up or a few hours of cover, and we leave clear notes so the next fix is easier.",
      },
      {
        q: "How do we send you a problem when our connection is poor?",
        a: "Start with a short email and a screenshot or a brief phone video. We can often tell what is wrong before opening the file. If the file itself is the issue, we can work on it by screen-share without it needing to be sent anywhere.",
      },
    ],
  },
  {
    id: "fixing",
    title: "Fixes, training and Copilot",
    items: [
      {
        q: "Can you fix files that have synced into several conflicting copies?",
        a: "Usually, yes. We compare the copies, work out which one holds the right information, merge what is worth keeping and remove the rest. Then we adjust how the folder syncs and show your team what a conflict looks like, so it is caught early next time.",
      },
      {
        q: "Can you train staff who are split between town and site?",
        a: "Yes. We run short sessions that suit people at different locations and record them, so anyone on site or on leave can catch up. Everyone works on the same shared file, so the training matches how your team really works.",
      },
      {
        q: "Can you take over files built by a previous provider or a staff member who left?",
        a: "Yes. We begin by reading what is there, because inherited files rarely come with notes. You then get a plain summary of how it works, what is fragile and what we would fix first, before anything is changed.",
      },
      {
        q: "What is a sensible first Copilot task for a small team?",
        a: "Start with something low-risk and repetitive, such as drafting the first version of a routine report or summarising a long meeting, and check the result every time. Once that works, we can look at a small agent for a job like sorting a shared inbox.",
      },
    ],
  },
];

const DarwinSupportFaq = () => {
  // FAQPage schema from the same questions that are rendered below
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: groups
      .flatMap((g) => g.items)
      .map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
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
            <p className={styles.eyebrow}>Questions</p>
            <h2 className={styles.heading}>
              Before you get in touch,{" "}
              <span className={styles.accent}>the usual questions.</span>
            </h2>
          </div>
        </AnimateOnScroll>

        <AnimateOnScroll animation="fade-up" duration={0.6} delay={0.05}>
          <div className={styles.columns}>
            {groups.map((g) => (
              <div key={g.id}>
                <h3 className={styles.groupTitle}>{g.title}</h3>
                <div className={styles.items}>
                  {g.items.map((item) => (
                    <details key={item.q} className={styles.item}>
                      <summary className={styles.question}>{item.q}</summary>
                      <p className={styles.answer}>{item.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </AnimateOnScroll>
      </div>
    </section>
  );
};

export default DarwinSupportFaq;
