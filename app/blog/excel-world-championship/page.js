// /app/blog/excel-world-championship/page.js
import React from "react";
import Image from "next/image";
import Link from "next/link";

import Contact from "@/components/Contact";
import { generateOrganizationSchema } from "@/utils/schemaGenerators";
import { getCaseStudyBySlug } from "@/app/case-studies/caseStudies";
import scott from "@/public/team/scott.webp";
import styles from "@/styles/excelWorldChampionshipBlog.module.scss";

// Illustrations and icons drawn for this article
import HeroSvg from "./(svgs)/HeroSvg";
import FieldSvg from "./(svgs)/FieldSvg";
import ScoreSvg from "./(svgs)/ScoreSvg";
import CaseLoopSvg from "./(svgs)/CaseLoopSvg";
import { KelpieStartSvg, KelpieSolutionSvg } from "./(svgs)/KelpieSvgs";
import RoundsSvg from "./(svgs)/RoundsSvg";
import {
  IconTrendUp,
  IconFork,
  IconNoAi,
  IconCode,
  IconScribble,
  IconSteps,
  IconTable,
  IconLambda,
  IconRefresh,
  IconPlan,
  IconInput,
  IconFunction,
  IconSave,
  IconPuzzle,
  IconTicket,
  IconPlay,
  IconKeyboard,
  IconWarning,
  IconPlus,
  IconArrowRight,
  IconStopwatch,
} from "./(svgs)/Icons";

// Keep PAGE_URL, PAGE_TITLE and PAGE_DESCRIPTION in sync with layout.js.
const SITE_URL = "https://www.officeexperts.com.au";
const PAGE_URL = `${SITE_URL}/blog/excel-world-championship`;
const PAGE_TITLE = "Excel World Championship: How It Works | Office Experts";
const PAGE_DESCRIPTION =
  "Sydney's Andrew Ngai came second at the 2026 Excel World Championship. See how competitive Excel works, try a puzzle and find out how to enter for free.";
const PAGE_HEADLINE =
  "There's an Excel World Championship, and an Australian Just Came Second";
const BREADCRUMB_NAME = "Excel World Championship";
const AUTHOR_NAME = "Scott Robinson";
const WORD_COUNT = 1890;
const READING_TIME = "8 min read";
const READING_TIME_ISO = "PT8M";
const HERO_IMAGE_PATH = "/blog/excel-world-championship/og.png";
const DATE_PUBLISHED = "2026-12-28T09:00:00+11:00";
const DATE_MODIFIED = "2026-12-28T09:00:00+11:00";

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Australia/Sydney",
  });

const TOC = [
  { id: "what-is-it", label: "What is the championship?" },
  { id: "the-final", label: "Australia’s 35-point near miss" },
  { id: "how-it-works", label: "What competitors do" },
  { id: "puzzle", label: "Try one yourself" },
  { id: "how-players-think", label: "How the best players think" },
  { id: "habits", label: "What to borrow" },
  { id: "enter", label: "How to enter from Australia" },
  { id: "faq", label: "FAQs" },
  { id: "help", label: "Get Excel help" },
  { id: "related", label: "Related reading" },
];

const GLANCE = [
  {
    value: "2nd",
    label: "In the world",
    text: "Sydney actuary Andrew Ngai, on 805 points.",
  },
  {
    value: "35 points",
    label: "Off the title",
    text: "He led going into the final minute.",
  },
  {
    value: "US$100,000",
    label: "Prize fund",
    text: "With US$20,000 of it for the winner.",
  },
];

const RULES = [
  {
    Icon: IconTrendUp,
    title: "Harder questions earn more",
    text: "A standard game is worth up to 1,250 points, and 250 of those come from bonus questions.",
  },
  {
    Icon: IconFork,
    title: "You choose the order",
    text: "Players can push on to the next level or stop to collect bonus points. That decision can win or lose a final.",
  },
  {
    Icon: IconNoAi,
    title: "AI is banned",
    text: "Copilot and similar tools can’t be used to solve a case.",
  },
  {
    Icon: IconCode,
    title: "Your own tools are allowed",
    text: "Players can bring formulas and VBA code they wrote beforehand.",
  },
  {
    Icon: IconScribble,
    title: "Neatness doesn’t count",
    text: "Nobody is judging your formatting.",
  },
];

