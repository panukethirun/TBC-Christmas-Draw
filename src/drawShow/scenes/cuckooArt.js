// The cuckoo clocks of cuckooGroup.js: carved chalets with snow on the roof, and the bird that
// lives in them. Measured in u, half the width of a house; origin in the middle of the sign
// that hangs over its front.
import { berry, fir, rnd, TAU } from "../paintKit.js";
import { box, BRASS, disc, grain, lin, pic, poly, rad, wood } from "./kit.js";

export const DOOR = { x: 0, y: -0.79 }, // the sill the bird stands on
  DIAL = { x: 0, y: 0.05, r: 0.4 },
  SIGN = { w: 1.86, h: 0.98, y: -0.44 }, // its rod
  FOOT = 0.72;

/** Colours of the houses: walls, shutters and door, and the cloth of the sign. */
export const HOUSES = [
  {
    wall: ["#2e1b10", "#5c3a22", "#8a5f3a", "#b98a5a"],
    trim: "#2f6a53",
    cloth: ["#7c3341", "#5a1f2c", "#36101a"],
  },
  {
    wall: ["#231712", "#46302a", "#6b4a3c", "#96705a"],
    trim: "#7c3341",
    cloth: ["#2f6a53", "#1b4a39", "#0d2d22"],
  },
  {
    wall: ["#2b2116", "#574527", "#83693f", "#b0935f"],
    trim: "#37606f",
    cloth: ["#37606f", "#22424f", "#122831"],
  },
  {
    wall: ["#261a14", "#4d3223", "#7a5237", "#a87b55"],
    trim: "#5e4364",
    cloth: ["#5e4364", "#412c48", "#271829"],
  },
  {
    wall: ["#29201a", "#54443a", "#7f6b5b", "#ab9683"],
    trim: "#6d4330",
    cloth: ["#6d4330", "#482a1e", "#2c1710"],
  },
];

const roofLine = (g, d = 0) =>
  poly(g, [
    [0, -1.3 - d],
    [1.08 + d, -0.42],
    [0.9, -0.3],
    [0, -1.02],
    [-0.9, -0.3],
    [-1.08 - d, -0.42],
  ]);

