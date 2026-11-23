// /app/services/microsoft-access/(components)/AccessIntro.jsx
// Intro: what our Access consultants do, Access explained in plain English,
// and a diagram of how a well-built (split) Access database fits together.
// Server component.

import styles from "@/styles/accessIntro.module.scss";
import AccessIntroDiagram from "../(svgs)/AccessIntroDiagram";

const ACCESS_PARTS = [
  {
    term: "Front end",
    text: "The forms, queries, reports and code your team works in. Everyone gets their own copy.",
  },
  {
    term: "Back end",
    text: "The tables that hold your data, in one place. It can stay as an Access file or move to SQL Server or Azure.",
  },
  {
    term: "Linked tables",
    text: "The connection between the two, so every copy of the front end sees the same live data.",
  },
];

const AccessIntro = () => {
  return (
    <section
      id="access-intro"
      className={styles.accessIntro}
      aria-labelledby="access-intro-heading"
    >
      <div className={styles.inner}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>
              Database analysis, design and development
            </p>
            <h2 id="access-intro-heading" className={styles.heading}>
              Microsoft Access consulting services{" "}
              <span className={styles.accent}>Australia-wide</span>
            </h2>
          </div>
          <div className={styles.copy}>
            <p>
              Our cross-industry Access database consultants each have more than
              15 years’ experience. We deliver a prompt, quality service with
              practical solutions and competitive pricing, across design,
              development, integration, support, data manipulation and
              reporting.
            </p>
            <p>
              Access lets a business build its own database: tables to hold the
              data, forms to enter it, queries to find it and reports to share
              it. It’s quick to build and cheap to run, which is why so many
              Australian businesses still rely on one. Most of the problems we
              fix come from a database that has grown well past what it was
              first built for.
            </p>
          </div>
        </header>

        <figure className={styles.figure}>
          <div className={styles.diagramScroll}>
            <div className={styles.diagramInner}>
              <AccessIntroDiagram />
            </div>
          </div>
          <figcaption className={styles.caption}>
            A well-built Access database is split in two, so more people can use
            it safely and the data can move to SQL Server or Azure as you grow.
          </figcaption>
        </figure>

        <dl className={styles.parts}>
          {ACCESS_PARTS.map((part) => (
            <div key={part.term} className={styles.part}>
              <dt className={styles.term}>{part.term}</dt>
              <dd className={styles.definition}>{part.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default AccessIntro;
