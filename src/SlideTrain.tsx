import { memo } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { SceneTheme } from "./domain";
import { Figure } from "./SlideFigure";
import { BearHead, CAP, Eyes, WINE, WOOL } from "./SlideFriends";
import {
  CREAM_BAND,
  GOLD,
  GOLD_BAND,
  Present,
  TEAL,
  WINE_BAND,
} from "./SlidePresent";
import { dice, n1, Part, place, SlideScene, Wood } from "./SlideScene";
import type { Spot } from "./SlideScene";
import "./slide-train.css";

/* The second page that says TBC Christmas Gift: a small steam train brings the presents
   through the snow, with the friends in its wagons and the bear at the engine. The train
   keeps its place on the screen and the country goes by behind it, so that everyone on it
   is always in sight.

   The words reach down to 480; the train and the mountains stay below 560. The country is
   a strip that repeats every 1600, in layers that pass at speeds of their own
   (slide-train.css). */

/** Where the wheels meet the rails. */
const RAIL = 868;
export const TILE = 1600;
/** Enough of them for a screen twice as wide as the picture, once they have moved by one. */
const TILES = [-1, 0, 1, 2];

/* ----- the country ----- */

export const Strip = ({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) => (
  <svg
    className={`tr-strip ${className}`}
    viewBox="0 540 1600 360"
    style={place(0, 540, 1600, 360)}
  >
    {children}
  </svg>
);
export const Tiled = ({ children }: { children: ReactNode }) =>
  TILES.map((k) => (
    <g key={k} transform={`translate(${k * TILE} 0)`}>
      {children}
    </g>
  ));

/** The height of a hill that meets itself again after 1600. */
type Waves = readonly (readonly [times: number, high: number, turn: number])[];
export const heightOf = (base: number, waves: Waves) => (x: number) =>
  base +
  waves.reduce(
    (sum, [times, high, turn]) =>
      sum + high * Math.sin((x / TILE) * Math.PI * 2 * times + turn),
    0,
  );
export const hill = (height: (x: number) => number) => {
  let d = `M${-TILE} 960`;
  for (let x = -TILE; x <= TILE * 3; x += 32) d += `L${x} ${n1(height(x))}`;
  return `${d}V960Z`;
};

const PEAKS = [
  [90, 632, 150],
  [270, 584, 190],
  [452, 640, 140],
  [640, 600, 180],
  [835, 646, 150],
  [1010, 592, 185],
  [1190, 636, 150],
  [1370, 578, 200],
  [1530, 640, 140],
] as const;
/** Each a steep triangle with its shaded side and a cap of snow with a ragged edge. */
const Mountains = () => (
  <>
    <path
      className="tr-peak"
      d={PEAKS.map(([x, y, w]) => `M${x - w} 830L${x} ${y} ${x + w} 830Z`).join(
        "",
      )}
    />
    <path
      className="tr-peak-shade"
      d={PEAKS.map(
        ([x, y, w]) =>
          `M${x} ${y}L${x + w} 830H${n1(x + w * 0.2)}L${n1(x - w * 0.06)} ${y + 88} ${n1(x + w * 0.1)} ${y + 50}Z`,
      ).join("")}
    />
    <path
      className="tr-cap"
      d={PEAKS.map(([x, y, w]) => {
        const slope = w / (830 - y);
        const at = (part: number, down: number) =>
          `${n1(x + part * slope * down)} ${n1(y + down)}`;
        return `M${x} ${y}L${at(1, 58)} ${at(0.62, 46)} ${at(0.3, 66)} ${at(-0.05, 44)} ${at(-0.4, 62)} ${at(-0.66, 46)} ${at(-1, 60)}Z`;
      }).join("")}
    />
  </>
);

const farHill = heightOf(790, [
  [1, 14, 0.6],
  [2, 10, 2.1],
  [5, 4, 1],
]);
const nearHill = heightOf(826, [
  [1, 9, 3.4],
  [3, 7, 0.4],
]);
/** The snow the track lies on. */
const ground = heightOf(843, [
  [2, 3, 1.2],
  [5, 2.4, 0.3],
]);
const farWood = (() => {
  const roll = dice(4177);
  return Array.from({ length: 30 }, (_, i) => {
    const x = Math.round((i + 0.2 + roll() * 0.6) * (TILE / 30));
    return [x, n1(farHill(x) + 5), Math.round(34 + roll() * 40)] as const;
  });
})();

/** A small house far off with a light in its window. */
const Hut = ({ x, s = 1 }: { x: number; s?: number }) => (
  <g transform={`translate(${x} ${n1(nearHill(x) + 4)}) scale(${s})`}>
    <rect x="16" y="-58" width="9" height="22" fill="#4d352b" />
    <path d="M-27 0V-30L0-54 27-30V0Z" fill="#6d4a36" />
    <path d="M8 0V-46L27-30V0Z" fill="#2a1a17" opacity=".25" />
    <path className="sc-tiles" d="M0-64 38-29 32-23 0-52-32-23-38-29Z" />
    <rect x="-17" y="-25" width="14" height="14" rx="1.500" fill="#ffd68a" />
    <path d="M-10-25V-11M-17-18H-3" stroke="#6d4a36" strokeWidth="1.800" />
    <path d="M6 0V-20Q12-26 18-20V0Z" fill="#40291f" />
  </g>
);
const HUTS = [
  [214, 1],
  [286, 0.8],
  [742, 0.9],
  [1178, 1.05],
  [1256, 0.85],
  [1318, 0.75],
] as const;

/** A fir by the track, h tall: three tiers, with snow on them where the theme has it. */
export const Pine = ({ x, h, y = 852 }: { x: number; h: number; y?: number }) => {
  const tiers = [0.1, 0.36, 0.62].map((up, i) => {
    const w = h * (0.27 - i * 0.06);
    const foot = -h * up;
    const top = foot - h * (0.46 - i * 0.03);
    return { w, foot, top };
  });
  const p = (...at: number[]) => at.map(n1).join(" ");
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d={`M${p(-h * 0.03, 0)}V${n1(-h * 0.14)}H${n1(h * 0.03)}V0Z`}
        fill="#4b3429"
      />
      {tiers.map(({ w, foot, top }, i) => (
        <g key={i}>
          <path
            className="tr-pine"
            d={`M${p(0, top)}Q${p(w * 0.4, foot - h * 0.12)} ${p(w, foot)}Q${p(w * 0.7, foot + h * 0.035)} ${p(w * 0.45, foot + h * 0.005)}Q${p(0, foot + h * 0.07)} ${p(-w * 0.45, foot + h * 0.005)}Q${p(-w * 0.7, foot + h * 0.035)} ${p(-w, foot)}Q${p(-w * 0.4, foot - h * 0.12)} ${p(0, top)}Z`}
          />
          <path
            d={`M${p(0, top)}Q${p(w * 0.4, foot - h * 0.12)} ${p(w, foot)}Q${p(w * 0.7, foot + h * 0.035)} ${p(w * 0.45, foot + h * 0.005)}Q${p(w * 0.3, foot - h * 0.14)} ${p(0, top)}Z`}
            fill="#071a22"
            opacity=".22"
          />
          <path
            className={`sc-roof ${i === 1 ? "" : "is-heap"}`}
            d={`M${p(0, top - 1)}Q${p(-w * 0.4, foot - h * 0.12)} ${p(-w, foot)}Q${p(-w * 0.62, foot - h * 0.02)} ${p(-w * 0.5, foot - h * 0.07)}Q${p(-w * 0.3, foot - h * 0.07)} ${p(-w * 0.22, foot - h * 0.17)}Q${p(0, foot - h * 0.2)} ${p(w * 0.14, foot - h * 0.24)}Z`}
          />
        </g>
      ))}
    </g>
  );
};
const PINES = [
  [70, 176],
  [168, 128],
  [430, 196],
  [612, 140],
  [688, 184],
  [958, 156],
  [1102, 200],
  [1186, 132],
  [1436, 178],
] as const;

