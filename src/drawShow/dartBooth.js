// The dart stall, shared by the single and the group draw: a Christmas-market stall with a
// striped awning, its wooden wall hung with balloons, and a thrower in a bobble hat seen
// from behind. A dart flies in, the balloon bursts, and the slip of paper that was folded
// inside drops open, pinned to the wall by the dart, with the number on it.
// The stall, the balloons and the thrower are painted once; a frame only moves them.

import { burstBits, paintBalloon, PRINTS } from "./balloonRange.js";
import {
  clamp,
  easeInOut,
  easeOut,
  flying,
  mixUp,
  paintGlow,
  pick,
  put,
  rgba,
  rnd,
  sheet,
  snowflake,
  stage,
  TAU,
} from "./paintKit.js";

// The stall keeps to the stage's own colours: deep green shade, cream, old wood and a soft
// wine red, so it sits in the scene rather than on top of it.
const RED = "#8f3238",
  CREAM = "#ebdfc4";
// Light, body, shade and print of each balloon. No orange, yellow or gold: those are
// wristbands.
const PAINTS = [
  ["#d08a86", "#97393f", "#43141b", "#f0e4ca"],
  ["#8fbfa3", "#3f7d60", "#12372a", "#f0e4ca"],
  ["#fbf4e2", "#e2d5b8", "#8d8468", "#8f3238"],
  ["#a3c8c6", "#4c8583", "#173d3f", "#f0e4ca"],
  ["#e3b9b0", "#b97a75", "#5c2f33", "#f6ecd6"],
  ["#dcebdc", "#a5c4ae", "#4c705d", "#2c5f49"],
  ["#b79bb4", "#75536f", "#331f36", "#f0e4ca"],
  ["#74a58c", "#2a5f49", "#0a2a1f", "#d9cba6"],
  ["#a9bccb", "#5d7b8f", "#23394a", "#f0e4ca"],
];
const PAPERS = ["#f6ecd6", "#cfe0d2", "#a8484c", "#6f9f86"];

const grad = (g, x0, y0, x1, y1, stops) => {
  const q = g.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => q.addColorStop(o, c));
  return q;
};
const poly = (g, pts) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};

/* ---------- the stall ---------- */

// A heap of snow lying along y from x0 to x1, lit from above.
function snowBank(g, x0, x1, y, h) {
  const n = Math.max(4, Math.round((x1 - x0) / (h * 2.6))),
    step = (x1 - x0) / n,
    tops = Array.from({ length: n + 1 }, (_, i) =>
      i % n ? rnd(0.55, 1) * h : h * 0.25,
    );
  const top = () => {
    g.moveTo(x0, y);
    g.quadraticCurveTo(x0 - h * 0.1, y - tops[0], x0 + step * 0.5, y - tops[1]);
    for (let i = 1; i < n; i++)
      g.quadraticCurveTo(
        x0 + step * i,
        y - tops[i] * 1.15,
        x0 + step * (i + 0.5),
        y - (tops[i] + tops[i + 1]) / 2,
      );
    g.quadraticCurveTo(x1 + h * 0.1, y - tops[n], x1, y);
  };
  g.beginPath();
  top();
  // Its underside sags over the edge in a few soft drips.
  for (let i = n; i > 0; i--)
    g.quadraticCurveTo(
      x0 + step * (i - 0.5),
      y + h * rnd(0.12, 0.75),
      x0 + step * (i - 1),
      y,
    );
  g.fillStyle = grad(g, 0, y - h, 0, y + h * 0.5, [
    [0, "#f5f3e6"],
    [0.6, "#dfe5d8"],
    [1, "#93ab9d"],
  ]);
  g.fill();
}

// A sprig of fir: needles off a stem, darker below.
function fir(g, x, y, len, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  for (const [c, dy, w] of [
    ["#0e3527", 0.05, 0.085],
    ["#285e47", 0, 0.06],
    ["#5f9278", -0.03, 0.026],
  ]) {
    g.strokeStyle = c;
    g.lineWidth = len * w;
    g.lineCap = "round";
    g.beginPath();
    for (let i = 0; i < 9; i++) {
      const u = (i / 9) * len,
        s = len * 0.36 * (1 - (i / 9) * 0.6);
      for (const m of [-1, 1]) {
        g.moveTo(u, dy * len);
        g.lineTo(u + s * 0.8, m * s + dy * len);
      }
    }
    g.moveTo(0, dy * len);
    g.lineTo(len * 1.08, dy * len);
    g.stroke();
  }
  g.restore();
}
function berry(g, x, y, r) {
  const q = g.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x, y, r);
  q.addColorStop(0, "#e6b3ac");
  q.addColorStop(0.35, "#a53a41");
  q.addColorStop(1, "#4f161c");
  g.fillStyle = q;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
}

