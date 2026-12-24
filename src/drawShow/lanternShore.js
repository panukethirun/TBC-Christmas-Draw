// The lake of the sky-lantern scene (lanternNight.js): a violet dusk with clouds and a band of
// stars, a lit town on a hill to the left, a summer house in flowers to the right, water
// between them, and blossom near to us at the corners. Painted once, in flat shapes.
//
// Everything keeps to the edge it belongs to, whatever the width of the stage. u: stage pixels
// to a unit, 941 of which make the height of the stage.
import { blossom, fill, leaf, LILAC, line, PINK, ribbon, ROSE, through } from "./lanternKit.js";
import { pick, rnd, sheet, TAU } from "./paintKit.js";

const grad = (g, y0, y1, stops) => {
  const q = g.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([o, c]) => q.addColorStop(o, c));
  return q;
};
const dot = (g, x, y, rx, ry = rx, a = 0) => {
  g.beginPath();
  g.ellipse(x, y, rx, ry, a, 0, TAU);
  g.fill();
};
const glow = (g, x, y, r, rgb, a) => {
  const q = g.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, `rgba(${rgb},${a})`);
  q.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = q;
  g.fillRect(x - r, y - r, r * 2, r * 2);
};

/* ---------- the sky ---------- */

// A bank of cloud along a line: round heads above, a flat foot, lit from below by the last of
// the day. tones: from the shaded top to the lit edge.
function cloud(g, pts, r, tones) {
  const s = through(pts, 9);
  tones.forEach((c, i) => {
    g.fillStyle = c;
    g.beginPath();
    s.forEach(([x, y], j) => {
      const q = j / (s.length - 1),
        a = r * (0.3 + 0.7 * Math.sin(Math.PI * (0.12 + q * 0.84))) * (0.62 + 0.38 * Math.sin(j * 0.83 + pts[0][1])) * (1 - i * 0.2),
        Y = y + i * r * 0.34;
      g.moveTo(x + a * 1.5, Y);
      g.ellipse(x, Y, a * 1.5, a * 0.8, 0, 0, TAU);
    });
    g.fill();
  });
}

/** The sky, w x h, with the horizon at its foot. */
export function paintSky(g, w, h, u) {
  g.fillStyle = grad(g, 0, h, [
    [0, "#191449"],
    [0.36, "#2a2068"],
    [0.6, "#46307f"],
    [0.78, "#6d4295"],
    [0.9, "#9c5a9f"],
    [0.97, "#cf7d9f"],
    [1, "#d98a9c"],
  ]);
  g.fillRect(0, 0, w, h);
  // A band of stars from the top right.
  g.save();
  g.translate(w * 0.72, h * 0.2);
  g.rotate(-0.72);
  for (const [x, r, a] of [[-420, 200, 0.34], [-200, 190, 0.42], [20, 210, 0.5], [230, 190, 0.46], [440, 210, 0.36]]) {
    g.save();
    g.scale(1, 0.42);
    glow(g, x * u, 0, r * u, "196,120,214", a);
    g.restore();
  }
  for (let i = 0; i < 640; i++) {
    const a = Math.random() ** 2.4;
    g.fillStyle = `rgba(255,${Math.round(rnd(206, 244))},${Math.round(rnd(206, 240))},${0.2 + a * 0.7})`;
    dot(g, rnd(-640, 640) * u, (Math.random() + Math.random() + Math.random() - 1.5) * 92 * u, (0.6 + a * 1.5) * u);
  }
  g.restore();
  for (let i = 0; i < 260; i++) {
    const a = Math.random() ** 2.6;
    g.fillStyle = `rgba(255,240,228,${0.2 + a * 0.65})`;
    dot(g, rnd(0, w), rnd(0, 0.82) * h, (0.7 + a * 1.4) * u);
  }
  // Clouds that rise towards both sides and leave the middle open.
  const L = (x, y) => [x * u, h - y * u],
    R = (x, y) => [w - x * u, h - y * u];
  const far = ["#5d3a8c", "#7d4899"],
    near = ["#6b4297", "#8a50a0", "#b0699f"];
  for (const [at, m] of [
    [L, 1],
    [R, 1.08],
  ]) {
    cloud(g, [at(-40, 700), at(90, 650 * m), at(210, 590), at(330, 510)], 62 * u, far);
    cloud(g, [at(-40, 430 * m), at(120, 372 * m), at(250, 306), at(370, 244)], 68 * u, near);
    cloud(g, [at(330, 208), at(470, 168), at(600, 138), at(700, 120)], 24 * u, near);
  }
  // Long low ones over the hills.
  for (const [x, y, l, c] of [
    [0.42, 96, 250, "rgba(246,158,150,.42)"],
    [0.56, 72, 300, "rgba(250,176,150,.4)"],
    [0.36, 58, 220, "rgba(250,170,156,.36)"],
    [0.62, 118, 190, "rgba(222,128,162,.4)"],
  ]) {
    g.fillStyle = c;
    dot(g, x * w, h - y * u, l * u, 5.5 * u);
    dot(g, x * w + l * 0.35 * u, h - (y + 8) * u, l * 0.5 * u, 4 * u);
  }
}

