import Link from "next/link";
import React from "react";

import styles from "@/styles/footerHelp.module.scss";
const FooterHelpSection = () => {
  return (
    <div className={styles.helpSection}>
      <h3>Help</h3>
      <Link prefetch={false} href={"/contact-us"}>
        Online Enquiry Form
      </Link>
      <Link prefetch={false} href={"/faq"}>
        FAQ
      </Link>
      <Link prefetch={false} href={"/terms-and-conditions"}>
        Terms and Conditions
      </Link>
      <Link prefetch={false} href={"/privacy-policy"}>
        Privacy Policy
      </Link>
      <Link prefetch={false} href={"/refund-policy"}>
        Refund Policy
      </Link>
      <Link prefetch={false} href={"/looking-for-a-job"}>
        Looking for a Job?
      </Link>
    </div>
  );
};

export default FooterHelpSection;
