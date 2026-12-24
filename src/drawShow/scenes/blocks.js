// The obstacle course from a block-building game: a little figure made of blocks, in an
// elf's hat, hops from one floating studded platform to the next and lands with both feet
// on the big button. Blocks shoot up and click together, one by one, into the number.
import { easeOut, paintGlow, pick, rnd, TAU } from "../paintKit.js";
import {
  disc,
  easeBack,
  layer,
  lerp,
  lin,
  number,
  pic,
  play,
  poly,
  putAt,
  smooth,
  span,
} from "./kit.js";

/** Plastic: [light, true, dark]. None of them is a wristband's first colour. */
export const PLASTIC = {
  green: ["#6fb98c", "#2f8a5b", "#175239"],
  blue: ["#7fb2cf", "#3a7ba3", "#1c4763"],
  wine: ["#cf7480", "#9c3444", "#5b1a27"],
  cream: ["#fffaf0", "#f0e4c8", "#b6a47c"],
  plum: ["#ab92c4", "#6f5490", "#3f2c57"],
  skin: ["#fbe3cb", "#ecc6a2", "#b88b66"],
  wood: ["#b98a5a", "#84592f", "#4a2f18"],
  grey: ["#e8eeea", "#b3c0ba", "#6d7d76"],
};

/** A box seen from the front, a little from above and the right; x, y is its top left. */
export function slab(g, x, y, w, h, d, [hi, mid, low], r = 0) {
  poly(g, [
    [x + w - 0.3, y + r * 0.4],
    [x + w + d, y - d * 0.7],
    [x + w + d, y + h - d * 0.7],
    [x + w - 0.3, y + h - r * 0.4],
  ]);
  g.fillStyle = low;
  g.fill();
  poly(g, [
    [x + r * 0.4, y + 0.3],
    [x + d, y - d * 0.7],
    [x + w + d, y - d * 0.7],
    [x + w - r * 0.4, y + 0.3],
  ]);
  g.fillStyle = hi;
  g.fill();
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fillStyle = mid;
  g.fill();
}
/** The round studs on top of a block, n across, as seen from the front. */
const studs = (g, x, y, w, d, n, [hi, mid, low]) => {
  for (const row of [1, 0])
    for (let i = 0; i < n; i++) {
      const cx = x + ((i + 0.5) * w) / n + d * (0.28 + row * 0.46),
        cy = y - d * (0.18 + row * 0.34),
        r = Math.min((w / n) * 0.3, d * 0.42),
        t = r * 0.4;
      g.fillStyle = low;
      disc(g, cx, cy, r, r * 0.4);
      g.fill();
      g.fillStyle = mid;
      g.fillRect(cx - r, cy - t, r * 2, t);
      g.fillStyle = hi;
      disc(g, cx, cy - t, r, r * 0.4);
      g.fill();
    }
};
/** A studded platform w wide, h thick; 0, 0 is the middle of its top. */
export const paintPlate = (w, h, d, n, k, c) =>
  pic(w + d * 2.4, h + d * 2, w / 2 + d * 0.6, d * 1.4, k, (g) => {
    slab(g, -w / 2 - d / 2, d * 0.35, w, h, d, c, h * 0.1);
    studs(g, -w / 2 - d / 2, d * 0.35, w, d, n, c);
    g.fillStyle = "rgba(255,255,255,.22)";
    g.fillRect(
      -w / 2 - d / 2 + h * 0.1,
      d * 0.35 + h * 0.1,
      w - h * 0.2,
      h * 0.07,
    );
  });

/**
 * A figure of blocks, u the width of its arm, standing on x, y (4.6 u wide, about 7 tall).
 * look: { skin, shirt, legs, hat }; pose: { arms: [l, r], legs: [l, r], lean, squash, face }
 * with the angles of its limbs, 0 hanging down.
 */
