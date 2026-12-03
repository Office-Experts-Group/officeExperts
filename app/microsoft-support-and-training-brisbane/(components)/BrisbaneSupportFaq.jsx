// app/microsoft-support-and-training-brisbane/(components)/BrisbaneSupportFaq.jsx
// Two-column FAQ grouped by topic, using native <details> (no JavaScript).
// The FAQPage schema is built from the same `faqs` array as the visible
// questions, so the schema count always matches what's on the page.
import React from "react";
import Link from "next/link";

import styles from "@/styles/brisbaneSupportFaq.module.scss";

const PAGE_URL =
  "https://www.officeexperts.com.au/microsoft-support-and-training-brisbane";

// `more` is an optional link shown after the answer (not part of the schema text)
const faqs = [
  {
    group: "Support",
    question: "Do you have people in Brisbane?",
    answer:
      "Yes. Our Brisbane consultants cover the Power Platform, SharePoint, business analysis and Word and PowerPoint design, so workshops in those areas can happen at your office. Excel, Access, VBA and custom code support comes from specialists elsewhere in our national team, working remotely.",
    more: { href: "/meet-the-team", text: "Meet the whole team" },
  },
  {
    group: "Support",
    question: "Can you support something another developer built?",
    answer:
      "Usually, yes. We start by working through the app, flow, workbook or database and documenting how it behaves before changing anything. If it was built in a way that will keep breaking, we'll tell you plainly and explain the options.",
  },
  {
    group: "Support",
    question: "Do we need a support agreement before you'll help?",
    answer:
      "No. Plenty of work starts with a single broken file or flow. If you find yourself contacting us regularly, we can talk about an ongoing arrangement then, but you don't need one to get a one-off problem fixed.",
  },
  {
    group: "Training",
    question: "Do you book sessions in Queensland time?",
    answer:
      "Yes. Any time we give you is Brisbane time. Queensland doesn't use daylight saving, so from October to April it's an hour behind NSW, Victoria and the ACT. If some of your staff work over the border in the Tweed, we confirm the session time on both sides.",
  },
  {
    group: "Training",
    question:
      "We're hiring every month. How do we stop training each new person from scratch?",
    answer:
      "Build the introduction once. We put together short walkthroughs of your own templates, apps and folder structure that can be reused every time someone starts, so each new starter gets the same grounding without taking a senior person off their work for a day.",
  },
  {
    group: "Training",
    question: "Who should look after a Copilot Studio agent once it's fixed?",
    answer:
      "Someone close to the content it answers from, such as the person who owns the policies or procedures, not only IT. We train that owner to update its knowledge sources, test answers and republish, so the agent doesn't drift out of date again.",
  },
];

const groups = ["Support", "Training"];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${PAGE_URL}#faq`,
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

const BrisbaneSupportFaq = () => (
  <section className={styles.section}>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
    />

    <div className={styles.inner}>
      <div className={styles.header}>
        <p className={styles.eyebrow}>FAQ</p>
        <h2 className={styles.heading}>
          Questions Brisbane teams{" "}
          <span className={styles.accent}>ask before calling.</span>
        </h2>
      </div>

      <div className={styles.columns}>
        {groups.map((group) => (
          <div key={group} className={styles.column}>
            <h3 className={styles.groupTitle}>{group}</h3>

            {faqs
              .filter((faq) => faq.group === group)
              .map((faq) => (
                // Shared `name` makes the group exclusive: opening one closes the others
                <details
                  key={faq.question}
                  name="brisbane-support-faq"
                  className={styles.item}
                >
                  <summary className={styles.question}>
                    {faq.question}
                    <span className={styles.icon} aria-hidden="true" />
                  </summary>
                  <div className={styles.answer}>
                    <p>{faq.answer}</p>
                    {faq.more && (
                      <p>
                        <Link href={faq.more.href}>{faq.more.text}</Link>
                      </p>
                    )}
                  </div>
                </details>
              ))}
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default BrisbaneSupportFaq;
