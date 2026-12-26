// The hall of the stage lights (stageLights.js), after photographs of the church on the day before
// the party: the stage with its red curtain, the cross, the garland and the prizes before it, and,
// from the stage, the hall with its pews. Both are painted once, in full light; how much of them is
// seen is for the light (stageLightsRig.js). All of it is in the space of a picture 1600 x 900.
import { berry, snowflake, TAU } from "../paintKit.js";
import { box, disc, lerp, lin, pic, poly, rad } from "./kit.js";
import { darker, dice, lighter } from "./stageLightsPeople.js";

export const PW = 1600,
  PH = 900;
/** How far the pictures go on past that, for the camera. */
export const PAST = 60;
/** A picture of the whole view, k times as fine. */
const view = (k, paint) => pic(PW + PAST * 2, PH + PAST * 2, PAST, PAST, k, paint);
const L = -PAST,
  R = PW + PAST,
  T = -PAST,
  B = PH + PAST;

const line = (g, c, w, ...pts) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};
const face = (g, c, ...pts) => {
  poly(g, pts);
  g.fillStyle = c;
  g.fill();
};
const both = (fn) => {
  fn((x) => x, 1);
  fn((x) => PW - x, -1);
};

/** Cloth hanging in folds from y0 to y1; edge(x) moves its hem. */
function folds(g, x0, x1, y0, y1, n, [dark, mid, light], d, hem = 0) {
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w,
      bow = d(-0.16, 0.16) * w,
      a = d(0.3, 0.5),
      foot = y1 + (i % 2 ? hem : 0);
    g.fillStyle = lin(g, x, 0, x + w, 0, [
      [0, dark],
      [a * 0.5, mid],
      [a, light],
      [a + 0.22, mid],
      [1, dark],
    ]);
    g.beginPath();
    g.moveTo(x - 0.4, y0);
    g.bezierCurveTo(x - 0.4 + bow, lerp(y0, y1, 0.4), x - 0.4 - bow, lerp(y0, y1, 0.7), x - 0.4, foot);
    g.quadraticCurveTo(x + w / 2, foot + hem * 0.8, x + w + 0.4, foot);
    g.bezierCurveTo(x + w + 0.4 - bow, lerp(y0, y1, 0.7), x + w + 0.4 + bow, lerp(y0, y1, 0.4), x + w + 0.4, y0);
    g.fill();
  }
}

/* ---------- the stage ---------- */

const VELVET = ["#5d0a1a", "#a5162d", "#d5344a"],
  WINE = ["#2f0810", "#64121f", "#8a2432"];
/** The front edge of the stage, and where people stand on it. */
export const FRONT = 690;

