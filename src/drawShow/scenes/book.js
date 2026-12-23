// The storybook of the first Christmas: a leather cover with brass corners opens, and the
// pages turn, bending as they go. They tell the Nativity in order, from the angel's news to
// the wise men's gifts; the last spread has the winner's number.
import { berry, clamp, easeInOut, put, rnd, TAU } from "../paintKit.js";
import {
  box,
  BRASS,
  disc,
  easeBack,
  grain,
  INK,
  layer,
  lin,
  number,
  pic,
  play,
  poly,
  putAt,
  rad,
  smooth,
  span,
} from "./kit.js";
import { fonts, paper, twig } from "./paperArt.js";

const THAI = '"Noto Sans Thai", sans-serif';
const SCRIPT = '"Dancing Script", cursive';
const BORN = "พระผู้ช่วยให้รอดบังเกิดแล้ว";
const JOY = "ขอแสดงความยินดีกับ";

/* ===== The pictures: 100 wide, 84 high ===== */
const SKIN = "#dcae88";
/** A colour lightened (f > 0) or darkened. */
const tone = (hex, f) => {
  const n = parseInt(hex.slice(1), 16),
    ch = (v) => Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f));
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
};
const cloth = (g, x0, x1, col) =>
  lin(g, x0, 0, x1, 0, [
    [0, tone(col, 0.28)],
    [0.45, col],
    [1, tone(col, -0.42)],
  ]);
function line(g, col, w, pts) {
  g.strokeStyle = col;
  g.lineWidth = w;
  g.beginPath();
  for (const [a, b, c, d, e, f] of pts) {
    g.moveTo(a, b);
    if (e === undefined) g.lineTo(c, d);
    else g.quadraticCurveTo(c, d, e, f);
  }
  g.stroke();
}

/**
 * Someone 32 tall with their feet at x, y: a robe, and a mantle over head and shoulders.
 * o: kneel, crown, staff, beard, hold (a colour: a gift in the hands), dir (-1: to the left).
 */
export function person(g, x, y, s, robe, mantle, o = {}) {
  const k = o.kneel ? 11 : 0;
  g.save();
  g.translate(x, y);
  // The shadow on the ground, away from the light.
  disc(g, 2.5 * s, 0, 9 * s, 1.5 * s);
  g.fillStyle = "rgba(20,14,16,.28)";
  g.fill();
  g.scale(s * (o.dir ?? 1), s);
  g.lineCap = "round";
  if (o.staff) {
    line(g, "#4d3420", 1.1, [[8.4, 0, 8.2, -31]]);
    line(g, "#4d3420", 1.1, [[8.2, -31, 8.4, -36, 11, -33.4]]);
    line(g, "#a98058", 0.35, [[8.1, 0, 7.9, -31]]);
  }
  g.fillStyle = cloth(g, -7, 8, robe);
  g.beginPath();
  g.moveTo(-3.6, -23 + k);
  g.quadraticCurveTo(-6, -10 + k * 0.5, o.kneel ? -9.5 : -7, 0);
  g.quadraticCurveTo(0, 1.4, o.kneel ? 8 : 7, 0);
  g.quadraticCurveTo(6, -10 + k * 0.5, 3.6, -23 + k);
  g.closePath();
  g.fill();
  line(g, tone(robe, -0.38), 0.4, [
    [-1.6, -13 + k, -2.6, -6 + k / 2, -3.6, -0.4],
    [0.8, -12 + k, 1, -6 + k / 2, 1.2, 0],
    [2.6, -13 + k, 4, -6 + k / 2, 4.6, -0.3],
  ]);
  // The mantle, open down the front.
  g.fillStyle = cloth(g, -8, 8, mantle);
  g.beginPath();
  g.moveTo(0, -33.4 + k);
  g.bezierCurveTo(-6.4, -33.4 + k, -5, -26 + k, -6.2, -22 + k);
  g.quadraticCurveTo(-9, -12 + k * 0.6, -8.4, -3);
  g.quadraticCurveTo(-6, -2, -4.4, -3.4);
  g.quadraticCurveTo(-4.4, -12 + k * 0.6, -2.2, -21 + k);
  g.lineTo(2.2, -21 + k);
  g.quadraticCurveTo(4.6, -12 + k * 0.6, 4.6, -3.4);
  g.quadraticCurveTo(6.6, -2, 8.4, -3);
  g.quadraticCurveTo(9, -12 + k * 0.6, 6.2, -22 + k);
  g.bezierCurveTo(5, -26 + k, 6.4, -33.4 + k, 0, -33.4 + k);
  g.fill();
  line(g, tone(mantle, 0.45), 0.35, [
    [-5.4, -23 + k, -8.2, -13 + k * 0.6, -7.7, -3.6],
  ]);
  line(g, tone(mantle, -0.4), 0.35, [
    [5.2, -20 + k, 7, -12 + k * 0.6, 6.6, -3],
    [-5.2, -18 + k, -6.6, -11 + k * 0.6, -6, -3],
  ]);
  // The face, looking down.
  disc(g, 0.3, -27.4 + k, 2.9, 3.5);
  g.fillStyle = tone(mantle, -0.55);
  g.fill();
  disc(g, 0.3, -27 + k, 2.5, 3.1);
  g.fillStyle = rad(g, -0.6, -28 + k, 0, 0.3, -27 + k, 3.4, [
    [0, "#f0cba8"],
    [0.6, SKIN],
    [1, "#a97a58"],
  ]);
  g.fill();
  if (o.beard) {
    g.fillStyle = o.beard;
    g.beginPath();
    g.moveTo(-2.1, -27 + k);
    g.quadraticCurveTo(0.3, -24.8 + k, 2.7, -27 + k);
    g.quadraticCurveTo(2.6, -22.2 + k, 0.5, -21.6 + k);
    g.quadraticCurveTo(-1.9, -22.2 + k, -2.1, -27 + k);
    g.fill();
  }
  line(g, "#5a3a28", 0.3, [
    [-0.9, -27.6 + k, -0.4, -27.2 + k, 0.1, -27.6 + k],
    [1, -27.6 + k, 1.5, -27.2 + k, 2, -27.6 + k],
  ]);
  // Sleeves meeting at the hands.
  for (const m of [-1, 1]) {
    g.fillStyle = tone(robe, m < 0 ? 0.12 : -0.22);
    g.beginPath();
    g.moveTo(m * 4, -21 + k);
    g.quadraticCurveTo(m * 6.2, -15 + k, m * 1.2 + 0.6, -13.6 + k);
    g.lineTo(0.6, -16.6 + k);
    g.quadraticCurveTo(m * 2.4, -17 + k, m * 2.2, -20 + k);
    g.fill();
  }
  disc(g, 0.6, -15.6 + k, 1.3, 1.6);
  g.fillStyle = SKIN;
  g.fill();
  if (o.hold) {
    box(g, -2.2, -18.6 + k, 5.6, 3.8, 0.5);
    g.fillStyle = cloth(g, -2, 3.5, o.hold);
    g.fill();
    line(g, "#f0e0b4", 0.45, [
      [-2, -17.5 + k, 3.2, -17.5 + k],
      [0.6, -18.6 + k, 0.6, -14.9 + k],
    ]);
  }
  if (o.crown) {
    g.fillStyle = lin(g, -3.6, 0, 3.6, 0, [
      [0, "#f0dfae"],
      [0.5, "#c9a45c"],
      [1, "#7d5c28"],
    ]);
    g.beginPath();
    g.moveTo(-3.9, -31 + k);
    for (const [a, b] of [
      [-4.3, -35.4],
      [-2.3, -33.2],
      [0, -36.6],
      [2.3, -33.2],
      [4.3, -35.4],
      [3.9, -31],
    ])
      g.lineTo(a, b + k);
    g.quadraticCurveTo(0, -29.8 + k, -3.9, -31 + k);
    g.fill();
  }
  g.restore();
}

