// The sky-lantern scene of the group draw (groupEngine.js): a violet night on a lake, with a
// castle and a small town on the far shore. Two in a boat (lanternCouple.js) lift a paper
// lantern together and let it go, and the camera looks up after it into a sky full of lights.
// The other numbers are up there already. Light climbs through every paper at the same moment
// and brings out its number. Everything is drawn here, in flat shapes and few colours.
import {
  clamp,
  easeInOut,
  easeOut,
  flying,
  paintGlow,
  pick,
  put,
  rgba,
  rnd,
  sheet,
  stage,
  TAU,
} from "./paintKit.js";
import { footAt, paintCouple, WATER } from "./lanternCouple.js";

/** The size of a number on a lantern of width w, for digits n. */
export const lanternInk = (w, n) => Math.min(0.42, 0.74 / (n * 0.62)) * w;

const grad = (g, x0, y0, x1, y1, stops) => {
  const q = g.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => q.addColorStop(o, c));
  return q;
};
const glowAt = (g, x, y, r, rgb, a, sy = 1) => {
  g.save();
  g.translate(x, y);
  g.scale(1, sy);
  const q = g.createRadialGradient(0, 0, 0, 0, 0, r);
  q.addColorStop(0, `rgba(${rgb},${a})`);
  q.addColorStop(0.45, `rgba(${rgb},${a * 0.38})`);
  q.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = q;
  g.fillRect(-r, -r, r * 2, r * 2);
  g.restore();
};

/* ---------- a lantern ---------- */

// A paper balloon, narrower at the foot, where it is open and the flame burns. Everything
// about it is in widths of its paper, from the middle: it reaches from -TOP to FOOT.
const TOP = 0.676,
  FOOT = 0.632,
  HOOP = 0.3,
  LIFT = 0.052;

function paperPath(g, w) {
  const p = (x, y) => [x * w, y * w];
  g.beginPath();
  g.moveTo(...p(0, -TOP));
  for (const s of [1, -1]) {
    const c = (...a) => g.bezierCurveTo(...a.map((v, i) => (i % 2 ? v : v * s) * w));
    if (s > 0) {
      c(0.13, -0.61, 0.28, -0.585, 0.372, -0.51);
      c(0.46, -0.43, 0.5, -0.32, 0.5, -0.19);
      c(0.5, 0.06, 0.4, 0.34, HOOP, FOOT);
      g.ellipse(0, FOOT * w, HOOP * w, LIFT * w, 0, 0, Math.PI);
    } else {
      c(0.4, 0.34, 0.5, 0.06, 0.5, -0.19);
      c(0.5, -0.32, 0.46, -0.43, 0.372, -0.51);
      c(0.28, -0.585, 0.13, -0.61, 0, -TOP);
    }
  }
  g.closePath();
}

// Paper colours, from the top to the foot, and the shade at the sides. The first is the one
// that carries numbers, whoever wins; the rest fill the sky.
export const PAPERS = [
  [["#cf8079", "#e59a7c", "#f5b885", "#fcd79c", "#fff0c4"], "#8e3f4e"],
  [["#b9696f", "#d58672", "#eda578", "#f8c78c", "#ffe7b4"], "#6f3048"],
  [["#d29a78", "#e8b683", "#f5cc90", "#fce0a6", "#fff3cc"], "#94504a"],
];

