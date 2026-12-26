import { memo } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { SceneTheme } from "./domain";
import { Figure, Lashes, Worn } from "./SlideFigure";
import type { Who } from "./SlideFigure";
import { INK, WINE, WOOL } from "./SlideFriends";
import { Bow } from "./SlidePresent";
import { dice, n1, Part, place, SlideScene, Wood } from "./SlideScene";
import { lying, Settled } from "./SlideSnow";
import { heightOf, hill, Pine, Strip, TILE, Tiled } from "./SlideTrain";
import "./slide-sleigh.css";

/* The page that announces the girls' song, Sleigh Ride: two reindeer trot through a wood and
   draw a sleigh with three girls in it. No Santa.

   As on the train's page they keep their place on the screen and the wood goes by, in
   layers with speeds of their own. The words reach down to 515, all of this stays below
   560. */

/** Where the hooves and the runners meet the snow. */
const SNOW = 866;
const GOLD = "#d2ad62";
const GOLD_DARK = "#97733a";

/* ----- the wood ----- */

const farHill = heightOf(776, [
  [1, 20, 1.4],
  [2, 12, 0.2],
  [5, 4, 2],
]);
const nearHill = heightOf(818, [
  [1, 11, 4.2],
  [3, 7, 1.4],
]);
const ground = heightOf(846, [
  [2, 3, 0.2],
  [5, 2.4, 1.3],
]);
const farWood = (() => {
  const roll = dice(6151);
  return Array.from({ length: 46 }, (_, i) => {
    const x = Math.round((i + 0.2 + roll() * 0.6) * (TILE / 46));
    return [x, n1(farHill(x) + 6), Math.round(56 + roll() * 62)] as const;
  });
})();
const nearWood = (() => {
  const roll = dice(2089);
  return Array.from({ length: 17 }, (_, i) => {
    const x = Math.round((i + 0.2 + roll() * 0.6) * (TILE / 17));
    return [x, n1(nearHill(x) + 6), Math.round(118 + roll() * 70)] as const;
  });
})();
const PINES = [
  [120, 252],
  [246, 178],
  [560, 236],
  [668, 162],
  [930, 262],
  [1236, 214],
  [1340, 268],
] as const;

/** A lantern on a post by the way. */
const Post = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 854)`}>
    <circle cx="30" cy="-118" r="62" fill="#ffd98a" opacity=".1" />
    <circle cx="30" cy="-118" r="36" fill="#ffd98a" opacity=".16" />
    <path
      d="M0 4V-158M-4-150H36M0-128 22-150"
      fill="none"
      stroke="#5b3f2f"
      strokeWidth="8"
      strokeLinecap="round"
    />
    <path d="M30-148V-138" stroke="#3a3940" strokeWidth="3" />
    <path d="M16-128 24-139H36L44-128Z" fill="#3a3940" />
    <path d="M18-128H42V-100H18Z" fill="#ffe2a0" />
    <path
      d="M30-122C35-115 35-108 30-105 25-108 25-115 30-122Z"
      fill="#f0a94e"
    />
    <path
      d="M18-128V-100M42-128V-100M15-99H45"
      stroke="#3a3940"
      strokeWidth="4"
    />
    <path
      className="sc-roof is-heap"
      d="M-9-154Q-2-168 8-163 22-166 40-153 28-148 16-152 2-147-9-154Z"
    />
  </g>
);
/** A snowman who waves to them. */
const Snowman = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 858)`}>
    <ellipse cy="0" rx="46" ry="7" fill="#0b1c2a" opacity=".2" />
    <path
      d="M-26-62Q-52-66-60-92M-56-80-68-84M26-62Q48-52 58-34"
      fill="none"
      stroke="#5b3f2f"
      strokeWidth="5"
      strokeLinecap="round"
    />
    <circle cy="-28" r="32" fill="#eef2f7" />
    <circle cy="-70" r="24" fill="#f6f8fb" />
    <circle cy="-104" r="19" fill="#fbfcfe" />
    <path
      d="M8-134M10-60Q22-34 4 3 34-2 32-30 28-54 10-60ZM8-122Q22-104 6-86 20-90 19-105 17-118 8-122Z"
      fill="#6b7fa8"
      opacity=".26"
    />
    <path d="M-18-90Q0-78 18-90L20-79Q0-68-20-79Z" fill={WINE} />
    <path d="M10-80 18-52 6-50 2-76Z" fill="#7c2731" />
    <path d="M-20-117H20V-112H-20ZM-13-117V-140H13V-117Z" fill="#33303a" />
    <path d="M-13-123H13V-117H-13Z" fill={WINE} />
    <path
      d="M-7-107h.01M7-107h.01M0-68h.01M0-56h.01"
      stroke={INK}
      strokeWidth="5"
      strokeLinecap="round"
    />
    <path d="M0-104 17-100 0-97Z" fill="#c98a45" />
  </g>
);

