/* What the cards of the special prizes are drawn with. Such a card is a dark capsule with a
   ring in the band colour, and a little friend out of its scene beside it. Everything is
   drawn round 0, 0, the middle of the number, 620 units to the width of the number's box.
   Unlike the other cards' pictures (kit.ts) these have colours of their own. */
import { at, dice, n1 } from "./kit";

export const TAU = Math.PI * 2;

/** The band colour as light: the ring and the number on the dark plate. */
export interface Ink {
  hi: string;
  main: string;
  deep: string;
}
export interface Frame {
  /** Behind the plate, and over its edge. */
  back: string;
  front: string;
  /** Glints that come and go: x, y, size. */
  glints: [number, number, number][];
}
export interface SpecialArt {
  /** The plate and its ring. id: for the paints in it. */
  plate: (id: string, ink: Ink) => string;
  frame: (id: string) => Frame;
}

/* ---------- paints and shapes ---------- */

/** A paint that runs across a shape from one colour to the next. */
export const paint = (
  id: string,
  across: string,
  ...stops: [number, string][]
) =>
  `<linearGradient id="${id}" ${across}>${stops
    .map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`)
    .join("")}</linearGradient>`;
export const DOWN = `x1="0" y1="0" x2="0" y2="1"`;
export const ACROSS = `x1="0" y1="0" x2="1" y2="1"`;
/** A light that is strongest in its middle. */
export const shine = (id: string, colour: string, a: number, mid: number) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${colour}" stop-opacity="${a}"/><stop offset=".5" stop-color="${colour}" stop-opacity="${mid}"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient>`;

export const shape = (d: string, colour: string, more = "") =>
  `<path d="${d}" fill="${colour}" ${more}/>`;
export const stroke = (d: string, colour: string, w: number, more = "") =>
  `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
export const blob = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  colour: string,
  more = "",
) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${colour}" ${more}/>`;
export const eye = (x: number, y: number, r: number) =>
  blob(x, y, r, n1(r * 1.12), "#1d2148") +
  blob(x - r * 0.3, y - r * 0.42, r * 0.4, r * 0.4, "#fff") +
  blob(x + r * 0.34, y + r * 0.4, r * 0.2, r * 0.2, "#fff");
export const starShape = (r: number, colour: string) =>
  shape(
    `M${Array.from({ length: 10 }, (_, i) => {
      const t = ((i * 36 - 90) * Math.PI) / 180;
      const R = i % 2 ? r * 0.45 : r;
      return `${n1(Math.cos(t) * R)} ${n1(Math.sin(t) * R)}`;
    }).join("L")}Z`,
    colour,
  );
export const glint = (x: number, y: number, r: number) =>
  shape(
    `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`,
    "#ffffff",
  );
/** A soft shadow under what stands in front. The filter is the one shadowOf makes. */
export const shadowOf = (id: string) =>
  `<filter id="${id}-lift" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="3.5" flood-color="#0a1c5a" flood-opacity=".6"/></filter>`;
export const lifted = (id: string, g: string) =>
  `<g filter="url(#${id}-lift)">${g}</g>`;

/* ---------- snow, clouds and dust round the card ---------- */

export type Puff = [number, number, number];
/** Heaps of snow, or clouds. Their puffs share one light, so they read as one. */
export const heap = (id: string, list: Puff[], tones: string[], lit = 0) => {
  const top = Math.min(...list.map(([, y, r]) => y - r));
  const foot = Math.max(...list.map(([, y, r]) => y + r));
  const puffs = `M${list.map(([x, y, r]) => `${n1(x - r)} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`).join("M")}`;
  const lights = list
    .map(
      ([x, y, r]) =>
        `M${n1(x - r * 0.72)} ${n1(y - r * 0.48)}A${n1(r * 0.86)} ${n1(r * 0.86)} 0 0 1 ${n1(x + r * 0.3)} ${n1(y - r * 0.8)}`,
    )
    .join("");
  return (
    `<defs>${paint(id, `gradientUnits="userSpaceOnUse" x1="0" y1="${top}" x2="0" y2="${foot}"`, ...tones.map((c, i): [number, string] => [i / (tones.length - 1), c]))}</defs>` +
    shape(puffs, `url(#${id})`) +
    (lit ? stroke(lights, "#ffffff", lit, `opacity=".9"`) : "")
  );
};
/** Where they lie: under the friend, at the other end, and behind the plate. */
export const NEAR: Puff[] = [
  [146, 116, 11],
  [168, 111, 16],
  [199, 114, 20],
  [233, 117, 19],
  [265, 111, 22],
  [292, 117, 14],
];
export const OTHER: Puff[] = [
  [-256, 106, 16],
  [-230, 99, 21],
  [-198, 107, 18],
  [-168, 111, 13],
  [-145, 114, 8],
];
export const FAR: Puff[] = [
  [-236, 92, 22],
  [-204, 108, 26],
  [-160, 114, 20],
  [-118, 112, 15],
  [150, 110, 18],
  [196, 110, 27],
  [238, 96, 31],
  [270, 108, 21],
];

