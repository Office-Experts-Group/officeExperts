// /app/services/microsoft-access/(components)/AccessFit.jsx
// "Is Access right for your needs?": a plain-English comparison of Access on
// its own, Access with a SQL Server back end, and a web or Power Apps rebuild.
// One semantic table for every screen size; below 767px each row stacks and
// the column names come from data-label. Server component.

import Link from "next/link";

import styles from "@/styles/accessFit.module.scss";
import { ArrowIcon, CheckIcon } from "../(svgs)/AccessIcons";

const ACCESS_FIT_COLUMNS = [
  { id: "solo", label: "Access on its own" },
  {
    id: "sql",
    label: "Access with SQL Server or Azure",
    tag: "Often the sweet spot",
  },
  { id: "web", label: "Web app or Power Apps" },
];

const ACCESS_FIT_ROWS = [
  {
    label: "Best for",
    solo: "Small teams on one office network",
    sql: "Growing teams who like their Access forms",
    web: "Staff on phones, tablets and browsers",
  },
  {
    label: "People using it at once",
    solo: "A handful, depending on the design",
    sql: "Many more, because the server does the heavy lifting",
    web: "Scales with the platform you choose",
  },
  {
    label: "How much data",
    solo: "Up to 2 GB per database file",
    sql: "Far more, depending on your SQL Server edition",
    web: "Depends on the data platform behind it",
  },
  {
    label: "Working away from the office",
    solo: "Unreliable over a VPN or a cloud sync folder",
    sql: "Works from home and other sites with the right setup",
    web: "Built for it",
  },
  {
    label: "Cost to build and change",
    solo: "Lowest",
    sql: "Low to moderate",
    web: "Highest",
  },
  {
    label: "Keeps your current database",
    solo: "Yes",
    sql: "Yes, your forms and reports stay",
    web: "No, it’s a rebuild",
  },
];

const ACCESS_STRENGTHS = [
  "Managing your business data",
  "Structuring and querying it",
  "Several people using it at once",
  "Reports your team can run themselves",
];

const AccessFit = () => {
  return (
    <section
      id="access-fit"
      className={styles.accessFit}
      aria-labelledby="access-fit-heading"
    >
      <div className={styles.inner}>
        <div className={styles.top}>
          <header className={styles.header}>
            <p className={styles.eyebrow}>Let us help</p>
            <h2 id="access-fit-heading" className={styles.heading}>
              Is Access right{" "}
              <span className={styles.accent}>for your needs?</span>
            </h2>
            <p className={styles.intro}>
              Our team of Access professionals can advise on every part of
              Access programming, and tell you honestly whether Access is still
              the right tool for your business. Here’s how the usual options
              compare.
            </p>
          </header>

          <aside
            className={styles.aside}
            aria-labelledby="access-fit-strengths"
          >
            <h3 id="access-fit-strengths" className={styles.asideTitle}>
              What Access does well
            </h3>
            <ul className={styles.strengths}>
              {ACCESS_STRENGTHS.map((item) => (
                <li key={item}>
                  <CheckIcon />
                  {item}
                </li>
              ))}
            </ul>
            <div className={styles.asideLinks}>
              <Link
                href="/services/microsoft-access/is-access-right-for-your-company"
                className={styles.link}
              >
                Is Access right for your company? <ArrowIcon />
              </Link>
              <a
                href="https://www.accessexperts.com.au/blog/access-vs-excel"
                className={styles.link}
              >
                Access or Excel? <ArrowIcon />
              </a>
            </div>
          </aside>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption className={styles.caption}>
              Comparing Access on its own, Access with a SQL Server back end,
              and a web or Power Apps rebuild
            </caption>
            <thead>
              <tr>
                <td className={styles.corner} />
                {ACCESS_FIT_COLUMNS.map((col) => (
                  <th
                    key={col.id}
                    scope="col"
                    className={col.tag ? styles.highlightHead : undefined}
                  >
                    {col.tag && <span className={styles.tag}>{col.tag}</span>}
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ACCESS_FIT_ROWS.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  {ACCESS_FIT_COLUMNS.map((col) => (
                    <td
                      key={col.id}
                      data-label={col.label}
                      className={col.tag ? styles.highlight : undefined}
                    >
                      {row[col.id]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className={styles.note}>
          Not sure which fits?{" "}
          <a href="#contact">Tell us how your team works</a> and we’ll recommend
          an option, even if it isn’t Access. Or{" "}
          <Link href="/meet-the-team">meet our team</Link> first.
        </p>
      </div>
    </section>
  );
};

export default AccessFit;