export function buddy(g, x, y, u, look, pose = {}) {
  const {
      arms = [0, 0],
      legs = [0, 0],
      lean = 0,
      squash = 0,
      face = "smile",
    } = pose,
    d = u * 0.42;
  g.save();
  g.translate(x, y);
  g.rotate(lean);
  g.scale(1 + squash * 0.25, 1 - squash * 0.3);
  const limb = (px, py, a, w, h, c, tip) => {
    g.save();
    g.translate(px, py);
    g.rotate(a);
    slab(g, -w / 2, -w * 0.3, w, h, d, c, u * 0.08);
    if (tip) slab(g, -w / 2, -w * 0.3 + h * 0.8, w, h * 0.2, d, tip, u * 0.08);
    g.restore();
  };
  const hip = -u * 2,
    neck = -u * 4;
  limb(u * 0.5, hip, legs[1], u * 0.98, u * 2.2, look.legs, look.shoes);
  limb(-u * 0.5, hip, legs[0], u * 0.98, u * 2.2, look.legs, look.shoes);
  limb(
    -u * 1.5,
    neck + u * 0.3,
    arms[0],
    u * 0.95,
    u * 2,
    look.shirt,
    look.skin,
  );
  slab(g, -u, neck, u * 2, u * 2.02, d, look.shirt, u * 0.08);
  // A belt with a buckle.
  g.fillStyle = look.belt ?? "#33261a";
  g.fillRect(-u, -u * 2.34, u * 2, u * 0.32);
  g.fillStyle = "#e6d7ac";
  g.fillRect(-u * 0.24, -u * 2.4, u * 0.48, u * 0.44);
  limb(
    u * 1.5,
    neck + u * 0.3,
    arms[1],
    u * 0.95,
    u * 2,
    look.shirt,
    look.skin,
  );
  // The head, rounder than the rest, with a stud under the hat.
  const hy = neck - u * 1.24;
  slab(g, -u * 0.64, hy, u * 1.28, u * 1.22, d * 0.8, look.skin, u * 0.3);
  g.fillStyle = "#2a1c14";
  if (face === "happy") {
    g.strokeStyle = "#2a1c14";
    g.lineWidth = u * 0.1;
    g.lineCap = "round";
    for (const m of [-1, 1]) {
      g.beginPath();
      g.arc(m * u * 0.27, hy + u * 0.58, u * 0.13, Math.PI, TAU);
      g.stroke();
    }
    g.beginPath();
    g.arc(0, hy + u * 0.74, u * 0.27, 0, Math.PI);
    g.fill();
    g.fillStyle = "#c8505a";
    disc(g, 0, hy + u * 0.93, u * 0.14, u * 0.07);
    g.fill();
  } else {
    for (const m of [-1, 1]) {
      disc(g, m * u * 0.26, hy + u * 0.5, u * 0.085, u * 0.13);
      g.fill();
    }
    g.strokeStyle = "#2a1c14";
    g.lineWidth = u * 0.09;
    g.lineCap = "round";
    g.beginPath();
    g.arc(0, hy + u * 0.6, u * 0.32, 0.35, Math.PI - 0.35);
    g.stroke();
  }
  HATS[look.hat]?.(g, hy, u, d);
  g.restore();
}
const HATS = {
  elf(g, y, u, d) {
    // A pointed hat in steps, as if built of blocks, and big ears.
    for (const m of [-1, 1]) {
      poly(g, [
        [m * u * 0.6, y + u * 0.42],
        [m * u * 1.08, y + u * 0.22],
        [m * u * 0.6, y + u * 0.82],
      ]);
      g.fillStyle = PLASTIC.skin[1];
      g.fill();
    }
    slab(
      g,
      -u * 0.52,
      y - u * 0.62,
      u * 1.04,
      u * 0.5,
      d * 0.7,
      PLASTIC.green,
      u * 0.05,
    );
    slab(
      g,
      -u * 0.34,
      y - u * 1.02,
      u * 0.76,
      u * 0.46,
      d * 0.6,
      PLASTIC.green,
      u * 0.05,
    );
    slab(
      g,
      -u * 0.08,
      y - u * 1.36,
      u * 0.5,
      u * 0.38,
      d * 0.5,
      PLASTIC.green,
      u * 0.05,
    );
    slab(
      g,
      u * 0.18,
      y - u * 1.66,
      u * 0.36,
      u * 0.34,
      d * 0.45,
      PLASTIC.cream,
      u * 0.1,
    );
    slab(
      g,
      -u * 0.74,
      y - u * 0.18,
      u * 1.48,
      u * 0.36,
      d * 0.9,
      PLASTIC.cream,
      u * 0.1,
    );
  },
  deer(g, y, u, d) {
    for (const m of [-1, 1]) {
      const x = m * u * 0.4;
      slab(
        g,
        x - u * 0.09,
        y - u * 0.95,
        u * 0.18,
        u * 0.95,
        d * 0.4,
        PLASTIC.wood,
      );
      slab(
        g,
        x + (m < 0 ? -u * 0.46 : u * 0.05),
        y - u * 0.62,
        u * 0.42,
        u * 0.17,
        d * 0.4,
        PLASTIC.wood,
      );
      slab(
        g,
        x + (m < 0 ? -u * 0.46 : u * 0.3),
        y - u * 0.98,
        u * 0.17,
        u * 0.4,
        d * 0.4,
        PLASTIC.wood,
      );
    }
    slab(
      g,
      -u * 0.16,
      y + u * 0.56,
      u * 0.32,
      u * 0.26,
      d * 0.3,
      PLASTIC.wine,
      u * 0.12,
    );
  },
  beanie(g, y, u, d) {
    slab(
      g,
      -u * 0.6,
      y - u * 0.5,
      u * 1.2,
      u * 0.56,
      d * 0.8,
      PLASTIC.blue,
      u * 0.2,
    );
    slab(
      g,
      -u * 0.18,
      y - u * 0.86,
      u * 0.36,
      u * 0.36,
      d * 0.5,
      PLASTIC.cream,
      u * 0.1,
    );
    slab(
      g,
      -u * 0.7,
      y - u * 0.1,
      u * 1.4,
      u * 0.32,
      d * 0.9,
      PLASTIC.cream,
      u * 0.1,
    );
  },
  snow(g, y, u, d) {
    // A snowman's hat, and his carrot.
    slab(
      g,
      -u * 0.44,
      y - u * 0.84,
      u * 0.88,
      u * 0.84,
      d * 0.7,
      ["#5b6664", "#2e3837", "#161d1d"],
      u * 0.05,
    );
    slab(g, -u * 0.44, y - u * 0.26, u * 0.88, u * 0.16, d * 0.7, PLASTIC.wine);
    slab(
      g,
      -u * 0.78,
      y - u * 0.1,
      u * 1.56,
      u * 0.17,
      d,
      ["#5b6664", "#2e3837", "#161d1d"],
      u * 0.05,
    );
  },
};
export const LOOKS = [
  {
    skin: PLASTIC.skin,
    shirt: PLASTIC.green,
    legs: PLASTIC.wine,
    shoes: PLASTIC.wood,
    hat: "elf",
  },
  {
    skin: PLASTIC.wood,
    shirt: PLASTIC.wine,
    legs: PLASTIC.wood,
    shoes: ["#5b6664", "#2e3837", "#161d1d"],
    hat: "deer",
  },
  {
    skin: PLASTIC.skin,
    shirt: PLASTIC.plum,
    legs: PLASTIC.blue,
    shoes: PLASTIC.cream,
    hat: "beanie",
  },
  {
    skin: ["#ffffff", "#eef4f3", "#aabab8"],
    shirt: ["#ffffff", "#e6eeed", "#aabab8"],
    legs: ["#ffffff", "#eef4f3", "#aabab8"],
    hat: "snow",
    belt: "#9c3444",
  },
];

