// ============================================================
// SCREEN ROUTER: shows one screen at a time.
// Every screen file exports render(app, params, goTo).
// To move to another screen, a screen calls goTo("name", params).
// ============================================================

import * as title from "./screens/title.js";
import * as characterSelect from "./screens/characterSelect.js";
import * as intro from "./screens/intro.js";
import * as map from "./screens/map.js";
import * as thor from "./screens/thor.js";
import * as challenge from "./screens/challenge.js";
import * as verdict from "./screens/verdict.js";

const screens = { title, characterSelect, intro, map, thor, challenge, verdict };
const app = document.getElementById("app");

export function goTo(name, params = {}) {
  const screen = screens[name];
  if (!screen) throw new Error(`Unknown screen: ${name}`);
  app.replaceChildren();               // clear the old screen
  app.className = `screen screen-${name}`;
  window.scrollTo(0, 0);
  screen.render(app, params, goTo);
  // Move keyboard focus to the new screen, unless the screen already did.
  if (!app.contains(document.activeElement)) {
    const first = app.querySelector("[autofocus], h1, h2, button, input");
    if (first) {
      if (!first.matches("button, input")) first.setAttribute("tabindex", "-1");
      first.focus({ preventScroll: true });
    }
  }
}

goTo("title");