// A sprig up one side of the paper, from the foot. side: -1 or 1.
function sprig(g, w, side, color) {
  g.save();
  g.scale(side * w, w);
  g.strokeStyle = g.fillStyle = color;
  g.lineWidth = 0.009;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(0.25, 0.56);
  g.bezierCurveTo(0.27, 0.42, 0.37, 0.34, 0.385, 0.2);
  g.bezierCurveTo(0.395, 0.1, 0.425, 0.04, 0.43, -0.06);
  g.stroke();
  for (const [x, y, a, l] of [
    [0.262, 0.47, -2.3, 0.085],
    [0.29, 0.41, -0.75, 0.08],
    [0.325, 0.345, -2.25, 0.09],
    [0.36, 0.28, -0.9, 0.075],
    [0.38, 0.21, -2.2, 0.085],
    [0.392, 0.13, -1, 0.065],
    [0.41, 0.06, -2.2, 0.075],
    [0.43, -0.05, -1.6, 0.08],
  ]) {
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
  g.restore();
}

function paintLantern(w, k, paper = PAPERS[0]) {
  const [tones, shade] = paper,
    pad = w * 0.06,
    s = sheet(w + pad * 2, w * (TOP + FOOT + LIFT) + pad * 2, k),
    { g } = s;
  s.ox = w / 2 + pad;
  s.oy = TOP * w + pad;
  g.translate(s.ox, s.oy);
  g.lineJoin = g.lineCap = "round";
  g.save();
  paperPath(g, w);
  g.clip();
  g.fillStyle = grad(
    g,
    0,
    -TOP * w,
    0,
    FOOT * w,
    [0.02, 0.24, 0.5, 0.76, 0.96].map((o, i) => [o, tones[i]]),
  );
  g.fillRect(-w, -w, w * 2, w * 2);
  // Three panels of paper: the outer two turn away from us.
  const seam = (q) => {
    g.moveTo(0, -TOP * w);
    g.bezierCurveTo(q * 0.2 * w, -0.6 * w, q * 0.32 * w, -0.45 * w, q * 0.325 * w, -0.2 * w);
    g.bezierCurveTo(q * 0.32 * w, 0.1 * w, q * 0.26 * w, 0.4 * w, q * 0.21 * w, (FOOT + 0.02) * w);
  };
  for (const q of [-1, 1]) {
    g.beginPath();
    seam(q);
    g.lineTo(q * w, FOOT * w);
    g.lineTo(q * w, -TOP * w);
    g.closePath();
    g.fillStyle = rgba(shade, 0.2);
    g.fill();
    g.beginPath();
    seam(q);
    g.strokeStyle = rgba(shade, 0.3);
    g.lineWidth = w * 0.007;
    g.stroke();
  }
  // The light of the flame, as a pool in the paper.
  g.fillStyle = "rgba(255,250,222,.34)";
  g.beginPath();
  g.ellipse(0, FOOT * w, w * 0.25, w * 0.34, 0, 0, TAU);
  g.fill();
  g.beginPath();
  g.ellipse(0, FOOT * w, w * 0.16, w * 0.2, 0, 0, TAU);
  g.fill();
  g.restore();
  for (const q of [-1, 1]) sprig(g, w, q, "#b9703c");
  // The open foot, its far side lit, and the hoop round it.
  g.beginPath();
  g.ellipse(0, FOOT * w, HOOP * w, LIFT * w, 0, 0, TAU);
  g.fillStyle = tones[2];
  g.fill();
  g.strokeStyle = "#8a4a34";
  g.lineWidth = w * 0.014;
  g.stroke();
  return s;
}

// The burner and its flame, r half its width: a leaf of fire in a small dark dish.
export function paintFlame(r, k) {
  const s = sheet(r * 6, r * 5.4, k),
    { g } = s;
  s.ox = r * 3;
  s.oy = r * 3.4;
  g.translate(s.ox, s.oy);
  glowAt(g, 0, -r * 0.8, r * 2.5, "255,236,170", 0.7);
  g.fillStyle = "#7a3d2e";
  g.beginPath();
  g.ellipse(0, r * 0.12, r * 0.8, r * 0.26, 0, 0, TAU);
  g.fill();
  for (const [q, c] of [
    [1, "#ffce72"],
    [0.68, "#fff6d6"],
  ]) {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(0, -r * 2.3 * q);
    g.bezierCurveTo(r * 0.25 * q, -r * 1.5 * q, r * 0.85 * q, -r * 1.05 * q, r * 0.7 * q, -r * 0.4 * q);
    g.bezierCurveTo(r * 0.55 * q, r * 0.18, -r * 0.55 * q, r * 0.18, -r * 0.7 * q, -r * 0.4 * q);
    g.bezierCurveTo(-r * 0.85 * q, -r * 1.05 * q, -r * 0.2 * q, -r * 1.4 * q, 0, -r * 2.3 * q);
    g.fill();
  }
  return s;
}

// A lantern far away, painted together with its light.
export function paintFar(w, k, paper) {
  const r = w * 1.7,
    s = sheet(r * 2, r * 2, k),
    { g } = s;
  s.ox = s.oy = r;
  glowAt(g, r, r + w * 0.15, r - w * 0.15, "255,158,100", 0.42);
  put(g, paintLantern(w, k, paper), r, r);
  put(g, paintFlame(w * 0.075, k), r, r + FOOT * w);
  return s;
}

/* ---------- the far shore ---------- */

// Hills in a line of soft curves through pts, [x, y] in parts of the sheet.
function hills(g, W, H, c, pts) {
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(-9, H);
  g.lineTo(-9, pts[0][1] * H);
  pts.forEach(([x, y], i) => {
    const [u, v] = pts[i + 1] ?? [x, y];
    g.quadraticCurveTo(x * W, y * H, ((x + u) / 2) * W, ((y + v) / 2) * H);
  });
  g.lineTo(W + 9, pts.at(-1)[1] * H);
  g.lineTo(W + 9, H);
  g.fill();
}

// A lit window, arched at the top.
const pane = (g, x, y, w, h) => {
  g.fillStyle = "#ffd58c";
  g.beginPath();
  g.moveTo(x - w, y + h);
  g.lineTo(x - w, y);
  g.quadraticCurveTo(x, y - w * 2.2, x + w, y);
  g.lineTo(x + w, y + h);
  g.fill();
};

// The castle on its hill; s is the height of its tallest tower, x, y the middle of its foot.
function castle(g, x, y, s) {
  const wall = "#5a4478",
    lit = "#74578a",
    roof = "#332c62";
  const tower = (a, w, h, cap, wins) => {
    const X = x + a * s,
      W = w * s,
      T = y - h * s;
    g.fillStyle = wall;
    g.fillRect(X - W, T, W * 2, h * s + s * 0.06);
    g.fillStyle = lit;
    g.fillRect(X - W, T, W * 0.8, h * s + s * 0.06);
    // Battlements, then a pointed roof.
    g.fillStyle = wall;
    g.fillRect(X - W * 1.22, T - s * 0.012, W * 2.44, s * 0.035);
    g.fillStyle = roof;
    g.beginPath();
    g.moveTo(X - W * 1.3, T);
    g.quadraticCurveTo(X - W * 0.3, T - cap * s * 0.45, X, T - cap * s);
    g.quadraticCurveTo(X + W * 0.3, T - cap * s * 0.45, X + W * 1.3, T);
    g.fill();
    for (const [u, v] of wins) pane(g, X + u * W, T + v * s, s * 0.011, s * 0.03);
  };
  // The bridge, on arches.
  g.fillStyle = wall;
  g.beginPath();
  g.rect(x + s * 0.3, y - s * 0.12, s * 1.6, s * 0.3);
  for (let i = 0; i < 7; i++) {
    const a = x + s * (0.46 + i * 0.2);
    g.moveTo(a - s * 0.07, y + s * 0.18);
    g.lineTo(a - s * 0.07, y + s * 0.02);
    g.arc(a, y + s * 0.02, s * 0.07, Math.PI, 0);
    g.lineTo(a + s * 0.07, y + s * 0.18);
    g.closePath();
  }
  g.fill("evenodd");
  g.fillStyle = "#ffd58c";
  for (let i = 0; i < 9; i++) g.fillRect(x + s * (0.36 + i * 0.17), y - s * 0.15, s * 0.016, s * 0.022);
  tower(-0.3, 0.05, 0.27, 0.2, [[0, 0.07]]);
  tower(0.3, 0.055, 0.3, 0.2, [[0, 0.07], [0, 0.17]]);
  tower(0.14, 0.05, 0.5, 0.22, [[0, 0.07], [0, 0.2]]);
  tower(-0.13, 0.055, 0.44, 0.22, [[0, 0.08], [0, 0.2]]);
  tower(0.01, 0.07, 0.64, 0.34, [[-0.35, 0.08], [0.35, 0.08], [0, 0.2]]);
  // The hall before them.
  g.fillStyle = lit;
  g.fillRect(x - s * 0.24, y - s * 0.2, s * 0.48, s * 0.26);
  g.fillStyle = roof;
  g.beginPath();
  g.moveTo(x - s * 0.27, y - s * 0.19);
  g.lineTo(x - s * 0.2, y - s * 0.29);
  g.lineTo(x + s * 0.2, y - s * 0.29);
  g.lineTo(x + s * 0.27, y - s * 0.19);
  g.fill();
  for (let i = 0; i < 5; i++) pane(g, x + (i - 2) * s * 0.085, y - s * 0.11, s * 0.014, s * 0.05);
}

// A little house with its lamps lit.
function house(g, x, y, h) {
  g.fillStyle = pick(["#5b4577", "#664b7c", "#4e3d70"]);
  g.fillRect(x - h * 0.5, y - h * 0.6, h, h * 0.7);
  g.fillStyle = "#332c62";
  g.beginPath();
  g.moveTo(x - h * 0.64, y - h * 0.56);
  g.lineTo(x, y - h * 1.15);
  g.lineTo(x + h * 0.64, y - h * 0.56);
  g.fill();
  g.fillStyle = "#ffd08a";
  g.fillRect(x - h * 0.3, y - h * 0.4, h * 0.2, h * 0.26);
  g.fillRect(x + h * 0.1, y - h * 0.4, h * 0.2, h * 0.26);
}

// Mountains, mist, the town and the castle, down to the shore at the foot of the sheet. Lists
// where the lights stand, [x, how bright], for the water to repeat.
function paintShore(g, W, H) {
  const lights = [];
  hills(g, W, H, "#453a80", [[0, 0.5], [0.09, 0.3], [0.2, 0.5], [0.33, 0.46], [0.46, 0.62], [0.58, 0.5], [0.7, 0.6], [0.82, 0.42], [0.92, 0.48], [1, 0.4]]);
  hills(g, W, H, "#393173", [[0, 0.56], [0.13, 0.42], [0.27, 0.66], [0.4, 0.62], [0.52, 0.78], [0.66, 0.6], [0.78, 0.68], [0.9, 0.55], [1, 0.6]]);
  // Mist lies between them, in long flat banks.
  g.fillStyle = "rgba(146,112,176,.34)";
  for (const [x, y, w, h] of [
    [0.16, 0.74, 0.3, 0.05],
    [0.3, 0.8, 0.26, 0.045],
    [0.62, 0.78, 0.24, 0.045],
    [0.78, 0.72, 0.2, 0.04],
  ]) {
    g.beginPath();
    g.ellipse(x * W, y * H, w * W, h * H, 0, 0, TAU);
    g.fill();
  }
  const land = "#2a2459",
    cx = 0.83 * W,
    s = H * 0.62;
  hills(g, W, H, land, [[0, 0.62], [0.08, 0.66], [0.18, 0.8], [0.3, 0.9], [0.42, 0.985], [0.55, 0.985], [0.66, 0.86], [0.75, 0.66], [0.84, 0.52], [0.93, 0.62], [1, 0.6]]);
  castle(g, cx, H * 0.6, s);
  hills(g, W, H, "#241f50", [[0, 0.78], [0.1, 0.78], [0.2, 0.88], [0.34, 0.97], [0.46, 1], [0.58, 0.99], [0.7, 0.86], [0.8, 0.72], [0.9, 0.78], [1, 0.76]]);
  const town = (a, b, n, top) => {
    const all = Array.from({ length: n }, () => {
      const x = rnd(a, b),
        q = Math.random();
      return [x * W, H * (0.985 - q * top(x)), H * rnd(0.045, 0.07) * (1.1 - q * 0.4)];
    }).sort((p, q) => p[1] - q[1]);
    for (const [x, y, h] of all) {
      house(g, x, y, h);
      lights.push([x / W, rnd(0.4, 1)]);
    }
  };
  town(0.005, 0.3, 24, (x) => 0.17 * (1 - x / 0.36));
  town(0.65, 0.995, 28, (x) => 0.2 * Math.min(1, (x - 0.6) / 0.16));
  // Round trees among the houses.
  for (let i = 0; i < 90; i++) {
    const right = i % 2,
      x = right ? rnd(0.6, 1) : rnd(0, 0.36),
      m = right ? (x - 0.56) / 0.44 : 1 - x / 0.4;
    g.fillStyle = pick(["#1e1a47", "#241f50", "#2b2559"]);
    g.beginPath();
    g.ellipse(x * W, H * (1 - rnd(0, 0.13) * m), H * rnd(0.018, 0.034), H * rnd(0.02, 0.044), 0, 0, TAU);
    g.fill();
  }
  for (let i = -3; i < 4; i++) lights.push([cx / W + i * 0.012, 1]);
  return lights;
}

/* ---------- the scene ---------- */

/**
 * lanterns: one for each number, { x, y, w, card }: the middle of its paper and its width at
 * the end, and card(el), which puts the number into el and returns it. own: the one the two in
 * the boat let go of. The rest float up there from the start. The times, in ms: lift [from,
 * until] when they raise it, go when it leaves their hands, arrive when it has reached its
 * place, look [from, until] when the camera looks up after it, and show [from, until] when the
 * light climbs through every paper and brings out its number. Call step(t, dt) every frame.
 */
export function lanternNight({ root, W, H, D, lanterns, lift, go, arrive, look, show }) {
  const { k, live } = stage(root, W, H);
  // A picture as wide as the stage that slides as the camera looks up.
  const slab = (y, h) => {
    const s = sheet(W, h, k);
    s.cv.style.cssText = `position:absolute;left:0;top:${y}px;width:${W}px;height:${h}px;will-change:transform`;
    root.append(s.cv);
    return s;
  };
  root.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: Math.min(260, D * 0.14),
    easing: "ease-out",
  });

  /* the sky, with more of it above the stage */
  const UP = H * 0.42,
    // How far the shore and the boat sink as the camera looks up. The tops of the mountains
    // and the castle stay in the picture.
    SINK = H * 0.52,
    NEAR = H * 1.02,
    SHORE = H * 0.585,
    sky = slab(-UP, H + UP);
  sky.g.fillStyle = grad(sky.g, 0, 0, 0, UP + SHORE, [
    [0, "#12103a"],
    [0.4, "#1c1a54"],
    [0.68, "#332870"],
    [0.86, "#5a3d85"],
    [1, "#7d5290"],
  ]);
  sky.g.fillRect(0, 0, W, H + UP);
  for (let i = 0; i < 170; i++) {
    const a = Math.random() ** 2.6;
    sky.g.fillStyle = `rgba(255,244,222,${0.22 + a * 0.6})`;
    sky.g.beginPath();
    sky.g.arc(rnd(0, W), rnd(0, 0.8) * (UP + SHORE), H * (0.0009 + a * 0.0016), 0, TAU);
    sky.g.fill();
  }
  // Long clouds low over the mountains, each a few flat strokes.
  for (const [x, y, w] of [
    [0.1, 0.27, 0.2],
    [0.27, 0.325, 0.15],
    [0.7, 0.3, 0.17],
    [0.9, 0.225, 0.2],
    [0.52, 0.385, 0.12],
  ])
    for (let i = 0; i < 4; i++) {
      const a = (x + (i - 1.5) * w * 0.22 + rnd(-0.01, 0.01)) * W,
        b = UP + (y - (i - 1.5) * 0.013) * H,
        l = w * W * rnd(0.3, 0.5),
        h = H * rnd(0.004, 0.009);
      sky.g.fillStyle = i % 2 ? "rgba(214,132,160,.34)" : "rgba(168,104,164,.4)";
      sky.g.beginPath();
      sky.g.moveTo(a - l, b + h);
      sky.g.quadraticCurveTo(a - l * 0.1, b - h * 2.2, a + l, b - h * 1.2);
      sky.g.quadraticCurveTo(a + l * 0.1, b + h * 1.6, a - l, b + h);
      sky.g.fill();
    }

  /* lanterns far off: many of them wait above the stage until the camera looks up */
  const back = live(),
    sizes = [0.024, 0.044, 0.078].map((s) => ({
      w: H * s,
      sprs: PAPERS.map((c) => paintFar(H * s, k, c)),
    })),
    far = Array.from(
      { length: Math.round(clamp((W / H) * 62, 60, 150)) },
      () => {
        // Near ones are few; they are larger, quicker and move more as the camera turns.
        const n = Math.random() ** 2.5,
          w = H * (0.01 + 0.058 * n),
          s = sizes.find((q) => q.w >= w) ?? sizes[2];
        return {
          w,
          spr: pick(s.sprs),
          q: w / s.w,
          x: rnd(-0.03, 1.03) * W,
          y: rnd(-0.95, 0.44) * H,
          // How far it has moved down the stage once the camera looks up.
          drop: H * (0.36 + 0.5 * n),
          v: H * (0.014 + 0.07 * n) * rnd(0.8, 1.2),
          a: 0.62 + 0.36 * n,
          ph: rnd(0, TAU),
        };
      },
    ).sort((a, b) => a.w - b.w);

  /* the far shore */
  const LAND = H * 0.27,
    land = slab(SHORE - LAND - H * 0.2, LAND + H * 0.2);
  land.g.translate(0, H * 0.2);
  const lights = paintShore(land.g, W, LAND);

  /* the lake, from the far shore down */
  const DEEP = H - SHORE + 2,
    lake = slab(SHORE, DEEP);
  {
    const c = lake.g;
    c.fillStyle = grad(c, 0, 0, 0, DEEP, [
      [0, "#4d3a82"],
      [0.22, "#34296c"],
      [1, "#191543"],
    ]);
    c.fillRect(0, 0, W, DEEP);
    const dash = (x, y, w, h, color) => {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(x, y, w, h, 0, 0, TAU);
      c.fill();
    };
    for (let i = 0; i < 150; i++) {
      const q = Math.random() ** 1.3;
      dash(
        rnd(0, W),
        q * DEEP,
        H * rnd(0.02, 0.09) * (0.3 + q),
        H * (0.0008 + 0.0018 * q),
        i % 3 ? "rgba(140,112,196,.22)" : "rgba(14,11,44,.35)",
      );
    }
    // Every lamp on the shore again in the water, in short strokes.
    for (const [x, a] of lights) {
      const n = Math.round(5 + a * 9);
      for (let i = 0; i < n; i++) {
        const q = (i + rnd(0.1, 0.9)) / 14;
        dash(
          x * W + rnd(-0.004, 0.004) * H * (1 + i),
          q * DEEP * 0.72,
          H * rnd(0.004, 0.011) * (0.7 + q),
          H * (0.0013 + 0.0016 * q),
          `rgba(255,188,112,${(0.7 - q * 0.66) * a})`,
        );
      }
    }
    c.fillStyle = "rgba(214,170,214,.3)";
    c.fillRect(0, 0, W, H * 0.0022);
  }

  /* the lanterns and the boat, then the numbers */
  const over = live(),
    { g } = over,
    { add, step: fly } = flying(g, H),
    inks = document.createElement("div");
  inks.className = "ln-inks";
  root.append(inks);

  const first = lanterns.findIndex((o) => o.own),
    // One of the couple's units, and where their boat lies.
    UNIT = Math.min(H * 0.00096, (W * 0.78) / 1330),
    LINE = H * 0.925,
    boatX = W * 0.49,
    HELD = 158 * UNIT,
    // The middle of the lantern while its foot rests on their hands.
    heldY = (q) => LINE + (footAt(q) - WATER) * UNIT - (FOOT + LIFT * 0.6) * HELD,
    couple = paintCouple(UNIT, k),
    bodies = new Map();
  const heroes = lanterns.map((o, i) => {
    const w = o.w,
      key = Math.round(w);
    if (!bodies.has(key))
      bodies.set(key, {
        lit: paintLantern(w, k),
        flame: paintFlame(w * 0.055, k),
        halo: paintGlow(w * 1.5, "255,158,96", 0.5),
        band: paintGlow(w * 0.6, "255,246,206", 0.5),
      });
    const box = document.createElement("div");
    box.className = "ln-ink";
    inks.append(box);
    const held = i === first;
    return {
      ...o,
      ...bodies.get(key),
      box,
      card: o.card(box),
      held,
      // Where it is at first: in their hands, or up in the sky, much of it out of sight until
      // the camera looks up.
      hx: held
        ? boatX
        : // Clear of the two and the lantern they lift.
          Math.abs(o.x - boatX) < W * 0.2
          ? boatX + Math.sign(o.x - boatX || 1) * W * 0.2
          : o.x,
      hy: held ? heldY(1) : o.y * 0.5 - H * 0.29,
      s0: held ? HELD / w : rnd(0.42, 0.52),
      // How fast it goes when they all float off.
      leave: held ? 1.3 : rnd(1.15, 1.6),
      ph: rnd(0, TAU),
      spark: 0,
    };
  });

  // No far lantern begins or ends half hidden behind one with a number, where it would look
  // like a part of it.
  const hides = (o, y, x0, y0, w) =>
    Math.abs(x0 - o.x) < w * 0.5 + o.w * 1.3 &&
    Math.abs(y0 - y) < w * 0.72 + o.w * 1.6;
  for (const o of far)
    for (let i = 0; i < 16; i++) {
      const end = o.y + o.drop - (o.v * D) / 1000;
      if (
        !heroes.some(
          (l) =>
            hides(o, end, l.x, l.y, l.w) ||
            hides(o, o.y, l.hx, l.hy, l.w * l.s0),
        )
      )
        break;
      o.x = rnd(-0.03, 1.03) * W;
    }

  let sparks = [];
  const ember = (x, y, w) =>
    sparks.push({
      x,
      y,
      vx: rnd(-0.12, 0.12) * w,
      vy: rnd(0.05, 0.4) * w,
      r: w * rnd(0.004, 0.009),
      age: 0,
      life: rnd(420, 900),
      ph: rnd(0, TAU),
    });

  // One that is up there already: it drifts, still climbing a little, until the end.
  function floating(o, t, cam) {
    const rest = 1 - easeInOut(clamp((t - D * 0.55) / (D * 0.43), 0, 1));
    return {
      q: 1,
      x: o.hx + (o.x - o.hx) * cam + Math.sin(t / 900 + o.ph) * o.w * 0.09 * rest,
      y:
        o.hy +
        (o.y - o.hy) * cam +
        H * 0.05 * rest +
        Math.sin(t / 700 + o.ph * 2) * H * 0.008 * rest,
      s: o.s0 + (1 - o.s0) * cam,
      lean: Math.sin(t / 820 + o.ph) * 0.05 * rest,
      heat: 1,
    };
  }

  // The one they let go of.
  const raised = (t) =>
    easeInOut(clamp((t - lift[0]) / (lift[1] - lift[0]), 0, 1));
  function rising(o, t, cam) {
    const q = clamp((t - go) / (arrive - go), 0, 1),
      // Clear of their hands at once, then gently to a stop.
      e = easeInOut(q) * 0.6 + easeOut(q) * 0.4,
      grow = (1 - o.s0) * easeInOut(q),
      // It climbs ahead of the camera, which then catches up with it.
      ahead =
        Math.max(0, o.y - o.hy + H * 0.12) * 0.4 * Math.sin(Math.PI * q ** 0.62),
      rest = clamp((D - t) / (D * 0.08), 0, 1),
      sway = Math.sin((t - go) / 520) * Math.min(1, q * 5) * (1 - q * 0.8),
      hover = q < 1 ? 0 : Math.sin((t - arrive) / 480) * H * 0.006 * rest,
      hy = heldY(raised(t)) + cam * H * 0.1 * (1 - q);
    return {
      q,
      x: o.hx + (o.x - o.hx) * easeInOut(q) + sway * o.w * 0.1,
      // It grows as it comes nearer, up from its foot.
      y: hy + (o.y - hy) * e - FOOT * o.w * grow * (1 - q) - ahead + hover,
      s: o.s0 + grow,
      lean:
        (Math.sin((t - go) / 520 + 0.7) * 0.06 * (1 - q) * Math.min(1, q * 6) +
          Math.sin((t - go) / 640) * 0.01 * Math.min(1, q * 6)) *
        rest,
      // The paper fills with light as the flame takes hold.
      heat: clamp(0.62 + (0.38 * t) / lift[1], 0, 1),
    };
  }

  // A stroke of light on the water, broken up by the ripples.
  const wave = (x, y, w, h, a, t, ph) => {
    g.globalAlpha = a;
    g.beginPath();
    g.ellipse(x + Math.sin(t / 240 + ph) * w * 0.12, y, w / 2, h / 2, 0, 0, TAU);
    g.fill();
  };

  // How far they have floated off, once their numbers have left them.
  let away = 0;
  function step(t, dt) {
    const s = dt / 1000,
      cam = easeInOut(clamp((t - look[0]) / (look[1] - look[0]), 0, 1)),
      slide = (l, y) => (l.cv.style.transform = `translateY(${y}px)`);
    slide(sky, cam * UP);
    slide(land, cam * SINK);
    slide(lake, cam * SINK);

    /* far lanterns */
    back.begin(t, dt);
    const b = back.g;
    for (const o of far) {
      const y = (o.sy =
        o.y - (o.v * t) / 1000 + cam * o.drop - away * (H * 0.16 + o.w * 5));
      o.sx = o.x + Math.sin(t / 1300 + o.ph) * o.w * 0.5;
      if (y < -H * 0.1 || y > H * 1.1) continue;
      const w = o.q * o.spr.w;
      b.globalAlpha = o.a * (0.92 + 0.08 * Math.sin(t / 160 + o.ph));
      b.drawImage(o.spr.cv, o.sx - w / 2, y - w / 2, w, w);
    }
    b.globalAlpha = 1;

    over.begin(t, dt);
    const now = heroes.map((o) => {
      const p = (o.held ? rising : floating)(o, t, cam),
        flick =
          1 +
          0.05 * Math.sin(t / 47 + o.ph) * Math.sin(t / 83) +
          0.03 * Math.sin(t / 29 + o.ph),
        // The light climbs through the paper and brings out the number.
        climb = clamp((t - show[0]) / (show[1] - show[0]), 0, 1),
        flare = Math.sin(Math.PI * climb);
      if (!o.done && climb >= 0.8) {
        o.done = true;
        for (let i = 0; i < 9; i++) {
          const a = rnd(0, TAU);
          add({
            k: "glint",
            x: o.x + Math.cos(a) * o.w * rnd(0.56, 0.78),
            y: o.y + Math.sin(a) * o.w * rnd(0.68, 0.88),
            s: o.w * rnd(0.025, 0.055),
            a: rnd(0, 1),
            c: pick(["#fffdf4", "#fff1cf"]),
            life: rnd(260, 520),
          });
        }
      }
      p.y -= away * H * o.leave;
      return { o, p, flick, climb, flare };
    });
    // Theirs is the nearest, in front of the others.
    const drawn = [...now].sort((a, b) => a.o.held - b.o.held);

    /* every light again in the water */
    const shore = SHORE + cam * SINK;
    if (shore < H) {
      g.fillStyle = "#ffc68a";
      for (const o of far) {
        if (o.w < H * 0.014 || o.sy > shore || o.sy < -H * 0.1) continue;
        const y = shore + (shore - o.sy) * 0.5 + o.w * 0.3;
        for (let i = 0; i < 3; i++)
          wave(o.sx, y + i * o.w * 0.4, o.w * (0.9 - i * 0.2), H * 0.0035, o.a * (0.5 - i * 0.13), t, o.ph + i * 1.9);
      }
      const { o, p, flick } = now[first];
      for (let i = 0; i < 12; i++) {
        const y = shore + H * (0.02 + 0.034 * i);
        if (y > H) break;
        wave(
          p.x,
          y,
          H * (0.05 + 0.012 * i) * (0.8 + 0.2 * Math.sin(t / 190 + i * 2.3)),
          H * (0.004 + 0.0006 * i),
          0.6 * p.heat * flick * (i % 2 ? 0.6 : 1),
          t,
          o.ph + i * 1.7,
        );
      }
      g.globalAlpha = 1;
    }

    /* the two in their boat, rocking a little */
    const line = LINE + cam * NEAR;
    if (line - 620 * UNIT < H) {
      const { p } = now[first],
        half = 560 * UNIT;
      g.fillStyle = "rgba(20,15,50,.6)";
      g.beginPath();
      g.ellipse(boatX, line + H * 0.012, half * 0.98, H * 0.03, 0, 0, TAU);
      g.fill();
      g.save();
      g.beginPath();
      g.moveTo(-9, -H);
      for (let i = 0; i <= 40; i++)
        g.lineTo((i / 40) * W, line + Math.sin(t / 330 + i * 1.1) * H * 0.0022);
      g.lineTo(W + 9, -H);
      g.clip();
      g.translate(boatX, line + Math.sin(t / 700) * H * 0.002);
      g.rotate(Math.sin(t / 620) * 0.005);
      couple(
        g,
        {
          lift: raised(t),
          free: easeInOut(clamp((t - go - 60) / 720, 0, 1)),
          light: p.heat * (0.15 + 0.85 * Math.exp(-p.q * 3.2)),
        },
        t,
      );
      g.restore();
      for (let i = 0; i < 13; i++) {
        const q = (i - 6) / 6;
        g.fillStyle = i % 3 ? "#ffc68a" : "#a58ad0";
        wave(
          boatX + q * half * 0.92,
          line + H * (0.005 + (i % 4) * 0.012),
          H * (0.12 - 0.05 * Math.abs(q)),
          H * 0.0045,
          (0.62 - 0.36 * Math.abs(q)) * (0.4 + 0.6 * Math.exp(-p.q * 2.5)),
          t,
          i * 2.1,
        );
      }
      g.globalAlpha = 1;
    }

    /* light first, so that no lantern's light lies over its neighbour's paper */
    for (const { o, p, flick, flare } of now) {
      const r = o.w * 1.4 * p.s * (0.95 + 0.05 * flick + 0.12 * flare);
      g.globalAlpha = Math.min(1, 0.4 * p.heat * flick + 0.22 * flare);
      g.drawImage(o.halo.cv, p.x - r, p.y + o.w * p.s * 0.1 - r, r * 2, r * 2);
    }
    g.globalAlpha = 1;

    /* embers from the flame */
    sparks = sparks.filter((q) => (q.age += dt) < q.life);
    for (const q of sparks) {
      q.x += (q.vx + Math.sin(q.age / 90 + q.ph) * 12) * s;
      q.y += q.vy * s;
      g.globalAlpha = 1 - q.age / q.life;
      g.fillStyle = "#ffe0a3";
      g.beginPath();
      g.arc(q.x, q.y, q.r, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;

    for (const { o, p, flick, climb, flare } of drawn) {
      const w = o.w;
      if (o.held && p.q > 0 && p.q < 1 && (o.spark += dt) > 55) {
        o.spark = 0;
        ember(p.x + rnd(-0.1, 0.1) * w * p.s, p.y + FOOT * w * p.s, w * p.s);
      }
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.lean);
      g.scale(p.s, p.s);
      put(g, o.lit, 0, 0);
      // Dim until the flame has taken hold.
      if (p.heat < 1) {
        g.globalAlpha = 0.6 * (1 - p.heat);
        g.fillStyle = "#4a2a52";
        paperPath(g, w);
        g.fill();
        g.globalAlpha = 1;
      }
      if (flare > 0) {
        g.save();
        paperPath(g, w);
        g.clip();
        g.globalAlpha = 0.9 * flare;
        const h = w * 0.7,
          y = (FOOT + (-TOP * 0.8 - FOOT) * climb) * w;
        g.drawImage(o.band.cv, -h, y - h * 0.62, h * 2, h * 1.24);
        g.restore();
      }
      g.translate(0, FOOT * w);
      g.scale(1, 0.9 + 0.5 * (flick - 0.9) + 0.35 * flare);
      put(g, o.flame, 0, 0);
      g.restore();

      /* the number, written on the paper */
      o.box.style.visibility = climb > 0 ? "visible" : "hidden";
      // From its foot upwards, just behind the light.
      const seen = clamp((climb - 0.25) / 0.6, 0, 1) * 150;
      o.card.style.maskImage =
        seen < 150
          ? `linear-gradient(to top,#000 ${seen - 50}%,transparent ${seen}%)`
          : "none";
      o.box.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.lean}rad) scale(${p.s}) translateY(${-0.09 * w}px)`;
    }
    fly(dt);
  }

  // The scene lives on after the draw, while the lanterns rise out of the picture.
  root.floatOff = (ms) => {
    const t0 = performance.now();
    let last = t0;
    const loop = (now) => {
      if (!root.isConnected || now - t0 > ms) return;
      const q = Math.max(0, now - t0) / ms;
      away = q ** 1.7;
      step(D + q * ms, Math.min(50, Math.max(0, now - last)));
      last = now;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };

  return { step };
}