const sleepers = Array.from(
  { length: TILE / 40 },
  (_, i) => `M${i * 40 + 8} ${RAIL + 7}h22`,
).join("");
/** Low heaps of snow in front of the rails. */
const heaps = (() => {
  const roll = dice(905);
  let d = "";
  for (let i = 0; i < 9; i++) {
    const x = (i + roll() * 0.6) * (TILE / 9);
    const w = 90 + roll() * 90;
    const h = 7 + roll() * 9;
    d += `M${n1(x)} 902C${n1(x + w * 0.2)} ${n1(894 - h)} ${n1(x + w * 0.7)} ${n1(892 - h)} ${n1(x + w)} 902Z`;
  }
  return d;
})();

/* ----- the train ----- */

const BRASS = "#d2ad62";
const BRASS_DARK = "#97733a";
const IRON = "#2d2a33";
const IRON_LIGHT = "#55505e";

/** One wheel, turning about its own middle. */
const Wheel = ({ x, r, big }: { x: number; r: number; big?: boolean }) => {
  const spokes = Array.from({ length: big ? 8 : 6 }, (_, i) => {
    const a = (Math.PI * 2 * i) / (big ? 8 : 6);
    return `M0 0L${n1(Math.cos(a) * r * 0.78)} ${n1(Math.sin(a) * r * 0.78)}`;
  }).join("");
  return (
    <svg
      className={`tr-wheel ${big ? "is-big" : ""}`}
      viewBox={`${-r} ${-r} ${2 * r} ${2 * r}`}
      style={place(x - r, RAIL - 2 * r, 2 * r, 2 * r)}
    >
      <circle r={r} fill={IRON} />
      <circle r={r * 0.78} fill={big ? "#6d2530" : "#5b4336"} />
      <path d={spokes} stroke={BRASS} strokeWidth={big ? 4 : 3} />
      <circle
        r={r * 0.8}
        fill="none"
        stroke={BRASS_DARK}
        strokeWidth={big ? 3 : 2.4}
      />
      <circle r={r * 0.24} fill={BRASS} />
    </svg>
  );
};

