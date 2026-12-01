// MAP: one tall map of the Troll Lands. You scroll up from Tingby at the
// bottom to Jötunheimr at the top. Choosing a stop zooms into it;
// finishing a stop zooms back out, and your hero walks on up the road.
import { el, reducedMotion } from "../ui/dom.js";
import { drawSprite } from "../ui/pixelArt.js";
import { createJotun, createTopHud } from "../ui/hud.js";
import { drawWorldMap, roadSamples, sampleIndexOf, toMap, MAP_W, MAP_H } from "../ui/worldMap.js";
import { getState } from "../state.js";
import { map as text, stops, tingby, thorSpot, characters } from "../../data/story.js";

const ZOOM = 5;            // how far the map zooms in on a stop
const ZOOM_MS = 750;       // how long the zoom takes
const WALK_MS_PER_POINT = 32;

const STRIP_MAX_PX = 820;  // the central strip (road and stops) is at most this wide on screen

// The map canvas is drawn once and reused (it takes a moment to paint).
// It's redrawn only if the window gets wider and needs more countryside.
let mapCanvas = null;
let mapMargin = -1;
let mapScale = 0;

/** How many extra map pixels each side needs to reach the window edges. */
function marginForWindow() {
  const pxPerMapPixel = Math.min(window.innerWidth, STRIP_MAX_PX) / MAP_W;
  const needed = (window.innerWidth / pxPerMapPixel - MAP_W) / 2;
  return Math.max(0, Math.ceil(needed / 20) * 20);   // round up, so small resizes don't redraw
}

/** How many real screen pixels to paint per map unit (sharp, but not too big for memory). */
function scaleForWindow(margin) {
  const unitPx = Math.min(window.innerWidth, STRIP_MAX_PX) / MAP_W;
  let k = unitPx * Math.min(window.devicePixelRatio || 1, 2);
  const maxPixels = 24e6;
  const pixels = (MAP_W + 2 * margin) * MAP_H * k * k;
  if (pixels > maxPixels) k *= Math.sqrt(maxPixels / pixels);
  return Math.round(k * 4) / 4;
}

/** Get the map canvas, painting it if needed, sized to stretch past the central strip. */
function getMapCanvas() {
  const margin = marginForWindow();
  const k = scaleForWindow(margin);
  if (!mapCanvas || margin > mapMargin || k > mapScale) {
    mapCanvas = drawWorldMap(margin, k);
    mapMargin = margin;
    mapScale = k;
    mapCanvas.className = "world-canvas";
    mapCanvas.setAttribute("role", "img");
    mapCanvas.setAttribute("aria-label", "Map of the Troll Lands: a road winding from Tingby up to Jötunheimr");
  }
  // --u is one map pixel on screen, so the extra countryside lines up exactly.
  mapCanvas.style.left = `calc(var(--u) * ${-mapMargin})`;
  mapCanvas.style.width = `calc(var(--u) * ${MAP_W + 2 * mapMargin})`;
  return mapCanvas;
}

