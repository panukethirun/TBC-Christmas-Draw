// The numbers of the group stars (starGroup.js): constellations, all in white. The star of a
// number sends out small stars like itself (starKinds.js), each flying the way that star flies.
// They settle where the figures bend, lines of light join them one by one, and star dust
// gathers in the strokes so that the number can be read from the back of a hall. The figures
// lie on the very spot of the type they replace, so the card can take over from them
// (starReveal.js).
import {
  clamp,
  easeInOut,
  easeOut,
  paintGlow,
  rnd,
  sheet,
  TAU,
} from "../paintKit.js";
import { lerp, pic, putAt, smooth, span } from "./kit.js";
import { paintGlint } from "./star.js";
import { WHITE } from "./starKinds.js";

/* ---------- figures ---------- */

const FACE = "Manrope, sans-serif",
  STROKE = 0.14; // of the type, in em
// The room of a figure, in em, and its middle: that of the number's own box.
const ROOM = { w: 1.3, h: 1.5, x: 0.65, y: 0.75 };
let baseline;
/** Ready to draw a figure F high with its middle at 0, 0: the y to give to fillText. */
function type(g, F) {
  g.font = `800 ${F}px ${FACE}`;
  g.textAlign = "center";
  g.lineJoin = "round";
  if (baseline === undefined) {
    const m = g.measureText("0"),
      up = m.fontBoundingBoxAscent / F,
      down = m.fontBoundingBoxDescent / F;
    // As CSS sets it: line-height 1.1 inside a padding of .1 and .13 em.
    baseline = -0.665 + 0.1 + (1.1 - up - down) / 2 + up;
  }
  return baseline * F;
}
const room = (F, k, paint) =>
  pic(ROOM.w * F, ROOM.h * F, ROOM.x * F, ROOM.y * F, k, paint);

// The lines of each constellation, along the middle of the strokes: 0 to 1 across the figure
// and down it. Every point is a star.
const LINES = {
  0: [
    [
      [0.5, 0],
      [0.92, 0.12],
      [1, 0.5],
      [0.92, 0.88],
      [0.5, 1],
      [0.08, 0.88],
      [0, 0.5],
      [0.08, 0.12],
      [0.5, 0],
    ],
  ],
  1: [
    [
      [0, 0.2],
      [1, 0],
      [1, 0.36],
      [1, 0.68],
      [1, 1],
    ],
  ],
  2: [
    [
      [0, 0.27],
      [0.18, 0.06],
      [0.55, 0],
      [0.93, 0.13],
      [0.9, 0.4],
      [0.48, 0.7],
      [0.04, 1],
      [0.52, 1],
      [1, 1],
    ],
  ],
  3: [
    [
      [0.04, 0],
      [0.5, 0],
      [0.94, 0],
      [0.46, 0.39],
      [0.88, 0.5],
      [1, 0.74],
      [0.8, 0.95],
      [0.4, 1],
      [0, 0.82],
    ],
  ],
  4: [
    [
      [0.6, 0],
      [0.3, 0.38],
      [0, 0.76],
      [0.4, 0.76],
      [0.8, 0.76],
      [1, 0.76],
    ],
    [
      [0.8, 0.46],
      [0.8, 0.76],
      [0.8, 1],
    ],
  ],
  5: [
    [
      [0.92, 0],
      [0.5, 0],
      [0.12, 0],
      [0.05, 0.45],
      [0.5, 0.37],
      [0.9, 0.48],
      [1, 0.72],
      [0.78, 0.95],
      [0.38, 1],
      [0, 0.82],
    ],
  ],
  6: [
    [
      [0.86, 0.09],
      [0.5, 0],
      [0.13, 0.14],
      [0, 0.5],
      [0.09, 0.86],
      [0.5, 1],
      [0.91, 0.86],
      [1, 0.65],
      [0.84, 0.44],
      [0.48, 0.38],
      [0, 0.5],
    ],
  ],
  7: [
    [
      [0, 0],
      [0.5, 0],
      [1, 0],
      [0.8, 0.34],
      [0.58, 0.67],
      [0.36, 1],
    ],
  ],
  8: [
    [
      [0.5, 0.45],
      [0.12, 0.34],
      [0.12, 0.1],
      [0.5, 0],
      [0.88, 0.1],
      [0.88, 0.34],
      [0.5, 0.45],
      [0.95, 0.6],
      [0.96, 0.86],
      [0.5, 1],
      [0.04, 0.86],
      [0.05, 0.6],
      [0.5, 0.45],
    ],
  ],
  9: [
    [
      [0.14, 0.91],
      [0.5, 1],
      [0.87, 0.86],
      [1, 0.5],
      [0.91, 0.14],
      [0.5, 0],
      [0.09, 0.14],
      [0, 0.35],
      [0.16, 0.56],
      [0.52, 0.62],
      [1, 0.5],
    ],
  ],
};

