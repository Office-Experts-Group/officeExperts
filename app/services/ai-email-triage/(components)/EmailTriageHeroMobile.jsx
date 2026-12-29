// app/services/ai-email-triage/(components)/EmailTriageHeroMobile.jsx
// Phone version of the AI email triage hero: a flat inbox list that tags its own
// emails, reorders them by priority and then shows what happened to each one.
// Server component: no JavaScript is shipped and there are no images to load.
// Timing lives in styles/emailTriageHeroMobile.module.scss.

// Stage, rows and keyframes
import styles from "@/styles/emailTriageHeroMobile.module.scss";

// In the order they arrive. The stylesheet moves each tone to its sorted place
const emails = [
  { tone: "enquiry", from: "New customer", subject: "Can you quote for 20 users?", tag: "Enquiry", action: "Added to your CRM" },
  { tone: "later", from: "A supplier", subject: "Our spring newsletter", tag: "Low", action: "Summarised for later" },
  { tone: "urgent", from: "A client", subject: "Our site is down", tag: "Urgent", action: "Alerted in Teams" },
  { tone: "invoice", from: "Accounts", subject: "The invoice is wrong", tag: "Invoice", action: "Filed to Accounts" },
];

const EmailTriageHeroMobile = () => (
  <div className={styles.phone}>
    {/* Decorative: the captions underneath carry the meaning */}
    <div className={styles.scene} aria-hidden="true">
      <div className={styles.head}>
        <span className={styles.inbox}>Shared inbox</span>
        <span className={styles.status}>
          <span className={styles.unread}>47 unread</span>
          <span className={styles.sorted}>Sorted by priority</span>
        </span>
      </div>

      <div className={styles.list}>
        {emails.map((email) => (
          <div key={email.tone} className={`${styles.row} ${styles[email.tone]}`}>
            <span className={styles.from}>{email.from}</span>
            <span className={styles.tag}>{email.tag}</span>
            <span className={styles.line}>
              <span className={styles.subject}>{email.subject}</span>
              <span className={styles.action}>→ {email.action}</span>
            </span>
          </div>
        ))}
        {/* The light that reads down the list */}
        <span className={styles.reader} />
      </div>
    </div>

    {/* Pause without JavaScript (WCAG 2.2.2): CSS reads the checked state */}
    <label className={styles.toggle}>
      <input type="checkbox" className={styles.pause} />
      <span className={styles.hidden}>Pause animation</span>
    </label>
  </div>
);

export default EmailTriageHeroMobile;
