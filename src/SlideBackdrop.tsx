import { memo } from "react";
import type { CSSProperties } from "react";
import type { SceneTheme } from "./domain";
import type { BandPlace } from "./slideDeck";
import { PLAYERS } from "./SlideBand";
import { ConcertSky, Listeners } from "./SlideConcert";
import { Fir } from "./SlideFir";
import "./slide-backdrop.css";

/* The scene behind slides that have no background of their own: Happy Christmas on a snowy
   hill, with a lit fir at each side and a little village. For The Blessing
   Chord's songs a band comes up from behind the snow: large in the middle under the
   song's name, then small at the right while its words are up. On the other pages it is
   gone.

   The words need the rest of the screen: the longest lines of the deck reach from 118 to
   1482 and down to about 795, so everything stays below or beside that. It stays put from
   page to page: nothing hangs from the top, and nothing steps aside for the words (the
   user's wish).

   It is a 1600 × 900 picture standing on the screen's foot, all of it drawn in code: the
   band is in SlideBand.tsx, the trees in SlideFir.tsx. Only transforms and opacity move, so
   the graphics card does it. */

const n1 = (n: number) => +n.toFixed(1);
/** A box of the picture; --u is one unit of it. */
const place = (x: number, y: number, w: number, h: number): CSSProperties => ({
  left: `calc(${n1(x)} * var(--u))`,
  top: `calc(${n1(y)} * var(--u))`,
  width: `calc(${n1(w)} * var(--u))`,
  height: `calc(${n1(h)} * var(--u))`,
});

/** The same picture on every screen: no Math.random. */
function dice(seed: number) {
  let a = seed;
  return () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
}

/* ----- the band ----- */

/** Where each stands and how tall while the words are up, in the order of PLAYERS: close
    together at the right. */
const SPOTS = [
  { x: 1050, h: 91, sunk: -5 },
  { x: 1302, h: 94, sunk: -1 },
  { x: 1141, h: 95, sunk: 2 },
  { x: 1220, h: 101, sunk: 3 },
  { x: 1394, h: 94, sunk: 2 },
];
/** And in a row under the song's name, whose words reach down to 590. */
const ROW = [
  { x: 332, h: 226 },
  { x: 1250, h: 222 },
  { x: 566, h: 226 },
  { x: 796, h: 244 },
  { x: 1002, h: 226 },
];
const FLOOR = 890;
/** Turns one of SPOTS into its place in ROW (slide-backdrop.css). */
const inRow = (i: number) => {
  const { x, h, sunk } = SPOTS[i];
  return {
    "--row-x": ROW[i].x - x,
    "--row-y": -2 - sunk,
    "--row-size": +(ROW[i].h / h).toFixed(3),
  };
};
const Band = () =>
  PLAYERS.map(({ who, Figure, w, foot }, i) => {
    const { x, h, sunk = 0 } = SPOTS[i];
    return (
      <div
        key={who}
        className={`xm-player is-${who}`}
        style={
          {
            ...place(x - (h * foot) / 200, FLOOR + sunk - h, (h * w) / 200, h),
            "--i": i,
            "--foot": `${(foot / w) * 100}%`,
            ...inRow(i),
          } as CSSProperties
        }
      >
        <div className="xm-groove">
          <Figure />
        </div>
      </div>
    );
  });

/** The rug they all stand on, which makes one group of them. */
const Rug = () => (
  <svg className="xm-rug" viewBox="0 0 480 40" style={place(995, 862, 480, 40)}>
    <ellipse cx="240" cy="22" rx="236" ry="17" fill="#6f2833" />
    <ellipse cx="240" cy="21" rx="226" ry="14" fill="#8f3a42" />
    <ellipse
      cx="240"
      cy="21"
      rx="212"
      ry="11.500"
      fill="none"
      stroke="#dcae5a"
      strokeWidth="1.800"
    />
  </svg>
);