const heaps = (() => {
  const roll = dice(417);
  let d = "";
  for (let i = 0; i < 8; i++) {
    const x = (i + roll() * 0.6) * (TILE / 8);
    const w = 110 + roll() * 110;
    const h = 8 + roll() * 9;
    d += `M${n1(x)} 902C${n1(x + w * 0.2)} ${n1(894 - h)} ${n1(x + w * 0.7)} ${n1(892 - h)} ${n1(x + w)} 902Z`;
  }
  return d;
})();

/* ----- the reindeer ----- */

const FUR = "#a6724d";
const FUR_DARK = "#7d5236";
const FUR_LIGHT = "#ead3af";
const HOOF = "#3a2620";

/** On its head and its back, before the blanket. */
const DEER_SNOW = lying(
  [80, -190, 28, 25, -46, 34, 9],
  [-42, -112, 34, 32, -54, 30, 8],
);

const S = 0.98;
/** What moves together: its children lie in the picture as if it were not there. */
const Whole = ({
  className,
  style,
  children,
}: {
  className: string;
  style?: CSSProperties;
  children: ReactNode;
}) => (
  <div className={`sl-whole ${className}`} style={style}>
    {children}
  </div>
);
/** A leg of two pieces from its hip or shoulder at `[hx, -94]`: the upper one swings, and the
    lower one folds while it comes forward. `half` a step behind the others. */