/** The clock without its hands, bird, door, pendulum and weights. */
export const paintHouse = (u, k, { wall, trim }) =>
  pic(2.7 * u, 2.7 * u, 1.35 * u, 1.65 * u, k, (g) => {
    g.scale(u, u);
    g.save();
    g.shadowColor = "rgba(2,16,12,.55)";
    g.shadowBlur = 0.16 * u * k;
    g.shadowOffsetY = 0.09 * u * k;
    g.fillStyle = wall[1];
    poly(g, [
      [0, -1.16],
      [0.82, -0.4],
      [0.82, FOOT],
      [-0.82, FOOT],
      [-0.82, -0.4],
    ]);
    g.fill();
    g.restore();
    // Boards.
    g.save();
    g.clip();
    for (let i = -5; i < 5; i++) {
      box(g, i * 0.166, -1.3, 0.166, 2.1);
      wood(g, i * 0.166, -1.3, 0.166, 2.1, wall);
      g.fillStyle = "rgba(10,5,2,.55)";
      g.fillRect(i * 0.166 - 0.006, -1.3, 0.012, 2.1);
    }
    // The shade of the eaves.
    g.fillStyle = lin(g, 0, -0.5, 0, 0, [
      [0, "rgba(10,5,2,.6)"],
      [1, "rgba(10,5,2,0)"],
    ]);
    g.fillRect(-1, -1.3, 2, 1.3);
    g.restore();
    // Corner posts and the beam below.
    for (const m of [-1, 1]) {
      box(g, m * 0.79 - 0.055, -0.42, 0.11, 1.14, 0.02);
      wood(g, m * 0.79 - 0.055, -0.42, 0.11, 1.14, wall);
      // Shutters.
      box(g, m * 0.585 - 0.1, -0.2, 0.2, 0.5, 0.02);
      g.fillStyle = trim;
      g.fill();
      g.strokeStyle = "rgba(255,246,221,.35)";
      g.lineWidth = 0.014;
      g.stroke();
      for (let i = 0; i < 6; i++) {
        g.fillStyle = i % 2 ? "rgba(0,0,0,.2)" : "rgba(255,255,255,.13)";
        g.fillRect(m * 0.585 - 0.075, -0.17 + i * 0.076, 0.15, 0.035);
      }
    }
    // The dial.
    const { x, y, r } = DIAL;
    g.save();
    g.shadowColor = "rgba(0,0,0,.5)";
    g.shadowBlur = 0.06 * u * k;
    disc(g, x, y, r + 0.05);
    g.fillStyle = lin(g, -r, y - r, r, y + r, BRASS);
    g.fill();
    g.restore();
    disc(g, x, y, r);
    g.fillStyle = rad(g, -0.1, y - 0.14, 0, 0, y, r, [
      [0, "#fffaf0"],
      [0.7, "#efe3c8"],
      [1, "#c8b68f"],
    ]);
    g.fill();
    g.fillStyle = "#2e1b10";
    g.textAlign = "center";
    g.textBaseline = "middle";
    // Canvas type has a smallest size, so it is set large and scaled.
    "XII I II III IV V VI VII VIII IX X XI".split(" ").forEach((n, i) => {
      const a = (i / 12) * TAU;
      g.save();
      g.translate(x + Math.sin(a) * r * 0.79, y - Math.cos(a) * r * 0.79);
      g.rotate(a);
      g.scale(0.01, 0.01);
      g.font = "700 8.4px Georgia, 'Times New Roman', serif";
      g.fillText(n, 0, 0);
      g.restore();
    });
    // The doorway, dark inside.
    g.beginPath();
    g.roundRect(-0.2, DOOR.y - 0.27, 0.4, 0.31, [0.2, 0.2, 0, 0]);
    g.fillStyle = "#120a06";
    g.fill();
    g.strokeStyle = wall[3];
    g.lineWidth = 0.035;
    g.stroke();
    box(g, -0.28, DOOR.y + 0.03, 0.56, 0.055, 0.015);
    wood(g, -0.28, DOOR.y + 0.03, 0.56, 0.055, wall);
    // The base, with a rail and fir along it.
    box(g, -0.93, FOOT - 0.04, 1.86, 0.13, 0.03);
    wood(g, -0.93, FOOT - 0.04, 1.86, 0.13, wall);
    // The roof: shingled barge boards.
    g.save();
    g.shadowColor = "rgba(0,0,0,.5)";
    g.shadowBlur = 0.08 * u * k;
    g.shadowOffsetY = 0.03 * u * k;
    roofLine(g);
    g.fillStyle = wall[1];
    g.fill();
    g.restore();
    roofLine(g);
    g.save();
    g.clip();
    g.fillStyle = lin(g, 0, -1.3, 0, -0.3, [
      [0, wall[3]],
      [0.5, wall[2]],
      [1, wall[1]],
    ]);
    g.fillRect(-1.2, -1.4, 2.4, 1.3);
    for (const m of [-1, 1])
      for (let i = 0; i < 13; i++) {
        const q = i / 13;
        g.strokeStyle = "rgba(20,10,4,.5)";
        g.lineWidth = 0.013;
        g.beginPath();
        g.moveTo(m * 1.08 * q, -1.3 + 0.88 * q);
        g.lineTo(m * (1.08 * q - 0.12), -1.3 + 0.88 * q + 0.26);
        g.stroke();
      }
    grain(g, -1.2, -1.4, 2.4, 1.3, 60);
    g.restore();
    // Snow on it.
    const snow = new Path2D();
    snow.moveTo(-1.16, -0.4);
    snow.quadraticCurveTo(-1.16, -0.5, -1.05, -0.56);
    snow.lineTo(-0.1, -1.38);
    snow.quadraticCurveTo(0, -1.46, 0.1, -1.38);
    snow.lineTo(1.05, -0.56);
    snow.quadraticCurveTo(1.16, -0.5, 1.16, -0.4);
    for (let i = 0; i <= 12; i++) {
      // The lower edge, sagging between the shingles, from right to left.
      const q = 1 - i / 6,
        x1 = 1.02 * q,
        y1 = -1.24 + 0.83 * Math.abs(q);
      snow.quadraticCurveTo(
        x1 + 0.09,
        y1 + 0.045 + (i % 3) * 0.02,
        x1,
        y1 - 0.02,
      );
    }
    snow.closePath();
    g.save();
    g.shadowColor = "rgba(0,0,0,.35)";
    g.shadowBlur = 0.04 * u * k;
    g.shadowOffsetY = 0.02 * u * k;
    g.fillStyle = lin(g, 0, -1.45, 0, -0.35, [
      [0, "#ffffff"],
      [1, "#d6e4e6"],
    ]);
    g.fill(snow);
    g.restore();
    for (const m of [-1, 1]) {
      for (const [x0, a, l] of [
        [0.5, 0.2, 0.34],
        [0.62, Math.PI - 0.25, 0.36],
        [0.56, 0.75, 0.24],
      ])
        (g.save(), g.scale(m, 1), fir(g, x0, FOOT + 0.01, l, a), g.restore());
      berry(g, m * 0.55, FOOT + 0.02, 0.042);
      berry(g, m * 0.63, FOOT + 0.05, 0.038);
      berry(g, m * 0.6, FOOT - 0.03, 0.036);
    }
  });

