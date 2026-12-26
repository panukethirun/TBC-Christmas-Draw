import { memo } from "react";
import type { CSSProperties } from "react";
import type { SceneTheme } from "./domain";
import { Figure, Still, Worn } from "./SlideFigure";
import type { Outfit, Who } from "./SlideFigure";
import { CAP, WINE, WOOL } from "./SlideFriends";
import { GOLD, TEAL } from "./SlidePresent";
import { dice, n1, Part, place, SlideScene, SnowField } from "./SlideScene";
import "./slide-party.css";

/* The page that announces the boys' song, Celebration: a birthday party for Christmas, with a
   cake of three tiers, bunting, and the friends who hop round it. At each side a popper
   throws paper into the air.

   Nobody plays an instrument: the band has pages of its own. The words reach down to 515
   and from 330 to 1270 across: the paper flies at the sides, the rest stays below 560. */

const FLOOR = 862;

/* ----- the stage ----- */

const POSTS = [306, 1294] as const;
const FLAGS = [WINE, WOOL, TEAL, GOLD, CAP];
/** A string of flags from post to post in three swags. */
const swag = (x: number) => {
  const w = (POSTS[1] - POSTS[0]) / 3;
  const t = ((x - POSTS[0]) % w) / w;
  return 606 + 4 * 34 * t * (1 - t);
};
const Bunting = () => {
  const count = 30;
  const step = (POSTS[1] - POSTS[0]) / count;
  const string = Array.from(
    { length: count * 2 + 1 },
    (_, i) =>
      `${i ? "L" : "M"}${n1(POSTS[0] + (i * step) / 2)} ${n1(swag(POSTS[0] + (i * step) / 2 - (i === count * 2 ? 0.01 : 0)))}`,
  ).join("");
  return (
    <svg
      className="pt-bunting"
      viewBox="296 590 1008 90"
      style={place(296, 590, 1008, 90)}
    >
      <path d={string} fill="none" stroke="#cdb98d" strokeWidth="3" />
      {Array.from({ length: count }, (_, i) => {
        const a = POSTS[0] + i * step + 4;
        const b = a + step - 8;
        const ya = swag(a);
        const yb = swag(b);
        return (
          <g key={i}>
            <path
              d={`M${n1(a)} ${n1(ya)}L${n1(b)} ${n1(yb)} ${n1((a + b) / 2)} ${n1((ya + yb) / 2 + 30)}Z`}
              fill={FLAGS[i % FLAGS.length]}
            />
            <path
              d={`M${n1((a + b) / 2)} ${n1((ya + yb) / 2)}L${n1(b)} ${n1(yb)} ${n1((a + b) / 2)} ${n1((ya + yb) / 2 + 30)}Z`}
              fill="#0c1a1c"
              opacity=".16"
            />
          </g>
        );
      })}
    </svg>
  );
};
const Stage = () => (
  <Still>
    <ellipse cx="800" cy="888" rx="560" ry="9" fill="#0b1c2a" opacity=".2" />
    {POSTS.map((x) => (
      <g key={x}>
        <path d={`M${x - 6} ${FLOOR}V598H${x + 6}V${FLOOR}Z`} fill="#6d4a36" />
        <path
          d={[846, 798, 750, 702, 654]
            .map((y) => `M${x - 6} ${y}l12-14v-11l-12 14Z`)
            .join("")}
          fill={WOOL}
        />
        <circle cx={x} cy="590" r="13" fill={GOLD} />
        <circle cx={x - 4} cy="586" r="4" fill="#fff" opacity=".4" />
        <path
          className="sc-roof is-heap"
          d={`M${x - 14} 587Q${x - 10} 572 ${x} 572T${x + 14} 587Q${x + 6} 582 ${x} 586T${x - 14} 587Z`}
        />
      </g>
    ))}
    <path d={`M262 ${FLOOR - 8}H1338V888H262Z`} fill="#7a5640" />
    <path d={`M254 ${FLOOR - 10}H1346V${FLOOR + 1}H254Z`} fill="#a97e59" />
    <path
      d={`M254 ${FLOOR + 1}H1346V${FLOOR + 6}H254Z`}
      fill="#3a251d"
      opacity=".35"
    />
    {/* lights along its edge */}
    {Array.from({ length: 21 }, (_, i) => 290 + i * 51).map((x, i) => (
      <g key={x} transform={`translate(${x} 876)`}>
        <circle r="11" fill="#ffd98a" opacity=".2" />
        <circle r="4.600" fill={["#ffe2a0", "#e88a80", "#fff6e0"][i % 3]} />
      </g>
    ))}
  </Still>
);