/** An angel with its robe trailing off, s big, its middle over x and foot at y. */
export function angel(g, x, y, s, glow = true) {
  g.save();
  g.translate(x, y);
  g.fillStyle = rad(g, 0, -18 * s, 0, 0, -18 * s, 34 * s, [
    [0, "rgba(255,246,214,.75)"],
    [0.4, "rgba(255,240,200,.26)"],
    [1, "rgba(255,240,200,0)"],
  ]);
  if (glow) g.fillRect(-36 * s, -54 * s, 72 * s, 72 * s);
  g.scale(s, s);
  // Wings of three rows of feathers.
  for (const m of [-1, 1])
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 6; i++) {
        const a = -1.25 + i * 0.32 + r * 0.05,
          l = (17 - r * 4.2) * (1 - Math.abs(i - 1.6) * 0.09);
        g.save();
        g.translate(m * 2, -21);
        g.scale(m, 1);
        g.rotate(a);
        disc(g, l / 2, 0, l / 2, 1.7);
        g.fillStyle = lin(g, 0, 0, l, 0, [
          [0, "#fffdf4"],
          [1, ["#b9c6cd", "#d3dadb", "#eef0e8"][r]],
        ]);
        g.fill();
        g.restore();
      }
  g.fillStyle = cloth(g, -7, 7, "#efe8d4");
  g.beginPath();
  g.moveTo(-3.4, -23);
  g.bezierCurveTo(-5, -12, -8, -4, -9, 1);
  g.bezierCurveTo(-4, -1, -2, 3, 1, 0.6);
  g.bezierCurveTo(4, -1.4, 6, 2, 8, 0);
  g.bezierCurveTo(7, -6, 5, -12, 3.4, -23);
  g.fill();
  line(g, "#b9ab8a", 0.4, [
    [-1.4, -15, -3, -7, -4.4, -0.6],
    [0.6, -15, 1.2, -7, 1.6, 0],
    [2.4, -15, 4.4, -7, 5, -0.4],
  ]);
  line(g, "#c9a45c", 0.7, [[-3.3, -16.6, 0, -15.4, 3.3, -16.6]]);
  // One arm raised with the news.
  g.lineCap = "round";
  line(g, "#fbf6e6", 2.6, [[3, -21.4, 7, -22, 9.2, -26]]);
  line(g, "#e3dac0", 2.4, [[-3, -21, -5, -17, -1.4, -15.6]]);
  disc(g, 9.8, -27.2, 1, 1.3);
  g.fillStyle = SKIN;
  g.fill();
  disc(g, 0, -27.6, 3.4, 3.8);
  g.fillStyle = "#8d6440";
  g.fill();
  disc(g, 0.2, -26.8, 2.5, 3);
  g.fillStyle = "#efc9a5";
  g.fill();
  line(g, "#5a3a28", 0.3, [
    [-1.1, -27.2, -0.6, -26.8, -0.1, -27.2],
    [0.8, -27.2, 1.3, -26.8, 1.8, -27.2],
  ]);
  g.strokeStyle = "#f4e2ac";
  g.lineWidth = 0.7;
  disc(g, 0, -33, 4.2, 1.2);
  g.stroke();
  g.restore();
}

