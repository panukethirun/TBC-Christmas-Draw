// The whale of stars: its body, its fins, and how it swims. Everything is drawn here in the
// space of the picture it was designed on, 1672 x 941, the whale swimming to the left. The body
// is painted once and bent as it is drawn, in narrow slices, so that a wave runs through it to
// the tail; the two fins are pictures of their own that turn at the shoulder.
import { sheet, TAU } from "../paintKit.js";
import { lerp, lin, smooth, span } from "./kit.js";

/** The same numbers every time, so that the whale has the same stars on every screen. */
export function dice(seed) {
  let s = seed;
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return (a = 0, b = 1) => a + next() * (b - a);
}

/** A soft line through points [x, y, corner?]; a corner stays sharp. */
export function through(g, pts, closed = false) {
  const n = pts.length,
    at = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)],
      u = b[2] ? 0 : 1 / 6,
      v = c[2] ? 0 : 1 / 6;
    g.bezierCurveTo(
      b[0] + (c[0] - a[0]) * u,
      b[1] + (c[1] - a[1]) * u,
      c[0] - (d[0] - b[0]) * v,
      c[1] - (d[1] - b[1]) * v,
      c[0],
      c[1],
    );
  }
  if (closed) g.closePath();
}
const shape = (pts) => {
  const p = new Path2D();
  through(p, pts, true);
  return p;
};
const line = (pts) => {
  const p = new Path2D();
  through(p, pts);
  return p;
};

/* ---------- the shapes ---------- */

const BACK = [
  [105, 247], [116, 233], [130, 227], [146, 225], [160, 226], [176, 222], [190, 220], [204, 223], [220, 226], [240, 224], [256, 227],
  [274, 230], [296, 231], [314, 233], [330, 231], [346, 235], [372, 240], [394, 242], [410, 243], [430, 249], [470, 264],
  [540, 281], [610, 300], [680, 316], [755, 331], [820, 336], [870, 332], [907, 325, 1], [912, 333], [945, 333], [980, 323],
  [1015, 309], [1040, 304], [1070, 303, 1], [1072, 315], [1120, 319], [1180, 320], [1250, 313], [1290, 302], [1318, 288],
];
const FLUKE = [
  [1327, 268], [1303, 228], [1284, 190], [1284, 150], [1298, 125], [1317, 110, 1], [1320, 132], [1340, 153], [1362, 163],
  [1384, 172], [1402, 188], [1409, 214, 1], [1432, 197], [1467, 186], [1512, 176], [1545, 158], [1562, 121, 1], [1577, 150],
  [1574, 195], [1555, 230], [1518, 262], [1470, 282], [1400, 293], [1356, 310],
];
const BELLY = [
  [1325, 335], [1275, 374], [1220, 404], [1150, 430], [1080, 466], [1000, 499], [925, 521], [850, 535], [765, 543], [680, 543],
  [580, 534], [480, 515], [400, 490], [345, 464], [295, 430], [245, 383], [205, 342], [170, 316], [158, 318], [147, 315],
  [138, 313], [127, 303], [116, 297], [108, 287], [106, 278], [101, 262],
];
const MOUTH = [[108, 249], [140, 242], [180, 242], [255, 250], [330, 267], [400, 290], [438, 318], [466, 356], [497, 387], [540, 402]];
const EYE = [519, 355];
/** Where the spout leaves the body. */
export const BLOW = [628, 304];
const NEAR = [
  [553, 398], [580, 396], [630, 417], [680, 443], [726, 477], [766, 523], [800, 563], [828, 588], [848, 607], [857, 621], [849, 630],
  [828, 630], [806, 626], [782, 618], [764, 616], [746, 604], [724, 596], [702, 580], [680, 569], [662, 550], [641, 537], [628, 517],
  [612, 502], [602, 478], [583, 452], [560, 432], [546, 414],
];
const FAR = [
  [352, 462], [356, 496], [369, 524], [383, 536], [399, 557], [420, 572], [437, 589], [458, 598], [480, 611], [489, 607], [483, 588],
  [472, 571], [464, 548], [456, 533], [452, 510], [440, 490], [400, 462],
];
/** The whale as a line of stars: [points, closed]. */
export const OUTLINES = [
  [[105, 247], [160, 226], [240, 224], [330, 231], [410, 243], [470, 264], [540, 281], [628, 304], [755, 331], [870, 332], [980, 323], [1070, 303], [1180, 320], [1290, 302], [1327, 268], [1284, 190], [1317, 110], [1362, 163], [1409, 214], [1467, 186], [1562, 121], [1574, 195], [1518, 262], [1400, 293], [1325, 335], [1220, 404], [1080, 466], [925, 521], [765, 543], [580, 534], [400, 490], [295, 430], [205, 342], [147, 315], [106, 278], [105, 247]],
  [[180, 242], [330, 267], [400, 290], [438, 318], [466, 356], [540, 402]],
  [[553, 398], [630, 417], [726, 477], [800, 563], [857, 621], [782, 618], [680, 569], [612, 502], [553, 398]],
];
/** The shoulders the fins turn at. */
const NEAR_AT = [562, 410],
  FAR_AT = [392, 470];