/* ----- the cake ----- */

const CREAM = "#f8f0df";
const CREAM_SHADE = "#dccbb0";
/** A tier w wide, from its foot up to its top, with icing that runs down its side. */
const Tier = ({
  w,
  foot,
  top,
  cake,
}: {
  w: number;
  foot: number;
  top: number;
  cake: string;
}) => {
  const r = w / 2;
  const deep = 13;
  const drips = Math.round(w / 22);
  const step = w / drips;
  let ice = `M${-r} ${top}`;
  ice += `V${top + 13}`;
  for (let i = 0; i < drips; i++) {
    const x = -r + i * step;
    const low =
      top +
      34 +
      [8, 20, 4, 14][i % 4] +
      deep * Math.sin((Math.PI * (i + 0.5)) / drips);
    ice += `C${n1(x)} ${n1(low)} ${n1(x + step)} ${n1(low)} ${n1(x + step)} ${n1(top + 13 + deep * Math.sin((Math.PI * (i + 1)) / drips))}`;
  }
  ice += `V${top}Z`;
  const beads = Array.from({ length: drips + 1 }, (_, i) => {
    const t = i / drips;
    return `M${n1(-r + w * t)} ${n1(foot + deep * Math.sin(Math.PI * t) * 0.9)}h.01`;
  }).join("");
  return (
    <>
      <path
        d={`M${-r} ${top}V${foot}Q0 ${foot + deep * 2} ${r} ${foot}V${top}Z`}
        fill={cake}
      />
      <path d={ice} fill={CREAM} />
      <path
        d={`M${n1(r * 0.45)} ${top}H${r}V${foot}Q${n1(r * 0.75)} ${foot + deep} ${n1(r * 0.4)} ${foot + deep * 1.4}Z`}
        fill="#3a1a18"
        opacity=".16"
      />
      <ellipse cy={top} rx={r} ry={deep} fill="#fffaf0" />
      <path
        d={beads}
        stroke={CREAM_SHADE}
        strokeWidth="15"
        strokeLinecap="round"
      />
      <path d={beads} stroke="#fffaf0" strokeWidth="11" strokeLinecap="round" />
    </>
  );
};
const CAKE = { x: 800, y: FLOOR, s: 1 };
const CANDLES = [
  [-62, -146],
  [-44, -139],
  [44, -139],
  [62, -146],
] as const;
const Cake = () => (
  <>
    <i className="sc-glow" style={place(610, 560, 380, 330)} />
    <Part on={CAKE} box={[-150, -300, 300, 310]}>
      <ellipse cy="0" rx="138" ry="9" fill="#1b0f0c" opacity=".3" />
      {/* its stand */}
      <path d="M-34-22H34L44 0H-44Z" fill="#b58f47" />
      <path d="M-128-28Q0 4 128-28L120-18Q0 14-120-18Z" fill="#97733a" />
      <ellipse cy="-28" rx="128" ry="15" fill="#d2ad62" />
      <Tier w={208} foot={-32} top={-92} cake={WINE} />
      <Tier w={148} foot={-94} top={-150} cake={CAP} />
      <Tier w={90} foot={-152} top={-204} cake={WINE} />
      {/* holly on the lowest, dots on the others */}
      {[-70, 0, 70].map((x) => (
        <g key={x} transform={`translate(${x} ${x ? -44 : -38})`}>
          <path
            d="M0 0C-8-11-20-8-25-3-18 2-9 5 0 0ZM0 0C8-11 20-8 25-3 18 2 9 5 0 0Z"
            fill="#5c9c7c"
          />
          <path
            d="M-4-1h.01M4-1h.01M0-7h.01"
            stroke="#e88a80"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </g>
      ))}
      {CANDLES.map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M-4 0V-30H4V0Z" fill={WOOL} />
          <path
            d="M-4-6 4-13M-4-17 4-24"
            stroke="#c4636a"
            strokeWidth="3.500"
          />
        </g>
      ))}
      {/* the star on top */}
      <path d="M0-204V-222" stroke="#97733a" strokeWidth="5" />
      <path
        d="M0-284 11-256 41-254 18-235 25-206 0-222-25-206-18-235-41-254-11-256Z"
        fill="#e4c070"
        stroke="#e4c070"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path
        d="M0-284 11-256 41-254 18-235 25-206 0-222V-243Z"
        fill="#97733a"
        opacity=".34"
      />
    </Part>
    {CANDLES.map(([x, y], i) => (
      <Part
        key={x}
        on={{ x: CAKE.x + x, y: CAKE.y + y - 30, s: 1 }}
        box={[-18, -34, 36, 38]}
        pin={[0, 0]}
        className={`pt-flame ${i % 2 ? "is-other" : ""}`}
      >
        <circle cy="-12" r="17" fill="#ffd98a" opacity=".24" />
        <path
          d="M0-26C7-16 8-10 5-5 3-1-3-1-5-5-8-10-7-16 0-26Z"
          fill="#ffc766"
        />
        <path
          d="M0-16C3-10 3-7 2-5 1-3-1-3-2-5-3-7-3-10 0-16Z"
          fill="#fff6d8"
        />
      </Part>
    ))}
  </>
);

