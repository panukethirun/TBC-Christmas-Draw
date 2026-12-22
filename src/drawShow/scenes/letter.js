// The letter from the North Pole: it flies in address side up and turns over, the wax seal
// cracks, the flap swings open, the letter slides up out of the envelope and unfolds over
// the number. The paper, fir and wax of it are used by the other scenes on paper too.
import {
  berry,
  clamp,
  easeInOut,
  easeOut,
  flying,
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

const THAI = '"Noto Sans Thai", sans-serif';
const TO = "ถึง ผู้ได้รับรางวัล";
const POST = "NORTH POLE · CHRISTMAS POST";
const PINE = "#2f5c4c";
const WINE = "#7c2f38";

/** Waits for the lettering of the pictures, if this is the first time it is used. */
export async function fonts(c, list) {
  if (list.every(([f, t]) => document.fonts.check(f, t))) return;
  await Promise.race([
    Promise.all(list.map(([f, t]) => document.fonts.load(f, t))),
    c.wait(120),
  ]);
}

/** Fills the current path with paper: a warm wash, pressed fibres and grain. */
export function paper(g, x, y, w, h, light, dark) {
  g.save();
  g.clip();
  g.fillStyle = lin(g, x, y, x + w * 0.6, y + h, [
    [0, light],
    [1, dark],
  ]);
  g.fillRect(x, y, w, h);
  for (const col of ["#8a6b3e26", "#ffffff66", "#5f7a6a1f"]) {
    g.strokeStyle = col;
    g.lineWidth = 0.7;
    g.beginPath();
    for (let i = 0; i < (w * h) / 1500; i++) {
      const a = x + rnd(0, w),
        b = y + rnd(0, h),
        s = rnd(3, 11),
        t = rnd(0, TAU);
      g.moveTo(a, b);
      g.quadraticCurveTo(
        a + Math.cos(t) * s,
        b + Math.sin(t) * s,
        a + Math.cos(t + 0.7) * s * 1.5,
        b + Math.sin(t + 0.7) * s * 1.5,
      );
    }
    g.stroke();
  }
  grain(g, x, y, w, h, (w * h) / 420, "#7a5c3022", "#ffffff40");
  g.restore();
}

/** The slanted airmail stripes, in a band inside the edge of w x h. */
function airmail(g, w, h, band) {
  g.save();
  g.beginPath();
  g.rect(-w / 2, -h / 2, w, h);
  g.rect(-w / 2 + band, -h / 2 + band, w - band * 2, h - band * 2);
  g.clip("evenodd");
  const step = band * 1.55;
  for (let i = 0, x = -w / 2 - h; x < w / 2 + h; i++, x += step) {
    if (i % 2) continue;
    g.fillStyle = i % 4 ? "#8c3b43d9" : "#35695ad9";
    poly(g, [
      [x, h / 2],
      [x + step, h / 2],
      [x + step + h * 0.6, -h / 2],
      [x + h * 0.6, -h / 2],
    ]);
    g.fill();
  }
  g.restore();
}

/** A slim twig of fir, len long, lying along x. */
export function twig(g, x, y, len, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.lineCap = "round";
  for (const [col, w, d] of [
    ["#123a2d", 0.036, 0.012],
    ["#2f6b54", 0.026, 0],
    ["#86ad95", 0.01, -0.008],
  ]) {
    g.strokeStyle = col;
    g.lineWidth = len * w;
    g.beginPath();
    g.moveTo(0, d * len);
    g.quadraticCurveTo(len * 0.5, (d - 0.03) * len, len * 1.06, d * len);
    for (let i = 0; i < 15; i++) {
      const u = len * (0.08 + i * 0.062),
        s = len * (0.07 + 0.15 * Math.sin(Math.PI * (0.28 + i * 0.05)));
      for (const m of [-1, 1]) {
        g.moveTo(u, d * len);
        g.quadraticCurveTo(
          u + s * 0.45,
          d * len + m * s * 0.55,
          u + s,
          d * len + m * s * 0.78,
        );
      }
    }
    g.stroke();
  }
  g.restore();
}

/** A round postmark with its wavy lines, in worn ink. */
function postmark(g, x, y, r, col) {
  g.save();
  g.translate(x, y);
  g.rotate(-0.16);
  g.strokeStyle = g.fillStyle = col;
  g.lineWidth = r * 0.07;
  disc(g, 0, 0, r);
  g.stroke();
  g.lineWidth = r * 0.035;
  disc(g, 0, 0, r * 0.74);
  g.stroke();
  g.textAlign = "center";
  g.font = `800 ${r * 0.36}px Manrope`;
  g.fillText("N·POLE", 0, -r * 0.06);
  g.font = `800 ${r * 0.28}px Manrope`;
  g.fillText("24 DEC", 0, r * 0.36);
  g.lineWidth = r * 0.07;
  g.beginPath();
  for (let i = -1; i < 3; i++) {
    const v = i * r * 0.38 - r * 0.14;
    g.moveTo(r * 1.12, v);
    for (let j = 0; j < 3; j++) {
      const u = r * (1.12 + j * 0.62);
      g.bezierCurveTo(
        u + r * 0.2,
        v - r * 0.2,
        u + r * 0.42,
        v + r * 0.2,
        u + r * 0.62,
        v,
      );
    }
  }
  g.stroke();
  g.restore();
}

/** The perforated stamp: a fir under a star. */
function stamp(g, x, y, w) {
  const h = w * 1.24,
    r = w * 0.045;
  g.save();
  g.translate(x, y);
  g.rotate(0.05);
  g.save();
  g.shadowColor = "#3a2a1466";
  g.shadowBlur = w * 0.08;
  g.shadowOffsetY = w * 0.04;
  g.fillStyle = "#f6eeda";
  g.beginPath();
  g.rect(-w / 2, -h / 2, w, h);
  for (let i = 0; i <= 10; i++)
    for (const s of [-1, 1]) {
      const u = -w / 2 + (w * i) / 10;
      g.moveTo(u + r, (s * h) / 2);
      g.arc(u, (s * h) / 2, r, 0, TAU, true);
    }
  for (let i = 1; i < 12; i++)
    for (const s of [-1, 1]) {
      const v = -h / 2 + (h * i) / 12;
      g.moveTo((s * w) / 2 + r, v);
      g.arc((s * w) / 2, v, r, 0, TAU, true);
    }
  g.fill("nonzero");
  g.restore();
  g.fillStyle = lin(g, 0, -h / 2, 0, h / 2, [
    [0, "#1c4a4c"],
    [1, "#3e7466"],
  ]);
  g.fillRect(-w * 0.4, -h * 0.42, w * 0.8, h * 0.84);
  g.fillStyle = "#eef2ea";
  disc(g, 0, h * 0.5, w * 0.62, h * 0.2);
  g.save();
  g.clip();
  g.fillRect(-w * 0.4, 0, w * 0.8, h * 0.42);
  g.restore();
  for (let i = 0; i < 3; i++) {
    g.fillStyle = ["#12362b", "#17443680", "#1d5341"][i];
    const t = -h * 0.2 + i * h * 0.12,
      s = w * (0.13 + i * 0.06);
    poly(g, [
      [0, t],
      [s, t + h * 0.2],
      [-s, t + h * 0.2],
    ]);
    g.fill();
  }
  g.strokeStyle = "#f3e7c4";
  snowflake(g, 0, -h * 0.27, w * 0.1);
  g.fillStyle = "#f3e7c4";
  g.font = `800 ${w * 0.2}px Manrope`;
  g.fillText("24", w * 0.12, h * 0.38);
  g.restore();
}

const sealEdge = Array.from({ length: 18 }, (_, i) => [
  (i / 18) * TAU,
  1 + 0.09 * Math.sin(i * 2.3) + 0.06 * Math.sin(i * 5.1),
]);
/** The line the seal breaks along, from its left edge to its right. */
const CRACK = [
  [-1.3, -0.05],
  [-0.62, 0.1],
  [-0.4, -0.14],
  [-0.08, 0.16],
  [0.18, -0.1],
  [0.5, 0.12],
  [0.74, -0.04],
  [1.3, 0.08],
];

/** Half of the wax seal (half 1: below the crack, -1: above) about 0, 0; turn: the crack's lean. */
export function waxSeal(g, r, half, turn = 0) {
  g.save();
  g.rotate(turn);
  poly(
    g,
    [[-3, 0], ...CRACK, [3, 0], [3, half * 3], [-3, half * 3]].map(([x, y]) => [
      x * r,
      y * r,
    ]),
  );
  g.clip();
  g.rotate(-turn);
  const edge = () => {
    const pts = sealEdge.map(([a, q]) => [
      Math.cos(a) * r * q,
      Math.sin(a) * r * q,
    ]);
    g.beginPath();
    pts.forEach(([x, y], i) => {
      const [u, v] = pts[(i + 1) % pts.length];
      if (!i) g.moveTo((x + pts.at(-1)[0]) / 2, (y + pts.at(-1)[1]) / 2);
      g.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2);
    });
    g.closePath();
  };
  g.save();
  g.shadowColor = "#2a0d1099";
  g.shadowBlur = r * 0.35;
  g.shadowOffsetX = r * 0.12;
  g.shadowOffsetY = r * 0.18;
  edge();
  g.fillStyle = rad(g, -r * 0.4, -r * 0.5, 0, 0, 0, r * 1.2, [
    [0, "#b8636a"],
    [0.35, "#8a3a42"],
    [1, "#4d1a21"],
  ]);
  g.fill();
  g.restore();
  // The die has pressed a dish into the wax, with a star standing up in it.
  disc(g, 0, 0, r * 0.74);
  g.fillStyle = lin(g, -r * 0.5, -r * 0.6, r * 0.5, r * 0.6, [
    [0, "#5c1f27"],
    [1, "#9a4a51"],
  ]);
  g.fill();
  disc(g, r * 0.02, r * 0.03, r * 0.67);
  g.fillStyle = "#7f343c";
  g.fill();
  for (const [d, col] of [
    [0.05, "#4d1a21"],
    [-0.03, "#c57c81"],
    [0, "#92424a"],
  ]) {
    g.fillStyle = col;
    poly(
      g,
      Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * TAU - TAU / 4,
          q = i % 2 ? 0.13 : i % 4 ? 0.34 : 0.56;
        return [(Math.cos(a) * q + d) * r, (Math.sin(a) * q + d) * r];
      }),
    );
    g.fill();
  }
  g.strokeStyle = "#ffffff70";
  g.lineWidth = r * 0.07;
  g.lineCap = "round";
  g.beginPath();
  g.arc(0, 0, r * 0.88, 3.5, 4.4);
  g.stroke();
  g.restore();
}