const PUZZLE_LEVELS = [
  {
    label: "Level 1",
    question: "How many steps did she take in each direction?",
  },
  {
    label: "Level 2",
    question: "How far north and how far east of the start did she finish?",
  },
  { label: "Level 3", question: "Which cell is she in now?" },
  {
    label: "Bonus",
    question: "What was the furthest north she got at any point?",
  },
];

const FAQS = [
  {
    q: "Is the Excel World Championship real?",
    a: "Yes. It’s a professional esports event with online qualifying rounds, live finals in Las Vegas and a US$100,000 prize fund in 2026.",
  },
  {
    q: "Who won the 2026 Excel World Championship?",
    a: "Zhang Yunyi of China won with 840 points. Andrew Ngai of Australia came second with 805, and Sergio Trifiletti of Italy was third with 460.",
  },
  {
    q: "Do you need to be good at maths or finance?",
    a: "No finance knowledge is needed. The cases reward logical thinking, and the easier levels can be solved with everyday functions such as LEFT, COUNTIFS and XLOOKUP.",
  },
  {
    q: "Can competitors use Copilot or other AI tools?",
    a: "No. Using AI to solve a case is against the rules. Players can use formulas and VBA code they prepared earlier.",
  },
  {
    q: "Which version of Excel do you need?",
    a: "Cases are designed to be solvable in Excel 2010 or later. Newer versions have functions that can make some levels much faster.",
  },
];

// Unknown slugs are dropped, so a renamed case study can't break the page
const caseStudyCards = ["food-manufacturer-excel-costing-workbook"]
  .map(getCaseStudyBySlug)
  .filter(Boolean)
  .map((s) => ({
    href: `/case-studies/${s.slug}`,
    kind: "Case study",
    title: s.title,
    description: s.truncatedDescription,
    imagePath: s.image,
  }));

// Cards with an Icon show it in place of a photo
const RELATED = [
  ...caseStudyCards,
  {
    href: "/blog/20-advanced-excel-shortcuts",
    kind: "Article",
    title: "20 advanced Excel shortcuts",
    description:
      "Keep your hands on the keyboard and get through everyday work faster.",
    Icon: IconKeyboard,
    imagePath: "/blog/shortcut.webp",
  },
  {
    href: "/blog/custom-excel-shortcuts-with-macros",
    kind: "Article",
    title: "10 custom Excel shortcuts using macros",
    description:
      "Build your own shortcuts for the jobs you repeat, with practical examples.",
    Icon: IconCode,
    imagePath: "/blog/custom.webp",
  },
  {
    href: "/blog/access-vs-excel",
    kind: "Article",
    title: "Microsoft Access vs Excel",
    description: "How to tell when a spreadsheet should really be a database.",
    Icon: IconTable,
    imagePath: "/blog/access-vs-excel.webp",
  },
];

function Figure({ caption, children }) {
  return (
    <figure className={styles.diagram}>
      <div className={styles.diagramScroll}>
        <div className={styles.diagramInner}>{children}</div>
      </div>
      {caption && (
        <figcaption className={styles.figCaption}>{caption}</figcaption>
      )}
    </figure>
  );
}

// Clicking a formula selects all of it, ready to copy (user-select in the SCSS)
function Formula({ children }) {
  return (
    <pre className={styles.formula}>
      <code>{children}</code>
    </pre>
  );
}

// Native <details>, so answers stay hidden without any client JavaScript
function Reveal({ summary, children }) {
  return (
    <details className={styles.reveal}>
      <summary>
        <span>{summary}</span>
        <span className={styles.revealIcon}>
          <IconPlus />
        </span>
      </summary>
      <div className={styles.revealBody}>{children}</div>
    </details>
  );
}

function ExternalLink({ href, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.inlineLink}
    >
      {children}
    </a>
  );
}

