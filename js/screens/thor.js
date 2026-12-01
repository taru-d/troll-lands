// THOR: on the road just outside Tingby, Thor appears and teaches the
// four steps. He talks in speech bubbles; each step's card lights up as he
// explains it. Lines marked `narration` in data/story.js are short captions.
// Afterwards the player walks on to the Bridge.
import { el } from "../ui/dom.js";
import { drawSprite, spriteSize } from "../ui/pixelArt.js";
import { createStage } from "../ui/sceneStage.js";
import { playScript } from "../ui/script.js";
import { getState, setState, fillName } from "../state.js";
import { thor, steps, characters } from "../../data/story.js";

export function render(app, params, goTo) {
  const state = getState();
  const stage = createStage(app, "road", { zoom: true });
  const HERO = [170, 206], THOR = [320, 206];       // where they stand (scene units)
  stage.place(drawSprite(characters[state.character].sprite, { unit: 2.4 }), ...HERO);
  stage.place(drawSprite("thor", { unit: 2.6, className: "thor-glow bob" }), ...THOR);
  stage.world.append(el("div", { class: "lightning once", attrs: { "aria-hidden": "true" } }));

  // The four step cards. They start face-down and light up one by one.
  const cards = Object.entries(steps).map(([key, step]) =>
    el("li", { class: "step-card", attrs: { "data-step": key } }, [
      el("span", { class: "step-card-num", text: String(step.number) }),
      el("span", { class: "step-card-label", text: step.label }),
      el("span", { class: "step-card-tag", text: step.tagline })
    ])
  );
  const cardRow = el("ol", { class: "step-cards", attrs: { "aria-label": "The four steps" } }, cards);
  stage.ui.classList.add("ui-no-hud");
  stage.ui.append(el("h1", { class: "sr-only", text: "Thor on the road" }), cardRow);

  const beats = thor.lines.map(line => ({
    who: line.narration ? "narrator" : "thor",
    text: fillName(line.text, state.name)
  }));
  // Thor's bubble sits just above his helmet.
  const headOf = who => (who === "thor" ? [THOR[0], THOR[1] - spriteSize("thor").h * 2.6] : null);

  playScript(stage, beats, {
    headOf,
    avoid: cardRow,                // Thor's bubbles never cover the step cards
    names: { thor: thor.speaker },
    doneLabel: thor.done,
    onLine: i => {
      const stepKey = thor.lines[i].step;
      cards.forEach(c => {
        const isThis = c.dataset.step === stepKey;
        c.classList.toggle("is-active", isThis);
        if (isThis) c.classList.add("is-revealed");
      });
    },
    onDone: () => {
      setState({ ...getState(), metThor: true });
      goTo("map", { from: "thor", walk: true });
    }
  });
}
