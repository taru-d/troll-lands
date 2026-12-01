// ============================================================
// THE WORLD MAP: one tall painted picture of the Troll Lands.
// Tingby is at the bottom, Jötunheimr at the top, and the road
// winds between the six stops.
//
// The road and stops live in a central strip MAP_W × MAP_H units.
// Stop positions come from data/story.js as percentages of that strip.
// To fill wide screens, the picture is painted wider: `margin` extra
// units of countryside on each side. `k` = real pixels per unit.
// ============================================================

import {
  C, makePaintCanvas, seeded, circle, oval, softSpot, poly, blobPath, smoothCurve, strokeLine,
  grassField, bushyTree, pineTree, cottage, tower, pond, mountains, withAlpha
} from "./paint.js";
import { stops, tingby } from "../../data/story.js";

export const MAP_W = 400;
export const MAP_H = 1100;
export const SAMPLES_PER_LEG = 40; // road points between two stops

/** Turn a {x%, y%} position into map units. */
export function toMap(p) {
  return [(p.x / 100) * MAP_W, (p.y / 100) * MAP_H];
}

/** All the little points along the road, from Tingby to Jötunheimr. */
export function roadSamples() {
  return smoothCurve([tingby, ...stops].map(toMap), SAMPLES_PER_LEG);
}

/** Index in roadSamples() of a place: -1 = Tingby, 0 = first stop, ... */
export function sampleIndexOf(stopIndex) {
  return (stopIndex + 1) * SAMPLES_PER_LEG;
}

const stopById = id => stops.find(s => s.id === id);

/** The river's middle line: it passes right under the Bridge. */
function riverY(x) {
  const [bx, by] = toMap(stopById("bridge"));
  return by + 22 * Math.sin((x - bx) / 55) + 9 * Math.sin((x - bx) / 23);
}