/** The wall, its frame and the counter: everything behind the balloons. */
function paintWall(g, H, B) {
  const { x0, x1, y0, y1 } = B,
    w = x1 - x0,
    ph = H * 0.082;
  g.save();
  g.beginPath();
  g.rect(x0, y0 - H * 0.06, w, H * 1.1 - y0);
  g.clip();
  for (let i = 0, y = y0 - H * 0.06; y < H; i++, y += ph) {
    const tone = pick(["#574a34", "#50442f", "#5e503a", "#4a3f2c"]);
    g.fillStyle = tone;
    g.fillRect(x0, y, w, ph + 1);
    // The grain: long lazy lines, with a knot here and there.
    g.lineWidth = H * 0.0014;
    for (let j = 0; j < 7; j++) {
      const gy = y + ph * rnd(0.1, 0.9),
        d = ph * 0.16;
      g.strokeStyle = j % 2 ? "rgba(16,24,16,.32)" : "rgba(222,206,160,.13)";
      g.beginPath();
      g.moveTo(x0, gy);
      for (let u = 0; u < 5; u++) {
        const a = x0 + (w * (u + 0.5)) / 5,
          b = x0 + (w * (u + 1)) / 5;
        g.quadraticCurveTo(a, gy + rnd(-d, d), b, gy + rnd(-d, d) * 0.4);
      }
      g.stroke();
    }
    for (let j = 0; j < 2; j++) {
      const kx = rnd(x0, x1),
        ky = y + ph * rnd(0.3, 0.7);
      for (const [s, c] of [
        [1, "rgba(20,26,16,.35)"],
        [0.55, "rgba(14,20,12,.5)"],
      ]) {
        g.fillStyle = c;
        g.beginPath();
        g.ellipse(kx, ky, H * 0.013 * s, H * 0.006 * s, 0, 0, TAU);
        g.fill();
      }
    }
    g.fillStyle = "rgba(240,226,184,.14)";
    g.fillRect(x0, y, w, H * 0.0025);
    g.fillStyle = "rgba(6,18,13,.62)";
    g.fillRect(x0, y + ph - H * 0.004, w, H * 0.005);
  }
  // Lamplight from under the awning, and the dark gathering toward the edges.
  const cx = (x0 + x1) / 2;
  g.save();
  g.translate(cx, y0 + H * 0.2);
  g.scale(w / H / 1.05, 1);
  let q = g.createRadialGradient(0, 0, 0, 0, 0, H * 0.72);
  q.addColorStop(0, "rgba(248,226,176,.24)");
  q.addColorStop(0.5, "rgba(240,214,156,.06)");
  q.addColorStop(0.62, "rgba(8,30,23,.14)");
  q.addColorStop(1, "rgba(8,34,26,.8)");
  g.fillStyle = q;
  g.fillRect(-H * 2, -H, H * 4, H * 2.4);
  g.restore();
  // The awning's shadow.
  g.fillStyle = grad(g, 0, y0 - H * 0.03, 0, y0 + H * 0.1, [
    [0, "rgba(5,24,18,.75)"],
    [1, "rgba(5,24,18,0)"],
  ]);
  g.fillRect(x0, y0 - H * 0.06, w, H * 0.2);
  g.restore();

  // Candy-cane posts.
  const pw = H * 0.036;
  for (const px of [x0, x1]) {
    g.save();
    g.beginPath();
    g.rect(px - pw / 2, y0 - H * 0.06, pw, H);
    g.clip();
    g.fillStyle = CREAM;
    g.fillRect(px - pw, 0, pw * 2, H);
    g.fillStyle = RED;
    for (let y = y0 - H * 0.1; y < H * 1.1; y += pw * 1.7)
      (poly(g, [
        [px - pw / 2, y + pw * 0.8],
        [px + pw / 2, y],
        [px + pw / 2, y + pw * 0.8],
        [px - pw / 2, y + pw * 1.6],
      ]),
        g.fill());
    g.fillStyle = grad(g, px - pw / 2, 0, px + pw / 2, 0, [
      [0, "rgba(10,26,20,.55)"],
      [0.28, "rgba(255,248,226,.3)"],
      [0.48, "rgba(255,255,255,0)"],
      [1, "rgba(10,26,20,.62)"],
    ]);
    g.fillRect(px - pw, 0, pw * 2, H);
    g.fillStyle = grad(g, 0, y0 - H * 0.02, 0, y0 + H * 0.07, [
      [0, "rgba(5,24,18,.7)"],
      [1, "rgba(5,24,18,0)"],
    ]);
    g.fillRect(px - pw, y0 - H * 0.06, pw * 2, H * 0.14);
    g.restore();
  }

  // The counter, with fir, berries and a little snow along it.
  const ox = pw * 1.1;
  g.fillStyle = grad(g, 0, y1 - H * 0.05, 0, y1, [
    [0, "rgba(5,24,18,0)"],
    [1, "rgba(5,24,18,.5)"],
  ]);
  g.fillRect(x0, y1 - H * 0.05, w, H * 0.05);
  g.fillStyle = grad(g, 0, y1, 0, H, [
    [0, "#8a7753"],
    [0.24, "#6b5b3e"],
    [0.27, "#2a2a1c"],
    [0.4, "#483e29"],
    [1, "#2a2b1e"],
  ]);
  g.fillRect(x0 - ox, y1, w + ox * 2, H - y1 + 2);
  const n = Math.round((w + ox * 2) / (H * 0.06));
  for (let i = 0; i < n; i++) {
    const x = x0 - ox + ((i + 0.5) / n) * (w + ox * 2),
      m = i % 2 ? 1 : -1;
    fir(
      g,
      x,
      y1 + H * 0.018 + rnd(-1, 1) * H * 0.004,
      H * rnd(0.045, 0.06),
      m > 0 ? rnd(-0.1, 0.35) : Math.PI + rnd(-0.35, 0.1),
    );
  }
  for (let i = 0; i < n; i += 2) {
    const x = x0 - ox + ((i + rnd(0.3, 0.7)) / n) * (w + ox * 2);
    for (let j = 0; j < 3; j++)
      berry(
        g,
        x + rnd(-1, 1) * H * 0.011,
        y1 + H * rnd(0.006, 0.026),
        H * 0.0075,
      );
  }
}

