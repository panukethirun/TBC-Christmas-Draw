import { useId } from "react";
import type { CSSProperties } from "react";

/* The Christmas tree at each side of the slides, drawn here in code: tiers of boughs from
   the foot up, snow on their shoulders, strings of lights and a star. In a 214 × 330 box,
   its middle at 107. */

const n1 = (n: number) => +n.toFixed(1);

/** Each tier's top, foot, half width and how many boughs it ends in. */
const TIERS = [
  { top: 206, foot: 312, half: 101, boughs: 7 },
  { top: 162, foot: 258, half: 84, boughs: 6 },
  { top: 120, foot: 206, half: 67, boughs: 5 },
  { top: 80, foot: 156, half: 50, boughs: 4 },
  { top: 40, foot: 106, half: 33, boughs: 3 },
];
type Tier = (typeof TIERS)[number];

/** A point of a tier's side: 0 at its top, 1 at its outer tip. */
const side = ({ top, foot, half }: Tier, t: number, to: number) => [
  107 + to * half * (0.42 * t + 0.58 * t * t),
  top + (foot - 7 - top) * t ** 0.9,
];
const at = ([x, y]: number[]) => `${n1(x)} ${n1(y)}`;

/** Its foot from the right tip to the left: boughs that hang a little lower mid-way. */
const boughs = ({ foot, half, boughs: count }: Tier, drop = 0) =>
  Array.from({ length: count }, (_, i) => {
    // The outer ones are cut less deep, or their tips would be as thin as a hair.
    const up = i % (count - 1) ? 1 : 0.35;
    const x = (part: number) => 107 + half * (1 - (2 * (i + part)) / count);
    const y = (part: number) =>
      foot - 7 + drop + 11 * Math.sin((Math.PI * (i + part)) / count);
    return `Q${at([x(0.3), y(0.3) - 13 * up])} ${at([x(0.55), y(0.55) - 9 * up])}T${at([x(1), y(1)])}`;
  }).join("");
const outline = (tier: Tier) =>
  `M${at(side(tier, 0, 1))}Q${at(side(tier, 0.52, 1.02))} ${at(side(tier, 1, 1))}${boughs(tier)}Q${at(side(tier, 0.52, -1.02))} ${at(side(tier, 0, 1))}Z`;
/** What lies in the shade: its left, and what is under the tier above. */
const shade = (tier: Tier) => {
  const { top, foot, half } = tier;
  return `M${at(side(tier, 0, 1))}Q${at([107 - half * 0.12, (top + foot) / 2])} ${at([107 - half * 0.3, foot + 1])}L${at(side(tier, 1, -1))}Q${at(side(tier, 0.52, -1.02))} ${at(side(tier, 0, 1))}Z`;
};
const under = (above: Tier) =>
  `M107 ${above.top}L${at(side(above, 1, 1.1))}${boughs(above, 9)}Z`;

/** Snow along a shoulder, with a wavy lower edge. */
const snow = (tier: Tier, to: number) => {
  const steps = [1, 0.84, 0.68, 0.53, 0.4];
  const deep = tier.half * 0.055 + 3.5;
  const inner = (t: number, by: number) => {
    const [x, y] = side(tier, t, to);
    return at([x - to * by * 0.8, y + by]);
  };
  return `M${at(side(tier, 0.4, to))}Q${at(side(tier, 0.68, to * 1.02))} ${at(side(tier, 1, to))}${steps
    .slice(1)
    .map(
      (t, i) =>
        `Q${inner((t + steps[i]) / 2, deep * 1.7)} ${inner(t, i === 3 ? 0 : deep * 0.6)}`,
    )
    .join("")}Z`;
};
/** Needles: a few light strokes over each bough. */
const needles = ({ foot, half, boughs: count }: Tier) =>
  Array.from({ length: count }, (_, i) => {
    const x = 107 + half * 0.82 * (1 - (2 * i + 1) / count);
    const y = foot - 17 + 9 * Math.sin((Math.PI * (i + 0.5)) / count);
    const lean = (x - 107) / 14;
    return [-6, 0, 6]
      .map(
        (by) =>
          `M${at([x + by, y - (by ? 0 : 3)])}l${at([lean + by * 0.25, 6])}`,
      )
      .join("");
  }).join("");

