// The elves' typewriter: green enamel and brass, with round glass keys. It rattles off the
// heading of a certificate, throws its carriage back, strikes the number figure by figure,
// and rings its bell as the sheet rolls up. Drawn on a board of 1404 x 785, x from its middle.
import {
  berry,
  clamp,
  easeInOut,
  easeOut,
  fir,
  pick,
  put,
  rnd,
  sheet,
  snowflake,
  TAU,
} from "../paintKit.js";
import {
  box,
  BRASS,
  disc,
  easeBack,
  grain,
  groundShadow,
  layer,
  lerp,
  lin,
  number,
  pic,
  play,
  putAt,
  rad,
  smooth,
  span,
} from "./kit.js";

const INK = "#163e33",
  PAPER = "#fbf6e8",
  HEADING = "CHRISTMAS GIFT · ผู้ได้รับรางวัล",
  // Where type meets paper, the roller, and where the type bars are hinged.
  STRIKE = 368,
  ROLL = { y: 405, r: 40, half: 372 },
  HINGE = 486,
  SHEET = { w: 640, h: 420, heading: 47, digits: 160 };
const STEEL = [
  [0, "#4c5553"],
  [0.2, "#aab5b1"],
  [0.38, "#f1f5f1"],
  [0.6, "#93a09c"],
  [1, "#3c4543"],
];
const KEYS = ["1234567890", "QWERTYUIOP", "ASDFGHJKL;", "ZXCVBNM,.?"].flatMap(
  (row, r) =>
    [...row].map((ch, i) => ({
      ch,
      x: (i - (row.length - 1) / 2) * (61 + r * 1.5) + [-24, -6, 6, 22][r],
      y: 558 + r * 39.5,
      s: 0.95 + r * 0.035,
      down: 0,
    })),
);

const paintSheet = (k) =>
  pic(SHEET.w + 60, SHEET.h + 60, SHEET.w / 2 + 30, 30, k, (g) => {
    const { w, h } = SHEET;
    g.save();
    g.shadowColor = "rgba(3,18,14,.5)";
    g.shadowBlur = 18 * k;
    g.shadowOffsetX = 5 * k;
    g.shadowOffsetY = 8 * k;
    g.fillStyle = lin(g, 0, 0, 0, h, [
      [0, "#efe6cd"],
      [0.05, PAPER],
      [1, "#f6efdc"],
    ]);
    // Its top edge has a little curl in it.
    g.beginPath();
    g.moveTo(-w / 2, 5);
    g.quadraticCurveTo(-w * 0.2, -3, w * 0.08, 1);
    g.quadraticCurveTo(w * 0.35, 4, w / 2, -2);
    g.lineTo(w / 2, h);
    g.lineTo(-w / 2, h);
    g.closePath();
    g.fill();
    g.restore();
    grain(g, -w / 2, 0, w, h, 1500, "#8a744a22", "#ffffff55");
    for (let i = 0; i < 90; i++) {
      const x = rnd(-w / 2, w / 2 - 16),
        y = rnd(8, h);
      g.strokeStyle = i % 2 ? "rgba(120,98,58,.13)" : "rgba(255,255,255,.5)";
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + rnd(2, 8), y + rnd(-5, 5), x + 14, y + rnd(-4, 4));
      g.stroke();
    }
    // The certificate's printed frame.
    for (const [o, lw, c] of [
      [13, 2.4, "#2f6b52"],
      [19, 0.9, "#b8975a"],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = lw;
      box(g, -w / 2 + o, o, w - o * 2, h, 7);
      g.stroke();
    }
    for (const m of [-1, 1]) {
      g.save();
      g.translate((m * w) / 2 - m * 26, 27);
      g.scale(m * -1, 1);
      fir(g, 0, 0, 44, 0.1);
      fir(g, 0, 0, 44, TAU / 4 - 0.1);
      berry(g, 5, 2, 4.4);
      berry(g, -2, 8, 4.4);
      g.restore();
      g.strokeStyle = "rgba(47,107,82,.22)";
      for (const [dy, s] of [
        [118, 12],
        [160, 17],
        [202, 12],
      ])
        snowflake(g, m * (w / 2 - 46), dy, s);
    }
  });

