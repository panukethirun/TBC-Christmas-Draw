// The land of the grand fireworks: far snowy mountains, the wooded shore of the lake with a
// village and its church, and the people watching on the near bank. Painted once, in code:
// how much light a spot throws back goes into red, light of its own into blue, so the shader
// can light it all by the fireworks (grandFireworksSky.js).
import { sheet, TAU } from "../paintKit.js";
import { poly } from "./kit.js";

/** The same numbers every time, so the land does not change between draws. */
function dice(seed) {
  return (a = 1, b) => {
    seed = (seed * 16807) % 2147483647;
    const q = seed / 2147483647;
    return b === undefined ? q * a : a + q * (b - a);
  };
}
const back = (v) => `rgb(${Math.round(v * 255)},0,0)`;
const OWN = "rgb(20,0,255)";

function mountain(g, die, x, foot, w, h) {
  const top = foot - h,
    side = (m) => {
      // Down one side in uneven steps.
      const out = [];
      for (let i = 1; i <= 7; i++) {
        const q = i / 7;
        out.push([
          x + m * w * 0.5 * (q + (i < 7 ? die(-0.05, 0.05) : 0)),
          top + h * (q ** 0.86 + (i < 7 ? die(-0.035, 0.035) : 0)),
        ]);
      }
      return out;
    },
    L = side(-1),
    R = side(1),
    ridge = [];
  for (let i = 1; i <= 6; i++)
    ridge.push([x + w * die(-0.05, 0.09) * (i / 3), top + (h * i) / 6]);
  g.fillStyle = back(0.34);
  poly(g, [[x, top], ...R, ...L.reverse()]);
  g.fill();
  L.reverse();
  // The side turned to us, brighter.
  g.fillStyle = back(0.7);
  poly(g, [[x, top], ...ridge, [x - w * 0.5, foot], ...[...L].reverse()]);
  g.fill();
  // Gullies: rock showing through the snow, more of it lower down.
  for (let i = 0; i < 34; i++) {
    const q = die(0.12, 1),
      m = die(-1, 1),
      X = x + m * w * 0.47 * q,
      Y = top + h * q ** 0.9,
      l = h * die(0.05, 0.17),
      lean = m * w * 0.03 + die(-3, 3);
    g.fillStyle = back(m < 0 ? die(0.12, 0.42) : die(0.06, 0.2));
    poly(g, [
      [X, Y],
      [X + lean + l * 0.12, Y + l * 0.6],
      [X + lean * 1.7, Y + l],
      [X + lean - l * 0.1, Y + l * 0.55],
    ]);
    g.fill();
  }
  for (let i = 0; i < 12; i++) {
    const q = die(0.05, 0.6),
      X = x - w * 0.42 * q * die(0.1, 1),
      Y = top + h * q ** 0.9,
      l = h * die(0.06, 0.2);
    g.fillStyle = back(die(0.8, 1));
    poly(g, [[X, Y], [X - l * 0.16, Y + l * 0.7], [X - l * 0.32, Y + l], [X - l * 0.06, Y + l * 0.6]]);
    g.fill();
  }
}

/** 2048 x 512: its lower edge lies on the far side of the water. */
function mountains() {
  const s = sheet(2048, 512, 1),
    die = dice(91);
  for (const [n, lo, hi] of [[13, 0.5, 0.78], [11, 0.32, 0.52]])
    for (let i = 0; i < n; i++) {
      const x = ((i + die(0.2, 0.8)) / n) * 2048,
        // Lower in the middle, where the shells open.
        q = Math.abs(x / 1024 - 1),
        h = 512 * die(lo, hi) * (0.62 + 0.62 * q);
      mountain(s.g, die, x, 512, h * die(1.5, 2.1), h);
    }
  return s.cv;
}

function firs(g, die, x, y, h, v = 0.16) {
  g.fillStyle = back(v);
  for (let i = 0; i < 5; i++) {
    const w = h * (0.13 + i * 0.05),
      Y = y - h + (h * 0.17 * i) / 1;
    poly(g, [[x, Y], [x + w, Y + h * 0.31], [x - w, Y + h * 0.31]]);
    g.fill();
    // Snow on one side of every branch.
    g.fillStyle = back(v * 3.4);
    poly(g, [[x, Y], [x - w, Y + h * 0.31], [x - w * 0.35, Y + h * 0.22], [x - w * 0.1, Y + h * 0.1]]);
    g.fill();
    g.fillStyle = back(v);
  }
}
function house(g, x, y, w, h, tall = 0.7) {
  g.fillStyle = back(0.16);
  g.fillRect(x - w / 2, y - h, w, h);
  g.fillStyle = back(0.75);
  poly(g, [[x - w * 0.64, y - h * 0.94], [x, y - h - w * tall], [x + w * 0.64, y - h * 0.94]]);
  g.fill();
  g.fillStyle = OWN;
  for (const m of [-0.24, 0.24]) g.fillRect(x + m * w - w * 0.09, y - h * 0.68, w * 0.18, h * 0.36);
}

