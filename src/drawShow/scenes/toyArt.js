// The elves' toy workshop of toyGroup.js: the elves with their tools, the wooden toys they
// make, the machine the toys come out of and the belt. Everything is measured in u, half the
// width of a toy; a toy and an elf stand at 0, 0, on the belt and behind it.
import { TAU } from "../paintKit.js";
import { box, BRASS, disc, lin, pic, poly, rad, WOOD, wood } from "./kit.js";

/** The middle of the number on every toy. */
export const FACE = -0.74;
/** Light, middle and dark of the paints: wine, green, blue, plum and cocoa. */
export const PAINTS = [
  ["#b25a66", "#87303f", "#561c28"],
  ["#5d9c7c", "#2f6e53", "#194534"],
  ["#7da7b4", "#457384", "#264956"],
  ["#9a7ba3", "#674a70", "#402b47"],
  ["#a97f63", "#754e38", "#4a2e20"],
];
const BARE = ["#ecd6ae", "#cfae7d", "#a07c4e"],
  CREAMS = ["#fffaf0", "#eedfc0", "#c2ad83"],
  FUR = ["#b48a68", "#8a6246", "#5a3c29"];

/* ================= toys ================= */

// A toy is drawn with p: { bare, main, sub, trim }, each of them three tones. Bare, it is
// plain wood, before the paint is on.
const sheen = (g, c, x0, y0, x1, y1) =>
  lin(g, x0, y0, x1, y1, [
    [0, c[0]],
    [0.45, c[1]],
    [1, c[2]],
  ]);
const edge = (g, p, w = 0.02) => {
  g.strokeStyle = p.bare ? "rgba(70,44,20,.45)" : "rgba(10,8,6,.35)";
  g.lineWidth = w;
  g.stroke();
};
const gleam = (g, x, y, w) => {
  g.strokeStyle = "rgba(255,255,255,.4)";
  g.lineCap = "round";
  g.lineWidth = 0.035;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + w, y);
  g.stroke();
};
const wheel = (g, p, x, y, r) => {
  disc(g, x, y, r);
  g.fillStyle = p.bare ? BARE[2] : "#2c211b";
  g.fill();
  disc(g, x, y, r * 0.66);
  g.fillStyle = sheen(g, p.trim, x - r, y - r, x + r, y + r);
  g.fill();
  disc(g, x, y, r * 0.2);
  g.fillStyle = p.bare ? BARE[2] : "#7a5a26";
  g.fill();
};
const eyes = (g, y, d, r = 0.045) => {
  for (const m of [-1, 1]) {
    disc(g, m * d, y, r, r * 1.15);
    g.fillStyle = "#1d130d";
    g.fill();
    disc(g, m * d + r * 0.3, y - r * 0.4, r * 0.32);
    g.fillStyle = "#fff";
    g.fill();
  }
};
const cheeks = (g, y, d, r = 0.07) => {
  g.fillStyle = "rgba(190,84,84,.4)";
  for (const m of [-1, 1]) (disc(g, m * d, y, r, r * 0.75), g.fill());
};