function starlight(g, x, y, r, tail) {
  g.fillStyle = rad(g, x, y, 0, x, y, r * 5, [
    [0, "rgba(255,248,222,.85)"],
    [0.25, "rgba(255,240,200,.3)"],
    [1, "rgba(255,240,200,0)"],
  ]);
  g.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
  if (tail) {
    g.fillStyle = lin(g, x, y, tail[0], tail[1], [
      [0, "rgba(255,246,214,.5)"],
      [1, "rgba(255,246,214,0)"],
    ]);
    poly(g, [
      [x - r * 0.3, y],
      [x + r * 0.3, y],
      [tail[0] + 7, tail[1]],
      [tail[0] - 7, tail[1]],
    ]);
    g.fill();
  }
  g.fillStyle = "#fffdf0";
  g.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU,
      q = i % 2 ? 0.2 : i % 4 ? 0.55 : i % 8 ? 1.25 : 1.9;
    g.lineTo(x + Math.sin(a) * q * r, y - Math.cos(a) * q * r);
  }
  g.fill();
}
const sky = (g, a, b, c) => {
  g.fillStyle = lin(g, 0, 0, 0, 66, [
    [0, a],
    [0.6, b],
    [1, c],
  ]);
  g.fillRect(0, 0, 100, 84);
};
const night = (g, n = 34) => {
  sky(g, "#14283e", "#33546c", "#7f97a0");
  for (let i = 0; i < n; i++) {
    g.fillStyle = `rgba(255,248,226,${rnd(0.35, 0.95)})`;
    disc(g, rnd(1, 99), rnd(1, 42), rnd(0.18, 0.5));
    g.fill();
  }
};
/** Ground from a line through ys (left, middle, right) down. */
const land = (g, [a, b, c], top, low) => {
  g.fillStyle = lin(g, 0, Math.min(a, b, c), 0, 84, [
    [0, top],
    [1, low],
  ]);
  g.beginPath();
  g.moveTo(0, a);
  g.bezierCurveTo(25, a, 28, b, 50, b);
  g.bezierCurveTo(72, b, 75, c, 100, c);
  g.lineTo(100, 84);
  g.lineTo(0, 84);
  g.fill();
};
/** Bethlehem far off: flat-roofed houses with a few lit windows. */
export const bethlehem = (g, x, y, s) => {
  for (const [a, w, h] of [
    [-12, 7, 5],
    [-6, 6, 8],
    [-1, 8, 6],
    [6, 5, 9],
    [10, 8, 5],
  ]) {
    g.fillStyle = lin(g, x + a * s, 0, x + (a + w) * s, 0, [
      [0, "#8f8a80"],
      [1, "#5d6168"],
    ]);
    g.fillRect(x + a * s, y - h * s, w * s, h * s + 1);
    g.fillStyle = "#f2d9a0";
    g.fillRect(x + (a + w * 0.3) * s, y - h * s * 0.7, 1.1 * s, 1.5 * s);
    if (w > 6)
      g.fillRect(x + (a + w * 0.65) * s, y - h * s * 0.7, 1.1 * s, 1.5 * s);
  }
};
export function sheep(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  disc(g, 1, 0, 6, 1);
  g.fillStyle = "rgba(14,20,18,.35)";
  g.fill();
  g.lineCap = "round";
  line(g, "#3b332e", 0.9, [
    [-3, -3, -3, 0],
    [-1.4, -3, -1.4, 0],
    [2.4, -3, 2.4, 0],
    [3.8, -3, 3.8, 0],
  ]);
  for (const [a, b, r] of [
    [3.4, -4, 2.6],
    [-2.8, -4.6, 2.7],
    [0.4, -3.4, 2.6],
    [1.6, -6, 2.6],
    [-1, -6.2, 2.5],
  ]) {
    disc(g, a, b, r);
    g.fillStyle = rad(g, a - 1, b - 1.2, 0, a, b, r, [
      [0, "#fdfaf0"],
      [0.7, "#e4dcc9"],
      [1, "#b9ae98"],
    ]);
    g.fill();
  }
  disc(g, -5.8, -5.4, 1.5, 1.9, 0.5);
  g.fillStyle = "#4a3f38";
  g.fill();
  disc(g, -4.6, -6.8, 1.3, 0.6, -0.5);
  g.fill();
  g.restore();
}
/** The open stable: a thatched roof on posts, and the lamplight inside. */
function stable(g, x0, x1, y, peak) {
  const m = (x0 + x1) / 2,
    eave = peak + (x1 - x0) * 0.2,
    w = x1 - x0;
  g.fillStyle = lin(g, 0, eave, 0, y, [
    [0, "#2b1d15"],
    [1, "#5d4129"],
  ]);
  g.fillRect(x0 + 3, eave - 4, w - 6, y - eave + 4);
  line(
    g,
    "#1d120c88",
    0.4,
    Array.from({ length: 11 }, (_, i) => [
      x0 + 3 + ((w - 6) * i) / 10,
      eave - 4,
      x0 + 3 + ((w - 6) * i) / 10,
      y,
    ]),
  );
  g.fillStyle = rad(g, m, y - 12, 0, m, y - 12, w * 0.55, [
    [0, "rgba(255,214,140,.7)"],
    [0.5, "rgba(230,170,96,.28)"],
    [1, "rgba(230,170,96,0)"],
  ]);
  g.fillRect(x0 + 3, eave - 4, w - 6, y - eave + 4);
  for (const x of [x0 + 3, x1 - 6]) {
    g.fillStyle = cloth(g, x, x + 3, "#7a5538");
    g.fillRect(x, eave - 5, 3, y - eave + 5);
  }
  g.save();
  poly(g, [
    [m, peak],
    [x1 + 2, eave + 1],
    [x1 + 1, eave + 4],
    [m, peak + 5],
    [x0 - 1, eave + 4],
    [x0 - 2, eave + 1],
  ]);
  g.fillStyle = lin(g, x0, 0, x1, 0, [
    [0, "#c2a673"],
    [0.5, "#97794c"],
    [1, "#5f4a2c"],
  ]);
  g.fill();
  g.clip();
  g.strokeStyle = "#4b372088";
  g.lineWidth = 0.35;
  g.beginPath();
  for (let i = 0; i < 70; i++) {
    const x = rnd(x0, x1),
      t = peak + Math.abs(x - m) * 0.4;
    g.moveTo(x, t - 1);
    g.lineTo(x + (x < m ? -1.6 : 1.6), t + 6);
  }
  g.stroke();
  g.restore();
}
const straw = (g, y) => {
  land(g, [y, y - 0.6, y], "#c0a672", "#7d6640");
  g.strokeStyle = "#e6d3a088";
  g.lineWidth = 0.35;
  g.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = rnd(0, 100),
      v = rnd(y, 84),
      a = rnd(-0.5, 0.5);
    g.moveTo(x, v);
    g.lineTo(x + Math.cos(a) * 3, v + Math.sin(a) * 3);
  }
  g.stroke();
};
/** The child in the manger, with a light of his own. */
function manger(g, x, y, s) {
  g.fillStyle = rad(g, x, y - 8 * s, 0, x, y - 8 * s, 22 * s, [
    [0, "rgba(255,242,200,.8)"],
    [0.4, "rgba(255,230,170,.3)"],
    [1, "rgba(255,230,170,0)"],
  ]);
  g.fillRect(x - 22 * s, y - 30 * s, 44 * s, 44 * s);
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineCap = "round";
  line(g, "#4d3420", 1.3, [
    [-6, 0, 2, -6],
    [-2, -6, 6, 0],
  ]);
  g.fillStyle = "#e0c98f";
  disc(g, 0, -7.6, 9, 2.6);
  g.fill();
  line(g, "#b99d5e", 0.35, [
    [-8.6, -7, -10.4, -9],
    [8.4, -7, 10.4, -8.6],
    [-5, -9, -6.4, -11],
    [6, -9, 7.6, -10.8],
  ]);
  disc(g, 1.6, -9.6, 6, 2.5, 0.06);
  g.fillStyle = lin(g, 0, -12, 0, -7, [
    [0, "#fffaf0"],
    [1, "#cfc4ac"],
  ]);
  g.fill();
  line(g, "#b7a98c", 0.35, [
    [-1, -11.6, 0.6, -9.6, -0.6, -7.6],
    [2.4, -12, 4, -9.8, 2.8, -7.4],
  ]);
  disc(g, -4.6, -10.4, 2, 2.1);
  g.fillStyle = "#f3cfad";
  g.fill();
  line(g, "#6b4630", 0.25, [
    [-5.5, -10.3, -5.1, -10, -4.8, -10.3],
    [-4.2, -10.3, -3.8, -10, -3.5, -10.3],
  ]);
  poly(g, [
    [-9.6, -7],
    [9.6, -7],
    [7, -2.4],
    [-7, -2.4],
  ]);
  g.fillStyle = cloth(g, -9, 9, "#8a6240");
  g.fill();
  line(g, "#3f2a1a", 0.4, [[-8.4, -4.8, 8.4, -4.8]]);
  g.restore();
}
export function donkey(g, x, y, s) {
  g.save();
  g.translate(x, y);
  disc(g, 2 * s, 0, 14 * s, 1.6 * s);
  g.fillStyle = "rgba(20,14,16,.28)";
  g.fill();
  g.scale(s, s);
  g.lineCap = "round";
  line(g, "#5f5852", 2, [
    [-6.4, -9, -5.4, 0],
    [7, -9, 5.8, 0],
  ]);
  line(g, "#857c74", 2.2, [
    [-8.6, -9, -9.4, 0],
    [4.6, -9, 9, -5, 8.6, 0],
  ]);
  g.fillStyle = lin(g, 0, -19, 0, -5, [
    [0, "#aaa197"],
    [1, "#6d655e"],
  ]);
  g.beginPath();
  g.moveTo(-10.6, -14);
  g.bezierCurveTo(-8, -18, 4, -15, 7, -17);
  g.bezierCurveTo(9.4, -20, 11, -23, 13.2, -24.6);
  g.bezierCurveTo(16, -25, 18.6, -21, 20, -18.4);
  g.bezierCurveTo(19.4, -16.6, 17.4, -17, 15.6, -18.4);
  g.bezierCurveTo(13, -14, 11, -7.4, 6.4, -7);
  g.bezierCurveTo(0, -5, -6, -5, -9.6, -7);
  g.bezierCurveTo(-11.6, -9, -11.4, -12, -10.6, -14);
  g.fill();
  for (const a of [-0.5, -0.05]) {
    disc(g, 12.4 + a * 1.6, -27, 0.9, 3.1, a);
    g.fillStyle = a < -0.1 ? "#736a62" : "#9a9087";
    g.fill();
  }
  disc(g, 15.8, -21.8, 0.45);
  g.fillStyle = "#2a211c";
  g.fill();
  line(g, "#5f5852", 0.8, [[-10.6, -13, -14, -11, -12.6, -6]]);
  line(g, "#8c4a44", 0.6, [
    [13.4, -23.6, 15, -20, 14.6, -18.8],
    [14.6, -18.8, 9, -13, 5, -16],
  ]);
  // The blanket under the rider.
  g.fillStyle = cloth(g, -5, 5, "#7c4a48");
  box(g, -5, -17, 9, 7.6, 1);
  g.fill();
  line(g, "#dcc79a", 0.5, [[-4.6, -10.4, 3.6, -10.4]]);
  g.restore();
}
/** A wise man's camel, far off, dark against the sky. */
function camel(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = "#4a4650";
  g.beginPath();
  g.moveTo(-8, -10);
  g.bezierCurveTo(-6, -14, -4, -18, -1, -17);
  g.bezierCurveTo(2, -16, 3, -12, 6, -11);
  g.bezierCurveTo(8, -10, 8, -17, 11, -18);
  g.lineTo(15, -17);
  g.lineTo(14.6, -15.6);
  g.lineTo(11.6, -15.4);
  g.bezierCurveTo(11, -10, 9, -7, 6, -7);
  g.lineTo(5.6, 0);
  g.lineTo(4.4, 0);
  g.lineTo(3.6, -6.4);
  g.lineTo(-4.4, -6.4);
  g.lineTo(-5, 0);
  g.lineTo(-6.2, 0);
  g.lineTo(-6.8, -7);
  g.closePath();
  g.fill();
  g.restore();
}

