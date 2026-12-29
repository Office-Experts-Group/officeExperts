// app/services/online-solutions/(components)/OnlineSolutionsHeroMobile.jsx
// Phone version of the online solutions hero: lines of JavaScript type on and
// each one builds the next part of a customer's screen, ending in a paid
// invoice. Server component: no JavaScript and no images.
// Timing lives in styles/onlineSolutionsHeroMobile.module.scss.

// Editor, screen and keyframes
import styles from "@/styles/onlineSolutionsHeroMobile.module.scss";

const lines = ["showWebsite();", "openPortal(customer);", "takePayment(invoice);", "sendReceipt(invoice);"];

const OnlineSolutionsHeroMobile = () => (
  <div className={styles.phone}>
    {/* Decorative: the captions underneath carry the meaning */}
    <div className={styles.scene} aria-hidden="true">
      <ol className={styles.code}>
        {lines.map((line) => (
          <li key={line}>
            {line}
          </li>
        ))}
      </ol>

      <div className={styles.screen}>
        <div className={`${styles.site} ${styles.part}`}>
          <strong>Harbour Outdoor Co</strong>
          <span>Gear hire for every weekend</span>
        </div>

        <div className={`${styles.invoice} ${styles.part}`}>
          <span>Invoice 1042</span>
          <strong>$480.00</strong>
        </div>

        <div className={`${styles.pay} ${styles.part}`}>
          Pay now
        </div>

        <div className={`${styles.receipt} ${styles.part}`}>
          Payment received. Receipt sent
        </div>
      </div>
    </div>

    {/* Pause without JavaScript (WCAG 2.2.2): CSS reads the checked state */}
    <label className={styles.toggle}>
      <input type="checkbox" className={styles.pause} />
      <span className={styles.hidden}>Pause animation</span>
    </label>
  </div>
);

export default OnlineSolutionsHeroMobile;
