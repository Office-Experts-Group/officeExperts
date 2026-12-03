// app/microsoft-support-and-training-central-coast-nsw/(components)/CentralCoastSupportFaq.jsx
// Two-column FAQ grouped by topic. Native <details>, so the answers stay in the
// HTML for crawlers with no client JS. The FAQPage schema is built from the
// same array as the visible questions, so the two counts can never drift apart.
import React from "react";
import Link from "next/link";

import AnimateOnScroll from "@/components/AnimateOnScroll";

import styles from "@/styles/centralCoastSupportFaq.module.scss";

const groups = [
  {
    id: "coast",
    title: "On the Coast",
    items: [
      {
        q: "Can someone come to our office on the Coast?",
        a: "Yes, for training sessions and workshops. We have two designers based on the Central Coast who can visit, and our national team joins over Teams for anything technical. Repairs to files, flows and databases are normally done remotely, because it is quicker and keeps the cost down.",
      },
    ],
  },
  {
    id: "documents",
    title: "Documents and brand",
    items: [
      {
        q: "Why do our documents look different on every computer?",
        a: "Usually the document relies on fonts that are not installed everywhere, or on formatting applied by hand instead of through styles. We move the formatting into proper styles and handle fonts sensibly, so the file looks the same wherever it is opened.",
      },
      {
        q: "We have a new logo. Do we need to rebuild every document?",
        a: "Rarely. We update the master templates first, then convert only the documents that are still in use. Older files can usually stay as they are, since they are records of their time.",
      },
      {
        q: "Can you turn a Canva or Google Docs design into a Word template?",
        a: "Yes. We rebuild the design in Word using styles and content controls, so staff can edit it without breaking the layout. Our guides to converting Canva designs and Google Docs explain the approach.",
        links: [
          { href: "/blog/convert-canva-to-word", text: "Canva to Word" },
          {
            href: "/services/microsoft-word/google-docs-to-word-migration",
            text: "Google Docs to Word",
          },
        ],
      },
    ],
  },
  {
    id: "help",
    title: "Getting help",
    items: [
      {
        q: "Can you fix a file someone else built?",
        a: "Most of our support work is exactly that. We start by reading what is there, tell you what it does and where it is fragile, and then repair it. If it is beyond repair we say so and talk through the options.",
      },
      {
        q: "What do we need to send to get started?",
        a: "The file itself if you can share it, a short description of what goes wrong and a screenshot of any error message. Describe the problem in the contact form below and we will tell you what we need next.",
      },
    ],
  },
];

// FAQPage schema from the same data as the visible questions
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: groups.flatMap((group) =>
    group.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  ),
};

const CentralCoastSupportFaq = () => (
  <section className={styles.section}>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
    />

    <div className={styles.inner}>
      <AnimateOnScroll animation="fade-up" duration={0.6}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>Quick Answers</p>
          <h2 className={styles.heading}>
            Before you <span className={styles.accent}>get in touch.</span>
          </h2>
        </div>
      </AnimateOnScroll>

      <AnimateOnScroll animation="fade-up" duration={0.6} delay={0.05}>
        <div className={styles.columns}>
          {groups.map((group) => (
            <div key={group.id} className={styles.group}>
              <h3 className={styles.groupTitle}>{group.title}</h3>

              {group.items.map((item) => (
                <details key={item.q} className={styles.item}>
                  <summary className={styles.question}>{item.q}</summary>
                  <div className={styles.answer}>
                    <p>{item.a}</p>
                    {item.links && (
                      <p className={styles.more}>
                        Read more:{" "}
                        {item.links.map((link, i) => (
                          <React.Fragment key={link.href}>
                            {i > 0 && " · "}
                            <Link href={link.href}>{link.text}</Link>
                          </React.Fragment>
                        ))}
                      </p>
                    )}
                  </div>
                </details>
              ))}
            </div>
          ))}
        </div>
      </AnimateOnScroll>
    </div>
  </section>
);

export default CentralCoastSupportFaq;
