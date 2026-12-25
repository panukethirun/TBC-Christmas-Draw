/* The dark plate (W8) with the present frame of special prize 2 round it. A mock-up: the
   drawings are copied from src/cardArt/special.ts, the app does not use it. */
import { at, dice, n1, times } from "../../src/cardArt/kit";
import {
  ACROSS,
  capsule,
  DOWN,
  glint,
  paint,
  shape,
  stroke,
  TAU,
  type Band,
} from "./whale";

const shadow = (id: string) =>
  `<filter id="${id}-sh" x="-30%" y="-40%" width="160%" height="190%"><feDropShadow dx="0" dy="7" stdDeviation="8" flood-color="#030a26" flood-opacity=".5"/></filter>`;
const number = (id: string, digits: string) =>
  `<text y="62" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="172" letter-spacing="2.6" fill="url(#${id}-band)">${digits}</text>`;
const turned = (guests: boolean, g: string) =>
  guests ? `<g transform="scale(-1 1)">${g}</g>` : g;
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

export function fireCard(id: string, c: Band, digits: string, guests: boolean) {
  const other: [string, string] = guests
    ? ["#d8335f", "#ff9fb4"]
    : ["#2f7fe0", "#a6e2ff"];
  const defs = `<defs>${light(`${id}-rim`, -222, -84, 560, [0, "#ffffff"], [0.12, "#fff3c4"], [0.4, "#eebc58"], [0.75, "#c98a2e"], [1, "#ffe3a0"])}${paint(`${id}-plate`, DOWN, [0, "#0b1030"], [1, "#0c2a35"])}${paint(`${id}-band`, DOWN, [0, c.hi], [0.42, c.main], [1, c.deep])}${shadow(id)}<clipPath id="${id}-in"><path d="${capsule(-6)}"/></clipPath></defs>`;
  const back =
    willow(`${id}-w`, -222, -88, 54, 84, 11, 50) +
    peony(`${id}-p`, 224, 86, 36, 72, 31, other);
  const small = (
    n: number,
    x: number,
    y: number,
    s: number,
    tone: [string, string],
  ) => at(x, y, s, peony(`${id}-${n}`, 0, 0, 60, 56, 40 + n, tone));
  const plate =
    `<g filter="url(#${id}-sh)">${shape(capsule(8), "#2a1604")}</g>` +
    shape(capsule(0), `url(#${id}-plate)`) +
    `<g clip-path="url(#${id}-in)">` +
    small(1, 201, -22, 0.52, ["#4f8fe6", "#d6eaff"]) +
    small(2, 142, -83, 0.22, ["#8fa6d8", "#ffffff"]) +
    small(3, -203, 14, 0.44, ["#8fa6d8", "#ffffff"]) +
    shape(
      "M-250 88L-206 66L-172 80L-128 62L-84 82L-30 72L20 84L78 66L124 82L176 60L214 78L250 66V120H-250Z",
      "#1b4552",
      `opacity=".9"`,
    ) +
    shape("M-250 88H250V120H-250Z", "#0f3440") +
    stroke("M-96 95H-40M-14 100H42M66 94H112", "#bfe0ff", 1.8, `opacity=".6"`) +
    `</g>` +
    stroke(capsule(9.5), `url(#${id}-rim)`, 3.4) +
    stroke(capsule(0), `url(#${id}-band)`, 15);
  const front =
    glint(-222, -88, 15) + glint(224, 86, 11) + glint(-262, -128, 8);
  return (
    defs +
    turned(guests, back + plate) +
    number(id, digits) +
    turned(guests, front)
  );
}