/* ---------- the far shore ---------- */

const NIGHT = { wall: "#a7738b", side: "#83587c", roof: "#7c3f5e", stone: "#8e6c8f" };

function house(g, x, y, s) {
  const w = s * rnd(1, 1.35),
    h = s * rnd(0.72, 0.95);
  g.fillStyle = NIGHT.wall;
  g.fillRect(x - w / 2, y - h, w, h);
  g.fillStyle = NIGHT.side;
  g.fillRect(x + w * 0.2, y - h, w * 0.3, h);
  g.fillStyle = NIGHT.roof;
  g.beginPath();
  g.moveTo(x - w * 0.6, y - h);
  g.lineTo(x - w * 0.36, y - h - s * 0.34);
  g.lineTo(x + w * 0.36, y - h - s * 0.34);
  g.lineTo(x + w * 0.6, y - h);
  g.fill();
  g.fillStyle = "#ffd487";
  for (const q of [-0.3, 0, 0.31]) g.fillRect(x + q * w - s * 0.065, y - h * 0.72, s * 0.13, s * 0.24);
  g.fillStyle = "rgba(255,196,120,.32)";
  g.fillRect(x - w / 2, y - h * 0.2, w, h * 0.2);
}

const cypress = (g, x, y, h, c) => {
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(x, y - h);
  g.bezierCurveTo(x + h * 0.17, y - h * 0.5, x + h * 0.16, y - h * 0.1, x, y);
  g.bezierCurveTo(x - h * 0.16, y - h * 0.1, x - h * 0.17, y - h * 0.5, x, y - h);
  g.fill();
};

function castle(g, x, y, s) {
  const tower = (a, w, h, cap) => {
    const X = x + a * s;
    g.fillStyle = NIGHT.wall;
    g.fillRect(X - w * s, y - h * s, w * 2 * s, h * s);
    g.fillStyle = NIGHT.side;
    g.fillRect(X + w * 0.3 * s, y - h * s, w * 0.7 * s, h * s);
    g.fillStyle = "#4f3568";
    g.beginPath();
    g.moveTo(X - w * 1.35 * s, y - h * s);
    g.lineTo(X, y - (h + cap) * s);
    g.lineTo(X + w * 1.35 * s, y - h * s);
    g.fill();
    g.fillStyle = "#ffd487";
    for (let q = h - 0.12; q > 0.14; q -= 0.17) g.fillRect(X - 0.018 * s, y - q * s, 0.036 * s, 0.075 * s);
  };
  tower(-0.36, 0.07, 0.36, 0.22);
  tower(0.38, 0.07, 0.4, 0.22);
  tower(0.16, 0.07, 0.62, 0.26);
  tower(-0.14, 0.08, 0.56, 0.26);
  tower(0.02, 0.09, 0.8, 0.38);
  g.fillStyle = NIGHT.wall;
  g.fillRect(x - 0.44 * s, y - 0.24 * s, 0.9 * s, 0.26 * s);
  g.fillStyle = "#ffd487";
  for (let i = 0; i < 6; i++) g.fillRect(x + (-0.36 + i * 0.145) * s, y - 0.17 * s, 0.05 * s, 0.1 * s);
}

