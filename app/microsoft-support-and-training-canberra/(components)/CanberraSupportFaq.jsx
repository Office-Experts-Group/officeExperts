// app/microsoft-support-and-training-canberra/(components)/CanberraSupportFaq.jsx
import React from "react";

import AnimateOnScroll from "@/components/AnimateOnScroll";

import styles from "@/styles/canberraSupportFaq.module.scss";

// Single source for both the visible questions and the FAQPage schema,
// so the two counts can never drift apart. Answers are plain text.
const groups = [
  {
    heading: "Fixes and policy",
    faqs: [
      {
        q: "Can you get our macros working again after a security change?",
        a: "Usually, yes, but we work with your policy rather than around it. We review the code, restructure it so it can be approved, document what each part does and prepare it for your IT team's signing process. If the safest answer is moving the logic into an add-in or a Power Automate flow, we will say so.",
      },
      {
        q: "We can't give you admin access. Can you still help?",
        a: "Yes. Most of our support runs as a screen-share where your people hold the mouse and we guide, or we work on a sanitised copy and hand back a file you can check before it goes near production. We don't need to install anything on a managed device.",
      },
      {
        q: "Can you fix documents we have already published, or only new templates?",
        a: "Both. We can repair existing Word documents so they pass the accessibility checker, and fix the template at the source so new documents start compliant. A handful of files is a different job from a backlog of hundreds, so tell us roughly how many and we will explain how we would approach it.",
      },
    ],
  },
  {
    heading: "Training and people",
    faqs: [
      {
        q: "Do you have anyone in Canberra?",
        a: "Yes. Penny, a senior analyst programmer, is based here, and the rest of our team of 25+ consultants works across Australia. In-person workshops in Canberra are possible with Penny, but most training and support runs over Teams and screen-share, often with colleagues from the national team joining so the right specialist is in the session.",
      },
      {
        q: "Can Copilot training fit within our agency's AI policy?",
        a: "It is built around your policy, not ours. We cover what Copilot can draft in Word and PowerPoint, what always needs a human check and which tasks should stay off it, then adjust the examples to what your agency permits. If a custom agent suits the job better, we will tell you.",
      },
      {
        q: "Do we have to share sensitive files for training?",
        a: "No. We can build exercises from sanitised copies, or you can work on the real file while we only see what you choose to share on screen.",
      },
    ],
  },
];

// FAQPage schema built from the same array as the visible questions
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: groups.flatMap((group) =>
    group.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  ),
};

const CanberraSupportFaq = () => (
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
            Canberra support and training,{" "}
            <span className={styles.accent}>answered.</span>
          </h2>
        </div>
      </AnimateOnScroll>

      <div className={styles.columns}>
        {groups.map((group) => (
          <AnimateOnScroll key={group.heading} animation="fade-up" duration={0.6}>
            <div>
              <h3 className={styles.groupHeading}>{group.heading}</h3>
              {/* name groups the details so opening one closes the others */}
              {group.faqs.map((faq) => (
                <details key={faq.q} name="canberraFaq" className={styles.item}>
                  <summary className={styles.question}>{faq.q}</summary>
                  <p className={styles.answer}>{faq.a}</p>
                </details>
              ))}
            </div>
          </AnimateOnScroll>
        ))}
      </div>
    </div>
  </section>
);

export default CanberraSupportFaq;
