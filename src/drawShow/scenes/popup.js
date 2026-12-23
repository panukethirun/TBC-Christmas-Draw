// The pop-up card: its cover falls open towards us and becomes the snow, and the paper
// village stands up on it layer by layer. The sign in the middle comes last; its slats turn
// like a blind and leave the number.
import {
  berry,
  easeInOut,
  easeOut,
  fir,
  put,
  rnd,
  snowflake,
  TAU,
} from "../paintKit.js";
import {
  box,
  disc,
  easeBack,
  grain,
  groundShadow,
  INK,
  layer,
  lerp,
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

const SCRIPT = '"Dancing Script", cursive';
const GREET = "Season's Greetings";
export const FOIL = [
  [0, "#a98545"],
  [0.3, "#efdca8"],
  [0.55, "#bd9a58"],
  [0.8, "#f2e2b6"],
  [1, "#9a773a"],
];

/** The current path cut out of card: its own small shadow, the colour, and a pale cut edge. */
export function cut(g, s, fill, edge = "#ffffff8c") {
  g.save();
  g.shadowColor = "rgba(8,24,26,.5)";
  g.shadowBlur = s * 3;
  g.shadowOffsetX = s;
  g.shadowOffsetY = s * 1.6;
  g.fillStyle = fill;
  g.fill();
  g.restore();
  g.strokeStyle = edge;
  g.lineWidth = s * 0.7;
  g.stroke();
}
export const foilStar = (g, x, y, r, k = 0.3) => {
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU,
      q = i % 2 ? r * k : i % 4 ? r * 0.72 : r;
    g.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q);
  }
  g.closePath();
};

/** A fir of four paper tiers with snow on them. */
export function paperFir(g, x, y, h, s, tone = ["#3f7d69", "#1f5343"]) {
  g.fillStyle = "#5c3a22";
  g.fillRect(x - h * 0.035, y - h * 0.12, h * 0.07, h * 0.13);
  for (let i = 3; i >= 0; i--) {
    const top = y - h + i * h * 0.185,
      half = h * (0.13 + i * 0.062),
      low = top + h * (0.3 + i * 0.012);
    const tier = () => {
      g.beginPath();
      g.moveTo(x, top);
      g.lineTo(x + half, low);
      for (let j = 0; j < 5; j++) {
        const u = x + half - (half * 2 * (j + 0.5)) / 5;
        g.quadraticCurveTo(
          u + half * 0.06,
          low + h * 0.03,
          u - half * 0.2,
          low,
        );
      }
      g.closePath();
    };
    tier();
    cut(
      g,
      s,
      lin(g, x - half, 0, x + half, 0, [
        [0, tone[0]],
        [0.5, tone[0]],
        [0.5, tone[1]],
        [1, tone[1]],
      ]),
      "#a9cbb966",
    );
    // Snow on its top, a second piece of paper.
    g.beginPath();
    g.moveTo(x, top - s);
    g.lineTo(x + half * 0.52, top + h * 0.15);
    g.quadraticCurveTo(
      x + half * 0.3,
      top + h * 0.13,
      x + half * 0.2,
      top + h * 0.17,
    );
    g.quadraticCurveTo(x, top + h * 0.12, x - half * 0.2, top + h * 0.18);
    g.quadraticCurveTo(
      x - half * 0.34,
      top + h * 0.13,
      x - half * 0.55,
      top + h * 0.16,
    );
    g.closePath();
    cut(g, s * 0.6, "#f3f5f0", "#ffffff");
  }
}

