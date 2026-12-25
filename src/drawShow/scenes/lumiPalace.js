// The palace of the grand draw (lumiGrand.js, lumiGrandReveal.js): the castle of lumiCastle.js,
// with a great tower and far spires rising behind it, ramparts running out to both sides and a
// flake of ice on the highest top. In the castle's own units; about 2500 wide and 1230 high.
import { easeOut, rnd, TAU } from "../paintKit.js";
import { block, crown, iceCastle, spike } from "./lumiCastle.js";
import { iceFlake } from "./lumiIce.js";
import { easeBack, lerp, lin, pic, poly, putAt, span } from "./kit.js";

export const PALACE = { wide: 2500, tall: 1230, star: 1085 };
const sides = (f) => [-1, 1].forEach(f);

/** Far things are bluer and quieter: laid over what is painted inside l, r, h. */
function haze(g, l, r, h, a) {
  g.save();
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = lin(g, 0, 0, 0, h, [
    [0, `rgba(110,150,235,${a})`],
    [1, `rgba(44,70,170,${a * 0.85})`],
  ]);
  g.fillRect(-l, -20, l + r, h + 20);
  g.restore();
}
const shaft = (g, w, h, o) =>
  block(g, [[-w * 0.6, 0], [-w * 0.5, h], [w * 0.5, h], [w * 0.6, 0]], o);

// [grows from (0 to 1 of the building time), how long, x of its foot, half its width, high, paint]
function rear() {
  const list = [],
    add = (at, dur, x, half, h, paint) =>
      list.push({ at, dur, x, half, h, paint, spire: x !== 0 });
  // The spires, the nearer to the middle the higher and the later.
  for (const [x, w, h, l, at, a] of [
    [800, 58, 300, 130, 0.16, 0.46],
    [620, 74, 470, 165, 0.26, 0.44],
    [425, 88, 610, 190, 0.36, 0.42],
    [205, 100, 725, 215, 0.46, 0.38],
  ])
    sides((m) =>
      add(at + (m > 0 ? 0.03 : 0), 0.3, m * x, w * 1.3, h + l + w * 0.7, (g) => {
        // A lower twin leans on its outer side.
        shaft(g, w * 0.6, h * 0.66, { m, flames: 1, planes: 3, edge: 2 });
        shaft(g, w, h, { m, flames: 2, planes: 6 });
        for (const y of [0.42, 0.72]) {
          g.fillStyle = "rgba(214,240,255,.55)";
          g.fillRect(-w * 0.56, h * y, w * 1.12, 7);
        }
        g.save();
        g.translate(0, h);
        crown(g, w, l);
        g.restore();
        haze(g, w * 1.3, w * 1.3, h + l + w, a);
      }),
    );
  // The great tower.
  add(0.56, 0.36, 0, 190, 1100, (g) => {
    sides((m) => {
      g.save();
      g.translate(m * 92, 0);
      shaft(g, 62, 770, { m, flames: 1, planes: 4 });
      g.translate(0, 770);
      crown(g, 62, 130);
      g.restore();
    });
    shaft(g, 150, 850, { flames: 3, planes: 9 });
    for (const x of [-34, 0, 34]) {
      // Tall windows with light in them.
      g.fillStyle = lin(g, 0, 640, 0, 830, [
        [0, "rgba(255,255,255,.95)"],
        [1, "rgba(120,225,255,.75)"],
      ]);
      poly(g, [[x - 9, 640], [x - 9, 790], [x, 826 - Math.abs(x) * 0.4], [x + 9, 790], [x + 9, 640]]);
      g.fill();
    }
    g.save();
    g.translate(0, 850);
    crown(g, 150, 210);
    g.restore();
    haze(g, 190, 190, 1100, 0.2);
  });
  return list;
}
/** The ramparts, from the castle outwards: a wall, a tower, a lower wall, a lower tower. */
function wings() {
  const list = [];
  for (const [x, half, wall, w, h, l, at] of [
    [700, 130, 165, 64, 252, 112, 0.2],
    [945, 130, 112, 54, 190, 92, 0.34],
    [1165, 110, 70, 44, 128, 74, 0.46],
  ])
    sides((m) =>
      list.push({
        at,
        dur: 0.28,
        x: m * x,
        half: half + 30,
        h: h + l + w * 0.7,
        paint(g) {
          for (let i = 0; i < 6; i++) {
            const X = -half + ((i + 0.5) / 6) * half * 2;
            spike(g, X, wall - 8, 34 + (i % 2) * 20, 20);
          }
          block(g, [[-half, 0], [-half, wall], [half, wall], [half, 0]], { m, tone: 1, flames: 4, planes: 9 });
          g.translate(m * half * 0.55, 0);
          shaft(g, w, h, { m, flames: 1, planes: 5 });
          g.translate(0, h);
          crown(g, w, l);
        },
      }),
    );
  return list;
}

