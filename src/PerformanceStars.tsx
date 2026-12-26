import type { CSSProperties } from "react";
import { dice, n1 } from "./SlideScene";
import { RAYS } from "./SlideNightSky";
import "./performance-stars.css";

/* The stars over "Sleigh Ride", "Lift Up Your Voice" and "Celebration", at night and in the
   snow. By day the sky is plain. They stand behind everything else, thickest at the top, and thin out
   towards the light at the foot of the stage. */

/** Stars as dots of one line, so that a whole group is a single shape. */
const dots = (seed: number, count: number) => {
  const roll = dice(seed);
  return Array.from(
    { length: count },
    () => `M${n1(roll() * 1600)} ${n1(6 + roll() ** 1.4 * 680)}h0`,
  ).join("");
};
const RESTING = [
  { d: dots(3119, 150), w: 1.9 },
  { d: dots(887, 46), w: 3 },
];
const TWINKLING = [
  { d: dots(6271, 20), w: 3.6 },
  { d: dots(4493, 20), w: 4.2 },
  { d: dots(9337, 18), w: 3.8 },
];
/** The brighter ones, with rays: x, y, size. All clear of the song's name. */
const BRIGHT = [
  [92, 318, 30],
  [286, 122, 38],
  [438, 268, 22],
  [604, 84, 26],
  [1010, 132, 32],
  [1148, 306, 22],
  [1446, 352, 34],
  [1540, 196, 22],
] as const;

const late = (seconds: number) =>
  ({ "--late": `${-seconds}s` }) as CSSProperties;

export const PerformanceStars = () => (
  <div className="perf-stars">
    {/* Filled like a photograph, so the stars stay round on any screen. */}
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMin slice">
      {RESTING.map(({ d, w }) => (
        <path key={w} d={d} strokeWidth={w} />
      ))}
    </svg>
    {TWINKLING.map(({ d, w }, i) => (
      <svg
        key={w}
        className="is-twinkling"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMin slice"
        style={late(i * 1.6)}
      >
        <path d={d} strokeWidth={w} />
        {BRIGHT.filter((_, at) => at % 3 === i).map(([x, y, size]) => (
          <path
            key={x}
            className="is-bright"
            d={RAYS}
            transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 100})`}
          />
        ))}
      </svg>
    ))}
  </div>
);
