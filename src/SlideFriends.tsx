import type { ReactNode } from "react";
import { n1 } from "./SlideScene";
import { lying, Settled } from "./SlideSnow";

/* The animals of the slides, seen from the front (the rabbit from behind as well): what
   is the same in every scene. The scenes give them their eyes, their arms and what they
   hold (SlidePrayer.tsx, SlideGift.tsx). Drawn round 0,0 between their feet. */

interface Faced {
  eyes: ReactNode;
}
export const INK = "#33241f";
export const WINE = "#8f2f3a";
export const DEEP_WINE = "#7c2731";
export const WOOL = "#e9d9bb";
export const RABBIT_FUR = "#dcc7ab";
export const RABBIT_KNIT = "#4c7480";
export const FAWN_FUR = "#a6724d";
export const BEAR_FUR = "#f1eade";
export const CAP = "#3f7a5f";

/* The snow on them, a little on what faces up. */
const SNOW = {
  bear: lying([0, -296, 98, 84, -36, 30, 17], [-72, -358, 27, 27, -58, 40, 10]),
  bearMore: lying([72, -358, 27, 27, -40, 58, 10]),
  rabbit: lying([0, -148, 48, 48, -40, 34, 12]),
  rabbitBack: lying([0, -150, 48, 48, -40, 34, 12]),
  ear: lying([-20, -249, 13, 15, -70, 60, 8]),
  otherEar: lying([20, -249, 13, 15, -60, 70, 8]),
  backEar: lying([-24, -254, 13, 15, -70, 60, 8]),
  otherBackEar: lying([22, -254, 13, 15, -60, 70, 8]),
  fawn: lying([0, -184, 42, 44, -44, 36, 11]),
  fawnEar: lying([-60, -205, 26, 14, -52, 48, 7]),
  penguin: lying(
    [0, -206, 12, 12, -70, 62, 8],
    [0, -156, 45, 44, -62, -20, 10],
  ),
  penguinMore: lying([0, -156, 45, 44, 16, 56, 9]),
  cap: lying([0, -138, 11, 11, -70, 62, 8], [0, -90, 33, 41, -66, -20, 9]),
  capMore: lying([0, -90, 33, 41, 18, 58, 8]),
  spines: lying([0, -46, 62, 59, -82, -44, 9], [0, -46, 62, 59, 46, 80, 8]),
};
/** On the hedgehog's back, where its cap ends. */
export const SnowySpines = () => <Settled d={SNOW.spines} />;

