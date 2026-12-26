import { memo } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { SceneTheme } from "./domain";
import { Figure, Lashes, Notes, Worn } from "./SlideFigure";
import type { Outfit, Who } from "./SlideFigure";
import { CAP, WINE, WOOL } from "./SlideFriends";
import { Bow, GOLD, TEAL } from "./SlidePresent";
import { n1, Part, place, SlideScene, SnowField } from "./SlideScene";
import type { Spot } from "./SlideScene";
import "./slide-balloons.css";

/* The page that announces the little ones' song, Lift Up Your Voice: they sing on the snow
   with their paws in the air, their song rises over them, and it lifts two friends in
   hot-air balloons, one at each side of the words.

   The words reach down to 515 and from 330 to 1270 across: whatever is higher keeps to the
   sides. */

const WICKER = "#a97e59";
const WICKER_DARK = "#7a5640";

/** The balloon itself, 224 wide, its mouth at -150 and its top at -405. `k` draws it that
    much narrower: one inside the other, they make its panels. */
const skin = (k: number) => {
  const x = (at: number) => n1(at * k);
  return `M${x(-22)} -150C${x(-60)} -190 ${x(-112)} -235 ${x(-112)} -295C${x(-112)} -360 ${x(-62)} -405 0 -405C${x(62)} -405 ${x(112)} -360 ${x(112)} -295C${x(112)} -235 ${x(60)} -190 ${x(22)} -150Z`;
};
const Envelope = ({ paint, other }: { paint: string; other: string }) => (
  <>
    <path d={skin(1)} fill={paint} />
    <path d={skin(0.8)} fill={other} />
    <path d={skin(0.5)} fill={paint} />
    {/* a swag round its middle, and its shaded side */}
    <path
      d="M-111-288Q-92-262-74-280-54-250-30-272 0-244 30-272 54-250 74-280 92-262 111-288V-300Q60-284 0-284T-111-300Z"
      fill={WOOL}
    />
    <path
      d="M30-402C78-396 112-356 112-295 112-235 60-190 22-150H8C40-196 78-240 78-300 78-346 60-384 30-402Z"
      fill="#1a0f1c"
      opacity=".2"
    />
    <path
      d="M-88-318C-84-350-66-374-42-386"
      fill="none"
      stroke="#fff"
      strokeWidth="9"
      strokeLinecap="round"
      opacity=".22"
    />
    <path
      className="sc-roof is-heap"
      d="M-70-374C-50-398-26-407 0-407S50-398 70-374Q58-368 48-377 34-364 20-376 4-362-12-375-26-364-40-376-54-366-70-374Z"
    />
    <path d="M-25-153H25L20-138H-20Z" fill={WICKER_DARK} />
  </>
);
/** A joined pair of notes, sewn on the balloon. */
const Sewn = ({ fill }: { fill: string }) => (
  <g transform="translate(0 -338)" fill={fill}>
    <path d="M-15 26V-18L21-27V17H15V-9L-9-3V26Z" />
    <ellipse
      cx="-18"
      cy="26"
      rx="10"
      ry="7.500"
      transform="rotate(-18-18 26)"
    />
    <ellipse cx="12" cy="17" rx="10" ry="7.500" transform="rotate(-18 12 17)" />
  </g>
);
/** The basket's side, over the feet of who is in it. */
const Basket = () => (
  <>
    <path d="M-44-50H44L37 2Q0 9-37 2Z" fill={WICKER} />
    <path
      d="M-42-36H42M-40-22H40M-38-8H38"
      stroke={WICKER_DARK}
      strokeWidth="3"
      strokeDasharray="9 5"
      opacity=".75"
    />
    <path d="M18-50H44L37 2Q26 6 14 6Z" fill="#2a1712" opacity=".2" />
    <rect
      x="-49"
      y="-57"
      width="98"
      height="11"
      rx="5.500"
      fill={WICKER_DARK}
    />
    <path
      d="M-42-46Q-28-28-14-46 0-28 14-46 28-28 42-46"
      fill="none"
      stroke="#1f4a3a"
      strokeWidth="8"
    />
    <path
      d="M-42-46Q-28-28-14-46 0-28 14-46 28-28 42-46"
      fill="none"
      stroke="#4d8b6d"
      strokeWidth="5"
      strokeDasharray="3 4"
    />
    <path
      d="M-14-44h.01M14-44h.01M-28-37h.01M28-37h.01M0-37h.01"
      stroke="#d9626a"
      strokeWidth="6"
      strokeLinecap="round"
    />
  </>
);