/* ----- the friends ----- */

/** A paper hat whose foot is at 0,0. */
const Hat = ({
  x = 0,
  y,
  s = 1,
  turn = 0,
  paint,
  trim,
}: {
  x?: number;
  y: number;
  s?: number;
  turn?: number;
  paint: string;
  trim: string;
}) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
    <path d="M-31 2 0-70 31 2Q0 14-31 2Z" fill={paint} />
    <path d="M0-70 31 2Q22 7 10 8Z" fill="#0c1a1c" opacity=".2" />
    <path
      d="M-23-16Q0-4 23-16M-14-37Q0-29 14-37"
      fill="none"
      stroke={trim}
      strokeWidth="6"
    />
    <path
      d="M-31 2Q0 15 31 2"
      fill="none"
      stroke={trim}
      strokeWidth="8"
      strokeLinecap="round"
    />
    <circle cy="-72" r="10" fill={trim} />
  </g>
);
const HATS: Partial<Record<Who, Parameters<typeof Hat>[0]>> = {
  cub: { y: -368, s: 1.6, turn: -4, paint: TEAL, trim: WOOL },
  fox: { y: -192, turn: 6, paint: CAP, trim: WOOL },
  fawn: { y: -222, s: 0.82, turn: -6, paint: WINE, trim: WOOL },
};
/** Who hops where, all of them boys: in turn, so that a wave goes round the cake. */
const GUESTS: readonly {
  who: Who;
  x: number;
  joy?: boolean;
  outfit?: Outfit;
}[] = [
  {
    who: "penguin",
    x: 392,
    joy: true,
    outfit: { kind: "waistcoat", paint: "#3f6470", trim: GOLD },
  },
  {
    who: "fox",
    x: 508,
    outfit: { kind: "dungarees", paint: "#3f6470", trim: GOLD },
  },
  {
    who: "cub",
    x: 632,
    joy: true,
    outfit: { kind: "waistcoat", paint: WINE, trim: GOLD },
  },
  {
    who: "fawn",
    x: 972,
    joy: true,
    outfit: { kind: "dungarees", paint: "#2f5f4c", trim: GOLD },
  },
  {
    who: "rabbit",
    x: 1090,
    outfit: { kind: "dungarees", paint: "#6d4a36", trim: GOLD },
  },
  { who: "hedgehog", x: 1204, joy: true },
];

