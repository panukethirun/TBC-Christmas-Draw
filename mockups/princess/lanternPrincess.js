// The princess of the sky-lantern scene (lanternNight.js): a character of our own, the
// Princess of the North Star, seen from behind as she looks up. Long chestnut
// hair, worn loose with small gold stars pinned in it, an eight-pointed star on a gold band,
// a dusty-rose velvet gown and a cream capelet edged with fur.
//
// She is drawn as layers of curves, { d, fill } or { d, line, w }, in units of her own: the
// middle of her back and of the lantern she holds is at x = MID, the boat's rail at y = RAIL.
// mockups/princess/ has the same layers as SVG, and front-view.js there is an earlier version
// of her that faces us.
import { clamp, easeInOut, rgba, sheet } from "./paintKit.js";

export const MID = 440,
  RAIL = 738,
  /** Where the foot of the lantern rests between her hands. */
  FOOT = 62;

const SKIN = "#eaa873",
  SKIN_LOW = "#cf8658",
  HAIR = "#533022",
  HAIR_LIT = "#774a30",
  HAIR_LOW = "#36201a",
  ROSE = "#c9707c",
  ROSE_LIT = "#dd8f96",
  ROSE_LOW = "#a04e5c",
  WINE = "#8b2832",
  WINE_LIT = "#ab3c42",
  WINE_LOW = "#5e1820",
  CREAM = "#f0dcb8",
  CREAM_LOW = "#cdb087",
  FUR = "#fbecd0",
  GOLD = "#e2b558",
  GOLD_LIT = "#fbdf95";

const n = (v) => Math.round(v * 10) / 10;
const fill = (color, d) => ({ d, fill: color });
const line = (color, w, d) => ({ d, line: color, w });

/* ---------- shapes that are easier to work out than to draw ---------- */