/** The awning, its valance, the snow on top and the wire the lamps hang on. */
function paintAwning(g, H, B, lamps) {
  const { x0, x1, top, y0 } = B,
    over = H * 0.05,
    a = x0 - over,
    b = x1 + over,
    ia = x0 - over * 0.2,
    ib = x1 + over * 0.2,
    fold = y0 - H * 0.022,
    n = 2 * Math.round((b - a) / (H * 0.17)) + 1,
    at = (i, f) => {
      const u = i / n,
        t = ia + (ib - ia) * u;
      return t + (a + (b - a) * u - t) * f;
    };
  g.save();
  g.shadowColor = "rgba(3,16,12,.55)";
  g.shadowBlur = H * 0.03;
  g.shadowOffsetY = H * 0.012;
  g.fillStyle = "#3c171b";
  poly(g, [
    [ia, top],
    [ib, top],
    [b, y0],
    [a, y0],
  ]);
  g.fill();
  g.restore();
  for (let i = 0; i < n; i++) {
    const red = i % 2 === 0,
      l0 = at(i, 0),
      r0 = at(i + 1, 0),
      l1 = at(i, 1),
      r1 = at(i + 1, 1);
    // The slope, catching the light halfway down.
    poly(g, [
      [l0, top],
      [r0 + 0.5, top],
      [r1 + 0.5, fold],
      [l1, fold],
    ]);
    g.fillStyle = grad(
      g,
      0,
      top,
      0,
      fold,
      red
        ? [
            [0, "#5f2027"],
            [0.55, "#9c3c41"],
            [1, "#822d34"],
          ]
        : [
            [0, "#b3a88a"],
            [0.55, "#ece0c5"],
            [1, "#d3c6a6"],
          ],
    );
    g.fill();
    // The valance: a round tongue for each stripe.
    const rx = (r1 - l1) / 2;
    g.beginPath();
    g.moveTo(l1, fold);
    g.lineTo(r1 + 0.5, fold);
    g.lineTo(r1 + 0.5, y0 - H * 0.004);
    g.ellipse(l1 + rx, y0 - H * 0.004, rx, H * 0.026, 0, 0, Math.PI);
    g.closePath();
    g.fillStyle = grad(
      g,
      0,
      fold,
      0,
      y0 + H * 0.024,
      red
        ? [
            [0, "#5a1e25"],
            [0.3, "#8f343a"],
            [1, "#70262d"],
          ]
        : [
            [0, "#a2977a"],
            [0.3, "#e8dcc0"],
            [1, "#c0b393"],
          ],
    );
    g.fill();
    g.strokeStyle = "rgba(12,24,18,.3)";
    g.lineWidth = H * 0.0022;
    g.stroke();
  }
  g.fillStyle = "rgba(255,248,226,.2)";
  g.fillRect(a, fold - H * 0.003, b - a, H * 0.003);
  snowBank(g, ia - H * 0.012, ib + H * 0.012, top + H * 0.006, H * 0.042);
  // The wire and the sockets of the lamps.
  g.strokeStyle = "#1c2a24";
  g.lineWidth = H * 0.003;
  g.beginPath();
  lamps.forEach(([x, y], i) => {
    if (!i) return g.moveTo(x, y);
    const [px, py] = lamps[i - 1];
    g.quadraticCurveTo((px + x) / 2, (py + y) / 2 + H * 0.014, x, y);
  });
  g.stroke();
  for (const [x, y] of lamps) {
    g.fillStyle = "#1c2a24";
    g.fillRect(x - H * 0.004, y - H * 0.002, H * 0.008, H * 0.011);
    const r = H * 0.0088,
      cy = y + H * 0.017,
      q = g.createRadialGradient(x - r * 0.3, cy - r * 0.3, 0, x, cy, r * 1.3);
    q.addColorStop(0, "#ffffff");
    q.addColorStop(0.5, "#fbe9c0");
    q.addColorStop(1, "#c9a872");
    g.fillStyle = q;
    g.beginPath();
    g.ellipse(x, cy, r, r * 1.25, 0, 0, TAU);
    g.fill();
  }
}

/* ---------- the thrower ---------- */

const WOOL = ["#10382b", "#2a604b", "#5f957c"],
  HAT = ["#4d191f", "#96383e", "#c27570"];

// Rows of knitted stitches: little Vs, following the round of the cloth.
function knit(g, x, y, w, h, s, c) {
  g.strokeStyle = c;
  g.lineWidth = s * 0.2;
  g.lineCap = "round";
  g.beginPath();
  for (let v = y; v < y + h; v += s * 0.8)
    for (let u = x; u < x + w; u += s) {
      g.moveTo(u, v);
      g.lineTo(u + s * 0.42, v + s * 0.62);
      g.lineTo(u + s * 0.84, v);
    }
  g.stroke();
}