const NOTES = [
  "M4 17V3L14 1V14M4 5.500 14 3.500",
  "M6 17V2C8 5 12 5 11 10",
] as const;
/** Beside the players' heads, never over the words' last line for long. */
const notes = [
  { x: 1096, y: 812, kind: 0 },
  { x: 1346, y: 808, kind: 1 },
  { x: 1002, y: 818, kind: 1 },
  { x: 1256, y: 802, kind: 0 },
  { x: 1452, y: 810, kind: 0 },
  { x: 1172, y: 804, kind: 1 },
];
const rowNotes = [
  { x: 454, y: 668, kind: 0 },
  { x: 1118, y: 650, kind: 1 },
  { x: 232, y: 690, kind: 1 },
  { x: 890, y: 640, kind: 0 },
  { x: 1376, y: 684, kind: 0 },
  { x: 676, y: 646, kind: 1 },
];
const Notes = ({
  at,
  className,
  s = 1,
}: {
  at: typeof notes;
  className: string;
  s?: number;
}) =>
  at.map(({ x, y, kind }, i) => (
    <svg
      key={i}
      className={`xm-note ${className}`}
      viewBox="-1 0 18 20"
      style={{ ...place(x, y, 15 * s, 17 * s), "--i": i } as CSSProperties}
    >
      <path d={NOTES[kind]} />
      <ellipse cx="2.600" cy="17" rx="2.600" ry="2" />
      {kind === 0 && <ellipse cx="12.600" cy="14" rx="2.600" ry="2" />}
    </svg>
  ));

/* ----- the hill, the village and the firs ----- */

/* The hills run on to the edges of a screen wider than the picture. */
const Hills = () => (
  <svg className="xm-land" viewBox="0 780 1600 120" preserveAspectRatio="none">
    <path
      className="xm-hill-far"
      d="M0 838C160 806 300 812 470 834S760 846 930 824 1270 806 1400 822 1540 836 1600 828V900H0Z"
    />
    <path
      className="xm-hill-near"
      d="M0 862C180 846 330 852 520 862S900 866 1080 854 1430 846 1600 860V900H0Z"
    />
  </svg>
);
/** The snow in front, which the band comes up from behind. */
const Snow = () => (
  <svg className="xm-land" viewBox="0 780 1600 120" preserveAspectRatio="none">
    <path
      className="xm-snow"
      d="M0 882C130 878 260 888 420 886S700 883 860 886 1180 889 1330 885 1520 880 1600 883V900H0Z"
    />
  </svg>
);

/** Small houses mid-way, left of the band. */
const houses = [
  { x: 436, y: 868, s: 0.95, wall: "#7d3a40", smoke: true },
  { x: 480, y: 871, s: 0.72, wall: "#6d5a45", smoke: false },
  { x: 584, y: 871, s: 0.85, wall: "#5c6b52", smoke: false },
  { x: 622, y: 869, s: 1, wall: "#84604a", smoke: true },
  { x: 742, y: 869, s: 0.95, wall: "#6d5a45", smoke: false },
  { x: 782, y: 870, s: 0.78, wall: "#7d3a40", smoke: true },
];
/** More of them at the right, gone while the band stands there. */
const farHouses = [
  { x: 976, y: 868, s: 0.9, wall: "#84604a" },
  { x: 1082, y: 866, s: 1, wall: "#5c6b52" },
  { x: 1124, y: 868, s: 0.76, wall: "#7d3a40" },
  { x: 1280, y: 864, s: 0.95, wall: "#7d3a40" },
  { x: 1322, y: 866, s: 0.8, wall: "#6d5a45" },
];
/** Small firs on the hills: where each stands and how tall it is. */
const saplings = [
  [146, 864, 38],
  [312, 862, 32],
  [342, 864, 26],
  [398, 866, 30],
  [522, 866, 34],
  [546, 868, 24],
  [672, 868, 30],
  [702, 868, 36],
  [828, 868, 34],
  [872, 867, 26],
  [928, 864, 32],
  [1030, 862, 36],
  [1128, 861, 28],
  [1236, 859, 36],
  [1346, 858, 30],
  [1462, 860, 36],
  [1490, 862, 26],
] as const;
const sapling = (x: number, y: number, h: number) =>
  [0, 0.27, 0.52]
    .map((up, i) => {
      const w = h * (0.3 - i * 0.07);
      const foot = y - h * up;
      return `M${n1(x - w)} ${n1(foot)}L${n1(x)} ${n1(foot - h * 0.48)} ${n1(x + w)} ${n1(foot)}Q${x} ${n1(foot + h * 0.07)} ${n1(x - w)} ${n1(foot)}Z`;
    })
    .join("");
