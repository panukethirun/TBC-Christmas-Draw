/* The cards of the three special prizes. They do not follow the ordinary ones: the picture
   fills the whole face, and each has a frame in colours of its own that grows out past the
   card's edge (SpecialCard.tsx puts it there).

   A frame is drawn in the card's own units, 620 across and `h` high, round the corners `r`:
   `back` goes behind the card, `front` over its edge. Neither comes near the number. */
import {
  at,
  beam,
  box,
  circle,
  dice,
  DIM,
  fill,
  flake,
  FULL,
  HIGH,
  LIGHT,
  line,
  MID,
  mirrored,
  n1,
  picture,
  quiet,
  SOFT,
  spark,
  times,
  W,
} from "./kit";
import type { Pair } from "./toys";

export interface Frame {
  back: string;
  front: string;
  /** Where it glitters: x, y and size. */
  glints: [x: number, y: number, size: number][];
}
export type FrameOf = (
  id: string,
  h: number,
  r: number,
  guests: boolean,
) => Frame;

const TAU = Math.PI * 2;
/** A paint that runs across a shape from one colour to the next. */
const paint = (
  id: string,
  across: string,
  ...stops: [number, string, number?][]
) =>
  `<linearGradient id="${id}" ${across}>${stops
    .map(
      ([o, c, a = 1]) =>
        `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`,
    )
    .join("")}</linearGradient>`;
const DOWN = `x1="0" y1="0" x2="0" y2="1"`;
const ACROSS = `x1="0" y1="0" x2="1" y2="1"`;
const shape = (d: string, colour: string, more = "") =>
  `<path d="${d}" fill="${colour}" ${more}/>`;
