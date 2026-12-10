// app/services/microsoft-word/template-health-check/(scanner)/scoreReport.js
// Runs a set of rules against a file's facts and turns the results into a
// report: a score out of 100, a band, per-category scores, findings, passed
// checks, checks that don't apply, and notes. Shared by the Word and PDF
// checks.
//
// How the score works:
// 1. Each rule passes, finds an issue, or is N/A (doesn't apply to this file).
// 2. Each category starts at its weight and loses the cost of its issues.
//    When only a few of its checks apply, each one counts for more (see
//    categoryBudget), so a category can't stay full just because most of
//    its checks had nothing to look at.
// 3. Categories with nothing to check are N/A and left out entirely; the
//    total is scaled back up to 100 from the categories that remain.
// 4. Issues beyond a category's maximum still count against the total at
//    half weight (OVERFLOW_SHARE). Without this, a file that's bad in every
//    way scores the same as one that's merely bad, because the category
//    can't go below zero.
// 5. Each critical issue takes CRITICAL_PENALTY points off the total, and
//    critical issues cap it (CRITICAL_CAPS), so a file with a serious
//    problem can't be called healthy however clean the rest is.

const SEVERITY_ORDER = { critical: 0, warning: 1, tip: 2 };
const MAX_EXAMPLES = 8;
// Even one instance of a problem costs at least this share of a rule's points
const MIN_SCALE = { critical: 0.6, warning: 0.35, tip: 0.3 };
// Highest possible score with 0, 1, 2 and 3+ critical issues
const CRITICAL_CAPS = [100, 79, 64, 49];
// Points off the total for each critical issue, on top of its category cost
const CRITICAL_PENALTY = 6;
// Share of the points lost beyond a category's maximum that still counts
const OVERFLOW_SHARE = 0.5;

const clamp01 = (n) => Math.max(0, Math.min(1, n));
const round1 = (n) => Math.round(n * 10) / 10;

// Score bands. `tone` maps to colour classes in the stylesheet.
const BANDS = [
  {
    min: 85,
    id: "healthy",
    tone: "good",
    label: "Healthy",
    summary: (noun) =>
      `This ${noun} is in good shape. A few small tweaks will keep it that way.`,
  },
  {
    min: 65,
    id: "tidy",
    tone: "fair",
    label: "Needs a tidy-up",
    summary: (noun) =>
      `This ${noun} is mostly sound, with issues that will cause formatting headaches over time.`,
  },
  {
    min: 40,
    id: "attention",
    tone: "poor",
    label: "Needs attention",
    summary: (noun) =>
      `This ${noun} has several issues that are likely causing inconsistent results for your users.`,
  },
  {
    min: 0,
    id: "rebuild",
    tone: "poor",
    label: "Consider a rebuild",
    summary: (noun) =>
      `This ${noun} has serious issues throughout. A rebuild is often quicker than a clean-up.`,
  },
];

// Calls an optional rule or category function, treating errors as "applies"
// so a faulty applicability test never hides a real check
const safeApplies = (fn, facts, ctx, label) => {
  if (typeof fn !== "function") return true;
  try {
    return fn(facts, ctx) !== false;
  } catch (error) {
    console.warn(
      `Template checker: applicability test for "${label}" failed`,
      error,
    );
    return true;
  }
};

// Points a category's issues are measured against. Normally the category's
// weight; when its applicable checks are worth less than that, their total
// (but never less than half the weight, so one small issue can't empty it).
const categoryBudget = (weight, applicablePoints) =>
  Math.min(weight, Math.max(applicablePoints, weight * 0.5));

// Runs every rule, catching any that fail so one bad rule never stops a scan
const runRules = (rules, facts, ctx, kind, naCategoryReasons) => {
  const findings = [];
  const passed = [];
  const notApplicable = [];
  // Points of every rule that was actually evaluated, by category
  const applicablePoints = new Map();

  for (const rule of rules) {
    if (rule.for && rule.for !== kind) continue;
    const passTitle =
      typeof rule.passTitle === "function"
        ? rule.passTitle(facts)
        : rule.passTitle;

    // N/A: the whole category doesn't apply, or this rule doesn't
    const categoryNa = naCategoryReasons.has(rule.category);
    if (categoryNa || !safeApplies(rule.applies, facts, ctx, rule.id)) {
      const own =
        typeof rule.naTitle === "function"
          ? rule.naTitle(facts, ctx)
          : rule.naTitle;
      // The rule's own reason when it has one, otherwise its category's
      const reason =
        own ||
        (categoryNa && naCategoryReasons.get(rule.category)) ||
        "Doesn’t apply to this file";
      notApplicable.push({
        id: rule.id,
        category: rule.category,
        title: passTitle,
        reason,
      });
      continue;
    }

    let result = null;
    try {
      result = rule.check(facts, ctx);
    } catch (error) {
      console.warn(`Template checker: rule "${rule.id}" was skipped`, error);
      continue;
    }
    applicablePoints.set(
      rule.category,
      (applicablePoints.get(rule.category) || 0) + rule.points,
    );

    if (!result) {
      passed.push({ id: rule.id, category: rule.category, title: passTitle });
      continue;
    }

    // Group repeated examples: "Company: “[Company]” (×12)"
    const tally = new Map();
    for (const example of result.examples || [])
      tally.set(example, (tally.get(example) || 0) + 1);
    const examples = Array.from(tally, ([example, n]) =>
      n > 1 ? `${example} (×${n})` : example,
    );
    const severity = result.severity || rule.severity;
    findings.push({
      id: rule.id,
      category: rule.category,
      severity,
      title: result.title || rule.title || passTitle,
      why: rule.why,
      fix: rule.fix,
      examples: examples.slice(0, MAX_EXAMPLES),
      moreExamples: Math.max(0, examples.length - MAX_EXAMPLES),
      swatches: Boolean(result.swatches),
      // Points this finding wants to take off its category (capped later)
      cost:
        rule.points * Math.max(MIN_SCALE[severity], clamp01(result.scale ?? 1)),
    });
  }
  return { findings, passed, notApplicable, applicablePoints };
};