const TOYS = {
  bus(g, p) {
    box(g, -1.02, -1.52, 2.04, 1.32, [0.3, 0.36, 0.12, 0.12]);
    g.fillStyle = sheen(g, p.main, 0, -1.55, 0, -0.2);
    g.fill();
    edge(g, p);
    gleam(g, -0.68, -1.475, 1.3);
    for (let i = 0; i < 4; i++) {
      box(g, -0.88 + i * 0.45, -1.4, 0.38, 0.24, 0.06);
      g.fillStyle = p.bare
        ? BARE[2]
        : lin(g, 0, -1.4, 0, -1.16, [
            [0, "#dff0ee"],
            [1, "#8fb4b8"],
          ]);
      g.fill();
      edge(g, p, 0.018);
    }
    box(g, -1.04, -0.36, 2.08, 0.1, 0.04);
    g.fillStyle = sheen(g, p.trim, 0, -0.36, 0, -0.26);
    g.fill();
    if (!p.bare) {
      disc(g, 0.98, -0.5, 0.05, 0.07);
      g.fillStyle = "#fff6dd";
      g.fill();
    }
    wheel(g, p, -0.58, -0.21, 0.21);
    wheel(g, p, 0.58, -0.21, 0.21);
  },
  drum(g, p) {
    const side = new Path2D("M-.96 -1.3V-.18C-.96 .06 .96 .06 .96 -.18V-1.3Z");
    g.fillStyle = lin(g, -0.96, 0, 0.96, 0, [
      [0, p.main[2]],
      [0.25, p.main[0]],
      [0.6, p.main[1]],
      [1, p.main[2]],
    ]);
    g.fill(side);
    // The cords keep to the rims, clear of the number.
    g.strokeStyle = p.bare ? BARE[2] : "rgba(255,246,221,.5)";
    g.lineWidth = 0.022;
    g.beginPath();
    for (let i = 0; i < 9; i++) {
      const x = -0.88 + i * 0.22,
        d = 0.09 * Math.sqrt(1 - (x / 0.98) ** 2);
      g.moveTo(x - 0.1, -1.16 + d);
      g.lineTo(x, -1.04 + d);
      g.lineTo(x + 0.1, -1.16 + d);
      g.moveTo(x - 0.1, -0.18 + d);
      g.lineTo(x, -0.3 + d);
      g.lineTo(x + 0.1, -0.18 + d);
    }
    g.stroke();
    for (const y of [-1.3, -0.2]) {
      const rim = new Path2D(
        `M-1 ${y}C-1 ${y + 0.17} 1 ${y + 0.17} 1 ${y}V${y + 0.12}C1 ${y + 0.3} -1 ${y + 0.3} -1 ${y + 0.12}Z`,
      );
      g.fillStyle = lin(g, -1, 0, 1, 0, [
        [0, p.trim[2]],
        [0.3, p.trim[0]],
        [0.65, p.trim[1]],
        [1, p.trim[2]],
      ]);
      g.fill(rim);
    }
    disc(g, 0, -1.3, 1, 0.13);
    g.fillStyle = p.bare ? BARE[1] : "#f3e8cf";
    g.fill();
    edge(g, p, 0.03);
    for (const m of [-1, 1]) {
      g.save();
      g.translate(m * 0.12, -1.36);
      g.rotate(m * 0.3);
      box(g, -0.55, -0.025, 1.1, 0.05, 0.025);
      g.fillStyle = p.bare ? BARE[2] : WOOD[3];
      g.fill();
      disc(g, m * -0.55, 0, 0.07, 0.055);
      g.fillStyle = p.bare ? BARE[1] : CREAMS[1];
      g.fill();
      g.restore();
    }
  },
  robot(g, p) {
    for (const m of [-1, 1]) {
      box(g, m * 0.46 - 0.26, -0.26, 0.52, 0.26, [0.1, 0.1, 0.03, 0.03]);
      g.fillStyle = sheen(g, p.sub, 0, -0.26, 0, 0);
      g.fill();
      edge(g, p);
      // Arms, with a gripping hand.
      box(g, m * 1.02 - 0.09, -1.1, 0.18, 0.5, 0.09);
      g.fillStyle = sheen(g, p.sub, m * 1.02 - 0.09, 0, m * 1.02 + 0.09, 0);
      g.fill();
      edge(g, p);
      g.strokeStyle = p.trim[1];
      g.lineWidth = 0.06;
      g.beginPath();
      g.arc(m * 1.02, -0.49, 0.1, -0.6, Math.PI + 0.6);
      g.stroke();
    }
    box(g, -0.1, -1.36, 0.2, 0.2);
    g.fillStyle = p.trim[2];
    g.fill();
    box(g, -0.94, -1.22, 1.88, 0.99, 0.13);
    g.fillStyle = sheen(g, p.main, -0.6, -1.25, 0.4, -0.15);
    g.fill();
    edge(g, p);
    gleam(g, -0.8, -1.16, 1.5);
    for (const x of [-0.85, 0.85])
      for (const y of [-1.12, -0.33]) {
        disc(g, x, y, 0.035);
        g.fillStyle = p.trim[0];
        g.fill();
      }
    box(g, -0.44, -1.76, 0.88, 0.46, 0.12);
    g.fillStyle = sheen(g, p.sub, -0.4, -1.76, 0.3, -1.3);
    g.fill();
    edge(g, p);
    g.fillStyle = p.trim[1];
    g.fillRect(-0.02, -1.93, 0.04, 0.18);
    disc(g, 0, -1.95, 0.06);
    g.fillStyle = p.bare ? BARE[0] : "#c2616b";
    g.fill();
    for (const m of [-1, 1]) {
      disc(g, m * 0.19, -1.58, 0.105);
      g.fillStyle = p.bare ? BARE[2] : "#f8f2df";
      g.fill();
      edge(g, p, 0.025);
      if (p.bare) continue;
      disc(g, m * 0.19 + 0.015, -1.57, 0.045);
      g.fillStyle = "#1d2a2c";
      g.fill();
    }
    if (!p.bare) {
      box(g, -0.17, -1.42, 0.34, 0.06, 0.03);
      g.fillStyle = "#1d2a2c";
      g.fill();
    }
  },
  bear(g, p) {
    const fur = p.bare ? BARE : FUR;
    for (const m of [-1, 1]) {
      disc(g, m * 0.32, -1.84, 0.17);
      g.fillStyle = fur[1];
      g.fill();
      edge(g, p);
      disc(g, m * 0.32, -1.83, 0.09);
      g.fillStyle = fur[0];
      g.fill();
    }
    // The jumper, with a ribbed hem and collar.
    box(g, -1, -1.24, 2, 1.16, 0.44);
    g.fillStyle = rad(g, -0.25, -0.95, 0, 0, -0.7, 1.15, [
      [0, p.main[0]],
      [0.55, p.main[1]],
      [1, p.main[2]],
    ]);
    g.fill();
    edge(g, p);
    g.save();
    g.clip();
    g.strokeStyle = p.bare ? "rgba(70,44,20,.2)" : "rgba(255,246,221,.22)";
    g.lineWidth = 0.02;
    g.beginPath();
    for (let x = -0.95; x < 1; x += 0.075) {
      g.moveTo(x, -0.3);
      g.lineTo(x, -0.05);
    }
    g.stroke();
    g.fillStyle = p.trim[1];
    g.fillRect(-1, -0.33, 2, 0.045);
    g.restore();
    disc(g, 0, -1.47, 0.46, 0.42);
    g.fillStyle = rad(g, -0.12, -1.62, 0, 0, -1.47, 0.5, [
      [0, fur[0]],
      [0.6, fur[1]],
      [1, fur[2]],
    ]);
    g.fill();
    edge(g, p);
    disc(g, 0, -1.36, 0.2, 0.15);
    g.fillStyle = p.bare ? BARE[0] : "#e8d3b0";
    g.fill();
    if (!p.bare) {
      eyes(g, -1.54, 0.17);
      cheeks(g, -1.42, 0.31);
      disc(g, 0, -1.42, 0.06, 0.045);
      g.fillStyle = "#2c1a12";
      g.fill();
      g.strokeStyle = "#2c1a12";
      g.lineWidth = 0.02;
      g.beginPath();
      g.arc(-0.045, -1.36, 0.045, 0.1, 2.6);
      g.moveTo(0.09, -1.355);
      g.arc(0.045, -1.36, 0.045, 0.1, 2.6);
      g.stroke();
    }
    for (const m of [-1, 1]) {
      disc(g, m * 0.66, -0.15, 0.24, 0.17);
      g.fillStyle = fur[1];
      g.fill();
      edge(g, p);
      disc(g, m * 0.66, -0.14, 0.13, 0.09);
      g.fillStyle = fur[0];
      g.fill();
    }
  },
  boat(g, p) {
    g.fillStyle = p.bare ? BARE[2] : WOOD[2];
    g.fillRect(-0.035, -1.95, 0.07, 0.85);
    for (const [pts, c] of [
      [
        [
          [-0.08, -1.88],
          [-0.08, -1.26],
          [-0.72, -1.26],
        ],
        CREAMS,
      ],
      [
        [
          [0.08, -1.78],
          [0.08, -1.26],
          [0.6, -1.26],
        ],
        p.sub,
      ],
    ]) {
      poly(g, pts);
      g.fillStyle = sheen(g, p.bare ? BARE : c, 0, -1.9, 0, -1.2);
      g.fill();
      edge(g, p);
    }
    poly(g, [
      [0, -2.02],
      [0.24, -1.96],
      [0, -1.9],
    ]);
    g.fillStyle = p.main[0];
    g.fill();
    const hull = new Path2D(
      "M-1.1 -1.18H1.12C1.08 -.75 .98 -.42 .78 -.22H-.8C-.98 -.42 -1.08 -.75 -1.1 -1.18Z",
    );
    g.fillStyle = sheen(g, p.main, 0, -1.2, 0, -0.2);
    g.fill(hull);
    g.save();
    g.clip(hull);
    g.fillStyle = p.trim[1];
    g.fillRect(-1.2, -0.36, 2.4, 0.05);
    g.strokeStyle = "rgba(0,0,0,.14)";
    g.lineWidth = 0.014;
    for (const y of [-0.95, -0.72, -0.5]) {
      g.beginPath();
      g.moveTo(-1.2, y);
      g.lineTo(1.2, y);
      g.stroke();
    }
    g.restore();
    g.strokeStyle = "rgba(10,8,6,.35)";
    g.lineWidth = 0.02;
    g.stroke(hull);
    box(g, -1.15, -1.24, 2.31, 0.11, 0.05);
    g.fillStyle = sheen(g, p.trim, 0, -1.24, 0, -1.13);
    g.fill();
    wheel(g, p, -0.5, -0.15, 0.15);
    wheel(g, p, 0.5, -0.15, 0.15);
  },
  doll(g, p) {
    const body = new Path2D(
      "M-.5 -1.5C-.56 -2.06 .56 -2.06 .5 -1.5C.52 -1.3 1 -1.2 1 -.66C1 -.3 .86 0 .62 0H-.62C-.86 0 -1 -.3 -1 -.66C-1 -1.2 -.52 -1.3 -.5 -1.5Z",
    );
    g.fillStyle = rad(g, -0.3, -1.1, 0, 0, -0.8, 1.25, [
      [0, p.main[0]],
      [0.5, p.main[1]],
      [1, p.main[2]],
    ]);
    g.fill(body);
    g.save();
    g.clip(body);
    // A scarf over its head, tied under the chin.
    g.fillStyle = sheen(g, p.sub, -0.4, -2, 0.4, -1.2);
    g.fillRect(-1.1, -2.1, 2.2, 0.82);
    disc(g, 0, -1.28, 0.56, 0.11);
    g.fill();
    g.fillStyle = p.sub[1];
    g.fillRect(-1.1, -0.2, 2.2, 0.3);
    g.fillStyle = p.trim[1];
    g.fillRect(-1.1, -0.24, 2.2, 0.05);
    if (!p.bare)
      for (let i = 0; i < 8; i++) {
        disc(g, -0.7 + i * 0.2, -0.09, 0.045);
        g.fillStyle = CREAMS[1];
        g.fill();
      }
    g.restore();
    g.strokeStyle = "rgba(10,8,6,.35)";
    g.lineWidth = 0.02;
    g.stroke(body);
    disc(g, 0, -1.56, 0.34, 0.31);
    g.fillStyle = p.bare ? BARE[0] : "#f0d6b8";
    g.fill();
    edge(g, p);
    if (!p.bare) {
      g.save();
      g.clip();
      g.fillStyle = "#4a2e20";
      disc(g, -0.24, -1.86, 0.32, 0.2, -0.5);
      g.fill();
      disc(g, 0.24, -1.86, 0.32, 0.2, 0.5);
      g.fill();
      g.restore();
      eyes(g, -1.56, 0.13, 0.038);
      cheeks(g, -1.46, 0.21, 0.06);
      g.strokeStyle = "#7c3341";
      g.lineWidth = 0.024;
      g.lineCap = "round";
      g.beginPath();
      g.arc(0, -1.47, 0.07, 0.5, 2.64);
      g.stroke();
    }
  },
};
export const TOY_KINDS = Object.keys(TOYS);