// The town on its hill, from the left edge; the shore is at y = 0.
function town(g) {
  fill(g, "#3c2c66", "M-20,0L-20,-170C40,-190 110,-220 170,-236C210,-248 262,-252 296,-232C330,-206 350,-160 392,-116C430,-76 470,-40 540,0Z");
  for (let i = 0; i < 46; i++) {
    const x = rnd(-10, 440),
      top = x < 200 ? 170 + x * 0.36 : 242 - (x - 200) * 0.72;
    cypress(g, x, -rnd(0.1, 0.98) * top, rnd(26, 52), pick(["#2b2454", "#33295c", "#3a3064"]));
  }
  castle(g, 262, -224, 84);
  // Rows of houses down the slope, the nearest last.
  for (const [y, a, b, n, s] of [
    [-184, 90, 330, 4, 32],
    [-152, 10, 336, 5, 38],
    [-104, 40, 392, 6, 42],
    [-58, -10, 440, 7, 46],
  ])
    for (let i = 0; i < n; i++) house(g, a + ((i + rnd(0.15, 0.85)) / n) * (b - a), y + rnd(-9, 9), s);
  for (let i = 0; i < 16; i++) cypress(g, rnd(0, 470), rnd(-30, -6), rnd(24, 46), "#2b2454");
  // A bridge along the water, lit under its arches.
  g.fillStyle = NIGHT.stone;
  g.beginPath();
  g.moveTo(60, 2);
  g.lineTo(60, -44);
  g.quadraticCurveTo(250, -74, 450, -40);
  g.lineTo(450, 2);
  for (const [x, r] of [[142, 26], [244, 34], [350, 27]]) {
    g.moveTo(x - r, 2);
    g.lineTo(x - r, -8);
    g.arc(x, -8, r, Math.PI, 0);
    g.lineTo(x + r, 2);
  }
  g.fill("evenodd");
  for (const [x, r] of [[142, 26], [244, 34], [350, 27]]) glow(g, x, -8, r, "255,196,110", 0.9);
  line(g, "#b58ca6", 4, "M60,-44Q250,-74 450,-40");
  g.fillStyle = "#ffe0a0";
  for (let i = 0; i < 12; i++) dot(g, 76 + i * 33, -48 - Math.sin((i / 11) * Math.PI) * 13, 2.8);
  // Flowers on the bank.
  for (let i = 0; i < 26; i++) bloom(g, rnd(-10, 110), rnd(-22, 2), rnd(6, 10));
}

// Small flowers in the dusk, each in one tone with a pale heart.
const DUSK = ["#8f6bb8", "#a67fcb", "#b98ad0", "#c779a6", "#d98db0", "#a85f95"].map((c) => [c, c, "#f3c9da"]);
const bloom = (g, x, y, r) =>
  blossom(g, x, y, r, rnd(0, TAU), pick(DUSK));
// A round bush of flowers.
function bush(g, x, y, w, h) {
  g.fillStyle = "#3f3a5c";
  dot(g, x, y - h * 0.45, w * 0.54, h * 0.56);
  for (let i = 0; i < w * 0.62; i++) {
    const a = rnd(0, TAU),
      q = Math.sqrt(Math.random());
    bloom(g, x + Math.cos(a) * w * 0.52 * q, y - h * 0.45 + Math.sin(a) * h * 0.52 * q, rnd(6.5, 11));
  }
}

function lampAt(g, x, y, s) {
  glow(g, x, y, s * 3.2, "255,196,110", 0.5);
  g.fillStyle = "#6f4038";
  g.fillRect(x - s * 0.62, y - s, s * 1.24, s * 2);
  g.fillStyle = "#ffe2a0";
  g.fillRect(x - s * 0.42, y - s * 0.7, s * 0.84, s * 1.4);
}