/** Head and shoulders from behind; r: about the head's half-width. Origin: the neck. */
function paintThrower(r, k) {
  const s = sheet(r * 5.6, r * 6, k),
    { g } = s;
  s.ox = r * 2.8;
  s.oy = r * 3.2;
  g.translate(s.ox, s.oy);
  // The jumper.
  const body = () => {
    g.beginPath();
    g.moveTo(-2.35 * r, 3 * r);
    g.bezierCurveTo(-2.3 * r, 1.3 * r, -2 * r, 0.72 * r, -0.75 * r, 0.3 * r);
    g.quadraticCurveTo(0, 0.1 * r, 0.75 * r, 0.3 * r);
    g.bezierCurveTo(2 * r, 0.72 * r, 2.3 * r, 1.3 * r, 2.35 * r, 3 * r);
    g.closePath();
  };
  g.save();
  body();
  g.clip();
  g.fillStyle = grad(g, -2.3 * r, 0, 2.3 * r, 0, [
    [0, WOOL[0]],
    [0.3, WOOL[1]],
    [0.5, "#316d56"],
    [0.75, WOOL[1]],
    [1, WOOL[0]],
  ]);
  g.fillRect(-3 * r, -r, 6 * r, 5 * r);
  knit(g, -2.6 * r, 0, 5.2 * r, 3 * r, r * 0.13, "rgba(4,34,24,.26)");
  // A band of snowflakes and dots round the shoulders.
  g.strokeStyle = g.fillStyle = CREAM;
  g.lineCap = "round";
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.27,
      X = Math.sin(a) * 2.25 * r,
      Y = 2.75 * r - Math.cos(a) * 1.75 * r;
    g.save();
    g.translate(X, Y);
    g.rotate(a * 0.8);
    snowflake(g, 0, 0, r * 0.2);
    for (const y of [-0.33, 0.35]) {
      g.beginPath();
      for (let j = -1; j <= 1; j++) {
        g.moveTo(j * r * 0.2 + r * 0.045, y * r);
        g.arc(j * r * 0.2, y * r, r * 0.045, 0, TAU);
      }
      g.fill();
    }
    g.restore();
  }
  g.fillStyle = grad(g, 0, 0.1 * r, 0, 1.1 * r, [
    [0, "rgba(2,22,16,.65)"],
    [1, "rgba(2,22,16,0)"],
  ]);
  g.fillRect(-3 * r, -r, 6 * r, 5 * r);
  g.restore();
  // Lamplight along the shoulders.
  g.strokeStyle = "rgba(255,232,196,.5)";
  g.lineWidth = r * 0.05;
  g.save();
  body();
  g.clip();
  body();
  g.stroke();
  g.restore();

  // Neck, ears and hair.
  g.fillStyle = "#b9805c";
  g.fillRect(-0.4 * r, -0.4 * r, 0.8 * r, 0.8 * r);
  for (const m of [-1, 1]) {
    g.fillStyle = "#d99d77";
    g.beginPath();
    g.ellipse(m * 0.97 * r, -0.62 * r, 0.15 * r, 0.24 * r, m * 0.2, 0, TAU);
    g.fill();
    g.fillStyle = "rgba(130,64,38,.5)";
    g.beginPath();
    g.ellipse(m * 0.98 * r, -0.6 * r, 0.07 * r, 0.13 * r, m * 0.2, 0, TAU);
    g.fill();
  }
  g.fillStyle = grad(g, -r, 0, r, 0, [
    [0, "#24140c"],
    [0.35, "#5a3520"],
    [0.6, "#452716"],
    [1, "#1f110a"],
  ]);
  g.beginPath();
  g.moveTo(-0.96 * r, -r);
  g.bezierCurveTo(-1.02 * r, -0.2 * r, -0.6 * r, 0.12 * r, 0, 0.12 * r);
  g.bezierCurveTo(0.6 * r, 0.12 * r, 1.02 * r, -0.2 * r, 0.96 * r, -r);
  g.fill();
  g.strokeStyle = "rgba(150,96,62,.35)";
  g.lineWidth = r * 0.025;
  g.beginPath();
  for (let i = -6; i <= 6; i++) {
    g.moveTo(i * 0.14 * r, -0.9 * r);
    g.quadraticCurveTo(i * 0.15 * r, -0.3 * r, i * 0.1 * r, 0.06 * r);
  }
  g.stroke();

  // The scarf.
  const scarf = (y, h, w) => {
    g.fillStyle = grad(g, -w * r, 0, w * r, 0, [
      [0, "#a99c86"],
      [0.3, "#efe5cc"],
      [0.62, "#eadfc9"],
      [1, "#93866f"],
    ]);
    g.beginPath();
    g.roundRect(-w * r, y * r, 2 * w * r, h * r, h * r * 0.5);
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = "rgba(143,50,56,.88)";
    for (let i = -4; i <= 4; i++)
      g.fillRect((i * 0.36 - 0.05) * r, y * r, 0.1 * r, h * r);
    g.fillStyle = grad(g, 0, y * r, 0, (y + h) * r, [
      [0, "rgba(255,255,255,.2)"],
      [0.5, "rgba(60,30,20,0)"],
      [1, "rgba(60,30,20,.45)"],
    ]);
    g.fillRect(-2 * r, y * r, 4 * r, h * r);
    g.restore();
  };
  scarf(0.14, 0.36, 1.02);
  scarf(-0.1, 0.36, 0.86);

  // The hat: a ribbed dome, a turned-up brim.
  const dome = () => {
    g.beginPath();
    g.moveTo(-1.03 * r, -0.95 * r);
    g.bezierCurveTo(-1.08 * r, -2.05 * r, -0.55 * r, -2.3 * r, 0, -2.32 * r);
    g.bezierCurveTo(
      0.55 * r,
      -2.3 * r,
      1.08 * r,
      -2.05 * r,
      1.03 * r,
      -0.95 * r,
    );
    g.closePath();
  };
  g.save();
  dome();
  g.clip();
  const q = g.createRadialGradient(
    -0.35 * r,
    -1.8 * r,
    0.1 * r,
    0,
    -1.4 * r,
    1.5 * r,
  );
  q.addColorStop(0, HAT[2]);
  q.addColorStop(0.45, HAT[1]);
  q.addColorStop(1, HAT[0]);
  g.fillStyle = q;
  g.fillRect(-2 * r, -3 * r, 4 * r, 3 * r);
  for (let i = -6; i <= 6; i++) {
    const x = Math.sin((i / 6.6) * 1.5) * 1.05 * r;
    for (const [c, d] of [
      ["rgba(46,12,18,.5)", 0],
      ["rgba(232,178,166,.24)", 0.05],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = r * 0.045;
      g.beginPath();
      g.moveTo(x + d * r, -0.9 * r);
      g.quadraticCurveTo(x * 1.02 + d * r, -1.9 * r, x * 0.15, -2.34 * r);
      g.stroke();
    }
  }
  g.restore();
  g.fillStyle = grad(g, -1.12 * r, 0, 1.12 * r, 0, [
    [0, "#9d917d"],
    [0.32, "#efe5cc"],
    [0.6, "#efe5d2"],
    [1, "#85795f"],
  ]);
  g.beginPath();
  g.roundRect(-1.12 * r, -1.22 * r, 2.24 * r, 0.52 * r, 0.2 * r);
  g.fill();
  g.save();
  g.clip();
  g.lineWidth = r * 0.05;
  for (let i = -8; i <= 8; i++) {
    const x = Math.sin((i / 8.6) * 1.5) * 1.12 * r;
    g.strokeStyle = "rgba(96,78,54,.4)";
    g.beginPath();
    g.moveTo(x, -1.24 * r);
    g.lineTo(x, -0.68 * r);
    g.stroke();
  }
  g.fillStyle = grad(g, 0, -1.22 * r, 0, -0.7 * r, [
    [0, "rgba(255,255,255,.35)"],
    [0.4, "rgba(80,56,36,0)"],
    [1, "rgba(80,56,36,.4)"],
  ]);
  g.fillRect(-2 * r, -2 * r, 4 * r, 2 * r);
  g.restore();
  return s;
}

