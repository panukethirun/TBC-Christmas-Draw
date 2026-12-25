/* The card of the ice princess: a penguin chick with a crown of ice, in the snow beside a
   blue winter's night. */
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
  stroke,
  TAU,
} from "./specialKit";
import type { SpecialArt } from "./specialKit";

/** A plump snowflake with round ends. */
const plump = (r: number, w: number, colour: string) =>
  stroke(
    Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * TAU;
      const p = (q: number, t = 0) =>
        `${n1((Math.sin(a) * q + Math.cos(a) * t) * r)} ${n1((-Math.cos(a) * q + Math.sin(a) * t) * r)}`;
      return `M0 0L${p(1)}M${p(0.56)}L${p(0.8, 0.27)}M${p(0.56)}L${p(0.8, -0.27)}`;
    }).join(""),
    colour,
    w,
  );
const penguin = (id: string) =>
  // A flipper up in greeting, the other at its side.
  at(-37, 22, 1, blob(0, -14, 9, 20, "#b9c9ee"), -48) +
  at(40, 34, 1, blob(0, 6, 9, 20, "#93a9d8"), -20) +
  blob(0, 50, 42, 46, `url(#${id}-down)`) +
  blob(0, -16, 42, 38, "#d3e4ff") +
  blob(0, -16, 39, 35, "#2f3f7c") +
  stroke("M-26 -34Q-14 -46 4 -47", "#7f93d6", 4, `opacity=".7"`) +
  blob(-15, -11, 17.5, 20, "#ffffff") +
  blob(15, -11, 17.5, 20, "#ffffff") +
  blob(0, 3, 21, 13, "#ffffff") +
  eye(-15, -13, 5.8) +
  eye(15, -13, 5.8) +
  blob(-25, 0, 6, 3.8, "#ff9fb4", `opacity=".7"`) +
  blob(25, 0, 6, 3.8, "#ff9fb4", `opacity=".7"`) +
  shape("M-7 -4Q0 -9 7 -4Q5 4 0 6Q-5 4 -7 -4Z", "#ff9a86") +
  stroke("M-6 -2.500Q0 0 6 -2.500", "#d86f63", 1.3) +
  // Its scarf and its crown of ice.
  shape(
    "M-34 13Q0 30 34 13Q38 20 35 26Q0 43 -35 26Q-38 20 -34 13Z",
    "#a68cf2",
  ) +
  stroke("M-31 19Q0 34 31 19", "#cdbcff", 2.4) +
  shape(
    "M-22 -45L-27 -68L-12 -58L0 -78L12 -58L27 -68L22 -45Q0 -39 -22 -45Z",
    `url(#${id}-crown)`,
    `stroke="#fff" stroke-width="2.600" stroke-linejoin="round"`,
  ) +
  blob(0, -53, 4, 4, "#8f7bee") +
  blob(-27, -69, 3, 3, "#fff") +
  blob(27, -69, 3, 3, "#fff") +
  blob(0, -79, 3.6, 3.6, "#fff");
const fir = (x: number, y: number, s: number) =>
  at(
    x,
    y,
    s,
    shape(
      "M0 -34L11 -18H6L15 -3H-15L-6 -18H-11Z",
      "#2f63b8",
      `stroke="#2f63b8" stroke-width="3" stroke-linejoin="round"`,
    ) + stroke("M-6 -19Q0 -15 6 -19M0 -33L5 -26M0 -33L-5 -26", "#e6f4ff", 2.4),
  );

const SNOW = ["#ffffff", "#e6f1ff", "#9dbcf0"];
export const penguinChick: SpecialArt = {
  plate: (id, ink) =>
    plate(id, ink, {
      night: ["#17409a", "#0b1f5e"],
      under: "#1b3f8c",
      rim: ["#8fdcff", "#b7a6ff", "#7cb6ff"],
      inside:
        (
          [
            [-205, 8, 14, 8],
            [-140, -80, 10, 0],
            [204, -14, 12, 14],
            [184, -52, 7, 0],
            [142, -82, 9, 20],
          ] as const
        )
          .map(([x, y, r, t]) => at(x, y, 1, plump(r, r * 0.2, "#dff0ff"), t))
          .join("") +
        shape(
          "M-250 74Q-190 56 -130 80Q-60 98 10 84Q90 68 150 82Q200 92 250 70V120H-250Z",
          "#2a57b4",
        ) +
        fir(-176, 74, 0.8) +
        fir(-154, 82, 0.6) +
        fir(-196, 80, 0.55) +
        shape(
          "M-250 92Q-150 78 -50 94Q60 106 250 86V120H-250Z",
          "#7fa9ea",
          `opacity=".85"`,
        ),
    }),
  frame: (id) => ({
    back:
      `<defs>${paint(`${id}-down`, DOWN, [0, "#ffffff"], [1, "#b4c6ea"])}${paint(`${id}-crown`, DOWN, [0, "#ffffff"], [1, "#8fd8ff"])}${shine(`${id}-shine`, "#fff", 0.5, 0.16)}${standingRoom(id)}${shadowOf(id)}</defs>` +
      dust(["#ffffff", "#a9e4ff", "#cdbcff", "#ffffff"], "#a8dcff") +
      lifted(id, heap(`${id}-h0`, FAR, ["#d3e4ff", "#b3cbf6", "#7c9fe2"])),
    front:
      `<circle cx="-222" cy="-82" r="70" fill="url(#${id}-shine)"/>` +
      lifted(
        id,
        at(
          -222,
          -82,
          1,
          plump(43, 15, "#7db9f4") +
            plump(43, 9.5, "#ffffff") +
            blob(0, 0, 9, 9, "#bfe4ff"),
          12,
        ),
      ) +
      lifted(
        id,
        at(-280, -26, 1, plump(12, 3.6, "#fff"), 20) +
          at(-296, 12, 1, plump(8, 2.8, "#fff")) +
          at(-160, -140, 1, plump(9, 3, "#fff"), 10),
      ) +
      standing(id, at(224, 74, 0.86, penguin(id), 5)) +
      lifted(id, heap(`${id}-h1`, NEAR, SNOW, 2.4)) +
      lifted(id, heap(`${id}-h2`, OTHER, SNOW, 2.4)),
    glints: [
      [262, -92, 13],
      [322, 34, 11],
      [-316, 62, 11],
      [60, 150, 10],
    ],
  }),
};