/** The path round the card, seen a little from above. */
const orbit = (t: number): [number, number] => {
  const lean = -0.1;
  const X = Math.cos(t) * 326;
  const Y = Math.sin(t) * 142;
  return [
    X * Math.cos(lean) - Y * Math.sin(lean),
    6 + X * Math.sin(lean) + Y * Math.cos(lean),
  ];
};
/** Dust along that path. */
export const dust = (colours: string[], light: string) => {
  const d = dice(3);
  let out = "";
  for (let i = 0; i < 240; i++) {
    const [x, y] = orbit(d() * TAU);
    const wide = (d() + d() + d() - 1.5) * 20;
    out += stroke(
      `M${n1(x + wide * 0.4)} ${n1(y + wide)}h.01`,
      colours[Math.floor(d(0, colours.length))],
      [1.4, 2, 2.8, 4][Math.floor(d() ** 2 * 4)],
    );
  }
  const path = `M${Array.from({ length: 97 }, (_, i) =>
    orbit((TAU * i) / 96)
      .map(n1)
      .join(" "),
  ).join("L")}`;
  return (
    stroke(path, light, 12, `opacity=".16"`) +
    stroke(path, "#eef5ff", 2, `opacity=".58"`) +
    out
  );
};

/* ---------- the plate ---------- */

/** Half the plate's height, and half the straight part of its length. */
const R = 111;
const STRAIGHT = 139;
const RING = 15;
const RIM = 9.5;
/** The plate with its ring and rim, in parts of the width of the number's box, for the
    steps that form it (plateOf in drawShow/scenes/revealKit.js). */
export const PLATE = {
  w: ((STRAIGHT + R + RIM + 2) * 2) / 620,
  h: ((R + RIM + 2) * 2) / 620,
};
/** The plate's outline, `grow` larger. */
const capsule = (grow: number) => {
  const r = R + grow;
  return `M${-STRAIGHT} ${-r}H${STRAIGHT}A${r} ${r} 0 0 1 ${STRAIGHT} ${r}H${-STRAIGHT}A${r} ${r} 0 0 1 ${-STRAIGHT} ${-r}Z`;
};
/** The dark plate with a picture inside, the ring in the band colour and a thin rim. */
export const plate = (
  id: string,
  ink: Ink,
  {
    night,
    under,
    rim,
    inside,
  }: {
    /** The plate from top to foot, and what shows beyond the ring. */
    night: [string, string];
    under: string;
    rim: string[];
    inside: string;
  },
) =>
  `<defs>${paint(`${id}-band`, DOWN, [0, ink.hi], [0.42, ink.main], [1, ink.deep])}` +
  paint(
    `${id}-rim`,
    ACROSS,
    [0, "#ffffff"],
    [0.23, rim[0]],
    [0.49, rim[1]],
    [0.71, "#eef6ff"],
    [1, rim[2]],
  ) +
  paint(`${id}-night`, DOWN, [0, night[0]], [1, night[1]]) +
  `<clipPath id="${id}-in"><path d="${capsule(-6)}"/></clipPath>` +
  `<filter id="${id}-sh" x="-30%" y="-40%" width="160%" height="190%"><feDropShadow dx="0" dy="7" stdDeviation="8" flood-color="#030a26" flood-opacity=".5"/></filter></defs>` +
  `<g filter="url(#${id}-sh)">${shape(capsule(8), under)}</g>` +
  shape(capsule(0), `url(#${id}-night)`) +
  `<g clip-path="url(#${id}-in)">${inside}</g>` +
  stroke(capsule(RIM), `url(#${id}-rim)`, 4) +
  stroke(capsule(0), `url(#${id}-band)`, RING) +
  stroke(capsule(-14), "#ffffff", 1.5, `stroke-dasharray="1 8" opacity=".78"`);

/** Someone at the right end of the card, up to the chest in the snow. */
export const standing = (id: string, who: string) =>
  `<g clip-path="url(#${id}-up)">${lifted(id, who)}</g>`;
export const standingRoom = (id: string) =>
  `<clipPath id="${id}-up"><path d="M100 -60H330V114H100Z"/></clipPath>`;
export { at, n1 };