/** The roller with its knobs, the enamel paper rest behind it and the return lever. */
const paintCarriage = (k) =>
  pic(1010, 220, 505, 130, k, (g) => {
    const { r, half } = ROLL;
    // The rest, seen each side of the sheet.
    g.fillStyle = lin(g, 0, -100, 0, 10, [
      [0, "#4c8a6f"],
      [0.12, "#2c6650"],
      [1, "#143a2d"],
    ]);
    box(g, -half + 22, -98, half * 2 - 44, 110, [26, 26, 0, 0]);
    g.fill();
    g.strokeStyle = "#b8975a";
    g.lineWidth = 1.6;
    box(g, -half + 31, -89, half * 2 - 62, 110, [19, 19, 0, 0]);
    g.stroke();
    g.strokeStyle = "rgba(220,245,228,.5)";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-half + 46, -97);
    g.lineTo(half - 60, -97);
    g.stroke();
    // The rubber.
    g.fillStyle = lin(g, 0, -r, 0, r, [
      [0, "#20201f"],
      [0.2, "#5d5b57"],
      [0.32, "#7d7a74"],
      [0.5, "#33312f"],
      [1, "#0b0b0a"],
    ]);
    box(g, -half, -r, half * 2, r * 2, 5);
    g.fill();
    for (const m of [-1, 1]) {
      g.save();
      g.scale(m, 1);
      g.fillStyle = lin(g, 0, -r, 0, r, BRASS);
      box(g, half - 4, -r * 1.06, 11, r * 2.12, 3);
      g.fill();
      g.fillStyle = lin(g, 0, -8, 0, 8, STEEL);
      g.fillRect(half + 7, -8, 22, 16);
      const kr = r * 0.94;
      g.fillStyle = lin(g, 0, -kr, 0, kr, [
        [0, "#1a1512"],
        [0.25, "#6b584a"],
        [0.4, "#8a7463"],
        [0.62, "#3a2c23"],
        [1, "#0f0b09"],
      ]);
      box(g, half + 26, -kr, 38, kr * 2, 8);
      g.fill();
      // Its milled edge, closer together towards the rims.
      g.lineWidth = 1.5;
      for (let i = 1; i < 14; i++) {
        const y = -Math.cos((i / 14) * Math.PI) * kr * 0.97;
        g.strokeStyle = i % 2 ? "rgba(0,0,0,.42)" : "rgba(255,226,196,.2)";
        g.beginPath();
        g.moveTo(half + 29, y);
        g.lineTo(half + 61, y);
        g.stroke();
      }
      g.fillStyle = lin(g, 0, -kr, 0, kr, BRASS);
      box(g, half + 60, -kr * 0.62, 6, kr * 1.24, 3);
      g.fill();
      g.restore();
    }
    // The return lever.
    g.lineCap = "round";
    for (const [lw, c, o] of [
      [11, "#38423f", 1],
      [7.5, "#aeb9b5", 0],
      [2.4, "#fafdfa", -1.6],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = lw;
      g.beginPath();
      g.moveTo(-half - 8, 26 + o);
      g.bezierCurveTo(-half - 46, 34 + o, -half - 62, 0, -half - 78, -46 + o);
      g.stroke();
    }
    disc(g, -half - 80, -52, 11);
    g.fillStyle = rad(g, -half - 84, -57, 0, -half - 80, -52, 12, [
      [0, "#fff6e2"],
      [0.4, "#d9c79f"],
      [1, "#6d5a34"],
    ]);
    g.fill();
  });

/** What lies over the sheet and goes with it: the steel fingers and the scale. */
const paintRail = (k) =>
  pic(820, 110, 410, 60, k, (g) => {
    g.shadowColor = "rgba(10,10,6,.5)";
    g.shadowBlur = 5 * k;
    g.shadowOffsetY = 2 * k;
    for (const m of [-1, 1]) {
      g.fillStyle = lin(g, m * 292 - 9, 0, m * 292 + 9, 0, STEEL);
      box(g, m * 292 - 9, -44, 18, 82, 7);
      g.fill();
    }
    g.fillStyle = lin(g, 0, 30, 0, 48, STEEL);
    box(g, -396, 30, 792, 17, 4);
    g.fill();
    g.shadowColor = "transparent";
    g.strokeStyle = "rgba(20,30,26,.7)";
    g.lineWidth = 1;
    for (let i = -38; i <= 38; i++) {
      g.beginPath();
      g.moveTo(i * 10, 33);
      g.lineTo(i * 10, i % 5 ? 38 : 43);
      g.stroke();
    }
  });