/** A pointed leaf of holly along a. */
function holly(g, x, y, r, a, c) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.beginPath();
  g.moveTo(0, 0);
  for (const m of [1, -1]) {
    const p = m > 0 ? [0.25, 0.5, 0.75, 1] : [0.75, 0.5, 0.25, 0];
    for (const q of p) {
      const w = q === 1 || q === 0 ? 0 : 0.27 * r * m;
      g.quadraticCurveTo((q - 0.12 * m) * r, w * 0.35, q * r, w);
    }
  }
  g.fillStyle = c;
  g.fill();
  line(g, "#e9f3e255", r * 0.05, [0, 0], [r * 0.9, 0]);
  g.restore();
}
function poinsettia(g, x, y, r, d) {
  for (const [n, q, c] of [
    [6, 1.12, "#1f4a38"],
    [8, 1, "#8d1426"],
    [7, 0.74, "#c22a3c"],
    [5, 0.46, "#e2505a"],
  ]) {
    const a0 = d(TAU);
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * TAU;
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(r * q * 0.5, -r * q * 0.36, r * q, 0);
      g.quadraticCurveTo(r * q * 0.5, r * q * 0.36, 0, 0);
      g.fill();
      g.restore();
    }
  }
  g.fillStyle = "#e9dcb0";
  for (let i = 0; i < 4; i++) {
    disc(g, x + d(-0.12, 0.12) * r, y + d(-0.12, 0.12) * r, r * 0.06);
    g.fill();
  }
}
/** Tinsel along a curve from a to b that hangs down by `low`. */
function swag(g, a, b, low, d) {
  const at = (q) => [lerp(a[0], b[0], q), lerp(a[1], b[1], q) + low * 4 * q * (1 - q)],
    n = 210;
  for (const [c, len, w] of [
    ["#0d2b24", 17, 1.7],
    ["#1f5445", 15, 1.3],
    ["#5f9c8a", 13, 0.9],
    ["#b9d3ce", 13, 0.55],
  ]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const [x, y] = at(d()),
        t = d(TAU),
        l = len * d(0.45, 1);
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(t) * l, y + Math.sin(t) * l);
    }
    g.stroke();
  }
  return at;
}
function present(g, x, y, w, h, c, bow) {
  // Its foot is at y, with a side and a lid.
  g.fillStyle = lin(g, x, 0, x + w, 0, [
    [0, lighter(c, 0.22)],
    [0.6, c],
    [1, darker(c, 0.35)],
  ]);
  g.fillRect(x, y - h, w, h);
  face(g, darker(c, 0.42), [x + w, y - h], [x + w * 1.22, y - h - w * 0.1], [x + w * 1.22, y - w * 0.12], [x + w, y]);
  face(g, lighter(c, 0.34), [x, y - h], [x + w * 0.22, y - h - w * 0.1], [x + w * 1.22, y - h - w * 0.1], [x + w, y - h]);
  g.fillStyle = bow;
  g.fillRect(x + w * 0.42, y - h, w * 0.15, h);
  face(g, bow, [x + w * 0.42, y - h], [x + w * 0.64, y - h - w * 0.1], [x + w * 0.79, y - h - w * 0.1], [x + w * 0.57, y - h]);
  for (const m of [-1, 1]) {
    g.beginPath();
    g.ellipse(x + w * 0.61 + m * w * 0.15, y - h - w * 0.13, w * 0.17, w * 0.08, m * -0.5, 0, TAU);
    g.fillStyle = lighter(bow, m > 0 ? 0 : 0.25);
    g.fill();
  }
}
/** A plush toy sitting at x, y. */
function plush(g, x, y, r, c, ears) {
  const pale = lighter(c, 0.5),
    ball = (X, Y, rx, ry, col) => {
      disc(g, X, Y, rx, ry);
      g.fillStyle = rad(g, X - rx * 0.4, Y - ry * 0.5, 0, X, Y, Math.max(rx, ry) * 1.2, [
        [0, lighter(col, 0.3)],
        [0.6, col],
        [1, darker(col, 0.3)],
      ]);
      g.fill();
    };
  for (const m of [-1, 1]) {
    if (ears === "long") ball(x + m * r * 0.36, y - r * 2.5, r * 0.2, r * 0.66, c);
    else ball(x + m * r * 0.55, y - r * 2.02, r * 0.27, r * 0.27, c);
    ball(x + m * r * 0.72, y - r * 0.18, r * 0.36, r * 0.28, c);
    ball(x + m * r * 0.82, y - r * 0.8, r * 0.24, r * 0.4, c);
  }
  ball(x, y - r * 0.6, r * 0.78, r * 0.7, c);
  ball(x, y - r * 0.55, r * 0.46, r * 0.44, pale);
  ball(x, y - r * 1.55, r * 0.74, r * 0.64, c);
  disc(g, x, y - r * 1.38, r * 0.3, r * 0.22);
  g.fillStyle = pale;
  g.fill();
  g.fillStyle = "#2a1d24";
  for (const [X, Y, q] of [
    [-0.28, -1.62, 0.075],
    [0.28, -1.62, 0.075],
    [0, -1.44, 0.09],
  ]) {
    disc(g, x + X * r, y + Y * r, q * r);
    g.fill();
  }
}
function bicycle(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineCap = g.lineJoin = "round";
  for (const X of [0, 88]) {
    g.strokeStyle = "#17161f";
    g.lineWidth = 5;
    disc(g, X, -32, 30);
    g.stroke();
    g.strokeStyle = "#c9ccd8";
    g.lineWidth = 0.8;
    for (let i = 0; i < 12; i++) line(g, "#c9ccd899", 0.8, [X, -32], [X + Math.cos((i / 12) * TAU) * 28, -32 + Math.sin((i / 12) * TAU) * 28]);
  }
  line(g, "#2c4c93", 5.5, [0, -32], [30, -72], [72, -76], [40, -32], [0, -32]);
  line(g, "#2c4c93", 5.5, [30, -76], [40, -32]);
  line(g, "#5577c4", 5, [88, -32], [70, -88]);
  line(g, "#23222e", 6, [22, -82], [40, -82]);
  line(g, "#c9ccd8", 3.6, [70, -88], [62, -98], [50, -94]);
  // Its basket.
  face(g, "#3a3a48", [76, -88], [108, -88], [102, -62], [80, -62]);
  for (let i = 0; i < 6; i++) line(g, "#9a9cab", 1, [77 + i * 6, -88], [81 + i * 4.3, -62]);
  for (let i = 0; i < 4; i++) line(g, "#9a9cab", 1, [77 + i, -86 + i * 7], [107 - i * 1.5, -86 + i * 7]);
  // A bow on it: it is a present.
  g.fillStyle = "#b5273a";
  for (const m of [-1, 1]) {
    disc(g, 51 + m * 9, -78, 10, 6, m * 0.4);
    g.fill();
  }
  disc(g, 51, -77, 4);
  g.fill();
  g.restore();
}
/** A lamp on the wall. */
function sconce(g, x, y) {
  g.fillStyle = "#c9a56b";
  g.fillRect(x - 9, y - 26, 18, 52);
  g.fillStyle = lin(g, 0, y - 22, 0, y + 22, [
    [0, "#fff3dc"],
    [1, "#f1cfa0"],
  ]);
  g.fillRect(x - 6, y - 21, 12, 42);
  line(g, "#8a6a3c", 1.4, [x, y - 21], [x, y + 21]);
}
/** Quilts in clear cases, on a pile. */
function quilts(g, x, y, w, n, d) {
  for (let i = 0; i < n; i++) {
    const c = ["#466a58", "#7a3340", "#4c5f86", "#8f7468", "#5d7f78"][i % 5],
      Y = y - i * 17,
      X = x + d(-4, 4);
    box(g, X, Y - 17, w, 17, 6);
    g.fillStyle = lin(g, 0, Y - 17, 0, Y, [
      [0, lighter(c, 0.36)],
      [0.4, c],
      [1, darker(c, 0.4)],
    ]);
    g.fill();
    for (let j = 1; j < 8; j++) line(g, "#fff6e63a", 3.4, [X + (j * w) / 8, Y - 14], [X + (j * w) / 8 + 5, Y - 4]);
    line(g, "#ffffff70", 1.2, [X + 8, Y - 14.500], [X + w * 0.7, Y - 14.500]);
  }
}