/** A small block s across, for the number and for throwing about. */
export const paintCube = (s, k, c) =>
  pic(s * 1.7, s * 1.7, s * 0.62, s, k, (g) => {
    slab(g, -s / 2, -s / 2, s, s, s * 0.4, c, s * 0.08);
    g.fillStyle = "rgba(255,255,255,.4)";
    g.fillRect(-s * 0.4, -s * 0.42, s * 0.8, s * 0.09);
  });

/** Where blocks of size s go to make up the text as the page draws it, from its middle. */
function cells(text, F, s) {
  const cv = document.createElement("canvas"),
    w = Math.ceil(F * (0.7 * text.length + 0.6)),
    h = Math.ceil(F * 1.2);
  cv.width = w;
  cv.height = h;
  const g = cv.getContext("2d", { willReadFrequently: true });
  g.font = `800 ${F}px Manrope, sans-serif`;
  g.textAlign = "center";
  const m = g.measureText("0");
  g.fillText(
    text,
    w / 2,
    h / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2,
  );
  const px = g.getImageData(0, 0, w, h).data,
    out = [];
  const nx = Math.floor(w / s / 2),
    ny = Math.floor(h / s / 2);
  for (let j = -ny; j <= ny; j++)
    for (let i = -nx; i <= nx; i++) {
      let on = 0;
      for (const [a, b] of [
        [0, 0],
        [-0.3, -0.3],
        [0.3, -0.3],
        [-0.3, 0.3],
        [0.3, 0.3],
      ]) {
        const X = Math.round(w / 2 + (i + a) * s),
          Y = Math.round(h / 2 + (j + b) * s);
        if (X >= 0 && X < w && Y >= 0 && Y < h && px[(Y * w + X) * 4 + 3] > 100)
          on++;
      }
      if (on >= 3) out.push([i * s, j * s, i, j]);
    }
  return out;
}

