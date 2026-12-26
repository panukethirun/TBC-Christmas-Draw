import type { CSSProperties } from "react";
import { RAYS } from "./SlideNightSky";
import { dice, n1 } from "./SlideScene";
import "./i-am-a-c-sky.css";

/* The sky over the piano of "I am a C", through the intro: banks of cloud behind the
   piano, two constellations that make a treble clef and a pair of notes, and now and then a
   shooting star. By day a warm light stands behind the clouds, and by night the Milky Way. Only sky: no village and no trees (the user's wish).
   Whatever is bright stays beside the song's name. The stars themselves are those of every
   song (PerformanceStars.tsx). When the singing starts the
   constellations and the banks leave with the piano, and the single clouds rise to the top
   of the stage, clear of the lyrics and of the level meter. */

type Point = readonly [x: number, y: number];

/** From the curl in the middle, round, up over the top and down the stem. */
const CLEF: Point[] = [
  [50, 160],
  [40, 142],
  [54, 125],
  [75, 133],
  [82, 155],
  [66, 177],
  [38, 175],
  [18, 152],
  [24, 121],
  [46, 93],
  [66, 64],
  [68, 34],
  [56, 14],
  [44, 36],
  [48, 82],
  [57, 140],
  [66, 198],
  [55, 221],
  [36, 214],
  [40, 198],
];
/** Two heads, each with its stem, and the beam between the stems. */
const head = (x: number, y: number) =>
  `M${x} ${y}A19 13 -18 1 1 ${x - 36} ${y + 11}A19 13 -18 1 1 ${x} ${y}Z`;
const PAIR_LINE = `${head(48, 146)}${head(142, 128)}M48 146V34L142 16V128M48 50 142 32`;
const PAIR: Point[] = [
  [48, 34],
  [48, 92],
  [48, 146],
  [30, 134],
  [12, 157],
  [142, 16],
  [142, 74],
  [142, 128],
  [124, 116],
  [106, 139],
  [95, 25],
];

/** A smooth line through the points. */
const curve = (points: Point[]) =>
  points
    .map((point, i) => {
      if (i === 0) return `M${point.join(" ")}`;
      const from = points[i - 1];
      const before = points[i - 2] ?? from;
      const after = points[i + 1] ?? point;
      const lean = (axis: 0 | 1) => [
        from[axis] + (point[axis] - before[axis]) / 6,
        point[axis] - (after[axis] - from[axis]) / 6,
      ];
      const [ax, bx] = lean(0);
      const [ay, by] = lean(1);
      return `C${n1(ax)} ${n1(ay)} ${n1(bx)} ${n1(by)} ${point.join(" ")}`;
    })
    .join("");

const Constellation = ({
  line,
  stars,
  box,
  name,
  late,
}: {
  line: string;
  stars: Point[];
  box: string;
  name: string;
  late: number;
}) => (
  <svg className={`iac-figure is-${name}`} viewBox={box}>
    <path className="iac-figure-line" d={line} />
    {[0, 1].map((turn) => (
      <g
        key={turn}
        className="iac-figure-stars"
        style={{ "--late": `${-(late + turn * 2.1)}s` } as CSSProperties}
      >
        {stars.map(([x, y], i) => {
          if (i % 2 !== turn) return null;
          // A few have rays; the others are small and round.
          if (i % 5 !== 0) return <circle key={i} cx={x} cy={y} r={1.9} />;
          return (
            <path
              key={i}
              d={RAYS}
              transform={`translate(${x - 9} ${y - 9}) scale(0.18)`}
            />
          );
        })}
      </g>
    ))}
  </svg>
);

/** A bank of cloud: flat round tops side by side, a large one between small ones, high at
    both sides and low in the middle. */
const bank = (seed: number, middle: number, side: number, size: number) => {
  const roll = dice(seed);
  const top = (x: number) =>
    middle - (middle - side) * Math.min(1, Math.abs(x - 800) / 800) ** 1.7;
  let x = -160;
  let d = `M${x} 900V${n1(top(x))}`;
  for (let i = 0; x < 1760; i++) {
    const w = size * (i % 2 ? 0.42 + roll() * 0.3 : 1 + roll() * 0.6);
    const next = x + w;
    const y = top(next) + (i % 2 ? 0.02 : 0.16) * size * (roll() - 0.5) * 2;
    d += `A${n1(w * 0.53)} ${n1(w * 0.36)} 0 0 1 ${n1(next)} ${n1(y)}`;
    x = next;
  }
  return `${d}V900Z`;
};
const BANKS = [
  bank(1409, 676, 622, 175),
  bank(2203, 696, 656, 155),
  bank(3301, 712, 682, 135),
];
const CLOUD =
  "M20 60C4 60 2 44 20 42 40 40 52 42 70 38 82 18 116 12 138 26 156 10 196 12 208 32 236 26 262 32 270 42 296 40 318 44 318 52 318 60 300 60 284 60Z";

export const IAmACSky = () => (
  <div className="iac-sky">
    <i className="iac-glow" />
    <i className="iac-milky" />
    <i className="iac-milky is-core" />
    <Constellation
      name="clef"
      line={curve(CLEF)}
      stars={CLEF}
      box="0 0 100 236"
      late={0}
    />
    <Constellation
      name="pair"
      line={PAIR_LINE}
      stars={PAIR}
      box="0 0 160 176"
      late={1.2}
    />
    <i className="iac-falling" />
    <i className="iac-falling is-late" />
    {["left", "right", "high", "rising", "rising-late"].map((side) => (
      <svg key={side} className={`iac-cloud is-${side}`} viewBox="0 0 320 66">
        <path d={CLOUD} />
      </svg>
    ))}
    <div className="iac-banks">
      {BANKS.map((d, i) => (
        <svg
          key={i}
          className={`iac-bank is-${i}`}
          viewBox="0 0 1600 900"
          preserveAspectRatio="xMidYMax slice"
        >
          <defs>
            <linearGradient id={`iac-bank-${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop className="iac-lit" offset="0" />
              <stop className="iac-body" offset=".34" />
            </linearGradient>
          </defs>
          <path d={d} fill={`url(#iac-bank-${i})`} />
        </svg>
      ))}
    </div>
  </div>
);