/** 2048 x 200: woods, and the village with its church. */
function shore() {
  const s = sheet(2048, 200, 1),
    { g } = s,
    die = dice(37);
  const hill = (x) => 26 + 34 * Math.abs(x / 1024 - 1) ** 1.4 + 9 * Math.sin(x / 90) + 6 * Math.sin(x / 41);
  g.fillStyle = back(0.42);
  g.beginPath();
  g.moveTo(0, 200);
  for (let x = 0; x <= 2048; x += 8) g.lineTo(x, 200 - hill(x));
  g.lineTo(2048, 200);
  g.fill();
  for (let i = 0; i < 260; i++) {
    const x = die(2048);
    if (x > 560 && x < 800) continue;
    firs(g, die, x, 200 - hill(x) * die(0.1, 0.95), die(20, 58), die(0.08, 0.17));
  }
  for (const [x, w, y] of [[575, 26, 20], [606, 22, 9], [640, 27, 24], [716, 24, 22], [748, 28, 10], [783, 22, 21], [1330, 24, 12], [1362, 20, 18], [1392, 25, 9], [1655, 22, 14]])
    house(g, x, 200 - y, w, w * 0.62);
  // The church, with a cross on its spire.
  house(g, 690, 184, 34, 27, 0.6);
  g.fillStyle = back(0.2);
  g.fillRect(664, 140, 15, 44);
  g.fillStyle = back(0.85);
  poly(g, [[661, 141], [671.5, 101], [682, 141]]);
  g.fill();
  g.fillStyle = OWN;
  g.fillRect(669, 150, 5, 10);
  g.fillRect(670.6, 89, 1.9, 13);
  g.fillRect(667.6, 92.5, 8, 1.9);
  return s.cv;
}

/** One who watches, seen from behind; feet at x, y, h tall. */
function person(g, die, x, y, h, up) {
  const w = h * 0.2,
    lean = die(-0.03, 0.03) * h;
  g.beginPath();
  g.ellipse(x + lean, y - h * 0.88, h * 0.1, h * 0.12, 0, 0, TAU);
  g.fill();
  if (die() < 0.4) {
    g.beginPath();
    g.arc(x + lean, y - h * 1.02, h * 0.04, 0, TAU); // a woollen hat
    g.fill();
  }
  g.beginPath();
  g.moveTo(x - w * 0.55 + lean, y - h * 0.74);
  g.quadraticCurveTo(x + lean, y - h * 0.84, x + w * 0.55 + lean, y - h * 0.74);
  g.lineTo(x + w * 0.85, y - h * 0.3);
  g.lineTo(x + w * 0.5, y);
  g.lineTo(x - w * 0.5, y);
  g.lineTo(x - w * 0.85, y - h * 0.3);
  g.fill();
  if (up) {
    g.lineWidth = h * 0.085;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x + up * w * 0.5, y - h * 0.7);
    g.lineTo(x + up * w * 1.3, y - h * 0.86);
    g.lineTo(x + up * w * 1.5, y - h * 1.12);
    g.stroke();
  }
}
/** 2048 x 300: the near bank, snow and firs, and everyone who came to see. */
function bank() {
  const s = sheet(2048, 300, 1),
    { g } = s,
    die = dice(5),
    ground = (x) => 58 + 46 * Math.abs(x / 1024 - 1) ** 2 + 7 * Math.sin(x / 130);
  for (const [x, h] of [[40, 285], [130, 210], [215, 168], [1840, 176], [1925, 226], [2015, 290]])
    firs(g, die, x, 300 - 40, h, 0.05);
  g.fillStyle = back(0.2);
  g.beginPath();
  g.moveTo(0, 300);
  for (let x = 0; x <= 2048; x += 8) g.lineTo(x, 300 - ground(x));
  g.lineTo(2048, 300);
  g.fill();
  // Its edge catches the light.
  g.strokeStyle = back(0.95);
  g.lineWidth = 2.5;
  g.beginPath();
  for (let x = 0; x <= 2048; x += 8) g.lineTo(x, 300 - ground(x));
  g.stroke();
  g.fillStyle = g.strokeStyle = back(0.02);
  let x = 300;
  while (x < 1760) {
    // Families and friends, close together.
    const n = 1 + Math.floor(die(4));
    for (let i = 0; i < n; i++) {
      const h = die() < 0.3 ? die(30, 40) : die(50, 62);
      person(g, die, x, 300 - ground(x) + die(6, 20), h, die() < 0.16 ? (die() < 0.5 ? -1 : 1) : 0);
      x += die(17, 25);
    }
    x += die(22, 74);
  }
  return s.cv;
}
/** Stars of the night, and in the lower half nothing. */
function night() {
  const s = sheet(1024, 512, 1),
    die = dice(777);
  for (let i = 0; i < 620; i++) {
    const v = die() ** 3;
    s.g.fillStyle = `rgba(255,255,255,${0.12 + 0.85 * v})`;
    s.g.fillRect(die(1024), die(512), 0.8 + v * 1.3, 0.8 + v * 1.3);
  }
  return s.cv;
}

let all;
export const land = () =>
  (all ??= { mountains: mountains(), shore: shore(), bank: bank(), night: night() });
