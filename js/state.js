// ============================================================
// STATE: everything the game remembers while you play.
// It lives in memory only; refreshing the page starts over.
// ============================================================

import { HUNGER_START } from "./scoring.js";

/** A fresh state for a new journey. */
export function createState() {
  return {
    name: "",            // the player's typed name (max 16 characters)
    character: null,     // which look: "look1", "look2" or "look3"
    hunter: 0,           // Hunter score (skill), out of 100 for the whole game
    hunger: HUNGER_START,// Hunger meter, 0–20
    mirrorEarned: 0,     // Mirror points earned (hidden until the finale)
    mirrorMax: 0,        // most Mirror points that could have been earned so far
    answers: [],         // one entry per question answered (see scoring.applyAnswer)
    tools: {},           // toolKey -> { cracked, crackNotes }
    stopsCleared: 0,     // how many stops are done (0 = heading for the Bridge)
    metThor: false       // Thor teaches the four steps once, before the first troll
  };
}

// The single shared state object. Screens read it with getState()
// and replace it with setState() (never change it in place).
let current = createState();

export function getState() {
  return current;
}

export function setState(next) {
  current = next;
}

export function resetState() {
  current = createState();
}

/** Replace {name} in story text. Returns plain text: always show it with textContent. */
export function fillName(text, name = current.name) {
  return text.replaceAll("{name}", name);
}
