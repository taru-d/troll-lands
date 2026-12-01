// INTRO: the town of Tingby, the Jotun stealing the bell, and the quest.
// The scene changes with each line's "scene" (see `intro` in data/story.js):
//   day   → the bell hangs in its tower
//   storm → night; the Jotun carries the bell away
//   quest → dawn; the hero stands ready, the Jotun far off on the horizon
import { el } from "../ui/dom.js";
import { drawSprite } from "../ui/pixelArt.js";
import { createStage } from "../ui/sceneStage.js";
import { createJotun } from "../ui/hud.js";
import { playDialogue } from "../ui/dialogue.js";
import { getState, fillName } from "../state.js";
import { intro, characters } from "../../data/story.js";

export function render(app, params, goTo) {
  const state = getState();
  const stage = createStage(app, "tingby", { variant: intro[0].scene });

  // Everything that can appear; each scene shows only some of it.
  const towerBell = stage.place(drawSprite("bell", { unit: 1.1 }), 240, 120);
  const thief = stage.place(el("div", { class: "jotun-thief" }, [
    createJotun(5, 5, 3.4),
    drawSprite("bell", { unit: 1.6, className: "stolen-bell bob" })
  ]), 330, 150);
  const farJotun = stage.place(createJotun(5, 5, 1.4), 400, 98, { layer: "behind" });
  const hero = stage.place(drawSprite(characters[state.character].sprite, { unit: 2.4 }), 240, 222);
  const lightning = el("div", { class: "lightning", attrs: { "aria-hidden": "true" } });
  stage.world.append(lightning);

  function showScene(name) {
    stage.setVariant(name);
    towerBell.hidden = name !== "day";
    thief.hidden = name !== "storm";
    farJotun.hidden = name !== "quest";
    hero.hidden = name !== "quest";
    lightning.hidden = name !== "storm";
  }

  const lines = intro.map(line => fillName(line.text, state.name));
  playDialogue(stage.ui, lines, {
    onLine: i => showScene(intro[i].scene),
    onDone: () => goTo("map", { from: "tingby", walk: true }),
    doneLabel: "Set out ▶"
  });
}