/** The hat's bobble, on its own so it can lag behind the head. */
function paintBobble(r, k) {
  const s = sheet(r * 2.8, r * 2.8, k),
    { g } = s;
  s.ox = s.oy = r * 1.4;
  g.translate(s.ox, s.oy);
  g.lineCap = "round";
  for (let i = 0; i < 420; i++) {
    const a = rnd(0, TAU),
      d = Math.sqrt(Math.random()) * r * 0.95,
      x = Math.cos(a) * d,
      y = Math.sin(a) * d,
      l = clamp(0.62 - (x * 0.35 + y * 0.6) / r, 0, 1);
    g.strokeStyle = `rgb(${142 + 98 * l},${134 + 98 * l},${108 + 100 * l})`;
    g.lineWidth = r * 0.075;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * r * 0.24, y + Math.sin(a) * r * 0.24);
    g.stroke();
  }
  return s;
}

/** The mitten from behind, thumb to the left, fingers up. Origin: the palm. */
function paintMitten(r, k) {
  const s = sheet(r * 3, r * 3.6, k),
    { g } = s;
  s.ox = r * 1.5;
  s.oy = r * 1.7;
  g.translate(s.ox, s.oy);
  const wool = (x) =>
    grad(g, x - r, -r, x + r * 0.9, r * 0.8, [
      [0, HAT[2]],
      [0.45, HAT[1]],
      [1, HAT[0]],
    ]);
  // Fingers curled over, then the palm.
  g.fillStyle = wool(0);
  g.beginPath();
  g.moveTo(-0.62 * r, 0.95 * r);
  g.bezierCurveTo(-0.95 * r, 0.3 * r, -0.9 * r, -1.15 * r, -0.05 * r, -1.2 * r);
  g.bezierCurveTo(0.8 * r, -1.2 * r, 0.98 * r, 0.1 * r, 0.62 * r, 0.95 * r);
  g.closePath();
  g.fill();
  g.save();
  g.clip();
  knit(g, -r, -1.2 * r, 2 * r, 2.2 * r, r * 0.2, "rgba(56,14,20,.3)");
  g.strokeStyle = "rgba(255,255,255,.92)";
  snowflake(g, 0.08 * r, -0.12 * r, r * 0.4);
  g.restore();
  // The cuff.
  g.fillStyle = grad(g, -0.8 * r, 0, 0.8 * r, 0, [
    [0, "#a2957f"],
    [0.35, "#efe5cc"],
    [1, "#94876f"],
  ]);
  g.beginPath();
  g.roundRect(-0.76 * r, 0.78 * r, 1.52 * r, 0.56 * r, 0.2 * r);
  g.fill();
  g.strokeStyle = "rgba(96,78,54,.4)";
  g.lineWidth = r * 0.06;
  g.beginPath();
  for (let i = -3; i <= 3; i++) {
    g.moveTo(i * 0.2 * r, 0.82 * r);
    g.lineTo(i * 0.2 * r, 1.3 * r);
  }
  g.stroke();
  return s;
}
/** Its thumb, laid over the dart it holds. */
function paintThumb(r, k) {
  const s = sheet(r * 2, r * 2, k),
    { g } = s;
  s.ox = s.oy = r;
  g.translate(r, r);
  g.rotate(-0.75);
  g.fillStyle = grad(g, -0.3 * r, -0.4 * r, 0.3 * r, 0.4 * r, [
    [0, HAT[2]],
    [0.5, HAT[1]],
    [1, HAT[0]],
  ]);
  g.strokeStyle = "rgba(56,14,20,.4)";
  g.lineWidth = r * 0.04;
  g.beginPath();
  g.roundRect(-0.27 * r, -0.72 * r, 0.54 * r, 1.3 * r, 0.27 * r);
  g.fill();
  g.stroke();
  return s;
}

/* ---------- the dart ---------- */

/**
 * A dart in space. (x, y): its point on the stage. d: the way it flies, as a unit vector
 * (right, down, away from us); L: its length here; roll: the turn of its flights.
 */
function drawDart(g, x, y, d, L, roll) {
  const [dx, dy, dz] = d,
    P = (u) => [x - dx * L * u, y - dy * L * u];
  // Two directions square to the dart, for the flights.
  const h = Math.hypot(dx, dz) || 1,
    e1 = [dz / h, 0, -dx / h],
    e2 = [(-dy * dx) / h, h, (-dy * dz) / h];
  const rod = (u0, u1, w, c, hi) => {
    const [ax, ay] = P(u0),
      [bx, by] = P(u1);
    g.lineCap = "round";
    for (const [col, lw, o] of [
      [c, w, 0],
      [hi, w * 0.36, -w * 0.18],
    ]) {
      g.strokeStyle = col;
      g.lineWidth = Math.max(0.6, lw * L);
      g.beginPath();
      g.moveTo(ax + o * L, ay + o * L);
      g.lineTo(bx + o * L + 0.01, by + o * L);
      g.stroke();
    }
  };
  rod(0, 0.3, 0.022, "#8d99ab", "#ffffff");
  rod(0.27, 0.56, 0.085, "#4c5870", "#f4f8ff");
  rod(0.33, 0.34, 0.09, "#2f394c", "#9aa8c0");
  rod(0.46, 0.47, 0.09, "#2f394c", "#9aa8c0");
  rod(0.57, 0.76, 0.045, "#2a604b", "#8fbfa3");
  // Four flights, the far ones first.
  const R = 0.125,
    fins = [0, 1, 2, 3].map((i) => {
      const a = roll + (i * TAU) / 4,
        v = [0, 1, 2].map((j) => Math.cos(a) * e1[j] + Math.sin(a) * e2[j]);
      return { i, v };
    });
  fins.sort((p, q) => q.v[2] - p.v[2]);
  for (const { i, v } of fins) {
    const at = (u, r) => {
      const [px, py] = P(u);
      return [px + v[0] * r * L, py + v[1] * r * L];
    };
    const lit = clamp(0.5 - v[1] * 0.4 - v[0] * 0.3, 0, 1),
      red = i % 2 === 0;
    poly(g, [at(0.7, 0), at(0.8, R * 0.9), at(1, R), at(0.95, 0)]);
    g.fillStyle = red
      ? `rgb(${104 + 74 * lit},${36 + 34 * lit},${42 + 34 * lit})`
      : `rgb(${176 + 64 * lit},${168 + 62 * lit},${142 + 62 * lit})`;
    g.fill();
    g.strokeStyle = "rgba(40,6,18,.45)";
    g.lineWidth = Math.max(0.5, L * 0.008);
    g.stroke();
  }
}

