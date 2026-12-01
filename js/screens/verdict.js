// VERDICT: how each choice scored and why, plus a reading quote (if any).
// Shown over the same scene, with the tool lying at the hero's feet.
import { el, fill } from "../ui/dom.js";
import { drawSprite } from "../ui/pixelArt.js";
import { createStage } from "../ui/sceneStage.js";
import { spotsFor } from "../ui/sceneArt.js";
import { getState } from "../state.js";
import { challengeResult } from "../scoring.js";
import { challenges } from "../../data/challenges.js";
import { tools } from "../../data/tools.js";
import { stops, steps, characters, verdictText, tierLabels } from "../../data/story.js";

export function render(app, { challengeId }, goTo) {
  const state = getState();
  const challenge = challenges.find(c => c.id === challengeId);
  const stop = stops.find(s => s.challengeId === challengeId);
  const result = challengeResult(state, challengeId);
  const tool = tools[challenge.tool];

  // The scene behind, now calm: just the hero and their new tool.
  const stage = createStage(app, challenge.scene);
  stage.viewport.classList.add("dimmed");
  const pos = spotsFor(challenge.scene);
  stage.place(drawSprite(characters[state.character].sprite, { unit: 2.2 }), ...pos.hero);
  stage.place(drawSprite(tool.sprite, { unit: 1.6, cracked: result.cracked }), ...pos.toolDrop);

  // One row per question: your choice, its tier, points, and why.
  const rows = result.answers.map(a =>
    el("li", { class: `verdict-row tier-${a.tier}` }, [
      el("div", { class: "verdict-row-head" }, [
        el("span", { class: "verdict-step", text: steps[a.step].label }),
        el("span", { class: `tier-badge tier-${a.tier}`, text: tierLabels[a.tier] }),
        el("span", { class: "verdict-points", text: `+${a.hunterPoints}` })
      ]),
      el("p", { class: "verdict-choice", text: a.timedOut ? "Time ran out." : `“${a.text}”` }),
      a.why ? el("p", { class: "verdict-why", text: a.why }) : null
    ])
  );

  const quote = challenge.verdict.quote; // null until the student adds one
  const backBtn = el("button", {
    class: "btn btn-big", text: `${verdictText.back} ▶`, attrs: { type: "button" },
    onclick: () => goTo("map", { from: stop.id, walk: true })
  });

  stage.ui.classList.add("ui-scroll");
  stage.ui.append(
    el("section", { class: "window verdict", style: { "--stop-color": stop.color } }, [
      el("h1", { class: "screen-title", text: `${challenge.stop} · ${verdictText.heading}` }),
      el("p", { class: "verdict-score" }, [
        el("span", { text: "Hunter points " }),
        el("strong", { text: `${result.hunter} / ${result.hunterMax}` })
      ]),
      el("ol", { class: "verdict-list" }, rows),
      quote
        ? el("blockquote", { class: "verdict-quote" }, [
            el("p", { text: quote.text }),
            el("cite", { text: quote.source })
          ])
        : null,
      el("p", {
        class: `verdict-tool ${result.cracked ? "is-cracked" : ""}`,
        text: fill(result.cracked ? verdictText.toolCracked : verdictText.toolWon, { tool: tool.name })
      }),
      el("div", { class: "button-row" }, [backBtn])
    ])
  );
  backBtn.focus({ preventScroll: true });
}