// Builds the full report the results screen renders
export const buildReport = ({
  fileName,
  kind,
  typeLabel,
  categories,
  rules,
  facts,
  ctx,
  notes,
  factList,
}) => {
  const scoreKind = kind === "pdf" ? "pdf" : kind;
  const noun = kind === "pdf" ? "PDF" : kind;

  // Categories with nothing in the file to check
  const naCategories = categories
    .filter((cat) => !safeApplies(cat.applies, facts, ctx, cat.id))
    .map(({ id, label, weight, help, naReason }) => ({
      id,
      label,
      weight,
      help,
      reason: naReason || "Nothing in this file to check.",
    }));
  const naReasons = new Map(
    categories
      .filter((cat) => naCategories.some((n) => n.id === cat.id))
      .map((cat) => [cat.id, cat.naShort || "Nothing in this area to check"]),
  );

  const { findings, passed, notApplicable, applicablePoints } = runRules(
    rules,
    facts,
    ctx,
    scoreKind,
    naReasons,
  );

  // A category whose every check was N/A is N/A too
  const scoredCategories = [];
  let overflow = 0;
  for (const cat of categories) {
    if (naReasons.has(cat.id)) continue;
    const points = applicablePoints.get(cat.id) || 0;
    if (!points) {
      naCategories.push({
        id: cat.id,
        label: cat.label,
        weight: cat.weight,
        help: cat.help,
        reason: "None of this area’s checks apply to this file.",
      });
      continue;
    }
    const own = findings.filter((f) => f.category === cat.id);
    // Lost points as a share of the category, which may go past 100%
    const lostShare =
      own.reduce((sum, f) => sum + f.cost, 0) /
      categoryBudget(cat.weight, points);
    overflow += Math.max(0, lostShare - 1) * cat.weight;
    const { applies, naReason, naShort, ...rest } = cat;
    scoredCategories.push({
      ...rest,
      score: round1(cat.weight * clamp01(1 - lostShare)),
      issues: own.length,
    });
  }

  // Scale back up to 100 from the categories that count, after taking off
  // part of anything lost beyond a category's maximum
  const countedWeight = scoredCategories.reduce((sum, c) => sum + c.weight, 0);
  const earned =
    scoredCategories.reduce((sum, c) => sum + c.score, 0) -
    overflow * OVERFLOW_SHARE;
  const rawScore = countedWeight
    ? Math.max(0, Math.round((earned / countedWeight) * 100))
    : 100;

  // Critical issues take points off, then cap the score
  const criticalCount = findings.filter(
    (f) => f.severity === "critical",
  ).length;
  const penalty = criticalCount * CRITICAL_PENALTY;
  const cap = CRITICAL_CAPS[Math.min(criticalCount, CRITICAL_CAPS.length - 1)];
  const score = Math.max(0, Math.min(rawScore - penalty, cap));
  const band = BANDS.find((b) => score >= b.min);

  // Plain-English notes on how the score was reached
  const scoreNotes = [];
  if (naCategories.length) {
    scoreNotes.push(
      `${naCategories.map((c) => c.label).join(", ")} ${naCategories.length === 1 ? "doesn’t" : "don’t"} apply to this ${noun}, so the score is worked out from the other areas.`,
    );
  }
  if (criticalCount) {
    const issues =
      criticalCount === 1
        ? "a critical issue"
        : `${criticalCount} critical issues`;
    scoreNotes.push(
      rawScore - penalty > cap
        ? `Capped at ${cap} because of ${issues}.`
        : `${penalty} points taken off for ${issues}, on top of what ${criticalCount === 1 ? "it costs its area" : "they cost their areas"}.`,
    );
  }

  // Most serious first, then by how many points they cost
  findings.sort(
    (a, b) =>
      SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] ||
      b.cost - a.cost,
  );

  return {
    fileName,
    kind,
    typeLabel,
    checkName:
      kind === "pdf"
        ? "PDF export check"
        : kind === "template"
          ? "Template health check"
          : "Document check",
    score,
    rawScore,
    band: {
      id: band.id,
      tone: band.tone,
      label: band.label,
      summary: band.summary(noun),
    },
    scoreNotes,
    // Only categories that count towards the score (IssueList filters on these)
    categories: scoredCategories,
    naCategories,
    findings: findings.map((f) => ({ ...f, cost: round1(f.cost) })),
    passed,
    notApplicable,
    notes,
    facts: factList,
    counts: {
      critical: criticalCount,
      warning: findings.filter((f) => f.severity === "warning").length,
      tip: findings.filter((f) => f.severity === "tip").length,
      passed: passed.length,
      na: notApplicable.length,
    },
    scannedAt: new Date().toISOString(),
  };
};