export function render(app, params, goTo) {
  const state = getState();
  const current = state.stopsCleared;           // index of the stop we're heading to
  const samples = roadSamples();

  const hud = createTopHud(state.hunger, { title: text.heading });
  const toast = el("p", { class: "map-toast", text: text.hint, attrs: { "aria-live": "polite" } });

  const canvas = getMapCanvas();

  // ---- One button per stop, placed on its landmark ----
  const stopButtons = stops.map((stop, i) => {
    const status = i < current ? "cleared" : i === current ? "current" : "locked";
    const words = { cleared: "cleared", current: "next stop", locked: "not reached yet" }[status];
    return el("button", {
      class: `map-stop is-${status}`,
      attrs: { type: "button", "aria-label": `${stop.name}, ${words}` },
      style: { left: `${stop.x}%`, top: `${stop.y}%`, "--stop-color": stop.color },
      onclick: () => visit(stop, status)
    }, [
      el("span", { class: "stop-ring" }),
      el("span", { class: "stop-label", text: stop.name })
    ]);
  });

  const hero = drawSprite(characters[state.character].sprite, { unit: 1.3, className: "map-hero" });
  const jotun = createJotun(state.hunger, 5, 2.4);

  const world = el("div", { class: "world-map" }, [
    el("div", { class: "world-jotun", style: { left: `${stops[stops.length - 1].x}%` } }, [jotun]),
    canvas,
    el("span", { class: "map-village", text: tingby.name, style: { left: `${tingby.x}%`, top: `${tingby.y + 3}%` } }),
    ...stopButtons,
    hero
  ]);

  app.append(hud.bar, el("div", { class: "world-wrap" }, [world]), toast);

  // ---- Helpers ----
  const placeHero = ([x, y]) => {
    hero.style.left = `${(x / MAP_W) * 100}%`;
    hero.style.top = `${(y / MAP_H) * 100}%`;
  };
  // A map point in pixels inside the map element, plus the map's top on the page.
  const pagePoint = ([x, y]) => {
    const box = world.getBoundingClientRect();
    return [(x / MAP_W) * world.offsetWidth, (y / MAP_H) * world.offsetHeight, box.top + window.scrollY];
  };
  const scrollToPoint = pt => {
    const [, py, top] = pagePoint(pt);
    window.scrollTo({ top: top + py - window.innerHeight / 2, behavior: "auto" });
  };

  function say(message) {
    toast.textContent = message;
    toast.classList.remove("flash");
    void toast.offsetWidth;
    toast.classList.add("flash");
  }

  /** Zoom the map into a point, then run `then`. */
  function zoomInto(pt, then) {
    if (reducedMotion()) return then();
    scrollToPoint(pt);
    const [px, py] = pagePoint(pt);
    world.style.transformOrigin = `${px}px ${py}px`;
    world.classList.add("zooming");
    world.style.transform = `scale(${ZOOM})`;
    setTimeout(then, ZOOM_MS);
  }

  function visit(stop, status) {
    if (status === "locked") return say(text.notYet);
    if (status === "cleared") return say(`You've already been to ${stop.name}.`);
    if (!stop.challengeId) return say(text.locked);
    // (Thor normally stops you on the road out of Tingby; this is just a safety net.)
    if (!getState().metThor) return meetThor();
    zoomInto(toMap(stop), () => goTo("challenge", { challengeId: stop.challengeId }));
  }

  /** Thor steps onto the road: zoom in on him and go to his scene. */
  function meetThor() {
    say(text.thorMessage);
    setTimeout(() => zoomInto(samples[thorIdx], () => goTo("thor")), reducedMotion() ? 0 : 700);
  }

  /** Walk the hero along the road from one road point to another, then run `then`. */
  function walk(fromIdx, toIdx, then = () => {}) {
    if (reducedMotion() || fromIdx === toIdx) { placeHero(samples[toIdx]); then(); return; }
    hero.classList.add("walking");
    const start = performance.now();
    const duration = Math.abs(toIdx - fromIdx) * WALK_MS_PER_POINT;
    const step = now => {
      if (!hero.isConnected) return;                   // left the map mid-walk
      const t = Math.min(1, (now - start) / duration);
      const idx = Math.round(fromIdx + (toIdx - fromIdx) * t);
      placeHero(samples[idx]);
      scrollToPoint(samples[idx]);                     // the view follows the hero
      if (t < 1) requestAnimationFrame(step);
      else { hero.classList.remove("walking"); then(); }
    };
    requestAnimationFrame(step);
  }

  // ---- Arriving on the map ----
  // Thor waits on the road out of Tingby: the road point nearest thorSpot.
  const [thx, thy] = toMap(thorSpot);
  let thorIdx = 0;
  for (let i = 0; i <= sampleIndexOf(0); i++) {
    const [x, y] = samples[i], [bx, by] = samples[thorIdx];
    if (Math.hypot(x - thx, y - thy) < Math.hypot(bx - thx, by - thy)) thorIdx = i;
  }
  const thorPending = !state.metThor && current === 0;

  // Where the hero starts and where they walk to (road point numbers).
  // Before Thor: from Tingby to Thor. After Thor: from Thor to the Bridge.
  const fromIdx = params.from === "thor" ? thorIdx : current === 0 ? 0 : sampleIndexOf(current - 1);
  const toIdx = thorPending ? thorIdx : sampleIndexOf(Math.min(current, stops.length - 1));
  // Where the zoom-out starts from: Tingby, Thor's spot, or the stop we just finished.
  const cameFrom = params.from === "tingby" ? toMap(tingby)
    : params.from === "thor" ? samples[thorIdx]
    : params.from ? toMap(stops.find(s => s.id === params.from) || tingby)
    : samples[toIdx];

  placeHero(params.walk ? samples[fromIdx] : samples[toIdx]);

  // Wait one frame so the map has its real size, then position everything.
  requestAnimationFrame(() => {
    scrollToPoint(cameFrom);
    const startWalk = () => {
      if (thorPending) walk(fromIdx, toIdx, meetThor);   // walk out of town until Thor appears
      else if (params.walk) walk(fromIdx, toIdx);
    };
    if (params.from && !reducedMotion()) {
      // Start zoomed in on where we came from, then zoom out.
      const [px, py] = pagePoint(cameFrom);
      world.style.transformOrigin = `${px}px ${py}px`;
      world.style.transform = `scale(${ZOOM})`;
      void world.offsetWidth;
      world.classList.add("zooming");
      world.style.transform = "scale(1)";
      setTimeout(() => { world.classList.remove("zooming"); startWalk(); }, ZOOM_MS);
    } else {
      startWalk();
    }
  });

  // If the window is made wider, paint more countryside to fill it.
  let resizeTimer = null;
  const onResize = () => {
    if (!world.isConnected) return window.removeEventListener("resize", onResize);
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const old = mapCanvas;
      const fresh = getMapCanvas();
      if (fresh !== old) old.replaceWith(fresh);
    }, 200);
  };
  window.addEventListener("resize", onResize);

  stopButtons[Math.min(current, stopButtons.length - 1)].focus({ preventScroll: true });
}
