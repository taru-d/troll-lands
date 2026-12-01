// ============================================================
// PAINTED BRUSHES: soft, storybook-style drawing for the map and scenes
// (round bushy trees, orange-roofed stone cottages, cream paths, teal water).
//
// Everything is drawn in "world units" (the map is 400 units across its
// central strip; a scene is 480 × 270 units). The canvas is created at
// `k` real pixels per unit, so the painting stays sharp on any screen.
// ============================================================

/** The painted palette. Change a colour here and it changes everywhere. */
export const C = {
  grass: "#74c043", grassLight: "#94d65c", grassDark: "#57a335", grassDeep: "#3f852b",
  leafDark: "#2c6a2b", leaf: "#3f8a31", leafMid: "#59a93c", leafLight: "#86cf55", leafShine: "#b5e57a",
  pineDark: "#1f4a2c", pine: "#2d6a3a", pineLight: "#4b8f4c",
  shadow: "rgba(18, 48, 22, 0.28)",
  path: "#ecdcaa", pathEdge: "#c8ae78", pathLight: "#f7eecd",
  roof: "#d9642d", roofDark: "#ac461e", roofLight: "#ee8c4c",
  wall: "#efe6d2", wallShade: "#cbbfa6", stone: "#aaa59b", stoneDark: "#7c776e", stoneLight: "#d2cdc2",
  wood: "#8a5a34", woodDark: "#5c3920", woodLight: "#b37c4b",
  water: "#2f8090", waterDeep: "#1d5a6a", waterLight: "#5bb2b5", waterShine: "#c9efe9",
  sand: "#dcc58e",
  rock: "#848197", rockDark: "#5d5a70", rockLight: "#b3b0c2", snow: "#f5f7fc",
  dirt: "#7b5337", dirtDark: "#46291a",
  tarn: "#183f50", tarnDeep: "#0c2531",
  marsh: "#4f7f45", marshDark: "#3a6539", puddle: "#4f6f78",
  field: "#e6bb4c", fieldDark: "#c99a37", fieldGreen: "#a3cf5a",
  gold: "#ffd75e"
};

/** Make a canvas `w × h` units big at `k` pixels per unit. Draw in units afterwards. */
export function makePaintCanvas(w, h, k) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w * k));
  canvas.height = Math.max(1, Math.round(h * k));
  const ctx = canvas.getContext("2d");
  ctx.scale(k, k);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  return { canvas, ctx };
}

/** A seeded random number generator, so the world looks the same every time. */
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2);
  ctx.fill();
}

export function oval(ctx, x, y, rx, ry, color, rotation = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rotation, 0, Math.PI * 2);
  ctx.fill();
}

/** A soft glow or patch that fades out at the edges. */
export function softSpot(ctx, x, y, r, color, alpha = 0.35, squash = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, squash);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, withAlpha(color, alpha));
  g.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** "#rrggbb" + alpha → "rgba(...)". */
export function withAlpha(hex, a) {
  if (hex.startsWith("rgba")) return hex;
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

export function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
}

/** A closed, smooth, slightly wobbly blob (for ponds, hills and bushes). */
export function blobPath(ctx, x, y, rx, ry, rand, wobble = 0.18, points = 14) {
  const pts = [];
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const w = 1 + (rand() - 0.5) * 2 * wobble;
    pts.push([x + Math.cos(a) * rx * w, y + Math.sin(a) * ry * w]);
  }
  ctx.beginPath();
  for (let i = 0; i <= points; i++) {
    const p = pts[i % points];
    const n = pts[(i + 1) % points];
    const mx = (p[0] + n[0]) / 2, my = (p[1] + n[1]) / 2;
    if (i === 0) ctx.moveTo(mx, my);
    else ctx.quadraticCurveTo(p[0], p[1], mx, my);
  }
  ctx.closePath();
}

/** Smooth curve through points (Catmull–Rom), returning many points close together. */
export function smoothCurve(points, stepsPerSegment = 40) {
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(points.length - 1, i + 2)];
    for (let s = 0; s < stepsPerSegment; s++) {
      const t = s / stepsPerSegment, t2 = t * t, t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
      ]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

