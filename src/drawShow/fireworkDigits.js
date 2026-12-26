// The numbers of the fireworks scenes (fireworkNight.js): figures made of fireworks, not of
// type. A shell bursts and its sparks fly straight out to the places that make a figure, and
// there they burn on. Each figure is made the way its shell is: the petals of a chrysanthemum,
// the round stars of a peony, the hanging gold of a willow, the thick comets of a palm, the
// stars of a crossette that split in four, snowflakes, or the stars of Bethlehem.
// Everything here is measured in heights of a figure, from its middle.
import { clamp, easeInOut, easeOut, paintGlow, rnd, sheet, snowflake, TAU } from "./paintKit.js";

/* ---------- the figures ---------- */

// One line each, 100 high.
const LINES = {
  0: ["M0-50C20-50 30-29 30 0C30 29 20 50 0 50C-20 50-30 29-30 0C-30-29-20-50 0-50"],
  1: ["M-18-31L5-50L5 50"],
  2: ["M-28-23C-27-41-15-50 1-50C18-50 28-39 28-24C28-3-6 19-29 50L31 50"],
  3: ["M-26-34C-21-45-11-50 1-50C17-50 26-40 26-27C26-12 14-4-5-4", "M-5-4C17-4 30 6 30 23C30 40 17 50 0 50C-14 50-25 43-30 30"],
  4: ["M14 50L14-50L-32 21L34 21"],
  5: ["M26-50L-19-50L-24-6C-17-13-9-17 1-17C19-17 30-3 30 16C30 37 17 50-1 50C-14 50-25 43-30 32"],
  6: ["M20-49C-10-38-30-12-30 18C-30 38-17 50 0 50C18 50 30 37 30 19C30 1 18-11 1-11C-14-11-27-2-30 13"],
  7: ["M-30-50L31-50C12-20-3 15-9 50"],
  8: [
    "M0-4C-15-4-25-14-25-27C-25-41-14-50 0-50C14-50 25-41 25-27C25-14 15-4 0-4",
    "M0-4C-18-4-30 7-30 23C-30 40-17 50 0 50C17 50 30 40 30 23C30 7 18-4 0-4",
  ],
  9: ["M-20 49C10 38 30 12 30-18C30-38 17-50 0-50C-18-50-30-37-30-19C-30-1-18 11-1 11C14 11 27 2 30-13"],
};
const traced = new Map();
// A line walked by its length, off a table of short steps. A figure asks for thousands of points,
// and SVG's own getPointAtLength walks the line from its start for each: a round of five held the
// screen still for seconds as the scene began. Reads the M, L and C of LINES, all absolute.
export function measured(d) {
  const steps = [];
  let x = 0,
    y = 0,
    length = 0;
  const to = (X, Y) => {
    length += Math.hypot(X - x, Y - y);
    steps.push({ v: length, x: (x = X), y: (y = Y) });
  };
  for (const [, kind, numbers] of d.matchAll(/([MLC])([^MLC]*)/g)) {
    const n = numbers.match(/-?[\d.]+/g).map(Number);
    if (kind === "M") steps.push({ v: length, x: (x = n[0]), y: (y = n[1]) });
    else if (kind === "L") to(n[0], n[1]);
    else {
      const [x0, y0] = [x, y];
      for (let i = 1; i <= 80; i++) {
        const t = i / 80,
          u = 1 - t,
          on = (a, b, c, e) => u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * e;
        to(on(x0, n[0], n[2], n[4]), on(y0, n[1], n[3], n[5]));
      }
    }
  }
  return {
    length,
    at(v) {
      let lo = 0,
        hi = steps.length - 1;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (steps[mid].v <= v) lo = mid;
        else hi = mid;
      }
      const a = steps[lo],
        b = steps[hi],
        k = clamp((v - a.v) / (b.v - a.v || 1), 0, 1);
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
    },
  };
}
// The lines of a figure as even steps: { x, y, nx, ny } with the way across the line.
function trace(d) {
  if (traced.has(d)) return traced.get(d);
  const lines = LINES[d].map((s) => {
    const { length: L, at } = measured(s);
    return {
      len: L / 100,
      at(u) {
        const q = at(u * L),
          a = at(u * L - 0.6),
          b = at(u * L + 0.6),
          l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        return {
          x: q.x / 100,
          y: q.y / 100,
          nx: -(b.y - a.y) / l,
          ny: (b.x - a.x) / l,
        };
      },
    };
  });
  traced.set(d, lines);
  return lines;
}
// Points along the figure, about gap apart, both ends included.
const along = (lines, gap) =>
  lines.flatMap((l) => {
    const n = Math.max(2, Math.round(l.len / gap));
    return Array.from({ length: n + 1 }, (_, i) => l.at(i / n));
  });