/** The stage from the hall. */
export const paintStage = (k) =>
  view(k, (g) => {
    const d = dice(12);
    /* The ceiling, with its beams. */
    g.fillStyle = lin(g, 0, T, 0, 190, [
      [0, "#d9b7a4"],
      [1, "#b98a7c"],
    ]);
    g.fillRect(L, T, R - L, 260);
    for (let i = -9; i <= 9; i++) line(g, "#8d6a6255", 1.5, [800 + i * 92, 180], [800 + i * 210, T]);
    for (const y of [-24, 34, 84, 126, 160]) line(g, "#8d6a6255", 1.5, [L, y], [R, y]);
    for (const x of [430, 1170]) {
      const out = x < 800 ? -1 : 1;
      face(g, "#c69c8c", [x - 34, 176], [x + 34, 176], [x + 60 + out * 210, T], [x - 60 + out * 210, T]);
      const e = out < 0 ? 1 : -1;
      face(g, "#97705f", [x + e * 34, 176], [x + e * 34 + e * 16, 150], [x + e * 60 + out * 210 + e * 70, T], [x + e * 60 + out * 210, T]);
    }
    g.fillStyle = lin(g, 0, 116, 0, 180, [
      [0, "#e8d9c8"],
      [1, "#bda695"],
    ]);
    g.fillRect(L, 122, R - L, 58);
    for (let x = 40; x < 1600; x += 152) line(g, "#8d776a88", 1.5, [x, 122], [x, 180]);
    /* The walls at both sides, padded and studded, with a screen. */
    both((x, m) => {
      const [a, b] = m > 0 ? [L, 132] : [PW - 132, R];
      g.fillStyle = lin(g, 0, 180, 0, 800, [
        [0, "#5d3f2c"],
        [1, "#3a261c"],
      ]);
      g.fillRect(a, 180, b - a, 640);
      g.save();
      g.beginPath();
      g.rect(a, 180, b - a, 640);
      g.clip();
      for (let i = -16; i < 30; i++) {
        line(g, "#2a1a14aa", 1.6, [a + i * 34, 180], [a + i * 34 + 640, 820]);
        line(g, "#8a644a55", 1.2, [a + i * 34, 820], [a + i * 34 + 640, 180]);
      }
      g.fillStyle = "#f2e3c4";
      for (let j = 0; j < 38; j++)
        for (let i = 0; i < 12; i++) {
          disc(g, a + i * 34 + (j % 2) * 17, 180 + j * 17, 1.3);
          g.fill();
        }
      g.restore();
      const X = m > 0 ? -34 : PW - 90;
      box(g, X, 252, 124, 196, 4);
      g.fillStyle = "#0a0a12";
      g.fill();
      box(g, X + 5, 257, 114, 186, 2);
      g.fillStyle = lin(g, 0, 257, 0, 443, [
        [0, "#28325c"],
        [1, "#141a38"],
      ]);
      g.fill();
      g.strokeStyle = "#dfe8ff";
      for (let i = 0; i < 7; i++) snowflake(g, X + 18 + d(88), 272 + d(150), 4 + d(7));
    });
    /* Round the opening. */
    g.fillStyle = "#7d5a45";
    g.fillRect(132, 180, 1336, 26);
    line(g, "#c7a27f", 2, [132, 205], [1468, 205]);
    both((x) => {
      g.fillStyle = lin(g, x(132), 0, x(164), 0, [
        [0, "#b18c74"],
        [1, "#83604c"],
      ]);
      g.fillRect(Math.min(x(132), x(164)), 206, 32, 510);
    });
    /* Inside: a strip of ceiling, the side walls with a door, and the curtain. */
    face(g, "#8e2a34", [164, 206], [1436, 206], [1262, 240], [338, 240]);
    both((x) => {
      face(g, "#d3b1a4", [x(164), 206], [x(396), 236], [x(396), 602], [x(164), 700]);
      face(g, "#5a3020", [x(300), 300], [x(352), 304], [x(352), 612], [x(300), 634]);
      line(g, "#8d5a3e", 2.5, [x(300), 634], [x(300), 300], [x(352), 304], [x(352), 612]);
    });
    folds(g, 384, 1216, 236, 604, 46, VELVET, d);
    g.fillStyle = lin(g, 0, 236, 0, 604, [
      [0, "#2a020a66"],
      [0.16, "#2a020a00"],
      [0.85, "#2a020a00"],
      [1, "#2a020a77"],
    ]);
    g.fillRect(384, 236, 832, 368);
    // What hangs before it on threads: flakes of snow, and globes of clear film.
    g.shadowColor = "#30000a88";
    g.shadowBlur = 5 * k;
    g.shadowOffsetX = 4 * k;
    g.shadowOffsetY = 4 * k;
    g.strokeStyle = "#f7f4fb";
    for (const [x, y, r] of [
      [446, 306, 17],
      [520, 512, 14],
      [532, 402, 24],
      [606, 330, 14],
      [668, 420, 17],
      [690, 290, 20],
      [700, 530, 12],
      [900, 384, 26],
      [930, 548, 13],
      [946, 292, 14],
      [1010, 480, 17],
      [1080, 320, 20],
      [1108, 540, 15],
      [1154, 420, 22],
      [590, 566, 10],
      [1040, 390, 10],
      [764, 494, 11],
      [836, 540, 10],
    ])
      snowflake(g, x, y, r);
    g.shadowColor = "transparent";
    for (const [x, y, r] of [
      [470, 392, 15],
      [560, 300, 13],
      [612, 476, 17],
      [706, 356, 14],
      [905, 474, 16],
      [1000, 292, 13],
      [1064, 408, 16],
      [1150, 334, 14],
      [1168, 500, 13],
    ]) {
      line(g, "#ffffff8c", 1, [x, 236], [x, y - r]);
      g.fillStyle = rad(g, x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r, [
        [0, "#ffffff55"],
        [0.5, "#bfe6ee4d"],
        [0.74, "#e4b4eaaa"],
        [0.88, "#aef0dcb8"],
        [1, "#ffffff40"],
      ]);
      disc(g, x, y, r);
      g.fill();
      g.strokeStyle = "#ffffffcc";
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(x, y, r * 0.72, 3.4, 4.5);
      g.stroke();
    }
    // The cross.
    g.save();
    g.shadowColor = "#28000acc";
    g.shadowBlur = 12 * k;
    g.shadowOffsetX = 7 * k;
    g.shadowOffsetY = 7 * k;
    const bar = (x, y, w, h) => {
      g.fillStyle = w > h
        ? lin(g, 0, y, 0, y + h, [[0, "#e6cf9c"], [0.3, "#a9854b"], [1, "#4d3619"]])
        : lin(g, x, 0, x + w, 0, [[0, "#6d4f26"], [0.3, "#e6cf9c"], [0.55, "#a9854b"], [1, "#4d3619"]]);
      g.fillRect(x, y, w, h);
    };
    bar(791, 252, 18, 182);
    g.shadowColor = "transparent";
    bar(746, 298, 108, 17);
    g.fillStyle = "#c5a367";
    g.fillRect(791, 298, 18, 17);
    g.restore();
    // White drapes, tied back with red.
    both((x, m) => {
      const n = 48,
        X = x,
        // Where the thread q of the cloth runs: together at the bow, wide above and below.
        edge = (q) => [334 + q * 118, 346 + q * 26, 322 + q * 78];
      for (let i = 0; i < n; i++) {
        const [a, w, f] = edge(i / n),
          [a1, w1, f1] = edge((i + 1.15) / n),
          v = 0.5 + 0.5 * Math.sin((i / n) * TAU * 6.500 + 0.6);
        g.fillStyle = `rgb(${lerp(158, 255, v)},${lerp(164, 250, v)},${lerp(192, 252, v)})`;
        g.beginPath();
        g.moveTo(X(a), 224);
        g.bezierCurveTo(X(a), 370, X(w + (a - w) * 0.25), 430, X(w), 488);
        g.quadraticCurveTo(X(f), 534, X(f), 614 + v * 4);
        g.lineTo(X(f1), 614 + v * 4);
        g.quadraticCurveTo(X(f1), 534, X(w1), 488);
        g.bezierCurveTo(X(w1 + (a1 - w1) * 0.25), 430, X(a1), 370, X(a1), 224);
        g.fill();
      }
      // The bow.
      const c = X(359);
      for (const q of [-1, 1]) {
        face(g, "#8f1a2c", [c, 490], [c + q * 10, 494], [c + q * 25, 548], [c + q * 15, 541], [c + q * 6, 551]);
        g.beginPath();
        g.moveTo(c, 490);
        g.bezierCurveTo(c + q * 14, 464, c + q * 36, 466, c + q * 34, 488);
        g.bezierCurveTo(c + q * 34, 508, c + q * 14, 506, c, 490);
        g.fillStyle = lin(g, 0, 468, 0, 506, [
          [0, "#dc4a58"],
          [1, "#97192b"],
        ]);
        g.fill();
        line(g, "#6d0f1f", 1.6, [c + q * 6, 489], [c + q * 23, 484]);
      }
      box(g, c - 7, 481, 14, 18, 5);
      g.fillStyle = "#c22c3e";
      g.fill();
    });
    /* The floor of the stage. */
    g.fillStyle = lin(g, 0, 598, 0, FRONT, [
      [0, "#8e1522"],
      [0.4, "#c02230"],
      [1, "#d43a40"],
    ]);
    poly(g, [[372, 600], [1228, 600], [1410, FRONT], [190, FRONT]]);
    g.fill();
    g.save();
    g.clip();
    g.globalAlpha = 0.22;
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = i % 2 ? "#ff9c90" : "#4e0710";
      g.fillRect(d(190, 1410), d(600, FRONT), d(1, 4), 0.8);
    }
    g.restore();
    /* Before the opening: dark curtains with snow on them. */
    both((x) => {
      const a = Math.min(x(164), x(284));
      folds(g, a, a + 120, 206, 694, 9, WINE, d, 3);
      g.strokeStyle = "#efe9f2dd";
      for (let i = 0; i < 6; i++) snowflake(g, a + (i % 2 ? 38 : 82) + d(-12, 12), 300 + i * 60 + d(-12, 12), d(9, 21));
    });
    /* Below the edge: gathered cloth, steps, and the floor of the hall. */
    g.fillStyle = lin(g, 0, 772, 0, B, [
      [0, "#d9d6d2"],
      [1, "#f1eeea"],
    ]);
    g.fillRect(L, 772, R - L, B - 772);
    for (let i = -20; i <= 20; i++) line(g, "#a9a5a555", 1.4, [800 + i * 66, 772], [800 + i * 128, B]);
    for (const y of [788, 812, 844, 888, 940]) line(g, "#a9a5a555", 1.4, [L, y], [R, y]);
    face(g, lin(g, 0, 772, 0, B, [[0, "#97141f"], [1, "#c92b33"]]), [330, 772], [1270, 772], [1470, B], [130, B]);
    folds(g, 300, 1300, FRONT, 774, 58, ["#4c0a14", "#8d1a27", "#b23240"], d);
    both((x) => {
      g.fillStyle = "#4d0b15";
      g.fillRect(Math.min(x(132), x(330)), 684, 198, 90);
      for (let i = 0; i < 4; i++) {
        const y = FRONT + i * 26,
          a = 176 - i * 34;
        face(g, lin(g, 0, y - 10, 0, y, [[0, "#b42330"], [1, "#dc4649"]]), [x(a), y], [x(330), y], [x(330), y - 10], [x(a + 10), y - 10]);
        face(g, lin(g, 0, y, 0, y + 26, [[0, "#8d1522"], [1, "#6a0d18"]]), [x(a), y], [x(330), y], [x(330), y + 26], [x(a), y + 26]);
      }
    });
    line(g, "#f0a09a88", 2, [190, FRONT], [1410, FRONT]);
    for (const x of [109, 1491]) sconce(g, x, 330);
    /* The garland along the top. */
    const top = [150, 370, 585, 800, 1015, 1230, 1450].map((x) => [x, 196]);
    for (let i = 0; i < 6; i++) {
      const at = swag(g, top[i], top[i + 1], 40, d);
      if (i < 5 && i > 0)
        for (let j = 0; j < 26; j++) {
          const [x, y] = at(d(0.08, 0.92));
          holly(g, x + d(-8, 8), y + d(4, 22), d(13, 19), d(TAU), j % 3 ? "#2f6a50" : "#cfe0cd");
          if (j % 4 === 0) berry(g, x + d(-8, 8), y + d(6, 22), 3.2);
        }
    }
    for (const [x, y] of top) for (let i = 0; i < 2; i++) swag(g, [x - 14, y - 8 + i * 6], [x + 14, y - 8 + i * 6], 10, d);
    /* Flowers along the edge, and the prizes. */
    for (let i = 0; i < 30; i++) {
      const x = 352 + i * 30.900;
      for (let j = 0; j < 4; j++) holly(g, x + d(-6, 6), FRONT + 8, d(15, 22), d(-2.8, -0.3), j % 2 ? "#24573f" : "#17402f");
    }
    for (let i = 0; i < 30; i++) poinsettia(g, 352 + i * 30.900, FRONT - 1 + d(-7, 5), d(14, 20), d);
    both((x) => {
      poinsettia(g, x(150), FRONT - 22, 24, d);
      poinsettia(g, x(118), FRONT - 6, 20, d);
    });
    // Left: a bicycle, quilts, and a table of plush toys.
    bicycle(g, 210, 826, 0.98);
    const cloth = lin(g, 0, 736, 0, 820, [[0, "#ffffff"], [1, "#b8b6c2"]]);
    face(g, cloth, [398, 744], [642, 744], [650, 816], [390, 816]);
    for (let i = 1; i < 9; i++) line(g, "#8f8fa455", 3, [398 + i * 27, 752], [394 + i * 28, 814]);
    face(g, "#f7f4f2", [404, 732], [634, 732], [642, 746], [398, 746]);
    plush(g, 436, 742, 23, "#8a6a58");
    plush(g, 484, 744, 25, "#cfc7d6", "long");
    plush(g, 534, 742, 24, "#6f86a8");
    plush(g, 582, 744, 25, "#b98f92", "long");
    plush(g, 620, 744, 19, "#7d9c8d");
    quilts(g, 372, 852, 104, 4, d);
    present(g, 500, 858, 52, 44, "#8c2f3c", "#eadcc0");
    present(g, 572, 862, 38, 30, "#2f5f6c", "#eadcc0");
    // Right: boxes and bags.
    present(g, 1010, 856, 60, 62, "#2b5a4a", "#eadcc0");
    present(g, 1090, 862, 48, 40, "#a9515f", "#f3ead8");
    present(g, 1040, 794, 44, 34, "#d9cfbd", "#8c2f3c");
    plush(g, 1176, 862, 32, "#a8836c");
    quilts(g, 1216, 852, 112, 5, d);
    present(g, 1346, 858, 50, 52, "#4a4f86", "#eadcc0");
    present(g, 1358, 806, 36, 26, "#8c2f3c", "#eadcc0");
  });