const Leg = ({
  x,
  hx,
  back,
  far,
  half,
}: {
  x: number;
  hx: number;
  back?: boolean;
  far?: boolean;
  half?: boolean;
}) => {
  const fur = far ? FUR_DARK : FUR;
  const at = (px: number, py: number) =>
    `calc(${n1(x + px * S)} * var(--u)) calc(${n1(SNOW + py * S)} * var(--u))`;
  const on = { x, y: SNOW, s: S };
  const step = { "--step": half ? "calc(-0.5 * var(--trot))" : "0s" };
  return (
    <Whole
      className="sl-thigh"
      style={{ ...step, transformOrigin: at(hx, -94) } as CSSProperties}
    >
      <Whole
        className="sl-shin"
        style={{ ...step, transformOrigin: at(hx, -48) } as CSSProperties}
      >
        <Part on={on} box={[hx - 20, -60, 40, 64]}>
          <path
            d={`M${hx - 7}-50C${hx - 6}-30 ${hx - 5}-20 ${hx - 5}-8H${hx + 5}C${hx + 5}-20 ${hx + 7}-32 ${hx + 8}-50Z`}
            fill={fur}
          />
          <path
            d={`M${hx - 6}-11H${hx + 6}L${hx + 9} 0H${hx - 7}Z`}
            fill={HOOF}
          />
        </Part>
      </Whole>
      <Part on={on} box={[hx - 30, -124, 60, 86]}>
        <path
          d={
            back
              ? `M${hx - 24}-104C${hx - 22}-78 ${hx - 10}-66 ${hx - 8}-47Q${hx} -40 ${hx + 8}-47C${hx + 10}-66 ${hx + 24}-80 ${hx + 22}-106Z`
              : `M${hx - 16}-104C${hx - 14}-80 ${hx - 9}-66 ${hx - 8}-47Q${hx} -40 ${hx + 8}-47C${hx + 9}-66 ${hx + 16}-82 ${hx + 16}-104Z`
          }
          fill={fur}
        />
      </Part>
    </Whole>
  );
};
const Reindeer = ({ x, half }: { x: number; half?: boolean }) => (
  <>
    <Part on={{ x, y: SNOW, s: S }} box={[-90, -6, 190, 14]}>
      <ellipse cy="1" rx="82" ry="6" fill="#0b1c2a" opacity=".2" />
    </Part>
    <Whole
      className="sl-trot"
      style={
        { "--step": half ? "calc(-0.25 * var(--trot))" : "0s" } as CSSProperties
      }
    >
      <Leg x={x} hx={-40} back far half={!half} />
      <Leg x={x} hx={50} far half={half} />
      <Leg x={x} hx={-52} back half={half} />
      <Part on={{ x, y: SNOW, s: S }} box={[-100, -290, 240, 240]}>
        {/* the tail and the body */}
        <path d="M-70-122Q-92-136-94-116-88-102-66-104Z" fill={FUR_LIGHT} />
        <path
          d="M-74-108C-76-134-56-146-26-142 0-138 20-140 38-150 58-150 74-132 72-108 70-86 54-74 36-76 8-68-20-70-40-76-60-76-73-88-74-108Z"
          fill={FUR}
        />
        <path
          d="M-72-96C-50-84-10-92 20-88 44-86 62-94 71-102 68-84 54-74 36-76 8-68-20-70-40-76-58-76-70-84-72-96Z"
          fill="#5c3822"
          opacity=".26"
        />
        <g fill={FUR_LIGHT} opacity=".85">
          <circle cx="-52" cy="-126" r="4" />
          <circle cx="-38" cy="-132" r="3.500" />
          <circle cx="-44" cy="-114" r="3.500" />
        </g>
        {/* the neck, and the pale fur down its front */}
        <path
          d="M28-142C44-160 50-178 58-200L96-184C90-160 84-130 70-104 54-98 32-112 28-142Z"
          fill={FUR}
        />
        <path
          d="M94-178C92-150 84-122 70-100 60-96 56-104 62-114 72-134 78-154 80-176Z"
          fill={FUR_LIGHT}
        />
        {/* antlers, the far one first */}
        <g fill="none" strokeLinecap="round" strokeWidth="7">
          <path
            d="M82-210C82-230 96-240 98-262M89-234Q104-238 110-250"
            stroke="#54382a"
          />
          <path
            d="M70-208C62-228 52-240 54-268M58-240Q42-244 38-258M55-254Q64-262 66-274"
            stroke="#7a5640"
          />
        </g>
        {/* the ear and the head */}
        <path
          d="M62-202C44-206 32-200 28-190 40-182 54-184 64-190Z"
          fill={FUR_DARK}
        />
        <path
          d="M54-194C54-212 70-220 86-216 100-214 108-204 120-196 132-190 134-174 122-170 106-166 92-164 80-166 62-168 54-180 54-194Z"
          fill={FUR}
        />
        <path
          d="M106-192C118-196 132-188 130-178 128-170 118-169 104-167 96-170 98-186 106-192Z"
          fill={FUR_LIGHT}
        />
        <Settled d={DEER_SNOW} />
        <ellipse cx="127" cy="-188" rx="8" ry="7" fill="#4b2c26" />
        <path
          d="M110-175Q117-171 124-177"
          fill="none"
          stroke="#4b2c26"
          strokeWidth="2.800"
          strokeLinecap="round"
        />
        <circle cx="92" cy="-196" r="5.500" fill={INK} />
        <circle cx="94" cy="-198" r="2" fill="#fff" />
        <circle cx="86" cy="-181" r="6.500" fill="#d98f83" opacity=".5" />
        {/* its harness: a blanket, a collar with bells and the bridle */}
        <path
          d="M-24-143C-8-138 8-138 22-142L26-104Q2-96-24-102Z"
          fill={WINE}
        />
        <path d="M-24-108Q2-102 26-110L26-104Q2-96-24-102Z" fill={WOOL} />
        <path
          d="M-14-126 -9-116-4-126 1-116 6-126 11-116 16-126"
          fill="none"
          stroke={WOOL}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M-22-86Q24-78 72-112M34-148Q62-140 80-118"
          fill="none"
          stroke="#6d2530"
          strokeWidth="8"
        />
        <path
          d="M40-145h.01M52-140h.01M64-132h.01M74-123h.01"
          stroke={GOLD}
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path
          d="M104-212Q98-190 104-167M100-190 62-192"
          fill="none"
          stroke="#6d2530"
          strokeWidth="4"
        />
      </Part>
      <Leg x={x} hx={40} half={!half} />
    </Whole>
  </>
);