/** Stroke a line through many points. */
export function strokeLine(ctx, points, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
}

// ---------- Ground ----------

/** Grass with soft light and dark patches and little tufts. */
export function grassField(ctx, x, y, w, h, rand, density = 1) {
  ctx.fillStyle = C.grass;
  ctx.fillRect(x, y, w, h);
  const area = (w * h) / 10000;
  for (let i = 0; i < 26 * area * density; i++) {
    softSpot(ctx, x + rand() * w, y + rand() * h, 12 + rand() * 34, rand() < 0.5 ? C.grassLight : C.grassDark, 0.45, 0.6);
  }
  ctx.lineWidth = 0.5;
  for (let i = 0; i < 260 * area * density; i++) {            // tufts
    const tx = x + rand() * w, ty = y + rand() * h;
    ctx.strokeStyle = rand() < 0.6 ? C.grassDark : C.grassLight;
    ctx.beginPath();
    ctx.moveTo(tx, ty); ctx.lineTo(tx - 0.6, ty - 1.6);
    ctx.moveTo(tx + 0.7, ty); ctx.lineTo(tx + 1.1, ty - 1.4);
    ctx.stroke();
  }
  for (let i = 0; i < 30 * area * density; i++) {             // flowers
    circle(ctx, x + rand() * w, y + rand() * h, 0.6, ["#fff6d8", "#ffe36b", "#f59ab0"][Math.floor(rand() * 3)]);
  }
}

// ---------- Trees ----------

/** A round, bushy tree seen from above (like the reference map). r = canopy radius. */
export function bushyTree(ctx, x, y, r, rand) {
  oval(ctx, x + r * 0.35, y + r * 0.45, r * 1.05, r * 0.75, C.shadow);
  const lobes = 6;
  const layer = (dx, dy, lr, color) => {
    for (let i = 0; i < lobes; i++) {
      const a = (i / lobes) * Math.PI * 2 + rand() * 0.4;
      circle(ctx, x + dx + Math.cos(a) * r * 0.45, y + dy + Math.sin(a) * r * 0.45, lr * (0.85 + rand() * 0.3), color);
    }
    circle(ctx, x + dx, y + dy, lr * 1.1, color);
  };
  layer(0, 0, r * 0.62, C.leafDark);
  layer(-r * 0.08, -r * 0.1, r * 0.55, C.leaf);
  layer(-r * 0.2, -r * 0.24, r * 0.38, C.leafMid);
  for (let i = 0; i < 3; i++) circle(ctx, x - r * 0.35 + rand() * r * 0.3, y - r * 0.42 + rand() * r * 0.25, r * 0.16, C.leafLight);
  circle(ctx, x - r * 0.38, y - r * 0.45, r * 0.08, C.leafShine);
}

/** A round tree seen from the side, with a trunk. (x, y) is the foot of the trunk. */
export function sideTree(ctx, x, y, r, rand) {
  oval(ctx, x, y, r * 0.9, r * 0.22, C.shadow);
  ctx.fillStyle = C.woodDark;
  ctx.fillRect(x - r * 0.12, y - r * 1.1, r * 0.24, r * 1.1);
  bushyTree(ctx, x, y - r * 1.5, r, rand);
}

/** A tall pine (side view). (x, y) is the base; h its height. */
export function pineTree(ctx, x, y, h, dark = false) {
  const w = h * 0.36;
  oval(ctx, x + w * 0.2, y, w * 0.9, w * 0.25, C.shadow);
  ctx.fillStyle = C.woodDark;
  ctx.fillRect(x - w * 0.08, y - h * 0.15, w * 0.16, h * 0.15);
  const tiers = 3;
  for (let i = 0; i < tiers; i++) {
    const top = y - h + (i * h) / (tiers + 0.6);
    const base = y - h * 0.12 - ((tiers - 1 - i) * h) / 7;
    const half = w * (0.55 + i * 0.22);
    poly(ctx, [[x, top], [x + half, base], [x - half, base]], dark ? C.pineDark : C.pine);
    poly(ctx, [[x, top], [x - half * 0.15, base], [x - half, base]], dark ? C.pine : C.pineLight);
  }
}