/** One of the two leaves of the bird's door, hinged at 0. */
export const paintLeaf = (u, k, { trim }) =>
  pic(0.24 * u, 0.32 * u, 0.02 * u, 0.29 * u, k, (g) => {
    g.scale(u, u);
    g.beginPath();
    g.moveTo(0, 0.02);
    g.lineTo(0, -0.08);
    g.quadraticCurveTo(0.02, -0.26, 0.195, -0.27);
    g.lineTo(0.195, 0.02);
    g.closePath();
    g.fillStyle = trim;
    g.fill();
    g.strokeStyle = "rgba(255,246,221,.5)";
    g.lineWidth = 0.014;
    g.stroke();
    disc(g, 0.165, -0.1, 0.015);
    g.fillStyle = "#e9d5a0";
    g.fill();
  });
/** A hand of the clock pointing up. */
export const paintHand = (u, k, long) =>
  pic(0.14 * u, (long + 0.12) * u, 0.07 * u, (long + 0.02) * u, k, (g) => {
    g.scale(u, u);
    g.fillStyle = "#2e1b10";
    g.beginPath();
    g.moveTo(-0.013, 0.06);
    g.lineTo(-0.013, -long * 0.6);
    g.quadraticCurveTo(-0.05, -long * 0.72, 0, -long);
    g.quadraticCurveTo(0.05, -long * 0.72, 0.013, -long * 0.6);
    g.lineTo(0.013, 0.06);
    g.fill();
    disc(g, 0, 0, 0.032);
    g.fill();
  });
/** The pendulum, hung at 0, 0. */
export const paintPendulum = (u, k) =>
  pic(0.5 * u, 0.75 * u, 0.25 * u, 0.02 * u, k, (g) => {
    g.scale(u, u);
    g.fillStyle = "#8a6d3a";
    g.fillRect(-0.012, 0, 0.024, 0.46);
    // A carved leaf.
    g.translate(0, 0.5);
    g.beginPath();
    g.moveTo(0, -0.17);
    for (const [cx, cy, x, y] of [
      [0.06, -0.11, 0.17, -0.12],
      [0.12, -0.03, 0.19, 0.04],
      [0.09, 0.05, 0.08, 0.12],
      [0.03, 0.12, 0, 0.2],
      [-0.03, 0.12, -0.08, 0.12],
      [-0.09, 0.05, -0.19, 0.04],
      [-0.12, -0.03, -0.17, -0.12],
      [-0.06, -0.11, 0, -0.17],
    ])
      g.quadraticCurveTo(cx, cy, x, y);
    g.fillStyle = lin(g, -0.19, -0.1, 0.19, 0.16, BRASS);
    g.fill();
    g.strokeStyle = "rgba(46,27,16,.6)";
    g.lineWidth = 0.012;
    g.beginPath();
    for (const [x, y] of [
      [0, 0.17],
      [0.13, -0.08],
      [-0.13, -0.08],
      [0.14, 0.03],
      [-0.14, 0.03],
    ]) {
      g.moveTo(0, -0.12);
      g.lineTo(x, y);
    }
    g.stroke();
  });
