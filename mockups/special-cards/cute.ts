/* Cute companions for the dark whale card: Lumi's penguin chick with a crown of ice, and a
   bear cub in earmuffs watching the fireworks. Mock-ups, the app does not use them. */
import { at, dice, n1 } from "../../src/cardArt/kit";
import {
  ACROSS,
  capsule,
  DOWN,
  glint,
  orbit,
  paint,
  puffs,
  shape,
  starShape,
  stroke,
  TAU,
  type Band,
} from "./whale";

const blob = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  colour: string,
  more = "",
) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${colour}" ${more}/>`;
const eye = (x: number, y: number, r: number) =>
  blob(x, y, r, r * 1.12, "#1d2148") +
  blob(x - r * 0.3, y - r * 0.42, r * 0.4, r * 0.4, "#fff") +
  blob(x + r * 0.34, y + r * 0.4, r * 0.2, r * 0.2, "#fff");

/** Soft heaps of snow with one light over them. */
const heap = (
  id: string,
  list: [number, number, number][],
  tones: [string, string, string],
  lit = true,
) => {
  const top = Math.min(...list.map(([, y, r]) => y - r));
  const foot = Math.max(...list.map(([, y, r]) => y + r));
  return (
    `<defs>${paint(id, `gradientUnits="userSpaceOnUse" x1="0" y1="${top}" x2="0" y2="${foot}"`, [0, tones[0]], [0.5, tones[1]], [1, tones[2]])}</defs>` +
    shape(puffs(list), `url(#${id})`) +
    (lit
      ? stroke(
          list
            .map(
              ([x, y, r]) =>
                `M${n1(x - r * 0.72)} ${n1(y - r * 0.48)}A${n1(r * 0.86)} ${n1(r * 0.86)} 0 0 1 ${n1(x + r * 0.3)} ${n1(y - r * 0.8)}`,
            )
            .join(""),
          "#fff",
          2.4,
          `opacity=".9"`,
        )
      : "")
  );
};
const right: [number, number, number][] = [
  [146, 116, 11],
  [168, 111, 16],
  [199, 114, 20],
  [233, 117, 19],
  [265, 111, 22],
  [292, 117, 14],
];
const left: [number, number, number][] = [
  [-256, 106, 16],
  [-230, 99, 21],
  [-198, 107, 18],
  [-168, 111, 13],
  [-145, 114, 8],
];
const far: [number, number, number][] = [
  [-236, 92, 22],
  [-204, 108, 26],
  [-160, 114, 20],
  [-118, 112, 15],
  [150, 110, 18],
  [196, 110, 27],
  [238, 96, 31],
  [270, 108, 21],
];

/** Dust along the path round the card, thicker towards `head` (0 to 1 along it). */
const dust = (colours: string[], line: string) => {
  const d = dice(3);
  let out = "";
  for (let i = 0; i < 230; i++) {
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
    stroke(path, line, 12, `opacity=".15"`) +
    stroke(path, "#f2f7ff", 2, `opacity=".55"`) +
    out
  );
};
const star = (x: number, y: number, r: number, colour = "#ffffff") =>
  at(
    x,
    y,
    1,
    starShape(r, colour) + stroke(`M0 ${-r * 0.5}h.01`, colour, r * 0.5),
  );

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

const defsOf = (
  id: string,
  c: Band,
  rim: [string, string, string],
  plate: [string, string],
) =>
  paint(`${id}-band`, DOWN, [0, c.hi], [0.42, c.main], [1, c.deep]) +
  paint(
    `${id}-rim`,
    ACROSS,
    [0, "#ffffff"],
    [0.24, rim[0]],
    [0.5, rim[1]],
    [0.72, "#f2f7ff"],
    [1, rim[2]],
  ) +
  paint(`${id}-plate`, DOWN, [0, plate[0]], [1, plate[1]]) +
  `<clipPath id="${id}-in"><path d="${capsule(-6)}"/></clipPath><clipPath id="${id}-up"><path d="M100 -60H330V114H100Z"/></clipPath>` +
  `<radialGradient id="${id}-shine"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>` +
  `<filter id="${id}-sh" x="-30%" y="-40%" width="160%" height="190%"><feDropShadow dx="0" dy="7" stdDeviation="8" flood-color="#030a26" flood-opacity=".5"/></filter>` +
  `<filter id="${id}-lift" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="3.5" flood-color="#0a1c5a" flood-opacity=".6"/></filter>`;
