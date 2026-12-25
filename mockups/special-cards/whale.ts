/* The dark whale card (W8) with the moon, orbit, clouds and calf of the present frame round
   it. A mock-up: the drawings are copied from src/cardArt/special.ts, the app does not use it. */
import { at, dice, n1 } from "../../src/cardArt/kit";

export const TAU = Math.PI * 2;
/** A paint that runs across a shape from one colour to the next. */
export const paint = (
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
export const DOWN = `x1="0" y1="0" x2="0" y2="1"`;
export const ACROSS = `x1="0" y1="0" x2="1" y2="1"`;
export const shape = (d: string, colour: string, more = "") =>
  `<path d="${d}" fill="${colour}" ${more}/>`;
export const stroke = (d: string, colour: string, w: number, more = "") =>
  `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
/** The card's outline, `grow` larger. */
export const puffs = (list: [number, number, number][]) =>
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
export const starShape = (r: number, colour: string) =>
  shape(
    `M${Array.from({ length: 10 }, (_, i) => {
      const t = ((i * 36 - 90) * Math.PI) / 180;
      const R = i % 2 ? r * 0.45 : r;
      return `${n1(Math.cos(t) * R)} ${n1(Math.sin(t) * R)}`;
    }).join("L")}Z`,
    colour,
  );

export interface Band {
  hi: string;
  main: string;
  deep: string;
}
/** The capsule, `grow` units outside the plate's edge. */
export const capsule = (grow: number) => {
  const r = 111 + grow;
  return `M-139 ${-r}H139A${r} ${r} 0 0 1 139 ${r}H-139A${r} ${r} 0 0 1 -139 ${-r}Z`;
};
export const glint = (x: number, y: number, r: number) =>
  shape(
    `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`,
    "#ffffff",
  );
const linked = (stars: [number, number][]) =>
  stroke(
    `M${stars.map((p) => p.join(" ")).join("L")}`,
    "#cfe0ff",
    1.8,
    `opacity=".65"`,
  ) + stars.map(([x, y], i) => glint(x, y, i % 3 ? 7 : 12)).join("");

export const orbit = (t: number): [number, number] => {
  const lean = -0.1;
  const X = Math.cos(t) * 326;
  const Y = Math.sin(t) * 142;
  return [
    X * Math.cos(lean) - Y * Math.sin(lean),
    6 + X * Math.sin(lean) + Y * Math.cos(lean),
  ];
};
const trail = () => {
  const d = dice(3);
  let dust = "";
  for (let i = 0; i < 260; i++) {
    const [x, y] = orbit(d() * TAU);
    const wide = (d() + d() + d() - 1.5) * 20;
    dust += stroke(
      `M${n1(x + wide * 0.4)} ${n1(y + wide)}h.01`,
      ["#ffffff", "#a9dcff", "#c4b2ff", "#ffe9b0"][Math.floor(d(0, 4))],
      [1.4, 2, 2.8, 3.8][Math.floor(d() ** 2 * 4)],
    );
  }
  const line = `M${Array.from({ length: 97 }, (_, i) =>
    orbit((TAU * i) / 96)
      .map(n1)
      .join(" "),
  ).join("L")}`;
  return (
    stroke(line, "#8fc4ff", 12, `opacity=".16"`) +
    stroke(line, "#e4f3ff", 2, `opacity=".6"`) +
    dust
  );
};

export function whaleCard(
  id: string,
  c: Band,
  digits: string,
  guests: boolean,
) {
  const defs =
    `<defs>${paint(`${id}-rim`, ACROSS, [0, "#ffffff"], [0.22, "#8fd6ff"], [0.48, "#a792ff"], [0.7, "#e6f4ff"], [1, "#6d8bff"])}` +
    `${paint(`${id}-whale`, DOWN, [0, "#4c66e0"], [0.5, "#6fa4fb"], [1, "#b9ecff"])}${paint(`${id}-moon`, ACROSS, [0, "#ffffff"], [0.5, "#fff1c2"], [1, "#e9c981"])}` +
    `${paint(`${id}-band`, DOWN, [0, c.hi], [0.42, c.main], [1, c.deep])}` +
    `<radialGradient id="${id}-shine"><stop offset="0" stop-color="#fff3c8" stop-opacity=".34"/><stop offset=".5" stop-color="#fff3c8" stop-opacity=".14"/><stop offset="1" stop-color="#fff3c8" stop-opacity="0"/></radialGradient>` +
    `<filter id="${id}-sh" x="-30%" y="-40%" width="160%" height="190%"><feDropShadow dx="0" dy="7" stdDeviation="8" flood-color="#030a26" flood-opacity=".5"/></filter></defs>`;
  const back =
    trail() +
    cloud(
      id,
      [
        [-236, 92, 22],
        [-204, 108, 26],
        [-160, 114, 20],
        [-118, 112, 15],
        [150, 110, 18],
        [196, 110, 27],
        [238, 96, 31],
        [270, 108, 21],
      ],
      true,
    ) +
    fish(-284, -34, 0.95, 62, "#9fe0ff") +
    fish(-298, -4, 0.75, 74, "#c9b8ff") +
    fish(-279, 14, 0.66, 80, "#ffffff");
  const plate =
    `<g filter="url(#${id}-sh)">${shape(capsule(8), "#1b2c7a")}</g>` +
    shape(capsule(0), "#0d1650") +
    stroke(capsule(9.5), `url(#${id}-rim)`, 4) +
    stroke(capsule(0), `url(#${id}-band)`, 15) +
    stroke(
      capsule(-14),
      "#ffffff",
      1.5,
      `stroke-dasharray="1 8" opacity=".8"`,
    ) +
    linked([
      [-206, -4],
      [-184, 38],
      [-144, 66],
      [-96, 80],
    ]) +
    linked([
      [96, -80],
      [144, -66],
      [184, -38],
      [206, 4],
    ]);
  const moon = 46;
  const front =
    at(
      -222,
      -80,
      1,
      `<circle r="${moon * 1.6}" fill="url(#${id}-shine)"/>` +
        shape(
          `M${n1(moon * 0.3)} ${n1(-moon * 0.88)}A${moon * 0.93} ${moon * 0.93} 0 1 0 ${n1(moon * 0.82)} ${n1(moon * 0.44)}A${n1(moon * 0.74)} ${n1(moon * 0.74)} 0 1 1 ${n1(moon * 0.3)} ${n1(-moon * 0.88)}Z`,
          `url(#${id}-moon)`,
        ) +
        `<circle cx="-29" cy="5" r="4" fill="#d9b468" opacity=".45"/><circle cx="-20" cy="23" r="2.800" fill="#d9b468" opacity=".45"/><circle cx="-23" cy="-15" r="2.400" fill="#d9b468" opacity=".4"/>`,
      -8,
    ) +
    stroke("M-216 -119V-100", "#eaf4ff", 1.4) +
    at(-216, -91, 1, starShape(10, "#ffffff")) +
    `<clipPath id="${id}-up"><path d="M120 0H276V112H120Z"/></clipPath><g clip-path="url(#${id}-up)">${at(232, 84, 0.72, calf(id), 33)}</g>` +
    cloud(id, [
      [146, 116, 11],
      [168, 111, 16],
      [199, 114, 20],
      [233, 117, 19],
      [265, 111, 22],
      [292, 117, 14],
    ]) +
    cloud(id, [
      [-256, 106, 16],
      [-230, 99, 21],
      [-198, 107, 18],
      [-168, 111, 13],
      [-145, 114, 8],
    ]) +
    glint(262, -92, 13) +
    glint(322, 34, 11) +
    glint(-312, 60, 12) +
    glint(60, 150, 10);
  const flip = (g: string) =>
    guests ? `<g transform="scale(-1 1)">${g}</g>` : g;
  const number = `<text y="62" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="172" letter-spacing="2.6" fill="url(#${id}-band)">${digits}</text>`;
  return defs + flip(back + plate) + number + flip(front);
}