/** What rides together: it rocks a little on the rails, each a moment after the last. */
const Car = ({ late, children }: { late: number; children: ReactNode }) => (
  <div className="tr-car" style={{ "--late": `${-late}s` } as CSSProperties}>
    {children}
  </div>
);

/** Fir twigs slung along a side, with lights in them. */
const Garland = ({
  from,
  to,
  y,
  slings,
}: {
  from: number;
  to: number;
  y: number;
  slings: number;
}) => {
  const w = (to - from) / slings;
  let d = `M${from} ${y}`;
  const lights: (readonly [number, number])[] = [];
  for (let i = 0; i < slings; i++) {
    const x = from + i * w;
    d += `Q${n1(x + w / 2)} ${y + 26} ${n1(x + w)} ${y}`;
    for (const t of [0.2, 0.5, 0.8])
      lights.push([n1(x + w * t), n1(y + 52 * t * (1 - t))]);
  }
  return (
    <>
      <path d={d} fill="none" stroke="#1f4a3a" strokeWidth="9" />
      <path
        d={d}
        fill="none"
        stroke="#4d8b6d"
        strokeWidth="6"
        strokeDasharray="3 4"
      />
      {lights.map(([x, ly], i) => (
        <g key={x} transform={`translate(${x} ${ly + 2})`}>
          <circle r="7" fill="#ffd98a" opacity=".2" />
          <circle r="3.400" fill={["#ffe2a0", "#e88a80", "#fff6e0"][i % 3]} />
        </g>
      ))}
    </>
  );
};