/* ---------- what it is made of ---------- */

/** Clouds of a nebula, w x h: a smooth noise that swirls, coloured from navy to turquoise and violet. */
function nebula(w, h, seed) {
  const r = dice(seed),
    N = 64,
    grid = Float32Array.from({ length: N * N }, () => r()),
    noise = (x, y) => {
      const i = Math.floor(x),
        j = Math.floor(y),
        u = smooth(x - i),
        v = smooth(y - j),
        a = (p, q) => grid[(((q % N) + N) % N) * N + (((p % N) + N) % N)];
      return lerp(lerp(a(i, j), a(i + 1, j), u), lerp(a(i, j + 1), a(i + 1, j + 1), u), v);
    },
    fbm = (x, y, n) => {
      let s = 0,
        p = 0.5;
      for (let i = 0; i < n; i++, p /= 2, x = x * 2.03 + 7.1, y = y * 2.03 + 3.7) s += noise(x, y) * p;
      return s;
    },
    W = Math.ceil(w / 2),
    H = Math.ceil(h / 2),
    s = sheet(W, H, 1),
    d = s.g.createImageData(W, H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const X = x / 105 + y / 260,
        Y = y / 46 - x / 420,
        a = fbm(X, Y, 3),
        b = fbm(X + 9, Y + 5, 3),
        n = fbm(X * 1.5 + a * 2.6, Y * 1.5 + b * 2.6, 5),
        m = fbm(X * 0.8 + b * 1.5 + 21, Y * 0.8 + a * 1.5 + 13, 5),
        // Thin bright threads where the noise crosses its middle.
        thread = Math.max(0, 1 - Math.abs(n - 0.47) * 11) ** 3,
        lit = smooth(span(n, 0.28, 0.72)),
        violet = smooth(span(m, 0.44, 0.74)) * (0.35 + lit),
        teal = smooth(span(1 - m, 0.53, 0.82)) * (0.25 + lit),
        i = (y * W + x) * 4;
      d.data[i] = 14 + lit * 30 + violet * 104 + thread * 50 * (0.3 + violet);
      d.data[i + 1] = 34 + lit * 62 + teal * 122 + violet * 26 + thread * 56;
      d.data[i + 2] = 128 + lit * 84 + violet * 40 + teal * 26 + thread * 44;
      d.data[i + 3] = 255;
    }
  s.g.putImageData(d, 0, 0);
  return s.cv;
}