function bodyPath(g) {
  g.beginPath();
  g.moveTo(-326, 452);
  g.lineTo(326, 452);
  g.quadraticCurveTo(356, 452, 362, 482);
  g.bezierCurveTo(374, 552, 420, 604, 440, 694);
  g.quadraticCurveTo(450, 742, 408, 742);
  g.lineTo(-408, 742);
  g.quadraticCurveTo(-450, 742, -440, 694);
  g.bezierCurveTo(-420, 604, -374, 552, -362, 482);
  g.quadraticCurveTo(-356, 452, -326, 452);
  g.closePath();
}
const paintBody = (k) =>
  pic(960, 340, 480, -430, k, (g) => {
    bodyPath(g);
    g.fillStyle = lin(g, 0, 452, 0, 742, [
      [0, "#8cc0a6"],
      [0.06, "#4d9077"],
      [0.32, "#37775f"],
      [0.8, "#25594a"],
      [1, "#123a2d"],
    ]);
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = lin(g, -450, 0, 450, 0, [
      [0, "rgba(6,26,19,.55)"],
      [0.07, "rgba(210,245,226,.22)"],
      [0.16, "rgba(210,245,226,0)"],
      [0.84, "rgba(6,26,19,0)"],
      [1, "rgba(6,26,19,.65)"],
    ]);
    g.fillRect(-460, 440, 920, 320);
    // Light lying along the shoulders and the front lip.
    g.lineCap = "round";
    g.filter = `blur(${2.4 * k}px)`;
    for (const [m, o] of [
      [-1, 0.75],
      [1, 0.3],
    ]) {
      g.strokeStyle = `rgba(232,252,240,${o})`;
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(m * 345, 480);
      g.bezierCurveTo(m * 358, 555, m * 402, 606, m * 422, 690);
      g.stroke();
    }
    g.strokeStyle = "rgba(232,252,240,.4)";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-350, 734);
    g.lineTo(180, 734);
    g.stroke();
    g.filter = "none";
    g.restore();
    // A gold line round it, as on the old machines.
    g.save();
    g.translate(0, 597);
    g.scale(0.972, 0.95);
    g.translate(0, -597);
    bodyPath(g);
    g.restore();
    g.strokeStyle = "rgba(214,184,120,.85)";
    g.lineWidth = 1.8;
    g.stroke();

    // The well with the type bars lying in a fan, each with its little head.
    const well = () => {
      g.beginPath();
      g.moveTo(-196, 451);
      g.bezierCurveTo(-190, 556, 190, 556, 196, 451);
      g.closePath();
    };
    well();
    g.fillStyle = lin(g, 0, 452, 0, 532, [
      [0, "#050a08"],
      [1, "#16231d"],
    ]);
    g.fill();
    g.save();
    g.clip();
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI * (0.03 + (0.94 * i) / 40),
        c = Math.cos(a),
        s = Math.sin(a),
        x0 = c * 78,
        y0 = 452 + s * 24,
        x1 = c * 174,
        y1 = 452 + s * 68;
      g.strokeStyle = lin(g, x0, y0, x1, y1, [
        [0, "#3f4a46"],
        [0.7, c < 0.2 ? "#cdd6d2" : "#8f9b96"],
        [1, "#7c8883"],
      ]);
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
      g.save();
      g.translate(x1, y1);
      g.rotate(a - TAU / 4);
      g.fillStyle = c < 0.1 ? "#e6ece8" : "#a5b0ab";
      g.fillRect(-3.4, -4, 6.8, 9);
      g.restore();
    }
    disc(g, 0, 450, 76, 25);
    g.fillStyle = lin(g, -76, 0, 76, 0, BRASS);
    g.fill();
    disc(g, 0, 448, 66, 19);
    g.fillStyle = "#0b1310";
    g.fill();
    g.restore();
    well();
    g.strokeStyle = lin(g, -196, 0, 196, 0, BRASS);
    g.lineWidth = 3.4;
    g.stroke();

    // The key well, its levers, and the shadows of the keys.
    const keyWell = () => {
      g.beginPath();
      g.moveTo(-318, 533);
      g.lineTo(318, 533);
      g.quadraticCurveTo(334, 534, 338, 550);
      g.lineTo(362, 706);
      g.quadraticCurveTo(364, 724, 346, 725);
      g.lineTo(-346, 725);
      g.quadraticCurveTo(-364, 724, -362, 706);
      g.lineTo(-338, 550);
      g.quadraticCurveTo(-334, 534, -318, 533);
      g.closePath();
    };
    keyWell();
    g.save();
    g.fillStyle = lin(g, 0, 533, 0, 725, [
      [0, "#040a08"],
      [1, "#10261e"],
    ]);
    g.fill();
    g.clip();
    for (const q of KEYS) {
      g.strokeStyle = "#56645e";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(q.x, q.y + 12);
      g.lineTo(q.x, 725);
      g.stroke();
    }
    for (const q of KEYS) {
      g.fillStyle = "rgba(0,0,0,.5)";
      disc(g, q.x + 4, q.y + 12, 21 * q.s, 17 * q.s);
      g.fill();
    }
    g.fillStyle = lin(g, 0, 533, 0, 556, [
      [0, "rgba(0,0,0,.85)"],
      [1, "rgba(0,0,0,0)"],
    ]);
    g.fillRect(-350, 533, 700, 23);
    g.restore();
    keyWell();
    g.strokeStyle = lin(g, -350, 533, 350, 725, [
      [0, "#eadcae"],
      [0.5, "#8d6c33"],
      [1, "#cdb072"],
    ]);
    g.lineWidth = 2.6;
    g.stroke();
  });