export default function ExcelWorldChampionshipBlogPost() {
  const articleSchema = {
    "@context": "https://schema.org",
    "@graph": [
      generateOrganizationSchema(),
      {
        "@type": "WebPage",
        "@id": `${PAGE_URL}#webpage`,
        url: PAGE_URL,
        name: PAGE_TITLE,
        description: PAGE_DESCRIPTION,
        isPartOf: { "@id": `${SITE_URL}#website` },
        breadcrumb: { "@id": `${PAGE_URL}#breadcrumb` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: `${SITE_URL}${HERO_IMAGE_PATH}`,
        },
        datePublished: DATE_PUBLISHED,
        dateModified: DATE_MODIFIED,
        inLanguage: "en-AU",
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${PAGE_URL}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: "Blog",
            item: `${SITE_URL}/blog`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: BREADCRUMB_NAME,
            item: PAGE_URL,
          },
        ],
      },
      {
        "@type": "Article",
        "@id": `${PAGE_URL}#article`,
        mainEntityOfPage: { "@id": `${PAGE_URL}#webpage` },
        headline: PAGE_HEADLINE,
        description: PAGE_DESCRIPTION,
        image: `${SITE_URL}${HERO_IMAGE_PATH}`,
        author: {
          "@type": "Person",
          name: AUTHOR_NAME,
          url: `${SITE_URL}/meet-the-team`,
        },
        publisher: { "@id": `${SITE_URL}#organization` },
        datePublished: DATE_PUBLISHED,
        dateModified: DATE_MODIFIED,
        articleSection: "Excel",
        keywords: [
          "Excel World Championship",
          "Andrew Ngai",
          "competitive Excel",
        ],
        wordCount: WORD_COUNT,
        timeRequired: READING_TIME_ISO,
        inLanguage: "en-AU",
        about: [
          {
            "@type": "Thing",
            name: "Microsoft Excel World Championship",
            sameAs: "https://excel-esports.com/",
          },
          {
            "@type": "Thing",
            name: "Microsoft Excel",
            sameAs: "https://en.wikipedia.org/wiki/Microsoft_Excel",
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      <div className={styles.page}>
        {/* Hero */}
        <div className={styles.hero}>
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <h1 className={styles.title}>
                There’s an Excel World Championship,{" "}
                <span className={styles.accent}>
                  and an Australian Just Came Second
                </span>
              </h1>
              <p className={styles.heroLede}>
                Earlier this month, twelve people sat down at laptops in a Las
                Vegas esports arena, with a crowd chanting and a commentary team
                calling the action. The game was Microsoft Excel.
              </p>
              <div className={styles.byline}>
                <span className={styles.avatar} aria-hidden="true">
                  <Image src={scott} alt={AUTHOR_NAME} width={38} height={38} />
                </span>
                <div className={styles.bylineText}>
                  <span className={styles.bylineName}>By {AUTHOR_NAME}</span>
                  <span className={styles.bylineMeta}>
                    {formatDate(DATE_PUBLISHED)} · {READING_TIME}
                  </span>
                </div>
              </div>
            </div>
            <div className={styles.heroArt}>
              <HeroSvg />
            </div>
          </div>
        </div>

        {/* At a glance */}
        <div className={styles.glanceGrid}>
          {GLANCE.map((g) => (
            <div key={g.label} className={styles.glanceCard}>
              <p className={styles.glanceValue}>{g.value}</p>
              <p className={styles.glanceLabel}>{g.label}</p>
              <p className={styles.glanceText}>{g.text}</p>
            </div>
          ))}
        </div>

        <div className={styles.layout}>
          <nav className={styles.toc} aria-label="Contents">
            <p className={styles.tocTitle}>In this article</p>
            <ul>
              {TOC.map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`}>{t.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <article className={styles.article}>
            {/* Introduction, continuing from the hero */}
            <div className={styles.intro}>
              <p>
                Forty minutes later, Sydney actuary Andrew Ngai had finished
                second in the world. He led going into the final minute and lost
                by 35 points.
              </p>
              <p>
                If you use Excel every week and had no idea this existed, you’re
                in good company. Here’s what the competition is, what the
                players actually do, and a small puzzle to see how you’d go.
              </p>
            </div>

            {/* What is it */}
            <section
              id="what-is-it"
              className={styles.section}
              aria-labelledby="what-is-it-heading"
            >
              <h2 id="what-is-it-heading">
                What is the{" "}
                <span className={styles.accent}>
                  Microsoft Excel World Championship?
                </span>
              </h2>
              <p>
                The{" "}
                <ExternalLink href="https://excel-esports.com/">
                  Microsoft Excel World Championship
                </ExternalLink>
                , or MEWC, is an annual competition where players race to solve
                puzzles in Excel. It grew out of financial modelling contests,
                but you don’t need a finance background to play. The puzzles are
                closer to an escape room than a budget.
              </p>
              <p>
                The season starts online in January and ends with live finals at
                the HyperX Arena in the Luxor hotel, Las Vegas. This is how the
                2026 finals narrowed down:
              </p>

              <Figure caption="Every dot is one player.">
                <FieldSvg />
              </Figure>

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th scope="col">Stage</th>
                      <th scope="col">Players</th>
                      <th scope="col">What happened</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row">Quarterfinals</th>
                      <td>97</td>
                      <td>
                        Two 30-minute games, with the scores added together
                      </td>
                    </tr>
                    <tr>
                      <th scope="row">Semifinals</th>
                      <td>24</td>
                      <td>
                        Two games of 12, with the lowest-ranked player knocked
                        out every five minutes
                      </td>
                    </tr>
                    <tr>
                      <th scope="row">Final</th>
                      <td>12</td>
                      <td>
                        One 40-minute game, with knockouts every five minutes
                        until six players remained
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p>
                The total prize fund was US$100,000, with US$20,000 for the
                winner and US$10,000 for second place.
              </p>
            </section>

            {/* The final */}
            <section
              id="the-final"
              className={styles.section}
              aria-labelledby="the-final-heading"
            >
              <h2 id="the-final-heading">
                How Australia came{" "}
                <span className={styles.accent}>
                  within 35 points of the title
                </span>
              </h2>
              <p>
                Andrew Ngai, nicknamed “The Annihilator”, is a director at the
                consulting firm Taylor Fry. He won the world title three years
                running, in 2021, 2022 and 2023. This year he won all five of
                his group stage matches, which took him straight to the
                semifinals.
              </p>
              <p>
                The final had an early shock. Defending champion Diarmuid Early
                of Ireland, the favourite for many in the room, was the second
                player eliminated. Ngai and China’s Zhang Yunyi then pulled well
                clear of everyone else.
              </p>
              <p>
                Ngai was ahead on 805 points as the clock ran down. In the final
                minute, Zhang submitted enough correct answers to jump to 840.
              </p>

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th scope="col">Place</th>
                      <th scope="col">Player</th>
                      <th scope="col">Country</th>
                      <th scope="col">Main levels</th>
                      <th scope="col">Bonus questions</th>
                      <th scope="col">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>1</td>
                      <th scope="row">Zhang Yunyi</th>
                      <td>China</td>
                      <td>660</td>
                      <td>180</td>
                      <td>
                        <strong>840</strong>
                      </td>
                    </tr>
                    <tr>
                      <td>2</td>
                      <th scope="row">Andrew Ngai</th>
                      <td>Australia</td>
                      <td>660</td>
                      <td>145</td>
                      <td>
                        <strong>805</strong>
                      </td>
                    </tr>
                    <tr>
                      <td>3</td>
                      <th scope="row">Sergio Trifiletti</th>
                      <td>Italy</td>
                      <td>340</td>
                      <td>120</td>
                      <td>
                        <strong>460</strong>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className={styles.tableNote}>
                Source:{" "}
                <ExternalLink href="https://mewc.wiki.gg/wiki/Microsoft_Excel_World_Championship_2026">
                  Microsoft Excel Esport Wiki
                </ExternalLink>
              </p>

              <p>
                The two leaders scored exactly the same on the main levels. The
                world title came down to bonus questions.
              </p>

              <Figure>
                <ScoreSvg />
              </Figure>

              <p>
                Ngai wasn’t the only Australian in Las Vegas, either. Six others
                made the quarterfinals, led by Grayson Huynh, who finished 24th
                out of 97.
              </p>
              <p>
                As an Australian company that has worked with Excel since 2000,
                we were pretty happy with that result.
              </p>
            </section>

            {/* How it works */}
            <section
              id="how-it-works"
              className={styles.section}
              aria-labelledby="how-it-works-heading"
            >
              <h2 id="how-it-works-heading">
                What do competitors{" "}
                <span className={styles.accent}>actually do?</span>
              </h2>
              <p>
                Every game is built around a “case”. You receive a workbook
                containing a story, some data and a series of levels that get
                harder as you go. You work out each answer in Excel, submit it
                to the competition website and find out straight away whether
                you’re right.
              </p>

              <Figure>
                <CaseLoopSvg />
              </Figure>

              <p>
                The themes can be strange. One case this season had players
                digging through layers of dirt for dinosaur fossils while
                managing a team of workers. The final, called Stubborn Snails,
                asked them to rebuild the inner workings of an old game console,
                step by step, inside a spreadsheet.
              </p>
              <p>A few rules shape how people play:</p>

              <ul className={styles.ruleGrid}>
                {RULES.map((r) => (
                  <li key={r.title} className={styles.ruleCard}>
                    <span className={styles.badge}>
                      <r.Icon />
                    </span>
                    <div>
                      <h3 className={styles.cardHeading}>{r.title}</h3>
                      <p className={styles.cardText}>{r.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {/* Puzzle */}
            <section
              id="puzzle"
              className={styles.section}
              aria-labelledby="puzzle-heading"
            >
              <h2 id="puzzle-heading">
                Try one <span className={styles.accent}>yourself</span>
              </h2>
              <p>
                We’ve written a miniature case in the same spirit. Levels 1 to 3
                work in any version of Excel.
              </p>

              <div className={styles.puzzle}>
                <h3 className={styles.puzzleTitle}>The Wandering Kelpie</h3>
                <p className={styles.puzzleText}>
                  A kelpie has slipped out of the yard. Her tracker recorded
                  each step as a letter: N for north, S for south, E for east
                  and W for west. Each step moves her one cell on your
                  worksheet, and north is up.
                </p>
                <p className={styles.puzzleText}>
                  She started in cell <strong>F10</strong>. Her trail was:
                </p>
                <p className={styles.trail}>
                  <code>NNENNEESSSWEN</code>
                </p>
                <div className={styles.puzzleMap}>
                  <KelpieStartSvg />
                </div>
                <dl className={styles.levelGrid}>
                  {PUZZLE_LEVELS.map((l) => (
                    <div key={l.label} className={styles.levelCard}>
                      <dt>{l.label}</dt>
                      <dd>{l.question}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <p>
                Have a go before you open the answers. If you can get through
                Level 3 without counting on your fingers, you’re thinking like a
                competitor.
              </p>

              <h3 className={styles.subHeading}>The solution</h3>
              <p>
                Put the trail in cell A2, and type N, S, E and W into cells B1
                to E1. Click a formula to select all of it.
              </p>

              <Reveal summary="Level 1: steps in each direction">
                <p>Enter this in B2 and drag it across to E2:</p>
                <Formula>{`=LEN($A2)-LEN(SUBSTITUTE($A2,B$1,""))`}</Formula>
                <p>
                  It removes one letter from the trail and measures how much
                  shorter the text becomes. The answers are{" "}
                  <strong>5 north, 3 south, 4 east and 1 west</strong>.
                </p>
              </Reveal>

              <Reveal summary="Level 2: distance from the start">
                <p>Subtract the opposites:</p>
                <Formula>{`=B2-C2`}</Formula>
                <Formula>{`=D2-E2`}</Formula>
                <p>
                  She finished <strong>2 north and 3 east</strong> of the start.
                </p>
              </Reveal>

              <Reveal summary="Level 3: where she is now">
                <p>
                  Row 10 and column 6 are the starting point, F10. Moving north
                  reduces the row number, and moving east increases the column
                  number:
                </p>
                <Formula>{`=ADDRESS(10-(B2-C2),6+(D2-E2),4)`}</Formula>
                <p>
                  She’s in cell <strong>I8</strong>.
                </p>
              </Reveal>

              <Reveal summary="Bonus: the furthest north she got">
                <p>
                  This one needs every step in order, so the totals from Level 1
                  won’t help. In Microsoft 365 or Excel 2024, one formula does
                  it:
                </p>
                <Formula>{`=MAX(0,SCAN(0,MID(A2,SEQUENCE(LEN(A2)),1),LAMBDA(pos,move,pos+(move="N")-(move="S"))))`}</Formula>
                <p>
                  It splits the trail into single letters, keeps a running
                  position and returns the highest value. The answer is{" "}
                  <strong>4 north</strong>.
                </p>
                <Figure caption="The full trail, from F10 to I8.">
                  <KelpieSolutionSvg />
                </Figure>
              </Reveal>

              <p className={styles.puzzleOutro}>
                Now imagine seven levels of that, with someone being knocked out
                every five minutes.
              </p>
            </section>

            {/* How players think */}
            <section
              id="how-players-think"
              className={styles.section}
              aria-labelledby="how-players-think-heading"
            >
              <h2 id="how-players-think-heading">
                How the best{" "}
                <span className={styles.accent}>players think</span>
              </h2>
              <p>
                Knowing hundreds of functions helps less than you might expect.
                In an earlier interview, Ngai said that{" "}
                <ExternalLink href="https://totum.com/news/theres-a-world-championship-for-excel-spreadsheets">
                  “keeping it simple can be quite effective”
                </ExternalLink>
                . What separates the top players is how they set up a problem.
              </p>

              <div className={styles.thinkGrid}>
                <div className={`${styles.thinkCard} ${styles.thinkAccent}`}>
                  <IconSteps />
                  <h3>They build for the next question</h3>
                  <p>
                    In our kelpie puzzle, the Level 1 answers feed Levels 2 and
                    3. Strong players look for that from the start, so each
                    level gives them a head start on the one after.
                  </p>
                </div>
                <div className={styles.thinkCard}>
                  <IconTable />
                  <h3>They pick a style</h3>
                  <p>
                    Some players work through a problem in tables, one visible
                    step at a time. Others, often with a programming background,
                    pack the logic into a single formula. Both approaches win
                    games.
                  </p>
                </div>
                <div className={styles.thinkCard}>
                  <IconLambda />
                  <h3>They reuse their best work</h3>
                  <p>
                    Excel’s LAMBDA function lets you turn a formula into your
                    own named function. Competitors keep personal libraries of
                    them, ready for common tasks such as splitting text or
                    reading a map.
                  </p>
                </div>
                <div className={`${styles.thinkCard} ${styles.thinkAccent}`}>
                  <IconRefresh />
                  <h3>They keep up with Excel</h3>
                  <p>
                    Excel changes, and the winning strategies change with it. In
                    September, Microsoft began{" "}
                    <a
                      href="https://techcommunity.microsoft.com/blog/microsoft365insiderblog/put-multiple-values-in-one-cell-with-lists-and-arrays-in-excel/4559395"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      testing cells that can hold more than one value
                    </a>
                    . It’s only available in the Beta Channel so far, so keep it
                    out of important workbooks, but expect players to be
                    practising with it.
                  </p>
                </div>
              </div>
            </section>

            {/* Habits */}
            <section
              id="habits"
              className={styles.section}
              aria-labelledby="habits-heading"
            >
              <h2 id="habits-heading">
                What to borrow for{" "}
                <span className={styles.accent}>your own spreadsheets</span>
              </h2>
              <p>
                You probably won’t need to track a kelpie at work. These habits
                still carry over:
              </p>

              <ul className={styles.habitList}>
                <li>
                  <span className={styles.badge}>
                    <IconPlan />
                  </span>
                  <div>
                    <h3 className={styles.cardHeading}>Plan before you type</h3>
                    <p className={styles.cardText}>
                      Ask what the spreadsheet will need to answer next month as
                      well as today.
                    </p>
                  </div>
                </li>
                <li>
                  <span className={styles.badge}>
                    <IconInput />
                  </span>
                  <div>
                    <h3 className={styles.cardHeading}>
                      Put inputs in their own cells
                    </h3>
                    <p className={styles.cardText}>
                      Our Level 1 formula works for all four directions because
                      it reads the letter from the heading. Change the heading
                      and the answer updates.
                    </p>
                  </div>
                </li>
                <li>
                  <span className={styles.badge}>
                    <IconFunction />
                  </span>
                  <div>
                    <h3 className={styles.cardHeading}>
                      Learn a few functions well
                    </h3>
                    <p className={styles.cardText}>
                      XLOOKUP, SUMIFS, FILTER and basic text functions cover a
                      lot of everyday work.
                    </p>
                  </div>
                </li>
                <li>
                  <span className={styles.badge}>
                    <IconSave />
                  </span>
                  <div>
                    <h3 className={styles.cardHeading}>
                      Stop rewriting the same formula
                    </h3>
                    <p className={styles.cardText}>
                      If you use it every week, save it as a named function, a
                      template or a{" "}
                      <Link
                        href="/services/vba-macro-development"
                        className={styles.inlineLink}
                      >
                        macro
                      </Link>
                      .
                    </p>
                  </div>
                </li>
              </ul>

              <div className={styles.callout} role="note">
                <span className={styles.badge}>
                  <IconWarning />
                </span>
                <div>
                  <p className={styles.calloutTitle}>
                    There’s one competition habit to leave in Las Vegas:
                    building something only you understand.
                  </p>
                  <p className={styles.calloutText}>
                    A competitor’s workbook has to survive 30 minutes. Yours may
                    need to last for years and make sense to whoever takes over.
                    Clear steps, labels and checks matter more than clever
                    formulas, and they help you avoid the{" "}
                    <Link
                      href="/blog/spreadsheet-errors-in-excel"
                      className={styles.inlineLink}
                    >
                      spreadsheet errors that cost businesses money
                    </Link>
                    .
                  </p>
                </div>
              </div>

              <p>
                We see what happens when a workbook outgrows its original
                design. One community services provider came to us with a linked
                workbook that had passed 360MB and took minutes to open. We{" "}
                <Link
                  href="/case-studies/community-services-excel-consolidation-rebuild"
                  className={styles.inlineLink}
                >
                  rebuilt it around Power Query
                </Link>
                , and data from its four locations now comes together with a
                single refresh.
              </p>
            </section>

            {/* Enter */}
            <section
              id="enter"
              className={styles.section}
              aria-labelledby="enter-heading"
            >
              <h2 id="enter-heading">
                How to enter{" "}
                <span className={styles.accent}>from Australia</span>
              </h2>
              <p>
                Australia has its own national championship, and it’s free.
                Andrew Ngai is the current champion, so the standard at the top
                is fairly high.
              </p>
              <p>
                The first qualification round for 2027 runs from{" "}
                <strong>14 to 17 January</strong> (London time). You choose when
                to start within that window, then have 30 minutes to solve one
                case. If you miss it, more rounds open in March, May, July and
                September.
              </p>

              <Figure caption="2027 Australian qualification rounds. Dates are London time.">
                <RoundsSvg />
              </Figure>

              <p>
                To enter, you need to be an Australian citizen or resident aged
                18 or over. The winner earns a place in the 2027 quarterfinals
                in Las Vegas.
              </p>

              <h3 className={styles.subHeading}>Three ways to get started</h3>
              <div className={styles.startGrid}>
                <div className={styles.startCard}>
                  <span className={styles.startIcon}>
                    <IconPuzzle />
                  </span>
                  <h4>Play a free practice case</h4>
                  <p className={styles.cardText}>
                    The{" "}
                    <ExternalLink href="https://excel-esports.com/australia/">
                      Australia Excel Championship page
                    </ExternalLink>{" "}
                    links to several, including lookups and text functions.
                  </p>
                </div>
                <div className={styles.startCard}>
                  <span className={styles.startIcon}>
                    <IconTicket />
                  </span>
                  <h4>Register for a qualification round</h4>
                  <p className={styles.cardText}>
                    You’ll find the free ticket on the same page.
                  </p>
                </div>
                <div className={styles.startCard}>
                  <span className={styles.startIcon}>
                    <IconPlay />
                  </span>
                  <h4>Watch the pros</h4>
                  <p className={styles.cardText}>
                    The{" "}
                    <ExternalLink href="https://www.youtube.com/watch?v=DK2ZAsUjzT0">
                      2026 semifinals and final
                    </ExternalLink>{" "}
                    are on YouTube. For a shorter introduction, Phil Edwards’
                    video{" "}
                    <ExternalLink href="https://www.youtube.com/watch?v=dGl-77kd014">
                      I went to the Microsoft Excel World Championship
                    </ExternalLink>{" "}
                    follows this year’s event from the point of view of a
                    complete newcomer.
                  </p>
                </div>
              </div>
            </section>

            {/* FAQ */}
            <section
              id="faq"
              className={styles.section}
              aria-labelledby="faq-heading"
            >
              <h2 id="faq-heading">
                Frequently asked{" "}
                <span className={styles.accent}>questions</span>
              </h2>
              {FAQS.map((f) => (
                <Reveal key={f.q} summary={f.q}>
                  <p>{f.a}</p>
                </Reveal>
              ))}
            </section>

            {/* Help */}
            <section
              id="help"
              className={styles.section}
              aria-labelledby="help-heading"
            >
              <div className={styles.ctaBand}>
                <div className={styles.ctaCopy}>
                  <h2 id="help-heading" className={styles.ctaTitle}>
                    Need Excel help{" "}
                    <span className={styles.accent}>
                      without the countdown clock?
                    </span>
                  </h2>
                  <p className={styles.ctaText}>
                    Most Excel problems at work don’t come with a crowd, but
                    they can feel just as urgent. We can fix a formula that has
                    stopped working, replace a slow manual process or build a{" "}
                    <Link href="/services/microsoft-excel/custom-excel-development">
                      custom Excel solution
                    </Link>{" "}
                    around the way your team works. If you’d rather build the
                    skills yourselves, we also offer{" "}
                    <Link href="/microsoft-support-and-training-australia">
                      Excel support and training
                    </Link>{" "}
                    using your own files.
                  </p>
                  <p className={styles.ctaText}>
                    Tell us what you need. The initial consultation is free.
                  </p>
                  <a href="#contact" className={styles.ctaButton}>
                    Talk to an Excel consultant
                  </a>
                </div>
                <span className={styles.ctaIcon} aria-hidden="true">
                  <IconStopwatch />
                </span>
              </div>

              <div className={styles.authorBox}>
                <span
                  className={`${styles.avatar} ${styles.avatarLarge}`}
                  aria-hidden="true"
                >
                  <Image src={scott} alt={AUTHOR_NAME} width={56} height={56} />
                </span>
                <div>
                  <p className={styles.authorTitle}>About the author</p>
                  <p className={styles.authorName}>{AUTHOR_NAME}</p>
                  <p className={styles.cardText}>
                    Scott founded Office Experts Group, an Australian Microsoft
                    consultancy, in 2000. With decades of experience in design,
                    programming and consulting, he helps businesses get more
                    from their Microsoft technology.
                  </p>
                </div>
              </div>
            </section>

            {/* Related */}
            <section
              id="related"
              className={styles.section}
              aria-labelledby="related-heading"
            >
              <h2 id="related-heading">
                Related <span className={styles.accent}>reading</span>
              </h2>
              <div className={styles.relatedGrid}>
                {RELATED.map((r) => (
                  <Link
                    key={r.href}
                    href={r.href}
                    className={styles.relatedCard}
                  >
                    <span className={styles.relatedMedia}>
                      {r.imagePath ? (
                        <Image
                          src={r.imagePath}
                          alt={r.title}
                          fill
                          sizes="(min-width: 820px) 400px, 100vw"
                        />
                      ) : (
                        <r.Icon />
                      )}
                    </span>
                    <span className={styles.relatedBody}>
                      <span className={styles.relatedKind}>{r.kind}</span>
                      <span className={styles.relatedTitle}>{r.title}</span>
                      <span className={styles.relatedText}>
                        {r.description}
                      </span>
                      <span className={styles.relatedMore}>
                        {r.kind === "Case study"
                          ? "View case study"
                          : "Read article"}
                        <IconArrowRight />
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          </article>
        </div>
      </div>
      <Contact />
    </>
  );
}
