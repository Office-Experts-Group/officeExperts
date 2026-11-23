// /app/services/microsoft-access/(components)/AccessFaq.jsx
// Microsoft Access FAQs: sticky intro beside a native <details> accordion (no
// client JavaScript). The FAQPage schema is built from the same array, so the
// structured data always matches what's on the page. Server component.

import Link from "next/link";

import styles from "@/styles/accessFaq.module.scss";
import { ArrowIcon, PlusIcon } from "../(svgs)/AccessIcons";

// answer is plain text (used in the schema too). link is optional extra reading.
const ACCESS_FAQS = [
  {
    question: "What does a Microsoft Access consultant do?",
    answer:
      "We design new Access databases, fix and speed up existing ones, upgrade older files, move data to SQL Server or Azure, and connect Access to the other systems your business uses. We also support databases long term, so there’s always someone who understands yours.",
  },
  {
    question: "Can you work on a database someone else built?",
    answer:
      "Yes. Most of our work is on databases built by someone else, often a staff member who has since moved on. We start by reviewing how it’s built and what it does, then make changes without breaking what already works.",
  },
  {
    question: "Is Microsoft Access still supported?",
    answer:
      "Access is still part of the Microsoft 365 desktop apps for Windows and still receives updates. Microsoft retired the old Access web apps some years ago, but the desktop database most businesses rely on is still current. If you’re unsure about your version, we can check it for you.",
  },
  {
    question: "How many people can use an Access database at the same time?",
    answer:
      "It depends on how the database is built and where the data is stored. A well-designed Access file on an office network usually suits a small team. Once more people need it at the same time, moving the tables to SQL Server or Azure SQL lets far more people work at once, while keeping the Access forms they know.",
  },
  {
    question: "Can staff use our Access database from home?",
    answer:
      "Yes, with the right setup. Running an Access file over a VPN or from a synced folder such as Dropbox or OneDrive often leads to corruption. Safer options include moving the data to Azure SQL, using a remote desktop service, or adding a web front end for staff on the road.",
    link: {
      href: "https://www.accessexperts.com.au/blog/your-access-database-needs-a-cloud-strategy",
      label: "Why your Access database needs a cloud strategy",
    },
  },
  {
    question: "Does Microsoft Access work on a Mac?",
    answer:
      "Not directly. Access only runs on Windows, so Mac users usually run it through a Windows virtual machine or a remote desktop connection. If most of your team uses a Mac, a web front end may be a better long-term option.",
    link: {
      href: "https://www.accessexperts.com.au/blog/microsoft-access-on-mac",
      label: "Using Microsoft Access on a Mac",
    },
  },
  {
    question: "Should we replace Access with SQL Server or Power Apps?",
    answer:
      "Not always. Often the best value is keeping Access as the front end and moving the data to SQL Server. If your team mainly works on phones or in a browser, Power Apps or a web app may suit better. We’ll compare the options honestly before you spend anything.",
    link: {
      href: "/services/microsoft-power-platform/power-apps",
      label: "Our Power Apps services",
    },
  },
  {
    question: "How much does Access database work cost?",
    answer:
      "It depends on the size of the job. Small fixes and changes can take just a few hours, while a new system or a move to SQL Server is usually quoted as a project. We’ll look at what you need and give you an estimate before any work starts.",
  },
  {
    question: "Do you work outside the capital cities?",
    answer:
      "Yes. We work remotely with businesses right across Australia and come on site when it helps.",
    link: { href: "/locations", label: "Our locations" },
  },
];

const AccessFaq = () => {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: ACCESS_FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <section
      id="access-faq"
      className={styles.accessFaq}
      aria-labelledby="access-faq-heading"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className={styles.inner}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>FAQs</p>
          <h2 id="access-faq-heading" className={styles.heading}>
            Microsoft Access{" "}
            <span className={styles.accent}>questions answered</span>
          </h2>
          <p className={styles.text}>
            The questions we’re asked most about Access databases. If yours
            isn’t here, ask us directly and you’ll get a straight answer.
          </p>
          <a href="#contact" className={styles.cta}>
            Ask an Access expert
          </a>
        </header>

        <div className={styles.list}>
          {ACCESS_FAQS.map((faq) => (
            <details key={faq.question} className={styles.item}>
              <summary className={styles.question}>
                <span>{faq.question}</span>
                <span className={styles.icon}>
                  <PlusIcon />
                </span>
              </summary>
              <div className={styles.answer}>
                <p>{faq.answer}</p>
                {faq.link && (
                  <Link href={faq.link.href} className={styles.link}>
                    {faq.link.label} <ArrowIcon />
                  </Link>
                )}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AccessFaq;