/** A toy; main and sub: its paints. Without them it is bare wood. */
export const paintToy = (u, k, kind, main, sub) =>
  pic(2.5 * u, 2.3 * u, 1.25 * u, 2.15 * u, k, (g) => {
    g.scale(u, u);
    TOYS[kind](
      g,
      main
        ? { main, sub, trim: ["#efe0b8", "#bd9f63", "#7a5f33"] }
        : {
            bare: true,
            main: BARE,
            sub: BARE,
            trim: [BARE[0], BARE[2], BARE[2]],
          },
    );
  });
/** The key that winds a toy up; turn it by its width. */
export const paintKey = (u, k) =>
  pic(0.5 * u, 0.44 * u, 0.02 * u, 0.22 * u, k, (g) => {
    g.scale(u, u);
    g.fillStyle = lin(g, 0, -0.2, 0, 0.2, BRASS);
    g.fillRect(0, -0.03, 0.2, 0.06);
    g.beginPath();
    for (const m of [-1, 1]) {
      g.moveTo(0.42, m * 0.1);
      g.arc(0.31, m * 0.1, 0.11, 0, TAU);
      g.moveTo(0.36, m * 0.1);
      g.arc(0.31, m * 0.1, 0.05, 0, TAU, true);
    }
    g.fill();
  });

