import type { CSSProperties } from "react";
import { dice, n1, place } from "./SlideScene";
import "./slide-night-sky.css";

/* The sky over "ยามราตรีศรีหรรษา" (SlideHymn.tsx): a crescent moon at the left, the Milky Way
   at the right, stars that twinkle, thin clouds that drift, and now and then a shooting star.

   It keeps to the top of the screen. The verses stand between 330 and 1270, so whatever is
   bright stays outside that, and only small stars and faint haze pass behind the words. Its
   colours follow the theme: deep green by day, clear blue at night, and in the snow a paler,
   hazier sky with a ring round the moon. */

/** Stars as dots of one line, so that a whole group is a single shape. */
type Dots = { d: string; w: number };
const dots = (at: readonly (readonly [number, number])[], w: number): Dots => ({
  d: at.map(([x, y]) => `M${n1(x)} ${n1(y)}h0`).join(""),
  w,
});
/** More of them high up than near the hills. */
const spread = (seed: number, count: number) => {
  const roll = dice(seed);
  return Array.from(
    { length: count },
    () => [roll() * 1600, 8 + roll() ** 1.3 * 600] as const,
  );
};
/** Along the Milky Way, thickest at its middle. */
const along = (seed: number, count: number) => {
  const roll = dice(seed);
  return Array.from({ length: count }, () => {
    const t = roll();
    const off = (roll() + roll() + roll() - 1.5) * 118;
    return [980 + t * 660 - off * 0.66, -60 + t * 580 + off * 0.75] as const;
  }).filter(([x, y]) => x < 1600 && y > 4);
};
const RESTING = [
  dots(spread(4021, 110), 1.7),
  dots(spread(733, 34), 2.8),
  dots(along(1907, 190), 1.4),
  dots(along(2711, 40), 2.5),
];
const TWINKLING = [
  dots(spread(5179, 17), 3.4),
  dots(spread(6317, 17), 3),
  dots(spread(7451, 15), 3.8),
  dots(along(8111, 14), 3.4),
];
const Stars = ({ of }: { of: readonly Dots[] }) =>
  of.map(({ d, w }, i) => <path key={i} d={d} strokeWidth={w} />);

/** A star with four rays, in a box of 100. */
export const RAYS =
  "M50 0C51.500 38 62 48.500 100 50 62 51.500 51.500 62 50 100 48.500 62 38 51.500 0 50 38 48.500 48.500 38 50 0Z";
/** The brighter ones: x, y, size. All beside the words. */
const BRIGHT = [
  [292, 58, 30],
  [58, 300, 26],
  [262, 372, 20],
  [120, 452, 17],
  [1330, 92, 32],
  [1512, 56, 22],
  [1446, 214, 40],
  [1558, 330, 24],
  [1352, 318, 18],
] as const;

const CLOUD =
  "M20 60C4 60 2 44 20 42 40 40 52 42 70 38 82 18 116 12 138 26 156 10 196 12 208 32 236 26 262 32 270 42 296 40 318 44 318 52 318 60 300 60 284 60Z";
/** x, y, width, and seconds from one side to the other. */
const CLOUDS = [
  [96, 226, 250, 34],
  [-70, 128, 190, 46],
  [1396, 384, 210, 40],
  [1452, 128, 210, 52],
] as const;

export const NightSky = () => (
  <>
    <div className="ns-haze" />
    <i className="ns-milky" style={place(790, 120, 1040, 230)} />
    <i className="ns-milky is-core" style={place(960, 185, 700, 100)} />
    <svg
      className="ns-stars"
      viewBox="0 0 1600 700"
      style={place(0, 0, 1600, 700)}
    >
      <Stars of={RESTING} />
    </svg>
    {TWINKLING.map((group, i) => (
      <svg
        key={i}
        className="ns-stars is-twinkling"
        viewBox="0 0 1600 700"
        style={
          {
            ...place(0, 0, 1600, 700),
            "--late": `${-i * 1.3}s`,
          } as CSSProperties
        }
      >
        <Stars of={[group]} />
      </svg>
    ))}
    {BRIGHT.map(([x, y, size], i) => (
      <svg
        key={x}
        className="ns-bright"
        viewBox="0 0 100 100"
        style={
          {
            ...place(x - size / 2, y - size / 2, size, size),
            "--late": `${-i * 1.7}s`,
          } as CSSProperties
        }
      >
        <path d={RAYS} />
      </svg>
    ))}
    {/* the moon */}
    <i className="ns-moonlight" style={place(-100, -90, 540, 540)} />
    <i className="ns-ring" style={place(28, 38, 284, 284)} />
    <svg viewBox="-80 -80 160 160" style={place(80, 90, 180, 180)}>
      <circle r="69" className="ns-moon-dark" />
      <path
        d="M5.800-69.800A70 70 0 1 0 59.200 37.200A60 60 0 1 1 5.800-69.800Z"
        className="ns-moon"
      />
      <g className="ns-crater">
        <ellipse
          cx="-46"
          cy="-14"
          rx="7"
          ry="9"
          transform="rotate(12 -46 -14)"
        />
        <ellipse cx="-37" cy="24" rx="9" ry="7" transform="rotate(48 -37 24)" />
        <circle cx="-51" cy="9" r="3.500" />
        <circle cx="-4" cy="54" r="5" />
        <circle cx="-31" cy="-44" r="4" />
      </g>
    </svg>
    {CLOUDS.map(([x, y, w, time], i) => (
      <svg
        key={i}
        className="ns-cloud"
        viewBox="0 0 320 66"
        style={
          {
            ...place(x, y, w, (w * 66) / 320),
            "--time": `${time}s`,
          } as CSSProperties
        }
      >
        <path d={CLOUD} />
      </svg>
    ))}
    <i className="ns-falling" style={place(1420, 40, 130, 3)} />
    <i className="ns-falling is-late" style={place(330, 24, 110, 3)} />
  </>
);

/** The brightest star, which stands over a place on the ground at x, y. */
export const GuidingStar = ({ x, y }: { x: number; y: number }) => (
  <>
    <i className="ns-star-light" style={place(x - 120, y - 120, 240, 240)} />
    <svg
      className="ns-guide"
      viewBox="0 0 100 100"
      style={place(x - 46, y - 58, 92, 116)}
      preserveAspectRatio="none"
    >
      <path d={RAYS} />
      <path
        d={RAYS}
        transform="translate(50 50) rotate(45) scale(.42) translate(-50 -50)"
      />
    </svg>
  </>
);
