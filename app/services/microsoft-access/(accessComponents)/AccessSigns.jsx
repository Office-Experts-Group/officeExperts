// /app/services/microsoft-access/(components)/AccessSigns.jsx
// "Signs your Access database needs an expert": a compact bento of five
// common problems, each with its own spot illustration. Server component.

import Link from "next/link";

import styles from "@/styles/accessSigns.module.scss";
import {
  LimitArt,
  RemoteArt,
  RepairArt,
  SlowArt,
  UpdateArt,
} from "../(svgs)/AccessSignArt";
import { ArrowIcon } from "../(svgs)/AccessIcons";

const ACCESS_SIGNS = [
  {
    title: "It’s slow, and getting slower",
    text: "Forms take seconds to open, searches stall and reports run over lunch. It’s usually the design, not the hardware.",
    Art: SlowArt,
    tone: "lightTile",
  },
  {
    title: "“Needs to be repaired” messages",
    text: "Crashes, corrupt records and compact and repair runs that only help for a week all mean the file is struggling.",
    Art: RepairArt,
    tone: "accentTile",
  },
  {
    title: "Getting close to 2 GB",
    text: "An Access database file can’t grow past 2 GB. Once you’re close, it’s time to move the data somewhere bigger.",
    Art: LimitArt,
    tone: "darkTile",
  },
  {
    title: "It broke after an Office update",
    text: "Missing references, #Error fields and code that won’t compile after a Microsoft 365 or Windows update. We find the cause and fix it properly, not just for today.",
    Art: UpdateArt,
    tone: "darkTile",
    wide: true,
  },
  {
    title: "Staff can’t use it away from the office",
    text: (
      <>
        Running Access over a VPN, or from a synced folder like Dropbox or
        OneDrive, risks corrupting your data.{" "}
        <a href="https://www.accessexperts.com.au/blog/why-dropbox-fails-with-access-databases">
          Why cloud sync folders and Access don’t mix
        </a>
        .
      </>
    ),
    Art: RemoteArt,
    tone: "lightTile",
    wide: true,
  },
];

const AccessSigns = () => {
  return (
    <section
      id="access-signs"
      className={styles.accessSigns}
      aria-labelledby="access-signs-heading"
    >
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Sound familiar?</p>
          <h2 id="access-signs-heading" className={styles.heading}>
            Signs your Access database{" "}
            <span className={styles.accent}>needs an expert</span>
          </h2>
          <p className={styles.intro}>
            Access databases rarely fail overnight. They slow down, throw the
            odd error and get harder to change, until the one person who
            understood it moves on. These are the signs we hear about most.
          </p>
        </header>

        <ul className={styles.grid}>
          {ACCESS_SIGNS.map(({ title, text, Art, tone, wide }) => (
            <li
              key={title}
              className={`${styles.tile} ${styles[tone]} ${wide ? styles.wideTile : ""}`}
            >
              <div className={styles.art}>
                <Art />
              </div>
              <div className={styles.body}>
                <h3 className={styles.title}>{title}</h3>
                <p className={styles.text}>{text}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className={styles.footer}>
          <p>
            Most of these can be fixed without starting again. We’ll tell you
            which ones apply to your database and what it takes to fix them.
          </p>
          <div className={styles.actions}>
            <a href="#contact" className={styles.cta}>
              Ask for a database review
            </a>
            <Link
              href="/services/microsoft-access/access-database-optimisation-and-repair"
              className={styles.link}
            >
              Optimisation and repair <ArrowIcon />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AccessSigns;