/** A weight shaped as a fir cone, hung at 0, 0. */
export const paintCone = (u, k) =>
  pic(0.26 * u, 0.42 * u, 0.13 * u, 0.02 * u, k, (g) => {
    g.scale(u, u);
    for (let row = 0; row < 8; row++) {
      const y = 0.05 + row * 0.041,
        w = 0.1 * Math.sin(((row + 1.6) / 9.4) * Math.PI);
      for (let i = -1; i <= 1; i++) {
        const x = (i + (row % 2 ? 0.5 : 0) - 0.12) * w * 0.85;
        g.fillStyle = lin(g, x - 0.04, y, x + 0.04, y + 0.04, [
          [0, "#a88358"],
          [1, "#4c3320"],
        ]);
        disc(g, x, y, w * 0.52, 0.036);
        g.fill();
      }
    }
    disc(g, 0, 0.02, 0.02);
    g.fillStyle = "#c9ab6b";
    g.fill();
  });

/**
 * The bird, looking to the right, its feet at 0, 0 and about .5 high; lift: its wing, from
 * -1 (down) to 1 (up); open: its beak.
 */
export function drawBird(g, lift = 0, open = 0, wine = false) {
  const coat = wine
    ? ["#a8586a", "#7c3341", "#4c1a25"]
    : ["#7fa3ab", "#4a7480", "#274751"];
  // Tail.
  g.fillStyle = coat[2];
  for (const a of [0.12, -0.05, -0.22]) {
    g.save();
    g.translate(-0.15, -0.14);
    g.rotate(a - 0.35);
    g.beginPath();
    g.moveTo(0, -0.04);
    g.lineTo(-0.27, -0.035);
    g.quadraticCurveTo(-0.31, 0, -0.27, 0.03);
    g.lineTo(0, 0.045);
    g.fill();
    g.restore();
  }
  // Body and head in one.
  const body = new Path2D(
    "M-.2 -.13C-.2 -.28 -.08 -.32 0 -.36C.02 -.5 .11 -.54 .18 -.51C.27 -.48 .29 -.38 .25 -.31C.29 -.17 .2 -.02 .04 -.01C-.1 0 -.2 -.04 -.2 -.13Z",
  );
  g.fillStyle = lin(g, 0, -0.52, 0, 0, [
    [0, coat[0]],
    [0.5, coat[1]],
    [1, coat[2]],
  ]);
  g.fill(body);
  g.save();
  g.clip(body);
  g.fillStyle = "#f3e9d2";
  disc(g, 0.19, -0.15, 0.15, 0.19, -0.25);
  g.fill();
  g.strokeStyle = `${coat[2]}88`;
  g.lineWidth = 0.013;
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.arc(0.17, -0.3 + i * 0.065, 0.1, 0.5, 2.2);
    g.stroke();
  }
  g.strokeStyle = "rgba(255,255,255,.45)";
  g.lineWidth = 0.02;
  g.stroke(body);
  g.restore();
  // Beak.
  for (const m of [-1, 1]) {
    g.save();
    g.translate(0.262, -0.415);
    g.rotate(m * open * 0.42 + 0.06);
    g.fillStyle = m < 0 ? "#d8c08a" : "#a88950";
    g.beginPath();
    g.moveTo(-0.015, 0);
    g.lineTo(0, m * 0.036);
    g.lineTo(0.135, 0.004);
    g.closePath();
    g.fill();
    g.restore();
  }
  disc(g, 0.185, -0.435, 0.026);
  g.fillStyle = "#14100c";
  g.fill();
  disc(g, 0.193, -0.443, 0.009);
  g.fillStyle = "#fff";
  g.fill();
  // The wing, from its shoulder.
  g.save();
  g.translate(0.03, -0.27);
  g.rotate(-0.25 + lift * 1.15);
  g.scale(1, 1 - 0.25 * Math.abs(lift));
  const wing = new Path2D(
    "M.05 -.04C-.05 -.09 -.24 -.05 -.36 .1C-.28 .09 -.27 .1 -.29 .15C-.21 .12 -.19 .14 -.2 .19C-.08 .19 .07 .1 .05 -.04Z",
  );
  g.fillStyle = lin(g, 0, -0.08, -0.15, 0.18, [
    [0, coat[0]],
    [1, coat[2]],
  ]);
  g.fill(wing);
  g.strokeStyle = "rgba(243,233,210,.75)";
  g.lineWidth = 0.014;
  g.stroke(wing);
  g.beginPath();
  g.moveTo(-0.01, 0.03);
  g.lineTo(-0.2, 0.09);
  g.moveTo(-0.01, 0.07);
  g.lineTo(-0.14, 0.14);
  g.stroke();
  g.restore();
}