const unit = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((a) => a / l);
};

/**
 * Set the stall up in `root`.
 * top: where the awning starts; rows are counted from it.
 * aim(cells): the balloons to hit, chosen from { x, y, row, i }.
 * hits: when each is hit, in ms and in order, one per balloon aim() gives.
 * order: which of those balloons goes first, second…
 * dolly: how far the camera moves in after the dart (0: it stays).
 * Returns { pins, tags, hang(i, el), step(t, dt) }. pins[i]: where the slip of balloon i
 * hangs; its element goes into `tags`, a box as large as the stage.
 */
export function dartBooth({ root, W, H, D, top, aim, hits, order, dolly = 0 }) {
  const cam = document.createElement("div");
  cam.className = "db-cam";
  root.append(cam);
  const { k, still, live } = stage(cam, W, H);
  const half = W * 0.4,
    B = {
      x0: W / 2 - half,
      x1: W / 2 + half,
      top,
      y0: top + H * 0.115,
      y1: H * 0.93,
    };

  /* the stall, once */
  const wall = still();
  const nl = Math.round((half * 2) / (H * 0.1)),
    lamps = Array.from({ length: nl + 1 }, (_, i) => [
      B.x0 + (i / nl) * half * 2,
      B.y0 + H * (0.022 + 0.008 * (i % 2)),
    ]);
  paintWall(wall.g, H, B);
  paintAwning(wall.g, H, B, lamps);
  // The lamps' glow, in two sets that take turns to shine.
  const glow = paintGlow(H * 0.05, "246,222,166", k);
  for (const odd of [0, 1]) {
    const l = still();
    lamps.forEach(([x, y], i) => {
      if (i % 2 === odd) put(l.g, glow, x, y + H * 0.017);
    });
    l.cv.animate(
      [{ opacity: odd ? 0.4 : 0.95 }, { opacity: odd ? 0.95 : 0.4 }],
      {
        duration: 520,
        direction: "alternate",
        iterations: Infinity,
        easing: "ease-in-out",
      },
    );
  }

  /* the balloons on the wall */
  const back = live(),
    r = H * 0.071,
    gapX = H * 0.158,
    gapY = H * 0.165,
    rows = Math.max(2, Math.floor((B.y1 - B.y0 - H * 0.04) / gapY)),
    paints = mixUp([...PAINTS]),
    prints = mixUp([...PRINTS]),
    cache = new Map(),
    IN = Math.min(420, D * 0.2),
    cells = [];
  for (let row = 0; row < rows; row++) {
    const m = Math.floor((half * 2 - H * 0.2 - (row % 2) * gapX) / gapX) + 1;
    for (let i = 0; i < m; i++) {
      // Next to one another in no order, but never the same colour side by side.
      const c = (i * 4 + row * 2 + (i >> 2)) % paints.length,
        kind = prints[(i * 5 + row * 3) % prints.length],
        key = c + kind;
      if (!cache.has(key))
        cache.set(key, paintBalloon(r, paints[c], kind, 0, k));
      cells.push({
        x: W / 2 + (i - (m - 1) / 2) * gapX + rnd(-1, 1) * H * 0.007,
        y: B.y0 + H * 0.098 + row * gapY + rnd(-1, 1) * H * 0.007,
        row,
        i,
        p: paints[c],
        spr: cache.get(key),
        s: rnd(0.95, 1.06),
        a: rnd(-0.12, 0.12),
        ph: rnd(0, TAU),
        wait: rnd(0, IN * 0.7),
        // Shivers when one beside it goes.
        w: 0,
        vw: 0,
        gone: false,
      });
    }
  }
  const shade = paintGlow(r * 1.35, "12,4,4", 1);

  const targets = aim(cells).map((b) => ({ b, el: null, popped: -1 })),
    pins = targets.map(({ b }) => ({ x: b.x, y: b.y }));

  /* the slips of paper lie between the balloons and whatever flies */
  const tags = document.createElement("div");
  tags.className = "db-tags";
  cam.append(tags);

  const over = live(),
    { g } = over,
    { add, step: fly } = flying(g, H);

  /* the thrower */
  const HR = H * 0.074,
    head = paintThrower(HR, k),
    bobble = paintBobble(HR * 0.44, k),
    MR = H * 0.047,
    mitten = paintMitten(MR, k),
    thumb = paintThumb(MR, k),
    CX = W / 2 - H * 0.02,
    NECK = H * 0.935,
    SHOULDER = [HR * 1.72, HR * 1.05],
    FLY = clamp(D * 0.14, 190, 300),
    SNAP = clamp(D * 0.035, 55, 90);
  const throws = order.map((i, n) => ({
    i,
    hit: hits[n],
    go: hits[n] - FLY,
    from: null,
    path: [],
  }));

  // Hand positions from the thrower's neck, and how near the hand is to us.
  const READY = [H * 0.225, -H * 0.115, 1],
    BACK = [H * 0.262, -H * 0.075, 1.16],
    THROW = [H * 0.15, -H * 0.275, 0.86],
    AFTER = [H * 0.15, -H * 0.12, 0.88];
  const mix = (a, b, q) => a.map((v, j) => v + (b[j] - v) * q);
  function pose(t) {
    for (let n = 0; n < throws.length; n++) {
      const { go } = throws[n],
        s0 = n ? throws[n - 1].go + SNAP * 2.4 : 0;
      if (t < go - SNAP) {
        const q = clamp((t - s0) / Math.max(1, go - SNAP - s0), 0, 1),
          a = easeInOut(clamp(q / 0.55, 0, 1)),
          b = easeInOut(clamp((q - 0.45) / 0.55, 0, 1));
        return mix(mix(n ? AFTER : [H * 0.2, H * 0.12, 1], READY, a), BACK, b);
      }
      if (t < go) return mix(BACK, THROW, ((t - go + SNAP) / SNAP) ** 1.6);
      if (t < go + SNAP * 2.4)
        return mix(THROW, AFTER, easeOut((t - go) / (SNAP * 2.4)));
    }
    return AFTER;
  }

  // Where a dart is at q of its flight (0 to 1), and which way it points: quick near us,
  // slower and smaller far away, over a hump so that it comes down onto the balloon.
  const Z = 1.25,
    LEN = H * 0.25,
    near = (q) => 1 / (1 + Z * q),
    along = (q) => (1 - near(q)) / (1 - near(1));
  const spot = (o, q) => {
    const T = pins[o.i],
      s = near(q);
    return [
      o.from[0] + (T.x - o.from[0]) * along(q),
      o.from[1] +
        (T.y - o.from[1]) * along(q) -
        H * 0.17 * 4 * q * (1 - q) * s * 1.35,
      s,
    ];
  };
  const heading = (o, q) => {
    const a = spot(o, Math.max(0, q - 0.02)),
      b = spot(o, Math.min(1, q + 0.02)),
      e = Math.min(1, q + 0.02) - Math.max(0, q - 0.02),
      s = near(q);
    return unit([(b[0] - a[0]) / e / s, (b[1] - a[1]) / e / s, H * 0.95]);
  };

  let shake = -1e9,
    lean = 0,
    vb = 0,
    bobX = 0,
    lastX = 0;

  function burst(n, t) {
    const { b } = targets[n];
    b.gone = true;
    targets[n].popped = t;
    shake = t;
    burstBits(add, b.x, b.y, r * 1.15, b.p, PAPERS);
    for (let i = 0; i < 9; i++)
      add({
        k: "glint",
        x: b.x + rnd(-1, 1) * H * 0.17,
        y: b.y + rnd(-0.8, 1) * H * 0.15,
        s: H * rnd(0.012, 0.03),
        a: rnd(0, 1),
        c: "#fffdf4",
        life: rnd(260, 620),
      });
    for (const o of cells) {
      const d = Math.hypot(o.x - b.x, o.y - b.y);
      if (!o.gone && d < H * 0.55)
        o.vw += (o.x < b.x ? -1 : 1) * (1 - d / (H * 0.55)) * 9;
    }
  }

  cam.animate(
    [
      { opacity: 0, transform: `translateY(${H * 0.06}px)` },
      { opacity: 1, transform: "none" },
    ],
    { duration: 280, easing: "cubic-bezier(.2,.8,.3,1)", fill: "backwards" },
  );

  function hung(n, t) {
    const { el, popped } = targets[n];
    if (!el) return;
    if (popped < 0) return;
    // It unfolds downward from the dart, then swings to rest before the scene ends.
    const a = t - popped,
      open = clamp(a / 230, 0, 1),
      u = 1 - (1 - open) ** 3 * (1 - 2.2 * open),
      rest = clamp((D * 0.985 - t) / (D * 0.12), 0, 1),
      sw = Math.sin(a / 85) * Math.exp(-a / 230) * 0.17 * rest;
    el.style.visibility = "visible";
    el.style.transform = `rotate(${sw}rad) scale(${0.5 + 0.5 * Math.min(1, u)}, ${Math.max(0.04, u)})`;
  }

  function step(t, dt) {
    const s = dt / 1000;

    /* the wall of balloons */
    back.begin(t, dt);
    const bg = back.g;
    const blow = (o) => {
      const q = clamp((t - o.wait) / (IN * 0.6), 0, 1);
      return 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2;
    };
    for (const o of cells) {
      if (o.gone) continue;
      const q = blow(o);
      if (q <= 0.02) continue;
      const w = r * 1.5 * q;
      bg.globalAlpha = 0.62;
      bg.drawImage(
        shade.cv,
        o.x - w + r * 0.2,
        o.y - w + r * 0.42,
        w * 2,
        w * 2,
      );
    }
    bg.globalAlpha = 1;
    for (const o of cells) {
      if (o.gone) continue;
      const q = blow(o) * o.s;
      if (q <= 0.02) continue;
      o.vw += (-o.w * 260 - o.vw * 7) * s;
      o.w += o.vw * s;
      bg.save();
      // Each hangs from the wall by its knot.
      bg.translate(o.x, o.y + r * 1.3);
      bg.rotate(o.a + o.w + Math.sin(t / 620 + o.ph) * 0.025);
      bg.scale(q, q);
      put(bg, o.spr, 0, -r * 1.3);
      bg.restore();
    }

    /* the thrower's pose */
    const last = throws[throws.length - 1],
      cur = throws.find((o) => t < o.go + SNAP) ?? last,
      T = pins[cur.i],
      want = clamp((T.x - CX) / (W * 0.4), -1, 1);
    lean += (want - lean) * (1 - Math.exp(-s * 11));
    const [hx, hy, hs] = pose(t),
      up = easeOut(clamp((t - IN * 0.25) / (IN * 0.9), 0, 1)),
      sink = easeInOut(clamp((t - last.go - SNAP * 1.4) / (D * 0.17), 0, 1)),
      push = clamp((H * -0.09 - hy) / (H * 0.19), 0, 1),
      nx = CX + lean * H * 0.035,
      ny = NECK + (1 - up) * H * 0.34 + sink * H * 0.42 - push * H * 0.012,
      hand = [nx + hx + lean * H * (0.03 + 0.05 * push), ny + hy];

    for (const o of throws) {
      if (!o.from && t >= o.go) o.from = [hand[0], hand[1] - H * 0.07];
      if (o.from && targets[o.i].popped < 0 && t >= o.hit) burst(o.i, t);
    }

    over.begin(t, dt);

    /* darts in the wall, each still quivering from the hit */
    for (const o of throws) {
      const { popped } = targets[o.i];
      if (popped < 0) continue;
      const T = pins[o.i],
        a = t - popped,
        q = Math.sin(a / 11) * Math.exp(-a / 90) * 0.22,
        [dx, dy, dz] = heading(o, 1);
      drawDart(g, T.x, T.y, unit([dx + q, dy, dz]), LEN * near(1), 0.55);
      hung(o.i, t);
    }

    fly(dt);

    /* the dart in the air, and the streak it leaves */
    for (const o of throws) {
      if (!o.from || targets[o.i].popped >= 0) continue;
      const q = clamp((t - o.go) / FLY, 0, 1),
        [x, y, z] = spot(o, q);
      g.lineCap = "round";
      for (let j = 0; j < 9; j++) {
        const a = q - j * 0.035,
          b = a - 0.035;
        if (b < 0) break;
        const [ax, ay, az] = spot(o, a),
          [bx, by] = spot(o, b);
        g.strokeStyle = `rgba(255,255,255,${0.42 * (1 - j / 9)})`;
        g.lineWidth = H * 0.017 * az * (1 - j / 10);
        g.beginPath();
        g.moveTo(ax, ay);
        g.lineTo(bx, by);
        g.stroke();
      }
      drawDart(g, x, y, heading(o, q), LEN * z, 0.55 + q * 7);
    }

    /* the thrower, in front of it all */
    if (sink < 1) {
      const sx = nx + SHOULDER[0],
        sy = ny + SHOULDER[1],
        // The elbow: out to the right, wherever the two halves of the arm meet.
        [wx, wy] = [hand[0], hand[1] + MR * hs * 1.1],
        mx = (sx + wx) / 2,
        my = (sy + wy) / 2,
        d = Math.max(1, Math.hypot(wx - sx, wy - sy)),
        A = H * 0.15,
        bend = Math.sqrt(Math.max(0, A * A - (d * d) / 4)),
        ex = mx - ((wy - sy) / d) * bend,
        ey = my + ((wx - sx) / d) * bend;
      const sleeve = (c, w, o) => {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(sx + o, sy);
        // Two straight halves, the elbow a little rounded.
        g.lineTo(ex + (sx - ex) * 0.22 + o, ey + (sy - ey) * 0.22);
        g.quadraticCurveTo(
          ex + o,
          ey,
          ex + (wx - ex) * 0.22 + o,
          ey + (wy - ey) * 0.22,
        );
        g.lineTo(wx + o * 0.7, wy);
        g.stroke();
      };
      g.lineCap = "round";
      g.lineJoin = "round";
      sleeve("rgba(3,20,15,.55)", H * 0.088, H * 0.004);
      sleeve(WOOL[0], H * 0.08, 0);
      sleeve(WOOL[1], H * 0.06, -H * 0.005);
      sleeve(rgba(WOOL[2], 0.5), H * 0.018, -H * 0.019);

      g.save();
      g.translate(nx, ny);
      g.rotate(lean * 0.05 - push * 0.03);
      put(g, head, 0, 0);
      g.restore();
      // The bobble trails the head.
      const tx = nx + lean * HR * 0.1;
      vb +=
        (-(bobX * 210) - vb * 9 - ((tx - lastX) / Math.max(s, 0.004)) * 5) * s;
      if (t < 40) vb = 0;
      bobX += vb * s;
      lastX = tx;
      put(
        g,
        bobble,
        tx + clamp(bobX, -HR * 0.35, HR * 0.35),
        ny - HR * 2.5 + push * HR * 0.16,
      );

      // The hand: mitten, the dart in it, and the thumb over that.
      const held = throws.find((o) => !o.from),
        tilt = lean * 0.18 + (hs - 1) * 1.1;
      g.save();
      g.translate(hand[0], hand[1]);
      g.rotate(tilt);
      g.scale(hs, hs);
      put(g, mitten, 0, 0);
      g.restore();
      // The next dart is in the hand by the time it comes back up.
      const n = throws.indexOf(held),
        before = throws[n - 1]?.go;
      if (held && (!n || t > before + (held.go - before) * 0.36)) {
        const T = pins[held.i],
          dir = unit([
            (T.x - hand[0]) * 0.45,
            (T.y - hand[1]) * 0.55 - H * 0.12,
            H * 0.3,
          ]);
        drawDart(
          g,
          hand[0] - MR * 0.2 * hs + dir[0] * LEN * 0.4 * hs,
          hand[1] - MR * 0.62 * hs + dir[1] * LEN * 0.4 * hs,
          dir,
          LEN * hs,
          0.55,
        );
      }
      g.save();
      g.translate(hand[0], hand[1]);
      g.rotate(tilt);
      g.scale(hs, hs);
      put(g, thumb, -MR * 0.5, -MR * 0.35);
      g.restore();
    }

    /* the camera: in after the dart, a jolt when it lands, home before the end */
    const j = Math.max(0, 1 - (t - shake) / 200) ** 2 * H * 0.008;
    let z = 1;
    if (dolly) {
      const a = easeInOut(clamp((t - last.go + SNAP) / (FLY + SNAP), 0, 1)),
        b = easeInOut(
          clamp((t - last.hit - 60) / (D * 0.93 - last.hit - 60), 0, 1),
        );
      z = 1 + dolly * a * (1 - b);
    }
    const F = pins[last.i];
    cam.style.transformOrigin = `${F.x}px ${F.y}px`;
    cam.style.transform =
      z === 1 && !j
        ? "none"
        : `translate(${Math.sin(t * 0.11) * j}px, ${Math.cos(t * 0.13) * j}px) scale(${z})`;
  }

  return {
    pins,
    tags,
    hang(i, el) {
      targets[i].el = el;
      el.style.visibility = "hidden";
    },
    step,
  };
}