export const House = ({
  x,
  y,
  s,
  wall,
}: {
  x: number;
  y: number;
  s: number;
  wall: string;
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M6-34h6v12h-6Z" fill="#4c3a34" />
    <path d="M-15 0V-18L0-31 15-18V0Z" fill={wall} />
    <path d="M-3 0v-10h7V0Z" fill="#3b2a24" />
    <path
      d="M-19-16-1.500-33Q0-34.500 1.500-33L19-16Q17-13 13.500-15L0-27.500-13.500-15Q-17-13-19-16ZM5-36h8v3H5Z"
      className="xm-roof"
    />
    <path d="M-12-13h6v7h-6ZM7.500-13h5v7h-5ZM-2-21h4v4h-4Z" fill="#ffd98a" />
  </g>
);
const Village = () => (
  <>
    <svg
      className="xm-village"
      viewBox="100 800 1420 80"
      style={place(100, 800, 1420, 80)}
    >
      <path
        className="xm-sapling"
        d={saplings.map(([x, y, h]) => sapling(x, y, h)).join("")}
      />
      <g className="xm-houses">
        {houses.map((house) => (
          <g key={house.x} className={house.x < 500 ? "xm-near-houses" : ""}>
            <House {...house} />
          </g>
        ))}
      </g>
      <g className="xm-far-houses">
        {farHouses.map((house) => (
          <House key={house.x} {...house} />
        ))}
      </g>
    </svg>
    {houses
      .filter(({ smoke }) => smoke)
      .flatMap(({ x, y, s }, n) =>
        [0, 1, 2].map((puff) => (
          <i
            key={`${x}-${puff}`}
            className={`xm-smoke ${x < 500 ? "is-near" : ""}`}
            style={
              {
                ...place(x + 5 * s, y - 42 * s, 8, 8),
                "--delay": `${-(puff * 2 + n * 0.7)}s`,
              } as CSSProperties
            }
          />
        )),
      )}
  </>
);

/* ----- the sky ----- */

const stars = (() => {
  const roll = dice(4021);
  return Array.from({ length: 70 }, () => ({
    x: n1(roll() * 1600),
    y: n1(14 + roll() ** 1.3 * 660),
    r: n1(0.6 + roll() * 0.9),
    o: n1(0.3 + roll() * 0.5),
  }));
})();

/** The first few fall in every theme; the rest only in the snow. */
const flakes = (() => {
  const roll = dice(913);
  return Array.from({ length: 46 }, (_, i) => ({
    className: i < 14 ? "" : "is-heavy",
    style: {
      left: `${n1(roll() * 100)}%`,
      "--s": n1(0.4 + roll() * 0.6),
      "--o": n1(0.35 + roll() * 0.4),
      "--duration": `${n1(13 + roll() * 10)}s`,
      "--delay": `${n1(-roll() * 23)}s`,
    } as CSSProperties,
  }));
})();

export const SlideBackdrop = memo(function SlideBackdrop({
  theme,
  band: playing,
}: {
  theme: SceneTheme;
  /** Where the band plays, if it does (bandOn). */
  band: BandPlace | null;
}) {
  return (
    <div
      className={`slide-backdrop xm-${theme} ${playing ? `has-band is-${playing}` : ""}`}
      aria-hidden="true"
    >
      <div className="xm-sky" />
      <div className="xm-sky xm-sky-night" />
      <div className="xm-picture">
        <svg
          className="xm-stars"
          viewBox="0 0 1600 700"
          style={place(0, 0, 1600, 700)}
        >
          {stars.map(({ x, y, r, o }, i) => (
            <circle key={i} cx={x} cy={y} r={r} opacity={o} />
          ))}
        </svg>
        <ConcertSky />
        <Hills />
        <Village />
        <Fir style={place(-94, 566, 214, 330)} />
        <Fir style={place(1480, 566, 214, 330)} flip />
        <Notes at={notes} className="for-side" />
        <Notes at={rowNotes} className="for-middle" s={2} />
        <Rug />
        <Band />
        <Listeners />
        <Snow />
      </div>
      <div className="xm-snowfall">
        {flakes.map(({ className, style }, i) => (
          <i key={i} className={className} style={style} />
        ))}
      </div>
    </div>
  );
});
