// ============================================================
// SCENE STAGE: a zoomed-in place that fills the whole window.
// The scene picture covers the screen; characters are placed on it
// in scene pixels (0–480 across, 0–270 down); dialogue and choices
// sit in `stage.ui`, on top of the picture at the bottom of the screen.
//
//   const stage = createStage(app, "bridge");
//   stage.place(drawSprite("hero1", { unit: 2 }), 110, 172);   // feet at (110, 172)
//   stage.ui.append(...);
// ============================================================

import { el, reducedMotion } from "./dom.js";
import { drawScene, sceneScale, SCENE_W, SCENE_H } from "./sceneArt.js";

/**
 * Build a stage inside `app`.
 *   sceneId: which picture (see SCENES in sceneArt.js)
 *   variant: e.g. "day" / "storm" / "quest" for Tingby
 *   zoom:    play the zoom-in animation (used when arriving from the map)
 *   tint:    optional colour laid over the scene (for stops without their own art yet)
 */
export function createStage(app, sceneId, { variant = "day", zoom = false, tint = null } = {}) {
  const behind = el("div", { class: "stage-layer stage-behind" });
  const actors = el("div", { class: "stage-layer stage-actors" });
  const world = el("div", { class: "stage-world", attrs: { "aria-hidden": "false" } });
  const viewport = el("div", { class: "stage-viewport", attrs: { "data-scene": sceneId, "data-variant": variant } }, [world]);
  const ui = el("div", { class: "stage-ui" });

  function paint(v) {
    const { back, front } = drawScene(sceneId, v, sceneScale());
    back.className = "stage-canvas";
    front.className = "stage-canvas";
    front.setAttribute("role", "img");
    front.setAttribute("aria-label", `The scene: ${sceneId}`);
    world.replaceChildren(back, behind, front, actors);
    if (tint) world.append(el("div", { class: "stage-tint", style: { background: tint } }));
    viewport.dataset.variant = v;
  }
  paint(variant);

  app.append(viewport, ui);
  if (zoom && !reducedMotion()) viewport.classList.add("zoom-in");

  return {
    viewport,
    world,
    ui,
    /** Redraw with a different variant (e.g. Tingby day → storm). */
    setVariant(v) {
      if (viewport.dataset.variant !== v) paint(v);
    },
    /**
     * Put an element on the scene with its bottom-centre at scene pixel (x, y).
     * layer: "actors" (in front of everything) or "behind" (behind the mountains).
     */
    place(node, x, y, { layer = "actors" } = {}) {
      node.classList.add("on-stage");
      node.style.left = `${(x / SCENE_W) * 100}%`;
      node.style.top = `${(y / SCENE_H) * 100}%`;
      (layer === "behind" ? behind : actors).append(node);
      return node;
    },
    /** Move a placed element to a new spot (CSS animates it). */
    move(node, x, y) {
      node.style.left = `${(x / SCENE_W) * 100}%`;
      node.style.top = `${(y / SCENE_H) * 100}%`;
    }
  };
}
