import type { CSSProperties, ReactNode } from "react";
import { Fir } from "./SlideFir";
import { dice, n1, Part, place } from "./SlideScene";
import "./slide-joy-land.css";

/* The sky and the land of "ความสุขเปรมปรีดิ์มีแก่ชาวโลก" (SlideHymn.tsx), after its words: a
   morning whose rays spread over the whole sky ("รังสีชอบธรรมประจักษ์แก่ตา"), mountains, a
   field and a stream that rejoice with everyone, and along the round edge of the earth the
   homes of people from many lands ("ชาวโลก").

   The verses reach down to 705 and nearly to both sides, so the homes stay below 730 and what
   is behind the words is faint. */

/* ----- the sky ----- */

const CLOUD =
  "M14 60C0 58 2 42 18 42 24 26 46 22 58 32 70 8 108 4 124 26 138 14 164 18 170 34 190 28 210 38 208 52 206 60 198 60 190 60Z";
/** x, y, width, and seconds from one side to the other. */
const CLOUDS = [
  [-66, 196, 230, 44],
  [44, 318, 128, 36],
  [1448, 178, 236, 50],
  [1412, 330, 132, 38],
] as const;
/** Far birds: x, y, width. */
const BIRDS = [
  [96, 446, 34],
  [142, 424, 24],
  [60, 486, 22],
  [1472, 452, 32],
  [1526, 480, 24],
  [1436, 492, 20],
] as const;
export const JoySky = () => (
  <>
    {CLOUDS.map(([x, y, w, time]) => (
      <svg
        key={x}
        className="jl-cloud"
        viewBox="0 0 210 62"
        style={
          {
            ...place(x, y, w, (w * 62) / 210),
            "--time": `${time}s`,
          } as CSSProperties
        }
      >
        <path d={CLOUD} className="jl-cloud-lit" transform="translate(0 4)" />
        <path d={CLOUD} className="jl-cloud-body" />
      </svg>
    ))}
  </>
);

/* ----- the mountains ----- */

type Point = readonly [number, number];
/** Valley, peak, valley…, lowest in the middle, where the light comes up. */
const RIDGE: readonly Point[] = [
  [-1700, 800],
  [-1300, 660],
  [-1000, 740],
  [-640, 640],
  [-380, 730],
  [-170, 652],
  [-20, 726],
  [92, 660],
  [206, 748],
  [332, 716],
  [462, 768],
  [560, 738],
  [664, 776],
  [936, 776],
  [1042, 736],
  [1138, 766],
  [1266, 712],
  [1392, 746],
  [1512, 654],
  [1630, 728],
  [1790, 646],
  [2000, 732],
  [2260, 642],
  [2620, 742],
  [2920, 660],
  [3300, 800],
];
const isPeak = (i: number) =>
  i > 0 && i < RIDGE.length - 1 && RIDGE[i][1] < RIDGE[i - 1][1];
const PEAKS = RIDGE.flatMap((peak, i) =>
  isPeak(i) ? [{ peak, left: RIDGE[i - 1], right: RIDGE[i + 1] }] : [],
);
const between = ([ax, ay]: Point, [bx, by]: Point, t: number): Point => [
  ax + (bx - ax) * t,
  ay + (by - ay) * t,
];
const to = (points: readonly Point[]) =>
  `M${points.map(([x, y]) => `${n1(x)} ${n1(y)}`).join("L")}Z`;
/** The side of each that the morning falls on. */
const LIT = PEAKS.map(({ peak, left, right }) => {
  const side = peak[0] < 800 ? right : left;
  const [dx, dy] = [side[0] - peak[0], side[1] - peak[1]];
  return to([
    peak,
    side,
    // The next one stands in front of it.
    [side[0] - Math.sign(dx) * 96, side[1] + 70],
    [peak[0] + dx * 0.3, side[1] + 70],
    [peak[0] + dx * 0.2, peak[1] + dy * 0.9],
    [peak[0] + dx * 0.28, peak[1] + dy * 0.55],
  ]);
}).join("");
const CAPS = PEAKS.map(({ peak, left, right }) => {
  const [a, b] = [between(peak, left, 0.36), between(peak, right, 0.36)];
  const mid = (t: number, down: number): Point => {
    const [x, y] = between(a, b, t);
    return [x, y + down];
  };
  return to([peak, b, mid(0.76, -9), mid(0.54, 7), mid(0.3, -8), a]);
}).join("");

/* ----- the homes ----- */

