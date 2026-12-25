/* The card of the whale of stars: a night plate with stars joined up on it, the moon, clouds,
   three fish, and the calf that comes up through the clouds. */
import {
  ACROSS,
  at,
  DOWN,
  dust,
  FAR,
  glint,
  heap,
  n1,
  NEAR,
  OTHER,
  paint,
  plate,
  shape,
  shine,
  starShape,
  stroke,
} from "./specialKit";
import type { SpecialArt } from "./specialKit";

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
const linked = (stars: [number, number][]) =>
  stroke(
    `M${stars.map((p) => p.join(" ")).join("L")}`,
    "#cfe0ff",
    1.8,
    `opacity=".65"`,
  ) + stars.map(([x, y], i) => glint(x, y, i % 3 ? 7 : 12)).join("");

const CLOUD = ["#ffffff", "#dfe8ff", "#93a7ee"];
const MOON = 46;
const moon = (id: string) =>
  `<circle r="${MOON * 1.6}" fill="url(#${id}-shine)"/>` +
  shape(
    `M${n1(MOON * 0.3)} ${n1(-MOON * 0.88)}A${MOON * 0.93} ${MOON * 0.93} 0 1 0 ${n1(MOON * 0.82)} ${n1(MOON * 0.44)}A${n1(MOON * 0.74)} ${n1(MOON * 0.74)} 0 1 1 ${n1(MOON * 0.3)} ${n1(-MOON * 0.88)}Z`,
    `url(#${id}-moon)`,
  ) +
  `<circle cx="-29" cy="5" r="4" fill="#d9b468" opacity=".45"/><circle cx="-20" cy="23" r="2.800" fill="#d9b468" opacity=".45"/><circle cx="-23" cy="-15" r="2.400" fill="#d9b468" opacity=".4"/>`;

export const whale: SpecialArt = {
  plate: (id, ink) =>
    plate(id, ink, {
      night: ["#0d1650", "#0d1650"],
      under: "#1b2c7a",
      rim: ["#8fd6ff", "#a792ff", "#6d8bff"],
      inside:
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
        ]),
    }),
  frame: (id) => ({
    back:
      `<defs>${paint(`${id}-whale`, DOWN, [0, "#4c66e0"], [0.5, "#6fa4fb"], [1, "#b9ecff"])}${paint(`${id}-moon`, ACROSS, [0, "#ffffff"], [0.5, "#fff1c2"], [1, "#e9c981"])}${shine(`${id}-shine`, "#fff3c8", 0.34, 0.14)}<clipPath id="${id}-up"><path d="M120 0H276V112H120Z"/></clipPath></defs>` +
      dust(["#ffffff", "#a9dcff", "#c4b2ff", "#ffe9b0"], "#8fc4ff") +
      heap(`${id}-h0`, FAR, ["#c3d0ff", "#6275cf"]) +
      fish(-284, -34, 0.95, 62, "#9fe0ff") +
      fish(-298, -4, 0.75, 74, "#c9b8ff") +
      fish(-279, 14, 0.66, 80, "#ffffff"),
    front:
      at(-222, -80, 1, moon(id), -8) +
      stroke("M-216 -119V-100", "#eaf4ff", 1.4) +
      at(-216, -91, 1, starShape(10, "#ffffff")) +
      `<g clip-path="url(#${id}-up)">${at(232, 84, 0.72, calf(id), 33)}</g>` +
      heap(`${id}-h1`, NEAR, CLOUD, 3) +
      heap(`${id}-h2`, OTHER, CLOUD, 3),
    glints: [
      [262, -92, 13],
      [322, 34, 11],
      [-312, 60, 12],
      [60, 150, 10],
    ],
  }),
};