export const paintKey = (ch, s, k) =>
  pic(50, 50, 25, 25, k * s, (g) => {
    disc(g, 0, 0, 20.5);
    g.fillStyle = lin(g, -16, -18, 16, 18, BRASS);
    g.fill();
    g.strokeStyle = "rgba(30,20,6,.7)";
    g.lineWidth = 1;
    g.stroke();
    disc(g, 0, 0, 16.6);
    g.fillStyle = rad(g, -5, -7, 1, 0, 0, 17, [
      [0, "#fffdf3"],
      [0.65, "#f0e7cf"],
      [1, "#bfae86"],
    ]);
    g.fill();
    g.strokeStyle = "rgba(50,36,12,.6)";
    g.stroke();
    g.fillStyle = "#1d2b25";
    g.font = "800 19px Manrope, sans-serif";
    g.textAlign = "center";
    g.fillText(ch, 0, 7);
    // The glass over it.
    g.fillStyle = "rgba(255,255,255,.55)";
    g.beginPath();
    g.ellipse(-3, -9.5, 9.5, 4, -0.35, 0, TAU);
    g.fill();
  });

const paintSpace = (k) =>
  pic(380, 30, 190, 15, k, (g) => {
    g.fillStyle = "rgba(0,0,0,.5)";
    box(g, -174, -4, 352, 16, 8);
    g.fill();
    g.fillStyle = lin(g, 0, -9, 0, 9, [
      [0, "#8d7867"],
      [0.25, "#4c392d"],
      [1, "#1c120c"],
    ]);
    box(g, -176, -9, 352, 17, 8);
    g.fill();
    g.fillStyle = "rgba(255,236,214,.4)";
    box(g, -160, -7, 250, 2.6, 1.3);
    g.fill();
  });

/** A ribbon spool on the shoulder, without its turning top. */
const paintSpool = (k) =>
  pic(150, 70, 75, 34, k, (g) => {
    g.fillStyle = "rgba(2,14,10,.55)";
    disc(g, 5, 15, 64, 17);
    g.fill();
    g.fillStyle = lin(g, -60, 0, 60, 0, [
      [0, "#0c1a15"],
      [0.25, "#3d5349"],
      [1, "#070e0b"],
    ]);
    g.beginPath();
    g.ellipse(0, 8, 58, 17, 0, 0, Math.PI);
    g.lineTo(-58, -6);
    g.lineTo(58, -6);
    g.fill();
    disc(g, 0, -6, 60, 18);
    g.fillStyle = lin(g, -60, -14, 60, 8, BRASS);
    g.fill();
    g.strokeStyle = "rgba(40,24,6,.6)";
    g.lineWidth = 1;
    g.stroke();
  });