const stroke = (d: string, colour: string, w: number, more = "") =>
  `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
/** The card's outline, `grow` larger. */
const edge = (h: number, r: number, grow: number) => {
  const R = Math.max(2, r + grow);
  return `M${n1(R - grow)} ${-grow}H${n1(W + grow - R)}A${R} ${R} 0 0 1 ${W + grow} ${n1(R - grow)}V${n1(h + grow - R)}A${R} ${R} 0 0 1 ${n1(W + grow - R)} ${n1(h + grow)}H${n1(R - grow)}A${R} ${R} 0 0 1 ${-grow} ${n1(h + grow - R)}V${n1(R - grow)}A${R} ${R} 0 0 1 ${n1(R - grow)} ${-grow}Z`;
};
/** The same frame seen in a mirror, for the Guests. */
const turned = ({ back, front, glints }: Frame): Frame => ({
  back: mirrored(back),
  front: mirrored(front),
  glints: glints.map(([x, y, s]) => [W - x, y, s]),
});

/* ---------- 1: Lumi's palace of ice ---------- */

const spire = (x: number, w: number, h: number, a: number) =>
  fill(
    `M${x - w / 2} 314V${314 - h}L${x - w * 0.62} ${n1(314 - h - w * 0.2)}L${x - w / 2} ${n1(314 - h - w * 0.42)}L${x} ${n1(314 - h - w * 2.5)}L${x + w / 2} ${n1(314 - h - w * 0.42)}L${x + w * 0.62} ${n1(314 - h - w * 0.2)}L${x + w / 2} ${314 - h}V314Z`,
    a,
  ) +
  fill(
    `M${x} 314V${n1(314 - h - w * 2.5)}L${x + w / 2} ${n1(314 - h - w * 0.42)}V314Z`,
    a * 0.68,
  ) +
  line(`M${x - w * 0.6} ${n1(314 - h - w * 0.2)}H${x + w * 0.6}`, FULL, 2.4) +
  fill(
    `M${n1(x - w * 0.16)} ${n1(314 - h + w * 1.3)}V${n1(314 - h + w * 0.6)}L${x} ${n1(314 - h + w * 0.3)}L${n1(x + w * 0.16)} ${n1(314 - h + w * 0.6)}V${n1(314 - h + w * 1.3)}Z`,
    FULL,
  );
/** Planes of ice, the way light falls through a block of it. */
const facets =
  beam("M0 0H250L96 314H0Z", 0.1) +
  beam("M250 0H420L560 314H330Z", 0.07) +
  beam("M620 0V240L470 0Z", 0.12) +
  beam("M0 314L170 90L330 314Z", 0.06, "up");
const fern = (x: number, y: number, turn: number, long: number) =>
  at(
    x,
    y,
    1,
    line(`M0 0Q${n1(long * 0.5)} -7 ${long} 4`, HIGH, 2.6) +
      line(
        Array.from({ length: 11 }, (_, i) => {
          const t = (i + 1) / 12;
          const X = long * t;
          const Y = -12 * t * (1 - t) + 4 * t * t;
          const l = long * 0.3 * (1 - t) + 4;
          return `M${n1(X)} ${n1(Y)}l${n1(l)} ${n1(-l * 0.8)}M${n1(X)} ${n1(Y)}l${n1(l)} ${n1(l * 0.8)}`;
        }).join(""),
        LIGHT,
        1.9,
      ),
    turn,
  );
const ghost = (n: number) =>
  `<g opacity="${n}">${flake(310, 157, 215, FULL, 7, 30)}</g>`;
const iceFaces: Pair = [
  facets +
    ghost(0.13) +
    quiet(
      spire(20, 30, 128, SOFT),
      spire(92, 20, 46, DIM),
      spire(58, 26, 84, MID),
      spire(600, 30, 128, SOFT),
      spire(528, 20, 46, DIM),
      spire(562, 26, 84, MID),
      spire(140, 15, 18, DIM),
      spire(480, 15, 18, DIM),
      times(13, (i) => box(162 + i * 23, 288, 14, 10, SOFT)),
      box(150, 296, 320, 20, SOFT),
      line("M150 296H470", FULL, 2.4),
      fill("M282 314V298Q310 270 338 298V314Z", FULL),
      flake(150, 34, 11, HIGH, 2.2),
      flake(470, 30, 9, HIGH, 2),
      flake(228, 24, 7, LIGHT, 1.8),
      flake(396, 34, 7, LIGHT, 1.8),
    ),
  facets +
    ghost(0.13) +
    quiet(
      fern(-4, 316, -88, 176),
      fern(0, 318, -58, 116),
      fern(-2, 316, -22, 150),
      fern(6, 316, -7, 210),
      fern(624, 316, -92, 176),
      fern(620, 318, -122, 116),
      fern(622, 316, -158, 150),
      fern(614, 316, -173, 210),
      flake(38, 78, 27, FULL, 3.4),
      flake(582, 78, 27, FULL, 3.4),
      flake(108, 34, 13, HIGH, 2.4),
      flake(512, 34, 13, HIGH, 2.4),
      flake(200, 24, 8, LIGHT, 2),
      flake(420, 24, 8, LIGHT, 2),
      flake(310, 288, 17, FULL, 3),
      spark(270, 292, 8),
      spark(350, 292, 8),
    ),
];

/** A crystal growing out of 0, 0: a lit side, a shaded side and the ridge between. */
const crystal = (id: string, long: number, w: number, dim = false) => {
  const s = long * 0.7;
  const k = w * 0.14;
  return (
    shape(
      `M${-w * 0.34} 0L${-w / 2} ${-s}L${k} ${-long}L${k} 0Z`,
      `url(#${id}-${dim ? "far" : "lit"})`,
    ) +
    shape(
      `M${k} 0V${-long}L${w / 2} ${n1(-s * 1.04)}L${w * 0.34} 0Z`,
      `url(#${id}-${dim ? "deep" : "shade"})`,
    ) +
    shape(
      `M${-w / 2} ${-s}L${k} ${-long}L${n1(k * 0.6)} ${n1(-s * 0.93)}Z`,
      "#fff",
      `opacity="${dim ? 0.4 : 0.8}"`,
    ) +
    stroke(
      `M${k} ${-long}V${-long * 0.12}`,
      "#fff",
      1.2,
      `opacity="${dim ? 0.4 : 0.85}"`,
    )
  );
};
/** Crystals in a fan: [lean, length, width, x], the far ones first. */
const cluster = (
  id: string,
  x: number,
  y: number,
  turn: number,
  list: [number, number, number, number?][],
  far = 0,
) =>
  at(
    x,
    y,
    1,
    list
      .map(([lean, long, w, dx = 0], i) =>
        at(dx, 0, 1, crystal(id, long, w, i < far), lean),
      )
      .join(""),
    turn,
  );