/** Every picture of the envelope, E x EH about its middle. */
function paintEnvelope(E, EH, k) {
  const L = -E / 2,
    T = -EH / 2,
    band = E * 0.026,
    sealY = T + EH * 0.56,
    m = E * 0.06;
  const make = (paint) =>
    pic(E + m * 2, EH + m * 2, E / 2 + m, EH / 2 + m, k, paint);
  const sheet = (g, light = "#f5ebd2", dark = "#dccba4") => {
    box(g, L, T, E, EH, E * 0.008);
    paper(g, L, T, E, EH, light, dark);
  };
  const front = make((g) => {
    sheet(g);
    airmail(g, E, EH, band);
    stamp(g, E * 0.385, T + EH * 0.27, E * 0.13);
    postmark(g, E * 0.16, T + EH * 0.24, E * 0.062, "#4a4a52b0");
    g.fillStyle = "#2b3b4d";
    g.font = `600 ${E * 0.052}px ${THAI}`;
    g.fillText(TO, -E * 0.2, EH * 0.14);
    g.strokeStyle = "#2b3b4d55";
    g.lineWidth = 1;
    g.beginPath();
    for (const [y, w] of [
      [0.19, 0.5],
      [0.29, 0.38],
      [0.39, 0.44],
    ]) {
      g.moveTo(-E * 0.21, EH * y);
      g.lineTo(-E * 0.21 + E * w, EH * y);
    }
    g.stroke();
  });
  // The far wall, papered in green with small snowflakes.
  const liner = (g, y0, y1) => {
    g.fillStyle = lin(g, 0, y0, 0, y1, [
      [0, "#3d6f60"],
      [1, "#1d4438"],
    ]);
    g.fillRect(L, y0, E, y1 - y0);
    g.strokeStyle = "#e9e2c666";
    const n = 15;
    for (let i = 0; i < n; i++)
      for (let j = 0; j * (E / n) < y1 - y0; j++)
        snowflake(
          g,
          L + (E / n) * (i + (j % 2 ? 0.5 : 0)),
          y0 + (E / n) * (j + 0.4),
          E * 0.011,
        );
  };
  const inside = make((g) => {
    box(g, L, T, E, EH, E * 0.008);
    g.save();
    g.clip();
    liner(g, T, T + EH * 0.6);
    g.fillStyle = lin(g, 0, T, 0, T + EH * 0.55, [
      [0, "rgba(4,22,16,.12)"],
      [1, "rgba(4,22,16,.8)"],
    ]);
    g.fillRect(L, T, E, EH);
    g.restore();
  });
  const shape = (g, pts, soft) => {
    g.beginPath();
    g.moveTo(...pts[0]);
    for (let i = 1; i < pts.length - 1; i++)
      g.arcTo(...pts[i], ...pts[i + 1], soft[i] ?? 0);
    g.lineTo(...pts.at(-1));
    g.closePath();
  };
  // The side flaps, and the bottom flap folded up over them.
  const pocket = make((g) => {
    const cast = (blur, y) => {
      g.shadowColor = "#1b140a88";
      g.shadowBlur = blur * k;
      g.shadowOffsetY = y * k;
    };
    const flap = (pts, soft, light, dark) => {
      g.save();
      cast(E * 0.014, -E * 0.003);
      shape(g, pts, soft);
      g.fillStyle = light;
      g.fill();
      g.restore();
      shape(g, pts, soft);
      paper(g, L, T, E, EH, light, dark);
      shape(g, pts, soft);
      g.strokeStyle = "#fffaf0aa";
      g.lineWidth = 1.2;
      g.stroke();
    };
    for (const s of [-1, 1])
      flap(
        [
          [(s * E) / 2, EH / 2],
          [(s * E) / 2, T],
          [-s * E * 0.02, EH * 0.02],
          [(s * E) / 2 - s, EH / 2],
        ],
        { 2: E * 0.04 },
        s < 0 ? "#f3e8cd" : "#e9dcbb",
        s < 0 ? "#dfcfa9" : "#d6c49b",
      );
    flap(
      [
        [L, EH / 2],
        [L, EH / 2 - 1],
        [0, -EH * 0.06],
        [E / 2, EH / 2 - 1],
        [E / 2, EH / 2],
      ],
      { 2: E * 0.05 },
      "#f6ecd4",
      "#e2d2ad",
    );
    g.save();
    shape(
      g,
      [
        [L, T],
        [0, T + EH * 0.52],
        [E / 2, T],
        [E / 2, EH / 2],
        [L, EH / 2],
      ],
      {},
    );
    g.clip();
    airmail(g, E, EH, band);
    g.restore();
    postmark(g, E * 0.27, EH * 0.27, E * 0.05, "#4a4a5266");
    g.save();
    g.translate(0, sealY);
    waxSeal(g, E * 0.078, 1);
    g.restore();
  });
  const tip = [
    [L, 0],
    [L * 0.985, 0],
    [0, EH * 0.6],
    [-L * 0.985, 0],
    [-L, 0],
  ];
  const round = { 2: E * 0.06 };
  // The flap hangs down from y = 0 seen from outside, and stands up from it seen inside.
  const flapOut = pic(E + m * 2, EH * 0.95, E / 2 + m, m, k, (g) => {
    g.save();
    g.shadowColor = "#2a1d0c99";
    g.shadowBlur = E * 0.02 * k;
    g.shadowOffsetY = E * 0.008 * k;
    shape(g, tip, round);
    g.fillStyle = "#e9dcbb";
    g.fill();
    g.restore();
    shape(g, tip, round);
    paper(g, L, 0, E, EH * 0.6, "#faf2de", "#e0d0aa");
    shape(g, tip, round);
    g.strokeStyle = "#fffdf4";
    g.lineWidth = 1.4;
    g.stroke();
    g.translate(0, sealY - T);
    waxSeal(g, E * 0.078, -1);
  });
  const flapIn = pic(E + m * 2, EH * 0.95, E / 2 + m, EH * 0.95 - m, k, (g) => {
    g.save();
    g.translate(0, T - sealY);
    disc(g, 0, 0, E * 0.045, E * 0.05);
    g.fillStyle = "#4d1a21";
    g.fill();
    g.restore();
    g.scale(1, -1);
    shape(g, tip, round);
    paper(g, L, 0, E, EH * 0.6, "#efe3c6", "#d8c79d");
    g.translate(0, EH * 0.02);
    g.scale(0.94, 0.9);
    shape(g, tip, round);
    g.clip();
    liner(g, -EH * 0.02, EH * 0.6);
  });
  const sprig = pic(E * 0.3, E * 0.2, E * 0.03, E * 0.1, k, (g) => {
    for (const [len, a] of [
      [0.15, -0.5],
      [0.13, 0.46],
      [0.2, -0.04],
    ])
      twig(g, 0, 0, E * len, a);
    berry(g, E * 0.02, E * 0.014, E * 0.012);
    berry(g, E * 0.036, -E * 0.01, E * 0.011);
    berry(g, E * 0.045, E * 0.014, E * 0.01);
  });
  // The whole back, for while it turns over.
  const back = make((g) => {
    put(g, pocket, 0, 0);
    put(g, flapOut, 0, T);
    for (const s of [-1, 1])
      putAt(g, sprig, s * E * 0.07, sealY - E * 0.01, { sx: s, sy: 1 });
  });
  return { front, back, inside, pocket, flapOut, flapIn, sprig, sealY };
}