/** A gabled house of paper, or the church with its tower. */
export function paperHouse(g, x, y, w, h, wall, s, church) {
  const lit = (a, b, c, d, r = 0) => {
    box(g, a, b, c, d, [r, r, 0, 0]);
    g.fillStyle = lin(g, 0, b, 0, b + d, [
      [0, "#f6e6b8"],
      [1, "#d9b87a"],
    ]);
    g.fill();
    g.strokeStyle = "#4a3324";
    g.lineWidth = s * 0.8;
    g.stroke();
    g.beginPath();
    g.moveTo(a + c / 2, b);
    g.lineTo(a + c / 2, b + d);
    g.moveTo(a, b + d * 0.5);
    g.lineTo(a + c, b + d * 0.5);
    g.stroke();
  };
  const roof = (x0, x1, base, peak) => {
    const m = (x0 + x1) / 2,
      d = (x1 - x0) * 0.1;
    g.beginPath();
    g.moveTo(m, peak);
    g.lineTo(x1, base);
    g.quadraticCurveTo(x1 + d * 0.2, base + d, x1 - d, base + d * 0.5);
    g.lineTo(m, peak + d * 1.7);
    g.lineTo(x0 + d, base + d * 0.5);
    g.quadraticCurveTo(x0 - d * 0.2, base + d, x0, base);
    g.closePath();
    cut(g, s, "#f4f5ef", "#ffffff");
  };
  const block = (a, b, top, peak) => {
    poly(g, [
      [a, y],
      [a, top],
      [(a + b) / 2, peak],
      [b, top],
      [b, y],
    ]);
    cut(
      g,
      s,
      lin(g, a, 0, b, 0, [
        [0, wall[0]],
        [1, wall[1]],
      ]),
      "#ffffff55",
    );
  };
  if (church) {
    const tw = w * 0.42;
    block(x - w * 0.28, x + w * 0.72, y - h * 0.42, y - h * 0.62);
    roof(x - w * 0.36, x + w * 0.8, y - h * 0.42, y - h * 0.66);
    for (const i of [0.24, 0.48])
      lit(x + w * i, y - h * 0.32, w * 0.12, h * 0.2, w * 0.06);
    block(x - w * 0.4, x - w * 0.4 + tw, y - h * 0.7, y - h * 0.74);
    lit(x - w * 0.4 + tw * 0.32, y - h * 0.6, tw * 0.36, h * 0.13, tw * 0.18);
    lit(x - w * 0.4 + tw * 0.26, y - h * 0.2, tw * 0.48, h * 0.2, tw * 0.24);
    roof(x - w * 0.46, x - w * 0.34 + tw, y - h * 0.7, y - h * 0.96);
    const cx = x - w * 0.4 + tw / 2,
      cy = y - h * 0.95;
    g.strokeStyle = "#d8bd7e";
    g.lineWidth = s * 2;
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx, cy - h * 0.085);
    g.moveTo(cx - h * 0.024, cy - h * 0.058);
    g.lineTo(cx + h * 0.024, cy - h * 0.058);
    g.stroke();
    return;
  }
  g.fillStyle = "#6b4a3a";
  g.fillRect(x + w * 0.2, y - h * 1.02, w * 0.12, h * 0.3);
  box(g, x + w * 0.18, y - h * 1.06, w * 0.16, h * 0.07, s);
  g.fillStyle = "#f4f5ef";
  g.fill();
  block(x - w / 2, x + w / 2, y - h * 0.6, y - h * 0.95);
  roof(x - w * 0.6, x + w * 0.6, y - h * 0.57, y - h);
  lit(x - w * 0.09, y - h * 0.72, w * 0.18, h * 0.14);
  for (const i of [-0.36, 0.14])
    lit(x + w * i, y - h * 0.46, w * 0.22, h * 0.2);
}

/** A reindeer cut from brown card, h high at the shoulder, looking right. */
export function deer(g, x, y, h, dir, s) {
  g.save();
  g.translate(x, y);
  g.scale(dir * h, h);
  g.beginPath();
  g.moveTo(-0.5, -0.66);
  g.bezierCurveTo(-0.42, -0.8, 0.1, -0.76, 0.26, -0.8);
  g.bezierCurveTo(0.38, -0.86, 0.42, -1.04, 0.47, -1.16);
  g.lineTo(0.43, -1.25);
  g.lineTo(0.53, -1.21);
  g.quadraticCurveTo(0.64, -1.2, 0.74, -1.08);
  g.quadraticCurveTo(0.73, -1.01, 0.62, -1.02);
  g.quadraticCurveTo(0.58, -0.86, 0.46, -0.62);
  g.lineTo(0.41, 0);
  g.lineTo(0.34, 0);
  g.lineTo(0.31, -0.44);
  g.quadraticCurveTo(-0.1, -0.36, -0.28, -0.46);
  g.lineTo(-0.36, -0.24);
  g.lineTo(-0.34, 0);
  g.lineTo(-0.41, 0);
  g.lineTo(-0.46, -0.26);
  g.quadraticCurveTo(-0.44, -0.44, -0.5, -0.58);
  g.lineTo(-0.58, -0.6);
  g.closePath();
  const hide = lin(g, 0, -1.2, 0, 0, [
    [0, "#a07a56"],
    [0.6, "#7d5a3c"],
    [1, "#5b3f29"],
  ]);
  cut(g, s / h, hide, "#e7cfae88");
  // The far pair of legs, a shade darker, and the antlers.
  g.lineCap = "round";
  g.lineJoin = "round";
  g.strokeStyle = "#5b3f29";
  g.lineWidth = 0.06;
  g.beginPath();
  g.moveTo(0.2, -0.46);
  g.lineTo(0.25, -0.02);
  g.moveTo(-0.24, -0.46);
  g.lineTo(-0.22, -0.02);
  g.stroke();
  g.strokeStyle = "#d9c39c";
  g.lineWidth = 0.032;
  g.beginPath();
  for (const m of [0, 0.09]) {
    g.moveTo(0.46 + m, -1.22);
    g.quadraticCurveTo(0.34 + m, -1.36, 0.42 + m * 1.6, -1.6);
    g.moveTo(0.41 + m, -1.34);
    g.lineTo(0.3 + m, -1.44);
    g.moveTo(0.4 + m, -1.45);
    g.lineTo(0.52 + m, -1.53);
  }
  g.stroke();
  // A wine-red collar with a bell.
  g.strokeStyle = "#7c2f38";
  g.lineWidth = 0.06;
  g.beginPath();
  g.moveTo(0.36, -0.86);
  g.lineTo(0.54, -0.78);
  g.stroke();
  g.fillStyle = "#d8bd7e";
  disc(g, 0.5, -0.73, 0.04);
  g.fill();
  g.restore();
}