const jewel = (id: string, r: number) => {
  const arm = times(6, (i) =>
    at(
      0,
      0,
      1,
      shape(
        `M0 0L${-r * 0.13} ${-r * 0.3}L${-r * 0.08} ${-r * 0.72}L0 ${-r}Z`,
        "#fff",
      ) +
        shape(
          `M0 0L${r * 0.13} ${-r * 0.3}L${r * 0.08} ${-r * 0.72}L0 ${-r}Z`,
          `url(#${id}-shade)`,
        ) +
        stroke(
          `M0 ${-r * 0.44}L${-r * 0.27} ${-r * 0.68}M0 ${-r * 0.44}L${r * 0.27} ${-r * 0.68}M0 ${-r * 0.66}L${-r * 0.18} ${-r * 0.83}M0 ${-r * 0.66}L${r * 0.18} ${-r * 0.83}`,
          "#eefaff",
          r * 0.07,
        ),
      i * 60,
    ),
  );
  const hex = (q: number) =>
    `M${Array.from({ length: 6 }, (_, i) => `${n1(Math.sin((i * TAU) / 6) * r * q)} ${n1(-Math.cos((i * TAU) / 6) * r * q)}`).join("L")}Z`;
  return (
    arm +
    shape(hex(0.3), `url(#${id}-lit)`, `stroke="#fff" stroke-width="1.6"`) +
    shape(
      `M0 0L0 ${-r * 0.3}L${r * 0.26} ${-r * 0.15}L${r * 0.26} ${r * 0.15}Z`,
      "#6fb6ee",
      `opacity=".6"`,
    )
  );
};
const iceFrame: FrameOf = (id, h, r, guests) => {
  const defs = `<defs>${paint(`${id}-lit`, DOWN, [0, "#ffffff"], [0.55, "#c9ecff"], [1, "#8ccdf5"])}${paint(`${id}-shade`, DOWN, [0, "#bfe6ff"], [0.5, "#6db7ee"], [1, "#3f83cf"])}${paint(`${id}-far`, DOWN, [0, "#d7f0ff", 0.92], [1, "#6aa8e2", 0.92])}${paint(`${id}-deep`, DOWN, [0, "#8cc6f2", 0.92], [1, "#2f66b4", 0.92])}${paint(`${id}-rim`, ACROSS, [0, "#ffffff"], [0.3, "#9ed8fb"], [0.5, "#f2fbff"], [0.72, "#79bff0"], [1, "#ffffff"])}</defs>`;
  const drips = `${paint(`${id}-ice`, DOWN, [0, "#ffffff"], [1, "#c4e8ff"])}${paint(`${id}-drip`, DOWN, [0, "#8ccdf5"], [1, "#5a9fe0"])}`;
  const corner = (m: number): [number, number, number, number?][] => [
    [-66 * m, 62, 15],
    [64 * m, 54, 14],
    [-40 * m, 84, 17],
    [38 * m, 70, 16],
    [-16 * m, 104, 20],
    [14 * m, 80, 18],
    [-52 * m, 46, 13, 4 * m],
    [2 * m, 56, 15, 3 * m],
    [30 * m, 42, 12, -3 * m],
  ];
  const foot = (m: number): [number, number, number, number?][] => [
    [-70 * m, 50, 14],
    [58 * m, 66, 15],
    [-34 * m, 60, 16],
    [30 * m, 74, 17],
    [-4 * m, 82, 19],
    [48 * m, 42, 12, 4 * m],
    [12 * m, 46, 13],
  ];
  const back =
    defs +
    `<defs>${drips}</defs>` +
    // The crown behind the middle of the top edge.
    cluster(
      id,
      310,
      12,
      0,
      [
        [-74, 118, 16],
        [74, 118, 16],
        [-60, 96, 17],
        [60, 96, 17],
        [-42, 88, 18],
        [42, 88, 18],
        [-24, 92, 19],
        [24, 92, 19],
        [0, 104, 22],
      ],
      4,
    ) +
    cluster(id, 14, 16, -45, corner(1), 4) +
    cluster(id, W - 14, 16, 45, corner(-1), 4) +
    cluster(id, 14, h - 14, -135, foot(-1), 3) +
    cluster(id, W - 14, h - 14, 135, foot(1), 3) +
    cluster(
      id,
      4,
      h * 0.52,
      -90,
      [
        [-26, 34, 11, 8],
        [24, 38, 12, -6],
        [0, 50, 14],
      ],
      2,
    ) +
    cluster(
      id,
      W - 4,
      h * 0.52,
      90,
      [
        [-24, 38, 12, 6],
        [26, 34, 11, -8],
        [0, 50, 14],
      ],
      2,
    ) +
    // Icicles below.
    times(15, (i) => {
      const x = 96 + i * 30.6;
      const long = [22, 34, 16, 44, 26, 18, 38, 56, 38, 18, 26, 44, 16, 34, 22][
        i
      ];
      const half = 4 + long * 0.13;
      return at(
        x,
        h,
        1,
        shape(
          `M${-half} -4Q${-half * 0.5} ${long * 0.5} 0 ${long}L1.500 -4Z`,
          `url(#${id}-ice)`,
        ) +
          shape(
            `M1.500 -4L0 ${long}Q${half * 0.5} ${long * 0.5} ${half} -4Z`,
            `url(#${id}-drip)`,
          ),
      );
    });
  const front =
    stroke(edge(h, r, 1), "#2f6fb8", 9, `opacity=".45"`) +
    stroke(edge(h, r, 1), `url(#${id}-rim)`, 6.5) +
    stroke(edge(h, r, -7), "#ffffff", 1.6, `opacity=".75"`) +
    // Small ones over the corners, so that the card sits in the ice.
    cluster(id, 6, 9, -45, [
      [-58, 34, 11, 3],
      [54, 32, 11, -3],
      [-22, 40, 13],
      [24, 30, 12],
    ]) +
    cluster(id, W - 6, 9, 45, [
      [-54, 32, 11, 3],
      [58, 34, 11, -3],
      [22, 40, 13],
      [-24, 30, 12],
    ]) +
    cluster(id, 7, h - 7, -135, [
      [-50, 28, 10, 3],
      [52, 32, 11, -3],
      [2, 34, 13],
    ]) +
    cluster(id, W - 7, h - 7, 135, [
      [-52, 32, 11, 3],
      [50, 28, 10, -3],
      [-2, 34, 13],
    ]) +
    cluster(id, 310, 4, 0, [
      [-82, 62, 12, -12],
      [82, 62, 12, 12],
      [-58, 44, 13, -8],
      [58, 44, 13, 8],
    ]) +
    at(310, -4, 1, jewel(id, guests ? 41 : 44), guests ? 30 : 0);
  return {
    back,
    front,
    glints: [
      [310, -98, 26],
      [-50, -46, 22],
      [672, -44, 24],
      [310, -4, 20],
      [-34, h * 0.52, 15],
      [656, h * 0.5, 15],
      [44, h + 36, 18],
      [584, h + 34, 17],
      [180, -22, 13],
      [446, -20, 14],
    ],
  };
};