/* ---------- the hall from the stage ---------- */

/** The lamps on the beam at the back of the hall, which shine at the stage. */
export const BACK_LAMPS = [
  [286, 214],
  [352, 214],
  [716, 224],
  [800, 212],
  [884, 224],
  [1248, 214],
  [1314, 214],
];
const PEW = "#5a2618";

export const paintHall = (k) =>
  view(k, (g) => {
    const d = dice(31);
    /* The ceiling: panels between deep beams that run to the back. */
    g.fillStyle = lin(g, 0, T, 0, 250, [
      [0, "#c98f7a"],
      [1, "#e2b79a"],
    ]);
    g.fillRect(L, T, R - L, 330);
    for (let i = -10; i <= 10; i++) line(g, "#7a4d4166", 1.8, [800 + i * 70, 190], [800 + i * 260, T]);
    for (const y of [-30, 22, 66, 102, 132, 157, 178]) line(g, "#7a4d4166", 1.8, [L, y], [R, y]);
    both((x) => {
      face(g, "#f0d9c0", [x(560), 192], [x(620), 192], [x(520), T], [x(330), T]);
      face(g, "#bd7f6a", [x(470), 192], [x(560), 192], [x(330), T], [x(80), T]);
      for (let i = 1; i < 6; i++) line(g, "#9b6a5866", 1.5, [x(lerp(560, 330, i / 6)), lerp(192, T, i / 6)], [x(lerp(620, 520, i / 6)), lerp(192, T, i / 6)]);
    });
    for (const [x, y, w] of [
      [800, 60, 330],
      [800, 146, 230],
      [190, 146, 220],
      [1410, 146, 220],
    ]) {
      box(g, x - w / 2, y - 9, w, 18, 3);
      g.fillStyle = "#e9d6c3";
      g.fill();
      box(g, x - w / 2 + 12, y + 2, w - 24, 6, 3);
      g.fillStyle = "#fff9ee";
      g.fill();
    }
    /* The beam across, with the lamps on their rails. */
    g.fillStyle = lin(g, 0, 190, 0, 262, [
      [0, "#e8d2ba"],
      [1, "#c39a80"],
    ]);
    g.fillRect(L, 190, R - L, 58);
    g.fillStyle = "#8a5844";
    g.fillRect(L, 248, R - L, 20);
    for (const x of [319, 800, 1281]) {
      line(g, "#f7eee0", 4, [x - 118, 210], [x + 118, 210]);
      line(g, "#f7eee0", 4, [x - 118, 230], [x + 118, 230]);
    }
    for (const [x, y] of BACK_LAMPS) {
      box(g, x - 9, y - 12, 18, 22, 5);
      g.fillStyle = "#2b2730";
      g.fill();
    }
    /* The back wall: paper with leaves, curtains, and glass doors with the evening behind. */
    g.fillStyle = "#9aa58d";
    g.fillRect(L, 268, R - L, 330);
    g.strokeStyle = "#6f7c66";
    for (let i = 0; i < 330; i++) {
      const x = d(L, R),
        y = d(270, 520),
        r = d(5, 9);
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(x, y, r, d(TAU), d(TAU) + 2.4);
      g.moveTo(x - r, y);
      g.quadraticCurveTo(x, y - r, x + r, y + r * 0.4);
      g.stroke();
    }
    for (const [x, art] of [
      [560, "house"],
      [952, "snowman"],
    ]) {
      g.fillStyle = "#4b2f24";
      g.fillRect(x - 6, 296, 100, 220);
      g.fillStyle = lin(g, 0, 300, 0, 500, [
        [0, "#cfeaf4"],
        [0.5, "#7fb0d2"],
        [1, "#44659c"],
      ]);
      g.fillRect(x, 302, 41, 210);
      g.fillRect(x + 47, 302, 41, 210);
      g.strokeStyle = "#ffffff";
      for (let i = 0; i < 6; i++) snowflake(g, x + 8 + d(74), 350 + d(70), 4 + d(3));
      if (art === "house") {
        g.fillStyle = "#e6dccb";
        g.fillRect(x + 6, 430, 30, 24);
        face(g, "#a53a45", [x + 1, 432], [x + 21, 412], [x + 41, 432]);
      } else
        for (const [y, r] of [
          [442, 14],
          [420, 10],
        ]) {
          disc(g, x + 68, y, r);
          g.fillStyle = "#ffffff";
          g.fill();
        }
      folds(g, x - 62, x - 6, 288, 520, 6, ["#5c4d49", "#8c7a72", "#b7a598"], d);
      folds(g, x + 94, x + 150, 288, 520, 6, ["#5c4d49", "#8c7a72", "#b7a598"], d);
      for (let i = 0; i < 9; i++) {
        disc(g, x - 50 + i * 24, 290, 14, 13);
        g.fillStyle = i % 2 ? "#b7a598" : "#a08f86";
        g.fill();
      }
    }
    // The door at the end of the aisle, with a wreath on it.
    box(g, 734, 292, 132, 160, [10, 10, 0, 0]);
    g.fillStyle = "#4a2418";
    g.fill();
    for (const x of [742, 802]) {
      box(g, x, 300, 56, 152, [6, 6, 0, 0]);
      g.fillStyle = "#8a4d33";
      g.fill();
      for (const y of [310, 382]) {
        box(g, x + 9, y, 38, 60, 3);
        g.fillStyle = "#74402b";
        g.fill();
      }
    }
    for (let i = 0; i < 34; i++) holly(g, 800 + Math.cos(i) * 23, 346 + Math.sin(i) * 23, 13, i * 1.3, i % 3 ? "#2f6a50" : "#1f4a38");
    for (let i = 0; i < 6; i++) berry(g, 800 + Math.cos(i * 1.05) * 23, 346 + Math.sin(i * 1.05) * 23, 3);
    both((x) => {
      const a = Math.min(x(20), x(96));
      folds(g, a, a + 76, 284, 560, 7, ["#51463f", "#82726a", "#aa988b"], d);
    });
    // Fans on the wall.
    for (const x of [448, 1152]) {
      disc(g, x, 318, 25, 24);
      g.fillStyle = "#3c332f55";
      g.fill();
      g.strokeStyle = "#5e5048";
      g.lineWidth = 1.6;
      for (const r of [25, 18, 11]) {
        disc(g, x, 318, r, r * 0.96);
        g.stroke();
      }
      disc(g, x, 318, 6);
      g.fillStyle = "#cbb27f";
      g.fill();
    }
    // The desk of those who look after sound and light.
    face(g, "#7f9088", [1150, 408], [1330, 402], [1330, 520], [1150, 520]);
    line(g, "#b9c7bd", 3, [1150, 408], [1330, 402]);
    /* Pillars, one with a screen that shows the stage. */
    both((x) => {
      const a = Math.min(x(112), x(204));
      g.fillStyle = lin(g, a, 0, a + 92, 0, [
        [0, "#8d5a43"],
        [0.4, "#c18a69"],
        [1, "#7a4a37"],
      ]);
      g.fillRect(a, 262, 92, 460);
    });
    box(g, 156, 296, 246, 142, 4);
    g.fillStyle = "#0c0a12";
    g.fill();
    g.fillStyle = lin(g, 0, 302, 0, 432, [
      [0, "#6d1322"],
      [1, "#b92a3a"],
    ]);
    g.fillRect(162, 302, 234, 130);
    g.fillStyle = "#d9bd84";
    g.fillRect(276, 322, 6, 58);
    g.fillRect(262, 336, 34, 6);
    g.fillStyle = lin(g, 0, 452, 0, B, [
      [0, "#6a5450"],
      [1, "#2d2126"],
    ]);
    g.fillRect(L, 452, R - L, B - 452);
  });