/** The sheet, w x h below its crease, and the panel folded over it, t high. */
function paintLetter(w, h, t, k) {
  const m = w * 0.03,
    L = -w / 2;
  const sheet = pic(w + m * 2, h + m, w / 2 + m, 3, k, (g) => {
    g.beginPath();
    g.rect(L, -2, w, h + 2);
    paper(g, L, -2, w, h + 2, "#fbf5e6", "#efe4ca");
    // The fold: a soft valley with a lit edge.
    g.fillStyle = lin(g, 0, 0, 0, h * 0.09, [
      [0, "rgba(120,92,48,.3)"],
      [0.2, "rgba(120,92,48,.12)"],
      [1, "rgba(120,92,48,0)"],
    ]);
    g.fillRect(L, 0, w, h * 0.09);
    g.strokeStyle = "#b5985b99";
    g.lineWidth = 1.2;
    for (const d of [0.028, 0.038]) {
      g.beginPath();
      for (const s of [-1, 1]) {
        g.moveTo(s * (w / 2 - w * d), 0);
        g.lineTo(s * (w / 2 - w * d), h);
      }
      g.stroke();
    }
  });
  const outside = pic(w + m * 2, t + m * 2, w / 2 + m, 0, k, (g) => {
    g.save();
    g.shadowColor = "#3a2a1488";
    g.shadowBlur = w * 0.03 * k;
    g.shadowOffsetY = w * 0.008 * k;
    g.fillStyle = "#efe4ca";
    g.fillRect(L, 0, w, t);
    g.restore();
    g.beginPath();
    g.rect(L, 0, w, t);
    paper(g, L, 0, w, t, "#f7efdb", "#e6d8b6");
    g.fillStyle = "#ffffff80";
    g.fillRect(L, t - 1.4, w, 1.4);
  });
  const inside = pic(w + m * 2, t + m, w / 2 + m, t + m, k, (g) => {
    g.beginPath();
    g.rect(L, -t, w, t);
    paper(g, L, -t, w, t, "#fdf8ec", "#f2e8d0");
    g.fillStyle = lin(g, 0, 0, 0, -t * 0.12, [
      [0, "rgba(120,92,48,.26)"],
      [1, "rgba(120,92,48,0)"],
    ]);
    g.fillRect(L, -t * 0.12, w, t * 0.12);
    g.strokeStyle = "#b5985b99";
    g.lineWidth = 1.2;
    for (const d of [0.028, 0.038]) {
      g.beginPath();
      g.moveTo(L + w * d, 0);
      g.lineTo(L + w * d, -t + w * d);
      g.lineTo(-L - w * d, -t + w * d);
      g.lineTo(-L - w * d, 0);
      g.stroke();
    }
    // The crest of the post office: a snowflake between two sprigs.
    g.save();
    g.translate(0, -t * 0.57);
    for (const s of [-1, 1]) {
      g.save();
      g.scale(s, 1);
      for (const [len, a] of [
        [0.42, -0.72],
        [0.4, 0.2],
        [0.62, -0.22],
      ])
        twig(g, t * 0.27, t * 0.09, t * len, a);
      berry(g, t * 0.3, t * 0.12, t * 0.032);
      berry(g, t * 0.37, t * 0.14, t * 0.028);
      berry(g, t * 0.34, t * 0.06, t * 0.028);
      g.restore();
    }
    disc(g, 0, 0, t * 0.225);
    g.fillStyle = rad(g, -t * 0.06, -t * 0.08, 0, 0, 0, t * 0.23, [
      [0, "#4c8371"],
      [1, "#1d4a3c"],
    ]);
    g.fill();
    g.strokeStyle = "#c9ab6b";
    g.lineWidth = t * 0.018;
    g.stroke();
    g.strokeStyle = "#f8f1dc";
    snowflake(g, 0, 0, t * 0.15);
    g.restore();
    g.fillStyle = PINE;
    g.font = `800 ${w * 0.034}px Manrope`;
    g.letterSpacing = `${w * 0.0045}px`;
    g.textAlign = "center";
    g.fillText(POST, w * 0.002, -t * 0.16);
  });
  return { sheet, outside, inside };
}