/* ================= elves ================= */

/** Five elves: cloth, skin, hair, and what tells one from another. */
export const ELVES = [
  { cloth: PAINTS[1], skin: "#f0cfae", hair: "#6b3f28", beard: false },
  { cloth: PAINTS[0], skin: "#e4b78f", hair: "#3a241a", braids: true },
  {
    cloth: PAINTS[2],
    skin: "#f3d8bd",
    hair: "#d9d2c4",
    beard: true,
    specs: true,
  },
  { cloth: PAINTS[3], skin: "#c8946c", hair: "#2a1a14", beard: false },
  {
    cloth: PAINTS[4],
    skin: "#f0cfae",
    hair: "#8d4a34",
    braids: true,
    specs: true,
  },
];
const SHOULDER = { x: 0.36, y: -1.72 };

/**
 * An elf from the belt up. joy: 0 to 1, how glad it is; shut: its eyes are closed; look: where
 * it looks, -1 to 1 each way; tilt: of its head; swing: how far the tip of its hat hangs over.
 */
export function drawElf(
  g,
  { cloth, skin, hair, beard, braids, specs },
  { joy = 0, shut = false, look = [0, 0], tilt = 0, swing = 0 } = {},
) {
  // Tunic, belt and the pointed collar.
  const coat = new Path2D(
    "M-.26 -1.88C-.5 -1.84 -.56 -1.6 -.6 -1.2L-.74 .5H.74L.6 -1.2C.56 -1.6 .5 -1.84 .26 -1.88Z",
  );
  g.fillStyle = lin(g, -0.6, 0, 0.6, 0, [
    [0, cloth[2]],
    [0.35, cloth[0]],
    [0.7, cloth[1]],
    [1, cloth[2]],
  ]);
  g.fill(coat);
  g.fillStyle = "#3a241a";
  g.fillRect(-0.64, -0.92, 1.28, 0.13);
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const x = -0.36 + i * 0.12;
    g.moveTo(x, -1.86);
    g.lineTo(x + 0.06, -1.64 - Math.abs(i - 2.5) * 0.025);
    g.lineTo(x + 0.12, -1.86);
  }
  g.fillStyle = CREAMS[1];
  g.fill();

  g.save();
  g.translate(0, -1.88);
  g.rotate(tilt);
  g.translate(0, 1.88);
  // Ears.
  for (const m of [-1, 1]) {
    g.save();
    g.scale(m, 1);
    g.beginPath();
    g.moveTo(0.3, -2.3);
    g.quadraticCurveTo(0.5, -2.44, 0.74, -2.42);
    g.quadraticCurveTo(0.6, -2.12, 0.3, -2.08);
    g.closePath();
    g.fillStyle = skin;
    g.fill();
    g.strokeStyle = "rgba(90,40,20,.3)";
    g.lineWidth = 0.016;
    g.stroke();
    g.beginPath();
    g.moveTo(0.38, -2.23);
    g.quadraticCurveTo(0.5, -2.34, 0.64, -2.36);
    g.quadraticCurveTo(0.54, -2.2, 0.38, -2.15);
    g.fillStyle = "rgba(176,84,70,.35)";
    g.fill();
    if (braids) {
      for (let i = 0; i < 4; i++) {
        disc(g, 0.4 + 0.02 * i, -2.02 + i * 0.13, 0.095 - i * 0.008, 0.08);
        g.fillStyle = hair;
        g.fill();
        g.strokeStyle = "rgba(0,0,0,.25)";
        g.stroke();
      }
      disc(g, 0.47, -1.53, 0.05, 0.04);
      g.fillStyle = cloth[0];
      g.fill();
    }
    g.restore();
  }
  // Head.
  disc(g, 0, -2.19, 0.41, 0.37);
  g.fillStyle = rad(g, -0.12, -2.3, 0, 0, -2.19, 0.44, [
    [0, "#fff1e0"],
    [0.35, skin],
    [1, skin],
  ]);
  g.fill();
  g.strokeStyle = "rgba(90,40,20,.28)";
  g.lineWidth = 0.016;
  g.stroke();
  if (beard) {
    g.beginPath();
    g.moveTo(-0.41, -2.2);
    g.bezierCurveTo(-0.46, -1.86, -0.2, -1.72, 0, -1.62);
    g.bezierCurveTo(0.2, -1.72, 0.46, -1.86, 0.41, -2.2);
    g.bezierCurveTo(0.3, -2.02, 0.16, -2.1, 0, -2.1);
    g.bezierCurveTo(-0.16, -2.1, -0.3, -2.02, -0.41, -2.2);
    g.fillStyle = lin(g, 0, -2.1, 0, -1.62, [
      [0, "#fffaf0"],
      [1, hair],
    ]);
    g.fill();
  } else {
    // A fringe under the hat.
    g.beginPath();
    g.moveTo(-0.38, -2.3);
    g.quadraticCurveTo(-0.26, -2.26, -0.2, -2.36);
    g.quadraticCurveTo(-0.08, -2.28, 0, -2.37);
    g.quadraticCurveTo(0.12, -2.28, 0.2, -2.36);
    g.quadraticCurveTo(0.28, -2.27, 0.38, -2.3);
    g.lineTo(0.34, -2.5);
    g.lineTo(-0.34, -2.5);
    g.fillStyle = hair;
    g.fill();
  }
  const [lx, ly] = [look[0] * 0.035, look[1] * 0.03];
  cheeks(g, -2.1 + ly, 0.25, 0.075);
  g.strokeStyle = "#2a1712";
  g.lineCap = "round";
  g.lineWidth = 0.032;
  if (shut || joy > 0.5) {
    g.beginPath();
    for (const m of [-1, 1]) {
      const y = -2.18 + ly,
        a = joy > 0.5 ? -1 : 1;
      g.moveTo(m * 0.15 + lx - 0.06, y - a * 0.012);
      g.quadraticCurveTo(
        m * 0.15 + lx,
        y + a * 0.06,
        m * 0.15 + lx + 0.06,
        y - a * 0.012,
      );
    }
    g.stroke();
  } else {
    g.save();
    g.translate(lx, ly);
    eyes(g, -2.2, 0.15, 0.05);
    g.restore();
  }
  if (specs) {
    g.strokeStyle = "#8a6d3a";
    g.lineWidth = 0.022;
    for (const m of [-1, 1])
      (disc(g, m * 0.15 + lx, -2.2 + ly, 0.105), g.stroke());
    g.beginPath();
    g.moveTo(-0.045 + lx, -2.21 + ly);
    g.lineTo(0.045 + lx, -2.21 + ly);
    g.stroke();
  }
  // Mouth, then the nose over it.
  g.beginPath();
  if (joy > 0.2) {
    g.moveTo(-0.11 + lx, -2.03 + ly);
    g.quadraticCurveTo(lx, -2.0 + ly, 0.11 + lx, -2.03 + ly);
    g.quadraticCurveTo(
      0.08 + lx,
      -2.03 + ly + 0.15 * joy,
      lx,
      -2.03 + ly + 0.15 * joy,
    );
    g.quadraticCurveTo(
      -0.08 + lx,
      -2.03 + ly + 0.15 * joy,
      -0.11 + lx,
      -2.03 + ly,
    );
    g.fillStyle = "#6e2430";
    g.fill();
  } else {
    g.strokeStyle = "#6e3428";
    g.lineWidth = 0.025;
    g.arc(lx, -2.08 + ly, 0.085, 0.5, 2.64);
    g.stroke();
  }
  disc(g, lx * 1.3, -2.12 + ly, 0.055, 0.047);
  g.fillStyle = "#d98f78";
  g.fill();

  // The hat: a soft cone whose tip hangs over to one side, with a bell.
  const tx = 0.52 + swing * 0.35,
    ty = -2.74 + Math.abs(swing) * 0.1;
  g.beginPath();
  g.moveTo(-0.4, -2.42);
  g.bezierCurveTo(-0.36, -2.8, -0.16, -3.06, 0.1, -3.05);
  g.bezierCurveTo(0.32, -3.04, tx - 0.04, -2.98, tx, ty);
  g.bezierCurveTo(tx - 0.16, -2.86, 0.3, -2.82, 0.4, -2.42);
  g.closePath();
  g.fillStyle = lin(g, -0.4, -2.6, 0.5, -2.7, [
    [0, cloth[1]],
    [0.3, cloth[0]],
    [0.7, cloth[1]],
    [1, cloth[2]],
  ]);
  g.fill();
  g.strokeStyle = "rgba(10,8,6,.3)";
  g.lineWidth = 0.018;
  g.stroke();
  disc(g, tx, ty + 0.05, 0.075);
  g.fillStyle = rad(g, tx - 0.02, ty + 0.02, 0, tx, ty + 0.05, 0.08, [
    [0, "#fff6da"],
    [0.45, "#c9ab6b"],
    [1, "#6d5223"],
  ]);
  g.fill();
  g.beginPath();
  g.moveTo(-0.45, -2.42);
  g.quadraticCurveTo(0, -2.62, 0.45, -2.42);
  g.lineWidth = 0.17;
  g.strokeStyle = "#d3dedd";
  g.stroke();
  g.lineWidth = 0.13;
  g.strokeStyle = "#fbfcf8";
  g.stroke();
  g.restore();
}

