// app/looking-for-a-job/(components)/NotHiring.jsx
// Server component telling job seekers we are not hiring.
// Deliberately has no button or contact link, so it doesn't invite applications.

// Section layout and typography
import styles from "@/styles/notHiring.module.scss";

const NotHiring = () => (
  <section className={styles.notHiring} aria-labelledby="not-hiring-title">
    <p className={styles.eyebrow}>Careers at Office Experts Group</p>
    <h1 id="not-hiring-title" className={styles.title}>
      We are <span className={styles.accent}>not currently hiring</span>
    </h1>
    <p className={styles.lede}>
      There are no positions available at this point, and we are not accepting
      job applications or résumés.
    </p>
  </section>
);

export default NotHiring;
