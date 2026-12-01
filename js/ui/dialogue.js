// ============================================================
// RPG-style dialogue box. Text types out letter by letter.
// Clicking the box, or pressing Enter/Space on the Next button,
// first shows the whole line, then moves to the next line.
// ============================================================

import { el, reducedMotion } from "./dom.js";

const LETTER_MS = 28; // how fast letters appear

/**
 * Show lines one at a time inside `parent`.
 *   lines:   array of plain-text strings, or of { text, speaker } objects
 *            (a line's own speaker wins; null means narration, no name tab)
 *   speaker: optional name shown on the box's tab for every line
 *   onLine:  called with the line number each time a new line starts
 *   onDone:  called after the last line
 *   doneLabel: text on the button for the last line
 */
export function playDialogue(parent, rawLines, { speaker = null, onLine = () => {}, onDone = () => {}, doneLabel = "Next ▶" } = {}) {
  // Turn every line into { text, speaker }.
  const items = rawLines.map(l => (typeof l === "string" ? { text: l } : l));
  const lines = items.map(l => l.text);
  const speakerOf = i => ("speaker" in items[i] ? items[i].speaker : speaker);
  let index = 0;
  let typed = 0;
  let timer = null;

  const typedSpan = el("span", { class: "dialogue-typed", attrs: { "aria-hidden": "true" } });
  // Screen readers get the full line at once instead of letter by letter.
  const srLine = el("span", { class: "sr-only", attrs: { "aria-live": "polite" } });
  const nextBtn = el("button", { class: "btn dialogue-next", text: "Next ▶", attrs: { type: "button" } });

  const speakerTab = el("div", { class: "dialogue-speaker" });
  const box = el("div", { class: "dialogue" }, [
    speakerTab,
    el("p", { class: "dialogue-text" }, [typedSpan, srLine]),
    el("div", { class: "dialogue-footer" }, [
      el("span", { class: "dialogue-count", text: "" }),
      nextBtn
    ])
  ]);
  const counter = box.querySelector(".dialogue-count");
  parent.append(box);

  function showLine() {
    const line = lines[index];
    typed = 0;
    typedSpan.textContent = "";
    srLine.textContent = line;
    counter.textContent = lines.length > 1 ? `${index + 1} / ${lines.length}` : "";
    const who = speakerOf(index);
    speakerTab.textContent = who || "";
    speakerTab.hidden = !who;
    box.classList.toggle("narration", !who);
    onLine(index);
    nextBtn.textContent = index === lines.length - 1 ? doneLabel : "Next ▶";
    box.classList.add("typing");

    if (reducedMotion()) return finishLine();
    clearInterval(timer);
    timer = setInterval(() => {
      if (!box.isConnected) return clearInterval(timer); // screen changed
      typed++;
      typedSpan.textContent = line.slice(0, typed);
      if (typed >= line.length) finishLine();
    }, LETTER_MS);
  }

  function finishLine() {
    clearInterval(timer);
    typedSpan.textContent = lines[index];
    typed = lines[index].length;
    box.classList.remove("typing");
  }

  function advance() {
    if (typed < lines[index].length) return finishLine(); // first press: skip typing
    if (index < lines.length - 1) {
      index++;
      showLine();
    } else {
      onDone();
    }
  }

  nextBtn.addEventListener("click", e => { e.stopPropagation(); advance(); });
  box.addEventListener("click", advance);

  showLine();
  nextBtn.focus();
  return box;
}

/**
 * Split a long paragraph into short dialogue boxes of about two sentences each.
 * Sentences inside "quotes" are kept together.
 */
export function splitIntoLines(text, perBox = 2) {
  // Walk through the text; end a sentence at . ! or ? followed by a space,
  // but never while inside a "quote".
  const clean = [];
  let current = "";
  let inQuote = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    current += ch;
    if (ch === '"') inQuote = !inQuote;
    const endsSentence = /[.!?]/.test(ch) || (ch === '"' && !inQuote && /[.!?]/.test(text[i - 1]));
    if (endsSentence && !inQuote && (text[i + 1] === " " || i === text.length - 1)) {
      clean.push(current.trim());
      current = "";
    }
  }
  if (current.trim()) clean.push(current.trim());
  const lines = [];
  for (let i = 0; i < clean.length; i += perBox) lines.push(clean.slice(i, i + perBox).join(" "));
  return lines;
}