/** A star with its glow, and four thin rays when it is large. */
export function star(g, x, y, r, o = 1, rgb = "200,232,255") {
  const q = g.createRadialGradient(x, y, 0, x, y, r * 4);
  q.addColorStop(0, `rgba(${rgb},${0.75 * o})`);
  q.addColorStop(0.3, `rgba(${rgb},${0.2 * o})`);
  q.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = q;
  g.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
  g.fillStyle = `rgba(255,255,255,${o})`;
  g.beginPath();
  g.arc(x, y, r * 0.8, 0, TAU);
  g.fill();
  if (r < 1.7) return;
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU,
      R = i % 2 ? r * 0.42 : r * (i % 4 ? 3.6 : 5.4);
    g.lineTo(x + Math.sin(a) * R, y - Math.cos(a) * R);
  }
  g.fill();
}

/** Only the blurred light of a stroke: the stroke itself lands outside the picture. */
function haze(g, path, c, lw, blur) {
  const k = g.getTransform().a,
    off = 4000;
  g.save();
  g.strokeStyle = c;
  g.lineWidth = lw;
  g.shadowColor = c;
  g.shadowBlur = blur * k;
  g.shadowOffsetX = off * k;
  g.translate(-off, 0);
  g.stroke(path);
  g.restore();
}

/** Paints a shape as glass full of stars: glow around it, sky inside, light along its rim. */
function glass(g, path, { sky, box, r, stars, glow = 1, deep = 0.85, bold = 1, inside }) {
  const [x, y, w, h] = box;
  // Around it.
  g.save();
  g.strokeStyle = "#3f8dff";
  g.fillStyle = "#17358f";
  g.shadowColor = "rgba(70,150,255,.95)";
  for (const [b, lw] of [[60, 2], [16, 2]]) {
    g.shadowBlur = b * glow * g.getTransform().a;
    g.lineWidth = lw;
    g.stroke(path);
  }
  g.fill(path);
  g.restore();
  g.save();
  g.clip(path);
  g.drawImage(sky, x, y, w, h);
  inside?.(g);
  for (let i = 0; i < stars; i++) {
    const big = r(),
      X = r(x, x + w),
      // Thicker in some places than in others.
      Y = y + h * (0.5 + 0.5 * Math.sin(X / 90 + r(-1, 1) * 1.7) * r(0.2, 1));
    if (big > 0.994) star(g, X, Y, r(1.5, 2.3) * bold, 0.95);
    else {
      g.fillStyle = `rgba(${big > 0.5 ? "255,255,255" : "160,214,255"},${r(0.35, 1)})`;
      g.beginPath();
      g.arc(X, Y, (big > 0.93 ? r(1.2, 1.9) : r(0.45, 1.1)) * bold, 0, TAU);
      g.fill();
    }
  }
  // Light coming in from the rim.
  g.globalCompositeOperation = "lighter";
  haze(g, path, "rgba(40,110,255,.8)", 44 * deep, 60 * deep);
  haze(g, path, "rgba(60,170,255,.8)", 15 * glow, 24 * glow);
  haze(g, path, "rgba(140,236,255,.9)", 5 * glow, 8 * glow);
  g.restore();
  g.save();
  g.strokeStyle = "rgba(232,250,255,.96)";
  g.lineWidth = 1.7 * glow;
  g.shadowColor = "rgba(120,220,255,1)";
  g.shadowBlur = 7 * glow * g.getTransform().a;
  g.stroke(path);
  g.restore();
}

/** A galaxy seen from the side: two arms of dust round a bright heart. */
function galaxy(g, x, y, R, r) {
  g.save();
  g.translate(x, y);
  g.rotate(-0.42);
  g.scale(1, 0.55);
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 620; i++) {
    const q = r() ** 0.75,
      a = q * 6.4 + (i % 2) * Math.PI + r(-0.34, 0.34) * (0.5 + q),
      d = R * q,
      s = r(0.8, 7.5) * (1.15 - q * 0.5);
    g.fillStyle = `rgba(${i % 5 ? "150,92,255" : "236,190,255"},${(s > 3 ? 0.075 : 0.55) * (1 - q * 0.75)})`;
    g.beginPath();
    g.arc(Math.cos(a) * d, Math.sin(a) * d, s, 0, TAU);
    g.fill();
  }
  const c = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.4);
  c.addColorStop(0, "rgba(255,236,255,.95)");
  c.addColorStop(0.18, "rgba(214,160,255,.6)");
  c.addColorStop(1, "rgba(130,80,255,0)");
  g.fillStyle = c;
  g.fillRect(-R, -R, R * 2, R * 2);
  g.restore();
}