/** An arm of an elf from its shoulder (side -1 or 1) to a hand at x, y, bent outwards. */
export function drawArm(g, { cloth, skin }, side, x, y) {
  const sx = side * SHOULDER.x,
    sy = SHOULDER.y,
    d = Math.hypot(x - sx, y - sy) || 1e-3,
    L = Math.max(0.62, d * 0.505),
    h = Math.sqrt(Math.max(0, L * L - (d * d) / 4)),
    nx = (-(y - sy) / d) * h,
    ny = ((x - sx) / d) * h,
    // Of the two ways to bend, the one further out.
    m = nx * side > 0 ? 1 : -1,
    ex = (sx + x) / 2 + nx * m,
    ey = (sy + y) / 2 + ny * m,
    wx = x + (ex - x) * 0.2,
    wy = y + (ey - y) * 0.2;
  g.lineCap = g.lineJoin = "round";
  const sleeve = new Path2D();
  sleeve.moveTo(sx, sy);
  sleeve.quadraticCurveTo(ex, ey, wx, wy);
  for (const [c, w] of [
    ["rgba(10,8,6,.35)", 0.27],
    [cloth[1], 0.235],
  ]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke(sleeve);
  }
  g.save();
  g.translate(-0.03, -0.04);
  g.strokeStyle = cloth[0];
  g.lineWidth = 0.07;
  g.stroke(sleeve);
  g.restore();
  disc(g, x, y, 0.125);
  g.fillStyle = skin;
  g.fill();
  g.strokeStyle = "rgba(90,40,20,.4)";
  g.lineWidth = 0.018;
  g.stroke();
  // The cuff, across the wrist.
  const q = Math.atan2(y - ey, x - ex);
  g.save();
  g.translate(wx, wy);
  g.rotate(q);
  box(g, -0.06, -0.15, 0.12, 0.3, 0.055);
  g.fillStyle = "#fbfcf8";
  g.fill();
  g.restore();
}