/** The round edge of the earth. */
const crest = (x: number) => {
  const t = Math.min(x, 1600 - x) / 800;
  return 812 - 72 * t + 36 * t * t;
};
const LIGHT = "#ffd98a";
/** Each about 40 tall, 0,0 in the middle of its foot. */
const HOMES: Record<string, ReactNode> = {
  // On posts, with a steep roof whose ends curve up.
  thai: (
    <>
      <path d="M-15 0V-13H-11V0ZM-2 0V-13H2V0ZM11 0V-13H15V0Z" fill="#4c3427" />
      <path d="M-18-13V-25H18V-13Z" fill="#8a5a3c" />
      <path d="M-11-22H-4V-15H-11ZM4-22H11V-15H4Z" fill={LIGHT} />
      <path
        d="M-25-23Q-15-28-9-42L0-47 9-42Q15-28 25-23L22-21H-22Z"
        fill="#7d3a40"
      />
      <path
        d="M-19-24Q-9-29 0-43 9-29 19-24"
        fill="none"
        stroke="#d2ad62"
        strokeWidth="2"
      />
    </>
  ),
  yurt: (
    <>
      <path d="M-22 0V-17H22V0Z" fill="#e4d6ba" />
      <path d="M-26-16Q-12-30 0-32 12-30 26-16Z" fill="#cdb98f" />
      <path d="M-22-13H22" stroke="#a13a45" strokeWidth="3" />
      <path d="M-6 0V-13H6V0Z" fill={LIGHT} />
      <path d="M-5-31H5V-35H-5Z" fill="#8a6244" />
    </>
  ),
  // A tall one from the north.
  gable: (
    <>
      <path d="M9-30H14V-43H9Z" fill="#4c3a34" />
      <path d="M-15 0V-24L0-40 15-24V0Z" fill="#9a4038" />
      <path d="M-20-21 0-43 20-21 16-19 0-36-16-19Z" fill="#efe3cb" />
      <path d="M-10-19H-3V-11H-10ZM3-19H10V-11H3Z" fill={LIGHT} />
      <path d="M-4 0V-8H4V0Z" fill="#3b2a24" />
    </>
  ),
  mill: (
    <>
      <path d="M-12 0-8-32H8L12 0Z" fill="#d9c8a8" />
      <path d="M3-32H8L12 0H6Z" fill="#a08c6c" />
      <path d="M-10-31Q0-46 10-31Z" fill="#6d4a40" />
      <path d="M-4 0V-9H4V0ZM-3-23H3V-17H-3Z" fill={LIGHT} />
    </>
  ),
  // Round, under thatch.
  hut: (
    <>
      <path d="M-16 0V-16H16V0Z" fill="#a8764c" />
      <path d="M-25-12Q-9-24 0-41 9-24 25-12Q0-6-25-12Z" fill="#c2a05c" />
      <path
        d="M-14-15-4-33M0-12V-34M14-15 4-33"
        stroke="#93753c"
        strokeWidth="2"
      />
      <path d="M-5 0V-9H5V0Z" fill={LIGHT} />
    </>
  ),
  chapel: (
    <>
      <path d="M-8 0V-20L7-31 22-20V0Z" fill="#e9dfca" />
      <path d="M-12-18 7-34 26-18 22-16 7-28-8-16Z" fill="#4f6a62" />
      <path d="M-20 0V-30H-7V0Z" fill="#f3ead8" />
      <path d="M-22-29-13.500-43-5-29Z" fill="#4f6a62" />
      <path
        d="M-13.500-52V-42M-17-48.500H-10"
        stroke="#d2ad62"
        strokeWidth="2"
      />
      <path d="M-16-24H-11V-17H-16ZM3-15H11V0H3Z" fill={LIGHT} />
    </>
  ),
  // Two roofs of tiles, one over the other.
  tiled: (
    <>
      <path d="M-17 0V-14H17V0Z" fill="#a13f3c" />
      <path d="M-10-20V-30H10V-20Z" fill="#a13f3c" />
      <path
        d="M-27-13Q-16-16-13-22H13Q16-16 27-13L24-11H-24ZM-19-28Q-10-31-6-39H6Q10-31 19-28L16-26H-16Z"
        fill="#36574f"
      />
      <path d="M-5 0V-9H5V0ZM-6-26H6V-22H-6Z" fill={LIGHT} />
      <path d="M-13-9H-8V-3H-13ZM8-9H13V-3H8Z" fill={LIGHT} />
    </>
  ),
  igloo: (
    <>
      <path d="M-23 0C-23-16-13-27 0-27S23-16 23 0Z" fill="#d6e4ec" />
      <path d="M6-26C16-24 23-13 23 0H13C15-11 12-20 6-26Z" fill="#9db4c6" />
      <path
        d="M-20-10H20M-14-19H14M-8-10V0M8-19V-10"
        stroke="#a3b9ca"
        strokeWidth="1.600"
      />
      <path d="M-9 0V-6Q-9-13-1-13T7-6V0Z" fill={LIGHT} />
    </>
  ),
  // Flat roofs of clay, one behind the other.
  clay: (
    <>
      <path d="M-3 0V-34H18V0Z" fill="#b98a5c" />
      <path d="M-21 0V-21H7V0Z" fill="#d2a675" />
      <path d="M-23-24H9V-20H-23ZM-5-37H20V-33H-5Z" fill="#94673f" />
      <path
        d="M-13 0V-8Q-13-12-9-12T-5-8V0ZM9-28H14V-21H9ZM-1-15H4V-9H-1Z"
        fill={LIGHT}
      />
    </>
  ),
};
/** The snow on their roofs: a little at the top, and what the snow theme adds to it. */
const ROOFS: Record<string, readonly [string, string]> = {
  thai: [
    "M-9-42 0-48 9-42Q11-37 13-34 8-36 5-33 1-36-3-33-8-36-13-34-11-37-9-42Z",
    "M-12-36Q-16-28-25-23.500-19-21-15-25-10-21-6-25-1-21 4-25 9-21 14-25 19-21 25-23.500 16-28 12-36 0-40-12-36Z",
  ],
  yurt: [
    "M-14-27Q-6-33 0-33T14-27Q8-24 4-27-2-24-6-27-10-24-14-27Z",
    "M-14-28Q-22-22-26-16-20-14-16-18-10-14-4-18 2-14 8-18 14-14 18-18 22-14 26-16 22-22 14-28 0-31-14-28Z",
  ],
  gable: [
    "M-9-34 0-44 9-34Q6-31 3-34L0-37-3-34Q-6-31-9-34Z",
    "M-9-35-21-21Q-17-17-13-21L-5-31ZM9-35 21-21Q17-17 13-21L5-31Z",
  ],
  mill: [
    "M-7-36Q0-46 7-36 3-33 0-36-3-33-7-36Z",
    "M-7-37-10-31Q-6-28-3-31 0-28 3-31 6-28 10-31L7-37Z",
  ],
  hut: [
    "M-9-27Q-4-33 0-42 4-33 9-27 5-24 2-28-2-24-5-28-7-25-9-27Z",
    "M-8-28Q-15-18-25-12-20-9-15-14-9-9-4-14 1-9 6-14 12-9 17-14 21-9 25-12 15-18 8-28Z",
  ],
  chapel: [
    "M-18-36-13.500-44-9-36Q-13-33-18-36ZM0-27 7-35 14-28Q10-25 7-29 4-25 0-27Z",
    "M-18-37-22-29Q-18-26-14-29-9-26-5-29L-9-37ZM13-29 26-18Q21-14 17-19L9-26Z",
  ],
  tiled: [
    "M-6-39H6Q8-34 12-32 6-30 2-33-3-30-7-33-9-31-12-32-8-34-6-39Z",
    "M-10-33-19-28Q-15-25-11-28H11Q15-25 19-28L10-33ZM-15-18Q-19-15-27-13-22-10-17-14-11-10-6-14H6Q11-10 17-14 22-10 27-13 19-15 15-18Z",
  ],
  igloo: [
    "M-13-22Q0-32 13-22 7-20 3-23-4-19-13-22Z",
    "M-12-23Q-20-17-22-8-17-9-14-14-8-13-5-18 3-14 8-18 14-10 22-8 20-17 12-23 0-27-12-23Z",
  ],
  clay: [
    "M-5-39H20V-36Q15-33 11-36 4-33-5-36ZM-23-26H-5V-23Q-13-20-23-23Z",
    "M-23-26H9V-23Q5-19 0-22-6-18-12-22-18-18-23-22ZM-5-39H20V-35Q14-31 8-35 1-31-5-35Z",
  ],
};
/** From left to right: which, and where. */
const STREET = [
  ["yurt", 244],
  ["thai", 352],
  ["gable", 462],
  ["mill", 570],
  ["hut", 676],
  ["chapel", 800],
  ["tiled", 926],
  ["igloo", 1034],
  ["clay", 1142],
  ["thai", 1250],
  ["gable", 1354],
] as const;
/** The trees between them: a round one, a fir, a palm. */
const TREES = [
  [298, 0],
  [406, 2],
  [516, 1],
  [622, 0],
  [736, 1],
  [864, 1],
  [980, 0],
  [1088, 1],
  [1196, 2],
  [1302, 0],
] as const;
const TREE = [
  "M-1.500 0V-9H1.500V0ZM0-27C8-27 11-21 10-16 9-10 5-7 0-7S-9-10-10-16C-11-21-8-27 0-27Z",
  "M-1.500 0V-6H1.500V0ZM0-31 11-5H-11Z",
  "M-1.500 0Q1-12-1-23H2Q4-12 1.500 0ZM0-24C5-32 12-31 15-24 9-27 5-26 1-22 7-23 11-19 11-14 7-19 3-21 0-21-3-21-7-19-11-14-11-19-7-23-1-22-5-26-9-27-15-24-12-31-5-32 0-24Z",
];

