// The light Lumi throws (lumiGrand.js, lumiGrandReveal.js). Not a solid band but a stream of snow: silk threads that swell and thin out, tendrils that curl
// away from it like frost on a window, fine dust running along it, and flakes riding in it.
import { rnd, TAU } from "../paintKit.js";
import { iceFlake } from "./lumiIce.js";
import { lerp, poly } from "./kit.js";

const some = (n, f) => Array.from({ length: n }, (_, i) => f(i));
/** Mostly near the middle, now and then far out. */
const bell = () => (rnd(-1, 1) + rnd(-1, 1) + rnd(-1, 1)) / 1.7;
// Threads: how far out they swing, how often, how fast, how wide, colour, how bright.
const THREADS = some(11, (i) => ({
  out: [0.1, 0.24, 0.5, 0.72, 0.95, 0.36, 0.62, 1.1, 0.82, 0.18, 1.25][i],
  often: [0.5, 0.62, 0.46, 0.55, 0.4, 0.8, 0.7, 0.34, 0.6, 0.9, 0.3][i],
  ph: i * 2.4,
  run: rnd(260, 430),
  wide: [0.115, 0.085, 0.075, 0.06, 0.05, 0.05, 0.045, 0.04, 0.04, 0.05, 0.03][i],
  c: ["#ffffff", "#e9fbff", "#a9e6ff", "#b9b4ff", "#8fd6ff", "#ffffff", "#7fc4ff", "#c9c2ff", "#d8f4ff", "#ffffff", "#9fdcff"][i],
  o: [0.95, 0.9, 0.75, 0.6, 0.6, 0.85, 0.6, 0.45, 0.6, 0.9, 0.4][i],
}));
const DUST = some(760, (i) => ({
  s: (i * 0.618034) % 1,
  v: rnd(0.75, 1.3),
  d: bell() * (i % 3 ? 0.55 : 1.5),
  r: i % 15 ? rnd(0.007, 0.024) : rnd(0.032, 0.055),
  ph: rnd(0, TAU),
}));
const FLAKES = some(22, (i) => ({
  s: (i * 0.618034 + 0.13) % 1,
  v: rnd(0.8, 1.15),
  d: bell() * 1.15,
  r: i % 4 ? rnd(0.13, 0.26) : rnd(0.34, 0.5),
  a: rnd(-1, 1),
  ph: rnd(0, TAU),
}));
const COLOURS = ["#ffffff", "#bdeaff", "#c6bfff"];
const FLAKE_R = 40;
let flake, star;
/** A star of four points, 64 px wide. */
const glint = () => {
  if (star) return star;
  star = document.createElement("canvas");
  star.width = star.height = 64;
  const g = star.getContext("2d");
  g.fillStyle = "#fff";
  poly(g, [[32, 0], [37, 27], [64, 32], [37, 37], [32, 64], [27, 37], [0, 32], [27, 27]]);
  g.fill();
  return star;
};

/** A tendril that leaves the stream and rolls up: points [along, out] and how far it is, for size 1. */
const TENDRIL = some(27, (i) => {
  const u = i / 26;
  if (u < 0.42) return [u * 2.5, 0.9 * (u / 0.42) ** 2, u];
  const v = (u - 0.42) / 0.58,
    r = 0.42 * (1 - v) ** 1.15 + 0.03,
    a = -Math.PI / 2 + 0.35 + v * TAU * 1.12;
  return [1.02 + Math.cos(a) * r, 1.3 + Math.sin(a) * r, u];
});