/** The mallet, held at 0, 0, its handle along x; the head is struck downwards, MALLET away. */
export const MALLET = 0.66;
export const paintMallet = (u, k) =>
  pic(1.15 * u, 0.66 * u, 0.2 * u, 0.33 * u, k, (g) => {
    g.scale(u, u);
    box(g, -0.16, -0.042, 0.8, 0.084, 0.04);
    wood(g, -0.16, -0.042, 0.8, 0.084);
    box(g, MALLET - 0.16, -0.28, 0.32, 0.56, 0.06);
    wood(g, MALLET - 0.16, -0.28, 0.32, 0.56, [
      "#5c3a22",
      "#8a5f3a",
      "#b98a5a",
      "#dcb988",
    ]);
    for (const y of [-0.24, 0.17]) {
      box(g, MALLET - 0.17, y, 0.34, 0.07, 0.02);
      g.fillStyle = lin(g, MALLET - 0.17, 0, MALLET + 0.17, 0, BRASS);
      g.fill();
    }
  });
/** A broad brush, held at 0, 0, its tip BRUSH away along x, loaded with paint. */
export const BRUSH = 0.86;
export const paintBrush = (u, k, paint) =>
  pic(1.2 * u, 0.5 * u, 0.2 * u, 0.25 * u, k, (g) => {
    g.scale(u, u);
    box(g, -0.16, -0.04, 0.6, 0.08, 0.04);
    wood(g, -0.16, -0.04, 0.6, 0.08);
    box(g, 0.38, -0.15, 0.17, 0.3, 0.03);
    g.fillStyle = lin(g, 0, -0.15, 0, 0.15, BRASS);
    g.fill();
    g.beginPath();
    g.moveTo(0.55, -0.15);
    g.lineTo(0.76, -0.17);
    g.quadraticCurveTo(0.9, -0.08, 0.92, 0.03);
    g.quadraticCurveTo(0.82, 0.13, 0.72, 0.17);
    g.lineTo(0.55, 0.15);
    g.closePath();
    g.fillStyle = lin(g, 0.55, 0, 0.92, 0, [
      [0, "#d9c39a"],
      [0.35, "#b99d6d"],
      [0.42, paint[1]],
      [1, paint[0]],
    ]);
    g.fill();
  });

