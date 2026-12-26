import type { CSSProperties } from "react";
import { Figure } from "./SlideFigure";
import type { Held, Who } from "./SlideFigure";
import { RAYS } from "./SlideNightSky";
import { n1, place } from "./SlideScene";
import "./slide-concert.css";

/* What fills the hill while The Blessing Chord plays (SlideBackdrop.tsx): mountains far off,
   bright stars, the song itself, which rises from the band as a stave and goes round the
   words, and at the left the friends who listen.

   The words of the two songs stand between 118 and 1482 and reach down to 770. So the stave
   is bright only at the sides and faint over the words' heads, and the friends stay below
   them. It is one scene for every verse; only transforms and opacity move. */

/* ----- the stave ----- */

type Point = readonly [number, number];
/** The middle line: up the right side from the band, over the top and down the left. */
const WAY: readonly [Point, Point, Point, Point][] = [
  [
    [1392, 806],
    [1500, 716],
    [1590, 640],
    [1546, 470],
  ],
  [
    [1546, 470],
    [1506, 316],
    [1610, 92],
    [1330, 52],
  ],
  [
    [1330, 52],
    [1070, 14],
    [560, 74],
    [280, 50],
  ],
  [
    [280, 50],
    [-10, 26],
    [98, 262],
    [58, 400],
  ],
  [
    [58, 400],
    [28, 500],
    [96, 560],
    [150, 640],
  ],
];
/** The place `t` of the way along, 0 to 1, and which way is up from the line there. */
const on = (t: number) => {
  const along = Math.min(t * WAY.length, WAY.length - 1e-6);
  const [a, b, c, d] = WAY[Math.floor(along)];
  const k = along % 1;
  const m = 1 - k;
  const at = (i: 0 | 1) =>
    m ** 3 * a[i] + 3 * m * m * k * b[i] + 3 * m * k * k * c[i] + k ** 3 * d[i];
  const go = (i: 0 | 1) =>
    m * m * (b[i] - a[i]) + 2 * m * k * (c[i] - b[i]) + k * k * (d[i] - c[i]);
  const long = Math.hypot(go(0), go(1));
  return { x: at(0), y: at(1), ux: go(1) / long, uy: -go(0) / long };
};
/** Between two lines: it opens as it leaves the band and closes at its end. */
const gapAt = (t: number) => 3 + 8 * Math.sin(Math.PI * t) ** 0.55;
const line = (row: number) =>
  Array.from({ length: 91 }, (_, i) => {
    const t = i / 90;
    const { x, y, ux, uy } = on(t);
    const off = row * gapAt(t);
    return `${i ? "L" : "M"}${n1(x + ux * off)} ${n1(y + uy * off)}`;
  }).join("");
const STAVE = [-2, -1, 0, 1, 2].map(line).join("");

/** The notes on it: how far along, which line, and its kind. None over the words. */
const NOTES = [
  [0.1, 1, 0],
  [0.155, -1, 1],
  [0.215, 0, 2],
  [0.27, 1, 0],
  [0.33, -1, 1],
  [0.655, -1, 0],
  [0.735, 1, 1],
  [0.79, 0, 0],
  [0.845, -1, 2],
  [0.9, 1, 0],
] as const;
const HEADS = [
  <path key="0" d="M7 0V-34C10-25 20-24 17-12" />,
  <path key="1" d="M7 0V-30L31-36V-6M7-23 31-29" />,
  <path key="2" d="M7 0V-34" />,
];
const Song = () => (
  <>
    <svg
      className="ct-stave"
      viewBox="0 0 1600 900"
      style={place(0, 0, 1600, 900)}
    >
      <path d={STAVE} />
    </svg>
    {NOTES.map(([t, row, kind], i) => {
      const { x, y, ux, uy } = on(t);
      const nx = x + ux * row * gapAt(t);
      const ny = y + uy * row * gapAt(t);
      const beside = nx < 190 || nx > 1410;
      return (
        <svg
          key={t}
          className="ct-note"
          viewBox="-14 -44 52 58"
          style={
            {
              ...place(nx - 14, ny - 44, 52, 58),
              "--i": i,
              "--bright": beside ? 0.95 : 0.34,
            } as CSSProperties
          }
        >
          <g fill="none" stroke="currentColor" strokeWidth="3.400">
            {HEADS[kind]}
          </g>
          <g fill="currentColor">
            <ellipse rx="8" ry="6" transform="rotate(-20)" />
            {kind === 1 && (
              <ellipse rx="8" ry="6" transform="translate(24 -6) rotate(-20)" />
            )}
          </g>
        </svg>
      );
    })}
  </>
);

