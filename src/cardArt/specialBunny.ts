/* The card of the stage lights: a bunny in a bow tie who holds the microphone, and the little
   lamp that has found the number. */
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

/** A plump snowflake, like those before the curtain. */
const flake = (r: number, colour: string) =>
  stroke(
    Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * TAU;
      const p = (q: number, t = 0) =>
        `${n1((Math.sin(a) * q + Math.cos(a) * t) * r)} ${n1((-Math.cos(a) * q + Math.sin(a) * t) * r)}`;
      return `M0 0L${p(1)}M${p(0.56)}L${p(0.82, 0.27)}M${p(0.56)}L${p(0.82, -0.27)}`;
    }).join(""),
    colour,
    r * 0.2,
  );

const ear = (turn: number, x: number) =>
  at(
    x,
    -44,
    1,
    blob(0, -26, 12, 31, "#e9e2f2") + blob(0, -24, 6, 22, "#f5b3c0"),
    turn,
  );
const bunny = (id: string) =>
  ear(-13, -17) +
  ear(20, 18) +
  blob(0, 52, 40, 44, `url(#${id}-fur)`) +
  blob(0, -14, 43, 37, `url(#${id}-fur)`) +
  blob(0, 0, 19, 13, "#ffffff") +
  eye(-18, -17, 5.8) +
  eye(18, -17, 5.8) +
  blob(-28, -3, 7, 4.5, "#ff9fb4", `opacity=".6"`) +
  blob(28, -3, 7, 4.5, "#ff9fb4", `opacity=".6"`) +
  shape("M-5 -9Q0 -12 5 -9Q4 -4 0 -3Q-4 -4 -5 -9Z", "#e8798f") +
  shape("M-8 2Q0 5 8 2Q7 12 0 12Q-7 12 -8 2Z", "#8a2f45") +
  shape("M-4 9Q0 6 4 9Q3 12 0 12Q-3 12 -4 9Z", "#ff9fb0") +
  // The bow tie, and the paw with the microphone.
  shape(
    "M0 27L-20 17Q-24 27 -20 38ZM0 27L20 17Q24 27 20 38Z",
    "#b5314a",
    `stroke="#b5314a" stroke-width="3" stroke-linejoin="round"`,
  ) +
  blob(0, 27, 6, 6, "#e0607a") +
  at(
    -34,
    22,
    1,
    shape("M-4.500 -8H4.500L3 26H-3Z", "#2b2b45") +
      stroke("M-2 -4L-1.200 20", "#7f83ad", 1.6) +
      blob(0, -16, 9.5, 10.5, "#dfe4f5") +
      stroke("M-7 -19Q0 -15 7 -19M-8.500 -13Q0 -9 8.500 -13", "#8f97bd", 1.5) +
      blob(-3, -21, 2.6, 2, "#ffffff"),
    18,
  ) +
  blob(-35, 40, 11, 9.5, "#fbf8ff");

/** The lamp, shining down to the right. */
const lamp =
  stroke("M-19 -4C-24 -34 24 -34 19 -4", "#8f9ad0", 5) +
  shape(
    "M-14 -18Q0 -28 14 -18L21 18H-21Z",
    "#46508f",
    `stroke="#46508f" stroke-width="4" stroke-linejoin="round"`,
  ) +
  stroke("M-11 -12Q0 -19 11 -12M-14 -2Q0 -9 14 -2", "#8792cc", 2.6) +
  blob(-19, -4, 4, 4, "#c9d2f7") +
  blob(19, -4, 4, 4, "#c9d2f7") +
  blob(0, 19, 25, 8.5, "#c9d2f7") +
  blob(0, 20, 20, 6, "#ffffff");

/** A curtain drawn aside at the end m of the plate. */
const curtain = (id: string, m: number) =>
  `<g transform="scale(${m} 1)">` +
  shape(
    "M-262 -122H-128C-134 -70 -168 -28 -206 -4C-196 28 -190 70 -194 122H-262Z",
    `url(#${id}-velvet)`,
  ) +
  stroke(
    "M-150 -116C-158 -72 -184 -34 -212 -8M-176 -116C-182 -76 -200 -40 -218 -12M-204 -116C-208 -80 -218 -44 -226 -14M-206 4C-200 34 -198 70 -204 118M-220 4C-216 34 -216 70 -220 118",
    "#6c1f49",
    3,
    `opacity=".75"`,
  ) +
  stroke("M-198 -5Q-216 4 -240 -2", "#ffd3df", 5) +
  "</g>";

const SNOW = ["#ffffff", "#efe6fb", "#a99ad6"];
export const hostBunny: SpecialArt = {
  plate: (id, ink) =>
    plate(id, ink, {
      night: ["#211a5c", "#141040"],
      under: "#1d164c",
      rim: ["#ffb7cd", "#b9a9ff", "#9fc8ff"],
      inside:
        `<defs>${paint(`${id}-velvet`, DOWN, [0, "#a8325c"], [1, "#6e1f4c"])}${shine(`${id}-pool`, "#cfd6ff", 0.34, 0.14)}</defs>` +
        // Two beams that cross behind the number.
        shape("M-120 -122L-92 -122L96 122H-28Z", "#b9c4ff", `opacity=".1"`) +
        shape("M120 -122L92 -122L-96 122H28Z", "#b9c4ff", `opacity=".1"`) +
        `<ellipse cx="0" cy="92" rx="190" ry="34" fill="url(#${id}-pool)"/>` +
        curtain(id, 1) +
        curtain(id, -1) +
        at(-112, -84, 1, flake(8, "#dfe6ff"), 10) +
        at(112, -84, 1, flake(8, "#dfe6ff")) +
        at(-168, 62, 1, flake(9, "#dfe6ff")) +
        at(170, 58, 1, flake(7, "#dfe6ff"), 14),
    }),
  frame: (id) => ({
    back:
      `<defs>${paint(`${id}-fur`, DOWN, [0, "#ffffff"], [1, "#d6cbe8"])}${shine(`${id}-shine`, "#fff", 0.5, 0.16)}${standingRoom(id)}${shadowOf(id)}</defs>` +
      dust(["#ffffff", "#ffb7cd", "#cdbcff", "#bfe0ff"], "#e3d3ff") +
      lifted(id, heap(`${id}-h0`, FAR, ["#d9cdf4", "#b3a3e2", "#7566b8"])),
    front:
      `<circle cx="-222" cy="-84" r="64" fill="url(#${id}-shine)"/>` +
      shape("M-226 -76L-196 -92L-70 14L-168 62Z", "#ffffff", `opacity=".13"`) +
      lifted(id, at(-232, -94, 1.15, lamp, -38)) +
      at(-296, -34, 1, starShape(6, "#ffd3df")) +
      at(-168, -140, 1, flake(9, "#fff"), 10) +
      at(-306, 10, 1, flake(7, "#fff")) +
      standing(id, at(224, 74, 0.86, bunny(id), 4)) +
      lifted(id, heap(`${id}-h1`, NEAR, SNOW, 2.4)) +
      lifted(id, heap(`${id}-h2`, OTHER, SNOW, 2.4)),
    glints: [
      [286, -112, 12],
      [322, 34, 11],
      [-318, 66, 10],
      [60, 150, 10],
    ],
  }),
};
