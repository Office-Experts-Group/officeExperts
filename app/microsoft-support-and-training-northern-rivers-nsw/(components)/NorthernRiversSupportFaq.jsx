// app/microsoft-support-and-training-northern-rivers-nsw/(components)/NorthernRiversSupportFaq.jsx
// Two-column FAQ grouped by topic, built on native <details> so every answer is
// in the server HTML and works without client JavaScript. The FAQPage schema is
// built from the same array, so the visible and structured questions always match.
import React from "react";

import styles from "@/styles/northernRiversSupportFaq.module.scss";

const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-northern-rivers-nsw";

// Plain-text answers only, because the same array feeds the schema
const groups = [
  {
    title: "Working with us",
    items: [
      {
        question: "Is there anyone local I can meet?",
        answer:
          "Yes. Five of our people are based in the Northern Rivers, so a visit to your premises is a genuine option rather than an extra. Plenty of jobs still start and finish by screen-share, and we will tell you honestly which suits yours.",
      },
      {
        question: "Do I need an ongoing arrangement for a one-off problem?",
        answer:
          "No. A single fix is a single job. If the same file keeps causing trouble we will say so, and you can decide whether a regular check-in is worth it.",
      },
      {
        question: "What happens to my original file while you work on it?",
        answer:
          "We repair a copy and test it, so your live file stays untouched until you are happy with the result. Then we swap it in and keep the original safe until you tell us it can go.",
      },
    ],
  },
  {
    title: "Fixes and training",
    items: [
      {
        question: "We are not sure if the problem is the file or the computer.",
        answer:
          "Send us what you see: a screenshot, the error message and the file if you can. We work out whether the cause is the file, the Office install, a licence or the network before anyone starts fixing the wrong thing.",
      },
      {
        question: "Can you train two or three people without a big workshop?",
        answer:
          "Yes. Small sessions are common: one-to-one at the desk, or short screen-share top-ups spread over a few weeks. A larger workshop only makes sense when most of the team needs the same skill.",
      },
      {
        question:
          "Can your designers teach our staff to keep our Word and PowerPoint branding intact?",
        answer:
          "Yes. Our Northern Rivers design team runs sessions on styles, templates and slide masters, so documents keep their layout and brand even when different people write them.",
      },
    ],
  },
];

// FAQPage node assembled from the groups above
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${PAGE_URL}#faq`,
  mainEntity: groups.flatMap((g) =>
    g.items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  ),
};

const NorthernRiversSupportFaq = () => (
  <section className={styles.section} aria-labelledby="nr-support-faq">
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
    />

    <div className={styles.inner}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Common questions</p>
        <h2 id="nr-support-faq" className={styles.heading}>
          Support and training,{" "}
          <span className={styles.accent}>answered.</span>
        </h2>
      </header>

      <div className={styles.columns}>
        {groups.map((group) => (
          <div key={group.title}>
            <h3 className={styles.groupTitle}>{group.title}</h3>
            {group.items.map((item) => (
              <details key={item.question} className={styles.item}>
                <summary className={styles.question}>{item.question}</summary>
                <p className={styles.answer}>{item.answer}</p>
              </details>
            ))}
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default NorthernRiversSupportFaq;