/* ----- the sky and the mountains ----- */

/** x, y, size: beside the words, clear of the stave. */
const STARS = [
  [150, 150, 30],
  [196, 330, 20],
  [122, 512, 24],
  [236, 214, 14],
  [1450, 176, 32],
  [1398, 300, 18],
  [1470, 420, 24],
  [1424, 566, 16],
  [214, 640, 16],
] as const;
/** They run on past the edges of a screen wider than the picture. */
const Mountains = () => (
  <svg
    className="xm-land ct-mountains"
    viewBox="0 600 1600 300"
    preserveAspectRatio="none"
  >
    <path
      className="ct-far"
      d="M0 742 96 690 168 726 286 640 352 688 402 664 520 752 640 706 742 762 860 716 968 770 1090 690 1158 726 1262 636 1340 696 1398 668 1500 738 1600 696V900H0Z"
    />
    <path
      className="ct-cap"
      d="M286 640 322 666 309 663 299 677 285 661 271 679 260 664 246 669ZM1262 636 1300 665 1287 663 1277 678 1262 661 1248 679 1238 665 1226 667Z"
    />
    <path
      className="ct-near"
      d="M0 800C120 752 220 760 340 796S560 760 700 792 900 806 1040 778 1260 756 1380 790 1540 772 1600 784V900H0Z"
    />
  </svg>
);

/* ----- those who listen ----- */

const CROWD: readonly {
  who: Who;
  x: number;
  y?: number;
  size: number;
  hold?: Held;
  arms?: "up" | "wave";
  move: string;
  joy?: boolean;
}[] = [
  { who: "bear", x: 250, y: 882, size: 0.62, arms: "up", move: "cr-sway" },
  {
    who: "fawn",
    x: 394,
    y: 882,
    size: 0.58,
    hold: "lantern",
    move: "cr-sway is-other",
  },
  {
    who: "penguin",
    x: 170,
    y: 882,
    size: 0.64,
    hold: "lantern",
    move: "cr-sway is-other",
    joy: true,
  },
  { who: "rabbit", x: 326, y: 886, size: 0.56, arms: "up", move: "cr-hop" },
  { who: "hedgehog", x: 456, y: 886, size: 0.56, move: "cr-sway", joy: true },
  {
    who: "cub",
    x: 516,
    y: 885,
    size: 0.54,
    arms: "wave",
    move: "cr-bob is-other",
  },
];
/** They come up from behind the snow once the band has gone to its side. */
export const Listeners = () =>
  CROWD.map(({ x, ...friend }) => (
    <div
      key={friend.who}
      className="ct-friend"
      style={
        // one after another from the left
        { "--i": CROWD.filter((other) => other.x < x).length } as CSSProperties
      }
    >
      <Figure {...friend} x={x} look={0.9} />
    </div>
  ));

/** Behind the hills. */
export const ConcertSky = () => (
  <div className="ct-sky">
    <Mountains />
    <i className="ct-glow" style={place(900, 690, 660, 300)} />
    <div className="ct-round">
      {STARS.map(([x, y, size], i) => (
        <svg
          key={x}
          className="ct-star"
          viewBox="0 0 100 100"
          style={
            {
              ...place(x - size / 2, y - size / 2, size, size),
              "--i": i,
            } as CSSProperties
          }
        >
          <path d={RAYS} />
        </svg>
      ))}
      <Song />
    </div>
  </div>
);