/** A bank of snow across the card, its top edge through pts; w wide. */
export function drift(g, w, pts, s, top = "#fbfbf6", low = "#d2dedf") {
  g.beginPath();
  g.moveTo(-w / 2, 0);
  g.lineTo(-w / 2, -pts[0]);
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    const x0 = -w / 2 + (w * i) / n,
      x1 = x0 + w / n,
      m = (x0 + x1) / 2;
    g.bezierCurveTo(m, -pts[i], m, -pts[i + 1], x1, -pts[i + 1]);
  }
  g.lineTo(w / 2, 0);
  g.closePath();
  cut(
    g,
    s,
    lin(g, 0, -Math.max(...pts), 0, 0, [
      [0, top],
      [1, low],
    ]),
    "#ffffff",
  );
}

export async function scene(c) {
  const { W, H, D } = c;
  await fonts(c, [[`600 20px ${SCRIPT}`, GREET]]);
  const { root, k, live } = layer(c);
  const top = Math.max(H * 0.155, 104),
    S = Math.min(H * 0.955 - top, (W * 0.86) / 1.9),
    CX = W / 2,
    B = S * 1.35,
    HB = S * 0.7,
    e = S / 620;
  // The eye is a little above the card: near things are larger and lower.
  const F = S * 2.42,
    far = (z) => F / (F - z),
    EYE = (S - HB) / (far(HB) - 1),
    Y0 = top + (H * 0.955 - top - S) / 2 + HB - EYE,
    ys = (y, z) => Y0 - (y - EYE) * far(z);
  // How deep each layer stands on the floor.
  const AT = { hills: 0.14, town: 0.3, sign: 0.5, trees: 0.68, front: 0.87 };
  for (const i in AT) AT[i] *= HB;

  const stock = (g, w, h, r) => box(g, -w / 2, -h, w, h, r);
  const edgeLine = (g, w, h, d, a = "cc") => {
    g.strokeStyle = `#c9ab6b${a}`;
    g.lineWidth = 1.6 * e;
    box(g, -w / 2 + d, -h + d, w - d * 2, h - d * 2, 3 * e);
    g.stroke();
  };
  // The back of the card: a paper evening sky with the greeting in foil.
  const back0 = pic(B * 1.08, HB * 1.12, B * 0.54, HB * 1.06, k, (g) => {
    g.save();
    g.shadowColor = "rgba(2,16,12,.7)";
    g.shadowBlur = 34 * e * k;
    g.shadowOffsetY = 12 * e * k;
    stock(g, B, HB, 6 * e);
    g.fillStyle = "#efe5cc";
    g.fill();
    g.restore();
    stock(g, B, HB, 6 * e);
    paper(g, -B / 2, -HB, B, HB, "#f8f1de", "#e6dabb");
    const m = 11 * e;
    box(g, -B / 2 + m, -HB + m, B - m * 2, HB, 3 * e);
    g.save();
    g.clip();
    g.fillStyle = lin(g, 0, -HB, 0, 0, [
      [0, "#234a57"],
      [0.55, "#4d7a80"],
      [1, "#a9c2bb"],
    ]);
    g.fillRect(-B / 2, -HB, B, HB);
    // Rings of slightly lighter paper round the star over the church.
    const sx = -B * 0.4,
      sy = -HB * 0.76;
    for (let i = 5; i > 0; i--) {
      disc(g, sx, sy, HB * 0.13 * i);
      g.fillStyle = "rgba(226,238,224,.055)";
      g.fill();
    }
    for (let i = 0; i < 70; i++) {
      g.fillStyle = `rgba(255,248,224,${rnd(0.3, 0.9)})`;
      disc(g, rnd(-B / 2, B / 2), -HB * rnd(0.35, 0.98), rnd(0.7, 1.9) * e);
      g.fill();
    }
    // A paper moon, and two clouds cut from thin card.
    for (let i = 4; i > 0; i--) {
      disc(g, B * 0.4, -HB * 0.72, HB * (0.06 + 0.055 * i));
      g.fillStyle = "rgba(226,238,224,.05)";
      g.fill();
    }
    disc(g, B * 0.4, -HB * 0.72, HB * 0.085);
    cut(g, e, "#efe6c9");
    for (const [x, y, w] of [
      [0.42, -0.63, 0.3],
      [-0.3, -0.55, 0.24],
    ]) {
      const cw = w * HB,
        cx = x * B,
        cy = y * HB;
      g.beginPath();
      g.moveTo(cx - cw / 2, cy);
      g.arc(cx - cw * 0.28, cy - cw * 0.08, cw * 0.14, 2.6, 5.3);
      g.arc(cx, cy - cw * 0.16, cw * 0.19, 3.5, 5.9);
      g.arc(cx + cw * 0.28, cy - cw * 0.07, cw * 0.14, 4.4, 0.5);
      g.lineTo(cx + cw / 2, cy);
      g.closePath();
      cut(g, e, "#8fb0b2");
    }
    grain(g, -B / 2, -HB, B, HB, 1400, "#0b262d2e", "#ffffff1f");
    foilStar(g, sx, sy, HB * 0.1, 0.22);
    cut(g, e, lin(g, sx - 30 * e, sy - 30 * e, sx + 30 * e, sy + 30 * e, FOIL));
    g.restore();
    edgeLine(g, B, HB, m);
    g.font = `600 ${66 * e}px ${SCRIPT}`;
    g.textAlign = "center";
    g.fillStyle = "rgba(6,28,34,.55)";
    g.fillText(GREET, 2 * e, -HB * 0.848 + 3 * e);
    g.fillStyle = lin(g, -B * 0.25, -HB * 0.95, B * 0.25, -HB * 0.8, [
      [0, "#e9d7a8"],
      [0.4, "#fff6dc"],
      [0.6, "#e2cb93"],
      [1, "#fbf0d0"],
    ]);
    g.fillText(GREET, 0, -HB * 0.848);
  });
  // The cover outside, and inside: the snow the village stands on.
  const cover = pic(B, HB, B / 2, HB, k * 1.2, (g) => {
    stock(g, B, HB, 6 * e);
    paper(g, -B / 2, -HB, B, HB, "#f8f1de", "#e6dabb");
    const m = 11 * e;
    box(g, -B / 2 + m, -HB + m, B - m * 2, HB - m * 2, 3 * e);
    g.fillStyle = rad(g, -B * 0.1, -HB * 0.7, 0, 0, -HB / 2, B * 0.62, [
      [0, "#3f7a66"],
      [0.6, "#235446"],
      [1, "#143a2f"],
    ]);
    g.fill();
    grain(g, -B / 2, -HB, B, HB, 1200, "#0a251d33", "#ffffff1a");
    edgeLine(g, B, HB, m * 2);
    edgeLine(g, B, HB, m * 2.6, "77");
    // A wreath in halves, left and right of the words.
    for (const s of [-1, 1])
      for (let i = 0; i < 9; i++) {
        const a = -1.25 + (i / 8) * 2.5,
          x = s * Math.cos(a) * B * 0.36,
          y = -HB / 2 + Math.sin(a) * HB * 0.35;
        g.save();
        g.translate(x, y);
        g.scale(s, 1);
        twig(g, 0, 0, HB * 0.13, a + TAU / 4 - 0.5);
        twig(g, 0, 0, HB * 0.12, a + TAU / 4 + 0.45);
        g.restore();
        if (i % 2) {
          berry(g, x, y, 5 * e);
          berry(g, x + 8 * e, y + 4 * e, 4.4 * e);
        }
      }
    g.textAlign = "center";
    g.fillStyle = lin(g, -B * 0.2, -HB * 0.7, B * 0.2, -HB * 0.3, FOIL);
    g.font = `600 ${98 * e}px ${SCRIPT}`;
    g.fillText("Merry", 0, -HB * 0.56);
    g.fillText("Christmas", 0, -HB * 0.34);
    foilStar(g, 0, -HB * 0.18, 17 * e);
    g.fill();
  });
  const floor = pic(B, HB, B / 2, 0, k * 1.3, (g) => {
    box(g, -B / 2, 0, B, HB, 6 * e);
    paper(g, -B / 2, 0, B, HB, "#fbfaf3", "#dfe6e2");
    g.fillStyle = lin(g, 0, 0, 0, HB, [
      [0, "rgba(60,92,100,.5)"],
      [0.14, "rgba(96,130,136,.2)"],
      [0.6, "rgba(96,130,136,.05)"],
      [1, "rgba(96,130,136,.16)"],
    ]);
    g.fillRect(-B / 2, 0, B, HB);
    // A path trodden through the snow.
    g.strokeStyle = "rgba(120,150,156,.26)";
    g.lineWidth = 60 * e;
    g.beginPath();
    g.moveTo(B * 0.16, HB);
    g.bezierCurveTo(
      B * 0.05,
      HB * 0.7,
      -B * 0.1,
      HB * 0.6,
      -B * 0.32,
      HB * 0.3,
    );
    g.stroke();
    g.fillStyle = "#f8f3e4";
    g.fillRect(-B / 2, HB - 4 * e, B, 4 * e);
  });

  const LW = B - 26 * e;
  // A layer w wide standing at depth z, with the soft shadow it throws on what is behind it.
  const stand = (z, h, paint) => {
    const kk = k * far(z),
      m = 16 * e,
      s = pic(B + m * 2, h + m * 2, B / 2 + m, h + m, kk, paint),
      dark = pic(B + m * 2, h + m * 2, B / 2 + m, h + m, 0.6, (g) => {
        g.shadowColor = "rgba(6,28,34,.62)";
        g.shadowBlur = 9 * e;
        g.shadowOffsetY = 3000;
        g.translate(0, -5000);
        g.drawImage(s.cv, -s.ox, -s.oy, s.w, s.h);
      });
    return { z, s, dark, h };
  };
  const hills = stand(AT.hills, S * 0.36, (g) => {
    for (let i = 0; i < 26; i++) {
      const x = -LW / 2 + (LW * (i + 0.5)) / 26 + rnd(-6, 6) * e,
        h = S * rnd(0.09, 0.17);
      poly(g, [
        [x, -S * 0.16 - h],
        [x + h * 0.27, -S * 0.1],
        [x - h * 0.27, -S * 0.1],
      ]);
      cut(g, e, i % 2 ? "#4c7c7b" : "#5b8a86", "#ffffff33");
    }
    drift(
      g,
      LW,
      [0.2, 0.17, 0.12, 0.17, 0.21].map((v) => v * S),
      e,
      "#c7d8d6",
      "#8fb0b0",
    );
  });
  const town = stand(AT.town, S * 0.5, (g) => {
    paperHouse(
      g,
      -S * 0.52,
      -S * 0.05,
      S * 0.21,
      S * 0.4,
      ["#c3a683", "#8f7355"],
      e * 1.1,
      true,
    );
    paperHouse(
      g,
      S * 0.4,
      -S * 0.07,
      S * 0.15,
      S * 0.21,
      ["#8fa5a8", "#647f86"],
      e * 1.1,
    );
    paperHouse(
      g,
      S * 0.55,
      -S * 0.05,
      S * 0.16,
      S * 0.27,
      ["#a87d74", "#744c48"],
      e * 1.1,
    );
    drift(
      g,
      LW,
      [0.08, 0.075, 0.11, 0.13, 0.11, 0.08, 0.09].map((v) => v * S),
      e * 1.1,
      "#eef2ec",
      "#b7cbcb",
    );
  });
  const trees = stand(AT.trees, S * 0.44, (g) => {
    paperFir(g, -S * 0.555, -S * 0.02, S * 0.4, e * 1.2);
    paperFir(g, S * 0.55, -S * 0.02, S * 0.42, e * 1.2);
    paperFir(g, -S * 0.42, -S * 0.03, S * 0.25, e * 1.2, [
      "#558f79",
      "#2c6552",
    ]);
    paperFir(g, S * 0.42, -S * 0.03, S * 0.23, e * 1.2, ["#558f79", "#2c6552"]);
    drift(
      g,
      LW,
      [0.09, 0.07, 0.12, 0.18, 0.13, 0.06, 0.09].map((v) => v * S),
      e * 1.2,
    );
  });
  const front = stand(AT.front, S * 0.3, (g) => {
    deer(g, -S * 0.2, -S * 0.045, S * 0.13, 1, e * 1.2);
    deer(g, S * 0.24, -S * 0.04, S * 0.1, -1, e * 1.2);
    // A little fence, with snow on its rail.
    for (let i = 0; i < 7; i++) {
      const x = S * (0.36 + i * 0.045);
      poly(g, [
        [x - 5 * e, 0],
        [x - 5 * e, -S * 0.1],
        [x, -S * 0.115],
        [x + 5 * e, -S * 0.1],
        [x + 5 * e, 0],
      ]);
      cut(g, e, "#8a6a4c", "#e7cfae77");
    }
    box(g, S * 0.335, -S * 0.09, S * 0.32, 6 * e, e);
    cut(g, e, "#79583c", "#e7cfae77");
    box(g, S * 0.33, -S * 0.099, S * 0.33, 6 * e, 3 * e);
    cut(g, e * 0.6, "#fbfbf6", "#ffffff");
    paperFir(g, -S * 0.55, -S * 0.02, S * 0.2, e * 1.2);
    paperFir(g, -S * 0.45, -S * 0.02, S * 0.14, e * 1.2, [
      "#558f79",
      "#2c6552",
    ]);
    drift(
      g,
      LW,
      [0.06, 0.045, 0.065, 0.045, 0.06, 0.05].map((v) => v * S),
      e * 1.2,
    );
  });

  // The sign: a board on two posts, the window in it closed by slats.
  const P = far(AT.sign),
    size = Math.min(c.fit(S * 0.86), S * 0.31),
    gw = Math.max(size * (c.len * 0.62 + 0.5), S * 0.5),
    gh = size * 1.12,
    ny = top + (Y0 - top - HB + EYE) + S * 0.378,
    // The middle of the board, up from the floor in the card's own measure.
    my = EYE - (ny - Y0) / P,
    ww = gw / P,
    wh = gh / P,
    rim = 13 * e;
  const paintSign =
    (closed, legs = true, plate = true) =>
    (g) => {
      for (const s of legs ? [-1, 1] : []) {
        g.beginPath();
        g.rect(s * ww * 0.36 - 11 * e, -my, 22 * e, my);
        cut(
          g,
          e * 1.2,
          lin(g, s * ww * 0.36 - 11 * e, 0, s * ww * 0.36 + 11 * e, 0, [
            [0, "#a98058"],
            [1, "#6b4a30"],
          ]),
          "#e7cfae88",
        );
      }
      if (!plate) return;
      g.translate(0, -my);
      box(g, -ww / 2 - rim, -wh / 2 - rim, ww + rim * 2, wh + rim * 2, 10 * e);
      cut(g, e * 1.6, "#2b5f4f", "#a9cbb999");
      box(
        g,
        -ww / 2 - rim * 0.45,
        -wh / 2 - rim * 0.45,
        ww + rim * 0.9,
        wh + rim * 0.9,
        6 * e,
      );
      g.strokeStyle = "#d8bd7e";
      g.lineWidth = 1.8 * e;
      g.stroke();
      box(g, -ww / 2, -wh / 2, ww, wh, 3 * e);
      paper(g, -ww / 2, -wh / 2, ww, wh, "#fbf6e6", "#eee3c8");
      if (closed)
        for (let i = 0; i < SLATS; i++) slat(g, i, -ww / 2, -wh / 2, 1, 1);
      // Inside the window, the shadow of its frame.
      g.fillStyle = lin(g, 0, -wh / 2, 0, -wh / 2 + 12 * e, [
        [0, "rgba(60,44,16,.4)"],
        [1, "rgba(60,44,16,0)"],
      ]);
      g.fillRect(-ww / 2, -wh / 2, ww, 12 * e);
      g.fillStyle = lin(g, -ww / 2, 0, -ww / 2 + 9 * e, 0, [
        [0, "rgba(60,44,16,.3)"],
        [1, "rgba(60,44,16,0)"],
      ]);
      g.fillRect(-ww / 2, -wh / 2, 9 * e, wh);
      // Snow along the top, and a sprig at each corner.
      const t = -wh / 2 - rim;
      g.beginPath();
      g.moveTo(-ww / 2 - rim, t + 5 * e);
      g.lineTo(-ww / 2 - rim, t - 9 * e);
      for (let i = 1; i <= 12; i++) {
        const x = -ww / 2 - rim + ((ww + rim * 2) * i) / 12;
        g.quadraticCurveTo(
          x - ww / 24,
          t - 17 * e,
          x,
          t - 9 * e - 4 * e * Math.sin(i * 2),
        );
      }
      g.lineTo(ww / 2 + rim, t + 5 * e);
      for (let i = 12; i > 0; i--) {
        const x = -ww / 2 - rim + ((ww + rim * 2) * (i - 0.5)) / 12;
        g.quadraticCurveTo(
          x,
          t + (9 + 7 * Math.sin(i * 1.7)) * e,
          x - ww / 24,
          t + 4 * e,
        );
      }
      g.closePath();
      cut(g, e * 1.2, "#fbfbf6", "#ffffff");
      for (const s of [-1, 1]) {
        g.save();
        g.translate(s * (ww / 2 + rim * 0.2), wh / 2 + rim * 0.1);
        g.scale(-s, 1);
        fir(g, 0, 0, 62 * e, 0.08);
        fir(g, 0, 0, 56 * e, -1.35);
        fir(g, 0, 0, 44 * e, -0.62);
        for (const [x, y] of [
          [0, 0],
          [11, -4],
          [4, -12],
        ])
          berry(g, x * e, y * e, 6.4 * e);
        g.restore();
      }
    };
  const board = (...how) =>
    stand(AT.sign, my + wh / 2 + rim * 3, paintSign(...how));
  const SLATS = 6;
  const blind = pic(ww, wh, 0, 0, k * P, (g) => {
    g.fillStyle = lin(g, 0, 0, ww, wh, [
      [0, "#44806c"],
      [1, "#265848"],
    ]);
    g.fillRect(0, 0, ww, wh);
    g.strokeStyle = "#cfe0cf40";
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 3; j++)
        snowflake(
          g,
          (ww * (i + (j % 2 ? 1 : 0.5))) / 9,
          (wh * (j + 0.5)) / 3,
          15 * e,
        );
    g.strokeStyle = "#f3e7c4";
    snowflake(g, ww / 2, wh / 2, wh * 0.33);
    for (const s of [-1, 1])
      snowflake(g, ww / 2 + s * ww * 0.3, wh / 2, wh * 0.2);
    grain(g, 0, 0, ww, wh, 500, "#0a251d33", "#ffffff1f");
  });
  /** Slat i of the window at x, y, scaled z, open to cos (1: shut, 0: on its edge). */
  const slat = (g, i, x, y, z, cos) => {
    const h = wh / SLATS,
      kk = blind.cv.height / wh,
      hh = h * z * cos,
      yy = y + (i + 0.5) * h * z - hh / 2;
    g.drawImage(
      blind.cv,
      0,
      i * h * kk,
      blind.cv.width,
      h * kk,
      x,
      yy,
      ww * z,
      hh,
    );
    g.fillStyle = `rgba(6,24,18,${0.55 * (1 - cos)})`;
    g.fillRect(x, yy, ww * z, hh);
    g.fillStyle = "rgba(255,255,255,.28)";
    g.fillRect(x, yy, ww * z, Math.max(0.6, e));
    g.fillStyle = "rgba(4,18,14,.5)";
    g.fillRect(x, yy + hh - 1.4 * e, ww * z, 1.4 * e);
  };
  const shut = board(true),
    open = board(false),
    pool = groundShadow(B * 0.72, S * 0.09, 0.6, 0.6);

  const rear = live(),
    num = number(
      c,
      root,
      CX,
      ny,
      size,
      `color:${INK};text-shadow:none;visibility:hidden`,
    );
  c.final(num);
  // For the reveal: once it sets `out`, the board of the sign is its own to draw (plate, about
  // its middle, z times as large), and the village here folds flat and the card shuts.
  const rv = (num.rv = {
    out: 0,
    z: P,
    w: ww + rim * 2,
    h: wh + rim * 2,
    plate: () => {
      const m = 60 * e;
      return pic(
        ww + m * 2,
        wh + m * 2,
        ww / 2 + m,
        wh / 2 + m,
        k * P * 1.2,
        (g) => {
          g.translate(0, my);
          paintSign(false, false)(g);
        },
      );
    },
  });
  let posts = null;
  const fore = live();

  // The village in the order it stands up; the sign comes last of all.
  const RISE = [
    [hills, 0.36],
    [town, 0.42],
    [trees, 0.48],
    [front, 0.54],
    [shut, 0.58],
  ];
  /** A layer standing on the floor, leaning back by a. */
  const raise = (g, o, a, lift, dy) => {
    const z = o.z * Math.sin(lift),
      y0 = o.z * Math.cos(lift),
      n = a ? 10 : 1,
      m = 16 * e,
      kk = o.s.cv.height / o.s.h;
    const p0 = far(z),
      foot = ys(y0, z) + dy;
    putAt(g, pool, CX, foot, { sx: 0.95, sy: 0.16, o: 0.5 * Math.cos(a) });
    putAt(g, o.dark, CX + 10 * e * p0, foot + 8 * e, {
      sx: p0,
      sy: p0 * Math.cos(a),
      o: 0.9,
    });
    for (let i = 0; i < n; i++) {
      const v0 = -m + ((o.h + m * 2) * i) / n,
        v1 = -m + ((o.h + m * 2) * (i + 1)) / n,
        at = (v) => [
          ys(y0 + v * Math.cos(a), z - v * Math.sin(a)) + dy,
          far(z - v * Math.sin(a)),
        ],
        [b, p] = at(v0),
        [t, q] = at(v1),
        r = (p + q) / 2;
      g.drawImage(
        o.s.cv,
        0,
        (o.s.oy - v1) * kk,
        o.s.cv.width,
        (v1 - v0) * kk,
        CX - o.s.ox * r,
        t,
        o.s.w * r,
        b - t + (a ? 0.6 : 0),
      );
    }
  };
  /** The cover: standing shut at lift 0, down as the floor at a quarter turn. */
  const lid = (g, lift, dy) => {
    const n = 40,
      at = (v) => {
        const z = v * Math.sin(lift);
        return [ys(v * Math.cos(lift), z) + dy, far(z)];
      },
      s = at(HB)[0] < at(0)[0] ? cover : floor,
      kk = s.cv.height / s.h,
      [ye, pe] = at(HB);
    g.save();
    poly(g, [
      [CX - B / 2, at(0)[0]],
      [CX + B / 2, at(0)[0]],
      [CX + (B / 2) * pe, ye],
      [CX - (B / 2) * pe, ye],
    ]);
    g.clip();
    for (let i = 0; i < n; i++) {
      const v0 = (HB * i) / n,
        v1 = (HB * (i + 1)) / n,
        [y0, p0] = at(v0),
        [y1, p1] = at(v1),
        p = Math.max(p0, p1);
      g.drawImage(
        s.cv,
        0,
        (s === cover ? HB - v1 : v0) * kk,
        s.cv.width,
        (HB / n) * kk,
        CX - s.ox * p,
        Math.min(y0, y1),
        s.w * p,
        Math.abs(y1 - y0) + 0.8,
      );
    }
    const dark = 0.42 * Math.abs(Math.sin(lift * 2)) * (s === cover ? 1 : 0.6);
    g.fillStyle = `rgba(8,24,20,${dark})`;
    g.fillRect(0, 0, W, H);
    g.restore();
    return s === floor;
  };

  const flakes = Array.from({ length: 16 }, () => ({
    x: rnd(-0.6, 0.6) * S,
    y: rnd(0, 1),
    s: rnd(4, 9) * e,
    a: rnd(0, TAU),
    v: rnd(0.35, 0.7),
  }));
  /** The layers lie down from the front one back, the cover shuts and the card drops away. */
  const foldUp = (g, f, since) => {
    posts ??= board(false, true, false);
    const lift = (TAU / 4) * (1 - easeInOut(span(since, 260, 600))),
      dy = H * 1.05 * span(since, 500, 900) ** 2;
    putAt(g, pool, CX, top + S * 0.99 + dy, { sx: 1.1, o: 0.8 });
    put(g, back0, CX, ys(0, 0) + dy);
    const inside = lid(g, lift, dy);
    if (inside)
      RISE.forEach(([o], i) => {
        const a =
          1.5 * easeInOut(span(since, (4 - i) * 40, 220 + (4 - i) * 40));
        if (a < 1.49)
          raise(
            o === trees || o === front ? f : g,
            o === shut ? posts : o,
            a,
            lift,
            dy,
          );
      });
  };
  const step = (t, dt) => {
    rear.begin(t, dt);
    fore.begin(t, dt);
    const g = rear.g,
      f = fore.g,
      p = t / D;
    if (rv.out) return foldUp(g, f, performance.now() - rv.out);
    const come = easeBack(span(p, 0, 0.16)),
      fall = span(p, 0.16, 0.44),
      // It tips slowly, falls, and bounces once on its edge.
      lift =
        (TAU / 4) *
        (fall < 0.82
          ? (fall / 0.82) ** 2.1
          : 1 - 0.05 * Math.sin((Math.PI * (fall - 0.82)) / 0.18)),
      dy = lerp(
        (1 - come) * H * 0.5 + S * 0.15,
        0,
        easeInOut(span(p, 0.14, 0.42)),
      );
    putAt(g, pool, CX, top + S * 0.99 + dy, {
      sx: lerp(0.8, 1.2, span(p, 0.16, 0.44)),
      o: 0.9,
    });
    put(g, back0, CX, ys(0, 0) + dy);
    const inside = lid(g, lift, dy);
    // Paper snow falling over the village.
    if (p > 0.45)
      for (const q of flakes) {
        const v = (q.y + (t / 1000) * q.v) % 1;
        g.save();
        g.translate(
          CX + q.x + Math.sin(t / 400 + q.a) * 12 * e,
          top + S * (0.18 + v * 0.5),
        );
        g.rotate(q.a + t / 900);
        g.globalAlpha = Math.min(1, (p - 0.45) * 8, (1 - v) * 5, v * 8);
        g.strokeStyle = "#f6f7f0";
        snowflake(g, 0, 0, q.s);
        g.restore();
      }
    const blindOpen = p >= 0.75;
    for (const [o, from] of RISE) {
      const q = span(p, from, from + 0.15);
      if (!inside || !q) continue;
      const a = q === 1 ? 0 : 1.45 * (1 - easeBack(easeOut(q))),
        isSign = o === shut;
      raise(
        o === trees || o === front ? f : g,
        isSign && blindOpen ? open : o,
        a,
        lift,
        dy,
      );
    }
    if (!blindOpen) return;
    // The slats turn one after another, from the top.
    num.style.visibility = "visible";
    fore.g.save();
    fore.g.globalCompositeOperation = "destination-over";
    for (let i = 0; i < SLATS; i++) {
      const q = smooth(span(p, 0.75 + i * 0.012, 0.82 + i * 0.012));
      if (q < 1)
        slat(f, i, CX - gw / 2, ny - gh / 2, P, Math.cos((q * TAU) / 4));
    }
    fore.g.restore();
  };
  await play(c, step, 1100);
}