/* ---------- soft lights ---------- */

const lamps = new Map();
// A point of light with a full, white-hot heart: these burn, where the sparks of a shell pass.
function lamp(rgb) {
  if (!lamps.has(rgb)) {
    const s = sheet(64, 64, 1),
      q = s.g.createRadialGradient(32, 32, 0, 32, 32, 32);
    q.addColorStop(0, "#fff");
    q.addColorStop(0.15, "rgba(255,255,255,.96)");
    q.addColorStop(0.32, `rgba(${rgb},.95)`);
    q.addColorStop(0.55, `rgba(${rgb},.3)`);
    q.addColorStop(1, `rgba(${rgb},0)`);
    s.g.fillStyle = q;
    s.g.fillRect(0, 0, 64, 64);
    lamps.set(rgb, s.cv);
  }
  return lamps.get(rgb);
}
const softs = new Map();
const soft = (rgb) => {
  if (!softs.has(rgb)) softs.set(rgb, paintGlow(48, rgb, 1).cv);
  return softs.get(rgb);
};
const shapes = new Map();
// A snowflake or a four-pointed star, glowing in its colour.
function shape(what, rgb) {
  const key = what + rgb;
  if (!shapes.has(key)) {
    const s = sheet(96, 96, 1),
      { g } = s;
    g.shadowColor = `rgb(${rgb})`;
    g.shadowBlur = 9;
    g.strokeStyle = g.fillStyle = "#fffdf6";
    g.lineCap = "round";
    for (let i = 0; i < 2; i++)
      if (what === "flake") snowflake(g, 48, 48, 36);
      else {
        g.beginPath();
        for (let j = 0; j < 8; j++) {
          const a = (j * TAU) / 8,
            r = j % 2 ? 7.5 : j % 4 ? 27 : 41;
          g.lineTo(48 + Math.sin(a) * r, 48 - Math.cos(a) * r);
        }
        g.fill();
      }
    shapes.set(key, s.cv);
  }
  return shapes.get(key);
}

/* ---------- how each shell makes a figure ---------- */

// embers: short streaks strewn along the line, dense per height of line and wide across it, that
// make its body; beads: points of light, r wide, in the first or the second colour; petals:
// fine trails from the line to dx, dy, sinking by fall; comets: thick burning strokes, thin at
// the tail, each running along a part of the line; shapes: small pictures; rain: how many
// sparks keep dropping off.
const GROUPS = 3; // the embers glimmer in so many groups
// Away from the shell that threw it, and a little across the line. Where the line runs through
// the middle, to either side.
const outward = (q, across = 0.5) => {
  const side = q.x * q.nx + q.y * q.ny,
    m = Math.abs(side) < 0.12 ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(side),
    d = Math.hypot(q.x, q.y) || 1,
    x = (q.x / d) * (1 - across) + q.nx * m * across,
    y = (q.y / d) * (1 - across) + q.ny * m * across,
    l = Math.hypot(x, y) || 1;
  return { x: x / l, y: y / l, nx: q.nx * m, ny: q.ny * m };
};
const embers = (L, dense, wide, len) =>
  along(L, 1 / dense).map((q, i) => {
    const o = (rnd(-1, 1) + rnd(-1, 1)) * 0.5 * wide,
      w = outward(q, 0.35),
      a = Math.atan2(w.y, w.x) + rnd(-0.5, 0.5),
      l = len * rnd(0.5, 1.5);
    return { x: q.x + q.nx * o, y: q.y + q.ny * o, dx: Math.cos(a) * l, dy: Math.sin(a) * l, group: i % GROUPS };
  });
