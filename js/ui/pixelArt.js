// ============================================================
// Draws a character or object onto a <canvas>.
//
// First choice: the cartoon drawings in characterArt.js (outlined,
// chibi style). If a key isn't drawn there, it falls back to the pixel
// grid in data/sprites.js, smoothed with "Scale2x" three times so the
// stair-step edges are rounded off.
// ============================================================

import { sprites, palette } from "../../data/sprites.js";
import { ART, drawCrackOver } from "./characterArt.js";
import { el } from "./dom.js";

const ART_PX = 24;                    // canvas pixels per sprite unit for the cartoon drawings

/** Width and height of a sprite, in sprite units. */
export function spriteSize(key) {
  if (ART[key]) return { w: ART[key].w, h: ART[key].h };
  const sp = sprites[key];
  return sp ? { w: sp.rows[0].length, h: sp.rows.length } : { w: 16, h: 16 };
}

const SMOOTH_PASSES = 3;              // each pass doubles the size: 3 passes = 8×
const ZOOM = 2 ** SMOOTH_PASSES;

/**
 * drawSprite("hero1", { scale: 6, cracked: false, className: "bob" })
 * Returns a <canvas> (or an <img> if the sprite has a PNG, or a labeled
 * placeholder box if the sprite doesn't exist yet).
 *   scale: on-screen pixels per sprite pixel
 *   unit:  instead of `scale`, size in scene units (CSS variable --u), so it grows with the scene
 */
export function drawSprite(key, { scale = 4, unit = null, cracked = false, className = "", label } = {}) {
  const sprite = sprites[key];
  const art = ART[key];
  const altText = (label || art?.label || sprite?.label || key) + (cracked ? " (cracked)" : "");
  const sizeStyle = (w, h) => unit
    ? { width: `calc(var(--u) * ${w * unit})`, height: `calc(var(--u) * ${h * unit})` }
    : { width: `${w * scale}px`, height: `${h * scale}px` };

  // The cartoon drawing, if there is one.
  if (art) {
    const canvas = el("canvas", {
      class: `sprite ${className}`,
      attrs: { width: art.w * ART_PX, height: art.h * ART_PX, role: "img", "aria-label": altText },
      style: sizeStyle(art.w, art.h)
    });
    const ctx = canvas.getContext("2d");
    ctx.scale(ART_PX, ART_PX);
    art.draw(ctx);
    if (cracked) drawCrackOver(ctx, art.w, art.h);
    return canvas;
  }

  // No drawing yet: show a clearly labeled placeholder box.
  if (!sprite) {
    return el("div", {
      class: `sprite sprite-placeholder ${className}`,
      text: altText,
      attrs: { role: "img", "aria-label": altText },
      style: unit
        ? { width: `calc(var(--u) * ${16 * unit})`, height: `calc(var(--u) * ${16 * unit})` }
        : { width: `${16 * scale}px`, height: `${16 * scale}px` }
    });
  }

  // Real art added later: use the PNG.
  if (sprite.image) {
    return el("img", {
      class: `sprite ${className}`,
      attrs: { src: sprite.image, alt: altText, width: sprite.w * scale, height: sprite.h * scale }
    });
  }

  const h = sprite.rows.length;
  const w = sprite.rows[0].length;

  // Turn the rows into a grid of palette keys (null = see-through), add the crack, then smooth.
  let grid = sprite.rows.map(row => [...row].map(ch => (ch === "." || !palette[ch] ? null : ch)));
  if (cracked) grid = addCrack(grid);
  for (let i = 0; i < SMOOTH_PASSES; i++) grid = scale2x(grid);

  const canvas = el("canvas", {
    class: `sprite ${className}`,
    attrs: { width: w * ZOOM, height: h * ZOOM, role: "img", "aria-label": altText },
    style: unit
      ? { width: `calc(var(--u) * ${w * unit})`, height: `calc(var(--u) * ${h * unit})` }
      : { width: `${w * scale}px`, height: `${h * scale}px` }
  });
  const ctx = canvas.getContext("2d");
  grid.forEach((row, y) => {
    row.forEach((ch, x) => {
      if (!ch) return;
      ctx.fillStyle = palette[ch];
      ctx.fillRect(x, y, 1, 1);
    });
  });
  return canvas;
}

/**
 * Scale2x (also called EPX): doubles a pixel grid and rounds off diagonal
 * edges. For each pixel P with neighbours A (up), B (right), C (left), D (down),
 * each of its 4 new pixels copies a neighbour when two neighbours agree.
 */
function scale2x(grid) {
  const h = grid.length, w = grid[0].length;
  const at = (x, y, fallback) => (x < 0 || y < 0 || x >= w || y >= h ? fallback : grid[y][x]);
  const out = Array.from({ length: h * 2 }, () => new Array(w * 2));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const P = grid[y][x];
      const A = at(x, y - 1, P), B = at(x + 1, y, P), Cc = at(x - 1, y, P), D = at(x, y + 1, P);
      out[y * 2][x * 2]         = Cc === A && Cc !== D && A !== B ? A : P;
      out[y * 2][x * 2 + 1]     = A === B && A !== Cc && B !== D ? B : P;
      out[y * 2 + 1][x * 2]     = D === Cc && D !== B && Cc !== A ? Cc : P;
      out[y * 2 + 1][x * 2 + 1] = B === D && B !== A && D !== Cc ? D : P;
    }
  }
  return out;
}

/** A dark zig-zag crack down the middle of the sprite, only on filled pixels. */
function addCrack(grid) {
  const g = grid.map(row => [...row]);
  const h = g.length, w = g[0].length;
  const zigzag = [0, -1, -1, 0, 1, 1];
  const x = Math.floor(w / 2);
  for (let y = 0; y < h; y++) {
    const cx = x + zigzag[y % zigzag.length];
    if (g[y][cx]) g[y][cx] = "0";
    if (y === Math.floor(h / 2) && g[y][cx + 1]) {
      g[y][cx + 1] = "0";
      if (g[y + 1]?.[cx + 2]) g[y + 1][cx + 2] = "0";
    }
  }
  return g;
}