/** Stars joined by thin lines. */
function constellation(g, pts, joins) {
  g.strokeStyle = "rgba(214,236,255,.72)";
  g.lineWidth = 0.9;
  g.beginPath();
  for (const [a, b] of joins) {
    g.moveTo(...pts[a]);
    g.lineTo(...pts[b]);
  }
  g.stroke();
  pts.forEach(([x, y], i) => star(g, x, y, i % 3 ? 2.1 : 2.8));
}

/** The point at q along a list of points. */
export function along(pts, q) {
  const u = Math.max(0, Math.min(0.99999, q)) * (pts.length - 1),
    i = Math.floor(u),
    f = u - i,
    [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]],
    m = (k) =>
      0.5 *
      (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3);
  return [m(0), m(1)];
}

/** The pleats of the throat, from under the jaw to behind the fin. */
function pleats(g, bold) {
  const top = [[418, 338], [446, 376], [486, 412], [534, 438], [592, 452]],
    low = [[190, 330], [262, 396], [350, 462], [480, 508], [650, 532]];
  const n = bold > 1 ? 7 : 10;
  for (let i = 0; i < n; i++) {
    const q = ((i + 0.4) / n) ** 0.9,
      p = Array.from({ length: 14 }, (_, j) => {
        const a = along(top, j / 13),
          b = along(low, j / 13);
        // The first ones begin further back, where the jaw is.
        return [lerp(a[0], b[0], q), lerp(a[1], b[1], q) - Math.sin(q * Math.PI) * 40 * (1 - j / 13) ** 1.3 - Math.sin(i * 2.3) * 5 * (1 - j / 13)];
      });
    const l = line(p),
      c = lin(g, p[0][0], 0, p[13][0], 0, [
        [0, "rgba(190,236,255,0)"],
        [0.12, "rgba(200,240,255,.85)"],
        [0.7, "rgba(170,240,255,.8)"],
        [1, "rgba(130,226,255,0)"],
      ]);
    g.save();
    g.translate(0, 3.4);
    g.strokeStyle = lin(g, p[0][0], 0, p[13][0], 0, [
      [0, "rgba(8,30,120,0)"],
      [0.25, "rgba(8,30,120,.45)"],
      [0.8, "rgba(8,30,120,.45)"],
      [1, "rgba(8,30,120,0)"],
    ]);
    g.lineWidth = 4.6;
    g.stroke(l);
    g.restore();
    g.strokeStyle = c;
    g.lineWidth = (i % 3 ? 1.5 : 2.1) * bold ** 0.8;
    g.shadowColor = "rgba(110,220,255,.9)";
    g.shadowBlur = 5 * g.getTransform().a;
    g.stroke(l);
    g.shadowBlur = 0;
  }
}