const MARY = ["#5a7a9c", "#ece5d6"],
  JOSEPH = ["#8a6244", "#5b7258"];
export const KINGS = [
  ["#7c2f38", "#b79a78"],
  ["#5d5078", "#a7a3ad"],
  ["#2f5c4c", "#c2ae8c"],
];
const NATIVITY = [
  [
    "ทูตสวรรค์แจ้งข่าวดีแก่มารีย์",
    (g) => {
      sky(g, "#b9a684", "#dccba8", "#c9b48c");
      // An arched window with the morning in it, and a jar on the sill.
      g.save();
      box(g, 62, 10, 25, 38, [12.5, 12.5, 0, 0]);
      g.fillStyle = lin(g, 0, 10, 0, 48, [
        [0, "#7fa3b2"],
        [1, "#e2dcc0"],
      ]);
      g.fill();
      g.clip();
      g.fillStyle = "#8ba184";
      disc(g, 68, 50, 14, 9);
      g.fill();
      g.fillStyle = "#6f8a76";
      disc(g, 84, 51, 12, 8);
      g.fill();
      g.restore();
      line(g, "#8d7349", 1.4, [
        [74.5, 10, 74.5, 48],
        [62, 28, 87, 28],
      ]);
      g.strokeStyle = "#8d7349";
      g.lineWidth = 1.8;
      box(g, 62, 10, 25, 38, [12.5, 12.5, 0, 0]);
      g.stroke();
      g.fillStyle = "#a78a5c";
      g.fillRect(59, 47.4, 31, 2.6);
      land(g, [65, 65, 65], "#a98b60", "#6f5636");
      line(g, "#5a442a66", 0.4, [
        [0, 71, 100, 71],
        [0, 78, 100, 78],
        [22, 65, 14, 84],
        [50, 65, 50, 84],
        [78, 65, 86, 84],
      ]);
      // Light falls in from where the angel stands.
      g.fillStyle = lin(g, 14, 0, 46, 74, [
        [0, "rgba(255,248,220,.75)"],
        [1, "rgba(255,248,220,0)"],
      ]);
      poly(g, [
        [2, 0],
        [30, 0],
        [66, 76],
        [4, 76],
      ]);
      g.fill();
      angel(g, 27, 67, 1.42);
      person(g, 68, 75, 1.3, ...MARY, { kneel: true, dir: -1 });
      // Lilies in a jar between them.
      g.fillStyle = cloth(g, 86, 94, "#8f9fa0");
      g.beginPath();
      g.moveTo(87.6, 62);
      g.quadraticCurveTo(83, 70, 87, 76);
      g.lineTo(93, 76);
      g.quadraticCurveTo(97, 70, 92.4, 62);
      g.fill();
      line(g, "#5b7a5c", 0.7, [
        [90, 62, 89, 54, 86, 50],
        [90, 62, 91, 55, 93, 52],
        [90, 62, 90, 52],
      ]);
      g.fillStyle = "#fffaf0";
      for (const [a, b] of [
        [86, 50],
        [93, 52],
        [90, 47],
      ])
        for (const r of [-0.7, 0, 0.7]) {
          disc(g, a + r * 1.6, b - 1.4, 0.9, 2.2, r);
          g.fill();
        }
    },
  ],
  [
    "โยเซฟกับมารีย์ไปเบธเลเฮม",
    (g) => {
      night(g);
      land(g, [48, 42, 47], "#5b7480", "#43585f");
      bethlehem(g, 78, 46, 0.8);
      land(g, [54, 58, 51], "#6f8069", "#4a5a48");
      land(g, [68, 66, 69], "#b39d76", "#75613f");
      donkey(g, 58, 75, 1.25);
      person(g, 57, 61, 0.92, ...MARY, { kneel: true });
      person(g, 27, 76, 1.32, ...JOSEPH, { staff: true, beard: "#5a3c28" });
      for (const [x, y] of [
        [8, 80],
        [47, 81],
        [90, 79],
      ]) {
        disc(g, x, y, 2.4, 1.2);
        g.fillStyle = "#8c7a58";
        g.fill();
      }
    },
  ],
  [
    "ในเมืองไม่มีห้องว่างเลย",
    (g) => {
      night(g, 26);
      bethlehem(g, 18, 56, 1.3);
      land(g, [64, 63, 64], "#a8946c", "#65523a");
      // The inn: stone walls, an upper room, and the door with its keeper.
      g.fillStyle = lin(g, 46, 0, 100, 0, [
        [0, "#b59c78"],
        [1, "#76604a"],
      ]);
      g.fillRect(47, 22, 53, 45);
      line(
        g,
        "#5d4a3455",
        0.4,
        Array.from({ length: 34 }, (_, i) => {
          const x = 48 + ((i * 17) % 48),
            y = 27 + (i % 9) * 4.4;
          return [x, y, x + 5, y];
        }),
      );
      g.fillStyle = "#6b4a30";
      g.fillRect(44, 19, 56, 4);
      line(g, "#3f2a1a", 1.6, [
        [52, 23, 52, 27],
        [66, 23, 66, 27],
        [80, 23, 80, 27],
        [94, 23, 94, 27],
      ]);
      const glow = (x, y, w, h, r) => {
        box(g, x, y, w, h, [r, r, 0, 0]);
        g.fillStyle = lin(g, 0, y, 0, y + h, [
          [0, "#fbe6b4"],
          [1, "#d19c5e"],
        ]);
        g.fill();
        g.strokeStyle = "#4d3420";
        g.lineWidth = 1.1;
        g.stroke();
      };
      glow(84, 31, 9, 11, 1);
      line(g, "#4d3420", 0.7, [
        [88.5, 31, 88.5, 42],
        [84, 36.5, 93, 36.5],
      ]);
      glow(60, 34, 18, 33, 9);
      // Its light on the street.
      g.fillStyle = lin(g, 66, 67, 44, 84, [
        [0, "rgba(255,216,146,.6)"],
        [1, "rgba(255,216,146,0)"],
      ]);
      poly(g, [
        [60, 67],
        [78, 67],
        [66, 84],
        [28, 84],
      ]);
      g.fill();
      person(g, 69, 67.4, 0.95, "#8d6b52", "#a59880", {
        beard: "#8b8379",
        dir: -1,
      });
      line(g, "#3f2a1a", 0.5, [[81, 40, 81, 44]]);
      g.fillStyle = "#fbe6b4";
      box(g, 79.6, 44, 2.8, 4, 0.6);
      g.fill();
      person(g, 19, 76, 1.3, ...JOSEPH, { staff: true, beard: "#5a3c28" });
      person(g, 41, 76, 1.2, ...MARY);
    },
  ],
  [
    "พระเยซูประสูติในรางหญ้า",
    (g) => {
      night(g, 30);
      land(g, [56, 54, 56], "#4d6460", "#3a4c48");
      starlight(g, 50, 8, 3.4, [50, 34]);
      stable(g, 10, 90, 71, 19);
      straw(g, 70);
      person(g, 30, 77, 1.3, ...MARY, { kneel: true });
      person(g, 72, 76, 1.24, ...JOSEPH, {
        staff: true,
        beard: "#5a3c28",
        dir: -1,
      });
      sheep(g, 88, 80, 0.9);
      manger(g, 51, 79, 1.12);
    },
  ],
  [
    "คนเลี้ยงแกะได้รับข่าวดี",
    (g) => {
      night(g);
      land(g, [50, 46, 52], "#496562", "#35504a");
      g.fillStyle = lin(g, 70, 20, 40, 76, [
        [0, "rgba(255,244,206,.42)"],
        [1, "rgba(255,244,206,0)"],
      ]);
      poly(g, [
        [62, 14],
        [78, 14],
        [96, 78],
        [14, 78],
      ]);
      g.fill();
      angel(g, 70, 42, 1.12);
      land(g, [60, 63, 59], "#6a8468", "#3e5642");
      person(g, 17, 76, 1.26, "#8d6b4e", "#c3b18e", {
        staff: true,
        beard: "#6b5140",
      });
      person(g, 34, 78, 1.1, "#66745a", "#b59c82");
      sheep(g, 53, 74, 1.1);
      sheep(g, 72, 79, 1.35);
      sheep(g, 90, 73, 1);
      // Their small fire.
      g.fillStyle = rad(g, 47, 80, 0, 47, 80, 12, [
        [0, "rgba(250,196,120,.6)"],
        [1, "rgba(250,196,120,0)"],
      ]);
      g.fillRect(34, 68, 26, 16);
      line(g, "#4d3420", 1.1, [
        [44, 80.6, 50, 79],
        [44.4, 79, 50, 80.8],
      ]);
      for (const [h, w, col] of [
        [6.4, 1.9, "#d9a86a"],
        [3.6, 1.1, "#fbe8ba"],
      ]) {
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(47.4, 79.6 - h);
        g.quadraticCurveTo(47 + w * 1.6, 79 - h * 0.3, 47 + w * 0.6, 79.6);
        g.lineTo(47 - w * 0.6, 79.6);
        g.quadraticCurveTo(47 - w * 1.5, 79 - h * 0.35, 47.4, 79.6 - h);
        g.fill();
      }
    },
  ],
  [
    "ดาวนำทางนักปราชญ์มา",
    (g) => {
      night(g, 44);
      starlight(g, 79, 13, 4.4, [62, 58]);
      land(g, [53, 57, 50], "#8c8478", "#6c6256");
      bethlehem(g, 84, 53, 0.7);
      camel(g, 14, 55, 0.62);
      camel(g, 26, 56.4, 0.62);
      land(g, [66, 61, 65], "#b99d76", "#806746");
      land(g, [74, 73, 69], "#a5885f", "#644e33");
      KINGS.forEach(([robe, mantle], i) =>
        person(g, 23 + i * 22, 76 - i * 1.4, 1.26 - i * 0.05, robe, mantle, {
          crown: true,
          beard: ["#e2dccf", "#4a3528", "#6b4c34"][i],
          hold: ["#b08c49", "#8fa5a8", "#a87d74"][i],
        }),
      );
    },
  ],
  [
    "นักปราชญ์ถวายของขวัญ",
    (g) => {
      night(g, 26);
      land(g, [55, 53, 56], "#4d6460", "#3a4c48");
      starlight(g, 72, 8, 3, [73, 32]);
      stable(g, 48, 104, 71, 20);
      straw(g, 70);
      person(g, 92, 77, 1.16, ...MARY, { kneel: true, dir: -1 });
      KINGS.forEach(([robe, mantle], i) =>
        person(g, 13 + i * 19.5, 76.5 + (i % 2) * 2.4, 1.16, robe, mantle, {
          crown: true,
          kneel: i > 0,
          beard: ["#e2dccf", "#4a3528", "#6b4c34"][i],
          hold: ["#b08c49", "#8fa5a8", "#a87d74"][i],
        }),
      );
      manger(g, 73, 80, 0.98);
    },
  ],
];