// ---------- Buildings ----------

/** A cottage seen from above at an angle: stone walls and a big orange roof. (x, y) = bottom centre. */
export function cottage(ctx, x, y, w, rand, roof = C.roof) {
  const wallH = w * 0.42, roofH = w * 0.5;
  oval(ctx, x + w * 0.12, y + 1, w * 0.62, w * 0.16, C.shadow);
  // walls
  ctx.fillStyle = C.wall; ctx.fillRect(x - w / 2, y - wallH, w, wallH);
  ctx.fillStyle = C.wallShade; ctx.fillRect(x + w * 0.18, y - wallH, w * 0.32, wallH);
  // door and windows
  ctx.fillStyle = C.wood; ctx.fillRect(x - w * 0.08, y - wallH * 0.62, w * 0.16, wallH * 0.62);
  ctx.fillStyle = "#4a5e72";
  ctx.fillRect(x - w * 0.36, y - wallH * 0.7, w * 0.14, w * 0.12);
  ctx.fillRect(x + w * 0.24, y - wallH * 0.7, w * 0.14, w * 0.12);
  // roof: lit left plane, shaded right plane, ridge
  const eaveY = y - wallH + 1, ridgeY = eaveY - roofH;
  poly(ctx, [[x - w / 2 - w * 0.08, eaveY], [x - w * 0.3, ridgeY], [x + w * 0.3, ridgeY], [x + w / 2 + w * 0.08, eaveY]], roof === C.roof ? C.roofDark : shade(roof));
  poly(ctx, [[x - w / 2 - w * 0.08, eaveY], [x - w * 0.3, ridgeY], [x + w * 0.05, ridgeY], [x - w * 0.05, eaveY]], roof);
  ctx.strokeStyle = withAlpha("#5a2a10", 0.35); ctx.lineWidth = 0.4;
  for (let i = 1; i < 4; i++) {                    // tile rows
    const ty = eaveY - (roofH * i) / 4;
    const inset = (w * 0.38 * i) / 4;
    ctx.beginPath(); ctx.moveTo(x - w / 2 - w * 0.08 + inset, ty); ctx.lineTo(x + w / 2 + w * 0.08 - inset, ty); ctx.stroke();
  }
  strokeLine(ctx, [[x - w * 0.3, ridgeY], [x + w * 0.3, ridgeY]], 0.9, C.roofLight);
  // chimney
  ctx.fillStyle = C.stone; ctx.fillRect(x + w * 0.16, ridgeY - w * 0.06, w * 0.1, roofH * 0.45);
}

function shade(hex) {
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.round(v * 0.78).toString(16).padStart(2, "0");
  return `#${f((n >> 16) & 255)}${f((n >> 8) & 255)}${f(n & 255)}`;
}

/** A round stone tower with a cone roof. (x, y) = bottom centre. */
export function tower(ctx, x, y, r, h, roof = C.roof) {
  oval(ctx, x + r * 0.4, y + 1, r * 1.3, r * 0.45, C.shadow);
  const g = ctx.createLinearGradient(x - r, 0, x + r, 0);
  g.addColorStop(0, C.stoneLight); g.addColorStop(0.55, C.stone); g.addColorStop(1, C.stoneDark);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - h, r * 2, h);
  oval(ctx, x, y, r, r * 0.35, C.stoneDark);
  ctx.fillStyle = "#3a3f4a"; ctx.fillRect(x - r * 0.25, y - h * 0.62, r * 0.5, h * 0.2);  // window
  poly(ctx, [[x - r * 1.25, y - h], [x, y - h - r * 2.4], [x + r * 1.25, y - h]], roof);
  poly(ctx, [[x, y - h - r * 2.4], [x + r * 1.25, y - h], [x + r * 0.2, y - h]], shade(roof));
}

// ---------- Water ----------