/** A type bar pointing up from its hinge, `reach` long, its head hw x hh. */
export const paintBar = (reach, hw, hh, k) =>
  pic(
    hw + 24,
    reach + hh / 2 + 30,
    hw / 2 + 12,
    reach + hh / 2 + 12,
    k,
    (g) => {
      g.fillStyle = lin(g, -8, 0, 8, 0, STEEL);
      const t = Math.max(4, hw * 0.1);
      g.beginPath();
      g.moveTo(-t, 10);
      g.lineTo(t, 10);
      g.lineTo(t * 0.7, -reach);
      g.lineTo(-t * 0.7, -reach);
      g.fill();
      g.shadowColor = "rgba(4,14,10,.5)";
      g.shadowBlur = 6 * k;
      g.shadowOffsetY = 3 * k;
      g.fillStyle = lin(
        g,
        -hw / 2,
        -reach - hh / 2,
        hw / 2,
        -reach + hh / 2,
        STEEL,
      );
      box(g, -hw / 2, -reach - hh / 2, hw, hh, hw * 0.1);
      g.fill();
      g.shadowColor = "transparent";
      if (hw < 40) return;
      // The back of the large type: a bevel, a rib down it and two rivets.
      g.strokeStyle = "rgba(255,255,255,.65)";
      g.lineWidth = 2;
      box(g, -hw / 2 + 2, -reach - hh / 2 + 2, hw - 4, hh - 4, hw * 0.08);
      g.stroke();
      g.fillStyle = "rgba(30,42,38,.28)";
      box(g, -hw / 2 + 13, -reach - hh / 2 + 13, hw - 26, hh - 26, 6);
      g.fill();
      g.fillStyle = lin(g, -15, 0, 15, 0, STEEL);
      box(g, -13, -reach - hh / 2 + 13, 26, hh + 6, 7);
      g.fill();
      for (const y of [-0.3, 0.3]) {
        disc(g, 0, -reach + hh * y, 7);
        g.fillStyle = rad(
          g,
          -2,
          -reach + hh * y - 2,
          0,
          0,
          -reach + hh * y,
          8,
          [
            [0, "#f3e6bd"],
            [1, "#6a4e20"],
          ],
        );
        g.fill();
      }
    },
  );

const paintBell = (k) =>
  pic(110, 100, 55, 60, k, (g) => {
    g.fillStyle = lin(g, -5, 0, 5, 0, STEEL);
    g.fillRect(-4, 0, 8, 34);
    g.fillStyle = lin(g, -40, 0, 40, 0, BRASS);
    g.beginPath();
    g.moveTo(-42, 8);
    g.bezierCurveTo(-36, -50, 36, -50, 42, 8);
    g.quadraticCurveTo(0, 18, -42, 8);
    g.fill();
    g.strokeStyle = "rgba(50,32,8,.6)";
    g.lineWidth = 1.2;
    g.stroke();
    g.fillStyle = "rgba(255,255,244,.7)";
    g.beginPath();
    g.ellipse(-18, -18, 5, 14, 0.5, 0, TAU);
    g.fill();
    disc(g, 0, -38, 5.5);
    g.fillStyle = "#d9c088";
    g.fill();
  });

