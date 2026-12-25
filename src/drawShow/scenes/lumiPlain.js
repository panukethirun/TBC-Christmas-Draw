// The empty land Lumi builds on (lumiGrand.js): a frozen plain under a clear night, low mountains far
// away at both sides and nothing in the middle.
import { rnd, TAU } from "../paintKit.js";
import { lerp, lin, pic, poly, rad } from "./kit.js";

/** Where the plain meets the sky, in parts of the height. */
export const HORIZON = 0.74;

/** A row of peaks standing on y; high(x) says how high they may be at x (0 to 1). */
function range(g, W, y, n, high, [lit, low, snow, haze]) {
  const peaks = Array.from({ length: n + 1 }, (_, i) => {
    const x = ((i + rnd(-0.22, 0.22)) / n) * W;
    return { x, h: high(x / W) * rnd(0.72, 1.08), w: (W / n) * rnd(1.15, 1.5) };
  }).sort((a, b) => b.h - a.h);
  for (const { x, h, w } of peaks) {
    // Both sides melt into the haze over the ice, so that a row reads as one ridge.
    const side = (c) => lin(g, 0, y - h, 0, y, [[0, c], [0.55, c], [1, haze]]),
      foot = x + w * 0.16,
      at = (X, q) => [lerp(x, X, q), y - h * (1 - q)];
    g.fillStyle = side(lit);
    poly(g, [[x - w, y], [x, y - h], [foot, y]]);
    g.fill();
    g.fillStyle = side(low);
    poly(g, [[x, y - h], [x + w, y], [foot, y]]);
    g.fill();
    // A cap of snow with a ragged hem.
    g.fillStyle = snow;
    poly(g, [
      [x, y - h],
      at(x - w, 0.34),
      at(x - w * 0.55, 0.27),
      at(x - w * 0.3, 0.4),
      at(x - w * 0.02, 0.28),
      at(foot, 0.36),
    ]);
    g.fill();
  }
}

export const plain = (W, H, k) =>
  pic(W, H, 0, 0, k, (g) => {
    const Y = H * HORIZON;
    g.fillStyle = lin(g, 0, 0, 0, Y, [
      [0, "#070f33"],
      [0.5, "#132462"],
      [0.85, "#2c4796"],
      [1, "#4566b6"],
    ]);
    g.fillRect(0, 0, W, Y + 1);
    // Northern light, faint, standing in folds.
    g.save();
    g.globalCompositeOperation = "lighter";
    const step = Math.max(1, W / 900);
    for (const [x, w, rgb, a] of [
      [0.14, 0.4, "60,205,205", 0.26],
      [0.36, 0.34, "90,130,250", 0.2],
      [0.68, 0.36, "120,110,245", 0.21],
      [0.88, 0.4, "60,190,210", 0.25],
    ])
      // Slices too thin to be seen, each a little higher and brighter than the last.
      for (let X = (x - w / 2) * W; X < (x + w / 2) * W; X += step) {
        const u = (X / W - x) / w + 0.5,
          fold = 0.72 + 0.28 * Math.sin(u * 17 + x * 9) * Math.sin(u * 7 + 1),
          top = H * (0.08 + 0.05 * Math.sin(u * 6 + x * 20)),
          foot = H * (0.6 + 0.05 * Math.cos(u * 9 + x * 5));
        g.fillStyle = lin(g, 0, top, 0, foot, [
          [0, `rgba(${rgb},0)`],
          [0.68, `rgba(${rgb},${a * fold * Math.sin(u * Math.PI) ** 2})`],
          [1, `rgba(${rgb},0)`],
        ]);
        g.fillRect(X, top, step, foot - top);
      }
    g.restore();
    for (let i = 0; i < 130; i++) {
      g.fillStyle = `rgba(226,240,255,${rnd(0.25, 0.9)})`;
      g.beginPath();
      g.arc(rnd(0, W), rnd(0, 0.6) * H, rnd(0.0006, 0.0018) * H, 0, TAU);
      g.fill();
    }
    // High at the sides, almost nothing in the middle.
    const side = (x) => Math.min(1, Math.abs(x - 0.54) * 2.1) ** 1.3;
    range(g, W, Y, 13, (x) => H * (0.05 + 0.2 * side(x)), ["#3a57a6", "#2f4a98", "#5f7fca", "#4566b6"]);
    range(g, W, Y, 10, (x) => H * (0.012 + 0.13 * side(x)), ["#3b5aa8", "#294388", "#86a6e4", "#5f86d0"]);
    // The ice.
    g.fillStyle = lin(g, 0, Y, 0, H, [
      [0, "#7ea6e6"],
      [0.12, "#5f8ad6"],
      [0.55, "#3f62b6"],
      [1, "#263f88"],
    ]);
    g.fillRect(0, Y, W, H - Y);
    for (let i = 0; i < 46; i++) {
      const q = Math.random() ** 1.5,
        y = lerp(Y + 2, H, q),
        l = W * rnd(0.03, 0.09) * (0.5 + q * 1.6),
        x = rnd(0, W),
        d = H * 0.012 * (0.2 + q);
      g.fillStyle = i % 3 ? "rgba(206,232,255,.16)" : "rgba(28,48,130,.2)";
      poly(g, [[x - l, y], [x - l * 0.2, y - d], [x + l, y], [x + l * 0.2, y + d]]);
      g.fill();
    }
    g.fillStyle = rad(g, W * 0.54, Y, 0, W * 0.54, Y, W * 0.5, [
      [0, "rgba(150,190,255,.3)"],
      [1, "rgba(150,190,255,0)"],
    ]);
    g.fillRect(0, 0, W, H);
  });