function eye(g) {
  const [x, y] = EYE;
  g.save();
  g.translate(x, y);
  g.rotate(0.24);
  // The lid and the folds round it.
  for (const [dy, w, o] of [[-13, 27, 0.75], [-8.5, 21, 0.55], [9, 20, 0.45], [13.5, 25, 0.28]]) {
    g.strokeStyle = `rgba(150,208,255,${o})`;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-w, dy * 0.25);
    g.quadraticCurveTo(0, dy * 1.75, w, dy * 0.1 + 3);
    g.stroke();
  }
  const lid = new Path2D();
  lid.moveTo(-14, 0);
  lid.quadraticCurveTo(-2, -11.5, 14, 2);
  lid.quadraticCurveTo(0, 9.5, -14, 0);
  g.fillStyle = "#0a1650";
  g.fill(lid);
  g.save();
  g.clip(lid);
  g.fillStyle = lin(g, 0, -8, 0, 8, [[0, "#0c1a5a"], [1, "#6db4ff"]]);
  g.beginPath();
  g.arc(-0.5, -0.5, 7, 0, TAU);
  g.fill();
  g.fillStyle = "#040a30";
  g.beginPath();
  g.arc(-0.5, -0.5, 4.6, 0, TAU);
  g.fill();
  g.restore();
  g.strokeStyle = "rgba(196,232,255,.95)";
  g.lineWidth = 1.5;
  g.stroke(lid);
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(-3.2, -3, 1.9, 0, TAU);
  g.arc(2.4, 1.8, 0.9, 0, TAU);
  g.fill();
  g.restore();
}

/* ---------- the whale ---------- */

/** The part of the picture the body is painted on. */
const BOX = [40, 50, 1600, 560];

/**
 * The whale, painted at k pixels to a unit. draw(g, t, { size, flap }) draws it as it swims at t
 * seconds, in the space of the picture; the transform of g may move and scale it, but not turn it.
 * shown(x) says how much of it is there at x, 0 to 1.
 * A calf is painted small, with everything on it `bold` times as large.
 */