/* ---------- 2: the grand fireworks over the lake ---------- */

/** One star of a shell: where it is at `t`, 0 at the burst and 1 when it goes out. */
type Flight = (t: number) => [x: number, y: number];
/** The stars of a shell seen from the ground: they fly out over a ball, slow down in the air
    and sink, as they do in the scene itself (grandFireworksShells.js). */
const flights = (
  x: number,
  y: number,
  r: number,
  n: number,
  seed: number,
  sink: number,
): Flight[] => {
  const d = dice(seed);
  return Array.from({ length: n }, (_, i) => {
    const deep = 1 - (2 * (i + 0.5)) / n;
    const out = Math.sqrt(1 - deep * deep) * r * d(0.93, 1.05);
    const turn = i * 2.39996 + d(-0.09, 0.09);
    const low = sink * d(0.82, 1.14);
    return (t) => {
      const far = (1 - Math.exp(-3 * t)) / 0.9502;
      return [
        x + Math.cos(turn) * out * far,
        y + Math.sin(turn) * out * far + low * t * t,
      ];
    };
  });
};
/** The trail of a star from `a` to `b`, as wide as `wide` says along it. */
const trail = (
  f: Flight,
  a: number,
  b: number,
  wide: (q: number) => number,
) => {
  const left: string[] = [];
  const right: string[] = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const q = i / steps;
    // The path bends most just after the burst, so it is measured closer there.
    const t = a + (b - a) * q ** 1.7;
    const [x, y] = f(t);
    const [u, v] = f(t + 0.01);
    const long = Math.hypot(u - x, v - y) || 1;
    const w = wide(q) / 2;
    const ox = (-(v - y) / long) * w;
    const oy = ((u - x) / long) * w;
    left.push(`${(x + ox).toFixed(2)} ${(y + oy).toFixed(2)}`);
    right.unshift(`${(x - ox).toFixed(2)} ${(y - oy).toFixed(2)}`);
  }
  return `M${left.join("L")}L${right.join("L")}Z`;
};
/** Light that spreads from the burst: the paint is by the distance from it. */
const light = (
  id: string,
  x: number,
  y: number,
  r: number,
  ...stops: [number, string, number?][]
) =>
  `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}">${stops
    .map(
      ([o, c, a = 1]) =>
        `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`,
    )
    .join("")}</radialGradient>`;