/**
 * The palace at z of the castle's units. make(n) paints the next n pieces; draw(g, x, y, q, o)
 * stands it at x, y; q goes from 0 to 1 as it is built; o.star 0 to 1 the great flake on top;
 * o.apart(x) gives the spires behind it other places, where something hides the middle.
 */
export function icePalace(z, k) {
  const back = [...rear(), ...wings()],
    castle = iceCastle(z, k),
    star = iceFlake(150 * z, k, 0.5);
  const make = (n = 99) => {
    for (const p of back) {
      if (p.s) continue;
      if (n-- <= 0) return;
      const l = p.half + 6;
      p.s = pic(l * 2 * z, (p.h + 10) * z, l * z, (p.h + 5) * z, k, (g) => {
        g.scale(z, -z);
        p.paint(g);
      });
    }
    if (n > 0) castle.make(n);
  };
  // The castle in front is there well before the towers behind it.
  const front = (q) => Math.min(1, q / 0.66);
  const flake = (g, x, y, lit, t, o = 1) =>
    putAt(g, star, x, y - PALACE.star * z, {
      a: (1 - easeOut(lit)) * 3 + t / 9000,
      sx: easeBack(lit) * (1 + 0.03 * Math.sin(t / 260)),
      o,
    });
  return {
    make,
    /** The great flake alone, as draw() puts it there. */
    flake,
    top: PALACE.star * z,
    draw(g, x, y, q, { t = 0, star: lit = 1, o = 1, apart } = {}) {
      if (q <= 0) return;
      make();
      for (const p of back) {
        const u = span(q, p.at, p.at + p.dur);
        if (!u) continue;
        const size = {
          sx: lerp(0.6, 1, easeOut(u)),
          sy: Math.max(0.01, u < 1 ? easeBack(u) : 1),
          o,
        };
        const X = x + (apart && p.spire ? apart(p.x) : p.x) * z;
        putAt(g, p.s, X, y, size);
        if (u < 1) {
          g.save();
          g.globalCompositeOperation = "lighter";
          putAt(g, p.s, X, y, { ...size, o: (1 - u) * 0.7 * o });
          g.restore();
        }
      }
      if (lit) flake(g, x, y, lit, t, o);
      castle.draw(g, x, y, front(q), { t, o });
    },
    /** Where every spire and tower ends, how wide it is, and when it grows. */
    tops: () =>
      back.map((p) => ({
        x: p.x * z,
        y: -p.h * 0.97 * z,
        half: p.half * z,
        at: p.at,
        dur: p.dur,
      })),
    /** The tops now growing. */
    tips(q) {
      return [
        ...castle.tips(front(q)),
        ...back
          .filter((p) => q > p.at && q < p.at + p.dur)
          .map((p) => [
            p.x * z,
            -p.h * 0.94 * easeOut(span(q, p.at, p.at + p.dur)) * z,
          ]),
      ];
    },
  };
}

/** A great flake drawn in light, r to its rim: rings, ticks and six branching arms. */
export const sigil = (r, k) =>
  pic(r * 2.1, r * 2.1, r * 1.05, r * 1.05, k, (g) => {
    g.lineCap = "round";
    const draw = () => {
      for (const R of [1, 0.93, 0.62, 0.24]) {
        g.beginPath();
        g.arc(0, 0, r * R, 0, TAU);
        g.stroke();
      }
      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * TAU,
          e = i % 6 ? 0.955 : 0.985;
        g.beginPath();
        g.moveTo(Math.cos(a) * r * 0.93, Math.sin(a) * r * 0.93);
        g.lineTo(Math.cos(a) * r * e, Math.sin(a) * r * e);
        g.stroke();
      }
      for (let i = 0; i < 12; i++) {
        g.save();
        g.rotate((i / 12) * TAU);
        const main = i % 2 === 0;
        g.beginPath();
        g.moveTo(0, -r * (main ? 0.24 : 0.62));
        g.lineTo(0, -r * (main ? 0.9 : 0.86));
        for (const [y, l] of main
          ? [[0.36, 0.1], [0.5, 0.17], [0.66, 0.2], [0.79, 0.11]]
          : [[0.7, 0.08], [0.78, 0.06]])
          for (const m of [-1, 1]) {
            g.moveTo(0, -r * y);
            g.lineTo(m * r * l * 0.8, -r * (y + l * 0.62));
          }
        g.stroke();
        // A diamond where the arm meets the ring.
        g.translate(0, -r * (main ? 0.62 : 0.93));
        poly(g, [[0, -r * 0.035], [r * 0.022, 0], [0, r * 0.035], [-r * 0.022, 0]]);
        g.fill();
        g.restore();
      }
      // The star of two triangles inside it.
      for (const o of [0, Math.PI]) {
        poly(g, [0, 1, 2].map((i) => {
          const a = o + (i / 3) * TAU - Math.PI / 2;
          return [Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62];
        }));
        g.stroke();
      }
    };
    g.strokeStyle = g.fillStyle = "rgba(90,140,255,.28)";
    g.lineWidth = r * 0.026;
    draw();
    g.strokeStyle = g.fillStyle = "rgba(120,215,255,.5)";
    g.lineWidth = r * 0.011;
    draw();
    g.strokeStyle = g.fillStyle = "rgba(240,252,255,.95)";
    g.lineWidth = r * 0.0045;
    draw();
  });