const strewn = (L, gap, wide, r0, r1, second = 0) =>
  along(L, gap).map((q) => {
    const o = rnd(-1, 1) * wide;
    return { x: q.x + q.nx * o, y: q.y + q.ny * o, r: rnd(r0, r1), c: Math.random() < second ? 1 : 0 };
  });
const KINDS = {
  // Long petals bursting outwards all along the line, short ones inwards.
  chrys: (L) => ({
    embers: embers(L, 58, 0.055, 0.05),
    beads: strewn(L, 0.075, 0.02, 0.035, 0.06),
    petals: along(L, 0.026).map((q, i) => {
      const o = outward(q, 0.55),
        out = i % 3 !== 0,
        a = Math.atan2(out ? o.y : -o.ny, out ? o.x : -o.nx) + rnd(-0.22, 0.22),
        l = out ? rnd(0.11, 0.25) : rnd(0.06, 0.11);
      return { x: q.x, y: q.y, dx: Math.cos(a) * l, dy: Math.sin(a) * l, fall: 0.025, tip: rnd(0.024, 0.04) };
    }),
    rain: 7,
  }),
  // Round stars in two colours, large and small, crowded along the line.
  peony: (L) => ({
    embers: embers(L, 18, 0.07, 0.035),
    beads: [...strewn(L, 0.052, 0.03, 0.058, 0.09), ...strewn(L, 0.05, 0.1, 0.026, 0.05, 1)],
    petals: [],
    rain: 6,
  }),
  // Gold that glitters, and hangs down in long threads.
  willow: (L) => ({
    embers: embers(L, 62, 0.07, 0.04),
    beads: strewn(L, 0.05, 0.03, 0.03, 0.065),
    petals: along(L, 0.036).map((q) => ({
      x: q.x,
      y: q.y,
      dx: q.x * rnd(0.1, 0.34) + rnd(-0.02, 0.02),
      dy: -0.01,
      fall: rnd(0.08, 0.36) * (q.y > 0.3 ? 1 : 0.7),
      tip: rnd(0.014, 0.026),
    })),
    rain: 26,
  }),
  // A few thick comets that draw the figure between them.
  palm: (L) => ({
    embers: [],
    beads: [],
    petals: [],
    comets: L.flatMap((l) => {
      const n = Math.max(1, Math.round(l.len / 0.95));
      return Array.from({ length: n }, (_, i) => {
        const a = i / n,
          b = (i + 1) / n,
          at = (u) => l.at(a + (b - a) * u),
          m = Math.ceil((l.len / n) * 70);
        return {
          pts: Array.from({ length: 29 }, (_, j) => at(j / 28)),
          // Streaks that trail behind it, wider apart towards the head.
          bits: Array.from({ length: m }, () => {
            const u = rnd(0, 1),
              q = at(u),
              e = at(Math.min(1, u + rnd(0.05, 0.12))),
              o = rnd(-1, 1) * (0.035 + 0.06 * u),
              pull = 0.5;
            return { u, x: q.x + q.nx * o, y: q.y + q.ny * o, X: e.x + e.nx * o * pull, Y: e.y + e.ny * o * pull, group: Math.floor(rnd(0, GROUPS)), second: Math.random() < 0.5 };
          }),
        };
      });
    }),
    rain: 12,
  }),
  // Stars that have each just split into four.
  crossette: (L) => ({
    embers: embers(L, 50, 0.055, 0.04),
    beads: strewn(L, 0.15, 0, 0.06, 0.07),
    petals: along(L, 0.15).flatMap((q) =>
      [0, 1, 2, 3].map((i) => {
        const a = TAU / 8 + (i * TAU) / 4,
          l = rnd(0.1, 0.13);
        return { x: q.x, y: q.y, dx: Math.cos(a) * l, dy: Math.sin(a) * l, fall: 0.012, tip: 0.042, late: 110 };
      }),
    ),
    rain: 6,
  }),
  // Snowflakes, with small lights between.
  flake: (L) => ({
    embers: embers(L, 34, 0.05, 0.026),
    beads: strewn(L, 0.07, 0.05, 0.02, 0.036, 0.5),
    petals: [],
    shapes: along(L, 0.2).map((q, i) => ({ x: q.x, y: q.y, r: i % 2 ? 0.085 : 0.122, what: "flake", turn: rnd(0, TAU), spin: rnd(-0.5, 0.5) })),
    rain: 6,
  }),
  // Four-pointed stars, large and small, in a trail of small lights.
  star: (L) => ({
    embers: embers(L, 42, 0.06, 0.03),
    beads: strewn(L, 0.06, 0.05, 0.02, 0.042, 0.6),
    petals: [],
    shapes: along(L, 0.17).map((q, i) => ({ x: q.x, y: q.y, r: i % 2 ? rnd(0.07, 0.1) : rnd(0.14, 0.18), what: "star", turn: 0, spin: 0 })),
    rain: 7,
  }),
};
/** The shells that can carry a figure; each has the same name in fireworkNight.js. */
export const DIGIT_KINDS = Object.keys(KINDS);