const Balloon = ({
  on,
  who,
  paint,
  other,
  late,
}: {
  on: Spot;
  who: Who;
  paint: string;
  other: string;
  late: number;
}) => (
  <div className="bl-float" style={{ "--late": `${-late}s` } as CSSProperties}>
    <Part on={on} box={[-120, -412, 240, 420]}>
      <path
        d="M-44-52-23-142M44-52 23-142M-20-52-10-142M20-52 10-142"
        stroke="#c9b48c"
        strokeWidth="2.600"
      />
      <Envelope paint={paint} other={other} />
      <Sewn fill={WOOL} />
    </Part>
    <i
      className="sc-glow"
      style={place(on.x - 62 * on.s, on.y - 200 * on.s, 124 * on.s, 124 * on.s)}
    />
    <Part on={on} box={[-16, -164, 32, 34]} pin={[0, -132]} className="bl-fire">
      <path
        d="M0-164C11-150 12-142 8-135 4-130-4-130-8-135-12-142-11-150 0-164Z"
        fill="#ffc766"
      />
      <path
        d="M0-151C5-144 5-140 3-136 1-134-1-134-3-136-5-140-5-144 0-151Z"
        fill="#fff6d8"
      />
    </Part>
    <Figure
      who={who}
      x={on.x}
      y={on.y - 24 * on.s}
      size={0.7 * on.s}
      age="little"
      arms="wave"
      move="cr-sway is-singing"
    />
    <Part on={on} box={[-55, -62, 110, 74]}>
      <Basket />
    </Part>
  </div>
);
/** One far off, with nobody to be seen in it. */
const Far = ({
  on,
  paint,
  late,
}: {
  on: Spot;
  paint: string;
  late: number;
}) => (
  <div
    className="bl-float is-far"
    style={{ "--late": `${-late}s` } as CSSProperties}
  >
    <Part on={on} box={[-120, -412, 240, 420]}>
      <path d="M-34-60-20-142M34-60 20-142" stroke="#c9b48c" strokeWidth="5" />
      <Envelope paint={paint} other={WOOL} />
      <path d="M-40-62H40L33-8H-33Z" fill={WICKER_DARK} />
    </Part>
  </div>
);

/** The song over their heads: the height of its middle line, from 330 to 1270. */
const tune = (x: number) => {
  const t = (x - 800) / 470;
  return 652 - 34 * Math.cos(t * Math.PI * 1.5) - 62 * t ** 4;
};
const staff = [-2, -1, 0, 1, 2]
  .map((line) => {
    let d = "";
    for (let x = 330; x <= 1270; x += 20) {
      // The lines close in on each other towards the ends.
      const near = 1 - 0.65 * Math.abs((x - 800) / 470) ** 3;
      d += `${d ? "L" : "M"}${x} ${n1(tune(x) + line * 11 * near)}`;
    }
    return d;
  })
  .join("");
/** The notes on it: where, how far from its middle line, and whether two are joined. */
const SUNG = [
  [414, 6, 0],
  [506, -6, 1],
  [604, 11, 0],
  [694, 0, 1],
  [800, -11, 0],
  [894, 5, 1],
  [996, -6, 0],
  [1086, 6, 1],
  [1184, -4, 0],
] as const;
const Song = ({ children }: { children?: ReactNode }) => (
  <>
    <svg
      className="bl-staff"
      viewBox="320 540 960 180"
      style={place(320, 540, 960, 180)}
    >
      <defs>
        <linearGradient
          id="bl-ends"
          gradientUnits="userSpaceOnUse"
          x1="330"
          x2="1270"
        >
          <stop offset="0" stopColor="#ecd49b" stopOpacity="0" />
          <stop offset=".2" stopColor="#ecd49b" stopOpacity=".62" />
          <stop offset=".8" stopColor="#ecd49b" stopOpacity=".62" />
          <stop offset="1" stopColor="#ecd49b" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={staff} fill="none" stroke="url(#bl-ends)" strokeWidth="2.200" />
    </svg>
    {SUNG.map(([x, off, two], i) => (
      <svg
        key={x}
        className="bl-note"
        viewBox="-24 -46 48 56"
        style={
          {
            ...place(x - 24, tune(x) + off - 46, 48, 56),
            "--late": `${-i * 0.32}s`,
          } as CSSProperties
        }
      >
        {two ? (
          <path
            d="M-9-1V-32L17-38V-7M-9-25 17-31"
            fill="none"
            stroke="currentColor"
            strokeWidth="4.500"
          />
        ) : (
          <path
            d="M7 0V-37C9-28 20-27 17-15"
            fill="none"
            stroke="currentColor"
            strokeWidth="4.500"
            strokeLinecap="round"
          />
        )}
        <ellipse
          cx={two ? -15 : 0}
          rx="9"
          ry="6.500"
          transform={`rotate(-18 ${two ? -15 : 0} 0)`}
          fill="currentColor"
        />
        {two ? (
          <ellipse
            cx="11"
            cy="-6"
            rx="9"
            ry="6.500"
            transform="rotate(-18 11-6)"
            fill="currentColor"
          />
        ) : null}
      </svg>
    ))}
    {children}
  </>
);