/** The mill's sails, which turn slowly. */
const Sails = () => (
  <Part
    on={{ x: 570, y: crest(570) + 3, s: 1 }}
    box={[-24, -56, 48, 48]}
    pin={[0, -32]}
    className="jl-sails"
  >
    <path
      d="M0-32V-54M0-32V-10M0-32H-22M0-32H22"
      stroke="#5b3f2f"
      strokeWidth="2"
    />
    <path
      d="M1-53H7V-37H1ZM-1-11H-7V-27H-1ZM21-31V-25H5V-31ZM-21-33V-39H-5V-33Z"
      fill="#f3ead8"
    />
  </Part>
);

/* ----- all of it ----- */

/** Flecks of the light that rise from the land, at both sides of the words. */
const flecks = (() => {
  const roll = dice(1719);
  return Array.from({ length: 18 }, (_, i) => ({
    ...place(i % 2 ? 60 + roll() * 330 : 1210 + roll() * 330, 770, 7, 7),
    "--late": `${n1(-roll() * 10)}s`,
    "--x": n1((roll() - 0.5) * 80),
    "--y": n1(-(120 + roll() * 240)),
  })) as CSSProperties[];
})();

export const JoyLand = () => (
  <>
    <i className="jl-glow" style={place(-100, 330, 1800, 900)} />
    <i className="jl-rays" style={place(-700, -720, 3000, 1500)} />
    {BIRDS.map(([x, y, w], i) => (
      <svg
        key={x}
        className="jl-bird"
        viewBox="0 0 40 16"
        style={
          {
            ...place(x, y, w, w * 0.4),
            "--late": `${-i * 2.3}s`,
          } as CSSProperties
        }
      >
        <path d="M2 5Q12 0 20 12 28 0 38 5 28 5 20 15 12 5 2 5Z" />
      </svg>
    ))}
    <svg
      className="sc-still"
      viewBox="0 640 1600 260"
      style={place(0, 640, 1600, 260)}
    >
      <path
        className="jl-ridge"
        d={to([...RIDGE, [3300, 960], [-1700, 960]])}
      />
      <path className="jl-ridge-lit" d={LIT} />
      <path className="sc-roof" d={CAPS} />
      <path
        className="jl-earth"
        d="M-1700 880C-900 866-300 834 0 812Q400 776 800 776T1600 812C1900 834 2500 866 3300 880V960H-1700Z"
      />
      {/* a field at the left, a stream at the right */}
      <path
        className="jl-field"
        d="M96 852C150 822 240 800 344 792L436 838C330 838 210 848 96 852Z"
      />
      <path
        className="jl-furrows"
        d="M132 850C184 822 254 803 326 795M190 847C236 822 288 806 342 797M252 844C290 824 326 811 362 803M318 841C342 827 366 818 386 813"
      />
      <path
        className="jl-stream"
        d="M1204 790C1250 796 1262 802 1240 808 1206 816 1236 824 1290 828 1340 832 1330 842 1282 852H1380C1420 838 1392 824 1330 820 1284 816 1262 812 1282 806 1300 800 1262 792 1204 790Z"
      />
      {TREES.map(([x, kind]) => (
        <path
          key={x}
          className="jl-tree"
          d={TREE[kind]}
          transform={`translate(${x} ${n1(crest(x) + 4)})`}
        />
      ))}
      {STREET.map(([home, x]) => (
        <g key={x} transform={`translate(${x} ${n1(crest(x) + 3)})`}>
          {HOMES[home]}
          <path className="sc-roof is-heap" d={ROOFS[home][1]} />
          <path className="sc-roof" d={ROOFS[home][0]} />
        </g>
      ))}
    </svg>
    <Sails />
    {flecks.map((style, i) => (
      <i key={i} className="hy-light" style={style} />
    ))}
    <svg
      className="sc-still"
      viewBox="0 800 1600 100"
      style={place(0, 800, 1600, 100)}
    >
      <path
        className="sc-snow"
        d="M-1700 866C-900 856-200 866 60 862 300 854 520 836 800 834 1080 836 1300 854 1540 862 1900 866 2600 856 3300 866V960H-1700Z"
      />
    </svg>
    {/* on the same spots as on the other pages */}
    <Fir style={place(-94, 566, 214, 330)} />
    <Fir style={place(1480, 566, 214, 330)} flip />
    <svg
      className="sc-still"
      viewBox="0 840 1600 60"
      style={place(0, 840, 1600, 60)}
    >
      <path
        className="sc-drift"
        d="M-1700 886C-900 876-200 882 100 884 460 886 660 878 800 878S1100 886 1400 890C1900 886 2700 884 3300 890V960H-1700Z"
      />
    </svg>
  </>
);