export const BearBody = () => (
  <>
    <ellipse cy="8" rx="152" ry="12" fill="#0b1c2a" opacity=".2" />
    <path
      d="M-126-8C-150-104-134-196-78-228-40-246 40-246 78-228 134-196 150-104 126-8Q0 16-126-8Z"
      fill={BEAR_FUR}
    />
    <path
      d="M-40-236C-134-212-150-104-126-8-100-1-74 2-48 4-104-60-104-170-40-236Z"
      fill="#8f9fae"
      opacity=".3"
    />
    <ellipse cx="4" cy="-84" rx="76" ry="88" fill="#fbf7ef" />
    {[-84, 84].map((x) => (
      <g key={x} transform={`translate(${x}-22)`}>
        <ellipse cx={-x / 6} cy="4" rx="50" ry="30" fill="#e2dacd" />
        <ellipse rx="37" ry="39" fill={BEAR_FUR} />
        <ellipse cy="10" rx="19" ry="15" fill="#c2a79b" />
        <circle cx="-18" cy="-12" r="6.500" fill="#c2a79b" />
        <circle cy="-19" r="7" fill="#c2a79b" />
        <circle cx="18" cy="-12" r="6.500" fill="#c2a79b" />
      </g>
    ))}
  </>
);
/** `cub`: a child, without the glasses. */
export const BearHead = ({ eyes, cub }: Faced & { cub?: boolean }) => (
  <>
    <g fill="#e2dacd">
      <circle cx="-72" cy="-358" r="27" />
      <circle cx="72" cy="-358" r="27" />
    </g>
    <g fill="#c9a79c">
      <circle cx="-70" cy="-356" r="14" />
      <circle cx="70" cy="-356" r="14" />
    </g>
    <path
      d="M-98-292C-98-346-54-380 0-380S98-346 98-292C98-240 54-212 0-212S-98-240-98-292Z"
      fill={BEAR_FUR}
    />
    <path
      d="M-38-374C-78-360-98-334-98-292-98-240-54-212 0-212-56-238-78-310-38-374Z"
      fill="#8f9fae"
      opacity=".24"
    />
    <Settled d={SNOW.bear} />
    <Settled d={SNOW.bearMore} />
    <ellipse cx="3" cy="-248" rx="44" ry="31" fill="#fffcf5" />
    <path d="M-17-270Q3-280 23-270 23-252 3-250-17-252-17-270Z" fill={INK} />
    <ellipse cx="-2" cy="-268" rx="7" ry="2.500" fill="#fff" opacity=".5" />
    <path
      d="M3-250v7M-14-240Q-6-231 3-241 12-231 20-240"
      fill="none"
      stroke={INK}
      strokeWidth="4"
      strokeLinecap="round"
    />
    <g fill="#dc9a8c" opacity=".5">
      <circle cx="-62" cy="-252" r="14" />
      <circle cx="66" cy="-252" r="14" />
    </g>
    {eyes}
    {!cub && (
      <g fill="none" stroke="#a9813f" strokeWidth="4.500">
        <circle cx="-40" cy="-284" r="25" />
        <circle cx="45" cy="-284" r="25" />
        <path d="M-15-287Q3-297 20-287M-65-287-94-296M70-287 95-296" />
      </g>
    )}
    <path
      d="M-92-226C-54-194 54-194 92-226 102-214 102-198 92-188 46-160-46-160-92-188-102-198-102-214-92-226Z"
      fill={WINE}
    />
    <path d="M-62-186-30-178-40-116-72-124Z" fill={DEEP_WINE} />
    <path
      d="M-68-211-72-180M-40-201-43-169M-10-198-10-165M20-199 21-166M50-205 54-172M76-216 82-184M-66-150-36-143"
      stroke={WOOL}
      strokeWidth="5"
    />
    <path
      d="M-68-122-70-114M-56-119-58-111M-44-116-46-108"
      stroke={WOOL}
      strokeWidth="4"
      strokeLinecap="round"
    />
  </>
);
/** Its face, without the ears. */
export const RabbitFace = ({ eyes }: Faced) => (
  <>
    <path
      d="M-48-148C-48-180-28-196 0-196S48-180 48-148C48-120 28-106 0-106S-48-120-48-148Z"
      fill={RABBIT_FUR}
    />
    <path
      d="M22-191C38-184 48-170 48-148 48-120 28-106 0-106 30-120 40-158 22-191Z"
      fill="#8d6f52"
      opacity=".2"
    />
    <Settled d={SNOW.rabbit} />
    <ellipse cx="-3" cy="-126" rx="21" ry="14" fill="#f3e6d2" />
    <path d="M-9-137H3L-3-130Z" fill="#a8504f" />
    <path
      d="M-3-130v3M-12-124Q-7-118-3-125 1-118 7-124"
      fill="none"
      stroke={INK}
      strokeWidth="2.600"
      strokeLinecap="round"
    />
    {eyes}
    <g fill="#d98f83" opacity=".55">
      <circle cx="-34" cy="-131" r="7.500" />
      <circle cx="29" cy="-131" r="7.500" />
    </g>
  </>
);
export const FawnBody = () => (
  <>
    <ellipse cy="7" rx="72" ry="9" fill="#0b1c2a" opacity=".2" />
    <path
      d="M-46-6C-58-68-42-140 0-146 42-140 58-68 46-6Q0 8-46-6Z"
      fill={FAWN_FUR}
    />
    <path
      d="M14-145C46-132 58-66 46-6 36-2 26 0 14 1 34-40 38-100 14-145Z"
      fill="#5c3822"
      opacity=".24"
    />
    <path
      d="M-6-134C-30-110-28-50-18-4H16C24-50 26-110-6-134Z"
      fill="#ead3af"
    />
    <g fill="#ead3af">
      <circle cx="-37" cy="-84" r="4" />
      <circle cx="-33" cy="-100" r="3.500" />
      <circle cx="38" cy="-88" r="4" />
      <circle cx="34" cy="-104" r="3.500" />
      <circle cx="42" cy="-72" r="3.500" />
    </g>
  </>
);
export const FawnHead = ({ eyes }: Faced) => (
  <>
    <g stroke="#6d4a33" strokeWidth="7" strokeLinecap="round" fill="none">
      <path d="M-17-218Q-30-236-27-258M-28-240Q-39-246-41-254" />
      <path d="M17-218Q30-236 27-258M28-240Q39-246 41-254" />
    </g>
    {[1, -1].map((way) => (
      <g key={way} transform={`scale(${way} 1)`}>
        <path
          d="M-30-200C-50-222-76-220-88-208-80-188-52-178-30-186Z"
          fill="#96643f"
        />
        <path
          d="M-36-197C-54-212-68-212-78-206-68-194-52-188-36-191Z"
          fill="#dba594"
        />
        <Settled d={SNOW.fawnEar} />
      </g>
    ))}
    <path
      d="M-42-184C-42-214-24-228 0-228S42-214 42-184C42-168 38-160 32-150 20-132-20-132-32-150-38-160-42-168-42-184Z"
      fill={FAWN_FUR}
    />
    <path
      d="M16-225C32-220 42-206 42-184 42-168 38-160 32-150 26-142 14-138 4-136 28-158 34-196 16-225Z"
      fill="#5c3822"
      opacity=".22"
    />
    <Settled d={SNOW.fawn} />
    <path
      d="M-27-154C-27-170-14-176-2-176S23-170 23-154C23-138 10-132-2-132S-27-138-27-154Z"
      fill="#ead3af"
    />
    <path d="M-13-172Q-2-178 9-172 8-160-2-159-12-160-13-172Z" fill="#4b2c26" />
    <path
      d="M-2-159v4M-11-150Q-6-144-2-151 2-144 7-150"
      fill="none"
      stroke="#4b2c26"
      strokeWidth="2.800"
      strokeLinecap="round"
    />
    {eyes}
    <g fill="#d98f83" opacity=".5">
      <circle cx="-32" cy="-168" r="7" />
      <circle cx="27" cy="-168" r="7" />
    </g>
    <path
      d="M-38-142C-16-126 16-126 38-142L42-122C20-106-20-106-42-122Z"
      fill={WINE}
    />
    <path d="M36-122 48-84 26-80 16-114Z" fill={DEEP_WINE} />
    <path
      d="M-28-135-31-115M-12-130-13-110M6-130 7-110M24-134 27-114M44-98 23-93"
      stroke={WOOL}
      strokeWidth="3.500"
    />
  </>
);
/** The hedgehog's spines, a ragged edge round its back. */
export const spines = (rx: number, ry: number, count: number) => {
  let d = "";
  for (let i = 0; i <= count * 2; i++) {
    const a = Math.PI * (0.93 + (1.14 * i) / (count * 2));
    const out = i % 2 ? 1.17 : 1;
    d += `${i ? "L" : "M"}${n1(Math.cos(a) * rx * out)} ${n1(-46 + Math.sin(a) * ry * out)}`;
  }
  return `${d}L34 2-34 2Z`;
};
export const SPINES = [
  spines(58, 55, 14),
  spines(47, 45, 12),
  spines(33, 32, 9),
];
export const HedgehogBody = ({ eyes }: Faced) => (
  <>
    <ellipse cy="5" rx="60" ry="8" fill="#0b1c2a" opacity=".2" />
    <path d={SPINES[0]} fill="#4d382e" />
    <path d={SPINES[1]} fill="#6b5040" />
    <SnowySpines />
    <path
      d="M-39-44C-39-74-22-90 0-90S39-74 39-44C39-12 24 3 0 3S-39-12-39-44Z"
      fill="#ecd7b6"
    />
    <path
      d="M14-88C32-80 39-66 39-44 39-12 24 3 0 3 28-14 34-56 14-88Z"
      fill="#8d6f52"
      opacity=".2"
    />
    {eyes}
    <ellipse cx="1" cy="-48" rx="7" ry="5.500" fill={INK} />
    <path
      d="M-6-39Q1-33 8-39"
      fill="none"
      stroke={INK}
      strokeWidth="2.600"
      strokeLinecap="round"
    />
    <g fill="#d98f83" opacity=".55">
      <circle cx="-26" cy="-47" r="6.500" />
      <circle cx="28" cy="-47" r="6.500" />
    </g>
  </>
);
export const FEATHER = "#4b566e";
export const FEATHER_DARK = "#384156";
export const Eyes = ({
  at,
  r,
  look = 0,
}: {
  at: readonly (readonly [number, number])[];
  r: number;
  /** How far they look to a side. */
  look?: number;
}) =>
  at.map(([x, y]) => (
    <g key={x}>
      <circle cx={x + look} cy={y} r={r} fill={INK} />
      <circle
        cx={n1(x + look + r * 0.35)}
        cy={n1(y - r * 0.4)}
        r={n1(r * 0.36)}
        fill="#fff"
      />
    </g>
  ));