const disc = (x: number, y: number, r: number, colour: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${colour}"/>`;
const grains = (d: string, colour: string, w: number, a: number) =>
  `<path d="${d}" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" opacity="${a}" fill="none"/>`;

/** A golden willow: long strands that sink a great way and crumble into glitter. */
const willow = (
  id: string,
  x: number,
  y: number,
  r: number,
  n: number,
  seed: number,
  sink: number,
) => {
  const d = dice(seed + 1);
  const all = flights(x, y, r, n, seed, sink);
  const reach = Math.hypot(r, sink) * 1.04;
  let fine = "";
  let bright = "";
  all.forEach((f) =>
    times(15, () => {
      const t = 1.1 - d() ** 1.5 * 0.72;
      const [u, v] = f(t);
      const p = `M${n1(u + d(-2.4, 2.4) * t)} ${n1(v + d(-2, 5) * t)}h.01`;
      if (d() < 0.24) bright += p;
      else fine += p;
      return "";
    }),
  );
  return (
    `<defs>${light(`${id}-n`, x, y, reach * 1.05, [0, "#0a1030", 0.62], [0.55, "#0a1030", 0.34], [1, "#0a1030", 0])}` +
    light(
      `${id}-g`,
      x,
      y,
      reach,
      [0, "#fffdf2"],
      [0.16, "#ffeeb4"],
      [0.42, "#ffcf62"],
      [0.72, "#f0992c", 0.85],
      [1, "#c9691a", 0],
    ) +
    light(
      `${id}-h`,
      x,
      y,
      r * 0.62,
      [0, "#fff"],
      [0.1, "#fff6d2", 0.95],
      [0.34, "#ffc95a", 0.38],
      [1, "#ff9d2e", 0],
    ) +
    `</defs>` +
    disc(x, y, n1(reach * 1.05), `url(#${id}-n)`) +
    shape(
      all
        .map((f) => trail(f, 0.03, 1, (q) => 0.5 + 1.35 * Math.sin(q * 2.6)))
        .join(""),
      `url(#${id}-g)`,
    ) +
    grains(fine, "#ffc65c", 1.5, 0.8) +
    grains(bright, "#fff5cf", 2.1, 0.95) +
    disc(x, y, n1(r * 0.62), `url(#${id}-h)`)
  );
};
/** A round shell in colour: short comets with a white head, and a heart of gold. */
const peony = (
  id: string,
  x: number,
  y: number,
  r: number,
  n: number,
  seed: number,
  [deep, clear]: [string, string],
) => {
  const outer = flights(x, y, r, n, seed, r * 0.16);
  const heart = flights(
    x,
    y,
    r * 0.42,
    Math.round(n * 0.4),
    seed + 5,
    r * 0.05,
  );
  const heads = (all: Flight[]) =>
    all.map((f) => `M${f(1).map(n1).join(" ")}h.01`).join("");
  return (
    `<defs>${light(`${id}-n`, x, y, r * 1.3, [0, "#0a1030", 0.6], [0.6, "#0a1030", 0.36], [1, "#0a1030", 0])}` +
    light(
      `${id}-g`,
      x,
      y,
      r * 1.1,
      [0, deep, 0],
      [0.3, deep, 0.5],
      [0.72, clear],
      [1, "#ffffff"],
    ) +
    light(
      `${id}-h`,
      x,
      y,
      r * 0.6,
      [0, "#fff"],
      [0.14, "#fff0c0", 0.9],
      [0.42, clear, 0.3],
      [1, deep, 0],
    ) +
    `</defs>` +
    disc(x, y, n1(r * 1.3), `url(#${id}-n)`) +
    shape(
      outer.map((f) => trail(f, 0.2, 1, (q) => 0.3 + 2.3 * q)).join(""),
      `url(#${id}-g)`,
    ) +
    shape(
      heart.map((f) => trail(f, 0.2, 1, (q) => 0.3 + 1.5 * q)).join(""),
      "#ffd98a",
      `opacity=".9"`,
    ) +
    grains(heads(outer), "#ffffff", 2.6, 0.95) +
    grains(heads(heart), "#fff6d8", 1.9, 0.95) +
    disc(x, y, n1(r * 0.6), `url(#${id}-h)`)
  );
};

/** A shell on the card itself, in white. */
const pale = (
  x: number,
  y: number,
  r: number,
  n: number,
  seed: number,
  a: number,
  sink = r * 0.16,
  from = 0.24,
) => {
  const all = flights(x, y, r, n, seed, sink);
  return (
    `<g opacity="${a}">` +
    fill(
      all.map((f) => trail(f, from, 1, (q) => 0.5 + 2.6 * q)).join(""),
      LIGHT,
    ) +
    all.map((f) => circle(...f(1.04), 1.9, FULL)).join("") +
    `</g>`
  );
};
/** The far shore and the light of the shells on the water. */
const lake = (seed: number, under: number) => {
  const d = dice(seed);
  return (
    beam("M0 268H620V314H0Z", 0.14) +
    quiet(
      fill(
        "M0 268V240L26 224L44 238L70 214L100 240L122 230L150 252L186 246L226 268ZM620 268V232L596 212L570 236L548 222L516 248L490 240L452 258L420 268Z",
        DIM,
      ),
      line("M0 268H620", MID, 1.6),
      times(30, () => {
        const v = d();
        const x = under + (d() + d() - 1) * (60 + v * 150);
        const long = d(5, 20) * (0.5 + v);
        return line(
          `M${n1(x - long)} ${n1(274 + v * 36)}H${n1(x + long)}`,
          d() < 0.4 ? HIGH : SOFT,
          1.8,
        );
      }),
    )
  );
};
const fireFaces: Pair = [
  pale(46, 52, 80, 84, 3, 0.46) +
    pale(582, 176, 50, 54, 8, 0.4) +
    pale(316, 128, 190, 110, 12, 0.1) +
    lake(5, 90),
  pale(580, 26, 84, 84, 21, 0.46, 104, 0.1) +
    pale(38, 176, 50, 54, 27, 0.4) +
    pale(304, 128, 190, 110, 31, 0.1) +
    lake(9, 530),
];

/** A thin gold edge with two small shells on it: a willow at one corner and a round one at
    the corner across. The sky behind is full of fireworks already, so the frame stays quiet. */
const fireFrame: FrameOf = (id, h, r, guests) => {
  const ruby: [string, string] = ["#d8335f", "#ff9fb4"];
  const ice: [string, string] = ["#2f7fe0", "#a6e2ff"];
  const back =
    willow(`${id}-w`, 10, 2, 66, 84, 11, 62) +
    peony(`${id}-p`, W - 8, h - 8, 42, 72, 31, guests ? ruby : ice);
  const front =
    `<defs>${light(`${id}-rim`, 10, 2, 690, [0, "#ffffff"], [0.12, "#fff3c4"], [0.4, "#eebc58"], [0.75, "#c98a2e"], [1, "#ffe3a0"])}</defs>` +
    stroke(edge(h, r, 1), "#3d2006", 5, `opacity=".55"`) +
    stroke(edge(h, r, 1), `url(#${id}-rim)`, 3.4);
  const frame: Frame = {
    back,
    front,
    glints: [
      [10, 2, 22],
      [W - 8, h - 8, 16],
      [-34, -44, 10],
    ],
  };
  return guests ? turned(frame) : frame;
};

/* ---------- 3: the whale of stars ---------- */

const linked = (stars: [number, number, number][], links: [number, number][]) =>
  line(
    links
      .map(
        ([a, b]) =>
          `M${stars[a][0]} ${stars[a][1]}L${stars[b][0]} ${stars[b][1]}`,
      )
      .join(""),
    SOFT,
    1.8,
  ) +
  stars
    .map(([x, y, r]) =>
      r > 6 ? spark(x, y, r * 1.5, FULL) : circle(x, y, r, FULL),
    )
    .join("");
const starDust = (
  seed: number,
  n: number,
  at: (d: (a?: number, b?: number) => number) => [number, number],
) => {
  const d = dice(seed);
  return times(n, () => circle(...at(d), d(0.8, 2.6), d() < 0.3 ? FULL : MID));
};
const cloudBank = (y: number, a: number, seed: number) => {
  const d = dice(seed);
  let x = -20;
  let p = `M-20 330V${y}`;
  while (x < 640) {
    const w = d(46, 88);
    p += `A${n1(w * 0.54)} ${n1(w * d(0.34, 0.48))} 0 0 1 ${n1(x + w)} ${n1(y + d(-7, 7))}`;
    x += w;
  }
  return fill(`${p}V330Z`, a);
};
/** The Milky Way crosses the card behind the number. */
const milky =
  beam("M-40 236L420 -30H600L60 330H-40Z", 0.07) +
  beam("M-20 250L470 -20H560L20 320Z", 0.06) +
  `<g opacity=".5">${starDust(19, 120, (d) => {
    const t = d();
    const off = (d() + d() + d() - 1.5) * 74;
    return [n1(20 + t * 520 + off * 0.5), n1(270 - t * 280 + off)];
  })}</g>`;
const skyFaces: Pair = [
  milky +
    quiet(
      // A whale among the constellations, down the left side and along the top.
      linked(
        [
          [24, 66, 7],
          [58, 96, 4],
          [36, 142, 4],
          [74, 170, 6],
          [30, 208, 4],
          [66, 236, 4],
        ],
        [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 4],
          [4, 5],
          [1, 3],
        ],
      ),
      linked(
        [
          [404, 30, 4],
          [450, 20, 4],
          [492, 42, 7],
          [540, 28, 4],
          [586, 58, 4],
          [562, 100, 6],
          [600, 142, 4],
        ],
        [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 4],
          [4, 5],
          [5, 6],
        ],
      ),
      starDust(41, 26, (d) => [d(530, 612), d(60, 240)]),
    ) +
    quiet(
      cloudBank(270, DIM, 5),
      cloudBank(288, MID, 23),
      cloudBank(303, HIGH, 57),
    ),
  mirrored(milky) +
    quiet(
      // The dipper and the northern crown.
      linked(
        [
          [596, 62, 4],
          [560, 84, 4],
          [574, 122, 7],
          [546, 154, 4],
          [590, 188, 6],
          [604, 226, 4],
        ],
        [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 4],
          [4, 5],
          [2, 4],
        ],
      ),
      linked(
        [
          [34, 106, 4],
          [22, 66, 4],
          [54, 34, 7],
          [106, 22, 4],
          [156, 34, 4],
          [196, 24, 6],
        ],
        [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 4],
          [4, 5],
        ],
      ),
      starDust(43, 26, (d) => [d(8, 90), d(120, 240)]),
    ) +
    quiet(
      cloudBank(270, DIM, 11),
      cloudBank(288, MID, 37),
      cloudBank(303, HIGH, 71),
    ),
];