/** A pond with a sandy rim, teal water and a few shiny ripples. */
export function pond(ctx, x, y, rx, ry, rand, deep = false) {
  ctx.save();
  blobPath(ctx, x, y + 1, rx + 2.5, ry + 2, rand, 0.12);
  ctx.fillStyle = C.grassDeep; ctx.fill();
  const r2 = seeded(Math.floor(x * 7 + y * 13));
  blobPath(ctx, x, y, rx + 1.2, ry + 1, r2, 0.12);
  ctx.fillStyle = C.sand; ctx.fill();
  blobPath(ctx, x, y, rx, ry, seeded(Math.floor(x * 7 + y * 13)), 0.12);
  const g = ctx.createRadialGradient(x - rx * 0.3, y - ry * 0.3, 0, x, y, Math.max(rx, ry));
  g.addColorStop(0, deep ? C.tarn : C.waterLight);
  g.addColorStop(0.6, deep ? C.tarnDeep : C.water);
  g.addColorStop(1, deep ? "#081a22" : C.waterDeep);
  ctx.fillStyle = g; ctx.fill();
  ctx.clip();
  ctx.strokeStyle = withAlpha(C.waterShine, deep ? 0.25 : 0.7);
  ctx.lineWidth = 0.6;
  for (let i = 0; i < (rx * ry) / 60 + 2; i++) {
    const wx = x - rx + rand() * rx * 2, wy = y - ry + rand() * ry * 2, ww = 2 + rand() * 4;
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + ww / 2, wy - 0.8, wx + ww, wy); ctx.stroke();
  }
  ctx.restore();
}

// ---------- Mountains ----------

/** A range of painted mountains across the width, with snowy peaks. */
export function mountains(ctx, x0, w, baseY, peakY, rand, far = false) {
  let x = x0 - 20;
  while (x < x0 + w + 20) {
    const pw = 40 + rand() * 50;
    const top = peakY + rand() * (baseY - peakY) * 0.45;
    const px = x + pw / 2 + (rand() - 0.5) * 10;
    const light = far ? "#a9b4cf" : C.rockLight, mid = far ? "#8d98b8" : C.rock, dark = far ? "#727ca0" : C.rockDark;
    poly(ctx, [[x, baseY], [px, top], [x + pw, baseY]], mid);
    poly(ctx, [[px, top], [x + pw, baseY], [px + pw * 0.08, baseY]], dark);
    poly(ctx, [[px, top], [x, baseY], [x + pw * 0.2, baseY]], light);
    // Snow cap: its edges run exactly down the mountain's own slopes.
    // `along(edgeX, f)` = the point a fraction f of the way down from the peak
    // towards the base point (edgeX, baseY).
    const H = baseY - top;
    const along = (edgeX, f) => [px + (edgeX - px) * f, top + H * f];
    const f = 0.26 + rand() * 0.08;                 // how far down the snow reaches
    const left = along(x, f);                       // on the left slope
    const right = along(x + pw, f * 0.9);           // on the right slope
    const ridge = along(px + pw * 0.08, f * 1.05);  // where the lit and shaded faces meet
    // lit (left) side of the snow, with a jagged lower edge
    poly(ctx, [[px, top], ridge,
      along(px - pw * 0.12, f * 0.72), along(px - pw * 0.26, f * 0.95), along(x + pw * 0.12, f * 0.7),
      left], C.snow);
    // shaded (right) side of the snow
    poly(ctx, [[px, top], right,
      along(px + pw * 0.38, f * 0.62), along(px + pw * 0.22, f * 0.85),
      ridge], "#d2d9e8");
    x += pw * 0.6;
  }
}

/** A puffy white cloud. */
export function cloud(ctx, x, y, s) {
  for (const [dx, dy, r] of [[0, 0, 1], [1.1, 0.2, 0.8], [-1.1, 0.25, 0.75], [0.5, -0.5, 0.7], [-0.5, -0.35, 0.6]]) {
    circle(ctx, x + dx * s * 6, y + dy * s * 6, r * s * 6, "rgba(255,255,255,0.92)");
  }
  oval(ctx, x, y + s * 4, s * 11, s * 2.2, "rgba(210,228,245,0.9)");
}