/* ================= the workshop ================= */

/** A brass cog of n teeth round 0, 0. */
export const paintCog = (r, n, k, tones = BRASS) =>
  pic(r * 2.1, r * 2.1, r * 1.05, r * 1.05, k, (g) => {
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const s = TAU / n,
        a = i * s;
      g.arc(0, 0, r * 0.82, a, a + s * 0.45);
      g.arc(0, 0, r, a + s * 0.55, a + s * 0.9);
    }
    g.closePath();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      g.moveTo(Math.cos(a) * r * 0.46 + r * 0.15, Math.sin(a) * r * 0.46);
      g.arc(
        Math.cos(a) * r * 0.46,
        Math.sin(a) * r * 0.46,
        r * 0.15,
        0,
        TAU,
        true,
      );
    }
    g.fillStyle = lin(g, -r, -r, r, r, tones);
    g.fill();
    g.strokeStyle = "rgba(30,18,4,.5)";
    g.lineWidth = r * 0.04;
    g.stroke();
    disc(g, 0, 0, r * 0.18);
    g.fillStyle = "#3a2a12";
    g.fill();
  });

/** Where the parts of the machine are, from its door. */
export const MACHINE = {
  w: 1.9,
  window: [-0.64, -1.32, 0.34],
  chimney: [-0.58, -2.92],
};
/** The toy machine: a little house, its door at 0 with the belt running out of it. */
export const paintMachine = (u, k) =>
  pic(2.5 * u, 3.3 * u, 2.1 * u, 3.1 * u, k, (g) => {
    g.scale(u, u);
    const {
      w,
      window: [wx, wy, wr],
      chimney: [cx, cy],
    } = MACHINE;
    // Chimney.
    box(g, cx - 0.14, cy, 0.28, 0.9);
    g.fillStyle = lin(g, cx - 0.14, 0, cx + 0.14, 0, [
      [0, "#6b2a35"],
      [0.4, "#9c4c58"],
      [1, "#4c1a25"],
    ]);
    g.fill();
    box(g, cx - 0.19, cy - 0.05, 0.38, 0.12, 0.03);
    g.fillStyle = lin(g, cx - 0.19, 0, cx + 0.19, 0, BRASS);
    g.fill();
    // Walls of upright boards.
    g.save();
    g.shadowColor = "rgba(2,16,12,.5)";
    g.shadowBlur = 0.14 * u * k;
    g.shadowOffsetX = 0.05 * u * k;
    box(g, -w, -2.14, w, 2.2);
    g.fillStyle = PAINTS[1][1];
    g.fill();
    g.restore();
    for (let i = 0; i < 9; i++) {
      const b = w / 9;
      g.fillStyle = lin(g, -w + i * b, 0, -w + (i + 1) * b, 0, [
        [0, "#4f8f70"],
        [0.2, "#35775b"],
        [0.85, "#265c45"],
        [1, "#123528"],
      ]);
      g.fillRect(-w + i * b, -2.14, b, 2.2);
    }
    g.fillStyle = lin(g, 0, -2.14, 0, -1.7, [
      [0, "rgba(4,16,12,.55)"],
      [1, "rgba(4,16,12,0)"],
    ]);
    g.fillRect(-w, -2.14, w, 0.5);
    // The window, dark behind the cogs that turn in it.
    disc(g, wx, wy, wr + 0.07);
    g.fillStyle = lin(g, wx - wr, wy - wr, wx + wr, wy + wr, BRASS);
    g.fill();
    disc(g, wx, wy, wr);
    g.fillStyle = rad(g, wx, wy, 0, wx, wy, wr, [
      [0, "#5a4a30"],
      [1, "#1a1a12"],
    ]);
    g.fill();
    // The sign.
    box(g, -0.98, -0.74, 0.68, 0.32, 0.06);
    g.fillStyle = PAINTS[0][2];
    g.fill();
    g.strokeStyle = "#bd9f63";
    g.lineWidth = 0.03;
    g.stroke();
    g.save();
    g.translate(-0.64, -0.575);
    g.scale(0.01, 0.01);
    g.font = "800 21px Manrope, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#f7ecd2";
    g.fillText("TOYS", 0, 1);
    g.restore();
    // The mouth it lets the toys out of: a brass hood.
    box(g, -0.2, -2.1, 0.32, 2.16, [0.06, 0.12, 0, 0]);
    g.fillStyle = lin(g, -0.2, 0, 0.12, 0, BRASS);
    g.fill();
    for (let i = 0; i < 7; i++) {
      disc(g, -0.12, -1.98 + i * 0.31, 0.03);
      g.fillStyle = "#6d5223";
      g.fill();
    }
    // Roof, with snow on it.
    poly(g, [
      [-w - 0.14, -2.1],
      [-w * 0.52, -2.72],
      [0.2, -2.1],
    ]);
    wood(g, -w - 0.2, -2.75, w + 0.4, 0.7);
    const snow = new Path2D(
      "M-2.08 -2.12C-2.1 -2.2 -2 -2.26 -1.9 -2.32L-1.12 -2.78C-1.02 -2.84 -.94 -2.84 -.84 -2.78L.12 -2.24C.26 -2.16 .26 -2.02 .14 -2.02C.04 -2.02 .06 -2.12 -.06 -2.14C-.2 -2.16 -.2 -2.02 -.34 -2.06C-.5 -2.12 -.5 -2.26 -.66 -2.24C-.84 -2.22 -.82 -2.1 -.98 -2.12C-1.14 -2.14 -1.12 -2.28 -1.3 -2.24C-1.46 -2.2 -1.46 -2.06 -1.62 -2.06C-1.78 -2.06 -1.8 -2.14 -1.9 -2.08C-1.98 -2.02 -2.06 -2.04 -2.08 -2.12Z",
    );
    g.fillStyle = lin(g, 0, -2.85, 0, -2, [
      [0, "#ffffff"],
      [1, "#d3e2e4"],
    ]);
    g.fill(snow);
  });