export async function scene(c) {
  const { W, H, D } = c;
  await fonts(c, [
    [`600 20px ${THAI}`, TO],
    ["800 20px Manrope", POST],
  ]);
  const { root, k, live } = layer(c);
  // Laid out between the question line and the foot of the stage; S is the measure.
  const top = Math.max(H * 0.155, 104),
    S = Math.min((H * 0.945 - top) / 0.785, W / 1.55),
    CX = W / 2;
  const E = S * 0.7,
    EH = E * 0.56,
    LW = E * 0.88,
    fold = S * 0.2;
  const env = paintEnvelope(E, EH, k),
    note = paintLetter(LW, EH * 0.98, fold, k);
  const shadow = pic(E * 1.3, EH * 1.5, E * 0.65, EH * 0.75, k * 0.5, (g) => {
    g.shadowColor = "rgba(2,16,12,.75)";
    g.shadowBlur = E * 0.06 * k * 0.5;
    g.shadowOffsetY = E * 3 * k * 0.5;
    g.fillRect(-E * 0.48, -EH * 0.46 - E * 3, E * 0.96, EH * 0.94);
  });
  const crumb = pic(12, 12, 6, 6, 2, (g) => {
    g.fillStyle = lin(g, -4, -4, 4, 4, [
      [0, "#b8636a"],
      [1, "#4d1a21"],
    ]);
    poly(g, [
      [-5, 1],
      [-1.5, -2.5],
      [2, -1.6],
      [5, 0.4],
      [0.6, 2.6],
    ]);
    g.fill();
  });

  const back = live();
  const crease1 = top + fold,
    numY = crease1 + S * 0.107;
  const num = number(
    c,
    root,
    CX,
    numY,
    c.fit(LW * 0.94),
    `color:${INK};text-shadow:none;visibility:hidden`,
  );
  c.final(num);
  const to = c.el("div", "", root, `${TO} ✦`);
  to.style.cssText = `position:absolute;left:${CX}px;top:${crease1 + S * 0.225}px;translate:-50% -50%;font:600 ${S * 0.031}px/1.2 ${THAI};color:${WINE};white-space:nowrap;visibility:hidden`;
  const front = live(),
    fly = flying(back.g, H);

  /**
   * A picture turning on its top edge at x, y towards the viewer: out as it hangs, inn once
   * it stands. Drawn in strips, each at its own distance from the eye.
   */
  const hinged = (g, out, inn, x, y, h, a, dark) => {
    const F = E * 1.7,
      cos = Math.cos(a),
      sin = Math.sin(a),
      s = cos > 0 ? out : inn,
      n = 34,
      eye = H * 0.56,
      at = (v) => {
        const p = F / (F - v * sin);
        // On whole pixels, so the strips meet without a seam.
        return [Math.round((eye + (y + v * cos - eye) * p) * k) / k, p];
      };
    for (let i = 0; i < n; i++) {
      const v0 = (h * i) / n,
        v1 = (h * (i + 1)) / n,
        [y0, p0] = at(v0),
        [y1, p1] = at(v1),
        p = (p0 + p1) / 2,
        lo = Math.min(y0, y1),
        src = s.oy + (cos > 0 ? v0 : -v1);
      g.drawImage(
        s.cv,
        0,
        src * k,
        s.cv.width,
        (v1 - v0) * k,
        x - s.ox * p,
        lo,
        s.w * p,
        Math.abs(y1 - y0),
      );
    }
    if (dark > 0.01) {
      const [y1, p1] = at(h),
        [y0] = at(0);
      g.fillStyle = `rgba(40,26,8,${dark})`;
      poly(g, [
        [x - LW / 2, y0],
        [x + LW / 2, y0],
        [x + (LW / 2) * p1, y1],
        [x - (LW / 2) * p1, y1],
      ]);
      g.fill();
    }
  };
  /** The envelope turning over about its upright middle line. */
  const turning = (g, a) => {
    const F = E * 2.2,
      cos = Math.cos(a),
      s = cos > 0 ? env.front : env.back,
      n = 36;
    g.fillStyle = `rgba(20,14,6,${0.35 * Math.abs(Math.sin(a))})`;
    for (let i = 0; i < n; i++) {
      const u0 = -E / 2 + (E * i) / n,
        u1 = u0 + E / n,
        far = (u) => F / (F - u * Math.sin(a) * Math.sign(cos)),
        x0 = u0 * Math.abs(cos) * far(u0),
        x1 = u1 * Math.abs(cos) * far(u1),
        p = far((u0 + u1) / 2);
      g.drawImage(
        s.cv,
        (s.ox + u0) * k,
        0,
        (E / n) * k,
        s.cv.height,
        x0,
        -s.oy * p,
        Math.max(0, x1 - x0) + 0.8,
        s.h * p,
      );
      g.fillRect(x0, (-EH / 2) * p, Math.max(0, x1 - x0), EH * p);
    }
  };

  const CRACKS = D * 0.37;
  let broken = false;
  const sprigs = [-1, 1].map((s) => ({ s, vx: 0, vy: 0, x: 0, y: 0, a: 0 }));
  const crumbs = [];
  await play(c, (t, dt, sec) => {
    back.begin(t, dt);
    front.begin(t, dt);
    const g = back.g,
      f = front.g;
    const come = easeOut(span(t, 0, D * 0.19)),
      turn = easeInOut(span(t, D * 0.19, D * 0.34)),
      open = smooth(span(t, D * 0.4, D * 0.54)),
      rise = easeInOut(span(t, D * 0.49, D * 0.7)),
      lift = span(t, D * 0.65, D * 0.84);
    const EY0 = top + S * 0.445,
      EY = EY0 + (top + S * 0.393 + EH / 2 - EY0) * rise,
      edge = EY - EH / 2;

    if (t < D * 0.34) {
      // In from the upper right on a curve, address side up, then over.
      const x = CX + (1 - come) * W * 0.42,
        y = EY - Math.sin((1 - come) * 1.9) * H * 0.3,
        hop = Math.sin(Math.PI * turn),
        s = 0.72 + 0.28 * come + 0.05 * hop;
      putAt(g, shadow, x + hop * E * 0.03, y + E * (0.03 + hop * 0.06), {
        sx: s * Math.max(0.2, Math.abs(Math.cos(Math.PI * turn))),
        sy: s,
        o: 0.9 - hop * 0.3,
      });
      g.save();
      g.translate(x, y - hop * E * 0.04);
      g.rotate((1 - come) * 0.5 - 0.05 * Math.sin(come * 5) * (1 - turn));
      g.scale(s, s);
      turning(g, Math.PI * turn);
      g.restore();
    } else {
      // The flap strains a little, and the wax gives.
      const strain =
        Math.sin(span(t, D * 0.34, CRACKS) * TAU * 2) *
        0.012 *
        (t < CRACKS ? 1 : 0);
      putAt(g, shadow, CX, EY + E * 0.03, { o: 0.9 });
      const a = open * Math.PI * 0.965;
      put(g, env.inside, CX, EY);
      if (a > Math.PI / 2)
        hinged(g, env.flapOut, env.flapIn, CX, edge, EH * 0.76, a, 0);
      // Snow of the North Pole comes out with the letter.
      if (t > D * 0.5 && t < D * 0.72 && Math.random() < sec * 60) {
        fly.add({
          k: Math.random() < 0.6 ? "flake" : "glint",
          x: CX + rnd(-0.42, 0.42) * E,
          y: edge + E * 0.02,
          vx: rnd(-0.5, 0.5) * S,
          vy: rnd(-0.9, -0.3) * S,
          a: rnd(0, TAU),
          va: rnd(-3, 3),
          s: S * rnd(0.005, 0.012),
          c: "#fff8e2",
          fall: S * 0.35,
          drag: 2.2,
          life: rnd(700, 1300),
        });
      }
      fly.step(dt);

      const tucked = edge + E * 0.01,
        crease = tucked + (crease1 - tucked) * rise;
      if (open > 0.5) {
        put(g, note.sheet, CX, crease);
        num.style.visibility = to.style.visibility = "visible";
        num.style.transform = to.style.transform =
          crease === crease1 ? "none" : `translateY(${crease - crease1}px)`;
        // The folded panel swings up over the top and springs back a little.
        const b = Math.PI * (0.015 + 0.955 * easeBack(easeInOut(lift)));
        const reach = fold * Math.max(0, Math.cos(b));
        if (reach > 1) {
          // Its shadow on the sheet shrinks away under it.
          const out = Math.sin(b) * fold * 0.35;
          f.fillStyle = lin(f, 0, crease + reach, 0, crease + reach + out + 6, [
            [0, `rgba(60,42,14,${0.34 - 0.2 * lift})`],
            [1, "rgba(60,42,14,0)"],
          ]);
          f.fillRect(CX - LW / 2, crease, LW, reach + out + 6);
        }
        hinged(
          f,
          note.outside,
          note.inside,
          CX,
          crease,
          fold,
          b,
          0.3 * Math.sin(b) * (b > Math.PI / 2 ? 0.8 : 1),
        );
      }
      put(f, env.pocket, CX, EY);
      if (a <= Math.PI / 2)
        hinged(
          f,
          env.flapOut,
          env.flapIn,
          CX,
          edge,
          EH * 0.84,
          a + Math.max(0, strain),
          0,
        );
      const seal = EY + env.sealY;
      if (!broken && t >= CRACKS) {
        broken = true;
        for (let i = 0; i < 20; i++)
          crumbs.push({
            x: CX + rnd(-1, 1) * E * 0.07,
            y: seal,
            vx: rnd(-1, 1) * S * 0.6,
            vy: rnd(-0.75, 0) * S,
            a: rnd(0, TAU),
            va: rnd(-14, 14),
            s: S * rnd(0.0005, 0.0015),
          });
        for (const p of sprigs) {
          p.vx = p.s * S * 0.22;
          p.vy = -S * 0.34;
        }
      }
      // The two sprigs tucked beside the seal spring off it and drop.
      for (const p of sprigs) {
        if (broken) {
          p.vy += S * 2.6 * sec;
          p.x += p.vx * sec;
          p.y += p.vy * sec;
          p.a += p.s * 2.2 * sec;
        }
        f.save();
        f.translate(CX + p.s * E * 0.07 + p.x, seal - E * 0.01 + p.y);
        f.rotate(p.a);
        f.scale(p.s, 1);
        f.globalAlpha = clamp(1.4 - p.y / (S * 0.42), 0, 1);
        put(f, env.sprig, 0, 0);
        f.restore();
      }
      if (t > D * 0.355 && !open) {
        // The crack runs across the wax just before it parts.
        const q = span(t, D * 0.355, CRACKS) * CRACK.length;
        f.strokeStyle = "#2c0b10";
        f.lineWidth = E * 0.0035;
        f.beginPath();
        CRACK.slice(1, -1).forEach(([x, y], i) => {
          if (i > q) return;
          const u = CX + x * E * 0.078 * 1.35,
            v = seal + y * E * 0.078;
          i ? f.lineTo(u, v) : f.moveTo(u, v);
        });
        f.stroke();
      }
      for (const p of crumbs) {
        p.vy += S * 2.8 * sec;
        p.x += p.vx * sec;
        p.y += p.vy * sec;
        p.a += p.va * sec;
        putAt(f, crumb, p.x, p.y, { a: p.a, sx: p.s });
      }
    }
  });
}