export function makeWhale(k, seed = 7, bold = 1) {
  const r = dice(seed),
    sky = nebula(1600, 560, seed),
    cut = ([x, y, w, h], paint) => {
      const s = sheet(w, h, k);
      s.g.translate(-x, -y);
      paint(s.g);
      return Object.assign(s, { x, y });
    };
  const body = cut(BOX, (g) => {
    const path = shape([...BACK, ...FLUKE, ...BELLY]),
      // The root of the far fluke lies behind the near one.
      root = line([[1409, 214], [1396, 232], [1372, 262], [1352, 296], [1330, 326]]);
    glass(g, path, {
      sky,
      box: BOX,
      r,
      stars: 5200 / bold ** 2,
      glow: bold,
      deep: 0.85 * bold ** 0.4,
      bold,
      inside(g) {
        // Dark along the back, light below.
        g.fillStyle = lin(g, 640, 300, 560, 545, [
          [0, "rgba(8,20,96,.34)"],
          [0.5, "rgba(20,60,190,0)"],
          [1, "rgba(66,206,240,.5)"],
        ]);
        g.fillRect(...BOX);
        galaxy(g, 920, 396, 104, r);
        for (const [x, y, R, c] of [
          [1180, 398, 70, "60,226,232"],
          [700, 362, 60, "50,216,226"],
          [935, 486, 74, "40,214,226"],
          [1252, 338, 40, "90,214,255"],
          [1330, 176, 44, "50,220,224"],
          [1490, 250, 46, "60,206,240"],
          [1546, 180, 40, "160,96,255"],
        ]) {
          const q = g.createRadialGradient(x, y, 0, x, y, R);
          q.addColorStop(0, `rgba(${c},.5)`);
          q.addColorStop(1, `rgba(${c},0)`);
          g.fillStyle = q;
          g.fillRect(x - R, y - R, R * 2, R * 2);
        }
        // The jaw below the mouth is lighter.
        g.fillStyle = lin(g, 420, 300, 250, 420, [
          [0, "rgba(40,110,240,0)"],
          [1, "rgba(96,190,255,.5)"],
        ]);
        g.fill(shape([...MOUTH.slice(0, 9), [560, 440], [600, 540], [345, 474], [205, 350], [95, 300]]));
        pleats(g, bold);
        // The mouth.
        const m = line(MOUTH);
        g.save();
        g.translate(0, -4);
        g.strokeStyle = "rgba(7,18,84,.85)";
        g.lineWidth = 8;
        g.lineCap = "round";
        g.stroke(m);
        g.restore();
        g.strokeStyle = "rgba(206,240,255,.95)";
        g.lineWidth = 2 * bold ** 0.8;
        g.shadowColor = "rgba(110,214,255,1)";
        g.shadowBlur = 6 * k;
        g.stroke(m);
        g.shadowBlur = 0;
        // Knobs on the snout and the chin.
        for (let i = 0; i < 26; i++) {
          const top = i < 17,
            x = top ? 124 + i * 17 : r(112, 168),
            y = top ? 233 + i * 0.95 + (i % 2) * 4 : r(268, 306),
            s = r(1.8, 3.6);
          g.fillStyle = "rgba(150,214,255,.6)";
          g.beginPath();
          g.arc(x, y, s, 0, TAU);
          g.fill();
          g.fillStyle = "rgba(255,255,255,.85)";
          g.beginPath();
          g.arc(x - s * 0.3, y - s * 0.35, s * 0.4, 0, TAU);
          g.fill();
        }
        eye(g);
        if (bold === 1) constellation(g, [[597, 376], [628, 355], [667, 381], [685, 355], [684, 408], [742, 393], [756, 371], [805, 378], [799, 427], [835, 435]],
          [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9]]);
        if (bold === 1) constellation(g, [[965, 408], [987, 379], [1031, 386], [1067, 353], [1101, 348], [1046, 422], [1057, 441]],
          [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6]]);
        g.strokeStyle = "rgba(206,240,255,.75)";
        g.lineWidth = 1.7 * bold ** 0.8;
        g.shadowColor = "rgba(110,214,255,1)";
        g.shadowBlur = 8 * k;
        g.stroke(root);
        g.shadowBlur = 0;
      },
    });
  });
  const fin = (pts, box, n) =>
    cut(box, (g) =>
      glass(g, shape(pts), {
        sky,
        box: [box[0] - 300, box[1] - 120, 1600, 560],
        r,
        stars: n / bold ** 2,
        glow: bold,
        deep: 0.45 * bold ** 0.5,
        bold,
        inside(g) {
          g.fillStyle = lin(g, box[0], box[1], box[0] + box[2], box[1] + box[3], [
            [0, "rgba(20,44,160,.3)"],
            [1, "rgba(90,190,255,.36)"],
          ]);
          g.fillRect(...box);
        },
      }),
    );
  const near = fin(NEAR, [500, 340, 420, 350], 9000),
    far = fin(FAR, [300, 410, 250, 260], 5000);

  /** How far the body is up or down at x, more and more towards the tail. */
  const wave = (x, t, size) => {
    const q = (x - 430) / 1100;
    return size * (q > 0 ? 6 + 62 * q ** 1.7 : 6 + 5 * q) * Math.sin(t * 1.9 - q * 2.5);
  };
  const turn = (g, s, [X, Y], a, sy, dy, o = 1) => {
    if (o <= 0) return;
    g.save();
    g.globalAlpha *= o;
    g.translate(X, Y + dy);
    g.rotate(a);
    g.scale(1, sy);
    g.drawImage(s.cv, s.x - X, s.y - Y, s.w, s.h);
    g.restore();
  };
  return {
    wave,
    draw(g, t, { size = 1, flap = 1, shown } = {}) {
      const beat = Math.sin(t * 1.25) * flap;
      turn(g, far, FAR_AT, beat * 0.13, 1 - beat * 0.08, wave(FAR_AT[0], t, size), shown?.(FAR_AT[0] + 60));
      // The body, slice by slice; every slice begins on a whole pixel, so that none shows.
      const m = g.getTransform(),
        from = Math.floor(m.a * BOX[0] + m.e),
        to = Math.ceil(m.a * (BOX[0] + BOX[2]) + m.e),
        step = 6;
      g.save();
      const full = g.globalAlpha;
      for (let X = Math.max(from, -step); X < Math.min(to, g.canvas.width); X += step) {
        const x = (X - m.e) / m.a,
          w = step / m.a,
          a = wave(x, t, size),
          b = wave(x + w, t, size),
          sx = (x - BOX[0]) * k,
          sw = w * k;
        if (sx < 0 || sx + sw > body.cv.width) continue;
        if (shown) {
          const o = shown(x);
          if (o <= 0) continue;
          g.globalAlpha = full * o;
        }
        g.setTransform(1, ((b - a) / w) * (m.d / m.a), 0, m.d, X, m.d * (BOX[1] + a) + m.f);
        g.drawImage(body.cv, sx, 0, sw, body.cv.height, 0, 0, step, BOX[3]);
      }
      g.restore();
      turn(g, near, NEAR_AT, -beat * 0.2, 1 + beat * 0.1, wave(NEAR_AT[0], t, size), shown?.(NEAR_AT[0] + 160));
    },
  };
}