/** A string of lights slung over each tier, lower at one end than at the other. */
const strings = TIERS.map((tier, i) => {
  const lean = i % 2 ? 1 : -1;
  const from = side(tier, 0.62, -lean * 1.12);
  const to = side(tier, 0.84, lean * 1.12);
  const mid = [107 - lean * tier.half * 0.1, tier.foot - 6 - tier.half * 0.06];
  const bulbs = Array.from({ length: tier.boughs + 1 }, (_, k) => {
    const t = (k + 0.7) / (tier.boughs + 1.4);
    return from.map(
      (_, axis) =>
        (1 - t) ** 2 * from[axis] +
        2 * t * (1 - t) * mid[axis] +
        t * t * to[axis],
    );
  });
  return { d: `M${at(from)}Q${at(mid)} ${at(to)}`, bulbs };
});
const LIGHTS = ["#ffd98a", "#f0968a", "#fff3d2"];
const bulbs = strings.flatMap(({ bulbs }) => bulbs);

const baubles = [
  [70, 290, "#b8474e"],
  [132, 296, "#dcae5a"],
  [168, 283, "#b8474e"],
  [92, 238, "#dcae5a"],
  [150, 246, "#b8474e"],
  [78, 190, "#b8474e"],
  [126, 190, "#dcae5a"],
  [98, 141, "#b8474e"],
  [122, 92, "#dcae5a"],
] as const;

export const Fir = ({
  style,
  flip,
}: {
  style: CSSProperties;
  flip?: boolean;
}) => {
  const id = useId();
  return (
    <div className={`xm-fir ${flip ? "is-flipped" : ""}`} style={style}>
      <svg viewBox="0 0 214 330">
        <path d="M97 300H117V330H97Z" fill="#6b4a3a" />
        {TIERS.map((tier, i) => (
          <g key={i} clipPath={`url(#${id}${i})`}>
            <clipPath id={`${id}${i}`}>
              <path d={outline(tier)} />
            </clipPath>
            <path d={outline(tier)} fill="#3b7d5f" />
            <path d={shade(tier)} fill="#2f6b53" />
            <path
              d={needles(tier)}
              fill="none"
              stroke="#5c9c7c"
              strokeWidth="1.500"
              strokeLinecap="round"
            />
            {TIERS[i + 1] && <path d={under(TIERS[i + 1])} fill="#234f40" />}
            <path
              className={`xm-fir-snow ${i % 2 ? "is-more" : ""}`}
              d={snow(tier, -1)}
              fill="#d5e1ee"
            />
            <path
              className={`xm-fir-snow ${i % 2 ? "" : "is-more"}`}
              d={snow(tier, 1)}
              fill="#f4f6f8"
            />
            <path
              d={strings[i].d}
              fill="none"
              stroke="#1b4034"
              strokeWidth="1.600"
            />
          </g>
        ))}
        {baubles.map(([x, y, tint]) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
            <path d="M-1.800-7.500H1.800V-4H-1.800Z" fill="#e9d6a4" />
            <circle r="5.200" fill={tint} />
            <path
              d="M-2.800-1Q-2.200-3.200 0-3.400"
              fill="none"
              stroke="#fff"
              strokeWidth="1.300"
              strokeLinecap="round"
              opacity=".7"
            />
          </g>
        ))}
        {bulbs.map((point, i) => (
          <circle
            key={i}
            cx={n1(point[0])}
            cy={n1(point[1])}
            r="2.600"
            fill={LIGHTS[i % 3]}
          />
        ))}
        <path
          d="M107 8 113.200 22.500 128.900 23.900 117 34.200 120.500 49.600 107 41.500 93.500 49.600 97 34.200 85.100 23.900 100.800 22.500Z"
          fill="#e9bd62"
          stroke="#e9bd62"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M107 8V30L117 34.200 113.200 22.500ZM107 30 128.900 23.900 117 34.200ZM107 30 120.500 49.600 107 41.500ZM107 30 93.500 49.600 97 34.200ZM107 30 85.100 23.900 100.800 22.500Z"
          fill="#f8dc95"
        />
      </svg>
      {/* The light round the bulbs, a third of them at a time. */}
      {[0, 1, 2].map((group) => (
        <svg
          key={group}
          className="xm-bulbs"
          viewBox="0 0 214 330"
          style={{ "--i": group + (flip ? 1.5 : 0) } as CSSProperties}
        >
          {bulbs
            .filter((_, i) => i % 3 === group)
            .map((point, i) => (
              <g key={i} transform={`translate(${at(point)})`}>
                <circle r="9" fill={LIGHTS[group]} opacity=".16" />
                <circle r="5" fill={LIGHTS[group]} opacity=".35" />
                <circle r="2.600" fill="#fffaf0" />
              </g>
            ))}
        </svg>
      ))}
    </div>
  );
};
