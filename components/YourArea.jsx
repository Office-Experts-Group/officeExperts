// components/YourArea.jsx
// Global "people in your area" section for location pages.
// Matches team members from meetTheTeam.js to the page's city and shows a photo,
// name, role and a few skills for each. Server component: no client JS beyond
// the shared AnimateOnScroll wrapper.
//
// Usage (prose is passed as children so every page keeps its own wording):
//   <YourArea place="Brisbane" locations={["brisbane"]} theme="dark">
//     <p>Page-specific intro copy...</p>
//   </YourArea>
//
// No local match? Pass `nearby` to show the closest team with an honest
// "Based in ..." note. With no local and no nearby match it renders nothing.
//
// Layout: with `compactMax` (2) or fewer photos the content sits on the left and
// the photos on the right, so a small team never leaves a large empty space.
// `imageCount` overrides the count used for the layout and grid columns; it
// defaults to the number of team members found.
import React from "react";
import Image from "next/image";

// Team data sits at the project root next to /public (its images are static
// imports, so next/image gets width, height and a blur placeholder for free)
import { teamMembers } from "@/meetTheTeam";

import styles from "@/styles/yourArea.module.scss";

// Display names for the camelCase location keys used in meetTheTeam.js.
// Add a key here whenever a team member is given a new location.
const areaNames = {
  adelaide: "Adelaide",
  brisbane: "Brisbane",
  cairns: "Cairns",
  canberra: "Canberra",
  centralCoast: "Central Coast NSW",
  darwin: "Darwin",
  goldCoast: "Gold Coast",
  melbourne: "Melbourne",
  northernRivers: "Northern Rivers NSW",
  perth: "Perth",
  richmond: "Richmond VIC",
  sydney: "Sydney",
  wollongong: "Wollongong",
};

// At or below this many photos, the side-by-side layout is used
const compactMax = 2;

// The grid never goes wider than this many columns (matches the desktop grid)
const maxColumns = 5;

// Anyone who covers at least one of `keys`, kept in meetTheTeam.js order
const membersIn = (keys = []) =>
  teamMembers.filter((member) =>
    member.location.some((key) => keys.includes(key)),
  );

// Only people whose home location (the first entry) is in `keys`
const membersBasedIn = (keys = []) =>
  teamMembers.filter((member) => keys.includes(member.location[0]));

// ["melbourne", "sydney"] -> "Melbourne and Sydney" alterations to allow for multiple locations from an array
const joinAreas = (keys) => {
  const names = keys.map((key) => areaNames[key] ?? key);
  return names.length > 1
    ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`
    : names[0];
};

const YourArea = ({
  place,
  locations = [],
  nearby = [],
  imageCount,
  eyebrow = "Your area",
  heading,
  headingAccent,
  theme = "light",
  children,
}) => {
  const local = membersIn(locations);
  const isNearby = local.length === 0;
  const members = isNearby ? membersBasedIn(nearby) : local;

  // Nothing honest to show, so leave the section out entirely
  if (!members.length) return null;

  // Use the prop when given, otherwise however many people we found
  const count = imageCount ?? members.length;
  const isCompact = count <= compactMax;

  // Default headings differ for local and nearby so the page never implies
  // a local team that does not exist
  const title =
    heading ?? (isNearby ? "Our closest specialists" : "Meet the team");
  const accent = headingAccent ?? (isNearby ? `to ${place}.` : `in ${place}.`);

  const sectionClasses = [
    styles.section,
    theme === "dark" && styles.dark,
    isCompact && styles.compact,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section className={sectionClasses}>
      <div className={styles.inner}>
        <div className={styles.content}>
          <div className={styles.header}>
            <div>
              <p className={styles.eyebrow}>{eyebrow}</p>
              <h2 className={styles.heading}>
                {title} <span className={styles.accent}>{accent}</span>
              </h2>
            </div>
            {children && <div className={styles.intro}>{children}</div>}
          </div>

          {isNearby && (
            <p className={styles.note}>Based in {joinAreas(nearby)}</p>
          )}
        </div>

        {/* --columns feeds grid-template-columns in the stylesheet */}
        <ul
          className={styles.grid}
          style={{ "--columns": Math.min(count, maxColumns) }}
        >
          {members.map((member) => (
            <li
              key={`${member.name}-${member.location[0]}`}
              className={styles.card}
            >
              <Image
                src={member.image}
                alt={`${member.name}, ${areaNames[member.location[0]]}`}
                className={styles.photo}
                placeholder="blur"
                sizes="(max-width: 766px) 50vw, 240px"
              />
              <div className={styles.details}>
                <p className={styles.name}>{member.name}</p>
                <p className={styles.role}>{member.role}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default YourArea;
