// Drawing helpers shared by the parts of the sky-lantern scene (lanternNight.js, lanternGirl.js,
// lanternShore.js): shapes from path strings, bands along a line, leaves and blossoms.
import { TAU } from "./paintKit.js";

const paths = new Map();
export const path = (d) => {
  if (typeof d !== "string") return d;
  let p = paths.get(d);
  if (!p) paths.set(d, (p = new Path2D(d)));
  return p;
};
export const fill = (g, c, d) => {
  g.fillStyle = c;
  g.fill(path(d));
};
export const line = (g, c, w, d) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.stroke(path(d));
};
export const lerp = (a, b, q) => a + (b - a) * q;
export const mid = (a, b, q) => [lerp(a[0], b[0], q), lerp(a[1], b[1], q)];
export const about = (g, x, y, a, f) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.translate(-x, -y);
  f();
  g.restore();
};

// A smooth line through points, sampled.
export function through(pts, step = 8) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i - 1] ?? pts[i],
      b = pts[i],
      c = pts[i + 1],
      d = pts[i + 2] ?? c;
    for (let j = 0; j < step; j++) {
      const t = j / step;
      out.push(
        [0, 1].map(
          (k) =>
            0.5 *
            (2 * b[k] +
              (c[k] - a[k]) * t +
              (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
              (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3),
        ),
      );
    }
  }
  out.push(pts.at(-1));
  return out;
}

// A band along points, as wide at each of them as widths says: a lock of hair, an arm.
export function ribbon(pts, widths, cap = true) {
  const s = through(pts),
    p = new Path2D(),
    L = [],
    R = [];
  s.forEach(([x, y], i) => {
    const a = s[Math.max(0, i - 1)],
      b = s[Math.min(s.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      q = (i / (s.length - 1)) * (widths.length - 1),
      j = Math.min(widths.length - 2, Math.floor(q)),
      w = lerp(widths[j], widths[j + 1], q - j) / 2,
      nx = (-(b[1] - a[1]) / l) * w,
      ny = ((b[0] - a[0]) / l) * w;
    L.push([x + nx, y + ny]);
    R.push([x - nx, y - ny]);
  });
  [...L, ...R.reverse()].forEach(([x, y], i) =>
    i ? p.lineTo(x, y) : p.moveTo(x, y),
  );
  p.closePath();
  // The round ends go the same way round as the band, or they would cut holes in it.
  const o = [...L, ...R],
    ccw =
      o.reduce((q, [x, y], i) => {
        const [u, v] = o[(i + 1) % o.length];
        return q + x * v - u * y;
      }, 0) < 0;
  if (cap)
    for (const [i, w] of [
      [0, widths[0]],
      [s.length - 1, widths.at(-1)],
    ])
      if (w > 2) {
        p.moveTo(s[i][0] + w / 2, s[i][1]);
        p.arc(s[i][0], s[i][1], w / 2, 0, TAU, ccw);
      }
  return p;
}

// A leaf of length l at x, y, pointing along a.
export function leaf(g, x, y, l, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(l * 0.45, -l * 0.34, l, 0);
  g.quadraticCurveTo(l * 0.45, l * 0.34, 0, 0);
  g.fill();
  g.restore();
}

// Where the elbow goes between shoulder s and wrist h; side: which way it bends.
export function elbow(s, h, a, b, side) {
  const dx = h[0] - s[0],
    dy = h[1] - s[1],
    d = Math.min(Math.hypot(dx, dy), (a + b) * 0.995),
    m = (a * a - b * b + d * d) / (2 * d),
    r = Math.sqrt(Math.max(0, a * a - m * m)) * side,
    l = Math.hypot(dx, dy);
  return [
    s[0] + (dx / l) * m - (dy / l) * r,
    s[1] + (dy / l) * m + (dx / l) * r,
  ];
}

/**
 * An open blossom of five petals, r from its middle to a tip, turned by a. tones: [petal, the
 * part nearest the middle, heart]. squash: how much it turns away from us.
 */
export function blossom(g, x, y, r, a = 0, tones = PINK, squash = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(1, squash);
  const petals = (q, c) => {
    g.fillStyle = c;
    for (let i = 0; i < 5; i++) {
      g.save();
      g.rotate((i / 5) * TAU);
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(-0.62 * r * q, -0.3 * r * q, -0.5 * r * q, -1.04 * r * q, 0, -0.94 * r * q);
      g.bezierCurveTo(0.5 * r * q, -1.04 * r * q, 0.62 * r * q, -0.3 * r * q, 0, 0);
      g.fill();
      g.restore();
    }
  };
  petals(1, tones[0]);
  petals(0.52, tones[1]);
  g.fillStyle = tones[2];
  g.beginPath();
  g.arc(0, 0, r * 0.17, 0, TAU);
  g.fill();
  g.restore();
}
export const PINK = ["#f2a3bb", "#de6f95", "#ffd98a"],
  ROSE = ["#e97f97", "#c94f72", "#ffd98a"],
  LILAC = ["#c79be0", "#a273c9", "#f6d9ff"];

// A stem through pts with pairs of leaves along it, each l long.
export function vine(g, pts, color, w, l, every = 7) {
  const s = through(pts),
    p = new Path2D();
  s.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  line(g, color, w, p);
  g.fillStyle = color;
  for (let i = every >> 1; i < s.length - 1; i += every) {
    const a = Math.atan2(s[i + 1][1] - s[i][1], s[i + 1][0] - s[i][0]);
    leaf(g, ...s[i], l, a - 0.85);
    leaf(g, ...s[Math.min(s.length - 1, i + 2)], l * 0.9, a + 0.85);
  }
  const [x, y] = s.at(-1),
    [u, v] = s.at(-2);
  leaf(g, x, y, l, Math.atan2(y - v, x - u));
}
