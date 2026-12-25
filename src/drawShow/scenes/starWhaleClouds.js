// The sea of clouds the whale of stars swims over: three banks, one before the other, painted
// once and drifting past at their own speeds, and wisps that pass close by. In the space of the picture, like starWhaleLand.js.
import { TAU } from "../paintKit.js";
import { lerp, lin, rad } from "./kit.js";
import { dice } from "./starWhaleArt.js";

/**
 * y: where their tops are about; wide, tall: the size of a heap; rows: of heaps, from the back to
 * the front, each `step` lower. light: the side towards the sky; body; shade: the hollows.
 */
const BANKS = {
  far: { y: 690, wide: [120, 300], tall: [22, 58], rows: 4, step: 22, light: [116, 158, 238], body: [62, 102, 204], shade: [36, 70, 172], seed: 31 },
  mid: { y: 770, wide: [240, 520], tall: [54, 128], rows: 3, step: 46, light: [168, 198, 255], body: [68, 108, 210], shade: [24, 52, 148], seed: 47 },
  near: { y: 905, wide: [380, 760], tall: [60, 150], rows: 2, step: 44, light: [112, 148, 228], body: [38, 70, 170], shade: [10, 26, 92], seed: 66 },
};
const rgb = (c, o = 1) => `rgba(${c.map(Math.round)},${o})`,
  mix = (a, b, q) => a.map((v, i) => lerp(v, b[i], q));

/**
 * One heap of cloud on its foot at x, y: folds of it, one before the other, each a scalloped edge
 * that catches the light and melts into shade below.
 */
function heap(g, r, x, y, w, h, { light, body, shade }, dim) {
  const lean = r(-0.3, 0.3),
    folds = 4;
  for (let f = 0; f < folds; f++) {
    const q = f / folds,
      // The folds in front are lower, and stand to one side or the other.
      W = w * (1 - q * 0.3) * r(0.86, 1),
      H = h * (1 - q * 0.78),
      X = x + (f ? r(-0.24, 0.24) * w : 0),
      dome = (u) => (1 - Math.abs(u) ** 2) ** 0.75 * (1 + lean * u),
      p = new Path2D();
    let u = -1;
    while (u < 1) {
      // Uneven lobes, larger towards the top.
      const tall = 0.35 + 0.65 * dome(Math.max(-0.99, Math.min(0.99, u))),
        rx = Math.max(h * 0.1, h * tall * r(0.16, 0.44)),
        ry = rx * r(0.72, 0.95),
        v = Math.min(0.98, u + rx / W),
        top = H * dome(v) * r(0.88, 1.08);
      p.moveTo(X + (v * W) / 2 + rx, y - top + ry);
      p.ellipse(X + (v * W) / 2, y - top + ry, rx, ry, 0, 0, TAU);
      p.rect(X + (v * W) / 2 - rx * 0.96, y - top + ry, rx * 1.92, Math.max(0, top - ry) + h);
      u += (rx / W) * r(1.7, 2.6);
    }
    const bright = 1 - q * 0.5,
      c0 = mix(mix(body, light, bright), shade, dim),
      c1 = mix(mix(body, light, bright * 0.35), shade, dim),
      c2 = mix(mix(body, shade, 0.45 + q * 0.4), shade, dim);
    g.fillStyle = lin(g, 0, y - H * 1.02, 0, y + h * 0.35, [[0, rgb(c0)], [0.3, rgb(c1)], [0.72, rgb(c2)], [1, rgb(c2, 0)]]);
    g.fill(p, "nonzero");
  }
}

/**
 * A bank of clouds from x0 on, w wide; it goes on at its left where it ends at its right, so that
 * it can drift for ever. Down to `low`.
 */
export function paintBank(g, name, x0, w, low) {
  const bank = BANKS[name],
    { y, wide, tall, rows, step, body, shade, seed } = bank,
    r = dice(seed);
  for (let row = 0; row < rows; row++) {
    const Y = y + row * step,
      n = Math.round((w / (wide[0] + wide[1])) * 2 * 1.7),
      list = Array.from({ length: n }, (_, i) => [x0 + ((i + r(0.2, 0.8)) / n) * w, r(), r(1, 9999)]);
    // The body of the row, under its heaps.
    g.fillStyle = lin(g, 0, Y - 6, 0, Y + tall[1], [[0, rgb(mix(body, shade, 0.55), 0)], [0.35, rgb(mix(body, shade, 0.7), 0.9)], [1, rgb(shade)]]);
    g.fillRect(x0, Y - 6, w + LAP, low - Y + 6);
    for (const [x, big, own] of list)
      for (const X of [x - w, x, x + w]) {
        const W = lerp(...wide, big);
        if (X + W < x0 || X - W > x0 + w + LAP) continue;
        // The same heap at both ends.
        heap(g, dice(Math.floor(own)), X, Y + tall[1] * 0.3, W, lerp(...tall, big ** 1.4) + tall[1] * 0.3, bank, (row / rows) * 0.3);
      }
    // Mist lies in the hollows before the next row.
    g.fillStyle = lin(g, 0, Y - tall[0], 0, Y + step * 1.5, [[0, rgb(mix(body, shade, 0.4), 0)], [1, rgb(mix(body, shade, 0.5), name === "near" ? 0.35 : 0.5)]]);
    g.fillRect(x0, Y - tall[0], w + LAP, low - Y + tall[0]);
  }
}

/** How much of its beginning a bank repeats at its end, so that no seam shows. */
export const LAP = 8;

/** Light along the horizon, behind the clouds. */
export function paintHaze(g, x0, w) {
  g.fillStyle = lin(g, 0, 470, 0, 700, [[0, "rgba(70,130,235,0)"], [0.7, "rgba(92,150,245,.34)"], [1, "rgba(140,186,255,.62)"]]);
  g.fillRect(x0, 470, w, 500);
}

/** Soft cloud without an edge, w x h round 0, 0: for the wisps. */
export function paintSoft(g, w, h, seed, n, o) {
  const r = dice(seed);
  for (let i = 0; i < n; i++) {
    const a = r(0, TAU),
      d = r() ** 0.7,
      R = h * r(0.16, 0.34),
      x = Math.cos(a) * d * (w / 2 - R * 1.5),
      y = Math.sin(a) * d * (h / 2 - R);
    g.save();
    g.translate(x, y);
    g.scale(1.5, 1);
    g.fillStyle = rad(g, 0, 0, 0, 0, -R * 0.1, R, [[0, `rgba(${r() < 0.5 ? "176,204,255" : "120,162,240"},${o})`], [1, "rgba(110,154,238,0)"]]);
    g.fillRect(-R, -R * 1.1, R * 2, R * 2.2);
    g.restore();
  }
}