/** The middle of the aisle, and half its width beside a row whose people are s large. */
export const AISLE = 800;
export const aisleAt = (s) => 62 + 74 * s;
/** The red carpet up the aisle, over the floor and before the pews. */
export const paintAisle = (k) =>
  view(k, (g) => {
    const half = (y) => 34 + (y - 452) * 0.235;
    poly(g, [
      [AISLE - half(452), 452],
      [AISLE + half(452), 452],
      [AISLE + half(B), B],
      [AISLE - half(B), B],
    ]);
    g.fillStyle = lin(g, 0, 452, 0, B, [
      [0, "#7d1420"],
      [1, "#cf2f38"],
    ]);
    g.fill();
    for (const m of [-1, 1]) line(g, "#f0a09a77", 2, [AISLE + m * (half(452) - 3), 452], [AISLE + m * (half(B) - 6), B]);
  });

/** The back of a pew, from its end at the aisle (0, 0) on to the right. */
export const PEW_W = 1000;
export const paintPew = (k) =>
  pic(PEW_W + 20, 190, 20, 6, k, (g) => {
    const d = dice(9);
    g.fillStyle = lin(g, 0, 0, 0, 184, [
      [0, "#b0684a"],
      [0.06, "#83432d"],
      [0.1, "#3d170f"],
      [0.15, PEW],
      [1, "#34130c"],
    ]);
    g.fillRect(0, 0, PEW_W, 184);
    for (let i = 0; i < 70; i++) {
      const y = d(26, 184);
      line(g, i % 2 ? "#c47c5822" : "#1d080633", d(0.6, 2), [d(0, 400), y], [d(500, PEW_W), y + d(-2, 2)]);
    }
    line(g, "#ffd9b866", 2, [0, 1.500], [PEW_W, 1.500]);
    // Its end, with a rounded top.
    box(g, -14, -5, 26, 189, [9, 9, 0, 0]);
    g.fillStyle = lin(g, -14, 0, 12, 0, [
      [0, "#c07a59"],
      [0.3, "#8d4a32"],
      [1, "#4a1f14"],
    ]);
    g.fill();
  });