// The summer house among the flowers; 0, 0 is the right edge of the stage at the shore.
function garden(g) {
  fill(g, "#3c2c66", "M-480,0C-400,-40 -330,-90 -270,-150C-200,-220 -110,-330 -40,-380L30,-400L30,20L-480,20Z");
  for (let i = 0; i < 24; i++) {
    const x = rnd(-420, -190);
    cypress(g, x, -rnd(0.1, 0.9) * (420 + x) * 0.8, rnd(48, 104), pick(["#2b2454", "#33295c"]));
  }
  for (const [x, y, w, h] of [[-20, -290, 150, 130], [-70, -330, 90, 80], [0, -180, 90, 130]]) bush(g, x, y, w, h);
  // Steps, floor, and the light inside.
  const X = -152;
  glow(g, X, -170, 190, "255,180,120", 0.5);
  g.fillStyle = "#c39aa8";
  for (let i = 0; i < 5; i++) {
    g.fillStyle = i % 2 ? "#c79fa8" : "#a67f98";
    g.fillRect(X - 92 - i * 13, -64 + i * 13, 150 + i * 13, 13);
  }
  g.fillStyle = "#d9b3ac";
  g.fillRect(X - 108, -76, 216, 14);
  fill(g, "#a8658a", `M${X - 86},-76L${X - 86},-250L${X + 86},-250L${X + 86},-76Z`);
  glow(g, X, -170, 100, "255,196,130", 0.75);
  // Pillars, the far ones first.
  for (const [x, w, c, d] of [[-44, 13, "#b98d98", "#98708c"], [44, 13, "#b98d98", "#98708c"], [-92, 19, "#ecccb8", "#c59aa0"], [92, 19, "#ecccb8", "#c59aa0"]]) {
    g.fillStyle = c;
    g.fillRect(X + x - w / 2, -256, w, 182);
    g.fillStyle = d;
    g.fillRect(X + x + w * 0.14, -256, w * 0.36, 182);
    g.fillStyle = c;
    g.fillRect(X + x - w * 0.8, -262, w * 1.6, 9);
    g.fillRect(X + x - w * 0.8, -84, w * 1.6, 10);
  }
  // The dome, open between its ribs.
  fill(g, "rgba(116,74,140,.55)", `M${X - 112},-276C${X - 104},-346 ${X - 50},-376 ${X},-378C${X + 50},-376 ${X + 104},-346 ${X + 112},-276Z`);
  g.strokeStyle = "#ecccb8";
  g.lineWidth = 5;
  g.beginPath();
  for (const q of [-1, -0.62, -0.22, 0.22, 0.62, 1]) {
    g.moveTo(X + 112 * q, -276);
    g.bezierCurveTo(X + 104 * q, -346, X + 50 * q, -374, X, -378);
  }
  g.stroke();
  g.fillStyle = "#ecccb8";
  g.fillRect(X - 118, -284, 236, 22);
  g.fillStyle = "#c59aa0";
  g.fillRect(X - 118, -268, 236, 6);
  dot(g, X, -384, 7, 10);
  // Cloth tied back to the pillars.
  for (const m of [-1, 1]) {
    const x = (v) => X + v * m;
    fill(g, "#e0a0b4", `M${x(0)},-262C${x(-10)},-222 ${x(-58)},-200 ${x(-96)},-204L${x(-92)},-262Z`);
    fill(g, "#c98099", `M${x(0)},-262C${x(-20)},-236 ${x(-60)},-220 ${x(-94)},-222L${x(-92)},-262Z`);
    fill(g, "#e0a0b4", `M${x(-104)},-212C${x(-90)},-180 ${x(-94)},-130 ${x(-112)},-92C${x(-120)},-96 ${x(-116)},-150 ${x(-108)},-212Z`);
  }
  lampAt(g, X - 62, -222, 9);
  lampAt(g, X + 62, -222, 9);
  lampAt(g, X, -196, 9);
  // Flowers over the cornice, down the pillars and round the steps.
  for (let i = 0; i < 70; i++) {
    const q = rnd(-1, 1);
    bloom(g, X + q * 124, -276 + rnd(-11, 11) - (1 - q * q) * 4, rnd(7, 12));
  }
  for (const m of [-1, 1])
    for (let i = 0; i < 22; i++) bloom(g, X + m * (112 + rnd(-12, 14)), -270 + i * 4.6 + rnd(-8, 8), rnd(6, 11));
  for (let i = 0; i < 18; i++) bloom(g, X - 112 + i * 3.4, -290 - i * 2.8 + rnd(-6, 6), rnd(6, 10));
  for (const [x, y, w, h] of [[-300, -2, 130, 84], [-392, 0, 90, 46], [-20, -4, 150, 130], [-60, -100, 60, 70], [-246, -56, 70, 60]]) bush(g, x, y, w, h);
  lampAt(g, -268, -22, 10);
  lampAt(g, -66, -34, 10);
  lampAt(g, -340, -8, 8);
}

/** Mountains, town and garden on a sheet w wide; the shore is at y = 0, which the caller sets.
    Lists where the lights stand, [x, how bright], for the water to repeat. */
