// ============================================================
// SCENE ART: the zoomed-in, painted pictures of each place (Tingby,
// the road where Thor waits, the Bridge, ...). Each scene is
// 480 × 270 units, painted in two layers:
//   back:  just the sky
//   front: everything else, with the sky left see-through
// so a sprite placed between them (like the Jotun) peeks over the mountains.
// `k` = real pixels per unit, so scenes stay sharp on any screen.
//
// To add a scene for a new stop, write a function below and add it to SCENES.
// ============================================================

import {
  C, makePaintCanvas, seeded, circle, oval, softSpot, poly, strokeLine,
  grassField, sideTree, pineTree, cottage, mountains, cloud, withAlpha
} from "./paint.js";

export const SCENE_W = 480;
export const SCENE_H = 270;

// Where people stand in each scene (scene units), as [x, y] of their feet.
const SPOTS = {
  bridge:  { hero: [150, 200], troll: [240, 150], toolDrop: [190, 192] },   // hero on the near bank, troll on the bridge
  default: { hero: [120, 200], troll: [340, 200], toolDrop: [160, 204] }
};
export function spotsFor(sceneId) {
  return SPOTS[sceneId] || SPOTS.default;
}

const SKIES = {
  day:   ["#3d9be0", "#79c3ef", "#cdeaf5"],
  storm: ["#0e1024", "#232a4e", "#4a3d66"],
  dawn:  ["#4c3f8f", "#d46f8f", "#ffc27a"],
  dusk:  ["#4a5687", "#9a8fb3", "#f1c9a3"]
};

function sky(ctx, name, rand) {
  const [a, b, c] = SKIES[name];
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H * 0.62);
  g.addColorStop(0, a); g.addColorStop(0.55, b); g.addColorStop(1, c);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  if (name === "storm") {
    for (let i = 0; i < 90; i++) circle(ctx, rand() * SCENE_W, rand() * 110, 0.4 + rand() * 0.6, "rgba(255,255,255,0.8)");
  } else {
    for (let i = 0; i < 4; i++) cloud(ctx, 30 + rand() * 420, 18 + rand() * 50, 0.9 + rand() * 0.7);
  }
}

/** Rolling green hills from `top` down, with grass texture. */
function hills(ctx, top, rand, dark = false) {
  const g = ctx.createLinearGradient(0, top, 0, SCENE_H);
  g.addColorStop(0, dark ? "#2f5a33" : C.grassLight);
  g.addColorStop(0.4, dark ? "#24482b" : C.grass);
  g.addColorStop(1, dark ? "#1a3620" : C.grassDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, SCENE_H);
  for (let x = 0; x <= SCENE_W; x += 6) ctx.lineTo(x, top + 5 * Math.sin(x / 47) + 3 * Math.sin(x / 19));
  ctx.lineTo(SCENE_W, SCENE_H);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  grassField(ctx, 0, top, SCENE_W, SCENE_H - top, rand, 0.5);
  if (dark) { ctx.fillStyle = "rgba(10,14,40,0.55)"; ctx.fillRect(0, top - 10, SCENE_W, SCENE_H); }
  ctx.restore();
}

// ---------- The scenes ----------

/** Tingby. variant: "day" (bell in its tower), "storm" (night, Jotun), "quest" (dawn). */
function tingbyScene(back, front, variant) {
  const rand = seeded(21);
  const night = variant === "storm";
  sky(back, night ? "storm" : variant === "quest" ? "dawn" : "day", rand);
  mountains(front, 0, SCENE_W, 150, 48, seeded(5), true);
  hills(front, 140, rand, night);
  for (let x = 4; x < SCENE_W; x += 16 + rand() * 12) sideTree(front, x, 156 + rand() * 6, 9 + rand() * 4, rand);
  // the bell tower: stone, with an opening where the bell hangs (the bell is a sprite)
  const tg = front.createLinearGradient(226, 0, 254, 0);
  tg.addColorStop(0, C.stoneLight); tg.addColorStop(0.6, C.stone); tg.addColorStop(1, C.stoneDark);
  front.fillStyle = tg; front.fillRect(226, 92, 28, 82);
  front.fillStyle = "#2b2530"; front.beginPath(); front.roundRect(233, 100, 14, 22, [7, 7, 0, 0]); front.fill();
  poly(front, [[220, 94], [240, 64], [260, 94]], C.roof);
  poly(front, [[240, 64], [260, 94], [244, 94]], C.roofDark);
  // the cottages
  [[42, 190, 52], [112, 182, 44], [178, 194, 54], [306, 192, 50], [372, 184, 54], [440, 194, 48]]
    .forEach(([x, y, w], i) => cottage(front, x, y, w, rand, i % 2 ? "#c9572a" : C.roof));
  if (night) {
    // warm lit windows at night
    [[42, 190, 52], [112, 182, 44], [178, 194, 54], [306, 192, 50], [372, 184, 54], [440, 194, 48]].forEach(([x, y, w]) => {
      for (const wx of [x - w * 0.29, x + w * 0.31]) softSpot(front, wx, y - w * 0.42 * 0.7 + w * 0.06, 6, C.gold, 0.9);
    });
  }
  // a path through town towards the viewer
  poly(front, [[228, 174], [252, 174], [306, 270], [174, 270]], C.path);
  poly(front, [[228, 174], [234, 174], [200, 270], [174, 270]], withAlpha(C.pathEdge, 0.7));
  if (night) { front.fillStyle = "rgba(14,16,40,0.35)"; front.fillRect(0, 0, SCENE_W, SCENE_H); }
}