/* ---------- a number ---------- */

/** Where the figures of the text in el stand, from the corner of root: the middle of each,
    and their height. Neither may be scaled at the time. */
export function digitSpots(el, root) {
  const node = el.firstChild,
    cs = getComputedStyle(el),
    b = root.getBoundingClientRect(),
    { g } = sheet(4, 4, 1);
  g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const m = g.measureText("0"),
    cap = m.actualBoundingBoxAscent;
  const spots = Array.from(node.textContent, (_, i) => {
    const r = document.createRange();
    r.setStart(node, i);
    r.setEnd(node, i + 1);
    const c = r.getBoundingClientRect();
    return {
      x: c.left - b.left + c.width / 2 - (parseFloat(cs.letterSpacing) || 0) / 2,
      y: c.top - b.top + m.fontBoundingBoxAscent - cap / 2,
    };
  });
  return { spots, cap };
}

const FLY = 78, // how soon the air stops the sparks (ms)
  BLOOM = 150, // the petals open
  OPEN = 260,
  STANDS = 720, // from here on only its lights change
  // The room a figure takes with all its petals, and where its middle is in it.
  ROOM = { w: 1.4, h: 1.75, x: 0.7, y: 0.8 };
const comet = (a) => easeOut(clamp((a - 20) / 380, 0, 1));
const bloom = (q, a) => easeOut(clamp((a - BLOOM - (q.late ?? 0)) / (OPEN * q.v), 0, 1));
function halo(g, o, img, r, bx, by, E) {
  for (const q of o.glow) g.drawImage(img, bx + (q.x - bx) * E - r, by + (q.y - by) * E - r, r * 2, r * 2);
}

/**
 * The number text as fireworks. figures: for each, its kind, its two colours "r,g,b" and when
 * it bursts (ms); together: one shell throws them all, from the middle of the number. pace: 1
 * at full length, less when the show has to be shorter.
 */