/* ----- the poppers ----- */

const Popper = ({ x, way }: { x: number; way: 1 | -1 }) => (
  <Part on={{ x, y: 872, s: 1 }} box={[-70, -110, 140, 120]}>
    <g transform={`scale(${way} 1)`}>
      <ellipse cy="3" rx="44" ry="6" fill="#0b1c2a" opacity=".22" />
      <g transform="translate(0 -8) rotate(-14)">
        <path d="M-7 4-28-78H28L7 4Q0 9-7 4Z" fill={TEAL} />
        <path
          d="M-11-12 12-20 16-34-15-22ZM-19-42 20-54 24-68-23-55Z"
          fill={WOOL}
        />
        <path d="M8-78H28L7 4Q4 7 0 7Z" fill="#0c1a1c" opacity=".2" />
        <ellipse cy="-78" rx="28" ry="8" fill="#22323a" />
        <path
          d="M-28-78A28 8 0 0 0 28-78"
          fill="none"
          stroke={GOLD}
          strokeWidth="5"
        />
      </g>
      <path d="M-34 4-12-26 2-22 20 4Z" fill="#6d4a36" />
    </g>
  </Part>
);
/** What a popper throws: where each piece ends its climb, and what it is. */
const PAPER = [WINE, "#e6d3a4", "#6f9aa5", "#d2ad62", "#5c9c7c", "#c4636a"];
const throwFrom = (x: number, way: 1 | -1, seed: number, late: number) => {
  const roll = dice(seed);
  roll();
  return Array.from({ length: 26 }, (_, i) => (
    <i
      key={`${x} ${i}`}
      className={`pt-paper ${i % 4 === 0 ? "is-round" : ""}`}
      style={
        {
          ...place(x - 20 * way - 6, 776, i % 3 ? 13 : 9, i % 3 ? 9 : 15),
          "--x": n1(-way * (roll() * 215 - 95)),
          "--y": n1(-160 - roll() ** 0.8 * 440),
          "--drift": n1((roll() - 0.5) * 60),
          "--turn": `${Math.round(360 + roll() * 900) * (i % 2 ? 1 : -1)}deg`,
          "--late": `${n1(late + roll() * 0.25)}s`,
          background: PAPER[i % PAPER.length],
        } as CSSProperties
      }
    />
  ));
};
const thrown = [
  ...throwFrom(214, 1, 313, 0.4),
  ...throwFrom(1386, -1, 907, 3.4),
];

const Scene = () => (
  <>
    <SnowField>
      <i className="sc-glow" style={place(330, 600, 940, 380)} />
    </SnowField>
    {thrown}
    <Popper x={214} way={1} />
    <Popper x={1386} way={-1} />
    <Stage />
    <Bunting />
    <Cake />
    {GUESTS.map(({ who, x, joy, outfit }, i) => {
      const hat = HATS[who];
      const move = `cr-hop pt-turn-${i % 3} ${who === "cub" ? "" : "is-high"}`;
      const at = {
        who,
        x,
        y: FLOOR - 3,
        size: 1.04,
        move,
        age: "child",
      } as const;
      return (
        <div key={x} className="pt-guest">
          <Figure {...at} arms="up" joy={joy} outfit={outfit} />
          {hat && (
            <Worn {...at}>
              <Hat {...hat} />
            </Worn>
          )}
        </div>
      );
    })}
  </>
);

export const SlideParty = memo(function SlideParty({
  theme,
  shown,
}: {
  theme: SceneTheme;
  shown: boolean;
}) {
  return (
    <SlideScene className="slide-party" theme={theme} shown={shown}>
      <Scene />
    </SlideScene>
  );
});