/* ----- the sleigh ----- */

const SEAT = SNOW - 62;
const SLEIGH = 430;
/** The three in it, all girls: each with a bow, a dress and lashes. */
const GIRLS: readonly {
  who: Who;
  x: number;
  arms: "up" | "down";
  joy?: boolean;
  look?: number;
  late?: boolean;
  paint: string;
  bow: readonly [x: number, y: number, s: number, fill: string, dark: string];
}[] = [
  {
    who: "rabbit",
    x: -74,
    arms: "up",
    joy: true,
    paint: "#b56a68",
    bow: [0, -194, 1, "#a13a45", "#6d2530"],
  },
  {
    who: "fox",
    x: 18,
    arms: "down",
    late: true,
    paint: "#3f6470",
    bow: [-34, -198, 0.9, "#6f9aa5", "#3f6470"],
  },
  {
    who: "penguin",
    x: 102,
    arms: "down",
    look: 1,
    paint: "#a13a45",
    bow: [30, -176, 0.95, "#e0a59a", "#b0675f"],
  },
];
const Sleigh = () => (
  <Whole
    className="sl-rock"
    style={{
      transformOrigin: `calc(${SLEIGH} * var(--u)) calc(${SNOW} * var(--u))`,
    }}
  >
    {/* the inside of its back */}
    <Part on={{ x: SLEIGH, y: SNOW, s: 1 }} box={[-180, -190, 380, 190]}>
      <path
        d="M-150-60C-164-110-160-150-138-172-122-184-104-172-104-154-104-126-92-112-60-108L120-100V-40H-140Z"
        fill="#4e1a23"
      />
    </Part>
    {GIRLS.map(({ who, x, bow, ...pose }) => {
      const at = {
        who,
        x: SLEIGH + x,
        y: SEAT,
        size: 1.06,
        age: "child",
      } as const;
      return (
        <Whole key={who} className={pose.late ? "sl-girl is-other" : "sl-girl"}>
          <Figure
            {...at}
            arms={pose.arms}
            joy={pose.joy}
            look={pose.look}
            outfit={{ kind: "dress", paint: pose.paint, trim: WOOL }}
          />
          <Worn {...at}>
            {!pose.joy && <Lashes who={who} />}
            <g transform={`translate(${bow[0]} ${bow[1]})`}>
              <Bow y={0} s={bow[2]} fill={bow[3]} dark={bow[4]} />
            </g>
          </Worn>
        </Whole>
      );
    })}
    <Part on={{ x: SLEIGH, y: SNOW, s: 1 }} box={[-200, -200, 440, 210]}>
      {/* the runners, curled up in front */}
      <path
        d="M-150-6H150C196-6 214-34 206-62 200-80 178-78 178-62 178-52 188-48 192-54"
        fill="none"
        stroke={GOLD_DARK}
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M-150-9H150C190-9 208-34 202-60"
        fill="none"
        stroke={GOLD}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M-96-6-78-42M-20-6V-40M60-6V-40M126-6 104-42"
        stroke={GOLD_DARK}
        strokeWidth="8"
      />
      {/* its side: high behind, low where they sit, and a scroll in front */}
      <path
        d="M-166-154C-172-184-134-190-126-162-118-130-94-112-50-106 0-100 60-104 104-116 132-124 146-150 172-146 192-142 192-116 174-114 166-114 164-122 168-126 154-118 156-84 136-56 126-42 108-38 88-38H-92C-136-38-156-96-166-154Z"
        fill="#8f2f3a"
      />
      <path
        d="M-158-124C-142-84-110-62-40-60 40-58 110-62 146-84 142-70 134-56 130-50 122-40 108-38 88-38H-92C-128-38-148-80-158-124Z"
        fill="#2a0d13"
        opacity=".28"
      />
      <path
        d="M-166-154C-172-184-134-190-126-162-118-130-94-112-50-106 0-100 60-104 104-116 132-124 146-150 172-146 192-142 192-116 174-114 166-114 164-122 168-126"
        fill="none"
        stroke={GOLD}
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M-126-84C-104-56-70-54-44-70-24-82-6-72-12-60-18-52-28-58-24-64M112-84C92-56 60-54 36-70 16-82-2-72 4-60 10-52 20-58 16-64"
        fill="none"
        stroke={GOLD}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M-6-90 0-102 6-90 18-88 9-80 11-68 0-74-11-68-9-80-18-88Z"
        fill={GOLD}
        transform="translate(0 2) scale(.9)"
      />
      {/* a rug over its side */}
      <path
        d="M-86-116Q-60-104-26-106L-30-66-38-72-46-64-54-71-62-63-70-71-78-64-84-74Z"
        fill="#3f6470"
      />
      <path
        d="M-86-104Q-58-92-27-94M-86-88Q-58-78-29-80"
        fill="none"
        stroke={WOOL}
        strokeWidth="4"
      />
    </Part>
  </Whole>
);
/** The reins and the pole, from the sleigh to the first of the two. */
const FRONT = 1190;
const BEHIND = 890;
const Reins = () => (
  <svg viewBox="500 640 800 200" style={place(500, 640, 800, 200)}>
    <path
      d={`M${SLEIGH + 184} ${SNOW - 62}L${BEHIND - 20} ${SNOW - 84}M${BEHIND + 68} ${SNOW - 106}Q${BEHIND + 170} ${SNOW - 72} ${FRONT - 24} ${SNOW - 86}`}
      fill="none"
      stroke="#5b3f2f"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d={`M${SLEIGH + 138} ${SNOW - 104}Q${SLEIGH + 300} ${SNOW - 88} ${BEHIND + 60} ${SNOW - 150}M${BEHIND + 60} ${SNOW - 150}Q${BEHIND + 210} ${SNOW - 92} ${FRONT + 60} ${SNOW - 150}`}
      fill="none"
      stroke="#6d2530"
      strokeWidth="3.500"
    />
  </svg>
);