/** The road out of Tingby, where Thor waits. */
function roadScene(back, front) {
  const rand = seeded(33);
  sky(back, "dusk", rand);
  mountains(front, 0, SCENE_W, 150, 52, seeded(9), true);
  hills(front, 140, rand);
  for (let x = 0; x < SCENE_W; x += 12 + rand() * 12) {
    if (x > 150 && x < 360) continue;
    pineTree(front, x, 172 + rand() * 6, 30 + rand() * 18);
  }
  // the road
  front.fillStyle = C.pathEdge; front.fillRect(0, 184, SCENE_W, 30);
  front.fillStyle = C.path; front.fillRect(0, 187, SCENE_W, 24);
  front.fillStyle = withAlpha(C.pathLight, 0.8); front.fillRect(0, 190, SCENE_W, 5);
  for (let i = 0; i < 60; i++) circle(front, rand() * SCENE_W, 189 + rand() * 20, 0.6, C.pathEdge);
  for (const [x, y] of [[120, 232], [404, 230], [60, 244]]) {
    oval(front, x + 2, y + 2, 10, 4, C.shadow);
    oval(front, x, y, 9, 5.5, C.stone); oval(front, x - 2, y - 2, 5, 2.6, C.stoneLight);
  }
  for (let x = 0; x < SCENE_W; x += 22 + rand() * 20) sideTree(front, x, 276 + rand() * 6, 11 + rand() * 4, rand);
}

/**
 * The Bridge: the river runs across the middle of the picture, and an old
 * wooden bridge leads from the near bank (front) over the water to the far
 * bank (back), getting narrower as it goes into the distance.
 */