export async function scene(c) {
  const { W, H, D, text } = c;
  const { root, k, live } = layer(c);
  const CX = W / 2,
    F = Math.min(c.fit(W * 0.6), H * 0.42),
    CY = H * 0.34,
    u = H * 0.036,
    d = H * 0.032,
    BTN = H * 0.88;
  const wide = Math.min(W * 0.13, H * 0.28),
    gap = Math.min(W * 0.155, H * 0.36);
  // The course, from the left to the button in the middle.
  const plates = [
    { x: CX - gap * 2.75, y: H * 0.74, c: PLASTIC.blue },
    { x: CX - gap * 1.85, y: H * 0.86, c: PLASTIC.plum },
    { x: CX - gap * 0.98, y: H * 0.77, c: PLASTIC.blue },
  ].map((p, i) => ({
    ...p,
    p: paintPlate(wide * 0.8, H * 0.05, d, 4, k, p.c),
    lit: paintPlate(wide * 0.8, H * 0.05, d, 4, k, PLASTIC.green),
    at: D * (0.13 + i * 0.125),
    ph: i * 1.9,
  }));
  // Some more, far off to the right, for the course to go on.
  const rest = [
    { x: CX + gap * 1.15, y: H * 0.8, c: PLASTIC.plum, s: 0.86 },
    { x: CX + gap * 2.05, y: H * 0.7, c: PLASTIC.green, s: 0.76 },
    { x: CX + gap * 2.8, y: H * 0.82, c: PLASTIC.blue, s: 0.7 },
  ].map((p, i) => ({
    ...p,
    p: paintPlate(wide * 0.8, H * 0.05, d, 4, k, p.c),
    ph: 4 + i * 2.3,
  }));
  const LAND = D * 0.5,
    stops = [
      ...plates.map((p) => ({ x: p.x, y: p.y, at: p.at })),
      { x: CX, y: BTN - H * 0.028, at: LAND },
    ];
  const base = paintPlate(wide * 1.5, H * 0.075, d * 1.2, 7, k, PLASTIC.grey),
    cap = pic(wide, H * 0.12, wide / 2, H * 0.07, k, (g) => {
      const r = wide * 0.4,
        [hi, mid, low] = PLASTIC.wine;
      g.fillStyle = low;
      disc(g, 0, H * 0.018, r, r * 0.27);
      g.fill();
      g.fillRect(-r, -H * 0.012, r * 2, H * 0.03);
      g.fillStyle = lin(g, -r, 0, r, 0, [
        [0, hi],
        [0.5, mid],
        [1, mid],
      ]);
      disc(g, 0, -H * 0.012, r, r * 0.27);
      g.fill();
    }),
    glow = paintGlow(100, "255,246,220", 1);

  const S = F * 0.074,
    creams = [
      ["#fffdf4", "#fdf0d2", "#b9a67c"],
      ["#fffaf0", "#f6e6c3", "#ab976c"],
      ["#ffffff", "#fff6e0", "#c4b188"],
    ].map((q) => paintCube(S, k, q)),
    // In flight they are of all colours; each turns cream as it clicks into its place.
    toys = [
      PLASTIC.green,
      PLASTIC.blue,
      PLASTIC.wine,
      PLASTIC.plum,
      PLASTIC.cream,
    ].map((q) => paintCube(S, k, q)),
    spots = cells(text, F, S),
    low = Math.max(...spots.map((q) => q[3])),
    high = Math.min(...spots.map((q) => q[3])),
    cubes = spots.map(([x, y, i, j]) => {
      const q = (low - j) / Math.max(1, low - high);
      return {
        x,
        y,
        i,
        j,
        p: creams[(((i * 7 + j * 3) % 3) + 3) % 3],
        toy: pick(toys),
        // The lowest course first, as one builds.
        at: LAND + D * (0.015 + q * 0.2 + rnd(0, 0.035)),
        ms: D * rnd(0.14, 0.17),
        bend: rnd(-1, 1) * W * 0.2,
        a: rnd(-5, 5),
      };
    });
  // Later ones to the back: each is seen over the one on its right.
  cubes.sort((a, b) => b.i - a.i || b.j - a.j);
  const view = live(),
    num = number(
      c,
      root,
      CX,
      CY,
      F,
      `padding:0;line-height:1;letter-spacing:0;color:#fff3d8;text-shadow:.012em -.008em 0 #d8c69c,.022em -.015em 0 #c4b188,.03em .05em .1em #03140ecc;opacity:0`,
    );
  c.final(num);
  const rv = (num.rv = { go: false }),
    WHOLE = D * 0.92;
  let bits = [],
    gone = 0,
    hit = false,
    done = false;
  const throwCubes = (x, y, n, v) => {
    for (let i = 0; i < n; i++)
      bits.push({
        p: chips[i % chips.length],
        x,
        y,
        vx: rnd(-1, 1) * H * v,
        vy: -rnd(0.4, 1.3) * H * v,
        a: rnd(0, TAU),
        va: rnd(-8, 8),
        s: rnd(0.6, 1.2),
      });
  };
  const chips = [
    PLASTIC.green,
    PLASTIC.blue,
    PLASTIC.wine,
    PLASTIC.cream,
    PLASTIC.plum,
  ].map((q) => paintCube(H * 0.018, k, q));
  await play(
    c,
    (t, dt, sec) => {
      view.begin(t, dt);
      const g = view.g;
      if (rv.go) gone += dt;
      // When the round is over the course drops away, piece after piece.
      const fall = (n) => {
        const q = Math.max(0, gone - 60 - n * 55) / 1000;
        return H * 2.6 * q * q;
      };
      const rise = (n) =>
        (1 - easeBack(span(t, n * D * 0.02, D * 0.1 + n * D * 0.02))) * H * 0.4;
      rest.forEach((p, i) => {
        putAt(
          g,
          p.p,
          p.x,
          p.y +
            Math.sin(t / 420 + p.ph) * H * 0.008 +
            rise(i + 2) +
            fall(i + 3),
          { sx: p.s },
        );
      });
      plates.forEach((p, i) => {
        const on = t > p.at,
          dip = on
            ? Math.exp(-(t - p.at) / 110) *
              Math.sin(Math.min(1, (t - p.at) / 60) * Math.PI * 0.5) *
              H *
              0.028
            : 0,
          y =
            p.y +
            Math.sin(t / 420 + p.ph) * H * 0.006 +
            dip +
            rise(i) +
            fall(i);
        putAt(g, on ? p.lit : p.p, p.x, y);
        if (on) {
          // A flag springs up at every stop that is reached.
          const q = easeBack(span(t, p.at, p.at + 170)),
            fx = p.x + wide * 0.27;
          g.save();
          g.translate(fx, y - d * 0.3);
          g.scale(1, Math.max(0.01, q));
          g.fillStyle = "#e9e0c6";
          g.fillRect(-H * 0.003, -H * 0.1, H * 0.006, H * 0.1);
          poly(g, [
            [H * 0.003, -H * 0.1],
            [H * 0.052, -H * 0.083 + Math.sin(t / 90) * H * 0.003],
            [H * 0.003, -H * 0.062],
          ]);
          g.fillStyle = "#9c3444";
          g.fill();
          g.restore();
          const wave = span(t, p.at, p.at + 260);
          if (wave < 1) {
            g.strokeStyle = `rgba(226,255,238,${0.7 * (1 - wave)})`;
            g.lineWidth = H * 0.006 * (1 - wave) + 0.5;
            disc(
              g,
              p.x,
              y - d * 0.2,
              wide * (0.3 + 0.4 * wave),
              wide * (0.08 + 0.1 * wave),
            );
            g.stroke();
          }
        }
      });
      const press =
          t > LAND ? 1 - 0.25 * smooth(span(t, LAND + 120, LAND + 380)) : 0,
        by = BTN + rise(3) + fall(1.5);
      putAt(g, base, CX, by);
      putAt(g, cap, CX, by - H * 0.012 + press * H * 0.016);
      if (t > LAND && !hit) {
        hit = true;
        throwCubes(CX, BTN - H * 0.02, 34, 1);
      }
      const boom = span(t, LAND, LAND + 420);
      if (boom > 0 && boom < 1) {
        g.globalCompositeOperation = "lighter";
        putAt(g, glow, CX, BTN - H * 0.05, {
          sx: H * 0.005,
          sy: H * 0.0032,
          o: 0.8 * (1 - boom),
        });
        g.globalCompositeOperation = "source-over";
        g.strokeStyle = `rgba(255,248,226,${0.8 * (1 - boom)})`;
        g.lineWidth = H * 0.012 * (1 - boom) + 0.5;
        disc(
          g,
          CX,
          BTN - H * 0.02,
          wide * (0.5 + 1.6 * easeOut(boom)),
          wide * (0.13 + 0.4 * easeOut(boom)),
        );
        g.stroke();
      }

      // The number, block by block.
      const whole = span(t, WHOLE, WHOLE + 110);
      if (t > LAND && !rv.go) {
        const pop =
          1 + 0.05 * Math.sin(Math.PI * span(t, WHOLE - 40, WHOLE + 170));
        g.save();
        g.translate(CX, CY);
        g.scale(pop, pop);
        for (const b of cubes) {
          const q = span(t, b.at, b.at + b.ms);
          if (q <= 0) continue;
          const e = 1 - (1 - q) ** 2.2,
            y = lerp(BTN - CY, b.y, e) - Math.sin(Math.PI * e) * H * 0.1,
            x = b.x * e + Math.sin(Math.PI * e) * b.bend;
          const set = span(t, b.at + b.ms, b.at + b.ms + 130);
          const how = {
            a: (1 - e) * b.a,
            sx: q < 1 ? 0.75 + 0.45 * Math.sin(Math.PI * q * 0.8) : 1,
            o: 1 - whole,
          };
          putAt(g, b.p, x, y, how);
          if (set < 1) putAt(g, b.toy, x, y, { ...how, o: how.o * (1 - set) });
        }
        g.restore();
        num.style.opacity = whole;
        num.style.transform = `scale(${pop})`;
        if (whole > 0 && !done) {
          done = true;
          for (let i = 0; i < 26; i++)
            bits.push({
              p: chips[3],
              x: CX + rnd(-0.5, 0.5) * F * 0.66 * c.len,
              y: CY + rnd(-0.4, 0.4) * F,
              vx: rnd(-1, 1) * H * 0.5,
              vy: -rnd(0, 0.7) * H,
              a: 0,
              va: rnd(-8, 8),
              s: rnd(0.3, 0.7),
            });
        }
      }

      // The little figure: where it is between two stops, and what its limbs do.
      let x, y, pose;
      const next = stops.findIndex((s) => t < s.at);
      if (next === 0) {
        const s = stops[0],
          q = span(t, D * 0.01, s.at);
        x = s.x - gap * 0.5 * (1 - q);
        y = lerp(-H * 0.2, s.y, q * q);
        pose = { arms: [2.6, -2.6], legs: [0.35, -0.35], lean: (1 - q) * 0.5 };
      } else if (next > 0) {
        const a = stops[next - 1],
          b = stops[next],
          last = next === stops.length - 1,
          leap = D * (last ? 0.105 : 0.088),
          q = span(t, b.at - leap, b.at),
          crouch = span(t, a.at, b.at - leap);
        x = lerp(a.x, b.x, q);
        y = lerp(a.y, b.y, q) - Math.sin(Math.PI * q) * H * (last ? 0.2 : 0.13);
        const sw = Math.sin(q * Math.PI);
        pose = {
          arms: [0.3 + sw * 2.3, -0.3 - sw * 2.3],
          legs: [sw * 0.9, -sw * 0.8],
          lean: sw * 0.16,
          squash: q > 0 ? 0 : Math.sin(Math.PI * crouch) * 0.8,
          face: "smile",
        };
        if (last && q > 0) {
          // The last leap is a somersault: it turns about its middle.
          const turn = smooth(span(q, 0.12, 0.92)) * TAU,
            m = u * 3.4;
          x -= Math.sin(turn) * m;
          y += (Math.cos(turn) - 1) * m;
          pose.lean = turn;
        }
      } else {
        const s = stops[stops.length - 1],
          since = t - LAND,
          land = Math.exp(-since / 90),
          joy = t > WHOLE - D * 0.12,
          jump = joy ? Math.abs(Math.sin((t - WHOLE) / 105)) : 0;
        x = s.x;
        y =
          s.y +
          rise(3) +
          fall(1.5) -
          jump * H * 0.045 +
          (press - 1) * H * 0.004;
        const look = smooth(span(since, 80, 260));
        pose = joy
          ? {
              arms: [2.7 + jump * 0.3, -2.7 - jump * 0.3],
              legs: [jump * 0.3, -jump * 0.3],
              face: "happy",
            }
          : {
              arms: [0.4 + look * 0.3, -0.4 - look * 0.3],
              squash: land,
              face: "smile",
            };
        if (gone)
          pose = {
            arms: [
              2.8 + Math.sin(gone / 40) * 0.4,
              -2.8 - Math.sin(gone / 40) * 0.4,
            ],
            legs: [0.5, -0.5],
            face: "happy",
          };
      }
      buddy(g, x, y, u, LOOKS[0], pose);

      bits = bits.filter((b) => b.y < H * 1.1);
      for (const b of bits) {
        b.vy += H * 2.4 * sec;
        b.x += b.vx * sec;
        b.y += b.vy * sec;
        b.a += b.va * sec;
        putAt(g, b.p, b.x, b.y, { a: b.a, sx: b.s });
      }
    },
    1100,
  );
}