/** A little girl's bow: on the head of each, in its own units. */
const BOWS: Partial<Record<Who, readonly [number, number, number]>> = {
  fox: [30, -196, 0.9],
  rabbit: [0, -194, 0.95],
  penguin: [32, -172, 0.85],
  hedgehog: [24, -108, 0.75],
};
/** The little ones, girls and boys: who stands where, and what they wear. A bow makes one
    a girl. */
const SINGERS: readonly {
  who: Who;
  x: number;
  y: number;
  bow?: readonly [string, string];
  outfit?: Outfit;
}[] = [
  {
    who: "fox",
    x: 452,
    y: 872,
    bow: [TEAL, "#36565f"],
    outfit: { kind: "dress", paint: TEAL, trim: WOOL },
  },
  { who: "hedgehog", x: 568, y: 882 },
  {
    who: "rabbit",
    x: 682,
    y: 874,
    bow: [WINE, "#6d2530"],
    outfit: { kind: "dress", paint: "#a13a45", trim: WOOL },
  },
  {
    who: "cub",
    x: 800,
    y: 882,
    outfit: { kind: "waistcoat", paint: CAP, trim: WOOL },
  },
  {
    who: "penguin",
    x: 918,
    y: 874,
    bow: ["#d98f83", "#a8605a"],
    outfit: { kind: "dress", paint: "#b56a68", trim: WOOL },
  },
  {
    who: "fawn",
    x: 1032,
    y: 882,
    outfit: { kind: "dungarees", paint: "#3f6470", trim: GOLD },
  },
  { who: "hedgehog", x: 1148, y: 872, bow: [WINE, "#6d2530"] },
];

const Scene = () => (
  <>
    <SnowField>
      <i className="sc-glow" style={place(330, 640, 940, 340)} />
    </SnowField>
    <Far on={{ x: 318, y: 196, s: 0.27 }} paint={CAP} late={3} />
    <Far on={{ x: 1262, y: 168, s: 0.22 }} paint={WINE} late={6} />
    <Balloon
      on={{ x: 186, y: 566, s: 0.98 }}
      who="penguin"
      paint={WINE}
      other="#c58a62"
      late={0}
    />
    <Balloon
      on={{ x: 1416, y: 512, s: 0.98 }}
      who="fox"
      paint={TEAL}
      other="#8fb0a4"
      late={4.2}
    />
    <Song />
    {SINGERS.map(({ who, x, y, bow, outfit }, i) => {
      const at = {
        who,
        x,
        y,
        size: 0.94,
        age: "little",
        move: `cr-sway is-singing ${i % 2 ? "is-other" : ""}`,
      } as const;
      const [bx, by, bs] = BOWS[who] ?? [0, 0, 1];
      return (
        <div key={x} className="bl-singer">
          <Figure {...at} arms="up" outfit={outfit} />
          {bow && (
            // Without the class that opens a mouth.
            <Worn {...at} move={at.move.replace("is-singing", "")}>
              <Lashes who={who} />
              <g transform={`translate(${bx} ${by})`}>
                <Bow y={0} s={bs} fill={bow[0]} dark={bow[1]} />
              </g>
            </Worn>
          )}
        </div>
      );
    })}
    <Notes
      at={[
        [338, 780, 0, 0],
        [372, 812, 2.6, 1],
        [1226, 780, 1.3, 1],
        [1258, 812, 3.9, 0],
      ]}
    />
  </>
);

export const SlideBalloons = memo(function SlideBalloons({
  theme,
  shown,
}: {
  theme: SceneTheme;
  shown: boolean;
}) {
  return (
    <SlideScene className="slide-balloons" theme={theme} shown={shown}>
      <Scene />
    </SlideScene>
  );
});