/** The side of a wagon, which hides the feet of who is in it. */
const Wagon = ({
  x,
  paint,
  rim,
}: {
  x: number;
  paint: string;
  rim: string;
}) => (
  <>
    <Part on={{ x, y: RAIL, s: 1 }} box={[-130, -130, 260, 135]}>
      <path d="M100-38H132" stroke={IRON} strokeWidth="7" />
      <rect x="-104" y="-46" width="208" height="14" rx="4" fill={IRON} />
      <path d="M-104-102H104L98-44H-98Z" fill={paint} />
      <path
        d="M-101-82H101M-100-63H100"
        stroke="#0c1a1c"
        strokeWidth="2"
        opacity=".28"
      />
      <path d="M58-102H104L98-44H54Z" fill="#0c1a1c" opacity=".16" />
      <path d="M-100-49H100" stroke={BRASS} strokeWidth="4" />
      <rect x="-111" y="-112" width="222" height="13" rx="5" fill={rim} />
      <path
        d="M-106-109H106"
        stroke="#fff"
        strokeWidth="2.500"
        opacity=".25"
        strokeLinecap="round"
      />
      <Garland from={-98} to={98} y={-96} slings={4} />
      <path
        className="sc-roof is-heap"
        d="M-112-108Q-104-119-86-115-66-122-48-114-34-117-24-108-40-104-54-107-70-102-84-106-100-102-112-108ZM38-109Q52-119 70-115 92-120 111-109 96-103 82-106 60-103 38-109Z"
      />
    </Part>
    <Wheel x={x - 62} r={19} />
    <Wheel x={x + 62} r={19} />
  </>
);