const shapes = new Map();
/** The figure d, in em from its middle: its stars, the lines between them, and its inside. */
function shape(d) {
  if (shapes.has(d)) return shapes.get(d);
  const N = 64,
    side = 96,
    { g } = sheet(side, side, 1);
  g.translate(side / 2, side / 2);
  g.fillStyle = "#fff";
  g.fillText(d, 0, type(g, N));
  const { data } = g.getImageData(0, 0, side, side),
    inside = [];
  let [l, t, r, b] = [9, 9, -9, -9];
  for (let y = 0; y < side; y++)
    for (let x = 0; x < side; x++) {
      if (data[(y * side + x) * 4 + 3] < 128) continue;
      const p = { x: (x + 0.5 - side / 2) / N, y: (y + 0.5 - side / 2) / N };
      inside.push(p);
      l = Math.min(l, p.x);
      r = Math.max(r, p.x);
      t = Math.min(t, p.y);
      b = Math.max(b, p.y);
    }
  const m = STROKE / 2,
    stars = [],
    links = [];
  for (const line of LINES[d]) {
    let from;
    for (const [u, v] of line) {
      const x = lerp(l + m, r - m, u),
        y = lerp(t + m, b - m, v);
      let i = stars.findIndex((s) => Math.hypot(s.x - x, s.y - y) < 0.01);
      if (i < 0) i = stars.push({ x, y }) - 1;
      if (from !== undefined) links.push([from, i]);
      from = i;
    }
  }
  const o = { stars, links, inside };
  shapes.set(d, o);
  return o;
}

/* ---------- how the small stars fly ----------
   (e, m, p): e is 0 to 1 of the way, m how far from both ends, p the star's own chance;
   returns how far it is beside and above the straight way, in em. */
const WAYS = {
  // Straight down, like the light.
  guide: () => [0, 0],
  comet: (e, m, p) => [0, -m * 0.1 * p.r],
  // From side to side.
  crystal: (e, m, p) => [Math.sin(e * 9 + p.ph) * 0.22 * (1 - e), 0],
  // Thrown out, and round.
  five: (e, m, p) => [m * p.r * 0.75, -m * 0.3],
  // Round and round.
  ringed: (e, m, p) => [
    Math.cos(e * 8 + p.ph) * 0.5 * m,
    Math.sin(e * 8 + p.ph) * 0.22 * m,
  ],
};

/* ---------- a number ---------- */

const STEP = 95, // from one figure to the next
  FLY = 330,
  JOIN = 270, // the first line sets out
  NEXT = 27, // from line to line
  LINE = 120,
  LAP = 2600; // a light runs along the lines this often

function paint(d, F, k) {
  const { stars, links, inside } = shape(d),
    y = (g) => type(g, F);
  return {
    links,
    stars: stars.map((s, i) => ({
      ...s,
      // Large and small ones by turns.
      size: i % 2 ? rnd(0.46, 0.58) : rnd(0.8, 0.98),
      late: rnd(0, 90),
      r: rnd(-1, 1),
      ph: rnd(0, TAU),
      ms: rnd(230, 420),
    })),
    mask: room(F, k, (g) => {
      g.fillStyle = "#fff";
      g.fillText(d, 0, y(g));
    }),
    // A dark breath behind it keeps it clear of the beam and the sky.
    shade: room(F, k * 0.5, (g) => {
      g.filter = `blur(${0.05 * F * k * 0.5}px)`;
      g.fillStyle = g.strokeStyle = "rgba(2,12,22,.8)";
      g.lineWidth = 0.05 * F;
      g.fillText(d, 0, y(g));
      g.strokeText(d, 0, y(g));
    }),
    glow: room(F, k * 0.5, (g) => {
      g.filter = `blur(${0.075 * F * k * 0.5}px)`;
      g.fillStyle = `rgba(${WHITE},.3)`;
      g.fillText(d, 0, y(g));
    }),
    // The dust in its strokes: a haze, and a crowd of very small stars.
    dust: room(F, k, (g) => {
      g.save();
      g.filter = `blur(${0.012 * F * k}px)`;
      g.fillStyle = `rgba(${WHITE},.27)`;
      g.fillText(d, 0, y(g));
      g.restore();
      g.fillStyle = "#fff";
      for (let i = Math.round(inside.length / 7); i > 0; i--) {
        const p = inside[Math.floor(rnd(0, inside.length))];
        g.globalAlpha = rnd(0.25, 0.95);
        g.beginPath();
        g.arc(
          (p.x + rnd(-0.008, 0.008)) * F,
          (p.y + rnd(-0.008, 0.008)) * F,
          F * (Math.random() < 0.12 ? rnd(0.008, 0.012) : rnd(0.0025, 0.006)),
          0,
          TAU,
        );
        g.fill();
      }
    }),
  };
}

/**
 * The number text as constellations. kind: that of its star, star: the picture of the small
 * ones it sends. at: the middle of each figure from the number's own, F: their size, high: how
 * far above it the star is. The pictures are painted one by one with paint(), true while there
 * is more to do. draw(g, t, open) draws it round 0, 0 as it is t ms after it was lit; as open
 * goes from 1 to 0 the figures fill up with white, to be read on a coloured card.
 */