const puffs = (list: [number, number, number][]) =>
  `M${list.map(([x, y, r]) => `${n1(x - r)} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`).join("M")}`;
/** A cloud with a lit top. Its puffs share one light, so they read as one. */
const cloud = (id: string, list: [number, number, number][], far = false) => {
  const top = Math.min(...list.map(([, y, r]) => y - r));
  const foot = Math.max(...list.map(([, y, r]) => y + r));
  const key = `${id}-c${Math.round(top)}-${list.length}`;
  const span = `gradientUnits="userSpaceOnUse" x1="0" y1="${top}" x2="0" y2="${foot}"`;
  const lights = list
    .map(
      ([x, y, r]) =>
        `M${n1(x - r * 0.72)} ${n1(y - r * 0.48)}A${n1(r * 0.86)} ${n1(r * 0.86)} 0 0 1 ${n1(x + r * 0.3)} ${n1(y - r * 0.8)}`,
    )
    .join("");
  return (
    `<defs>${
      far
        ? paint(key, span, [0, "#c3d0ff"], [1, "#6275cf"])
        : paint(key, span, [0, "#ffffff"], [0.5, "#dfe8ff"], [1, "#93a7ee"])
    }</defs>` +
    shape(puffs(list), `url(#${key})`) +
    (far ? "" : stroke(lights, "#ffffff", 3, `opacity=".9"`))
  );
};
const calf = (id: string) => {
  const body =
    "M-80 6C-76 -20 -46 -38 -8 -36C30 -34 56 -22 82 -16C92 -20 98 -34 118 -42C120 -28 112 -18 102 -11C114 -8 124 2 126 16C110 14 96 6 84 -3C58 14 24 30 -16 30C-50 30 -76 24 -80 6Z";
  return (
    shape("M-14 -36C-8 -50 4 -52 14 -46C6 -44 6 -38 10 -34Z", "#5b7bea") +
    shape(body, `url(#${id}-whale)`) +
    shape(
      "M-80 6C-54 12 -20 10 12 16C2 26 -8 30 -16 30C-50 30 -76 24 -80 6Z",
      "#eaf7ff",
      `opacity=".92"`,
    ) +
    stroke(
      "M-66 14Q-44 20 -20 18M-62 20Q-42 26 -22 24M-54 26Q-40 29 -26 28",
      "#8fb9f0",
      1.6,
    ) +
    shape("M-22 14C-24 34 -8 54 16 58C14 38 8 22 -2 12Z", "#6f95f2") +
    stroke("M-17 20C-14 34 -4 46 9 52", "#dff2ff", 1.4, `opacity=".8"`) +
    `<circle cx="-50" cy="1" r="4.4" fill="#17255c"/><circle cx="-51.400" cy="-.6" r="1.500" fill="#fff"/>` +
    stroke("M-76 8Q-62 14 -52 10", "#3d58b8", 1.8) +
    stroke(
      "M-76 -4C-66 -22 -40 -34 -8 -33C26 -31 54 -20 80 -13",
      "#ffffff",
      2.2,
      `opacity=".7"`,
    ) +
    // The stars it is made of.
    stroke(
      "M-30 -20h.01M-8 -26h.01M12 -14h.01M34 -20h.01M52 -8h.01M-2 -8h.01M28 -2h.01M70 -11h.01",
      "#ffffff",
      4,
    ) +
    stroke(
      "M-30 -20L-8 -26L12 -14L34 -20L52 -8M12 -14L-2 -8M34 -20L28 -2",
      "#ffffff",
      1,
      `opacity=".65"`,
    )
  );
};
const fish = (x: number, y: number, s: number, turn: number, colour: string) =>
  at(
    x,
    y,
    s,
    shape("M-13 0C-8 -7 4 -7 10 0L18 -6V6L10 0C4 7 -8 7 -13 0Z", colour) +
      `<circle cx="-7" cy="-1.400" r="1.500" fill="#20306e"/>`,
    turn,
  );