/** Snow thrown up by the runners and the hooves. */
const spray = [
  ...Array.from({ length: 9 }, (_, i) => [SLEIGH - 150, i, 9] as const),
  ...Array.from({ length: 4 }, (_, i) => [BEHIND - 50, i, 4] as const),
  ...Array.from({ length: 4 }, (_, i) => [FRONT - 50, i, 4] as const),
].map(([x, i, of]) => (
  <i
    key={`${x} ${i}`}
    className="sl-spray"
    style={
      {
        ...place(x, SNOW - 18, 20, 20),
        "--at": `${n1((-i * 14) / of) / 10}s`,
        "--up": [-20, -40, -12, -30, -48][i % 5],
        "--far": x < SLEIGH ? -150 : -70,
      } as CSSProperties
    }
  />
));

const Scene = () => (
  <>
    <Strip className="is-hills">
      <path className="sc-hill-far" d={hill(farHill)} />
      <Tiled>
        <Wood trees={farWood} />
      </Tiled>
    </Strip>
    <Strip className="is-wood">
      <path className="sc-hill-near" d={hill(nearHill)} />
      <Tiled>
        <Wood trees={nearWood} />
      </Tiled>
    </Strip>
    <Strip className="is-ground">
      <path className="sc-snow" d={hill(ground)} />
      <Tiled>
        {PINES.map(([x, h]) => (
          <Pine key={x} x={x} h={h} />
        ))}
        <Post x={400} />
        <Post x={1080} />
        <Snowman x={800} />
      </Tiled>
    </Strip>
    {spray}
    <Sleigh />
    <Reindeer x={BEHIND} />
    <Reindeer x={FRONT} half />
    <Reins />
    <Strip className="is-front">
      <path
        className="sc-drift"
        d={`M${-TILE} 886H${TILE * 3}V960H${-TILE}Z`}
      />
      <Tiled>
        <path className="sc-drift" d={heaps} />
      </Tiled>
    </Strip>
  </>
);

export const SlideSleigh = memo(function SlideSleigh({
  theme,
  shown,
}: {
  theme: SceneTheme;
  shown: boolean;
}) {
  return (
    <SlideScene className="slide-sleigh" theme={theme} shown={shown}>
      <Scene />
    </SlideScene>
  );
});