/** The rail of lamps above the stage, and where they hang. */
export const RAIL_Y = 66;
export const RAIL_LAMPS = [246, 404, 562, 721, 879, 1038, 1196, 1354];
export const paintRail = (k) =>
  pic(1260, 60, 630, 30, k, (g) => {
    for (const y of [-15, 15]) {
      line(g, "#101019", 7, [-620, y], [620, y]);
      line(g, "#4b4a5e", 1.8, [-620, y - 2], [620, y - 2]);
    }
    for (let i = 0; i < 40; i++) line(g, "#1b1a26", 3.4, [-620 + i * 31, i % 2 ? 15 : -15], [-589 + i * 31, i % 2 ? -15 : 15]);
    for (const x of [-620, 620]) line(g, "#101019", 7, [x, -15], [x, 15]);
  });
/** A lamp, pointing down; it turns round 0, 0. */
export const paintLamp = (k) =>
  pic(60, 84, 30, 22, k, (g) => {
    g.fillStyle = lin(g, -20, 0, 20, 0, [
      [0, "#4c4b60"],
      [0.35, "#262533"],
      [1, "#0c0c13"],
    ]);
    g.beginPath();
    g.moveTo(-11, -14);
    g.quadraticCurveTo(0, -22, 11, -14);
    g.lineTo(18, 30);
    g.lineTo(-18, 30);
    g.fill();
    for (let i = 0; i < 4; i++) line(g, "#07070c88", 1.6, [-12 - i, -6 + i * 6], [12 + i, -6 + i * 6]);
    box(g, -21, 28, 42, 9, 3);
    g.fill();
    disc(g, 0, 37, 17, 5);
    g.fillStyle = "#30303e";
    g.fill();
  });
