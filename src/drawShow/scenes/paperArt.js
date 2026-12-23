// Paper, fir and sealing wax for the scenes on paper: the storybook, the pop-up card, the
// exam sheet and the scroll.
import { rnd, TAU } from "../paintKit.js";
import { disc, grain, lin, poly, rad } from "./kit.js";

/** Waits for the lettering of the pictures, if this is the first time it is used. */
export async function fonts(c, list) {
  if (list.every(([f, t]) => document.fonts.check(f, t))) return;
  await Promise.race([
    Promise.all(list.map(([f, t]) => document.fonts.load(f, t))),
    c.wait(120),
  ]);
}

/** Fills the current path with paper: a warm wash, pressed fibres and grain. */
export function paper(g, x, y, w, h, light, dark) {
  g.save();
  g.clip();
  g.fillStyle = lin(g, x, y, x + w * 0.6, y + h, [
    [0, light],
    [1, dark],
  ]);
  g.fillRect(x, y, w, h);
  for (const col of ["#8a6b3e26", "#ffffff66", "#5f7a6a1f"]) {
    g.strokeStyle = col;
    g.lineWidth = 0.7;
    g.beginPath();
    for (let i = 0; i < (w * h) / 1500; i++) {
      const a = x + rnd(0, w),
        b = y + rnd(0, h),
        s = rnd(3, 11),
        t = rnd(0, TAU);
      g.moveTo(a, b);
      g.quadraticCurveTo(
        a + Math.cos(t) * s,
        b + Math.sin(t) * s,
        a + Math.cos(t + 0.7) * s * 1.5,
        b + Math.sin(t + 0.7) * s * 1.5,
      );
    }
    g.stroke();
  }
  grain(g, x, y, w, h, (w * h) / 420, "#7a5c3022", "#ffffff40");
  g.restore();
}

/** A slim twig of fir, len long, lying along x. */
export function twig(g, x, y, len, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.lineCap = "round";
  for (const [col, w, d] of [
    ["#123a2d", 0.036, 0.012],
    ["#2f6b54", 0.026, 0],
    ["#86ad95", 0.01, -0.008],
  ]) {
    g.strokeStyle = col;
    g.lineWidth = len * w;
    g.beginPath();
    g.moveTo(0, d * len);
    g.quadraticCurveTo(len * 0.5, (d - 0.03) * len, len * 1.06, d * len);
    for (let i = 0; i < 15; i++) {
      const u = len * (0.08 + i * 0.062),
        s = len * (0.07 + 0.15 * Math.sin(Math.PI * (0.28 + i * 0.05)));
      for (const m of [-1, 1]) {
        g.moveTo(u, d * len);
        g.quadraticCurveTo(
          u + s * 0.45,
          d * len + m * s * 0.55,
          u + s,
          d * len + m * s * 0.78,
        );
      }
    }
    g.stroke();
  }
  g.restore();
}

const sealEdge = Array.from({ length: 18 }, (_, i) => [
  (i / 18) * TAU,
  1 + 0.09 * Math.sin(i * 2.3) + 0.06 * Math.sin(i * 5.1),
]);
/** The line the seal breaks along, from its left edge to its right. */
const CRACK = [
  [-1.3, -0.05],
  [-0.62, 0.1],
  [-0.4, -0.14],
  [-0.08, 0.16],
  [0.18, -0.1],
  [0.5, 0.12],
  [0.74, -0.04],
  [1.3, 0.08],
];

/** Half of the wax seal (half 1: below the crack, -1: above) about 0, 0; turn: the crack's lean. */
export function waxSeal(g, r, half, turn = 0) {
  g.save();
  g.rotate(turn);
  poly(
    g,
    [[-3, 0], ...CRACK, [3, 0], [3, half * 3], [-3, half * 3]].map(([x, y]) => [
      x * r,
      y * r,
    ]),
  );
  g.clip();
  g.rotate(-turn);
  const edge = () => {
    const pts = sealEdge.map(([a, q]) => [
      Math.cos(a) * r * q,
      Math.sin(a) * r * q,
    ]);
    g.beginPath();
    pts.forEach(([x, y], i) => {
      const [u, v] = pts[(i + 1) % pts.length];
      if (!i) g.moveTo((x + pts.at(-1)[0]) / 2, (y + pts.at(-1)[1]) / 2);
      g.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2);
    });
    g.closePath();
  };
  g.save();
  g.shadowColor = "#2a0d1099";
  g.shadowBlur = r * 0.35;
  g.shadowOffsetX = r * 0.12;
  g.shadowOffsetY = r * 0.18;
  edge();
  g.fillStyle = rad(g, -r * 0.4, -r * 0.5, 0, 0, 0, r * 1.2, [
    [0, "#b8636a"],
    [0.35, "#8a3a42"],
    [1, "#4d1a21"],
  ]);
  g.fill();
  g.restore();
  // The die has pressed a dish into the wax, with a star standing up in it.
  disc(g, 0, 0, r * 0.74);
  g.fillStyle = lin(g, -r * 0.5, -r * 0.6, r * 0.5, r * 0.6, [
    [0, "#5c1f27"],
    [1, "#9a4a51"],
  ]);
  g.fill();
  disc(g, r * 0.02, r * 0.03, r * 0.67);
  g.fillStyle = "#7f343c";
  g.fill();
  for (const [d, col] of [
    [0.05, "#4d1a21"],
    [-0.03, "#c57c81"],
    [0, "#92424a"],
  ]) {
    g.fillStyle = col;
    poly(
      g,
      Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * TAU - TAU / 4,
          q = i % 2 ? 0.13 : i % 4 ? 0.34 : 0.56;
        return [(Math.cos(a) * q + d) * r, (Math.sin(a) * q + d) * r];
      }),
    );
    g.fill();
  }
  g.strokeStyle = "#ffffff70";
  g.lineWidth = r * 0.07;
  g.lineCap = "round";
  g.beginPath();
  g.arc(0, 0, r * 0.88, 3.5, 4.4);
  g.stroke();
  g.restore();
}