/** The cloth of the sign, let down from 0, 0, with a fringe. */
export const paintSign = (u, k, { cloth }) =>
  pic(
    (SIGN.w + 0.2) * u,
    (SIGN.h + 0.3) * u,
    (SIGN.w / 2 + 0.1) * u,
    0.08 * u,
    k,
    (g) => {
      g.scale(u, u);
      const { w, h } = SIGN;
      g.fillStyle = lin(g, 0, 0, 0, h, [
        [0, cloth[1]],
        [0.4, cloth[0]],
        [1, cloth[1]],
      ]);
      g.fillRect(-w / 2, 0, w, h);
      // Soft folds.
      for (let i = 0; i < 9; i++) {
        const x = -w / 2 + ((i + 0.5) / 9) * w;
        g.fillStyle = lin(g, x - 0.1, 0, x + 0.1, 0, [
          [0, "rgba(255,255,255,0)"],
          [0.35, "rgba(255,255,255,.06)"],
          [0.7, "rgba(0,0,0,.1)"],
          [1, "rgba(0,0,0,0)"],
        ]);
        g.fillRect(x - 0.1, 0, 0.2, h);
      }
      g.save();
      g.beginPath();
      g.rect(-w / 2, 0, w, h);
      g.clip();
      for (let i = 0; i < 500; i++) {
        g.fillStyle = i % 2 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.07)";
        g.fillRect(rnd(-w / 2, w / 2), rnd(0, h), 0.03, 0.006);
      }
      g.restore();
      g.strokeStyle = "#c4a464";
      g.lineWidth = 0.022;
      g.strokeRect(-w / 2 + 0.06, 0.06, w - 0.12, h - 0.13);
      g.strokeStyle = "#c4a46488";
      g.lineWidth = 0.009;
      g.strokeRect(-w / 2 + 0.095, 0.095, w - 0.19, h - 0.2);
    },
  );
/** The rod it is rolled round, at its lower end; and the one it hangs from. */
export const paintRod = (u, k) =>
  pic(
    (SIGN.w + 0.3) * u,
    0.16 * u,
    (SIGN.w / 2 + 0.15) * u,
    0.08 * u,
    k,
    (g) => {
      g.scale(u, u);
      box(g, -SIGN.w / 2 - 0.05, -0.032, SIGN.w + 0.1, 0.064, 0.03);
      g.fillStyle = lin(g, 0, -0.032, 0, 0.032, BRASS);
      g.fill();
      for (const m of [-1, 1]) {
        disc(g, m * (SIGN.w / 2 + 0.07), 0, 0.052);
        g.fillStyle = rad(
          g,
          m * (SIGN.w / 2 + 0.07) - 0.015,
          -0.02,
          0,
          m * (SIGN.w / 2 + 0.07),
          0,
          0.052,
          [
            [0, "#fff6da"],
            [0.4, "#c9ab6b"],
            [1, "#5d4419"],
          ],
        );
        g.fill();
      }
    },
  );