/** The steady part of the belt: its brass rail and a panel of boards down to the floor. */
export function paintBench(g, W, H, y, u) {
  const top = y + 0.17 * u;
  g.save();
  g.shadowColor = "rgba(0,0,0,.45)";
  g.shadowBlur = 0.2 * u;
  box(g, -20, top, W + 40, H - top + 20);
  g.fillStyle = WOOD[1];
  g.fill();
  g.restore();
  const rows = Math.max(1, Math.round((H - top) / (0.42 * u))),
    b = (H - top) / rows;
  for (let i = 0; i < rows; i++) {
    box(g, -2, top + i * b, W + 4, b);
    wood(g, -2, top + i * b, W + 4, b, [
      "#24150c",
      "#45291a",
      "#66432a",
      "#8d6442",
    ]);
  }
  g.fillStyle = lin(g, 0, top, 0, top + 0.3 * u, [
    [0, "rgba(10,5,2,.6)"],
    [1, "rgba(10,5,2,0)"],
  ]);
  g.fillRect(0, top, W, 0.3 * u);
  box(g, -9, top - 0.02 * u, W + 18, 0.09 * u);
  g.fillStyle = lin(g, 0, top - 0.02 * u, 0, top + 0.07 * u, BRASS);
  g.fill();
}

/** What hangs from the line overhead: parts for the toys, about 1 u long, hung at 0, 0. */
export const paintParts = (u, k) =>
  [
    // A star, a wheel, a ball, a block and a candy cane.
    (g) => {
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU - TAU / 4,
          d = i % 2 ? 0.13 : 0.28;
        g.lineTo(Math.cos(a) * d, Math.sin(a) * d);
      }
      g.closePath();
      g.fillStyle = sheen(g, CREAMS, -0.2, -0.25, 0.2, 0.25);
      g.fill();
    },
    (g) => {
      disc(g, 0, 0, 0.25);
      g.fillStyle = PAINTS[0][1];
      g.fill();
      disc(g, 0, 0, 0.17);
      g.fillStyle = sheen(g, BARE, -0.2, -0.2, 0.2, 0.2);
      g.fill();
      g.strokeStyle = PAINTS[0][1];
      g.lineWidth = 0.035;
      for (let i = 0; i < 3; i++) {
        g.rotate(TAU / 6);
        g.beginPath();
        g.moveTo(-0.2, 0);
        g.lineTo(0.2, 0);
        g.stroke();
      }
    },
    (g) => {
      disc(g, 0, 0, 0.25);
      g.fillStyle = rad(g, -0.08, -0.1, 0, 0, 0, 0.26, [
        [0, PAINTS[2][0]],
        [0.6, PAINTS[2][1]],
        [1, PAINTS[2][2]],
      ]);
      g.fill();
      g.clip();
      g.fillStyle = CREAMS[1];
      g.rotate(-0.3);
      g.fillRect(-0.3, -0.055, 0.6, 0.11);
    },
    (g) => {
      g.rotate(0.12);
      box(g, -0.21, -0.21, 0.42, 0.42, 0.05);
      g.fillStyle = PAINTS[3][2];
      g.fill();
      box(g, -0.165, -0.165, 0.33, 0.33, 0.03);
      g.fillStyle = sheen(g, PAINTS[3], -0.2, -0.2, 0.2, 0.2);
      g.fill();
      disc(g, 0, 0, 0.09);
      g.fillStyle = CREAMS[1];
      g.fill();
    },
    (g) => {
      const cane = new Path2D("M-.09 .3V-.12C-.09 -.3 .17 -.3 .17 -.1");
      g.lineCap = "round";
      g.lineWidth = 0.12;
      g.strokeStyle = CREAMS[0];
      g.stroke(cane);
      g.setLineDash([0.07, 0.09]);
      g.lineCap = "butt";
      g.strokeStyle = PAINTS[0][1];
      g.stroke(cane);
    },
  ].map((paint) =>
    pic(0.7 * u, 1.05 * u, 0.35 * u, 0.06 * u, k, (g) => {
      g.scale(u, u);
      // The hook it hangs on.
      g.strokeStyle = "#a98d55";
      g.lineWidth = 0.03;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, 0.36);
      g.stroke();
      disc(g, 0, 0, 0.05);
      g.fillStyle = "#c9ab6b";
      g.fill();
      g.translate(0, 0.62);
      paint(g);
    }),
  );