export function ribbonOfLight(g, way, tail, head, w, t, { side, o = 1 } = {}) {
  if (head - tail < 0.002 || o <= 0) return;
  // A thin one far off does not need every thread.
  const px = w * Math.hypot(g.getTransform().a, g.getTransform().b),
    fine = Math.min(1, Math.max(0.35, px / 70)),
    n = Math.max(12, Math.ceil((head - tail) * (60 + 50 * fine))),
    p = Array.from({ length: n + 1 }, (_, i) => way(lerp(tail, head, i / n))),
    far = [0];
  for (let i = 1; i <= n; i++) far.push(far[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const nor = p.map((_, i) => {
      const a = p[Math.max(0, i - 1)],
        b = p[Math.min(n, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    }),
    // Thin at the tail, full shortly behind the head.
    full = p.map((_, i) => {
      const u = i / n;
      return w * Math.min(1, u * 1.7) ** 0.8 * Math.sqrt(Math.min(1, (1 - u) * 5.5));
    }),
    long = far[n] / w,
    nearAt = (i) => p[i][2] ?? 1,
    seen = (i) => side === undefined || side === nearAt(i);
  /** The point at i (with a part), d widths out of the middle. */
  const at = (i, d) => {
    const j = Math.min(n - 1, i | 0),
      u = i - j,
      f = lerp(full[j], full[j + 1], u) * d;
    return [
      lerp(p[j][0], p[j + 1][0], u) + lerp(nor[j][0], nor[j + 1][0], u) * f,
      lerp(p[j][1], p[j + 1][1], u) + lerp(nor[j][1], nor[j + 1][1], u) * f,
    ];
  };
  const runs = [];
  for (let i = 0; i < n; ) {
    let e = i + 1;
    while (e < n && nearAt(e) === nearAt(i)) e++;
    if (seen(i)) runs.push([i, e, nearAt(i) ? 1 : 0.55]);
    i = e;
  }
  if (!runs.length) return;
  g.save();
  g.globalCompositeOperation = "lighter";
  let shine = 1;
  const band = (mid, half) => {
    for (const [a, b, dim] of runs) {
      const L = [],
        R = [];
      for (let i = a; i <= b; i++) {
        const m = mid(i),
          h = half(i);
        L.push(at(i, m + h));
        R.push(at(i, m - h));
      }
      g.globalAlpha = o * dim * shine;
      poly(g, [...L, ...R.reverse()]);
      g.fill();
    }
  };
  // The air it lights up.
  for (const [h, c, a] of [[1.9, "rgb(62,92,230)", 0.05], [1.35, "rgb(66,118,240)", 0.07], [0.9, "rgb(74,150,250)", 0.1], [0.5, "rgb(90,190,255)", 0.17]]) {
    g.fillStyle = c;
    shine = a;
    band((i) => 0.18 * Math.sin((far[i] / w) * 0.5 - t / 300), (i) => h * (0.85 + 0.15 * Math.sin((far[i] / w) * 0.9 + h * 3 - t / 240)));
  }
  for (const s of THREADS.slice(0, Math.round(11 * fine))) {
    g.fillStyle = s.c;
    shine = s.o;
    const x = (i) => (far[i] / w) * s.often + s.ph - t / s.run;
    band(
      (i) => s.out * Math.sin(x(i)) * (0.8 + 0.2 * Math.sin(x(i) * 0.37)),
      // It swells and all but vanishes again, like the stroke of a pen.
      (i) => (s.wide / 2) * (0.12 + 0.88 * Math.sin(x(i) * 0.63 + s.ph) ** 2),
    );
  }
  // Tendrils.
  const every = 3.4,
    count = Math.min(14, Math.floor(long / every));
  let j = 0;
  for (let c = 0; c < count; c++) {
    const from = (c + 0.35 + 0.3 * Math.sin(c * 5.1)) * every * w;
    while (j < n - 1 && far[j + 1] < from) j++;
    if (!seen(j)) continue;
    const m = c % 2 ? 1 : -1,
      f = full[j],
      size = f * (1.15 + 0.4 * Math.sin(c * 3.7)),
      grown = Math.min(1, ((far[n] - from) / w) * 0.22),
      [nx, ny] = nor[j],
      L = [],
      R = [];
    if (grown < 0.1) continue;
    const sway = 0.12 * Math.sin(t / 260 + c * 2);
    let q;
    for (const [a, b, u] of TENDRIL) {
      if (u > grown) break;
      const A = a * size * (1 + sway * b),
        B = (0.25 + b * 0.95) * size * m,
        x = p[j][0] + ny * A + nx * B,
        y = p[j][1] - nx * A + ny * B;
      if (q) {
        const l = Math.hypot(x - q[0], y - q[1]) || 1,
          h = f * 0.034 * Math.sin(Math.PI * Math.min(1, 0.12 + (u / grown) * 0.86)) + 0.25,
          X = (-(y - q[1]) / l) * h,
          Y = ((x - q[0]) / l) * h;
        L.push([x + X, y + Y]);
        R.push([x - X, y - Y]);
      }
      q = [x, y];
    }
    if (L.length < 2) continue;
    g.globalAlpha = o * 0.8 * (nearAt(j) ? 1 : 0.5);
    g.fillStyle = c % 3 ? "#dff6ff" : "#c9c2ff";
    poly(g, [...L, ...R.reverse()]);
    g.fill();
    g.beginPath();
    g.arc(q[0], q[1], f * 0.05, 0, TAU);
    g.fill();
  }
  // Dust: small squares, which cost next to nothing, and now and then a glint.
  const grains = Math.min(DUST.length, Math.round(long * 30 * fine));
  g.globalAlpha = o * 0.95;
  for (let c = 0; c < 3; c++) {
    g.fillStyle = COLOURS[c];
    for (let k = c; k < grains; k += 3) {
      const d = DUST[k],
        i = ((d.s + (t / 2600) * d.v) % 1) * n;
      if (!seen(Math.min(n, Math.round(i)))) continue;
      const [x, y] = at(i, d.d * 1.25 + 0.12 * Math.sin(t / 210 + d.ph)),
        r = Math.max(0.45, d.r * w * (0.55 + 0.45 * Math.sin(t / 95 + d.ph)));
      if (d.r < 0.03) g.fillRect(x - r, y - r, r * 2, r * 2);
      else g.drawImage(glint(), x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
    }
  }
  // Flakes.
  g.globalCompositeOperation = "source-over";
  flake ??= iceFlake(FLAKE_R, 2, 0.22);
  const riding = Math.min(FLAKES.length, Math.round(long * 0.9));
  for (let k = 0; k < riding; k++) {
    const d = FLAKES[k],
      u = (d.s + (t / 3000) * d.v) % 1,
      i = u * n,
      z = (d.r * w * Math.min(1, full[Math.min(n, Math.round(i))] / w + 0.15)) / FLAKE_R;
    if (!seen(Math.min(n, Math.round(i)))) continue;
    const [x, y] = at(i, d.d * 1.2 + 0.2 * Math.sin(t / 330 + d.ph)),
      a = d.ph + (t / 900) * d.a,
      cs = Math.cos(a) * z,
      sn = Math.sin(a) * z;
    g.save();
    g.globalAlpha = o * Math.min(1, u * 9, (1 - u) * 9);
    g.transform(cs, sn, -sn, cs, x, y);
    g.drawImage(flake.cv, -flake.ox, -flake.oy, flake.w, flake.h);
    g.restore();
  }
  g.restore();
}