/* ===== The book ===== */
export async function scene(c) {
  const { W, H, D } = c;
  await fonts(c, [
    [`600 20px ${THAI}`, NATIVITY.map((q) => q[0]).join("") + BORN + JOY],
    [`600 20px ${SCRIPT}`, "The First Merry Christmas"],
    ["800 20px Manrope", "0123456789"],
  ]);
  const { root, k, live } = layer(c);
  const top = Math.max(H * 0.155, 104),
    room = H * 0.95 - top,
    P = Math.min((room * 0.93) / 1.26, W * 0.33),
    PH = P * 1.26,
    CX = W / 2,
    CY = top + room / 2,
    // The boards stand out past the pages by m.
    m = P * 0.032;

  /** A picture painted from its top left corner, held by ox, oy. */
  const flat = (w, h, ox, oy, paint) =>
    Object.assign(pic(w, h, 0, 0, k, paint), { ox, oy });
  const blank = pic(P, PH, 0, 0, k, (g) => {
    g.beginPath();
    g.rect(0, 0, P, PH);
    paper(g, 0, 0, P, PH, "#fcf6e8", "#f0e5cc");
  });
  /** A page: right-hand (its spine at 0) or left-hand (its spine at P). */
  const leaf = (right, paint) =>
    flat(P, PH, right ? 0 : P, PH / 2, (g) => {
      put(g, blank, 0, 0);
      g.save();
      paint(g);
      g.restore();
      const [a, b] = right ? [0, P] : [P, 0];
      g.fillStyle = lin(g, a, 0, b, 0, [
        [0, "rgba(74,50,20,.5)"],
        [0.035, "rgba(94,66,28,.26)"],
        [0.13, "rgba(94,66,28,.07)"],
        [0.3, "rgba(255,255,255,.1)"],
        [0.92, "rgba(94,66,28,0)"],
        [1, "rgba(94,66,28,.12)"],
      ]);
      g.fillRect(0, 0, P, PH);
    });
  const gilt = (g, x, y, w, h, r) => {
    g.strokeStyle = "#b08c49";
    g.lineWidth = P * 0.005;
    box(g, x, y, w, h, r);
    g.stroke();
  };
  const story = (i) =>
    leaf(i % 2 === 0, (g) => {
      const [caption, art] = NATIVITY[i],
        w = P * 0.84,
        u = w / 100,
        x = P * (i % 2 ? 0.07 : 0.09),
        y = P * 0.1;
      g.save();
      g.translate(x, y);
      g.scale(u, u);
      box(g, 0, 0, 100, 84, 3);
      g.clip();
      art(g);
      // Painted on the page: a little tooth, and darker towards the corners.
      g.fillStyle = rad(g, 46, 38, 30, 50, 42, 74, [
        [0, "rgba(24,18,26,0)"],
        [1, "rgba(24,18,26,.42)"],
      ]);
      g.fillRect(0, 0, 100, 84);
      g.fillStyle = "#fff6e21c";
      for (let j = 0; j < 260; j++)
        g.fillRect(rnd(0, 100), rnd(0, 84), rnd(0.3, 1.1), 0.25);
      g.restore();
      gilt(g, x, y, w, 84 * u, 3 * u);
      gilt(
        g,
        x - P * 0.014,
        y - P * 0.014,
        w + P * 0.028,
        84 * u + P * 0.028,
        4.4 * u,
      );
      g.textAlign = "center";
      g.fillStyle = "#3d2a1a";
      g.font = `600 ${P * 0.068}px ${THAI}`;
      g.fillText(caption, x + w / 2, P * 0.965);
      for (const s of [-1, 1]) {
        star(g, x + w / 2 + s * P * 0.07, P * 1.116, P * 0.014);
        g.fillRect(
          x + w / 2 + s * P * 0.15 - P * 0.055,
          P * 1.1145,
          P * 0.11,
          P * 0.003,
        );
      }
      g.fillStyle = "#8a6a3a";
      g.font = `800 ${P * 0.045}px Manrope`;
      g.fillText(i + 1, x + w / 2, P * 1.132);
    });
  const star = (g, x, y, r) => {
    g.fillStyle = lin(g, x - r, y - r, x + r, y + r, BRASS);
    g.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU,
        q = i % 2 ? 0.18 : i % 4 ? 0.4 : 1;
      g.lineTo(x + Math.sin(a) * q * r, y - Math.cos(a) * q * r);
    }
    g.fill();
  };
  /** Two sprays of fir laid end to end, with berries where they meet. */
  const spray = (g, x, y) => {
    for (const s of [-1, 1]) {
      g.save();
      g.translate(x, y);
      g.scale(s, 1);
      for (const [len, a] of [
        [0.15, -0.5],
        [0.15, 0.42],
        [0.27, -0.06],
      ])
        twig(g, P * 0.015, 0, P * len, a);
      g.restore();
    }
    for (const [a, b] of [
      [-0.02, 0.006],
      [0.02, 0.008],
      [0, -0.014],
    ])
      berry(g, x + P * a, y + P * b, P * 0.014);
  };
  const blessing = () =>
    leaf(false, (g) => {
      const x = P * 0.49;
      gilt(g, P * 0.07, P * 0.08, P * 0.84, PH - P * 0.16, P * 0.02);
      star(g, x, P * 0.34, P * 0.12);
      g.textAlign = "center";
      g.fillStyle = "#6b4a2a";
      g.font = `600 ${P * 0.124}px ${SCRIPT}`;
      g.fillText("Merry Christmas", x, P * 0.665, P * 0.7);
      g.fillStyle = "#4f6a5c";
      g.font = `600 ${P * 0.056}px ${THAI}`;
      g.fillText(BORN, x, P * 0.79);
      spray(g, x, P * 1.0);
    });
  const ending = (g) => {
    const x = P * 0.51;
    gilt(g, P * 0.09, P * 0.08, P * 0.84, PH - P * 0.16, P * 0.02);
    g.textAlign = "center";
    g.fillStyle = "#4f6a5c";
    g.font = `600 ${P * 0.066}px ${THAI}`;
    g.fillText(JOY, x, P * 0.33);
    spray(g, x, P * 1.0);
  };
  const last = leaf(true, ending);

  // The cover, outside and in. Its spine side is at x = 0 outside, at the right inside.
  const CW = P + m,
    CH = PH + m * 2;
  const hide = (g) => {
    g.beginPath();
    g.rect(0, 0, CW, CH);
    g.fillStyle = rad(
      g,
      CW * 0.35,
      CH * 0.25,
      0,
      CW * 0.5,
      CH * 0.5,
      CH * 0.8,
      [
        [0, "#8d5c40"],
        [0.5, "#6b412b"],
        [1, "#3d2316"],
      ],
    );
    g.fill();
    // The grain of the leather.
    g.strokeStyle = "#2a160c40";
    g.lineWidth = 0.8;
    g.beginPath();
    for (let i = 0; i < 700; i++) {
      const x = rnd(0, CW),
        y = rnd(0, CH),
        a = rnd(0, TAU);
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5);
    }
    g.stroke();
    grain(g, 0, 0, CW, CH, 900, "#2a160c44", "#e0b08a26");
  };
  const cover = flat(CW, CH, 0, CH / 2, (g) => {
    hide(g);
    // The groove of the hinge.
    g.fillStyle = lin(g, 0, 0, P * 0.075, 0, [
      [0, "#e0b08a44"],
      [0.5, "rgba(24,10,4,.1)"],
      [0.72, "rgba(24,10,4,.65)"],
      [1, "#e0b08a33"],
    ]);
    g.fillRect(0, 0, P * 0.075, CH);
    const x = P * 0.13,
      w = CW - x - P * 0.055,
      y = P * 0.055,
      h = CH - y * 2;
    gilt(g, x, y, w, h, P * 0.01);
    g.globalAlpha = 0.6;
    gilt(g, x + P * 0.02, y + P * 0.02, w - P * 0.04, h - P * 0.04, P * 0.01);
    g.globalAlpha = 1;
    const cx = x + w / 2;
    g.textAlign = "center";
    g.font = `600 ${P * 0.18}px ${SCRIPT}`;
    for (const [d, col] of [
      [P * 0.007, "rgba(20,8,2,.8)"],
      [-P * 0.002, "#fff0c4"],
      [0, lin(g, cx - P * 0.3, P * 0.3, cx + P * 0.3, P * 0.8, BRASS)],
    ]) {
      g.fillStyle = col;
      g.fillText("The First", cx + d, P * 0.72 + d);
      g.fillText("Christmas", cx + d, P * 0.91 + d);
    }
    star(g, cx, P * 0.36, P * 0.15);
    for (const s of [-1, 1]) {
      g.fillStyle = "#b08c49";
      g.beginPath();
      g.ellipse(cx + s * P * 0.15, P * 1.06, P * 0.12, P * 0.006, 0, 0, TAU);
      g.fill();
    }
    star(g, cx, P * 1.06, P * 0.04);
    // Brass corners, each with a stud.
    for (const [sx, sy] of [
      [1, 0],
      [1, 1],
    ]) {
      const r = P * 0.17;
      g.save();
      g.translate(sx * CW, sy * CH);
      g.scale(-1, sy ? -1 : 1);
      g.shadowColor = "rgba(16,6,2,.7)";
      g.shadowBlur = P * 0.02 * k;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(r, 0);
      g.quadraticCurveTo(r * 0.72, r * 0.3, r * 0.52, r * 0.28);
      g.quadraticCurveTo(r * 0.5, r * 0.5, r * 0.28, r * 0.52);
      g.quadraticCurveTo(r * 0.3, r * 0.72, 0, r);
      g.closePath();
      g.fillStyle = lin(g, r, 0, 0, r, BRASS);
      g.fill();
      g.shadowBlur = 0;
      g.strokeStyle = "#5a421a";
      g.lineWidth = 1;
      g.stroke();
      disc(g, r * 0.24, r * 0.24, r * 0.09);
      g.fillStyle = rad(g, r * 0.22, r * 0.2, 0, r * 0.24, r * 0.24, r * 0.1, [
        [0, "#fff6da"],
        [1, "#6b4e20"],
      ]);
      g.fill();
      g.restore();
    }
  });
  /** The inside of a board: leather turned in round a green endpaper with stars. */
  const lining = (right) =>
    flat(CW, CH, right ? 0 : CW, CH / 2, (g) => {
      hide(g);
      const x = right ? 0 : m * 0.9;
      g.fillStyle = lin(g, 0, 0, CW, CH, [
        [0, "#44705f"],
        [1, "#1f4538"],
      ]);
      g.fillRect(x, m * 0.9, CW - m * 0.9, CH - m * 1.8);
      g.save();
      g.beginPath();
      g.rect(x, m * 0.9, CW - m * 0.9, CH - m * 1.8);
      g.clip();
      g.globalAlpha = 0.42;
      const n = P / 8;
      for (let i = 0; i < 10; i++)
        for (let j = 0; j < 12; j++)
          star(g, (i + (j % 2) / 2) * n, j * n * 0.9 + n * 0.5, n * 0.24);
      g.restore();
    });
  const boards = [lining(false), lining(true)];
  // The cut edges of the pages, seen beside the top one.
  const edges = flat(40, PH, 0, PH / 2, (g) => {
    for (let i = 0; i < 40; i += 1) {
      g.fillStyle = i % 3 ? "#e3d5b4" : "#a8926a";
      g.fillRect(i, i * 0.12, 1, PH - i * 0.24);
    }
  });
  const shadow = pic(P * 2.5, PH * 1.3, P * 1.25, PH * 0.65, 0.5, (g) => {
    g.shadowColor = "rgba(2,16,12,.8)";
    g.shadowBlur = P * 0.05;
    g.shadowOffsetY = 3000;
    g.fillRect(-CW, -CH / 2 - 6000, CW * 2, CH);
  });

  // The leaves in order: [front, back]. The cover is the first. The later pages are painted
  // one a frame while the book is still shut, so the scene starts at once.
  const LEAVES = [
      [cover, boards[0]],
      [story(0), story(1)],
    ],
    later = [2, 3, 4, 5, 6, 7],
    paintNext = () => {
      const i = later.shift(),
        n = 1 + (i >> 1);
      (LEAVES[n] ??= [])[i % 2] = i < 7 ? story(i) : blessing();
    };
  const TURN = [
    [0.13, 0.34],
    [0.3, 0.49],
    [0.42, 0.61],
    [0.54, 0.73],
    [0.66, 0.87],
  ];

  const under = live(),
    num = number(
      c,
      root,
      CX + P * 0.51,
      CY - PH / 2 + P * 0.6,
      c.fit(P * 0.98),
      `color:${INK};text-shadow:none;visibility:hidden`,
    );
  c.final(num);
  // For the reveal: once it sets `out`, the last page is its own to draw (sheet: that page
  // without the shade of the spine) and the book here closes and sinks away.
  const rv = (num.rv = {
    P,
    PH,
    out: 0,
    sheet: () =>
      pic(P, PH, 0, 0, k * 1.4, (g) => {
        put(g, blank, 0, 0);
        ending(g);
      }),
    page: last,
  });
  const over = live();

  /** Leaf i part way over, q 0 to 1, its spine at x: strips along the bend of the page. */
  const bent = (g, i, q, x) => {
    const [face, rear] = LEAVES[i],
      board = i === 0,
      w = board ? CW : P,
      h = board ? CH : PH,
      n = 46,
      F = P * 6.5,
      lag = board ? 0 : 0.42;
    let px = 0,
      pz = 0,
      sx = x,
      sp = 1,
      from = 0,
      angle = 0;
    for (let j = 0; j < n; j++) {
      // The outer edge is pulled over first, and the rest of the page follows it.
      const s = (j + 0.5) / n;
      angle = Math.PI * easeInOut(clamp(q * (1 + lag) - lag * (1 - s), 0, 1));
      px += (Math.cos(angle) * w) / n;
      pz += (Math.sin(angle) * w) / n;
      // On whole pixels, so the strips meet without a seam.
      const p = F / (F - pz),
        nx = Math.round((x + px * p) * k) / k,
        front = nx > sx,
        part = front ? face : rear,
        wide = Math.abs(nx - sx);
      if (!wide) continue;
      const hh = h * p,
        left = Math.min(nx, sx),
        to = (j + 1) / n,
        lift = Math.sin(angle);
      g.drawImage(
        part.cv,
        (front ? from : 1 - to) * part.cv.width,
        0,
        (to - from) * part.cv.width,
        part.cv.height,
        left,
        CY - hh / 2,
        wide,
        hh,
      );
      g.fillStyle = `rgba(46,30,12,${front ? 0.5 * lift * lift : 0.26 * lift})`;
      g.fillRect(left, CY - hh / 2, wide, hh);
      sx = nx;
      sp = p;
      from = to;
    }
    // The thickness of the board or the paper at the free edge.
    const thick = (board ? P * 0.022 : 1.2) * Math.abs(Math.sin(angle)) + 0.4;
    g.fillStyle = board ? "#4a2c1c" : "#fffaf0";
    g.fillRect(sx - thick / 2, CY - (h * sp) / 2, thick, h * sp);
  };
  /** The soft shade a lifted page throws on the page it leaves or comes down on. */
  const shade = pic(100, 10, 0, 5, 1, (g) => {
    g.fillStyle = lin(g, 0, 0, 100, 0, [
      [0, "rgba(40,24,6,.55)"],
      [0.5, "rgba(40,24,6,.24)"],
      [1, "rgba(40,24,6,0)"],
    ]);
    g.fillRect(0, -5, 100, 10);
  });

  /** The book after its last page has gone: shuts its covers and drops off the stage. */
  const close = (g, f, since) => {
    const v = 1 - smooth(span(since, 90, 520)),
      x = CX - (P / 2) * smooth(span(since, 200, 560)),
      dy = H * 1.02 * span(since, 430, 900) ** 2;
    for (const q of [g, f]) q.translate(0, dy);
    const wide = Math.max(0, -Math.cos(Math.PI * easeInOut(v)));
    putAt(g, shadow, x + (CW / 2) * (1 - wide) + P * 0.02, CY + P * 0.035, {
      sx: (1 + wide) / 2,
      sy: 1,
    });
    put(g, boards[1], x, CY);
    // The pages lie inside the cover: over it on the left, under it on the right.
    if (v >= 0.5) bent(f, 0, v, x);
    if (v > 0) bent(f, LEAVES.length - 1, v, x);
    if (v < 0.5) bent(f, 0, v, x);
  };

  const step = (t, dt) => {
    under.begin(t, dt);
    over.begin(t, dt);
    const g = under.g,
      f = over.g,
      p = t / D;
    if (rv.out) return close(g, f, performance.now() - rv.out);
    const come = easeBack(span(p, 0, 0.16)),
      q = TURN.map(([a, b]) => span(p, a, b)),
      opened = smooth(span(p, 0.12, 0.34)),
      x = CX - (P / 2) * (1 - opened),
      dy = (1 - come) * H * 0.35,
      scale = 0.86 + 0.14 * come;
    for (const v of [g, f]) {
      v.translate(x, CY + dy);
      v.scale(scale, scale);
      v.translate(-x, -CY);
    }
    // The pages of a leaf are there before it, or the one on it, moves.
    const due = 2 * q.findLastIndex((v) => v > 0) + 1;
    if (later.length) paintNext();
    while (later.length && later[0] <= due) paintNext();
    const through = q.slice(1).reduce((a, v) => a + v, 0) / 4,
      // The whole block of pages, shared between the two sides.
      T = P * 0.022,
      tr = T * (1 - through * 0.7),
      tl = T * through * 0.7;

    // The shadow is as wide as what lies open.
    const left = Math.max(0, -Math.cos(Math.PI * easeInOut(q[0])));
    putAt(g, shadow, x + (CW / 2) * (1 - left) + P * 0.02, CY + P * 0.035, {
      sx: (1 + left) / 2,
      sy: 1,
    });
    putAt(g, boards[1], x, CY, { sx: 1 });
    putAt(g, edges, x + P - 0.5, CY, { sx: tr / 40, sy: 1 });
    put(g, last, x, CY);
    if (q[0] === 1) {
      put(g, boards[0], x, CY);
      if (tl > 1) putAt(g, edges, x - P + 0.5, CY, { sx: -tl / 40, sy: 1 });
    }

    // Lying flat: the next page on the right, the last one turned on the left.
    const next = q.findIndex((v) => v <= 0),
      done = q.lastIndexOf(1);
    if (next > 0) put(f, LEAVES[next][0], x, CY);
    if (next === 0) put(f, cover, x, CY);
    if (done > 0) put(f, LEAVES[done][1], x, CY);
    const going = q.map((v, i) => [v, i]).filter(([v]) => v > 0 && v < 1);
    for (const [v, i] of going) {
      const lift = Math.sin(Math.PI * easeInOut(v));
      if (v < 0.6)
        putAt(f, shade, x, CY, {
          sx: (P / 100) * (0.35 + 0.6 * lift),
          sy: PH / 10,
          o: lift,
        });
      if (v > 0.4 && i)
        putAt(f, shade, x, CY, {
          sx: (-P / 100) * (0.35 + 0.6 * lift),
          sy: PH / 10,
          o: lift,
        });
    }
    // On the right the earlier leaf is on top, on the left the later one.
    for (const [v, i] of [...going].reverse()) if (v < 0.5) bent(f, i, v, x);
    for (const [v, i] of going) if (v >= 0.5) bent(f, i, v, x);
    num.style.visibility = q[4] > 0 ? "visible" : "hidden";
  };
  await play(c, step, 1100);
}