/** Paints a small fish of light, its nose at the left, about 0, 0. */
function paintFish(g, bend, rim) {
  const b = bend * 3,
    p = new Path2D();
  through(p, [[-20, 0, 1], [-9, -5.4], [4, -4.6], [15, -1 + b], [25, -7 + b * 2, 1], [21, b * 1.6], [24, 6 + b * 2, 1], [15, 1.6 + b], [3, 4.6], [-9, 4.6]], true);
  g.shadowColor = `rgba(${rim},1)`;
  g.shadowBlur = 5 * g.getTransform().a;
  g.fillStyle = `rgba(${rim},.42)`;
  g.strokeStyle = "rgba(224,250,255,.95)";
  g.lineWidth = 1.2;
  g.fill(p);
  g.stroke(p);
  g.shadowBlur = 0;
  g.lineWidth = 0.8;
  g.strokeStyle = "rgba(200,246,255,.6)";
  g.beginPath();
  g.moveTo(-12, 0.6);
  g.quadraticCurveTo(2, 2.4, 16, b * 0.9);
  g.moveTo(-2, -5);
  g.lineTo(3, -9);
  g.lineTo(5, -4.4);
  g.stroke();
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(-14, -0.9, 0.9, 0, TAU);
  g.fill();
}
/** Fish at k pixels to a unit, in the colour rim "r,g,b": draw(g, x, y, size, turn, bend, flip). */
export function makeFish(k, rim = "70,180,255") {
  const n = 9,
    pics = Array.from({ length: n }, (_, i) => {
      const s = sheet(70, 46, k);
      s.g.translate(35, 23);
      paintFish(s.g, (i / (n - 1)) * 2 - 1, rim);
      return s;
    });
  return (g, x, y, s, a, bend = 0, flip = 1) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(s, s * flip);
    g.drawImage(pics[Math.round((bend * 0.5 + 0.5) * (n - 1))].cv, -35, -23, 70, 46);
    g.restore();
  };
}

const TINTS = ["96,150,255", "150,104,255", "70,220,240", "190,214,255"];
const pictures = new Map();
/** Small pictures of a mist, a dot and a glint, in one colour each. */
function dab(kind, c) {
  const key = kind + c;
  if (!pictures.has(key)) {
    const s = sheet(64, 64, 1),
      { g } = s;
    if (kind === "glint") {
      g.translate(32, 32);
      star(g, 0, 0, 5.6, 1, c);
    } else {
      const q = g.createRadialGradient(32, 32, 0, 32, 32, 32),
        [a, b, d] = kind === "mist" ? [0.075, 0.03, 0.45] : [1, 0.85, 0.5];
      q.addColorStop(0, `rgba(${c},${a})`);
      q.addColorStop(d, `rgba(${c},${b})`);
      q.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = q;
      g.fillRect(0, 0, 64, 64);
    }
    pictures.set(key, s.cv);
  }
  return pictures.get(key);
}
/** A bit of star dust of radius r; the larger ones are glints. */
export function spark(g, x, y, r, c = "255,255,255", glint = false) {
  const R = glint ? r * 5.7 : r * 1.35;
  g.drawImage(dab(glint ? "glint" : "dot", glint && c === "255,255,255" ? "150,200,255" : c), x - R, y - R, R * 2, R * 2);
}