export async function scene(c) {
  const { W, H, D } = c;
  const { root, k, live } = layer(c);
  // Between the question line, about 105 px down on any stage, and the foot of the stage.
  const u = Math.min(W / 1404, H / 785, (H * 0.95 - 105) / 630),
    K = k * u,
    top = H * 0.95 - 745 * u,
    size = Math.min(c.fit(W), 230 * u, (560 * u) / (c.len * 0.66)),
    cell = (size * 0.635) / u;
  const back = live();
  // The figures are on the page as they will stay; each shows once it has been struck.
  const num = number(
    c,
    root,
    W / 2,
    top + (112 + SHEET.digits) * u,
    size,
    `color:${INK};text-shadow:none`,
  );
  num.textContent = "";
  const figures = c.digits.map((d) => {
    const e = c.el("span", "", num, d);
    e.style.opacity = 0;
    return e;
  });
  c.final(num);
  // For the reveal: once it sets `out`, the sheet above the steel fingers is its own to draw.
  // Here the roller clicks on by pull(), the sheet is torn off, and the machine sinks away.
  const rv = (num.rv = {
    u,
    out: 0,
    size: SHEET,
    // From the middle of the number down to the fingers.
    edge: STRIKE - 7 - 112 - SHEET.digits,
    TORN: 340,
    PULL: 70,
    pull: (since) =>
      [0, 1, 2].reduce(
        (sum, i) =>
          sum +
          (rv.PULL / 3) * easeOut(span(since, 20 + i * 100, 85 + i * 100)),
        0,
      ),
  });
  const front = live();

  const paper = paintSheet(K),
    carriage = paintCarriage(K),
    rail = paintRail(K),
    body = paintBody(K),
    space = paintSpace(K),
    spool = paintSpool(K),
    bell = paintBell(K),
    smallBar = paintBar(HINGE - STRIKE, 24, 32, K),
    bigBar = paintBar(HINGE - STRIKE, 138, 186, K),
    shadow = groundShadow(500, 34, K, 0.7);
  for (const q of KEYS) {
    q.img = paintKey(q.ch, q.s, K);
    q.down = 0;
  }
  const heading = pic(SHEET.w, 50, SHEET.w / 2, 34, K, (g) => {
    g.font = '700 27px Manrope, "Noto Sans Thai", sans-serif';
    g.letterSpacing = "2.6px";
    g.textAlign = "center";
    g.fillStyle = "#6d5c38";
    g.fillText(HEADING, 0, 0);
    g.canvas.ink = g.measureText(HEADING).width;
  });
  Object.assign(rv, { paper, heading });
  const wide = heading.cv.ink,
    ding = pic(170, 90, 85, 55, K, (g) => {
      g.font = '700 46px "Noto Sans Thai", sans-serif';
      g.textAlign = "center";
      g.lineWidth = 6;
      g.lineJoin = "round";
      g.strokeStyle = "rgba(9,40,30,.75)";
      g.strokeText("ติ๊ง!", 0, 0);
      g.fillStyle = "#f3e6bd";
      g.fillText("ติ๊ง!", 0, 0);
    });
  // The cylinder's shading over the sheet, where it is wrapped round the roller.
  const wrap = pic(
    SHEET.w,
    ROLL.r * 2 + 30,
    SHEET.w / 2,
    ROLL.r + 30,
    K,
    (g) => {
      g.fillStyle = lin(g, 0, -ROLL.r - 30, 0, ROLL.r, [
        [0, "rgba(70,56,28,0)"],
        [0.22, "rgba(70,56,28,.13)"],
        [0.38, "rgba(255,255,255,.35)"],
        [0.6, "rgba(70,56,28,.08)"],
        [1, "rgba(40,30,12,.62)"],
      ]);
      g.fillRect(-SHEET.w / 2, -ROLL.r - 30, SHEET.w, ROLL.r * 2 + 30);
    },
  );
  // Where the ink took badly: paper showing through each figure.
  const thin = c.digits.map((d) => {
    const cellW = cell * 1.1,
      tall = (size / u) * 0.9;
    return pic(cellW, tall, cellW / 2, tall / 2, K, (g) => {
      const dots = sheet(cellW, tall, K);
      for (let i = 0; i < 260; i++) {
        dots.g.fillStyle = `rgba(251,246,232,${rnd(0.08, 0.5)})`;
        disc(dots.g, rnd(0, cellW), rnd(0, tall), rnd(0.4, 1.9), rnd(0.4, 1.4));
        dots.g.fill();
      }
      const lean = pick([-1, 1]);
      dots.g.fillStyle = lin(dots.g, 0, 0, lean * 30, tall, [
        [0, "rgba(251,246,232,.2)"],
        [0.4, "rgba(251,246,232,0)"],
        [0.8, "rgba(251,246,232,0)"],
        [1, "rgba(251,246,232,.16)"],
      ]);
      dots.g.fillRect(0, 0, cellW, tall);
      g.font = `800 ${size / u}px Manrope, sans-serif`;
      const m = g.measureText(d),
        x =
          (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2 -
          (d === "1" ? (size / u) * 0.025 : 0);
      g.fillText(d, x, (size / u) * 0.368);
      g.globalCompositeOperation = "source-in";
      g.drawImage(dots.cv, -cellW / 2, -tall / 2, cellW, tall);
    });
  });

  rv.thin = thin;
  // What happens when: the rattle of the heading, then the figures, then the bell.
  const TYPE = [0.13 * D, 0.31 * D],
    BACK = [0.32 * D, 0.42 * D],
    END = 0.77 * D,
    at = (i) => (i - (c.len - 1) / 2) * cell,
    hits = c.digits.map((_, i) => ({
      t: D * (c.len > 1 ? lerp(0.49, 0.74, i / (c.len - 1)) : 0.68),
      key: KEYS.findIndex((q) => q.ch === c.digits[i]),
      hinge: rnd(-34, 34),
    })),
    taps = Array.from({ length: 15 }, (_, i) => ({
      t: lerp(...TYPE, (i + 0.5) / 15) + rnd(-0.004, 0.004) * D,
      key: Math.floor(rnd(10, KEYS.length)),
      hinge: rnd(-78, 78),
    }));
  const swing = (g, bar, from, hinge, t, up, down) => {
    const q =
      t < from
        ? span(t, from - up, from) ** 1.7
        : 1 - smooth(span(t, from + down * 0.18, from + down));
    if (q <= 0 || q > 1) return;
    const lift = lerp(-0.25, TAU / 4, q);
    g.save();
    g.translate(hinge, HINGE);
    g.rotate(Math.atan2(-hinge, HINGE - STRIKE));
    const near = lerp(0.45, 1, q) * (1 + 0.28 * Math.cos(lift) * q);
    g.scale(near, near * Math.max(0.05, Math.abs(Math.sin(lift))));
    g.globalAlpha *= clamp(q * 7, 0, 1);
    put(g, bar, 0, 0);
    g.restore();
  };
  let turn = 0;
  const step = (t, dt, sec) => {
    back.begin(t, dt);
    front.begin(t, dt);
    const g = back.g,
      f = front.g;
    // Where the carriage is, x, and the top of the sheet, y.
    const typed = span(t, ...TYPE);
    let x = wide / 2 - typed * wide,
      y = STRIKE - SHEET.heading + 6;
    const swingBack = easeInOut(span(t, ...BACK));
    x = lerp(x, -at(0), swingBack) + Math.sin(swingBack * Math.PI) * 6;
    y = lerp(y, STRIKE - SHEET.digits, smooth(span(t, ...BACK)));
    hits.forEach((h, i) => {
      if (i < c.len - 1)
        x -= cell * easeBack(span(t, h.t + 0.02 * D, h.t + 0.075 * D));
    });
    const home = easeInOut(span(t, END, END + 0.1 * D));
    x = lerp(x, 0, home);
    y = lerp(y, 112, home);
    const jolt = Math.max(
        ...hits.map((h) =>
          t < h.t ? 0 : Math.exp(-(t - h.t) / (0.022 * D)) * (t > END ? 0 : 1),
        ),
      ),
      come = easeOut(span(t, 0, D * 0.13)),
      seen = clamp(t / (D * 0.09), 0, 1);
    const since = rv.out ? performance.now() - rv.out : 0,
      // It leans as it tears, so by then the reveal's sheet is the only one.
      torn = since > rv.TORN - 50;
    if (rv.out) y -= rv.pull(since);
    turn += sec * (typed > 0 && typed < 1 ? 5 : 0) + jolt * sec * 9;
    for (const q of [g, f]) {
      q.translate(W / 2, top);
      q.scale(u, u);
      q.globalAlpha = seen;
      q.translate(
        0,
        (1 - come) * 70 + jolt * 3 + 800 * span(since, rv.TORN + 40, 920) ** 2,
      );
    }
    put(g, shadow, 0, 742);

    // The carriage and the sheet round its roller.
    put(g, carriage, x, ROLL.y);
    g.save();
    g.beginPath();
    if (torn) g.rect(-900, STRIKE - 7, 1800, ROLL.y + ROLL.r - STRIKE + 7);
    else g.rect(-900, 0, 1800, ROLL.y + ROLL.r);
    g.clip();
    put(g, paper, x, y);
    if (typed > 0) {
      g.beginPath();
      g.rect(x - wide / 2 - 4, 0, wide * typed + 4, 785);
      g.clip();
      put(g, heading, x, y + SHEET.heading);
    }
    g.restore();
    put(g, wrap, x, ROLL.y);
    num.style.transform =
      home < 1
        ? `translate(${x * u}px,${(y - 112 + (1 - come) * 70 + jolt * 3) * u}px)`
        : "none";
    hits.forEach((h, i) => {
      if (t < h.t || rv.out) return;
      figures[i].style.opacity = 1;
      put(f, thin[i], x + at(i), y + SHEET.digits);
    });
    put(f, rail, x, ROLL.y);

    // The machine, its spools turning as it types.
    put(f, body, 0, 0);
    const raise = Math.max(
      0,
      ...hits.map((h) => 1 - Math.abs(t - h.t) / (0.05 * D)),
      ...taps.map((h) => 0.35 * (1 - Math.abs(t - h.t) / (0.02 * D))),
    );
    // The ribbon rises to meet the type.
    const ry = 449 - raise * 46;
    f.lineJoin = "round";
    for (const [lw, tone] of [
      [15, "#10221b"],
      [1.4, "rgba(170,205,188,.45)"],
    ]) {
      f.strokeStyle = tone;
      f.lineWidth = lw;
      const o = lw < 3 ? -6.5 : 0;
      f.beginPath();
      f.moveTo(-262, 452 + o);
      f.lineTo(-92, ry + o);
      f.lineTo(92, ry + o);
      f.lineTo(262, 452 + o);
      f.stroke();
    }
    for (const m of [-1, 1]) {
      f.fillStyle = lin(f, m * 92 - 5, 0, m * 92 + 5, 0, STEEL);
      box(f, m * 92 - 5, ry - 13, 10, 482 - ry, 3);
      f.fill();
      put(f, spool, m * 268, 458);
      for (let i = 0; i < 5; i++) {
        const a = turn + (i / 5) * TAU;
        f.fillStyle = "#1a2b23";
        disc(f, m * 268 + Math.cos(a) * 36, 452 + Math.sin(a) * 10.5, 10, 3.6);
        f.fill();
      }
      f.fillStyle = "#f3e6bd";
      disc(f, m * 268, 451, 9, 4);
      f.fill();
    }
    for (const q of KEYS) q.down = 0;
    for (const h of [...taps, ...hits]) {
      const long = h.hinge && hits.includes(h) ? 0.05 : 0.022;
      KEYS[h.key].down = Math.max(
        KEYS[h.key].down,
        smooth(clamp(1.25 - Math.abs(t - h.t) / (long * D), 0, 1)),
      );
    }
    for (const q of KEYS)
      putAt(f, q.img, q.x, q.y + q.down * 9, { sx: q.s * (1 - q.down * 0.05) });
    put(f, space, 0, 711 + 5 * Math.sin(Math.PI * span(t, 0.42 * D, 0.47 * D)));
    for (const h of taps)
      swing(f, smallBar, h.t, h.hinge, t, 0.022 * D, 0.03 * D);
    for (const h of hits)
      swing(f, bigBar, h.t, h.hinge, t, 0.05 * D, 0.075 * D);

    // The bell, and what it says.
    const rung = (t - END - 0.02 * D) / D,
      shake = rung > 0 ? Math.exp(-rung * 5) : 0;
    putAt(f, bell, 354, 456, { a: Math.sin(rung * 95) * 0.17 * shake });
    if (rung > 0) {
      f.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        const q = span(rung, i * 0.045, 0.26 + i * 0.045);
        if (q <= 0 || q >= 1) continue;
        f.strokeStyle = `rgba(243,230,189,${(1 - q) * 0.8})`;
        f.lineWidth = 3.4 * (1 - q) + 0.6;
        for (const a of [-0.75, -2.4]) {
          f.beginPath();
          f.arc(354, 444, 48 + 60 * easeOut(q), a - 0.42, a + 0.42);
          f.stroke();
        }
      }
      const say = span(rung, 0, 0.07);
      putAt(f, ding, 452, 340 - 8 * easeOut(clamp(rung * 2, 0, 1)), {
        a: 0.1,
        sx: easeBack(say) || 0.01,
        o: say * 3,
      });
    }
  };
  await play(c, step, 1100);
}