// A smooth line through points, sampled.
function through(pts, step = 14) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i - 1] ?? pts[i],
      b = pts[i],
      c = pts[i + 1],
      d = pts[i + 2] ?? c;
    for (let j = 0; j < step; j++) {
      const t = j / step,
        f = (k) =>
          0.5 *
          (2 * b[k] +
            (c[k] - a[k]) * t +
            (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
            (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(pts.at(-1));
  return out;
}
const normals = (p) =>
  p.map((_, i) => {
    const a = p[Math.max(0, i - 1)],
      b = p[Math.min(p.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
  });
// A closed smooth outline through points.
function round(p) {
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    s = m(p.at(-1), p[0]);
  let d = `M${n(s[0])},${n(s[1])}`;
  p.forEach((q, i) => {
    const e = m(q, p[(i + 1) % p.length]);
    d += `Q${n(q[0])},${n(q[1])} ${n(e[0])},${n(e[1])}`;
  });
  return d + "Z";
}
// A band along a line: from is its near edge and to its far edge, as shares of the width.
function band(pts, width, from = -0.5, to = 0.5) {
  const p = through(pts),
    q = normals(p),
    at = (i, s) => {
      const w = width(i / (p.length - 1));
      return [p[i][0] + q[i][0] * w * s, p[i][1] + q[i][1] * w * s];
    };
  const a = p.map((_, i) => at(i, from)),
    b = p.map((_, i) => at(i, to)).reverse();
  return round([...a, ...b]);
}
// Fur: a band whose edges are made of soft tufts, all combed one way.
function fur(pts, w, seed = 1) {
  const p = through(pts, 40),
    q = normals(p);
  let len = 0;
  const run = p.map((a, i) => (len += i ? Math.hypot(a[0] - p[i - 1][0], a[1] - p[i - 1][1]) : 0));
  const count = Math.max(4, Math.round(len / 13)),
    edge = (side) => {
      const out = [];
      for (let k = 0; k <= count; k++) {
        const put = (share, r) => {
          const at = clamp((k + share) / count, 0, 1) * len,
            i = Math.max(0, run.findIndex((v) => v >= at - 0.01));
          return [p[i][0] + q[i][0] * r * side, p[i][1] + q[i][1] * r * side];
        };
        const wild = Math.sin(k * 2.4 + seed * 5 + side) * 0.5 + 0.5,
          taper = Math.min(1, 0.55 + Math.min(k, count - k) * 0.25);
        out.push([put(0, w * 0.43 * taper), put(0.72, w * (0.53 + 0.09 * wild) * taper)]);
      }
      return out;
    };
  const right = edge(1),
    left = edge(-1);
  let d = `M${n(right[0][0][0])},${n(right[0][0][1])}`;
  const tuft = (tip, next) =>
    (d += `Q${n(tip[0])},${n(tip[1])} ${n(next[0])},${n(next[1])}`);
  for (let k = 0; k < count; k++) tuft(right[k][1], right[k + 1][0]);
  d += `L${n(left[count][0][0])},${n(left[count][0][1])}`;
  for (let k = count; k > 0; k--) tuft(left[k - 1][1], left[k - 1][0]);
  return d + "Z";
}

/* ---------- the parts that keep their shape ---------- */

// The same outline on the other side of her back.
const mirror = (d) => {
  let i = 0;
  return d.replace(/-?\d+(\.\d+)?/g, (v) => (i++ % 2 ? v : n(MID * 2 - v)));
};
const both = (color, d) => [fill(color, d), fill(color, mirror(d))];
const lines = (color, w, d) => [line(color, w, d), line(color, w, mirror(d))];

// A sprig of pine, embroidered: a stem with needles on both sides.
function sprig(x, y, len, a) {
  const at = (u, v) =>
    `${n(x + Math.sin(a) * u + Math.cos(a) * v)},${n(y - Math.cos(a) * u + Math.sin(a) * v)}`;
  let d = `M${at(0, 0)}L${at(len, 0)}`;
  for (let i = 1; i < 7; i++) {
    const u = (i / 7) * len,
      r = len * 0.3 * (1 - i / 11);
    d += `M${at(u, 0)}L${at(u + r * 0.8, r)}M${at(u, 0)}L${at(u + r * 0.8, -r)}`;
  }
  return line(rgba(FUR, 0.8), 2.2, d);
}

const gown = () => [
  // The skirt, down to the boat.
  fill(ROSE, "M368,586C340,634 296,708 276,800L604,800C584,708 540,634 512,586Z"),
  ...both(ROSE_LOW, "M384,596C362,650 340,724 332,800L364,800C370,724 388,650 406,600ZM422,602C412,664 404,730 402,800L426,800C426,730 430,664 434,602Z"),
  ...both(ROSE_LIT, "M372,592C344,640 306,710 288,800L308,800C324,714 354,644 382,596ZM410,602C394,660 380,730 376,800L386,800C392,730 404,660 418,602Z"),
  sprig(322, 726, 46, 0.24), sprig(318, 734, 30, -0.5), sprig(334, 736, 30, 0.95),
  sprig(558, 726, 46, -0.24), sprig(562, 734, 30, 0.5), sprig(546, 736, 30, -0.95),
  // The back of the bodice.
  fill(ROSE, "M352,380C346,440 352,510 366,562L514,562C528,510 534,440 528,380L440,352Z"),
  ...both(ROSE_LOW, "M352,380C346,440 352,510 366,562L388,562C374,510 370,450 376,392Z"),
  // The sash: two turns, a knot and its ends.
  ...both(WINE, "M430,590C414,640 400,690 392,742L426,752C430,700 436,646 442,596Z"),
  ...both(WINE_LOW, "M432,596C422,646 412,696 408,747L418,750C422,700 430,646 438,598Z"),
  fill(WINE, "M364,554C412,564 468,564 516,554C519,570 520,582 522,594C470,606 410,606 358,594C360,582 361,570 364,554Z"),
  fill(WINE_LIT, "M364,558C412,568 468,568 516,558L518,567C468,578 412,578 362,567Z"),
  fill(WINE_LOW, "M360,581C410,592 470,592 520,581L521,587C470,599 410,599 359,587Z"),
  fill(WINE_LIT, "M426,568C434,562 448,562 455,568C460,578 459,592 453,600C446,605 434,605 427,600C421,592 420,578 426,568Z"),
  fill(WINE_LOW, "M430,572C434,582 434,592 431,601L435,603C439,592 439,582 435,569ZM450,572C446,582 446,592 449,601L445,603C441,592 441,582 445,569Z"),
];

/** Her capelet from behind, over the tops of her sleeves, which lift it at the sides. */
const cape = () => {
  const hem = [
    [364, 345], [326, 364], [298, 396], [297, 446], [322, 492], [372, 522], [440, 532],
    [508, 522], [558, 492], [583, 446], [582, 396], [554, 364], [516, 345],
  ];
  return [
    fill(CREAM_LOW, fur(hem.map(([x, y]) => [x, y + 6]), 32, 3)),
    fill(CREAM, "M400,318C380,336 340,346 312,376C290,400 290,450 322,488C352,518 400,530 440,530C480,530 528,518 558,488C590,450 590,400 568,376C540,346 500,336 480,318Z"),
    // A few soft folds, from her neck to the hem.
    ...both("#dfc69d", "M398,340C372,366 344,408 330,470L352,496C354,436 372,382 404,346Z"),
    ...both("#dfc69d", "M416,346C402,392 392,446 390,516L410,524C406,462 410,402 424,350Z"),
    ...both("#f7e6c6", "M382,338C352,348 322,372 308,410C332,384 358,366 390,350Z"),
    fill(FUR, fur(hem, 28, 1)),
    // The collar, round the back of her neck.
    fill(CREAM_LOW, fur([[386, 322], [408, 341], [440, 348], [472, 341], [494, 322]], 34, 3)),
    fill(FUR, fur([[388, 316], [408, 334], [440, 341], [472, 334], [492, 316]], 31, 6)),
  ];
};

// Her neck, and the band whose star stands over the top of her head.
const headBack = () => [
  fill(SKIN, "M400,262C404,290 402,312 392,326L488,326C478,312 476,290 480,262Z"),
  fill(SKIN_LOW, "M400,262C404,284 404,300 400,316C420,300 460,300 480,316C476,300 476,284 480,262Z"),
  fill("#b07d30", "M358,142C374,100 406,80 440,78C474,80 506,100 522,142L510,146C494,110 470,94 440,94C410,94 386,110 370,146Z"),
  fill(GOLD, "M360,138C376,98 408,76 440,74C472,76 504,98 520,138L512,142C494,108 470,88 440,88C410,88 386,108 368,142Z"),
  line(GOLD_LIT, 1.8, "M374,112C390,92 412,80 436,78"),
  fill("#b07d30", star(440, 72, 26, 9)),
  fill(GOLD, star(440, 70, 26, 9)),
  fill(GOLD_LIT, star(440, 70, 15.5, 5.8)),
];

// One lock of her hair, q from -1 to 1 across her back: down from the crown, over the widest
// part of her head and in waves to her waist. from and to: how much of that way it covers.
const strand = (q, from, to) => {
  const wave = Math.sin(q * 5 + 1) * 9,
    all = [
      [MID + q * 10, 92],
      [MID + q * 58, 112],
      [MID + q * 74, 168],
      [MID + q * 72, 240],
      [MID + q * 78 + wave * 0.4, 312],
      [MID + q * 90 - wave, 390],
      [MID + q * 84 + wave, 470],
      [MID + q * 76 - wave * 0.6, 566 - 34 * q * q + 9 * Math.sin(q * 9)],
    ];
  return all.slice(from, to);
};
const HAIR_SHINE = "#93603c";

// The length of it, in three parts that stir one after another.
const fall = (qs) =>
  qs.flatMap((q) => {
    const pts = strand(q, 2, 8),
      // Narrow where it leaves the crown, full to well below her shoulders, then a point.
      w = (k) => (t) => k * Math.min(1, 0.45 + t * 3, ((1 - t) * 3.4) ** 0.8 + 0.04);
    return [
      fill(HAIR_LOW, band(pts, w(47))),
      fill(HAIR, band(pts, w(43), -0.44, 0.4)),
      fill(HAIR_LIT, band(pts, (t) => w(43)(t) * Math.sin(Math.PI * Math.min(1, t + 0.06)), -0.3, 0)),
      fill(HAIR_SHINE, band(pts, (t) => w(43)(t) * Math.sin(Math.PI * t) ** 3, -0.2, -0.08)),
      line(HAIR_LOW, 1.4, `M${through(pts.slice(1, -1)).map((p) => `${n(p[0] + 9)},${n(p[1])}`).join("L")}`),
    ];
  });
const FALLS = [
  [-1, -0.76, -0.5],
  [1, 0.76, 0.5],
  [-0.27, 0.27, 0],
];

// The crown, tilted back towards us; its locks end in points over the length below.
const crown = () => [
  fill(HAIR, "M440,86C388,84 348,122 344,178C342,214 344,246 350,280C360,268 366,262 372,256C380,276 390,290 400,304C408,288 414,276 420,264C426,282 432,296 440,312C448,296 454,282 460,264C466,276 472,288 480,304C490,290 500,276 508,256C514,262 520,268 530,280C536,246 538,214 536,178C532,122 492,84 440,86Z"),
  // Broad soft lights that follow the curve of her head, each its own length.
  ...[[-0.98, 5, 13], [-0.6, 5, 20], [-0.24, 5, 14], [0.2, 5, 17], [0.56, 5, 20], [0.95, 5, 12]].flatMap(
    ([q, to, wide]) => {
      const pts = strand(q, 0, to),
        soft = (k) => (t) => k * Math.sin(Math.PI * Math.min(1, t * 0.93 + 0.01)) ** 0.8;
      return [
        fill(HAIR_LOW, band(pts, soft(wide * 0.5), 0.9, 1.5)),
        fill(HAIR_LIT, band(pts, soft(wide), -0.5, 0.42)),
        fill(HAIR_SHINE, band(strand(q, 0, 4), soft(wide * 0.36), -0.9, 0.1)),
      ];
    },
  ),
  // The parting.
  line(HAIR_LOW, 1.8, "M440,88C441,96 440,104 440,114"),
  // Small gold stars pinned in her hair, like the sky she looks up at.
  ...[[398, 158, 8], [470, 142, 7], [428, 206, 9.5], [494, 202, 8], [384, 236, 7], [462, 262, 8]].flatMap(
    ([x, y, size]) => [
      fill("#8f6226", star(x, y + 1.4, size, size * 0.38)),
      fill(GOLD_LIT, star(x, y, size, size * 0.38)),
    ],
  ),
];

function star(x, y, r, inner, points = 8, turn = -Math.PI / 2) {
  let d = "";
  for (let i = 0; i < points * 2; i++) {
    const long = i % 4 === 0 ? r : r * 0.72,
      q = i % 2 ? inner : long,
      a = turn + (i * Math.PI) / points;
    d += `${i ? "L" : "M"}${n(x + Math.cos(a) * q)},${n(y + Math.sin(a) * q)}`;
  }
  return d + "Z";
}

/* ---------- her arms ---------- */

const mixPt = (a, b, q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
// Shoulder, elbow and wrist while she holds the lantern, and once she has let go.
const ARMS = {
  left: { hold: [[366, 418], [280, 304], [234, 142]], open: [[366, 420], [252, 342], [146, 232]] },
  right: { hold: [[514, 418], [600, 304], [646, 142]], open: [[514, 420], [628, 342], [734, 232]] },
};

function sleeve([s, e, w], sd) {
  // Round at the elbow: the line passes just inside it.
  const a = mixPt(s, e, 0.72),
    b = mixPt(e, w, 0.28),
    m = mixPt(mixPt(a, b, 0.5), e, 0.5),
    pts = [s, a, m, b, w],
    width = (q) => 66 - 20 * q - 14 * q ** 3,
    cuff = [mixPt(b, w, 0.9), mixPt(b, w, 1.02)];
  return [
    fill(ROSE, band(pts, width)),
    fill(ROSE_LOW, band(pts, width, sd < 0 ? -0.5 : 0.2, sd < 0 ? -0.2 : 0.5)),
    fill(ROSE_LIT, band(pts, (q) => width(q) * (0.4 + 0.6 * Math.sin(Math.PI * q)), sd < 0 ? 0.24 : -0.44, sd < 0 ? 0.44 : -0.24)),
    line(ROSE_LOW, 2.2, `M${n(m[0] - sd * 16)},${n(m[1] - 4)}Q${n(m[0])},${n(m[1] + 5)} ${n(m[0] + sd * 12)},${n(m[1] - 6)}M${n(m[0] - sd * 14)},${n(m[1] + 12)}Q${n(m[0])},${n(m[1] + 17)} ${n(m[0] + sd * 10)},${n(m[1] + 8)}`),
    fill(FUR, fur(cuffLine(cuff), 17, 2 + sd)),
    line(GOLD, 2.4, `M${cuffLine([mixPt(b, w, 0.78), mixPt(b, w, 0.9)]).map((p) => p.map(n).join()).join("L")}`),
  ];
}
// A line across the wrist.
function cuffLine([a, b]) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
    x = (-(b[1] - a[1]) / l) * 17,
    y = ((b[0] - a[0]) / l) * 17;
  return [[b[0] - x, b[1] - y], [b[0] + (b[0] - a[0]) * 0.2, b[1] + (b[1] - a[1]) * 0.2], [b[0] + x, b[1] + y]];
}

// Her hand from the wrist up; the lantern is on its sd side. The fingers follow the paper
// while she holds it and open one after another as it leaves.
function hand([, e, w], sd, free) {
  const turn = Math.atan2(w[0] - e[0], e[1] - w[1]) * (0.6 + 0.3 * free),
    c = Math.cos(turn),
    s = Math.sin(turn),
    at = (x, y) => `${n(w[0] + sd * x * c - y * s)},${n(w[1] + sd * x * s + y * c)}`,
    out = [];
  const finger = (x, y, len, a, bend, wide) => {
    const kx = x + Math.sin(a) * len * 0.55,
      ky = y - Math.cos(a) * len * 0.55,
      tx = kx + Math.sin(a + bend) * len * 0.5,
      ty = ky - Math.cos(a + bend) * len * 0.5,
      d = `M${at(x, y)}Q${at(kx, ky)} ${at(tx, ty)}`;
    out.push(line(SKIN_LOW, wide + 2.4, d), line(SKIN, wide, d));
  };
  // Thumb first: it lies behind the palm.
  finger(10, -26, 43, 0.62 + 0.05 * free, -0.3 + 0.5 * free, 10.5);
  const palm = `M${at(-13, 8)}C${at(-14, -10)} ${at(-22, -26)} ${at(-19, -50)}C${at(-12, -60)} ${at(10, -61)} ${at(16, -52)}C${at(20, -36)} ${at(16, -14)} ${at(12, 8)}Z`;
  [
    [-13.5, -47, 42, -0.1, 8.6],
    [-4.8, -52, 53, -0.03, 9.4],
    [4.6, -53, 56, 0.03, 9.6],
    [13, -48, 49, 0.09, 9.4],
  ].forEach(([x, y, len, a, wide], i) => {
    const q = easeInOut(clamp(free * 1.45 - i * 0.15, 0, 1));
    finger(x, y, len, a * (1 + 0.9 * q) + 0.06 - 0.1 * q, 0.24 - 0.5 * q + 0.03 * i * q, wide);
  });
  out.push(
    fill(SKIN, palm),
    fill(rgba(SKIN_LOW, 0.7), `M${at(-13, 8)}C${at(-14, -10)} ${at(-22, -26)} ${at(-19, -50)}C${at(-15, -34)} ${at(-9, -14)} ${at(-7, 8)}Z`),
  );
  return out;
}

const pose = (arm, free) => arm.hold.map((p, i) => mixPt(p, arm.open[i], free));

/** Everything in order, for the SVG files. */
export const princess = (free = 0) => {
  const l = pose(ARMS.left, free),
    r = pose(ARMS.right, free);
  return [
    ...gown(),
    ...hand(l, 1, free), ...sleeve(l, -1), ...hand(r, -1, free), ...sleeve(r, 1),
    ...headBack(), ...cape(), ...FALLS.flatMap(fall), ...crown(),
  ];
};

/* ---------- painting ---------- */

const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
// A colour in the dark, and under the lantern.
const toned = (color, light) => {
  if (color[0] !== "#" || color.length !== 7) return color;
  const night = [20, 13, 34],
    warm = [255, 196, 120];
  return `rgb(${rgb(color).map((v, i) => {
    const dark = v * 0.3 + night[i] * 0.7,
      lit = v * 0.9 + (v / 255) * warm[i] * 0.16;
    return Math.round(Math.min(255, dark + (lit - dark) * light));
  })})`;
};

function paint(g, layers, light) {
  g.lineCap = g.lineJoin = "round";
  for (const o of layers) {
    if (o.glow) {
      const [x, y, r, c, a] = o.glow,
        q = g.createRadialGradient(x, y, 0, x, y, r);
      q.addColorStop(0, `rgba(${c},${a})`);
      q.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = q;
      g.fillRect(x - r, y - r, r * 2, r * 2);
      continue;
    }
    const p = new Path2D(o.d);
    if (o.fill) {
      g.fillStyle = light === undefined ? o.fill : toned(o.fill, light);
      g.fill(p);
    } else {
      g.strokeStyle = light === undefined ? o.line : toned(o.line, light);
      g.lineWidth = o.w;
      g.stroke(p);
    }
  }
}

/**
 * Paints her once, u stage pixels to one of her units, k canvas pixels to one of the stage.
 * The result draws her into g with the middle of the boat's rail at the origin: face, 1 or -1,
 * is the side her lantern flies to; free, 0 to 1, how far her arms have opened; light, how much of the
 * lantern's light reaches her.
 */
export function paintPrincess(u, k) {
  // Each part twice, in the dark and lit from above, laid over one another as the light changes.
  // Each picture is only as large as its part, [x0, y0, x1, y1].
  const part = (layers, [X, Y, X1, Y1]) =>
    [0, 1].map((lit) => {
      const s = sheet((X1 - X) * u, (Y1 - Y) * u, k),
        { g } = s;
      g.scale(u, u);
      g.translate(-X, -Y);
      paint(g, layers);
      g.globalCompositeOperation = "source-atop";
      if (lit) {
        const q = g.createLinearGradient(0, 70, 0, RAIL);
        q.addColorStop(0, "rgba(255,206,132,.2)");
        q.addColorStop(0.45, "rgba(255,176,104,.08)");
        q.addColorStop(1, "rgba(52,16,26,.3)");
        g.fillStyle = q;
      } else g.fillStyle = "rgba(20,13,34,.66)";
      g.fillRect(X, Y, X1 - X, Y1 - Y);
      return { ...s, x: X, y: Y };
    });
  const dress = part(gown(), [270, 345, 610, RAIL + 44]),
    neck = part(headBack(), [345, 36, 535, 334]),
    cloak = part(cape(), [270, 296, 610, 566]),
    head = part(crown(), [338, 78, 542, 326]),
    falls = FALLS.map((qs) => part(fall(qs), [Math.min(...qs) < 0 ? (qs[0] === -1 ? 318 : 392) : 456, 160, Math.max(...qs) > 0 ? (qs[0] === 1 ? 562 : 490) : 424, 586]));
  return (g, face, free, light, t) => {
    const show = ([dark, lit]) => {
      g.drawImage(dark.cv, dark.x, dark.y, dark.w / u, dark.h / u);
      if (light <= 0) return;
      const was = g.globalAlpha;
      g.globalAlpha = was * light;
      g.drawImage(lit.cv, lit.x, lit.y, lit.w / u, lit.h / u);
      g.globalAlpha = was;
    };
    const about = (x, y, a, f) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.translate(-x, -y);
      f();
      g.restore();
    };
    const breath = Math.sin(t / 640);
    g.save();
    g.scale(u * face, u);
    g.translate(-MID, -RAIL);
    show(dress);
    // Her arms float a little once they are open.
    for (const [arm, sd] of [[ARMS.left, -1], [ARMS.right, 1]]) {
      const p = pose(arm, free);
      p[2][1] += free * breath * 5;
      p[1][1] += free * breath * 2;
      paint(g, [...hand(p, -sd, free), ...sleeve(p, sd)], light);
    }
    // She leans her head after the lantern.
    const nod = 0.05 * free + 0.006 * breath;
    about(MID, 312, nod, () => show(neck));
    show(cloak);
    // Her hair stirs in the air, each part a little behind the one before it.
    falls.forEach((f, i) =>
      about(MID, 210, 0.016 * Math.sin(t / 420 - i * 0.9) + nod * 0.3, () => show(f)),
    );
    about(MID, 312, nod, () => show(head));
    g.restore();
  };
}