/** Eyes shut with joy. */
export const Joy = ({
  at,
  w,
}: {
  at: readonly (readonly [number, number])[];
  w: number;
}) => (
  <path
    d={at
      .map(
        ([x, y]) =>
          `M${x - w} ${y + 3}Q${x} ${n1(y - w * 1.1)} ${x + w} ${y + 3}`,
      )
      .join("")}
    fill="none"
    stroke={INK}
    strokeWidth={n1(w * 0.42)}
    strokeLinecap="round"
  />
);

export const PenguinBody = () => (
  <>
    <ellipse cy="6" rx="58" ry="8" fill="#0b1c2a" opacity=".2" />
    <path
      d="M36-86C58-82 72-100 78-116 84-94 74-58 46-54Z"
      fill={FEATHER_DARK}
    />
    <path
      d="M-50-10C-60-70-40-118 0-120 40-118 60-70 50-10Q0 14-50-10Z"
      fill={FEATHER}
    />
    <path
      d="M14-119C46-110 60-66 50-10 40-4 30 0 20 2 42-36 42-84 14-119Z"
      fill={FEATHER_DARK}
    />
    <path
      d="M0-104C-28-104-38-70-36-34-34-10-20 0 0 0S34-10 36-34C38-70 28-104 0-104Z"
      fill="#f6efe2"
    />
    <path d="M-8 6C-10-4-34-6-36 6ZM8 6C10-4 34-6 36 6Z" fill="#c98a45" />
  </>
);
export const PenguinHead = ({ eyes }: Faced) => (
  <>
    <ellipse cy="-138" rx="46" ry="41" fill={FEATHER} />
    <path
      d="M20-175C38-168 46-154 46-138 46-116 26-98 0-97 28-112 36-146 20-175Z"
      fill={FEATHER_DARK}
    />
    <path
      d="M-3-148C-14-162-38-158-39-134-39-112-21-102-3-102S33-112 33-134C32-158 8-162-3-148Z"
      fill="#f6efe2"
    />
    {eyes}
    <path
      d="M-15-129C-10-135 4-135 9-129 6-118 1-114-3-114S-12-118-15-129Z"
      fill="#c98a45"
    />
    <path
      d="M-14-128Q-3-122 8-128"
      fill="none"
      stroke="#8f5a26"
      strokeWidth="2.200"
      strokeLinecap="round"
    />
    <g fill="#d98f83" opacity=".6">
      <circle cx="-30" cy="-124" r="6.500" />
      <circle cx="24" cy="-124" r="6.500" />
    </g>
    <path
      d="M-44-156C-46-188-24-200 0-200S46-188 44-156C22-168-22-168-44-156Z"
      fill={WINE}
    />
    <path
      d="M-34-176l7-6 7 6 7-6 7 6 7-6 7 6 7-6 7 6 6-5"
      fill="none"
      stroke={WOOL}
      strokeWidth="3"
    />
    <path
      d="M-46-154Q0-172 46-154"
      fill="none"
      stroke="#efe3cb"
      strokeWidth="14"
      strokeLinecap="round"
    />
    <circle cy="-206" r="12" fill="#efe3cb" />
    <Settled d={SNOW.penguin} />
    <Settled d={SNOW.penguinMore} />
    <path
      d="M-40-104C-18-90 18-90 40-104L44-86C20-72-20-72-44-86Z"
      fill={CAP}
    />
    <path
      d="M-26-97-28-79M-9-93-10-75M9-93 10-75M26-97 28-79"
      stroke={WOOL}
      strokeWidth="3.500"
    />
  </>
);
export const RabbitBody = () => (
  <>
    <ellipse cy="6" rx="62" ry="8" fill="#0b1c2a" opacity=".2" />
    <path
      d="M-42-14C-50-78-34-120 0-122 34-120 50-78 42-14 20 2-20 2-42-14Z"
      fill={RABBIT_KNIT}
    />
    <path
      d="M10-121C36-114 49-74 42-14 32-6 20-3 8-2 26-40 28-86 10-121Z"
      fill="#1c3a45"
      opacity=".28"
    />
    <path
      d="M-45-46Q0-28 45-46M-43-32Q0-14 44-32"
      fill="none"
      stroke="#eadfc8"
      strokeWidth="5"
    />
  </>
);
/** Its ears, laid back a little. */
export const RabbitEars = () => (
  <>
    <g transform="rotate(-24-16-186)">
      <path
        d="M-30-184C-40-222-34-262-20-264-6-262 0-222-6-184Z"
        fill={RABBIT_FUR}
      />
      <path
        d="M-25-190C-31-222-27-250-20-252-13-250-9-222-12-190Z"
        fill="#e3aca1"
      />
      <Settled d={SNOW.ear} />
    </g>
    <g transform="rotate(26 16-186)">
      <path
        d="M6-184C0-222 6-262 20-264 34-262 40-222 30-184Z"
        fill="#cbb393"
      />
      <path
        d="M12-190C9-222 13-250 20-252 27-250 31-222 25-190Z"
        fill="#d99f95"
      />
      <Settled d={SNOW.otherEar} />
    </g>
  </>
);
/** The hedgehog's cap. */
export const Beanie = () => (
  <>
    <path
      d="M-32-86C-34-118-14-132 0-132S34-118 32-86C14-96-14-96-32-86Z"
      fill={CAP}
    />
    <path
      d="M-17-124-19-96M-6-130-6-98M6-130 6-98M17-124 19-96"
      stroke="#2d6049"
      strokeWidth="3"
    />
    <path
      d="M-34-84Q0-100 34-84"
      fill="none"
      stroke="#efe3cb"
      strokeWidth="12"
      strokeLinecap="round"
    />
    <circle cy="-138" r="11" fill="#efe3cb" />
    <Settled d={SNOW.cap} />
    <Settled d={SNOW.capMore} />
  </>
);
/** Two paws laid together, their tips up at 0,0. */
export const Paws = ({
  y,
  s = 1,
  fill,
  line,
}: {
  y: number;
  s?: number;
  fill: string;
  line: string;
}) => (
  <g transform={`translate(0 ${y}) scale(${s})`}>
    <path d="M-1 0C-13-2-20 14-20 32-20 44-10 48-1 46Z" fill={fill} />
    <path d="M1 0C13-2 20 14 20 32 20 44 10 48 1 46Z" fill={fill} />
    <path d="M0 2V45" stroke={line} strokeWidth="3" strokeLinecap="round" />
  </g>
);
/** An eye shut in prayer. */
export const Shut = ({ x, y, w = 9 }: { x: number; y: number; w?: number }) => (
  <path
    d={`M${x - w} ${y}Q${x} ${y + w * 0.95} ${x + w} ${y}M${n1(x - w * 0.55)} ${n1(y + w * 0.5)}l-3 4M${n1(x + w * 0.55)} ${n1(y + w * 0.5)}l3 4`}
    fill="none"
    stroke={INK}
    strokeWidth={n1(w * 0.36)}
    strokeLinecap="round"
  />
);
/** The rabbit from behind: its back, and its head. */
export const RabbitBackBody = () => (
  <>
    <path
      d="M-44-6C-52-76-36-120 0-122 36-120 52-76 44-6 22 8-22 8-44-6Z"
      fill={RABBIT_KNIT}
    />
    <path
      d="M10-121C36-114 51-74 44-6 32 0 20 3 8 4 26-40 28-86 10-121Z"
      fill="#1c3a45"
      opacity=".28"
    />
    <path
      d="M-48-46Q0-30 48-46M-47-32Q0-16 47-32"
      fill="none"
      stroke="#eadfc8"
      strokeWidth="5"
    />
    <circle cy="-8" r="15" fill="#f6ecdc" />
  </>
);
export const RabbitBackHead = () => (
  <>
    <path
      d="M-32-182C-44-222-38-268-24-270-10-268-2-222-8-182Z"
      fill={RABBIT_FUR}
    />
    <Settled d={SNOW.backEar} />
    <g transform="rotate(12 20-186)">
      <path
        d="M8-182C2-222 8-268 22-270 36-268 42-222 32-182Z"
        fill="#cbb393"
      />
      <Settled d={SNOW.otherBackEar} />
    </g>
    <path
      d="M-48-150C-48-182-28-198 0-198S48-182 48-150C48-122 28-108 0-108S-48-122-48-150Z"
      fill={RABBIT_FUR}
    />
    <path
      d="M22-193C38-186 48-172 48-150 48-122 28-108 0-108 30-122 40-160 22-193Z"
      fill="#8d6f52"
      opacity=".2"
    />
    <Settled d={SNOW.rabbitBack} />
  </>
);