const plateOf = (id: string, inside: string, under: string) =>
  `<g filter="url(#${id}-sh)">${shape(capsule(8), under)}</g>` +
  shape(capsule(0), `url(#${id}-plate)`) +
  `<g clip-path="url(#${id}-in)">${inside}</g>` +
  stroke(capsule(9.5), `url(#${id}-rim)`, 4) +
  stroke(capsule(0), `url(#${id}-band)`, 15) +
  stroke(capsule(-14), "#ffffff", 1.5, `stroke-dasharray="1 8" opacity=".75"`);
const put = (
  id: string,
  digits: string,
  guests: boolean,
  defs: string,
  behind: string,
  front: string,
) => {
  const turned = (g: string) =>
    guests ? `<g transform="scale(-1 1)">${g}</g>` : g;
  return `<defs>${defs}</defs>${turned(behind)}<text y="62" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="172" letter-spacing="2.6" fill="url(#${id}-band)">${digits}</text>${turned(front)}`;
};
const lifted = (id: string, g: string) =>
  `<g filter="url(#${id}-lift)">${g}</g>`;

/* ---------- 1: the penguin chick ---------- */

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

export function penguinCard(
  id: string,
  c: Band,
  digits: string,
  guests: boolean,
) {
  const snow: [string, string, string] = ["#ffffff", "#e6f1ff", "#9dbcf0"];
  const defs =
    defsOf(id, c, ["#8fdcff", "#b7a6ff", "#7cb6ff"], ["#17409a", "#0b1f5e"]) +
    paint(`${id}-down`, DOWN, [0, "#ffffff"], [1, "#b4c6ea"]) +
    paint(`${id}-crown`, DOWN, [0, "#ffffff"], [1, "#8fd8ff"]);
  const inside =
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
    );
  const behind =
    dust(["#ffffff", "#a9e4ff", "#cdbcff", "#ffffff"], "#a8dcff") +
    lifted(
      id,
      heap(`${id}-h0`, far, ["#d3e4ff", "#b3cbf6", "#7c9fe2"], false),
    ) +
    plateOf(id, inside, "#1b3f8c");
  const front =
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
    `<g clip-path="url(#${id}-up)">${lifted(id, at(224, 74, 0.86, penguin(id), 5))}</g>` +
    lifted(id, heap(`${id}-h1`, right, snow)) +
    lifted(id, heap(`${id}-h2`, left, snow)) +
    glint(262, -92, 13) +
    glint(322, 34, 11) +
    glint(-316, 62, 11) +
    glint(60, 150, 10);
  return put(id, digits, guests, defs, behind, front);
}

/* ---------- 2: the bear cub ---------- */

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

export function bearCard(id: string, c: Band, digits: string, guests: boolean) {
  const snow: [string, string, string] = ["#ffffff", "#dfe6ff", "#8d9ed8"];
  const pink: [string, string, string] = ["#ff9dbb", "#ffd3df", "#fff4f7"];
  const mint: [string, string, string] = ["#86ddd0", "#cffaf2", "#ffffff"];
  const blue: [string, string, string] = ["#8dbcff", "#d3e6ff", "#ffffff"];
  const defs =
    defsOf(id, c, ["#ffb7cd", "#a9b8ff", "#8fdcd0"], ["#141a4a", "#0d3040"]) +
    paint(`${id}-fur`, DOWN, [0, "#d6a67e"], [1, "#a8734f"]);
  const inside =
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
    stroke("M-120 97H-76M-30 95H22M60 98H108", "#bfe6ff", 2, `opacity=".6"`);
  const behind =
    dust(["#ffffff", "#ffb7cd", "#a6ece0", "#bcd4ff"], "#ffd3df") +
    lifted(id, at(228, -88, 1, bloom(52, mint, 14), 6)) +
    lifted(id, at(-262, 30, 1, bloom(38, blue, 12))) +
    lifted(
      id,
      heap(`${id}-h0`, far, ["#c3cdf6", "#98a8e0", "#5c6fb4"], false),
    ) +
    plateOf(id, inside, "#10163f");
  const front =
    `<circle cx="-222" cy="-84" r="64" fill="url(#${id}-shine)" opacity=".7"/>` +
    lifted(id, at(-224, -88, 1.1, rocket, 34)) +
    star(-284, -58, 6, "#ffd3df") +
    star(-292, -26, 4.5, "#cffaf2") +
    star(-150, -138, 6) +
    `<g clip-path="url(#${id}-up)">${lifted(id, at(224, 74, 0.84, bear(id), 4))}</g>` +
    lifted(id, heap(`${id}-h1`, right, snow)) +
    lifted(id, heap(`${id}-h2`, left, snow)) +
    glint(290, -128, 11) +
    glint(322, 34, 11) +
    glint(-318, 70, 10) +
    glint(60, 150, 10);
  return put(id, digits, guests, defs, behind, front);
}
