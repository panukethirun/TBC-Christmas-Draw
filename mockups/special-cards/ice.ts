/* The dark plate (W8) with the present frame of special prize 1 round it. A mock-up: the
   drawings are copied from src/cardArt/special.ts, the app does not use it. */
import { at, n1, times } from "../../src/cardArt/kit";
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

const flake = (r: number, w: number) =>
  stroke(
    Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * TAU;
      const p = (q: number, t = 0) =>
        `${n1((Math.sin(a) * q + Math.cos(a) * t) * r)} ${n1((-Math.cos(a) * q + Math.sin(a) * t) * r)}`;
      return `M0 0L${p(1)}M${p(0.45)}L${p(0.7, 0.24)}M${p(0.45)}L${p(0.7, -0.24)}M${p(0.72)}L${p(0.9, 0.17)}M${p(0.72)}L${p(0.9, -0.17)}`;
    }).join(""),
    "#e3f3ff",
    w,
  );
type Fan = [number, number, number, number?][];
export function iceCard(id: string, c: Band, digits: string, guests: boolean) {
  const defs = `<defs>${paint(`${id}-lit`, DOWN, [0, "#ffffff"], [0.55, "#c9ecff"], [1, "#8ccdf5"])}${paint(`${id}-shade`, DOWN, [0, "#bfe6ff"], [0.5, "#6db7ee"], [1, "#3f83cf"])}${paint(`${id}-far`, DOWN, [0, "#d7f0ff", 0.92], [1, "#6aa8e2", 0.92])}${paint(`${id}-deep`, DOWN, [0, "#8cc6f2", 0.92], [1, "#2f66b4", 0.92])}${paint(`${id}-rim`, ACROSS, [0, "#ffffff"], [0.3, "#9ed8fb"], [0.5, "#f2fbff"], [0.72, "#79bff0"], [1, "#ffffff"])}${paint(`${id}-ice`, DOWN, [0, "#ffffff"], [1, "#c4e8ff"])}${paint(`${id}-drip`, DOWN, [0, "#8ccdf5"], [1, "#5a9fe0"])}${paint(`${id}-plate`, DOWN, [0, "#123a8c"], [1, "#0a1c56"])}${paint(`${id}-band`, DOWN, [0, c.hi], [0.42, c.main], [1, c.deep])}${shadow(id)}<filter id="${id}-lift" x="-20%" y="-30%" width="140%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="5" flood-color="#0b2a78" flood-opacity=".75"/></filter></defs>`;
  const S = 0.88;
  const fan = (x: number, y: number, turn: number, list: Fan, far = 0) =>
    at(x, y, S, cluster(id, 0, 0, turn, list, far));
  const corner = (m: number): Fan => [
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
  const foot = (m: number): Fan => [
    [-70 * m, 50, 14],
    [58 * m, 66, 15],
    [-34 * m, 60, 16],
    [30 * m, 74, 17],
    [-4 * m, 82, 19],
    [48 * m, 42, 12, 4 * m],
    [12 * m, 46, 13],
  ];
  const back =
    fan(
      0,
      -108,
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
    fan(-214, -76, -45, corner(1), 4) +
    fan(214, -76, 45, corner(-1), 4) +
    fan(-214, 76, -135, foot(-1), 3) +
    fan(214, 76, 135, foot(1), 3) +
    fan(
      -248,
      0,
      -90,
      [
        [-26, 34, 11, 8],
        [24, 38, 12, -6],
        [0, 50, 14],
      ],
      2,
    ) +
    fan(
      248,
      0,
      90,
      [
        [-24, 38, 12, 6],
        [26, 34, 11, -8],
        [0, 50, 14],
      ],
      2,
    ) +
    times(11, (i) => {
      const long = [20, 14, 30, 18, 26, 40, 26, 18, 30, 14, 20][i];
      const half = 3.4 + long * 0.13;
      return at(
        -125 + i * 25,
        119,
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
  const plate =
    `<g filter="url(#${id}-sh)">${shape(capsule(8), "#1b3f8c")}</g>` +
    shape(capsule(0), `url(#${id}-plate)`) +
    stroke(capsule(9.5), `url(#${id}-rim)`, 4.5) +
    stroke(capsule(0), `url(#${id}-band)`, 15) +
    stroke(capsule(-14), "#ffffff", 1.4, `opacity=".55"`) +
    (
      [
        [-203, 20, 19, 8],
        [-184, -34, 9, 20],
        [-150, -80, 10, 0],
        [-112, -88, 5.5, 14],
        [203, -20, 19, 8],
        [184, 34, 9, 20],
        [150, 80, 10, 0],
        [112, 88, 5.5, 14],
      ] as const
    )
      .map(([x, y, r, t]) => at(x, y, 1, flake(r, r > 10 ? 1.8 : 1.3), t))
      .join("");
  const front =
    fan(-223, -84, -45, [
      [-58, 34, 11, 3],
      [54, 32, 11, -3],
      [-22, 40, 13],
      [24, 30, 12],
    ]) +
    fan(223, -84, 45, [
      [-54, 32, 11, 3],
      [58, 34, 11, -3],
      [22, 40, 13],
      [-24, 30, 12],
    ]) +
    fan(-223, 84, -135, [
      [-50, 28, 10, 3],
      [52, 32, 11, -3],
      [2, 34, 13],
    ]) +
    fan(223, 84, 135, [
      [-52, 32, 11, 3],
      [50, 28, 10, -3],
      [-2, 34, 13],
    ]) +
    fan(0, -116, 0, [
      [-82, 62, 12, -12],
      [82, 62, 12, 12],
      [-58, 44, 13, -8],
      [58, 44, 13, 8],
    ]) +
    at(0, -119, 1, jewel(id, 33), guests ? 30 : 0) +
    glint(-258, -122, 13) +
    glint(262, -118, 14) +
    glint(-290, 4, 9) +
    glint(206, 142, 10);
  return (
    defs +
    turned(guests, `<g filter="url(#${id}-lift)">${back}</g>` + plate) +
    number(id, digits) +
    turned(guests, front)
  );
}