/**
 * A stream of star dust along points [x, y, width]. draw(g, t, from, to, o) draws the part of it
 * between those two shares of its length; it flows. tints: the colours in it, "r,g,b"; solid: they
 * lie over the sky and keep their colour, instead of adding their light to it. Its bits go to
 * `dust` (starWhaleDust.js), to be painted by it, if there is one.
 */
export function stream(pts, n, seed, { speed = 0.03, tints = TINTS, white = 0.55, solid = false } = {}) {
  const r = dice(seed),
    bell = () => (r() + r() + r() - 1.5) / 1.5,
    bits = Array.from({ length: n }, () => ({
      q: r(),
      d: bell(),
      s: r() < 0.018 ? r(1.6, 2.5) : r(0.5, 1.45),
      o: r(0.35, 1),
      c: r() < white ? "255,255,255" : tints[Math.floor(r(0, tints.length))],
      v: r(0.7, 1.3),
      f: r(0, TAU),
    })).map((b) => ({ ...b, ink: (b.c === "255,255,255" && b.s > 1.55 ? "150,200,255" : b.c).split(",").map((v) => v / 255) })),
    mist = Array.from({ length: Math.round(n / 14) }, () => ({ q: r(), d: bell() * 0.6, s: r(0.6, 1.3), c: tints[Math.floor(r(0, Math.min(3, tints.length)))] })),
    // The line, its sideways direction and its width, looked up along the way.
    N = 200,
    way = Array.from({ length: N + 2 }, (_, i) => {
      const q = i / N,
        [x, y] = along(pts, q),
        [u, v] = along(pts, Math.min(1, q + 0.01)),
        [a, b] = along(pts, q - 0.01),
        l = Math.hypot(u - a, v - b) || 1,
        w = along(pts.map((p) => [p[2], 0]), q)[0];
      return [x, y, (-(v - b) / l) * w, ((u - a) / l) * w, w];
    }),
    at = (q, d) => {
      const i = Math.floor(q * N),
        f = q * N - i,
        a = way[i],
        b = way[i + 1];
      return [lerp(a[0], b[0], f) + lerp(a[2], b[2], f) * d, lerp(a[1], b[1], f) + lerp(a[3], b[3], f) * d, a[4]];
    };
  return {
    draw(g, t, from = 0, to = 1, o = 1, thin = 1, dust = null) {
      const edge = (q) => span(q, from, from + 0.05) * (1 - span(q, to - 0.12, to)),
        full = g.globalAlpha * o;
      if (to <= from || full <= 0) return;
      g.save();
      if (!solid) g.globalCompositeOperation = "lighter";
      for (const m of mist) {
        const q = (m.q + t * speed) % 1,
          e = edge(q);
        if (!e) continue;
        const [x, y, w] = at(q, m.d),
          s = (14 + w * 1.5) * m.s * 1.15;
        g.globalAlpha = e * full * (solid ? 0.42 : 1);
        g.drawImage(dab("mist", m.c), x - s, y - s, s * 2, s * 2);
      }
      const many = bits.length * thin;
      for (let i = 0; i < many; i++) {
        const b = bits[i],
          q = (b.q + t * speed * b.v) % 1,
          e = edge(q) * b.o * (0.72 + 0.28 * Math.sin(t * 3 + b.f));
        if (e < 0.03) continue;
        const [x, y] = at(q, b.d);
        if (dust) {
          dust.add(x, y, b.s, b.ink, e * full, b.s > 1.55);
          continue;
        }
        g.globalAlpha = e * full;
        spark(g, x, y, b.s, b.c, b.s > 1.55);
      }
      g.restore();
    },
  };
}
