// ============================================================
// Scoring tests. Shared by tests/scoring.test.js (Node) and tests.html (browser).
// runTests() returns a list of { name, pass, detail }.
// ============================================================

import {
  applyAnswer, challengeResult, mirrorPercent, mirrorLevel, clampHunger,
  rank, dominantTrait, hungerStage, beatTrollsByBecomingOne
} from "../js/scoring.js";
import { createState } from "../js/state.js";
import { challenges } from "../data/challenges.js";

/** Find the option whose text starts with `start`. */
function pick(question, start) {
  const opt = question.options.find(o => o.text.startsWith(start));
  if (!opt) throw new Error(`No option starting with "${start}"`);
  return opt;
}

export function runTests() {
  const results = [];
  const check = (name, actual, expected) => {
    results.push({
      name,
      pass: Object.is(actual, expected),
      detail: `expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`
    });
  };

  // ---- The required test case from the project guide ----
  const bridge = challenges.find(c => c.id === "bridge");
  const [q1, q2, q3, q4] = bridge.questions;
  let s = createState();
  const hungerBefore = s.hunger;
  s = applyAnswer(s, "bridge", q1, pick(q1, "Some of these are bots"));
  s = applyAnswer(s, "bridge", q2, pick(q2, "The platform. It's pushing"));
  s = applyAnswer(s, "bridge", q3, pick(q3, "Don't reply to the bots"));
  s = applyAnswer(s, "bridge", q4, pick(q4, "Write a vague callout"));
  const result = challengeResult(s, "bridge");
  const pct = mirrorPercent(s.mirrorEarned, s.mirrorMax);

  check("Test case: Hunter is 11", result.hunter, 11);
  check("Test case: Hunter max is 20", result.hunterMax, 20);
  check("Test case: Mirror earned is 1", s.mirrorEarned, 1);
  check("Test case: Mirror max is 6", s.mirrorMax, 6);
  check("Test case: Mirror is 17%", pct, 17);
  check("Test case: Mirror is Clear", mirrorLevel(pct).label, "Clear mirror");
  check("Test case: Hunger starts at 5", hungerBefore, 5);
  check("Test case: Hunger ends at 6", s.hunger, 6);
  check("Test case: Still Stone is cracked", result.cracked, true);
  check("Test case: became Småtroll", dominantTrait(s.answers, ["bridge"]), "smatroll");
  check("Challenge 1 Mirror maximum is 6",
    bridge.questions.reduce((sum, q) => sum + Math.max(0, ...q.options.map(o => o.mirror ? o.mirror.points : 0)), 0), 6);
  check("Only feeds-tier options carry Mirror points",
    bridge.questions.every(q => q.options.every(o => !o.mirror || o.tier === "feeds")), true);

  // ---- Timer running out counts as weak ----
  let t = applyAnswer(createState(), "bridge", q1, null);
  check("Timeout: 1 Hunter point", t.hunter, 1);
  check("Timeout: +1 Hunger", t.hunger, 6);
  check("Timeout: no Mirror points", t.mirrorEarned, 0);

  // ---- Hunger clamps to 0–20 ----
  check("Clamp: below 0", clampHunger(-3), 0);
  check("Clamp: above 20", clampHunger(25), 20);

  // ---- Mirror thresholds ----
  check("Mirror 20% is Clear", mirrorLevel(20).key, "clear");
  check("Mirror 21% is Clouded", mirrorLevel(21).key, "clouded");
  check("Mirror 50% is Clouded", mirrorLevel(50).key, "clouded");
  check("Mirror 51% is troll within", mirrorLevel(51).key, "trollWithin");
  check("Mirror with no questions is 0%", mirrorPercent(0, 0), 0);

  // ---- Rank boundaries ----
  check("Rank 85 is Ash Lad", rank(85), "Ash Lad");
  check("Rank 84 is Troll Hunter", rank(84), "Troll Hunter");
  check("Rank 65 is Troll Hunter", rank(65), "Troll Hunter");
  check("Rank 64 is Bridge Keeper", rank(64), "Bridge Keeper");
  check("Rank 40 is Bridge Keeper", rank(40), "Bridge Keeper");
  check("Rank 39 is Troll Food", rank(39), "Troll Food");
  check("Beat trolls by becoming one", beatTrollsByBecomingOne(70, 60), true);
  check("...but not with a Clouded mirror", beatTrollsByBecomingOne(70, 40), false);

  // ---- Which troll you became: ties go to the later challenge ----
  const tie = [
    { challengeId: "bridge", mirror: { trait: "stortroll", points: 2 } },
    { challengeId: "burrows", mirror: { trait: "gnom", points: 2 } }
  ];
  check("Trait tie goes to later challenge", dominantTrait(tie, ["bridge", "burrows"]), "gnom");
  const huldraTie = [
    { challengeId: "bridge", mirror: { trait: "smatroll", points: 2 } },
    { challengeId: "grove", mirror: { trait: "huldra", points: 2 } }
  ];
  check("Huldra trait wins a tie as the last challenge",
    dominantTrait(huldraTie, ["bridge", "burrows", "fog", "tarn", "grove"]), "huldra");
  check("No Mirror points means no trait", dominantTrait([], ["bridge"]), null);

  // ---- Jotun growth stages ----
  check("Hunger 9 is stage 0", hungerStage(9), 0);
  check("Hunger 10 is stage 1", hungerStage(10), 1);
  check("Hunger 15 is stage 2", hungerStage(15), 2);
  check("Hunger 20 is stage 3 (roar)", hungerStage(20), 3);

  return results;
}