export function starNumber({ kind, star, text, at, F, k, high, pace }) {
  const figs = [...text].map((d, i) => ({ d, x: at[i] - 0.0075 * F })),
    way = WAYS[kind.id],
    fast = kind.id === "comet" ? 3 : 1.7,
    glow = paintGlow(F * 0.13, WHITE, k),
    glint = paintGlint(F * 0.17, k * 1.5, kind.tones),
    own = (F * 0.1) / (star.w / 2);
  let done = 0;
  const more = () => {
    if (done < figs.length) {
      Object.assign(figs[done], paint(figs[done].d, F, k));
      done++;
    }
    return done < figs.length;
  };

  function figure(g, o, since, t, open) {
    const at = since / pace,
      there = smooth(span(at, 300, 640)),
      beat = 0.86 + 0.14 * Math.sin(t / 420 + o.x),
      fill = 1 - open;
    if (there > 0) {
      putAt(g, o.shade, 0, 0, { o: there });
      g.globalCompositeOperation = "lighter";
      // It lights up when the last line closes.
      const lit = Math.sin(Math.PI * span(at, 420, 1000)) ** 2;
      putAt(g, o.glow, 0, 0, { o: there * open * (0.75 * beat + 0.6 * lit) });
      putAt(g, o.dust, 0, 0, { o: there * (0.85 + 0.15 * beat) });
      if (lit > 0) putAt(g, o.mask, 0, 0, { o: 0.4 * lit });
      g.globalCompositeOperation = "source-over";
      if (fill > 0) putAt(g, o.mask, 0, 0, { o: fill });
    }

    g.globalCompositeOperation = "lighter";
    g.lineCap = "round";
    g.strokeStyle = "#fff";
    const run = ((at - 1100) % LAP) / 620;
    o.links.forEach(([a, b], i) => {
      const q = easeInOut(span(at, JOIN + i * NEXT, JOIN + i * NEXT + LINE));
      if (!q) return;
      const p = o.stars[a],
        r = o.stars[b],
        x = lerp(p.x, r.x, q) * F,
        y = lerp(p.y, r.y, q) * F;
      for (const [w, alpha] of [
        [0.08, 0.16],
        [0.029, 0.92],
      ]) {
        g.globalAlpha = alpha;
        g.lineWidth = w * F;
        g.beginPath();
        g.moveTo(p.x * F, p.y * F);
        g.lineTo(x, y);
        g.stroke();
      }
      if (q < 1) putAt(g, glow, x, y, { sx: 0.8 });
      // The light that runs along them from star to star.
      const v = run * o.links.length - i;
      if (at > 1100 && v >= 0 && v < 1)
        putAt(g, glow, lerp(p.x, r.x, v) * F, lerp(p.y, r.y, v) * F, {
          sx: 0.75,
          o: open,
        });
    });

    for (const p of o.stars) {
      const q = span(at, p.late, p.late + FLY);
      if (!q) continue;
      // Where it is, and the light it leaves behind on its way.
      const spot = (u) => {
        const e = 1 - (1 - u) ** fast,
          [dx, dy] = way(e, Math.sin(Math.PI * e), p);
        return [
          lerp(-o.x, p.x * F, e) + dx * F,
          lerp(-high, p.y * F, e) + dy * F,
        ];
      };
      if (q < 1)
        for (let j = 1; j < 9; j++) {
          const u = q - j * 0.035;
          if (u > 0)
            putAt(g, glow, ...spot(u), {
              sx: 0.5 * (1 - j / 10),
              o: 0.5 * (1 - j / 9),
            });
        }
      const [x, y] = spot(q),
        land = Math.sin(
          Math.PI * span(at, p.late + FLY - 60, p.late + FLY + 260),
        ),
        tw = 0.5 + 0.5 * Math.sin(t / p.ms + p.ph),
        s = p.size * (1 + 0.5 * land);
      putAt(g, glow, x, y, { sx: s * (0.6 + 0.25 * tw), o: 0.6 });
      putAt(g, star, x, y, { sx: own * s, a: q < 1 ? (1 - q) * 5 * p.r : 0 });
      // It sparkles.
      putAt(g, glint, x, y, {
        sx: s * (0.6 + 0.45 * tw),
        o: open * (0.45 + 0.55 * tw),
      });
    }
    g.globalCompositeOperation = "source-over";
  }

  return {
    F,
    pop: FLY * pace,
    paint: more,
    draw(g, t, open = 1) {
      if (t <= 0) return;
      while (more());
      figs.forEach((o, i) => {
        const since = t - i * STEP * pace;
        if (since <= 0) return;
        g.save();
        g.translate(o.x, 0);
        figure(g, o, since, t, clamp(open, 0, 1));
        g.restore();
      });
    },
  };
}