export function fireNumber({ text, figures, together = false, pace = 1 }) {
  const made = Array.from(text, (d, i) => {
    const o = figures[i],
      L = trace(d),
      k = KINDS[o.kind](L);
    for (const q of [...k.embers, ...k.beads, ...k.petals, ...(k.shapes ?? [])])
      Object.assign(q, { v: rnd(0.72, 1.3), ph: rnd(0, TAU), sp: rnd(80, 150) });
    const pts = along(L, 0.05);
    return {
      ...o,
      ...k,
      done: {},
      // Where it glows.
      glow: along(L, 0.11),
      tone: `rgb(${o.colours[0]})`,
      lights: o.colours.map(lamp),
      rain: Array.from({ length: k.rain }, () => ({
        q: pts[Math.floor(rnd(0, pts.length))],
        ph: rnd(0, 1),
        ms: rnd(700, 1500),
        dx: rnd(-0.07, 0.07),
        dy: rnd(0.22, 0.5),
        r: rnd(0.022, 0.042),
      })),
    };
  });

  // Where a spark is on its way from the shell at bx, by to its place, a ms after the burst.
  const flight = (a, bx, by) => (q) => {
    const e = 1 - Math.exp((-Math.max(0, a) * q.v) / FLY);
    return [bx + (q.x - bx) * e, by + (q.y - by) * e];
  };
  // The layers of a figure that only glimmer once it stands, each drawn whole.
  const layers = {
    // The darker sky round it, so that it stands clear.
    dark(g, o, a, bx, by, E) {
      g.globalCompositeOperation = "source-over";
      halo(g, o, soft("2,16,15"), 0.24, bx, by, E);
      g.globalCompositeOperation = "lighter";
    },
    // Its glow, the bodies of its comets and the lines of its petals.
    base(g, o, a, bx, by, E) {
      const al = g.globalAlpha;
      g.globalAlpha = al * (0.1 + 0.1 * clamp(1 - (a - 120) / 380, 0, 1)) * clamp((a - 60) / 220, 0, 1);
      halo(g, o, soft(o.colours[0]), 0.2, bx, by, E);
      const p = comet(a),
        upto = Math.max(1, Math.round(p * 28));
      if (p > 0)
        for (const c of o.comets ?? []) {
          g.save();
          g.translate(bx * (1 - E), by * (1 - E));
          g.scale(E, E);
          for (const [w, style, x] of [
            [0.066, o.tone, 0.5],
            [0.028, "#fffaf0", 0.6],
          ]) {
            g.beginPath();
            for (const m of [1, -1])
              for (let n = 0; n <= upto; n++) {
                const i = m > 0 ? n : upto - n,
                  q = c.pts[i],
                  z = m * w * (0.12 + 0.88 * (i / upto) ** 0.8);
                g.lineTo(q.x + q.nx * z, q.y + q.ny * z);
              }
            g.closePath();
            g.globalAlpha = al * x;
            g.fillStyle = style;
            g.fill();
          }
          g.restore();
        }
      const at = flight(a, bx, by);
      // The whole of each petal, thin, and the part next to the line once more.
      if (o.petals.length && a > BLOOM)
        for (const [part, x, w] of [
          [1, 0.42, 0.01],
          [0.55, 0.6, 0.014],
        ]) {
          g.beginPath();
          for (const q of o.petals) {
            const f = bloom(q, a) * part,
              [X, Y] = at(q);
            g.moveTo(X, Y);
            g.quadraticCurveTo(X + q.dx * f * 0.6, Y + q.dy * f * 0.6 + q.fall * f * f * 0.3, X + q.dx * f, Y + q.dy * f + q.fall * f * f);
          }
          g.globalAlpha = al * x;
          g.lineWidth = w;
          g.strokeStyle = o.tone;
          g.stroke();
        }
      g.globalAlpha = al;
    },
  };
  // The embers of its body and the streaks of its comets, a group to a layer.
  for (let i = 0; i < GROUPS; i++)
    layers[`fire${i}`] = (g, o, a, bx, by, E) => {
      const al = g.globalAlpha,
        at = flight(a, bx, by);
      if (o.embers.length) {
        g.beginPath();
        for (const q of o.embers) {
          if (q.group !== i) continue;
          const [x, y] = at(q);
          g.moveTo(x - q.dx * 0.5, y - q.dy * 0.5);
          g.lineTo(x + q.dx * 0.5, y + q.dy * 0.5);
        }
        g.globalAlpha = al * 0.9 * clamp(a / 160, 0, 1);
        g.lineWidth = 0.02;
        g.strokeStyle = o.tone;
        g.stroke();
        g.globalAlpha *= 0.69 + 0.4 * clamp(1 - (a - 120) / 380, 0, 1);
        g.lineWidth = 0.009;
        g.strokeStyle = "#fffaf0";
        g.stroke();
      }
      const p = comet(a);
      if (o.comets && p > 0) {
        g.save();
        g.translate(bx * (1 - E), by * (1 - E));
        g.scale(E, E);
        g.lineWidth = 0.011;
        for (const second of [false, true]) {
          g.beginPath();
          for (const c of o.comets)
            for (const q of c.bits) {
              if (q.group !== i || q.second !== second || q.u > p) continue;
              g.moveTo(q.x, q.y);
              g.lineTo(q.X, q.Y);
            }
          g.globalAlpha = al;
          g.strokeStyle = second ? `rgb(${o.colours[1]})` : o.tone;
          g.stroke();
        }
        g.restore();
      }
      g.globalAlpha = al;
    };
  // A layer of a figure that stands, painted once for every size it is shown at.
  function still(o, name, px) {
    const key = name + Math.round(px);
    if (!o.done[key]) {
      const { cv, g } = sheet(ROOM.w, ROOM.h, px);
      g.translate(ROOM.x, ROOM.y);
      g.lineCap = "round";
      g.globalCompositeOperation = "lighter";
      layers[name](g, o, STANDS, 0, 0, 1);
      o.done[key] = cv;
    }
    return o.done[key];
  }

  // One figure, a ms after its burst, whose shell is at bx, by. Drawn at its own scale, px
  // pixels to its height.
  function figure(g, o, a, t, bx, by, dim, shade, px) {
    const E = 1 - Math.exp(-a / FLY),
      set = clamp((a - 60) / 220, 0, 1),
      place = flight(a, bx, by),
      before = flight(a - 70, bx, by),
      paint = (name, al) => {
        g.globalAlpha = al * dim;
        if (a < STANDS) return layers[name](g, o, a, bx, by, E);
        const cv = still(o, name, px);
        g.drawImage(cv, -ROOM.x, -ROOM.y, cv.width / px, cv.height / px);
      };
    g.lineCap = "round";
    if (shade) {
      g.globalCompositeOperation = "source-over";
      paint("dark", 0.2 * set);
    }
    g.globalCompositeOperation = "lighter";
    paint("base", 0.93 + 0.07 * Math.sin(t / 110 + o.at));
    for (let i = 0; i < GROUPS; i++) paint(`fire${i}`, 0.72 + 0.28 * Math.sin(t / 85 + i * 2.1));

    /* the heads of the comets */
    const p = comet(a);
    if (p > 0)
      for (const c of o.comets ?? []) {
        const h = c.pts[Math.max(1, Math.round(p * 28))],
          r = 0.125 * (1 + 0.1 * Math.sin(t / 60 + c.pts[0].x * 40));
        g.globalAlpha = dim;
        g.drawImage(o.lights[1], bx + (h.x - bx) * E - r, by + (h.y - by) * E - r, r * 2, r * 2);
      }

    /* the trails of the sparks as they fly */
    const flown = clamp(1 - (a - 90) / 260, 0, 1);
    if (flown > 0) {
      g.beginPath();
      for (const q of [...o.beads, ...(o.shapes ?? [])]) {
        const [x0, y0] = before(q),
          [x1, y1] = place(q);
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
      }
      g.globalAlpha = 0.55 * flown * dim;
      g.lineWidth = 0.014;
      g.strokeStyle = o.tone;
      g.stroke();
    }

    /* the points of the petals, of the threads and of the split stars */
    if (a > BLOOM)
      for (const q of o.petals) {
        const [x, y] = place(q),
          f = bloom(q, a),
          tw = 0.5 + 0.5 * Math.sin(t / q.sp + q.ph),
          r = q.tip * (0.8 + 0.4 * tw) * Math.min(1, f * 3);
        g.globalAlpha = dim * (0.45 + 0.55 * tw);
        g.drawImage(o.lights[1], x + q.dx * f - r, y + q.dy * f + q.fall * f * f - r, r * 2, r * 2);
      }

    /* the stars themselves */
    for (const q of o.beads) {
      const [x, y] = place(q),
        tw = 0.5 + 0.5 * Math.sin(t / q.sp + q.ph),
        // Small while they are still crowded together in the burst.
        r = q.r * (0.86 + 0.2 * tw) * (0.16 + 0.84 * E ** 3);
      g.globalAlpha = dim * clamp(a / 40, 0, 1) * (0.72 + 0.28 * tw);
      g.drawImage(o.lights[q.c], x - r, y - r, r * 2, r * 2);
    }
    for (const q of o.shapes ?? []) {
      const [x, y] = place(q),
        tw = 0.5 + 0.5 * Math.sin(t / (q.sp * 1.6) + q.ph),
        r = q.r * easeOut(clamp((a - 30) / 260, 0.1, 1)) * (0.92 + 0.16 * tw) * 1.15;
      g.save();
      g.translate(x, y);
      g.rotate(q.turn + (q.spin * t) / 1000);
      g.globalAlpha = dim * (0.78 + 0.22 * tw);
      g.drawImage(shape(q.what, o.colours[0]), -r, -r, r * 2, r * 2);
      g.restore();
    }

    /* sparks that keep dropping off */
    for (const s of o.rain) {
      const u = (t / s.ms + s.ph) % 1,
        r = s.r * (1 - 0.5 * u);
      g.globalAlpha = dim * set * clamp((a - 260) / 300, 0, 1) * (1 - u) * clamp(u * 8, 0, 1) * 0.9;
      if (g.globalAlpha < 0.01) continue;
      g.drawImage(o.lights[0], s.q.x + s.dx * u - r, s.q.y + s.dy * u * u - r, r * 2, r * 2);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
  }

  let last = 0,
    stamp = 0;
  return {
    figures: made,
    /** Paints the number t ms into the show. place: as digitSpots gives it. */
    draw(g, { spots, cap }, t, { dim = 1, shade = false } = {}) {
      last = t;
      stamp = performance.now();
      const mid = spots.reduce((s, p) => s + p.x, 0) / spots.length;
      made.forEach((o, i) => {
        const a = (t - o.at) / pace;
        if (a <= 0) return;
        const { x, y } = spots[i];
        g.save();
        g.translate(x, y);
        g.scale(cap, cap);
        figure(g, o, a, t, together ? (mid - x) / cap : 0, 0, dim, shade, g.getTransform().a);
        g.restore();
      });
    },
    /** The time in the show now, for whoever takes the number over. */
    now: () => last + (stamp ? performance.now() - stamp : 0),
    /** What drops off as the number leaves its place: f runs from 0 to 1. */
    shed(g, { spots, cap }, f) {
      if (f >= 1) return;
      g.globalCompositeOperation = "lighter";
      made.forEach((o, i) => {
        const all = o.beads.length ? o.beads : o.rain.map((s) => ({ ...s.q, r: 0.05, c: 1, v: 1, ph: s.ph * TAU }));
        all.forEach((q, j) => {
          if (j % 2) return;
          const u = easeInOut(clamp(f * 1.2 - (q.v - 0.72) * 0.3, 0, 1)),
            r = q.r * cap * 0.75 * (1 - u * 0.5);
          g.globalAlpha = (1 - u) * (0.6 + 0.4 * Math.sin(f * 40 + q.ph));
          g.drawImage(
            o.lights[q.c],
            spots[i].x + (q.x + Math.cos(q.ph) * 0.35 * u) * cap - r,
            spots[i].y + (q.y + (0.15 + 0.9 * u) * u) * cap - r,
            r * 2,
            r * 2,
          );
        });
      });
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
    },
  };
}
