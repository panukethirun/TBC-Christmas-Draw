/* The card of the grand fireworks: a bear cub in earmuffs who watches them from the snow, and
   the little rocket that has flown round the card. */
import {
  at,
  blob,
  DOWN,
  dust,
  eye,
  FAR,
  heap,
  lifted,
  n1,
  NEAR,
  OTHER,
  paint,
  plate,
  shadowOf,
  shape,
  shine,
  standing,
  standingRoom,
  starShape,
  stroke,
  TAU,
} from "./specialKit";
import type { SpecialArt } from "./specialKit";

const star = (x: number, y: number, r: number, colour = "#ffffff") =>
  at(
    x,
    y,
    1,
    starShape(r, colour) + stroke(`M0 ${-r * 0.5}h.01`, colour, r * 0.5),
  );

/** A firework as a flower: fat drops of light in rings, no thin lines. */
const bloom = (r: number, tones: [string, string, string], n = 12) => {
  const drop = (
    a: number,
    from: number,
    to: number,
    w: number,
    colour: string,
  ) => {
    const at1 = (q: number, t: number) =>
      `${n1(Math.cos(a) * q * r - Math.sin(a) * t * r)} ${n1(Math.sin(a) * q * r + Math.cos(a) * t * r)}`;
    return shape(
      `M${at1(from, 0)}C${at1(from + (to - from) * 0.5, w * 0.5)} ${at1(to - w * 0.6, w)} ${at1(to, w * 0.62)}C${at1(to + w * 0.7, w * 0.3)} ${at1(to + w * 0.7, -w * 0.3)} ${at1(to, -w * 0.62)}C${at1(to - w * 0.6, -w)} ${at1(from + (to - from) * 0.5, -w * 0.5)} ${at1(from, 0)}Z`,
      colour,
    );
  };
  let out = "";
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    out +=
      drop(a, 0.52, 0.9, 0.1, tones[i % 2]) +
      drop(a + TAU / n / 2, 0.24, 0.52, 0.07, tones[2]);
  }
  return out + blob(0, 0, r * 0.13, r * 0.13, "#fff");
};

const bear = (id: string) =>
  at(
    -38,
    26,
    1,
    blob(0, -14, 12, 20, "#b98560") + blob(0, -25, 7, 6.5, "#f3d3b8"),
    -42,
  ) +
  blob(0, 52, 42, 44, `url(#${id}-fur)`) +
  blob(-27, -49, 13.5, 13.5, "#b98560") +
  blob(27, -49, 13.5, 13.5, "#b98560") +
  blob(-27, -48, 7.5, 7.5, "#f0bfa8") +
  blob(27, -48, 7.5, 7.5, "#f0bfa8") +
  blob(0, -16, 45, 39, `url(#${id}-fur)`) +
  stroke("M-44 -18C-44 -66 44 -66 44 -18", "#f4f7ff", 6.5) +
  stroke("M-41 -26C-36 -58 36 -58 41 -26", "#b9c8f2", 1.8) +
  blob(-45, -14, 12, 15, "#7fcfc6") +
  blob(45, -14, 12, 15, "#7fcfc6") +
  stroke("M-50 -22Q-46 -26 -42 -23M40 -22Q44 -26 48 -23", "#dcfff9", 3) +
  blob(0, -2, 20, 14.5, "#fdeedd") +
  eye(-19, -20, 5.8) +
  eye(19, -20, 5.8) +
  blob(-29, -4, 7, 4.5, "#ff8f8f", `opacity=".55"`) +
  blob(29, -4, 7, 4.5, "#ff8f8f", `opacity=".55"`) +
  blob(0, -10, 6.8, 4.8, "#4a2a33") +
  blob(-2, -11.5, 2, 1.2, "#fff", `opacity=".8"`) +
  stroke("M0 -5V-1M-7 0Q-3.500 5 0 -1Q3.500 5 7 0", "#4a2a33", 1.9) +
  shape(
    "M-36 15Q0 33 36 15Q41 22 37 30Q0 47 -37 30Q-41 22 -36 15Z",
    "#a83a58",
  ) +
  stroke("M-33 22Q0 38 33 22", "#e58aa0", 2.4, `stroke-dasharray="7 6"`);