export function paintShore(g, w, u) {
  const W = w / u;
  g.save();
  g.scale(u, u);
  g.lineCap = g.lineJoin = "round";
  const range = (c, pts) => {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(-20, 6);
    through(pts.map(([x, y]) => [x * W, -y]), 5).forEach(([x, y]) => g.lineTo(x, y));
    g.lineTo(W + 20, 6);
    g.fill();
  };
  range("#694a92", [[-0.02, 170], [0.14, 190], [0.24, 166], [0.36, 116], [0.46, 90], [0.52, 74], [0.6, 104], [0.7, 146], [0.8, 150], [1.02, 210]]);
  range("#523a80", [[-0.02, 130], [0.2, 150], [0.3, 108], [0.4, 84], [0.5, 42], [0.56, 52], [0.64, 92], [0.76, 120], [1.02, 150]]);
  range("#443070", [[-0.02, 90], [0.24, 92], [0.36, 54], [0.47, 22], [0.55, 26], [0.66, 66], [0.8, 86], [1.02, 90]]);
  // Mist over the water, and lamps of far villages.
  g.fillStyle = "rgba(214,140,176,.26)";
  dot(g, W * 0.5, -10, W * 0.26, 15);
  const lights = [];
  for (let i = 0; i < 34; i++) {
    const x = i % 2 ? rnd(0.3, 0.47) : rnd(0.57, 0.74),
      m = Math.abs(x - 0.52);
    g.fillStyle = "#ffcf8a";
    dot(g, x * W, -rnd(4, 14 + m * 240), rnd(1.2, 2.6));
    if (i % 5 === 0) lights.push([x, 0.55]);
  }
  town(g);
  g.save();
  g.translate(W, 0);
  garden(g);
  g.restore();
  g.restore();
  for (const x of [52, 142, 142, 196, 244, 244, 300, 350, 350, 418]) lights.push([x / W, 0.9]);
  for (const x of [340, 268, 268, 214, 160, 148, 90, 66]) lights.push([1 - x / W, 0.95]);
  return lights;
}

/** The lake, w x h, its far shore at the top, with every light again in short strokes. */
export function paintLake(g, w, h, u, lights) {
  g.fillStyle = grad(g, 0, h, [
    [0, "#8a5a9c"],
    [0.1, "#5f468f"],
    [0.4, "#3c3278"],
    [1, "#241d55"],
  ]);
  g.fillRect(0, 0, w, h);
  const dash = (x, y, a, b, c) => {
    g.fillStyle = c;
    dot(g, x, y, a, b);
  };
  for (let i = 0; i < 260; i++) {
    const q = Math.random() ** 1.3;
    dash(rnd(0, w), q * h, u * rnd(20, 90) * (0.3 + q), u * (0.8 + 1.8 * q), pick(["rgba(150,112,190,.26)", "rgba(190,120,176,.2)", "rgba(24,18,62,.34)"]));
  }
  for (const [x, a] of lights) {
    const n = Math.round(6 + a * 13);
    for (let i = 0; i < n; i++) {
      const q = (i + rnd(0.1, 0.9)) / 19;
      dash(
        x * w + rnd(-5, 5) * u * (1 + i * 0.1),
        q * h * 0.7,
        u * rnd(6, 17) * (0.7 + q),
        u * (1.4 + 1.8 * q),
        `rgba(255,${190 - Math.round(q * 40)},118,${(0.72 - q * 0.6) * a})`,
      );
    }
  }
  g.fillStyle = "rgba(255,196,190,.34)";
  g.fillRect(0, 0, w, 1.8 * u);
}

/* ---------- close to us ---------- */

/** A water lily, r wide, painted with its own light. */
export function paintLily(r, k) {
  const s = sheet(r * 4, r * 2.2, k),
    { g } = s;
  s.ox = r * 2;
  s.oy = r * 1.3;
  g.translate(s.ox, s.oy);
  glow(g, 0, -r * 0.1, r * 1.2, "255,170,170", 0.4);
  g.fillStyle = "#3d5a55";
  dot(g, -r * 0.7, r * 0.42, r * 0.95, r * 0.2);
  dot(g, r * 0.8, r * 0.36, r * 0.9, r * 0.19);
  g.fillStyle = "#5f7a5c";
  dot(g, -r * 0.7, r * 0.38, r * 0.86, r * 0.15);
  dot(g, r * 0.8, r * 0.32, r * 0.82, r * 0.14);
  const petal = (a, l, w, c) => {
    g.save();
    g.translate(0, r * 0.34);
    g.rotate(a);
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(w, -l * 0.5, 0, -l);
    g.quadraticCurveTo(-w, -l * 0.5, 0, 0);
    g.fill();
    g.restore();
  };
  for (const a of [-1.25, 1.25, -0.8, 0.8, -0.4, 0.4, 0]) petal(a, r * 0.94, r * 0.34, "#d9688f");
  for (const a of [-1.05, 1.05, -0.58, 0.58]) petal(a, r * 0.8, r * 0.3, "#f093ab");
  for (const a of [-0.26, 0.26]) petal(a, r * 0.72, r * 0.28, "#fbc0c4");
  g.fillStyle = "#ffe2a4";
  dot(g, 0, r * 0.16, r * 0.14, r * 0.1);
  return s;
}