const ENGINE: Spot = { x: 1160, y: RAIL, s: 1 };
const DRIVER: Spot = { x: 1045, y: RAIL - 54, s: 0.37 };
const Engine = () => (
  <>
    {/* the inside of the cab, and who drives */}
    <Part on={ENGINE} box={[-170, -215, 120, 130]}>
      <rect x="-162" y="-206" width="100" height="100" fill="#3a2320" />
      <rect x="-162" y="-206" width="100" height="100" fill="#ffc66e33" />
    </Part>
    <Part
      on={DRIVER}
      box={[-130, -440, 260, 330]}
      pin={[0, -226]}
      className="sc-head tr-inside"
    >
      <BearHead
        eyes={
          <Eyes
            at={[
              [-40, -284],
              [45, -284],
            ]}
            r={9}
            look={5}
          />
        }
      />
      {/* its driver's cap */}
      <path
        d="M-74-344C-82-404-44-424 2-424S84-404 78-344Q0-372-74-344Z"
        fill="#3f6470"
      />
      <path
        d="M-44-412Q-58-388-54-358M2-424V-364M48-412Q62-388 58-358"
        fill="none"
        stroke="#2f4d58"
        strokeWidth="5"
      />
      <path
        d="M-78-340Q0-374 80-340L98-326Q0-350-78-326Z"
        fill="#2c4650"
        stroke="#2c4650"
        strokeWidth="6"
        strokeLinejoin="round"
      />
    </Part>
    <Part on={ENGINE} box={[-190, -260, 390, 265]}>
      <path d="M-150-34H150V-60H-150Z" fill={IRON} />
      {/* the boiler */}
      <rect x="-66" y="-142" width="184" height="86" rx="10" fill={WINE} />
      <path d="M-66-132Q24-146 118-132V-116H-66Z" fill="#fff" opacity=".14" />
      <path
        d="M-66-80H118V-66Q118-56 108-56H-66Z"
        fill="#2a0d13"
        opacity=".4"
      />
      <path d="M-28-142V-56M52-142V-56" stroke={BRASS} strokeWidth="6" />
      <rect x="104" y="-146" width="38" height="94" rx="8" fill={IRON} />
      <path d="M113-138V-60" stroke={IRON_LIGHT} strokeWidth="5" />
      <rect x="140" y="-126" width="8" height="54" rx="4" fill={BRASS_DARK} />
      {/* dome, bell and chimney */}
      <path d="M-6-140V-152Q-4-172 14-172T34-152V-140Z" fill={BRASS} />
      <path d="M20-171Q34-168 34-152V-140H24Z" fill={BRASS_DARK} />
      <path d="M112-144 108-184H138L134-144Z" fill={IRON} />
      <path d="M100-206H146L138-182H108Z" fill={IRON_LIGHT} />
      <rect x="97" y="-212" width="52" height="9" rx="4" fill={BRASS} />
      {/* the cab, open at its window */}
      <path
        d="M-170-218H-54V-44H-170ZM-154-196Q-154-202-148-202H-80Q-74-202-74-196V-132H-154Z"
        fillRule="evenodd"
        fill="#7f2a35"
      />
      <path d="M-74-202-54-218V-44H-74Z" fill="#2a0d13" opacity=".28" />
      <path
        d="M-154-132V-196Q-154-202-148-202H-80Q-74-202-74-196V-132"
        fill="none"
        stroke={BRASS}
        strokeWidth="4"
      />
      <rect x="-160" y="-136" width="92" height="9" rx="4" fill={BRASS} />
      <path d="M-160-52H-64" stroke={BRASS} strokeWidth="4" />
      <path d="M-186-216Q-112-246-38-216L-42-206H-182Z" fill={IRON} />
      <path
        className="sc-roof"
        d="M-186-216Q-150-236-112-238-72-236-38-216-52-214-64-218-82-214-98-219-122-213-140-218-160-213-186-216Z"
      />
      <path
        className="sc-roof is-heap"
        d="M-188-214Q-150-248-112-248-72-246-36-214-50-206-64-214-82-208-98-215-122-207-140-215-160-207-188-214Z"
      />
      <path
        className="sc-roof is-heap"
        d="M-52-141Q-34-152-14-145L-8-139Q-30-134-52-141ZM40-140Q66-153 98-143 84-134 66-137 52-134 40-140Z"
      />
      {/* a wreath on its side */}
      <g transform="translate(-112 -97)">
        <circle r="21" fill="none" stroke="#1f4a3a" strokeWidth="12" />
        <circle
          r="21"
          fill="none"
          stroke="#4d8b6d"
          strokeWidth="7"
          strokeDasharray="5 5"
        />
        <path
          d="M-18-11h.01M18-11h.01M-20 9h.01M20 9h.01M0-21h.01"
          stroke="#e9bd62"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M0 20C-10 8-24 12-20 21-18 29-6 26 0 20 6 26 18 29 20 21 24 12 10 8 0 20ZM0 20-8 36M0 20 8 36"
          fill={WOOL}
          stroke={WOOL}
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
      <g transform="translate(0 -4)">
        <Garland from={-52} to={102} y={-116} slings={3} />
      </g>
      {/* the lamp and what clears the snow */}
      <path d="M138-146H152V-136H138Z" fill={IRON} />
      <rect x="146" y="-162" width="24" height="32" rx="7" fill={BRASS} />
      <path d="M150-168H166L163-161H153Z" fill={BRASS_DARK} />
      <path d="M170-160Q180-146 170-132Z" fill="#fff3cf" />
      <path d="M142-52H156L192-8H142Z" fill="#7f2a35" />
      <path
        d="M148-50V-8M158-46 164-8M164-40 180-8"
        stroke={BRASS}
        strokeWidth="3.500"
      />
    </Part>
    <Wheel x={ENGINE.x - 112} r={32} big />
    <Wheel x={ENGINE.x - 30} r={32} big />
    <Wheel x={ENGINE.x + 44} r={18} />
    <Wheel x={ENGINE.x + 100} r={18} />
    {/* the rod that joins the large wheels */}
    <svg
      className="tr-rod"
      viewBox="-54 -7 108 14"
      style={place(ENGINE.x - 71 - 54, RAIL - 32 - 7, 108, 14)}
    >
      <rect x="-50" y="-5" width="100" height="10" rx="5" fill="#cfc6b8" />
      <circle cx="-41" r="4" fill={IRON} />
      <circle cx="41" r="4" fill={IRON} />
    </svg>
  </>
);

/** Steam from the chimney, blown back over the wagons. */
const PUFFS = 14;
const steam = Array.from({ length: PUFFS }, (_, i) => (
  <i
    key={i}
    className="tr-puff"
    style={
      {
        ...place(ENGINE.x + 104, RAIL - 236, 38, 38),
        "--at": `${(-i * 7) / PUFFS}s`,
        "--up": [-14, -30, -4, -24, -10, -34, -18][i % 7],
      } as CSSProperties
    }
  />
));

/** The floor of the wagons, and their middles from the engine back. */
const FLOOR = RAIL - 66;
const CARS = [875, 635, 395] as const;

const Cargo = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 600 1600 300" style={place(0, 600, 1600, 300)}>
    {children}
  </svg>
);