/** Cracks of light running out over the ice from the middle, r far; the ice lies flat. */
export const cracks = (r, flat, k) =>
  pic(r * 2, r * 2 * flat, r, r * flat, k, (g) => {
    const lines = [];
    const run = (x, y, a, l, w) => {
      const p = [[x, y]];
      while (l > 0) {
        const d = r * rnd(0.04, 0.09);
        a += rnd(-0.42, 0.42);
        x += Math.cos(a) * d;
        y += Math.sin(a) * d;
        l -= d;
        p.push([x, y]);
        if (w > 0.45 && Math.random() < 0.34)
          run(x, y, a + (Math.random() < 0.5 ? -1 : 1) * rnd(0.5, 1), l * 0.55, w * 0.55);
      }
      lines.push([p, w]);
    };
    for (let i = 0; i < 17; i++)
      run(0, 0, (i / 17) * TAU + rnd(-0.12, 0.12), r * rnd(0.6, 0.88), 1);
    g.lineCap = g.lineJoin = "round";
    for (const [c, w] of [
      ["rgba(80,140,255,.2)", 0.02],
      ["rgba(110,220,255,.5)", 0.008],
      ["rgba(245,253,255,.95)", 0.0032],
    ])
      for (const [p, s] of lines) {
        g.strokeStyle = c;
        g.lineWidth = r * w * s;
        g.beginPath();
        p.forEach(([x, y], i) =>
          i ? g.lineTo(x, y * flat) : g.moveTo(x, y * flat),
        );
        g.stroke();
      }
  });

/** Northern light standing in folds, w x h, without an edge above or below. */
export const curtain = (w, h, k, tints) =>
  pic(w, h, w / 2, 0, k, (g) => {
    const step = Math.max(1.5, w / 700);
    g.globalCompositeOperation = "lighter";
    tints.forEach((rgb, n) => {
      for (let x = 0; x < w; x += step) {
        const u = x / w,
          fold =
            0.5 +
            0.5 * Math.sin(u * 31 + n * 2.1 + Math.sin(u * 9 + n) * 2.4),
          foot = h * (0.82 + 0.13 * Math.sin(u * 7 + n * 1.7) + 0.05 * fold),
          top = foot - h * (0.6 + 0.2 * fold),
          a = 0.34 * (0.3 + 0.7 * fold) * Math.sin(u * Math.PI) ** 0.8;
        g.fillStyle = lin(g, 0, top, 0, foot, [
          [0, `rgba(${rgb},0)`],
          [0.3, `rgba(${rgb},${a * 0.4})`],
          [0.62, `rgba(${rgb},${a})`],
          [0.82, `rgba(${rgb},${a * 0.45})`],
          [1, `rgba(${rgb},0)`],
        ]);
        g.fillRect(x - w / 2, top, step, foot - top);
      }
    });
  });

/** Clusters of crystal that stand on the plain, l high. */
export const cluster = (l, k) =>
  pic(l * 1.7, l * 1.15, l * 0.85, l * 1.08, k, (g) => {
    g.scale(1, -1);
    for (const [x, h, w, a] of [
      [-0.3, 0.5, 0.2, -0.42],
      [0.32, 0.58, 0.2, 0.38],
      [-0.15, 0.78, 0.22, -0.16],
      [0.16, 0.7, 0.2, 0.18],
      [0, 1, 0.26, 0.02],
      [-0.24, 0.3, 0.17, -0.62],
      [0.24, 0.32, 0.17, 0.6],
    ])
      spike(g, x * l * 0.6, 0, h * l * rnd(0.86, 1), w * l, a + rnd(-0.06, 0.06));
  });
