// ============================================================
// SCRIPT PLAYER: plays short lines as speech bubbles over the scene.
//
//   playScript(stage, [
//     { who: "troll", text: "You may not cross unless you defeat me!" },
//     { who: "hero",  text: "How do I do that?" },
//     { who: "narrator", text: "A short caption." }
//   ], { headOf, names, onDone });
//
// headOf(who) returns where that speaker's head is, in scene pixels [x, y],
// so the bubble can sit just above it. Narrator lines appear as a small
// caption at the bottom instead of a bubble.
// A Next button (also Enter / Space) moves to the next line.
// `avoid`: an element the bubbles must not cover (e.g. Thor's step cards);
// if a bubble would overlap it, the bubble is nudged down to clear it.
// ============================================================

import { el, reducedMotion } from "./dom.js";

export function playScript(stage, beats, { headOf, names = {}, avoid = null, onLine = () => {}, onDone = () => {}, doneLabel = "Next ▶" }) {
  let index = 0;
  let bubble = null;

  const caption = el("p", { class: "script-caption" });
  const who = el("span", { class: "script-who" });
  const srLine = el("p", { class: "sr-only", attrs: { "aria-live": "polite" } });
  const nextBtn = el("button", { class: "btn script-next", text: "Next ▶", attrs: { type: "button" } });
  const bar = el("div", { class: "script-bar" }, [
    el("div", { class: "script-text" }, [who, caption]),
    nextBtn,
    srLine
  ]);
  stage.ui.append(bar);

  function show() {
    const beat = beats[index];
    if (bubble) bubble.remove();
    bubble = null;
    onLine(index, beat);

    const speaker = names[beat.who] || "";
    srLine.textContent = speaker ? `${speaker}: ${beat.text}` : beat.text;
    nextBtn.textContent = index === beats.length - 1 ? doneLabel : "Next ▶";

    if (beat.who === "narrator" || !headOf(beat.who)) {
      // A short caption at the bottom.
      bar.classList.add("has-caption");
      who.textContent = "";
      caption.textContent = beat.text;
    } else {
      // A speech bubble above the speaker's head.
      bar.classList.remove("has-caption");
      caption.textContent = "";
      who.textContent = speaker;
      const [x, y] = headOf(beat.who);
      bubble = el("div", {
        class: `speech-bubble from-${beat.who}`,
        attrs: { "aria-hidden": "true" }
      }, [el("span", { class: "speech-text", text: beat.text })]);
      // Keep bubbles away from the very edges of the scene.
      bubble.dataset.side = x < 120 ? "left" : x > 360 ? "right" : "center";
      stage.place(bubble, x, y - 4);
      bubble.addEventListener("click", advance);
      if (avoid) keepClearOf(bubble, avoid);           // measure first, at full size...
      if (!reducedMotion()) bubble.classList.add("pop"); // ...then pop it in
    }
  }

  function advance() {
    if (index < beats.length - 1) {
      index++;
      show();
    } else {
      if (bubble) bubble.remove();
      bar.remove();
      onDone();
    }
  }

  /** If the bubble overlaps `other`, slide it down just below it. */
  function keepClearOf(b, other) {
    const gap = 10;
    const overlap = other.getBoundingClientRect().bottom + gap - b.getBoundingClientRect().top;
    if (overlap > 0) b.style.translate = `0 ${overlap}px`;
  }

  nextBtn.addEventListener("click", advance);
  show();
  nextBtn.focus();
}