/** Paint the whole map and return its canvas. */
export function drawWorldMap(margin = 0, k = 2) {
  const M = Math.max(0, Math.round(margin));
  const L = -M, R = MAP_W + M, FW = R - L;   // left edge, right edge, full width (units)
  const widen = FW / MAP_W;
  const { canvas, ctx } = makePaintCanvas(FW, MAP_H, k);
  ctx.translate(M, 0);                        // x = 0 is the left edge of the central strip
  const rand = seeded(7);
  const sideRand = seeded(99);
  const road = roadSamples();

  // ---- Grass ----
  grassField(ctx, L, 150, FW, MAP_H - 150, rand);

  // ---- Mountains along the top (the sky stays see-through so the Jotun can peek over) ----
  mountains(ctx, L, FW, 150, 30, seeded(3), true);
  mountains(ctx, L, FW, 200, 80, seeded(11));
  // a soft line of foothills where the mountains meet the grass
  ctx.fillStyle = C.grassDark;
  ctx.beginPath(); ctx.moveTo(L, 215);
  for (let x = L; x <= R; x += 6) ctx.lineTo(x, 196 + 4 * Math.sin(x / 13) + 3 * Math.sin(x / 5));
  ctx.lineTo(R, 215); ctx.closePath(); ctx.fill();

  // ---- Farm fields near Tingby ----
  const [tx, ty] = toMap(tingby);
  const fields = [[tx - 120, ty - 40, 62, 36, C.field], [tx + 68, ty - 32, 58, 30, C.fieldGreen], [tx + 60, ty + 12, 72, 28, C.field]];
  for (const [fx, fy, fw, fh, c] of fields) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(fx, fy, fw, fh, 4); ctx.fill();
    ctx.strokeStyle = withAlpha(C.fieldDark, 0.6); ctx.lineWidth = 0.8;
    for (let r = 4; r < fh - 2; r += 4) { ctx.beginPath(); ctx.moveTo(fx + 3, fy + r); ctx.lineTo(fx + fw - 3, fy + r); ctx.stroke(); }
    ctx.strokeStyle = C.grassDeep; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect(fx, fy, fw, fh, 4); ctx.stroke();
  }

  // ---- The river (crosses the road at the Bridge) ----
  const riverPts = [];
  for (let x = L - 5; x <= R + 5; x += 3) riverPts.push([x, riverY(x)]);
  strokeLine(ctx, riverPts, 24, C.grassDeep);
  strokeLine(ctx, riverPts, 21, C.sand);
  strokeLine(ctx, riverPts, 17, C.waterDeep);
  strokeLine(ctx, riverPts, 13, C.water);
  strokeLine(ctx, riverPts.map(([x, y]) => [x, y - 2]), 4, withAlpha(C.waterLight, 0.7));
  ctx.strokeStyle = withAlpha(C.waterShine, 0.8); ctx.lineWidth = 0.7;
  for (let i = 0; i < 70 * widen; i++) {
    const x = L + rand() * FW, y = riverY(x) - 4 + rand() * 8;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 2, y - 0.8, x + 4, y); ctx.stroke();
  }

  // ---- The Black Tarn: a dark lake beside the road ----
  const [lx0, ly0] = toMap(stopById("tarn"));
  const lake = { x: lx0 + 46, y: ly0 + 4, rx: 48, ry: 28 };
  pond(ctx, lake.x, lake.y, lake.rx, lake.ry, rand, true);

  // ---- The Fog Marsh: soggy ground, puddles and reeds ----
  const [mx, my] = toMap(stopById("fog"));
  blobPath(ctx, mx, my, 72, 42, seeded(5), 0.2); ctx.fillStyle = C.marsh; ctx.fill();
  blobPath(ctx, mx - 6, my + 3, 52, 26, seeded(6), 0.25); ctx.fillStyle = C.marshDark; ctx.fill();
  for (let i = 0; i < 14; i++) {
    const px = mx - 55 + rand() * 110, py = my - 25 + rand() * 50;
    oval(ctx, px, py, 4 + rand() * 6, 2 + rand() * 2.5, C.puddle);
    oval(ctx, px - 1, py - 0.6, 2, 0.6, withAlpha(C.waterShine, 0.5));
  }
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 50; i++) {
    const px = mx - 65 + rand() * 130, py = my - 30 + rand() * 60;
    ctx.strokeStyle = rand() < 0.5 ? C.pineDark : C.leaf;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 0.8, py - 5); ctx.moveTo(px + 1, py); ctx.lineTo(px + 1.6, py - 4); ctx.stroke();
  }

  // ---- The Burrows: a grassy hill full of holes ----
  const [bx0, by0] = toMap(stopById("burrows"));
  const hill = { x: bx0 + 30, y: by0 - 6 };
  oval(ctx, hill.x + 6, hill.y + 8, 60, 28, C.shadow);
  const hg = ctx.createRadialGradient(hill.x - 18, hill.y - 14, 4, hill.x, hill.y, 60);
  hg.addColorStop(0, C.grassLight); hg.addColorStop(0.7, C.grassDark); hg.addColorStop(1, C.grassDeep);
  blobPath(ctx, hill.x, hill.y, 56, 28, seeded(8), 0.08); ctx.fillStyle = hg; ctx.fill();
  for (const [hx, hy] of [[-34, 6], [-12, -10], [10, 8], [26, -6], [40, 10], [-4, 16], [-26, -6]]) {
    oval(ctx, hill.x + hx, hill.y + hy + 1.5, 6.5, 4, C.dirt);
    oval(ctx, hill.x + hx, hill.y + hy + 0.5, 4.5, 2.8, C.dirtDark);
  }

  // ---- Jötunheimr: a great door carved into the rock ----
  const [hx, hy] = toMap(stopById("hall"));
  poly(ctx, [[hx - 44, hy + 22], [hx - 28, hy - 36], [hx + 28, hy - 36], [hx + 44, hy + 22]], C.rockDark);
  poly(ctx, [[hx - 44, hy + 22], [hx - 28, hy - 36], [hx - 10, hy - 36], [hx - 20, hy + 22]], C.rock);
  ctx.fillStyle = "#14121c";
  ctx.beginPath(); ctx.moveTo(hx - 13, hy + 18); ctx.lineTo(hx - 13, hy - 8); ctx.arc(hx, hy - 8, 13, Math.PI, 0); ctx.lineTo(hx + 13, hy + 18); ctx.closePath(); ctx.fill();
  softSpot(ctx, hx - 23, hy - 18, 6, C.gold, 0.8); softSpot(ctx, hx + 23, hy - 18, 6, C.gold, 0.8);
  circle(ctx, hx - 23, hy - 18, 2, C.gold); circle(ctx, hx + 23, hy - 18, 2, C.gold);
  for (let s = 0; s < 4; s++) { ctx.fillStyle = s % 2 ? C.stoneLight : C.stone; ctx.fillRect(hx - 16 - s * 3, hy + 18 + s * 3, 32 + s * 6, 3); }

  // ---- Extra countryside on wide screens: little lakes and farmsteads ----
  const sideSpots = [];
  if (M > 30) {
    for (const side of [-1, 1]) {
      for (let y = 260; y < MAP_H - 40; y += 120 + sideRand() * 90) {
        const x = side < 0 ? L + 24 + sideRand() * (M - 48) : MAP_W + 24 + sideRand() * (M - 48);
        if (Math.abs(y - riverY(x)) < 40) continue;
        if (sideRand() < 0.55) {
          const rx = 12 + sideRand() * 16, ry = 8 + sideRand() * 8;
          pond(ctx, x, y, rx, ry, sideRand);
          sideSpots.push([x, y, rx + 10]);
        } else {
          const fw = 38 + sideRand() * 24, fh = 22 + sideRand() * 12;
          ctx.fillStyle = sideRand() < 0.5 ? C.field : C.fieldGreen;
          ctx.beginPath(); ctx.roundRect(x - fw / 2, y - fh / 2, fw, fh, 4); ctx.fill();
          ctx.strokeStyle = withAlpha(C.fieldDark, 0.55); ctx.lineWidth = 0.8;
          for (let r = 4; r < fh - 2; r += 4) { ctx.beginPath(); ctx.moveTo(x - fw / 2 + 3, y - fh / 2 + r); ctx.lineTo(x + fw / 2 - 3, y - fh / 2 + r); ctx.stroke(); }
          cottage(ctx, x + fw / 2 + 10, y + 6, 14, sideRand);
          sideSpots.push([x, y, fw / 2 + 18]);
        }
      }
    }
  }

  // ---- The road: a cream dirt path ----
  strokeLine(ctx, road, 10, C.pathEdge);
  strokeLine(ctx, road, 8, C.path);
  strokeLine(ctx, road.map(([x, y]) => [x - 1, y - 1]), 2.5, withAlpha(C.pathLight, 0.8));
  for (let i = 0; i < road.length; i += 4) {
    const [px, py] = road[i];
    if (rand() < 0.5) circle(ctx, px - 3 + rand() * 6, py - 3 + rand() * 6, 0.5, C.pathEdge);
  }

  // ---- The Bridge: wooden planks where the road crosses the river ----
  const [bx, by] = toMap(stopById("bridge"));
  oval(ctx, bx + 3, by + 3, 11, 17, C.shadow);
  ctx.fillStyle = C.woodDark; ctx.fillRect(bx - 8, by - 16, 16, 32);
  for (let y = by - 15; y < by + 15; y += 3) { ctx.fillStyle = Math.round((y - by) / 3) % 2 ? C.woodLight : C.wood; ctx.fillRect(bx - 7, y, 14, 2.4); }
  ctx.fillStyle = C.woodDark; ctx.fillRect(bx - 9.5, by - 17, 2, 34); ctx.fillRect(bx + 7.5, by - 17, 2, 34);

  // ---- Tingby: cottages around a stone bell tower (its bell is gone) ----
  const cottages = [[-52, -18], [-34, 6], [-60, 16], [36, -14], [54, 8], [30, 22], [-20, 30], [16, -34], [-28, -38], [66, -24]];
  const village = [...cottages.map(([cx, cy]) => ({ kind: "c", x: tx + cx, y: ty + cy })), { kind: "t", x: tx + 14, y: ty + 4 }];
  village.sort((a, b) => a.y - b.y).forEach((v, i) => {
    if (v.kind === "t") tower(ctx, v.x, v.y, 5, 16, C.roofDark);
    else cottage(ctx, v.x, v.y, 15 + (i % 3), rand, i % 3 === 0 ? "#c9572a" : C.roof);
  });
  circle(ctx, tx - 10, ty + 12, 3.5, C.stone); circle(ctx, tx - 10, ty + 12, 2.3, C.waterDeep); // well

  // ---- Trees: lots of them, but not on the road, water, or landmarks ----
  const avoid = [
    ...stops.map(s => [...toMap(s), s.id === "grove" ? 22 : 30]),
    [tx, ty, 80], [hill.x, hill.y, 64], [lake.x, lake.y, 60], [mx, my, 74],
    ...fields.map(([fx, fy, fw, fh]) => [fx + fw / 2, fy + fh / 2, fw / 2 + 6]),
    ...sideSpots
  ];
  const onRoad = (x, y) => road.some(([rx, ry]) => Math.abs(rx - x) < 11 && Math.abs(ry - y) < 11);
  const blocked = (x, y) =>
    Math.abs(y - riverY(x)) < 17 ||
    avoid.some(([ax, ay, r]) => Math.hypot(ax - x, ay - y) < r) ||
    onRoad(x, y);
  const forestiness = (x, y) => Math.sin(x / 37) + Math.sin(y / 53 + x / 71) + Math.sin(y / 29);

  const trees = [];
  for (let i = 0; i < 7000 * widen && trees.length < 700 * widen; i++) {
    const x = L + rand() * FW, y = 210 + rand() * (MAP_H - 210);
    const f = forestiness(x, y);
    if (f < -0.2 && rand() < 0.92) continue;     // leave clearings
    if (f < 0.9 && rand() < 0.5) continue;       // thinner between the woods
    if (blocked(x, y)) continue;
    trees.push({ x, y, kind: rand() < 0.12 ? "pine" : "round", size: 5 + rand() * 4.5 });
  }
  // The Huldra's Grove: a thick ring of dark pines with golden glints
  const [gx, gy] = toMap(stopById("grove"));
  for (let i = 0; i < 60; i++) {
    const a = rand() * Math.PI * 2, d = 24 + rand() * 46;
    const x = gx + Math.cos(a) * d * 1.3, y = gy + Math.sin(a) * d * 0.8;
    if (!onRoad(x, y)) trees.push({ x, y, kind: "darkPine", size: 14 + rand() * 8 });
  }
  // Pines along the bottom of the mountains
  for (let x = L + 6; x < R; x += 8 + rand() * 7) {
    const y = 206 + rand() * 12;
    if (!blocked(x, y)) trees.push({ x, y, kind: "pine", size: 13 + rand() * 6 });
  }

  trees.sort((a, b) => a.y - b.y);              // draw back to front
  for (const t of trees) {
    if (t.kind === "round") bushyTree(ctx, t.x, t.y, t.size, rand);
    else pineTree(ctx, t.x, t.y, t.size + (t.kind === "pine" ? 4 : 0), t.kind === "darkPine");
  }
  for (let i = 0; i < 30; i++) softSpot(ctx, gx - 60 + rand() * 120, gy - 40 + rand() * 70, 3, C.gold, 0.9);

  // ---- Fog drifting over the marsh (drawn last so it sits on top) ----
  for (let i = 0; i < 12; i++) softSpot(ctx, mx - 70 + rand() * 140, my - 30 + rand() * 60, 16 + rand() * 18, "#ffffff", 0.55, 0.5);

  return canvas;
}
