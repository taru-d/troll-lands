// ============================================================
// SCORING: all the scoring math, as pure functions.
// "Pure" means: no screen code, no hidden changes. Each function
// takes values in and returns values out, so it is easy to test
// (see tests/scoring.test.js).
// ============================================================

// Each option's tier sets its Hunter points and its Hunger change.
export const TIERS = {
  best:  { hunter: 5, hunger: -1 },
  good:  { hunter: 3, hunger: 0 },
  weak:  { hunter: 1, hunger: +1 },
  feeds: { hunter: 0, hunger: +2 }
};

export const HUNGER_MIN = 0;
export const HUNGER_MAX = 20;
export const HUNGER_START = 5;

/** Keep Hunger inside 0–20. */
export function clampHunger(n) {
  return Math.max(HUNGER_MIN, Math.min(HUNGER_MAX, n));
}

/** The highest Mirror value among a question's options (0 if none). */
export function questionMirrorMax(question) {
  return question.options.reduce(
    (max, opt) => Math.max(max, opt.mirror ? opt.mirror.points : 0),
    0
  );
}

/**
 * Score one answer and return a NEW state (the old one is not changed).
 *   state:       the current game state (see js/state.js)
 *   challengeId: which challenge this question belongs to
 *   question:    the question object from data/challenges.js
 *   option:      the option the player chose, or null if the timer ran out
 */
export function applyAnswer(state, challengeId, question, option) {
  const timedOut = option === null;
  const tier = timedOut ? "weak" : option.tier;
  const rules = TIERS[tier];
  // A timeout never carries Mirror points.
  const mirror = timedOut ? null : option.mirror;

  const answer = {
    challengeId,
    step: question.step,
    text: timedOut ? null : option.text,
    why: timedOut ? null : option.why,
    timedOut,
    tier,
    hunterPoints: rules.hunter,
    hungerChange: rules.hunger,
    mirror // null, or { trait, points, crackNote }
  };

  return {
    ...state,
    hunter: state.hunter + rules.hunter,
    hunger: clampHunger(state.hunger + rules.hunger),
    mirrorEarned: state.mirrorEarned + (mirror ? mirror.points : 0),
    mirrorMax: state.mirrorMax + questionMirrorMax(question),
    answers: [...state.answers, answer]
  };
}

/**
 * Sum up one challenge from the answers recorded so far.
 * Returns { hunter, hunterMax, answers, cracked, crackNotes }.
 */
export function challengeResult(state, challengeId) {
  const answers = state.answers.filter(a => a.challengeId === challengeId);
  const hunter = answers.reduce((sum, a) => sum + a.hunterPoints, 0);
  const crackNotes = answers.filter(a => a.mirror).map(a => a.mirror.crackNote);
  return {
    hunter,
    hunterMax: answers.length * TIERS.best.hunter,
    answers,
    cracked: crackNotes.length > 0, // any Mirror points at this stop cracks the tool
    crackNotes
  };
}

/** Mirror % = earned ÷ maximum possible × 100, rounded. 0 if nothing answered yet. */
export function mirrorPercent(earned, max) {
  if (max <= 0) return 0;
  return Math.round((earned / max) * 100);
}

/** Which mirror the player ends with, from their Mirror %. */
export function mirrorLevel(percent) {
  if (percent <= 20) return { key: "clear", label: "Clear mirror" };
  if (percent <= 50) return { key: "clouded", label: "Clouded mirror" };
  return { key: "trollWithin", label: "The troll within" };
}

/**
 * Which troll trait the player earned the most Mirror points for.
 * challengeOrder: list of challenge ids in play order, used for ties
 * (on a tie, the trait from the later challenge wins).
 * Returns the trait key, or null if the player earned no Mirror points.
 */
export function dominantTrait(answers, challengeOrder) {
  const totals = {};   // trait -> points
  const latest = {};   // trait -> latest challenge index it appeared in
  for (const a of answers) {
    if (!a.mirror) continue;
    const t = a.mirror.trait;
    totals[t] = (totals[t] || 0) + a.mirror.points;
    latest[t] = Math.max(latest[t] ?? -1, challengeOrder.indexOf(a.challengeId));
  }
  let best = null;
  for (const t of Object.keys(totals)) {
    if (
      best === null ||
      totals[t] > totals[best] ||
      (totals[t] === totals[best] && latest[t] > latest[best])
    ) {
      best = t;
    }
  }
  return best;
}

/** Rank from the Hunter score out of 100. */
export function rank(hunterScore) {
  if (hunterScore >= 85) return "Ash Lad";
  if (hunterScore >= 65) return "Troll Hunter";
  if (hunterScore >= 40) return "Bridge Keeper";
  return "Troll Food";
}

/** True when the player ranked Troll Hunter or higher but ended with The troll within. */
export function beatTrollsByBecomingOne(hunterScore, percent) {
  return hunterScore >= 65 && mirrorLevel(percent).key === "trollWithin";
}

/** How big the Jotun is: 0 normal, 1 bigger (10+), 2 bigger again (15+), 3 roaring (20). */
export function hungerStage(hunger) {
  if (hunger >= 20) return 3;
  if (hunger >= 15) return 2;
  if (hunger >= 10) return 1;
  return 0;
}