const skyFrame: FrameOf = (id, h, r, guests) => {
  const defs = `<defs>${paint(`${id}-rim`, ACROSS, [0, "#ffffff"], [0.22, "#8fd6ff"], [0.48, "#a792ff"], [0.7, "#e6f4ff"], [1, "#6d8bff"])}${paint(`${id}-whale`, DOWN, [0, "#4c66e0"], [0.5, "#6fa4fb"], [1, "#b9ecff"])}${paint(`${id}-moon`, ACROSS, [0, "#ffffff"], [0.5, "#fff1c2"], [1, "#e9c981"])}<radialGradient id="${id}-shine"><stop offset=".45" stop-color="#fff3c8" stop-opacity=".36"/><stop offset="1" stop-color="#fff3c8" stop-opacity="0"/></radialGradient></defs>`;
  // The path of star dust round the card, all of it outside the card.
  const cx = 310;
  const cy = h * 0.53;
  const orbit = (t: number): [number, number] => {
    const lean = -0.1;
    const X = Math.cos(t) * 408;
    const Y = Math.sin(t) * (h * 0.62);
    return [
      cx + X * Math.cos(lean) - Y * Math.sin(lean),
      cy + X * Math.sin(lean) + Y * Math.cos(lean),
    ];
  };
  const trail = (seed: number, n: number, from: number, to: number) => {
    const d = dice(seed);
    const bins: Record<string, string> = {};
    for (let i = 0; i < n; i++) {
      const u = d();
      const [x, y] = orbit(from + (to - from) * u);
      const wide = (d() + d() + d() - 1.5) * 30;
      const key = `${["#ffffff", "#a9dcff", "#c4b2ff", "#ffe9b0"][Math.floor(d(0, 4))]} ${[1.6, 2.4, 3.4, 4.6][Math.floor(d() ** 2 * 4)]}`;
      bins[key] =
        (bins[key] ?? "") + `M${n1(x + wide * 0.4)} ${n1(y + wide)}h.01`;
    }
    const line = `M${Array.from({ length: 97 }, (_, i) =>
      orbit(from + ((to - from) * i) / 96)
        .map(n1)
        .join(" "),
    ).join("L")}`;
    return (
      stroke(line, "#8fc4ff", 15, `opacity=".16"`) +
      stroke(line, "#e4f3ff", 2.2, `opacity=".6"`) +
      Object.entries(bins)
        .map(([k, p]) => stroke(p, k.split(" ")[0], +k.split(" ")[1]))
        .join("")
    );
  };
  const back =
    defs +
    trail(3, 420, 0, TAU) +
    cloud(
      id,
      [
        [-26, h - 8, 30],
        [14, h + 12, 34],
        [72, h + 20, 28],
        [128, h + 18, 22],
        [560, h + 14, 36],
        [614, h - 4, 42],
        [656, h + 10, 28],
        [500, h + 20, 24],
      ],
      true,
    ) +
    fish(-46, 64, 1.15, 62, "#9fe0ff") +
    fish(-64, 104, 0.9, 74, "#c9b8ff") +
    fish(-38, 128, 0.8, 80, "#ffffff");
  const moon = 60;
  const front =
    stroke(edge(h, r, 1), "#1b2c7a", 9, `opacity=".45"`) +
    stroke(edge(h, r, 1), `url(#${id}-rim)`, 6) +
    stroke(
      edge(h, r, -7),
      "#ffffff",
      1.5,
      `stroke-dasharray="1 9" opacity=".95"`,
    ) +
    // The moon hangs on the corner, with stars on threads.
    at(
      14,
      6,
      1,
      `<circle r="${moon * 1.7}" fill="url(#${id}-shine)"/>` +
        shape(
          `M${n1(moon * 0.3)} ${n1(-moon * 0.88)}A${moon * 0.93} ${moon * 0.93} 0 1 0 ${n1(moon * 0.82)} ${n1(moon * 0.44)}A${n1(moon * 0.74)} ${n1(moon * 0.74)} 0 1 1 ${n1(moon * 0.3)} ${n1(-moon * 0.88)}Z`,
          `url(#${id}-moon)`,
        ) +
        `<circle cx="-38" cy="6" r="5" fill="#d9b468" opacity=".45"/><circle cx="-26" cy="30" r="3.600" fill="#d9b468" opacity=".45"/><circle cx="-30" cy="-20" r="3" fill="#d9b468" opacity=".4"/>`,
      -8,
    ) +
    stroke("M20 -46V-22", "#eaf4ff", 1.6) +
    at(20, -10, 1, starShape(13, "#ffffff")) +
    // The calf comes up out of the clouds at the foot.
    at(612, h - 14, 0.94, calf(id), 33) +
    cloud(id, [
      [498, h + 24, 15],
      [526, h + 18, 21],
      [566, h + 22, 26],
      [610, h + 26, 25],
      [652, h + 18, 29],
      [688, h + 26, 18],
    ]) +
    cloud(id, [
      [-36, h + 14, 22],
      [-2, h + 6, 28],
      [40, h + 16, 24],
      [80, h + 20, 17],
      [112, h + 24, 11],
    ]);
  const frame: Frame = {
    back,
    front,
    glints: [
      [20, -10, 20],
      [-20, -34, 15],
      [616, 6, 26],
      [310, orbit(Math.PI * 1.5)[1], 20],
      [470, -58, 16],
      [698, 84, 18],
      [-84, h * 0.6, 17],
      [230, h + 34, 17],
      [380, h + 34, 14],
      [690, h * 0.5, 15],
    ],
  };
  return guests ? turned(frame) : frame;
};
const starShape = (r: number, colour: string) =>
  shape(
    `M${Array.from({ length: 10 }, (_, i) => {
      const t = ((i * 36 - 90) * Math.PI) / 180;
      const R = i % 2 ? r * 0.45 : r;
      return `${n1(Math.cos(t) * R)} ${n1(Math.sin(t) * R)}`;
    }).join("L")}Z`,
    colour,
  );

/** By the scene of the prize: the face as an SVG for each group, and the frame round it. */
export const SPECIAL_CARDS: Record<string, { faces: Pair; frame: FrameOf }> = {
  lumiGrand: { faces: iceFaces, frame: iceFrame },
  grandFireworks: { faces: fireFaces, frame: fireFrame },
  starWhale: { faces: skyFaces, frame: skyFrame },
};
export const specialFace = (drawn: string) => picture(drawn, 0.92);