/** Wisteria hanging in from the top left corner. */
export function paintWisteria(u, k) {
  const s = sheet(470 * u, 350 * u, k),
    { g } = s;
  s.ox = s.oy = 0;
  g.scale(u, u);
  g.lineCap = g.lineJoin = "round";
  const bough = (pts, w, c) => fill(g, c, ribbon(pts, w));
  bough([[-20, 220], [30, 150], [100, 96], [180, 62], [280, 20], [330, -20]], [54, 44, 36, 28, 20, 12], "#5a3238");
  bough([[-20, 206], [30, 138], [100, 86], [180, 54], [280, 12]], [14, 12, 10, 7, 3], "#8c5546");
  bough([[60, 122], [110, 130], [160, 160]], [16, 10, 5], "#5a3238");
  const leaves = (list) =>
    list.forEach(([x, y, l, a], i) => {
      g.fillStyle = ["#6f6f45", "#4e5842", "#8d8248"][i % 3];
      leaf(g, x, y, l, a);
    });
  leaves([[110, 96, 60, 1.5], [130, 90, 58, 0.9], [300, 14, 70, 1.4], [322, 0, 66, 0.9], [420, -10, 64, 1.3], [440, -6, 54, 0.6], [30, 210, 56, 1.4], [10, 230, 60, 1.9], [160, 156, 48, 0.4], [150, 160, 50, 1.3], [212, 50, 54, 1.7], [380, -8, 50, 1.9]]);
  // Hanging clusters, wide at the top and thinning to buds.
  const tones = ["#8e63b4", "#a57ac8", "#bd93d9", "#d2a6e0", "#e3b3dc"],
    cluster = (x, y, l, w, lean) => {
      const n = Math.round(l / 2.6);
      for (let i = n; i >= 0; i--) {
        const q = i / n,
          m = w * (1 - q) ** 0.8 * (0.82 + 0.18 * Math.sin(i * 0.5)),
          side = rnd(-0.5, 0.5),
          X = x + lean * q * q * l + side * m,
          a = 4.2 + 6.4 * (1 - q);
        // Lit from the right, darker on the left and behind.
        const c = Math.floor(Math.min(4.99, Math.max(0, 2.2 + side * 3 + rnd(-1.2, 1.4))));
        g.fillStyle = tones[c];
        dot(g, X, y + q * l, a * 0.95, a * 1.15, side);
        g.fillStyle = tones[Math.min(4, c + 1)];
        dot(g, X + a * 0.35, y + q * l - a * 0.3, a * 0.55, a * 0.7, side);
      }
    };
  for (const c of [[56, 60, 250, 70, 0.02], [14, 0, 180, 74, 0], [128, 10, 120, 58, 0.02], [254, 8, 180, 60, 0.02], [206, -10, 120, 54, 0], [378, -20, 150, 54, 0], [96, -10, 120, 66, 0]]) cluster(...c);
  return s;
}

/** Blossom at a lower corner, out of focus; side: -1 for the left one, 1 for the right. */
export function paintNear(u, k, side) {
  const w = 320,
    h = 370,
    s = sheet(w * u, h * u, k),
    { g } = s;
  s.ox = s.oy = 0;
  g.filter = `blur(${2.6 * u * k}px)`;
  g.scale(u, u);
  if (side > 0) {
    g.translate(w, 0);
    g.scale(-1, 1);
  }
  [[20, 210, 90, -0.7], [60, 250, 80, -1.2], [120, 300, 90, -0.4], [40, 120, 60, -1.3], [90, 230, 70, 0.1], [170, 320, 70, -0.6], [0, 100, 64, -0.5]].forEach(([x, y, l, a], i) => {
    g.fillStyle = ["#5d6242", "#74703f", "#454f45"][i % 3];
    leaf(g, x, y, l, a);
  });
  for (const [x, y, r, a, c] of [[36, 142, 50, 0.2, PINK], [2, 206, 46, 0.7, ROSE], [84, 176, 22, 0.4, ROSE], [128, 262, 62, 0.5, PINK], [30, 290, 56, 0, PINK], [196, 322, 48, 0.9, PINK], [92, 336, 50, 0.3, LILAC], [258, 356, 30, 0, ROSE]])
    blossom(g, x, y, r, a, c);
  return s;
}
