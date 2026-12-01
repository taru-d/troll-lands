// ============================================================
// The Jotun and his Hunger meter. Shown on the map and during
// challenges. The Jotun grows at Hunger 10 and 15, and roars at 20.
// ============================================================

import { el } from "./dom.js";
import { drawSprite } from "./pixelArt.js";
import { hungerStage, HUNGER_MAX } from "../scoring.js";
import { challengeText } from "../../data/story.js";

const SEGMENTS = 20; // one block per Hunger point

/** The Jotun sprite, sized by the current Hunger. Pass `unit` to size him in scene pixels. */
export function createJotun(hunger, scale = 5, unit = null) {
  const wrap = el("div", { class: "jotun" }, [
    drawSprite("jotun", { scale, unit }),
    el("div", { class: "jotun-roar", text: "ROAR!", attrs: { "aria-hidden": "true" } })
  ]);
  setJotunStage(wrap, hunger);
  return wrap;
}

export function setJotunStage(jotunEl, hunger) {
  jotunEl.dataset.stage = hungerStage(hunger);
}

/** The Hunger meter: a row of pixel blocks plus a number. */
export function createHungerMeter(hunger) {
  const blocks = el("div", { class: "hunger-blocks", attrs: { "aria-hidden": "true" } });
  for (let i = 0; i < SEGMENTS; i++) blocks.append(el("span", { class: "hunger-block" }));
  const meter = el("div", {
    class: "hunger-meter",
    attrs: {
      role: "meter",
      "aria-label": "The Jotun's Hunger",
      "aria-valuemin": 0,
      "aria-valuemax": HUNGER_MAX
    }
  }, [
    el("span", { class: "hunger-label", text: challengeText.hunger }),
    blocks,
    el("span", { class: "hunger-value" })
  ]);
  updateHungerMeter(meter, hunger, hunger);
  return meter;
}

/** Refresh the meter. If Hunger went up, flash it red (a "buzz"). */
export function updateHungerMeter(meter, hunger, previous) {
  meter.setAttribute("aria-valuenow", hunger);
  meter.setAttribute("aria-valuetext", `${hunger} of ${HUNGER_MAX}`);
  meter.querySelector(".hunger-value").textContent = `${hunger}/${HUNGER_MAX}`;
  meter.querySelectorAll(".hunger-block").forEach((b, i) => {
    b.classList.toggle("full", i < hunger);
    b.classList.toggle("hot", i < hunger && hunger >= 15);
  });
  meter.dataset.stage = hungerStage(hunger);
  if (hunger !== previous) {
    const cls = hunger > previous ? "rose" : "fell";
    meter.classList.remove("rose", "fell");
    void meter.offsetWidth; // restart the animation
    meter.classList.add(cls);
  }
}

/**
 * The bar fixed to the top of the screen during play: where you are on
 * the left, the little Jotun and his Hunger meter on the right.
 * Returns { bar, meter, jotun } so screens can update them.
 */
export function createTopHud(hunger, { title = "", subtitle = "" } = {}) {
  const jotun = createJotun(hunger, 2);
  const meter = createHungerMeter(hunger);
  const bar = el("header", { class: "top-hud" }, [
    el("div", { class: "top-hud-place" }, [
      el("span", { class: "top-hud-title", text: title }),
      subtitle ? el("span", { class: "top-hud-sub", text: subtitle }) : null
    ]),
    el("div", { class: "top-hud-hunger" }, [jotun, meter])
  ]);
  return { bar, meter, jotun };
}