function bridgeScene(back, front) {
  const rand = seeded(44);
  sky(back, "day", rand);
  mountains(front, 0, SCENE_W, 92, 18, seeded(13), true);
  // the far bank
  hills(front, 82, rand);
  for (let x = 0; x < SCENE_W; x += 13 + rand() * 10) {
    if (x > 214 && x < 266) continue;                       // leave room where the road arrives
    sideTree(front, x, 99 + rand() * 3, 6 + rand() * 2.5, rand);
  }
  // the road carries on up the far bank into the distance
  poly(front, [[229, 102], [251, 102], [246, 84], [234, 84]], C.path);

  // the river, flowing across the scene
  const top = 104, bottom = 168;
  front.fillStyle = C.sand; front.fillRect(0, top - 3, SCENE_W, 4);
  const rg = front.createLinearGradient(0, top, 0, bottom);
  rg.addColorStop(0, C.waterDeep); rg.addColorStop(0.35, C.water); rg.addColorStop(1, C.waterLight);
  front.fillStyle = rg; front.fillRect(0, top, SCENE_W, bottom - top);
  front.strokeStyle = withAlpha(C.waterShine, 0.75);
  for (let i = 0; i < 70; i++) {
    const y = top + 4 + rand() * (bottom - top - 8);
    const near = (y - top) / (bottom - top);              // ripples get bigger closer to us
    const x = rand() * SCENE_W, w = 3 + near * 10;
    front.lineWidth = 0.5 + near * 0.8;
    front.beginPath(); front.moveTo(x, y); front.quadraticCurveTo(x + w / 2, y - 1, x + w, y); front.stroke();
  }

  // the near bank, in front of the river
  front.fillStyle = C.sand;
  front.beginPath(); front.moveTo(0, SCENE_H);
  for (let x = 0; x <= SCENE_W; x += 6) front.lineTo(x, bottom - 2 + 2 * Math.sin(x / 13));
  front.lineTo(SCENE_W, SCENE_H); front.closePath(); front.fill();
  front.save();
  front.beginPath(); front.moveTo(0, SCENE_H);
  for (let x = 0; x <= SCENE_W; x += 6) front.lineTo(x, bottom + 3 + 2 * Math.sin(x / 13));
  front.lineTo(SCENE_W, SCENE_H); front.closePath(); front.clip();
  grassField(front, 0, bottom, SCENE_W, SCENE_H - bottom, rand, 0.7);
  front.restore();
  // the road on the near bank, leading onto the bridge
  poly(front, [[192, 184], [288, 184], [330, 270], [150, 270]], C.path);
  poly(front, [[192, 184], [200, 184], [166, 270], [150, 270]], withAlpha(C.pathEdge, 0.7));

  // ---- the bridge, in perspective: wide at the near end, narrow at the far end ----
  const nearY = 186, farY = 100;
  const nearL = 194, nearR = 286, farL = 228, farR = 252;
  const at = t => ({                                       // t = 0 near end, 1 far end
    y: nearY + (farY - nearY) * t,
    l: nearL + (farL - nearL) * t,
    r: nearR + (farR - nearR) * t
  });
  // shadow on the water
  front.fillStyle = withAlpha(C.waterDeep, 0.45);
  poly(front, [[nearL + 6, nearY + 8], [nearR + 10, nearY + 8], [farR + 4, farY + 4], [farL + 2, farY + 4]], withAlpha(C.waterDeep, 0.45));
  // posts standing in the river under each side
  for (const t of [0.12, 0.34, 0.56, 0.76, 0.92]) {
    const p = at(t), h = 14 * (1 - t * 0.7), w = 3.2 * (1 - t * 0.6);
    for (const x of [p.l + 2, p.r - 2 - w]) {
      front.fillStyle = C.woodDark; front.fillRect(x, p.y, w, h);
      oval(front, x + w / 2, p.y + h, w * 0.9, w * 0.3, withAlpha(C.waterShine, 0.6));
    }
  }
  // the deck
  poly(front, [[nearL, nearY], [nearR, nearY], [farR, farY], [farL, farY]], C.wood);
  poly(front, [[nearL, nearY], [nearL + 10, nearY], [farL + 3, farY], [farL, farY]], C.woodLight);
  // planks: closer together as they go into the distance
  front.strokeStyle = C.woodDark;
  for (let i = 1; i < 22; i++) {
    const t = 1 - Math.pow(1 - i / 22, 1.6);
    const p = at(t);
    front.lineWidth = 0.9 * (1 - t * 0.6);
    front.beginPath(); front.moveTo(p.l, p.y); front.lineTo(p.r, p.y); front.stroke();
  }
  // the deck's front edge
  front.fillStyle = C.woodDark; front.fillRect(nearL - 2, nearY, nearR - nearL + 4, 5);
  // railings along both sides
  for (const side of ["l", "r"]) {
    const rail = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8, p = at(t), h = 16 * (1 - t * 0.65);
      const x = p[side] + (side === "l" ? -1 : 1) * (1 - t) * 1.5;
      front.fillStyle = C.woodDark; front.fillRect(x - 1.2 * (1 - t * 0.5), p.y - h, 2.4 * (1 - t * 0.5), h);
      rail.push([x, p.y - h]);
    }
    strokeLine(front, rail, 2.2, C.woodDark);
    strokeLine(front, rail.map(([x, y]) => [x, y - 0.4]), 1, C.woodLight);
  }

  // bushes framing the near bank, away from the road
  for (const [x, y, r] of [[30, 214, 13], [78, 236, 11], [420, 210, 13], [462, 238, 12]]) sideTree(front, x, y, r, rand);
}

/** A plain stand-in for stops whose scene isn't drawn yet. */
function plainScene(back, front) {
  const rand = seeded(55);
  sky(back, "day", rand);
  mountains(front, 0, SCENE_W, 140, 50, seeded(17), true);
  hills(front, 130, rand);
  for (let x = 0; x < SCENE_W; x += 14 + rand() * 12) sideTree(front, x, 150 + rand() * 8, 9 + rand() * 4, rand);
}

const SCENES = {
  tingby: tingbyScene,
  road: roadScene,
  bridge: bridgeScene,
  plain: plainScene
};

/** Paint a scene at `k` pixels per unit. Returns { back, front } canvases. */
export function drawScene(id, variant = "day", k = 2) {
  const back = makePaintCanvas(SCENE_W, SCENE_H, k);
  const front = makePaintCanvas(SCENE_W, SCENE_H, k);
  (SCENES[id] || SCENES.plain)(back.ctx, front.ctx, variant);
  return { back: back.canvas, front: front.canvas };
}

/** How many pixels per unit a full-window scene needs to look sharp. */
export function sceneScale() {
  const cssWidth = Math.max(window.innerWidth, (window.innerHeight * 16) / 9);
  const k = (cssWidth / SCENE_W) * Math.min(window.devicePixelRatio || 1, 2);
  return Math.min(k, 8);
}
