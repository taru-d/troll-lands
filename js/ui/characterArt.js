// ============================================================
// CHARACTER ART: smooth, cartoon-style characters in the "chibi" RPG
// style (big heads, small bodies, thick dark outlines, flat colours
// with one shadow side).
//
// Each entry has a box size (w × h, in sprite units) and a draw(ctx)
// function that draws inside that box. drawSprite() in pixelArt.js uses
// these first, and falls back to the pixel grids in data/sprites.js.
// Feet always touch the bottom-centre of the box.
// ============================================================

const OUT = "#3a2518";            // outline colour (dark brown, like the reference)
const LW = 0.42;                  // outline width
const TAU = Math.PI * 2;
const SHADE = "rgba(45, 22, 10, 0.22)";

// ---------- little drawing helpers ----------

/**
 * Draw one outlined shape. `path` adds the outline to the context.
 * `shadeX`: everything right of this x gets a darker shadow (light comes from the left).
 */
function shape(ctx, path, fill, { shadeX = null, outline = true, shadeColor = SHADE } = {}) {
  ctx.beginPath(); path(ctx);
  ctx.fillStyle = fill; ctx.fill();
  if (shadeX !== null) {
    ctx.save(); ctx.clip();
    ctx.fillStyle = shadeColor; ctx.fillRect(shadeX, -100, 200, 300);
    ctx.restore();
  }
  if (outline) {
    ctx.beginPath(); path(ctx);
    ctx.lineWidth = LW; ctx.strokeStyle = OUT; ctx.lineJoin = "round"; ctx.stroke();
  }
}
const rr = (x, y, w, h, r) => c => c.roundRect(x, y, w, h, r);
const ell = (x, y, rx, ry, rot = 0) => c => c.ellipse(x, y, rx, ry, rot, 0, TAU);
const pts = list => c => { list.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
function dot(ctx, x, y, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
function line(ctx, points, width = LW, color = OUT) {
  ctx.beginPath(); points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.lineWidth = width; ctx.strokeStyle = color; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke();
}

/** Simple chibi face: dot eyes with a shine, a little mouth, rosy cheeks. */
function face(ctx, { stern = false, smirk = false, mouthOpen = false, blush = true, eyeY = 8.1 } = {}) {
  for (const ex of [6.3, 9.7]) {
    ctx.fillStyle = OUT; ctx.beginPath(); ctx.ellipse(ex, eyeY, 0.48, 0.66, 0, 0, TAU); ctx.fill();
    dot(ctx, ex - 0.15, eyeY - 0.25, 0.15, "#ffffff");
  }
  if (stern) { line(ctx, [[5.4, 6.7], [7, 7.2]], 0.35); line(ctx, [[10.6, 6.7], [9, 7.2]], 0.35); }
  if (blush) { dot(ctx, 5.2, 9.4, 0.6, "rgba(235,120,110,0.35)"); dot(ctx, 10.8, 9.4, 0.6, "rgba(235,120,110,0.35)"); }
  if (mouthOpen) shape(ctx, ell(8, 10.1, 0.75, 0.55), "#8a3a2e", { outline: false });
  else if (smirk) line(ctx, [[7.2, 10], [8.2, 10.2], [9.2, 9.7]], 0.32);
  else line(ctx, [[7.4, 10], [8, 10.25], [8.6, 10]], 0.32);
}

/**
 * A chibi person in a 16 × 22 box. Options choose the colours and parts.
 *   hair(ctx): draws the hair over the head (optional)
 *   rightArmUp: raise the right arm (to hold something up); hold(ctx) draws the held thing
 */
function person(ctx, o) {
  if (o.back) o.back(ctx);                                     // things behind (braids, cape)
  if (o.cape) shape(ctx, pts([[4, 11.4], [12, 11.4], [13.4, 20.4], [2.6, 20.4]]), o.cape, { shadeX: 9.2 });
  // legs and boots
  shape(ctx, rr(5.5, 16.8, 2.2, 3.6, 0.5), o.pants);
  shape(ctx, rr(8.3, 16.8, 2.2, 3.6, 0.5), o.pants, { shadeX: 9.6 });
  shape(ctx, rr(4.8, 19.4, 3.2, 2.2, [1, 1, 0.5, 0.5]), o.boots);
  shape(ctx, rr(8.0, 19.4, 3.2, 2.2, [1, 1, 0.5, 0.5]), o.boots, { shadeX: 9.8 });
  // arms
  shape(ctx, rr(3.1, 11.9, 2.3, 4.8, 1.1), o.sleeve || o.tunic);
  shape(ctx, ell(4.25, 16.9, 0.95, 0.95), o.skin);
  if (o.rightArmUp) {
    ctx.save(); ctx.translate(11.4, 12.6); ctx.rotate(-2.3);
    shape(ctx, rr(-1.15, 0, 2.3, 4.8, 1.1), o.sleeve || o.tunic, { shadeX: 0.2 });
    shape(ctx, ell(0, 5, 0.95, 0.95), o.skin);
    ctx.restore();
  } else {
    shape(ctx, rr(10.6, 11.9, 2.3, 4.8, 1.1), o.sleeve || o.tunic, { shadeX: 11.6 });
    shape(ctx, ell(11.75, 16.9, 0.95, 0.95), o.skin);
  }
  // body
  shape(ctx, c => { c.moveTo(5, 11.2); c.lineTo(11, 11.2); c.lineTo(11.9, 17.6); c.quadraticCurveTo(8, 18.5, 4.1, 17.6); c.closePath(); }, o.tunic, { shadeX: 9.4 });
  if (o.trim) shape(ctx, pts([[6.2, 11.2], [9.8, 11.2], [8, 13.6]]), o.trim);
  shape(ctx, rr(4.5, 15.2, 7, 1.1, 0.3), o.belt || "#6b4426");
  shape(ctx, rr(7.4, 15.05, 1.2, 1.4, 0.2), "#e3b23c");
  if (o.hold) o.hold(ctx);
  // head
  shape(ctx, ell(8, 7.4, 5.1, 4.8), o.skin, { shadeX: 10.6 });
  face(ctx, o.face || {});
  if (o.beard) o.beard(ctx);
  if (o.hair) o.hair(ctx);
}

// ---------- hair styles ----------

const messyHair = color => ctx => {
  shape(ctx, c => {
    c.moveTo(2.8, 8.2);
    c.bezierCurveTo(2.2, 1.6, 13.8, 1.6, 13.2, 8.2);
    [[12.4, 6.4], [11.3, 7.2], [10.6, 5.7], [9.3, 6.8], [8.4, 5.4], [7.2, 6.7], [6.2, 5.6], [5, 6.9], [4.2, 5.8], [3.4, 7]].forEach(([x, y]) => c.lineTo(x, y));
    c.closePath();
  }, color, { shadeX: 10.4 });
  shape(ctx, pts([[6.5, 3.1], [7.4, 1.2], [8.4, 2.9]]), color);
  shape(ctx, pts([[8.6, 2.9], [10.2, 1.6], [10.4, 3.4]]), color);
};

const braidHair = (color, ribbon) => ({
  back: ctx => {
    for (const bx of [3.1, 12.9]) {
      for (let i = 0; i < 4; i++) shape(ctx, ell(bx, 10 + i * 1.6, 1.05, 0.95), color, { shadeX: bx + 0.2 });
      shape(ctx, ell(bx, 16.4, 0.9, 0.6), ribbon);
    }
  },
  hair: ctx => {
    shape(ctx, c => {
      c.moveTo(2.8, 8.6);
      c.bezierCurveTo(2.1, 1.4, 13.9, 1.4, 13.2, 8.6);
      c.quadraticCurveTo(12, 5.8, 9.4, 5.6);
      c.quadraticCurveTo(8.2, 6.6, 6.6, 5.6);
      c.quadraticCurveTo(4, 5.8, 2.8, 8.6);
      c.closePath();
    }, color, { shadeX: 10.4 });
  }
});

const curlyHair = color => ctx => {
  const bumps = [[3.4, 7.2, 1.3], [3.6, 5.2, 1.4], [4.8, 3.6, 1.5], [6.6, 2.6, 1.6], [8.6, 2.4, 1.6], [10.5, 3, 1.5], [12, 4.4, 1.4], [12.7, 6.4, 1.3], [12.5, 7.8, 1.1]];
  shape(ctx, c => { c.moveTo(3, 7.6); c.bezierCurveTo(2.6, 2, 13.4, 2, 13, 7.6); c.quadraticCurveTo(8, 4.8, 3, 7.6); c.closePath(); }, color);
  for (const [x, y, r] of bumps) shape(ctx, ell(x, y, r, r), color, { shadeX: 10.6 });
  for (const [x, y] of [[5.6, 5.4], [7.4, 5], [9.2, 5.1], [10.8, 5.6]]) shape(ctx, ell(x, y, 1, 0.9), color, { outline: false });
};

const swoopHair = color => ctx => {
  shape(ctx, c => {
    c.moveTo(2.8, 8);
    c.bezierCurveTo(2, 1.2, 14.6, 0.8, 13.4, 7.6);
    c.quadraticCurveTo(12.4, 4.6, 8.6, 5.4);
    c.quadraticCurveTo(5.4, 6.2, 4.6, 7.4);
    c.quadraticCurveTo(3.8, 6.8, 2.8, 8);
    c.closePath();
  }, color, { shadeX: 10.8 });
  line(ctx, [[5, 3.6], [8.4, 2.8], [12, 3.8]], 0.25, "rgba(255,255,255,0.6)");
};

// ---------- the characters ----------

export const ART = {
  // The three hero looks (16 × 22)
  hero1: {
    w: 16, h: 22, label: "Your hero",
    draw: ctx => person(ctx, {
      skin: "#f2c9a0", tunic: "#6f7f99", trim: "#d9d2c2", pants: "#4b4035", boots: "#6b4426",
      cape: "#3e6b45", hair: messyHair("#8a5530")
    })
  },
  hero2: {
    w: 16, h: 22, label: "Your hero",
    draw: ctx => {
      const braids = braidHair("#e2752f", "#f2c33c");
      person(ctx, {
        skin: "#f4cfaa", tunic: "#3f8a4a", trim: "#f0e2c0", pants: "#5a3b2a", boots: "#7a4a2a",
        back: braids.back, hair: braids.hair
      });
    }
  },
  hero3: {
    w: 16, h: 22, label: "Your hero",
    draw: ctx => person(ctx, {
      skin: "#a96a45", tunic: "#2f73b5", trim: "#e3b23c", pants: "#3d3a44", boots: "#5b3a24",
      cape: "#8a3b2f", hair: curlyHair("#2a1d1a")
    })
  },

  // Thor: helmet, huge red beard, red cape, hammer held high (20 × 24)
  thor: {
    w: 20, h: 24, label: "Thor, holding up his hammer",
    draw: ctx => {
      ctx.save(); ctx.translate(1.4, 2); ctx.scale(1.05, 1);
      person(ctx, {
        skin: "#f0c39b", tunic: "#3a6fb0", sleeve: "#3a6fb0", trim: "#cfd6e0", pants: "#4a3a30", boots: "#6b4426",
        cape: "#b5372e", face: { stern: true, blush: false },
        rightArmUp: true,
        hold: c => {
          // the hammer, held up by the raised hand
          shape(c, rr(12.9, 2.6, 0.9, 6.6, 0.3), "#7a4a2a");
          shape(c, rr(10.9, 0.2, 4.9, 3, 0.6), "#a9aeb8", { shadeX: 13.6 });
          line(c, [[11.4, 1.1], [15.3, 1.1]], 0.25, "rgba(255,255,255,0.6)");
        },
        beard: c => {
          shape(c, c2 => { c2.moveTo(3.3, 8.2); c2.quadraticCurveTo(3.6, 14.2, 8, 15.2); c2.quadraticCurveTo(12.4, 14.2, 12.7, 8.2); c2.quadraticCurveTo(8, 11.6, 3.3, 8.2); c2.closePath(); }, "#c8442c", { shadeX: 10.4 });
          shape(c, c2 => { c2.moveTo(5.6, 10); c2.quadraticCurveTo(8, 9, 10.4, 10); c2.quadraticCurveTo(8, 11.2, 5.6, 10); c2.closePath(); }, "#a8361f");
        },
        hair: c => {
          // steel helmet with a nose guard
          shape(c, cc => { cc.moveTo(2.7, 7.4); cc.bezierCurveTo(2.4, 0.6, 13.6, 0.6, 13.3, 7.4); cc.closePath(); }, "#b8bec8", { shadeX: 10.2 });
          shape(c, rr(2.4, 6.4, 11.2, 1.4, 0.5), "#8e96a3");
          shape(c, rr(7.5, 6.6, 1, 2.6, 0.3), "#8e96a3");
          line(c, [[4.6, 3.6], [6.6, 2.4]], 0.3, "rgba(255,255,255,0.7)");
        }
      });
      ctx.restore();
    }
  },

  // The Stortroll: a huge mossy troll with three little Småtroll clinging on (28 × 26)
  stortroll: {
    w: 28, h: 26, label: "The Stortroll, with Småtroll clinging to him",
    draw: ctx => {
      const skin = "#8a9a70", skinShade = 17;
      // legs and feet
      shape(ctx, rr(8, 21, 4, 4, 1.2), skin); shape(ctx, rr(16, 21, 4, 4, 1.2), skin, { shadeX: 18 });
      shape(ctx, ell(10, 25, 3, 1.2), "#6a7856"); shape(ctx, ell(18, 25, 3, 1.2), "#6a7856");
      // arms, long and heavy
      shape(ctx, rr(2.2, 11, 4.6, 11, 2.2), skin);
      shape(ctx, rr(21.2, 11, 4.6, 11, 2.2), skin, { shadeX: 23 });
      shape(ctx, ell(4.5, 22.2, 2.2, 1.7), skin); shape(ctx, ell(23.5, 22.2, 2.2, 1.7), skin, { shadeX: 23.5 });
      // body
      shape(ctx, ell(14, 16, 9.4, 7.8), skin, { shadeX: skinShade + 1 });
      shape(ctx, ell(14, 18, 5.4, 4.2), "#a7b48a", { outline: false });
      // moss patches
      for (const [x, y, r] of [[8.5, 13, 1.6], [19.5, 18.5, 1.4], [11, 20, 1.1], [17.5, 11.8, 1.2]]) shape(ctx, ell(x, y, r, r * 0.7), "#4f8a3a", { outline: false });
      // head
      shape(ctx, ell(14, 9.5, 7, 5.6), skin, { shadeX: skinShade });
      shape(ctx, c => { c.moveTo(8.6, 7.6); c.quadraticCurveTo(14, 5.6, 19.4, 7.6); c.lineTo(19.2, 8.4); c.quadraticCurveTo(14, 6.8, 8.8, 8.4); c.closePath(); }, "#6a7856");
      // little yellow eyes under the heavy brow
      for (const ex of [11.4, 16.6]) { shape(ctx, ell(ex, 9.2, 1, 0.8), "#f3d34a"); dot(ctx, ex + 0.2, 9.3, 0.38, OUT); }
      // big nose, wide mouth, tusks
      shape(ctx, ell(14, 11.3, 2.2, 1.7), "#7a8a62", { shadeX: 14.6 });
      shape(ctx, c => { c.moveTo(10, 13.2); c.quadraticCurveTo(14, 15.6, 18, 13.2); c.quadraticCurveTo(14, 14.2, 10, 13.2); c.closePath(); }, "#5a2d2a");
      shape(ctx, pts([[11.2, 13.6], [11.8, 11.9], [12.4, 13.9]]), "#f4ecd6");
      shape(ctx, pts([[15.6, 13.9], [16.2, 11.9], [16.8, 13.6]]), "#f4ecd6");
      // the Småtroll
      for (const [x, y] of [[14, 3.2], [5.4, 8.8], [22.6, 8.8]]) drawSmatroll(ctx, x, y, 0.9);
    }
  },

  // A single Småtroll (8 × 8)
  smatroll: { w: 8, h: 8, label: "A Småtroll", draw: ctx => drawSmatroll(ctx, 4, 4.4, 1.6) },

  // The Stortroll as an influencer: swoopy blond hair, magenta jacket, phone held up (16 × 22)
  influencer: {
    w: 16, h: 22, label: "The Stortroll as an influencer, holding up his phone",
    draw: ctx => person(ctx, {
      skin: "#f2c6a2", tunic: "#b5427e", sleeve: "#b5427e", trim: "#ffffff", pants: "#2e2c3a", boots: "#1f1d28",
      face: { smirk: true }, rightArmUp: true,
      hold: c => {
        shape(c, rr(12.2, 2.4, 2.6, 4.2, 0.5), "#22242e");
        shape(c, rr(12.6, 2.9, 1.8, 3.1, 0.3), "#47d6f0", { outline: false });
        dot(c, 13.5, 6.2, 0.2, "#888");
      },
      hair: swoopHair("#f3c845")
    })
  },

  // The ring light behind the influencer (16 × 16)
  ringLight: {
    w: 16, h: 16, label: "A ring light",
    draw: ctx => {
      shape(ctx, rr(7.5, 12, 1, 4, 0.3), "#6c6f7c");
      ctx.beginPath(); ctx.arc(8, 7, 6, 0, TAU);
      ctx.lineWidth = 2.4; ctx.strokeStyle = OUT; ctx.stroke();
      ctx.lineWidth = 1.6; ctx.strokeStyle = "#fffbe8"; ctx.stroke();
    }
  },

  // A grey bot account: a faceless profile icon with angry brows (10 × 10)
  bot: {
    w: 10, h: 10, label: "A grey bot account",
    draw: ctx => {
      shape(ctx, ell(5, 5, 4.4, 4.4), "#c4c9d4", { shadeX: 6.4 });
      ctx.save(); ctx.beginPath(); ctx.arc(5, 5, 4.2, 0, TAU); ctx.clip();
      shape(ctx, ell(5, 4.2, 1.7, 1.7), "#7b8296", { outline: false });
      shape(ctx, ell(5, 8.6, 3.2, 2.4), "#7b8296", { outline: false });
      ctx.restore();
      line(ctx, [[3.6, 3.2], [4.6, 3.7]], 0.3, "#e0464f"); line(ctx, [[6.4, 3.2], [5.4, 3.7]], 0.3, "#e0464f");
      shape(ctx, ell(8.3, 1.9, 1.1, 1.1), "#e0464f");
    }
  },

  // The Jotun, peeking over the mountains (32 × 16)
  jotun: {
    w: 32, h: 16, label: "The Jotun, watching from behind the mountains",
    draw: ctx => {
      // horns
      shape(ctx, c => { c.moveTo(7, 7); c.quadraticCurveTo(1.5, 5, 2.4, 0.6); c.quadraticCurveTo(5, 3.8, 9.4, 4.4); c.closePath(); }, "#e8dcc0", { shadeX: 6 });
      shape(ctx, c => { c.moveTo(25, 7); c.quadraticCurveTo(30.5, 5, 29.6, 0.6); c.quadraticCurveTo(27, 3.8, 22.6, 4.4); c.closePath(); }, "#e8dcc0", { shadeX: 27 });
      // shoulders and head
      shape(ctx, c => { c.moveTo(0.4, 16.2); c.quadraticCurveTo(1, 11.4, 6, 11); c.lineTo(26, 11); c.quadraticCurveTo(31, 11.4, 31.6, 16.2); c.closePath(); }, "#2c3058", { shadeX: 21 });
      shape(ctx, rr(5.4, 2.6, 21.2, 12.6, 5.6), "#353a68", { shadeX: 21, shadeColor: "rgba(10,10,30,0.3)" });
      // brow and glowing red eyes
      shape(ctx, c => { c.moveTo(8, 6.6); c.lineTo(14.6, 8.2); c.lineTo(14.4, 9); c.lineTo(8, 7.6); c.closePath(); }, "#22264a");
      shape(ctx, c => { c.moveTo(24, 6.6); c.lineTo(17.4, 8.2); c.lineTo(17.6, 9); c.lineTo(24, 7.6); c.closePath(); }, "#22264a");
      shape(ctx, ell(11.5, 9.2, 1.7, 0.95), "#ff4b4b"); shape(ctx, ell(20.5, 9.2, 1.7, 0.95), "#ff4b4b");
      dot(ctx, 11.1, 8.9, 0.35, "#ffd1d1"); dot(ctx, 20.1, 8.9, 0.35, "#ffd1d1");
      // grin full of teeth
      shape(ctx, c => { c.moveTo(9.4, 11.4); c.quadraticCurveTo(16, 15, 22.6, 11.4); c.quadraticCurveTo(16, 12.6, 9.4, 11.4); c.closePath(); }, "#5a1f3a");
      for (let x = 10.6; x < 21.6; x += 1.5) shape(ctx, pts([[x, 11.8], [x + 0.7, 13], [x + 1.3, 11.9]]), "#f4ecd6", { outline: false });
    }
  },

  // The Still Stone (12 × 10)
  stillStone: {
    w: 12, h: 10, label: "The Still Stone",
    draw: ctx => {
      shape(ctx, c => { c.moveTo(1, 8.6); c.bezierCurveTo(0, 3, 4, 0.8, 7, 1.2); c.bezierCurveTo(11, 1.6, 12, 6, 11, 8.6); c.closePath(); }, "#a7a9b4", { shadeX: 7.6 });
      shape(ctx, ell(4.4, 3.8, 1.6, 0.8, -0.4), "rgba(255,255,255,0.55)", { outline: false });
      shape(ctx, ell(8.2, 6.6, 1.3, 0.7), "#5f8f4a", { outline: false });
    }
  },

  // The bell of Tingby (12 × 12)
  bell: {
    w: 12, h: 12, label: "The bell of Tingby",
    draw: ctx => {
      shape(ctx, rr(5.2, 0.4, 1.6, 1.8, 0.5), "#8a5a34");
      shape(ctx, c => { c.moveTo(6, 1.8); c.bezierCurveTo(2.6, 1.8, 2.8, 6, 2.2, 8.4); c.lineTo(1, 9.6); c.lineTo(11, 9.6); c.lineTo(9.8, 8.4); c.bezierCurveTo(9.2, 6, 9.4, 1.8, 6, 1.8); c.closePath(); }, "#f3c13a", { shadeX: 7.4 });
      line(ctx, [[3.4, 7.8], [8.6, 7.8]], 0.3, "#c98f1e");
      shape(ctx, ell(4.4, 4.4, 0.6, 1.4, 0.3), "rgba(255,255,255,0.6)", { outline: false });
      shape(ctx, ell(6, 10.6, 1, 0.9), "#8a5a34");
    }
  }
};

/** A little pink Småtroll: round body, pointy ears, tiny eyes. */
function drawSmatroll(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape(ctx, pts([[-2, -0.6], [-2.9, -2.6], [-1.1, -1.5]]), "#e98aa0");
  shape(ctx, pts([[2, -0.6], [2.9, -2.6], [1.1, -1.5]]), "#e98aa0");
  shape(ctx, ell(0, 0, 2.2, 2), "#e98aa0", { shadeX: 0.9 });
  dot(ctx, -0.75, -0.2, 0.32, OUT); dot(ctx, 0.75, -0.2, 0.32, OUT);
  line(ctx, [[-0.6, 0.9], [0, 1.15], [0.6, 0.9]], 0.25);
  ctx.restore();
}

/** Draw a dark zig-zag crack across a drawing (for cracked tools). */
export function drawCrackOver(ctx, w, h) {
  line(ctx, [[w * 0.5, h * 0.12], [w * 0.42, h * 0.32], [w * 0.56, h * 0.5], [w * 0.46, h * 0.7], [w * 0.54, h * 0.88]], 0.45, OUT);
  line(ctx, [[w * 0.56, h * 0.5], [w * 0.7, h * 0.58]], 0.35, OUT);
}