/** The little rocket: it flies round the card and leaves the dust behind it. */
const rocket =
  shape("M-9 25Q-14 40 0 54Q14 40 9 25Z", "#ffd9e4") +
  shape("M-5 25Q-7 36 0 44Q7 36 5 25Z", "#ffffff") +
  shape(
    "M-13 6Q-27 14 -25 30Q-17 25 -11 25ZM13 6Q27 14 25 30Q17 25 11 25Z",
    "#7fcfc6",
  ) +
  shape(
    "M0 -42C15 -29 18 -9 14 25Q0 31 -14 25C-18 -9 -15 -29 0 -42Z",
    "#fff8ee",
  ) +
  shape(
    "M0 -42C8.500 -35 13 -26 15 -17Q0 -11 -15 -17C-13 -26 -8.500 -35 0 -42Z",
    "#a83a58",
  ) +
  shape("M-15.300 15Q0 21 15.300 15L14 25Q0 31 -14 25Z", "#a83a58") +
  blob(-5.5, -1, 2.3, 2.8, "#1d2148") +
  blob(5.5, -1, 2.3, 2.8, "#1d2148") +
  stroke("M-3 4Q0 7 3 4", "#1d2148", 1.5) +
  blob(-9.5, 4, 2.6, 1.7, "#ff9fb4") +
  blob(9.5, 4, 2.6, 1.7, "#ff9fb4");
const cottage = (x: number, y: number, s: number) =>
  at(
    x,
    y,
    s,
    shape("M-11 0V-12H11V0Z", "#27506a") +
      shape(
        "M-15 -11L0 -24L15 -11Z",
        "#e4ecff",
        `stroke="#e4ecff" stroke-width="3" stroke-linejoin="round"`,
      ) +
      shape("M-4 -8H4V-2H-4Z", "#fff3cf"),
  );

const SNOW = ["#ffffff", "#dfe6ff", "#8d9ed8"];
const pink: [string, string, string] = ["#ff9dbb", "#ffd3df", "#fff4f7"];
const mint: [string, string, string] = ["#86ddd0", "#cffaf2", "#ffffff"];
const blue: [string, string, string] = ["#8dbcff", "#d3e6ff", "#ffffff"];
export const bearCub: SpecialArt = {
  plate: (id, ink) =>
    plate(id, ink, {
      night: ["#141a4a", "#0d3040"],
      under: "#10163f",
      rim: ["#ffb7cd", "#a9b8ff", "#8fdcd0"],
      inside:
        at(-201, 2, 1, bloom(26, mint, 10)) +
        at(-146, -82, 1, bloom(15, pink, 8)) +
        at(201, -26, 1, bloom(26, pink, 10)) +
        at(146, -84, 1, bloom(13, blue, 8)) +
        shape(
          "M-250 78Q-190 54 -130 78Q-60 94 0 80Q80 64 140 80Q200 92 250 68V120H-250Z",
          "#1d4a5c",
        ) +
        cottage(-172, 78, 0.8) +
        cottage(-148, 84, 0.6) +
        cottage(92, 82, 0.6) +
        shape("M-250 90Q0 82 250 90V120H-250Z", "#123a4c") +
        stroke(
          "M-120 97H-76M-30 95H22M60 98H108",
          "#bfe6ff",
          2,
          `opacity=".6"`,
        ),
    }),
  frame: (id) => ({
    back:
      `<defs>${paint(`${id}-fur`, DOWN, [0, "#d6a67e"], [1, "#a8734f"])}${shine(`${id}-shine`, "#fff", 0.35, 0.11)}${standingRoom(id)}${shadowOf(id)}</defs>` +
      dust(["#ffffff", "#ffb7cd", "#a6ece0", "#bcd4ff"], "#ffd3df") +
      lifted(id, at(228, -88, 1, bloom(52, mint, 14), 6)) +
      lifted(id, at(-262, 30, 1, bloom(38, blue, 12))) +
      lifted(id, heap(`${id}-h0`, FAR, ["#c3cdf6", "#98a8e0", "#5c6fb4"])),
    front:
      `<circle cx="-222" cy="-84" r="64" fill="url(#${id}-shine)"/>` +
      lifted(id, at(-224, -88, 1.1, rocket, 34)) +
      star(-284, -58, 6, "#ffd3df") +
      star(-292, -26, 4.5, "#cffaf2") +
      star(-150, -138, 6) +
      standing(id, at(224, 74, 0.84, bear(id), 4)) +
      lifted(id, heap(`${id}-h1`, NEAR, SNOW, 2.4)) +
      lifted(id, heap(`${id}-h2`, OTHER, SNOW, 2.4)),
    glints: [
      [290, -128, 11],
      [322, 34, 11],
      [-318, 70, 10],
      [60, 150, 10],
    ],
  }),
};
