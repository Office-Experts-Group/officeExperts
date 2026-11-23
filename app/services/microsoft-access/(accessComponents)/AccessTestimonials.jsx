// /app/services/microsoft-access/(components)/AccessTestimonials.jsx
// Client testimonials for Access work: a sideways-scrolling rail of the shared
// TestimonialCard. Server component (no marquee, no duplicate slides), so
// every testimonial is in the HTML once and the rail scrolls natively.

import Link from "next/link";

import styles from "@/styles/accessTestimonials.module.scss";
import TestimonialCard from "@/components/TestimonialCard";
import { filterAndSortTestimonials } from "@/utils/filterTestimonials";
import { testimonials } from "@/testimonials";
import { ArrowIcon } from "../(svgs)/AccessIcons";

const ACCESS_TESTIMONIAL_COUNT = 10;

const AccessTestimonials = () => {
  // Access testimonials that have both a photo and some text
  const accessTestimonials = filterAndSortTestimonials(testimonials, "access")
    .filter((item) => item.image && item.content?.trim())
    .slice(0, ACCESS_TESTIMONIAL_COUNT);

  if (!accessTestimonials.length) return null;

  return (
    <section
      id="access-testimonials"
      className={styles.accessTestimonials}
      aria-labelledby="access-testimonials-heading"
    >
      <div className={styles.inner}>
        <div className={styles.top}>
          <header className={styles.header}>
            <p className={styles.eyebrow}>Client testimonials</p>
            <h2 id="access-testimonials-heading" className={styles.heading}>
              What our Access clients <span className={styles.accent}>say</span>
            </h2>
          </header>
          <Link href="/client-testimonials" className={styles.cta}>
            Read all our testimonials <ArrowIcon />
          </Link>
        </div>

        <ul
          className={styles.rail}
          tabIndex={0}
          aria-label="Client testimonials. Scroll sideways for more."
        >
          {accessTestimonials.map((testimonial, index) => (
            <li key={`${testimonial.name}-${index}`} className={styles.slide}>
              <TestimonialCard {...testimonial} index={index} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default AccessTestimonials;