const Train = () => (
  <div className="tr-train">
    {steam}
    <Car late={0.9}>
      <Figure who="fox" x={CARS[2] - 52} y={FLOOR} arms="wave" move="cr-bob" />
      <Cargo>
        <Present
          x={CARS[2] + 26}
          y={FLOOR}
          w={74}
          h={84}
          paper={TEAL}
          print="stars"
          {...CREAM_BAND}
        />
        <Present
          x={CARS[2] + 76}
          y={FLOOR}
          w={52}
          h={62}
          paper={GOLD}
          print="checks"
          {...WINE_BAND}
        />
      </Cargo>
      {/* a small one that jumps with the bumps */}
      <Part
        on={{ x: CARS[2] + 78, y: FLOOR - 64, s: 1 }}
        box={[-30, -60, 60, 64]}
        className="tr-jump"
      >
        <Present w={40} h={32} paper={WINE} print="dots" {...GOLD_BAND} />
      </Part>
      <Wagon x={CARS[2]} paint="#7a5640" rim="#a97e59" />
    </Car>
    <Car late={0.6}>
      <Cargo>
        <Present
          x={CARS[1] - 44}
          y={FLOOR}
          w={104}
          h={86}
          paper="#a13a45"
          print="stars"
          bow={false}
          {...CREAM_BAND}
        />
      </Cargo>
      <Figure
        who="hedgehog"
        x={CARS[1] - 44}
        y={FLOOR - 86}
        size={0.86}
        arms="up"
        move="cr-hop"
        joy
      />
      <Figure
        who="rabbit"
        x={CARS[1] + 54}
        y={FLOOR}
        hold="gift"
        move="cr-bob"
      />
      <Wagon x={CARS[1]} paint={CAP} rim="#5c9c7c" />
    </Car>
    <Car late={0.3}>
      <Cargo>
        <Present
          x={CARS[0]}
          y={FLOOR}
          w={64}
          h={72}
          paper={WOOL}
          print="stripes"
          {...WINE_BAND}
        />
      </Cargo>
      <Figure who="fawn" x={CARS[0] - 56} y={FLOOR} arms="down" move="cr-bob" />
      <Figure
        who="penguin"
        x={CARS[0] + 58}
        y={FLOOR}
        arms="up"
        move="cr-hop is-other"
        joy
      />
      <Wagon x={CARS[0]} paint={TEAL} rim="#7fa3ab" />
    </Car>
    <Car late={0}>
      <i className="tr-beam" style={place(1332, 652, 420, 150)} />
      <Engine />
    </Car>
  </div>
);

const Scene = () => (
  <>
    <Strip className="is-far">
      <Tiled>
        <Mountains />
      </Tiled>
    </Strip>
    <Strip className="is-hills">
      <path className="sc-hill-far" d={hill(farHill)} />
      <Tiled>
        <Wood trees={farWood} />
      </Tiled>
      <path className="sc-hill-near" d={hill(nearHill)} />
      <Tiled>
        {HUTS.map(([x, s]) => (
          <Hut key={x} x={x} s={s} />
        ))}
      </Tiled>
    </Strip>
    <Strip className="is-ground">
      <path className="sc-snow" d={hill(ground)} />
      <Tiled>
        {PINES.map(([x, h]) => (
          <Pine key={x} x={x} h={h} />
        ))}
        <path d={sleepers} stroke="#5b4336" strokeWidth="9" />
      </Tiled>
      <path
        d={`M${-TILE} ${RAIL + 2}H${TILE * 3}`}
        stroke="#4a4652"
        strokeWidth="5"
      />
    </Strip>
    <Train />
    <Strip className="is-front">
      <path
        className="sc-drift"
        d={`M${-TILE} 889H${TILE * 3}V960H${-TILE}Z`}
      />
      <Tiled>
        <path className="sc-drift" d={heaps} />
      </Tiled>
    </Strip>
  </>
);

export const SlideTrain = memo(function SlideTrain({
  theme,
  shown,
}: {
  theme: SceneTheme;
  shown: boolean;
}) {
  return (
    <SlideScene className="slide-train" theme={theme} shown={shown}>
      <Scene />
    </SlideScene>
  );
});
