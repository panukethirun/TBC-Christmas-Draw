import type { ReactNode } from "react";
import { randomFrom } from "./DrawScene";
import type { Box } from "./slidePieces";
import { fleece, Glow, Group, n1, Piece } from "./slidePieces";

/* The shepherds of the scene behind the slides. In the left corner a boy holds up his
   lantern to the star, under an olive tree with a pair of doves, his lamb looking up
   beside him; along the foot an old shepherd warms himself at the fire among his sleeping
   sheep. They have the standby's faces and cloth (StandbyStable.tsx).

   Each figure is drawn round its own feet, and each part that moves is a Piece. */

const SKIN = "#f2d2b3";
const SKIN_SHADE = "#dcb48f";
const CLOTH = "#f1e6cb";
const CLOTH_SHADE = "#d6c6a0";
const WINE = "#8f3546";
const WINE_SHADE = "#6c2735";
const OCHRE = "#b98f52";
const OCHRE_SHADE = "#946f3c";
const WOOL = "#f3ead6";
const WOOL_SHADE = "#d3c5a6";
const FACE = "#7a6656";
const INK = "#4a2c1a";

/** Where a figure stands, and the parts of it: boxes and pivots are the figure's own. */
function figure(x: number, y: number, s: number) {
  return function Part({
    box: [bx, by, bw, bh],
    pivot,
    children,
    ...rest
  }: {
    box: Box;
    pivot?: [number, number];
    className?: string;
    vars?: Record<`--${string}`, string | number>;
    children: ReactNode;
  }) {
    return (
      <Piece
        box={[x + bx * s, y + by * s, bw * s, bh * s]}
        pivot={pivot && [x + pivot[0] * s, y + pivot[1] * s]}
        {...rest}
      >
        <g transform={`translate(${x} ${y}) scale(${s})`}>{children}</g>
      </Piece>
    );
  };
}

/* ----- the olive tree ----- */

type Branch = [
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
];
/** Leaves in pairs along a branch, in two tones, and the olives among them. */
function sprig(seed: string, [x0, y0, cx, cy, x1, y1]: Branch, size: number) {
  const rnd = randomFrom(seed);
  const pairs = Math.round(Math.hypot(x1 - x0, y1 - y0) / (size * 0.42));
  const tones = ["", ""];
  const olives: [number, number][] = [];
  for (let i = 1; i <= pairs; i++) {
    const t = 0.12 + (i / pairs) * 0.88;
    const v = 1 - t;
    const x = v * v * x0 + 2 * v * t * cx + t * t * x1;
    const y = v * v * y0 + 2 * v * t * cy + t * t * y1;
    const along = Math.atan2(
      v * (cy - y0) + t * (y1 - cy),
      v * (cx - x0) + t * (x1 - cx),
    );
    for (const side of i === pairs ? [0] : [-1, 1]) {
      const a = along + side * (0.75 + rnd() * 0.5);
      const l = size * (0.8 + rnd() * 0.45);
      const [ex, ey] = [x + Math.cos(a) * l, y + Math.sin(a) * l];
      const [mx, my] = [(x + ex) / 2, (y + ey) / 2];
      const [px, py] = [-Math.sin(a) * l * 0.27, Math.cos(a) * l * 0.27];
      tones[rnd() < 0.45 ? 1 : 0] +=
        `M${n1(x)} ${n1(y)}Q${n1(mx + px)} ${n1(my + py)} ${n1(ex)} ${n1(ey)} ${n1(mx - px)} ${n1(my - py)} ${n1(x)} ${n1(y)}Z`;
      if (side === 1 && rnd() < 0.24) olives.push([x + 3, y + 8]);
    }
  }
  return { stem: `M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`, tones, olives };
}
/* The far branches first. */
const branches: { at: Branch; size: number; sway: number }[] = [
  { at: [30, 596, 8, 530, -14, 476], size: 30, sway: 1.5 },
  { at: [44, 588, 74, 508, 66, 432], size: 30, sway: 1.8 },
  { at: [58, 560, 104, 520, 128, 462], size: 29, sway: 2 },
  { at: [34, 566, 30, 490, 14, 424], size: 31, sway: 1.7 },
  { at: [50, 604, 118, 566, 190, 566], size: 28, sway: 2.2 },
  { at: [66, 590, 118, 548, 176, 510], size: 28, sway: 2.1 },
];
const sprigs = branches.map((b, i) => ({
  ...b,
  ...sprig(`olive${i}`, b.at, b.size),
}));

function OliveTree() {
  return (
    <>
      <Piece box={[-30, 560, 160, 270]}>
        <path
          d="M-8 826C12 780 0 730 4 690 8 650 20 620 30 586L48 576C52 604 60 604 78 582L88 590C78 616 62 636 58 668 54 712 62 770 96 822 60 812 40 812-8 826Z"
          fill="#6e5038"
        />
        <path
          d="M58 668C54 712 62 770 96 822 74 815 58 813 42 813 48 770 38 720 44 674 48 644 66 616 88 590 78 616 62 636 58 668Z"
          fill="#543b28"
        />
        <path
          d="M22 800C30 752 18 716 24 676M34 660C36 636 44 616 46 598"
          fill="none"
          stroke="#8a6749"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </Piece>
      {sprigs.map(({ at, stem, tones, olives, sway }, i) => {
        const [x0, y0, , , x1, y1] = at;
        const box: Box = [
          Math.min(x0, x1) - 50,
          Math.min(y0, y1) - 45,
          Math.abs(x1 - x0) + 100,
          Math.abs(y1 - y0) + 90,
        ];
        return (
          <Piece
            key={i}
            box={box}
            pivot={[x0, y0]}
            className="bl-sway"
            vars={{
              "--sway": `${sway}deg`,
              "--beat": `${8.5 + (i % 3) * 1.1}s`,
              "--delay": `${-i * 0.5}s`,
            }}
          >
            <path
              d={stem}
              fill="none"
              stroke="#5d432e"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path d={tones[0]} fill={i < 3 ? "#3d5a42" : "#4d6e4d"} />
            <path d={tones[1]} fill={i < 3 ? "#4d6b4c" : "#6d8a5d"} />
            {olives.map(([x, y], k) => (
              <ellipse
                key={k}
                cx={n1(x)}
                cy={n1(y)}
                rx="5"
                ry="6.500"
                fill="#8f9a55"
              />
            ))}
          </Piece>
        );
      })}
    </>
  );
}

/** A pair of doves on the branch: one looks about, the other leans to it. */
function Doves() {
  const dove = (
    <>
      <path
        d="M4 9C2 3 9 0 13 5 16 10 24 13 38 22 28 24 14 27 8 20 5 16 5 13 4 9Z"
        fill="#f7efdd"
      />
      <path d="M14 11C22 11 28 16 33 21 24 22 15 20 14 11Z" fill="#d3c6a8" />
      <path d="M4 7L-1 9.500 4.500 11Z" fill="#c98a56" />
      <circle cx="7.500" cy="6.500" r="1.4" fill="#1d130c" />
    </>
  );
  const One = figure(146, 543, 1.05);
  const Two = figure(142, 543, 1.05);
  return (
    <>
      <One
        box={[-4, -3, 46, 32]}
        pivot={[18, 24]}
        className="bl-dove"
        vars={{ "--beat": "7s" }}
      >
        {dove}
      </One>
      <Two
        box={[-42, -3, 46, 32]}
        pivot={[-18, 24]}
        className="bl-dove"
        vars={{ "--beat": "9.5s" }}
      >
        <g transform="scale(-1 1)">{dove}</g>
      </Two>
    </>
  );
}

/* ----- the boy and his lamb ----- */

function Boy() {
  const Part = figure(146, 824, 1.2);
  return (
    <>
      <Glow box={[107, 613, 220, 220]} className="bl-lantern-glow" />
      {/* the staff behind him */}
      <Part box={[-62, -146, 40, 150]}>
        <path
          d="M-38 2L-45-118C-46-140-24-142-25-126-25-119-33-118-34-123"
          fill="none"
          stroke="#8a5f38"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </Part>
      <Part box={[-50, -110, 90, 114]}>
        <path d="M-17-24H-6V-3H-17ZM8-24H19V-3H8Z" fill={SKIN_SHADE} />
        <path d="M-20 1C-20-6-6-7-2 1ZM6 1C6-6 22-7 25 1Z" fill="#7a5232" />
        {/* the cloak at his back, the tunic, and the cloak over his shoulder */}
        <path
          d="M-14-104C-36-88-44-44-42-16-34-9-26-11-20-16L0-60 4-100Z"
          fill={WINE_SHADE}
        />
        <path
          d="M-14-100C-24-76-27-46-27-18-10-10 14-10 31-18 30-48 26-78 15-100Z"
          fill={CLOTH}
        />
        <path
          d="M15-100C26-78 30-48 31-18 24-15 18-13 12-12 16-42 14-74 6-100Z"
          fill={CLOTH_SHADE}
        />
        <path
          d="M-25-55C-8-48 12-48 28-55V-47C12-40-8-40-26-47Z"
          fill="#8a5f38"
        />
        <path
          d="M-17-102C-32-86-34-60-33-34-26-30-20-33-18-38-14-62 6-80 20-90L15-103Z"
          fill={WINE}
        />
        <circle cx="-40" cy="-58" r="6.500" fill={SKIN} />
        <path
          d="M-20-90C-34-84-42-72-45-62L-35-54C-30-62-22-68-14-74Z"
          fill={OCHRE}
        />
      </Part>
      {/* the arm with the lantern, which swings from his hand */}
      <Part box={[4, -134, 74, 80]} pivot={[12, -94]} className="bl-arm">
        <path
          d="M8-102C22-104 36-112 48-122L58-110C48-96 34-82 14-78Z"
          fill={OCHRE}
        />
        <path
          d="M14-78C34-82 48-96 58-110L54-115C44-100 28-90 11-88Z"
          fill={OCHRE_SHADE}
        />
        <circle cx="57" cy="-120" r="7" fill={SKIN} />
      </Part>
      <Part box={[36, -122, 46, 62]} pivot={[59, -118]} className="bl-lantern">
        <path d="M59-116V-108" stroke="#d2ab5c" strokeWidth="2.4" />
        <path
          d="M50-98C50-112 68-112 68-98"
          fill="none"
          stroke="#d2ab5c"
          strokeWidth="2.2"
        />
        <path d="M45-94L59-105 73-94ZM46-66H72V-61H46Z" fill="#b98f45" />
        <path d="M48-94H70V-66H48Z" fill="#ffe3a0" />
        <path d="M59-88C65-80 66-72 59-68 52-72 53-80 59-88Z" fill="#fffbe9" />
        <path
          d="M48-94V-66M70-94V-66M59-94V-90"
          stroke="#b98f45"
          strokeWidth="2.6"
        />
      </Part>
      {/* his face, turned up to the star */}
      <Part box={[-38, -160, 76, 76]} pivot={[0, -104]} className="bl-gaze">
        <g transform="rotate(-13 0 -122)">
          <path
            d="M-24-132C-34-112-34-94-29-84-18-84-10-90-8-104Z"
            fill={CLOTH_SHADE}
          />
          <circle cx="2" cy="-122" r="22" fill={SKIN} />
          <path
            d="M-20-118C-20-108-16-104-12-102-10-112-6-122 2-128 12-128 18-126 24-122 24-142 6-148-8-142-18-138-22-128-20-118Z"
            fill="#54361f"
          />
          <path
            d="M-25-120C-29-150-2-158 14-149 22-145 25-138 25-130 8-140-10-136-16-116-18-106-20-98-29-84-34-98-28-108-25-120Z"
            fill={CLOTH}
          />
          <path
            d="M-25-124C-22-142 4-150 25-136L25-129C6-140-12-134-18-118Z"
            fill={WINE}
          />
          <path
            d="M3-119Q6.500-123.500 10-119M16-118Q19-122 21.500-118M8-109Q12.500-104.500 17-109"
            fill="none"
            stroke={INK}
            strokeWidth="1.900"
            strokeLinecap="round"
          />
          <circle cx="3" cy="-112.500" r="3.800" fill="#d9808a" opacity=".5" />
          <circle
            cx="18.500"
            cy="-112.500"
            r="2.800"
            fill="#d9808a"
            opacity=".5"
          />
        </g>
      </Part>
    </>
  );
}

function Lamb() {
  const Part = figure(262, 840, 1.15);
  return (
    <>
      <Part box={[-44, -46, 20, 22]} pivot={[-26, -34]} className="bl-tail">
        <path d={fleece(-31, -33, 6, 5, 6)} fill={WOOL_SHADE} />
      </Part>
      <Part box={[-34, -58, 66, 62]}>
        <path
          d="M-20-18V0H-13V-18ZM-8-16V1H-1V-16ZM8-16V1H15V-16ZM17-18V0H23V-18Z"
          fill={FACE}
        />
        <path d={fleece(17, -42, 9, 13, 8, 0.4)} fill={WOOL} />
        <path d={fleece(0, -31, 24, 15, 11, 0.2)} fill={WOOL} />
        <path
          d="M-26-26C-12-18 14-18 27-28 26-18 20-13 14-14 8-10 0-10-5-13-12-10-20-12-22-17-26-19-27-22-26-26Z"
          fill={WOOL_SHADE}
        />
        <path
          d="M-14-36q4-5 8 0M0-40q4-5 8 0M-4-29q4-5 8 0"
          fill="none"
          stroke={WOOL_SHADE}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </Part>
      <Part
        box={[6, -82, 50, 50]}
        pivot={[20, -42]}
        className="bl-gaze"
        vars={{ "--beat": "6.5s" }}
      >
        <g transform="rotate(-20 24 -54)">
          <path d="M18-62C8-62 2-54 4-49 11-46 18-52 21-57Z" fill={FACE} />
          <path
            d="M16-62C22-70 36-66 41-56 46-52 46-46 41-44 34-41 20-42 17-49 15-54 14-58 16-62Z"
            fill="#8d7867"
          />
          <path d={fleece(20, -63, 9, 6, 7)} fill={WOOL} />
          <path
            d="M28-55Q31-58.500 34-55M39-47Q36-44.500 33-46.500"
            fill="none"
            stroke="#2a1c12"
            strokeWidth="1.800"
            strokeLinecap="round"
          />
          <circle cx="43" cy="-51" r="1.800" fill="#3a2a1f" />
          <circle cx="28" cy="-49.500" r="2.800" fill="#d9808a" opacity=".45" />
        </g>
      </Part>
    </>
  );
}

/* ----- the fire ----- */

const FIRE: [number, number] = [1404, 838];
const sparks = Array.from({ length: 9 }, (_, i) => ({
  x: FIRE[0] - 12 + ((i * 11) % 25),
  "--dx": ((i * 17) % 46) - 23,
  "--dy": -70 - ((i * 23) % 60),
  "--time": `${2.6 + ((i * 7) % 5) * 0.45}s`,
  "--delay": `${-i * 0.71}s`,
}));
function Campfire() {
  const [x, y] = FIRE;
  const flame = (
    d: string,
    fill: string,
    beat: number,
    delay: number,
    box: Box,
  ) => {
    const Part = figure(x, y, 1);
    return (
      <Part
        box={box}
        pivot={[0, -4]}
        className="bl-flame"
        vars={{ "--beat": `${beat}s`, "--delay": `${delay}s` }}
      >
        <path d={d} fill={fill} />
      </Part>
    );
  };
  const Part = figure(x, y, 1);
  return (
    <>
      <Glow box={[x - 190, y - 180, 380, 270]} className="bl-fire-glow" />
      <Part box={[-46, -24, 92, 34]}>
        <path
          d="M-30 0L26-12M30 0L-26-12M-22 2H24"
          stroke="#5a3b25"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M-30-1L-26-2M30-1L26-2"
          stroke="#c79b63"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </Part>
      {flame(
        "M0-4C-24-4-30-24-20-42-15-36-12-38-11-46-10-62 0-72 4-84 10-70 22-58 20-42 24-44 25-48 25-52 33-34 28-4 0-4Z",
        "#d98a3e",
        1.5,
        0,
        [-34, -88, 68, 88],
      )}
      {flame(
        "M0-4C-17-4-21-20-13-34-9-29-7-32-5-40-2-50 4-54 5-62 12-48 18-40 16-28 20-14 14-4 0-4Z",
        "#f0b95c",
        1.1,
        -0.4,
        [-24, -66, 48, 66],
      )}
      {flame(
        "M0-4C-10-4-12-14-7-22-3-26 0-32 1-38 8-28 12-20 10-13 8-6 5-4 0-4Z",
        "#fff0bf",
        0.9,
        -0.2,
        [-14, -42, 28, 42],
      )}
      <Part box={[-52, -14, 104, 26]}>
        <g fill="#6f7468">
          <ellipse cx="-38" cy="2" rx="12" ry="8" />
          <ellipse cx="-16" cy="5" rx="13" ry="8" />
          <ellipse cx="10" cy="5" rx="13" ry="8" />
          <ellipse cx="35" cy="2" rx="13" ry="8" />
        </g>
        <path
          d="M-45-2Q-38-8-30-3M-25 1Q-16-4-7 1M0 1Q10-4 19 1M26-2Q34-8 43-2"
          fill="none"
          stroke="#c9a878"
          strokeWidth="2.600"
          strokeLinecap="round"
        />
      </Part>
      {sparks.map(({ x: sx, ...vars }, i) => (
        <i
          key={i}
          className="bl-spark"
          style={
            {
              left: `calc(${sx} * var(--u))`,
              top: `calc(${y - 40} * var(--u))`,
              ...vars,
            } as React.CSSProperties
          }
        />
      ))}
    </>
  );
}

/* ----- the old shepherd ----- */

function OldShepherd() {
  const Part = figure(1506, 842, 1.2);
  return (
    <>
      <Part box={[20, -150, 50, 156]}>
        <path
          d="M38 2L50-122C52-146 28-146 30-129 31-122 39-122 40-127"
          fill="none"
          stroke="#8a5f38"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </Part>
      <Part box={[-52, -98, 100, 102]} pivot={[0, 0]} className="bl-breathe">
        {/* his back, then the knees drawn up under the robe */}
        <path
          d="M-10-92C-24-74-22-40-18-2H36C44-34 42-72 20-92 10-98-2-98-10-92Z"
          fill={OCHRE}
        />
        <path
          d="M20-92C42-72 44-34 36-2H14C24-32 24-66 8-95 12-95 16-94 20-92Z"
          fill={OCHRE_SHADE}
        />
        <path
          d="M-46 2C-44-24-40-46-30-52-18-56-4-46 4-34 14-20 20-8 20 2Z"
          fill={WINE}
        />
        <path
          d="M-30-52C-18-56-4-46 4-34 14-20 20-8 20 2H-6C-6-20-16-40-30-52Z"
          fill={WINE_SHADE}
        />
        <path
          d="M-38-28C-36-14-36-6-38 1M-20-44C-26-28-26-12-24 1"
          fill="none"
          stroke={WINE_SHADE}
          strokeWidth="2.400"
          strokeLinecap="round"
        />
        <path d="M-58 3C-58-7-42-9-36 3Z" fill="#7a5232" />
        <path
          d="M-46-4C-30 2-6 1 12 0S30-3 37-6L36 3H-44Z"
          fill={WINE_SHADE}
          opacity=".7"
        />
      </Part>
      {/* a hand held out to the fire */}
      <Part box={[-70, -84, 76, 46]} pivot={[-2, -72]} className="bl-warm">
        <path
          d="M-46-67C-54-69-64-68-69-65-71-62-68-60-64-60-60-54-50-53-46-54Z"
          fill={SKIN}
        />
        <path
          d="M-52-66C-55-71-59-74-61-72-62-69-59-66-55-62Z"
          fill={SKIN_SHADE}
        />
        <path
          d="M4-82C-14-80-32-72-50-68L-48-52C-28-50-8-52 6-60Z"
          fill={OCHRE}
        />
        <path
          d="M-48-52C-28-50-8-52 6-60L6-66C-10-58-30-57-49-59Z"
          fill={OCHRE_SHADE}
        />
      </Part>
      <Part
        box={[-34, -148, 78, 88]}
        pivot={[4, -90]}
        className="bl-gaze"
        vars={{ "--beat": "9s" }}
      >
        <g transform="rotate(9 0 -112)">
          <path
            d="M14-134C32-122 34-92 38-72 26-64 14-70 8-82Z"
            fill={CLOTH_SHADE}
          />
          <circle cx="-2" cy="-112" r="20" fill="#e8c4a0" />
          <path
            d="M-22-110C-26-90-20-76-10-74 6-74 16-86 17-106 8-112 6-104 0-102-6-100-10-103-13-101-18-102-20-106-22-110Z"
            fill="#cfc4ae"
          />
          <path d="M-16-101Q-10-106-4-101-10-97-16-101Z" fill="#e9e0cd" />
          <path
            d="M-23-118C-22-142 8-146 20-128 28-114 28-96 38-72 24-74 14-90 14-108 12-120-4-126-23-118Z"
            fill={CLOTH}
          />
          <path
            d="M-23-120C-10-130 10-126 20-108L16-101C8-120-8-122-23-114Z"
            fill={WINE}
          />
          <path
            d="M-18-109Q-14.500-105.500-11-109M-4-109Q-0.500-105.500 3-109"
            fill="none"
            stroke={INK}
            strokeWidth="1.900"
            strokeLinecap="round"
          />
          <path
            d="M-19-114Q-15-117-11-114.500M-4-114.500Q0-117 4-113.500"
            fill="none"
            stroke="#b9ad96"
            strokeWidth="2.200"
            strokeLinecap="round"
          />
          <circle cx="4" cy="-103" r="3.200" fill="#d9808a" opacity=".4" />
        </g>
      </Part>
    </>
  );
}

/** A sheep asleep with its legs under it, its head to the left. */
function SleepingSheep({
  x,
  y,
  s,
  beat,
}: {
  x: number;
  y: number;
  s: number;
  beat: number;
}) {
  const Part = figure(x, y, s);
  return (
    <>
      <Part
        box={[-52, -66, 108, 70]}
        pivot={[0, 0]}
        className="bl-asleep"
        vars={{ "--beat": `${beat}s` }}
      >
        <path d={fleece(2, -26, 40, 22, 13, 0.15)} fill={WOOL} />
        <path
          d="M-40-18C-18-8 24-8 46-24 48-10 40-2 28-2 20 3 8 2 2 0-8 3-20 2-24-2-34-1-42-8-40-18Z"
          fill={WOOL_SHADE}
        />
        <path
          d="M-14-36q5-6 10 0M6-40q5-6 10 0M22-32q5-6 10 0M-2-26q5-6 10 0M14-22q5-6 10 0"
          fill="none"
          stroke={WOOL_SHADE}
          strokeWidth="2.400"
          strokeLinecap="round"
        />
      </Part>
      <Part
        box={[-62, -44, 50, 48]}
        pivot={[-24, -10]}
        className="bl-doze"
        vars={{ "--beat": `${beat}s` }}
      >
        <path
          d="M-30-30C-44-32-56-20-57-9-57-1-49 2-42 0-32-2-22-10-21-20-21-26-25-29-30-30Z"
          fill="#8d7867"
        />
        <path d={fleece(-30, -30, 11, 7, 7)} fill={WOOL} />
        <path d="M-24-27C-14-26-12-14-16-9-23-10-28-18-28-24Z" fill={FACE} />
        <path
          d="M-46-14Q-42-10.500-38-13.500M-54-4Q-51-2-48-3.500"
          fill="none"
          stroke="#2a1c12"
          strokeWidth="1.900"
          strokeLinecap="round"
        />
        <circle cx="-37" cy="-7.500" r="3" fill="#d9808a" opacity=".45" />
      </Part>
    </>
  );
}

/* ----- grass and stones ----- */

const tuft = (x: number, y: number, s: number, i: number) => (
  <Piece
    key={i}
    box={[x - 20 * s, y - 34 * s, 40 * s, 36 * s]}
    pivot={[x, y]}
    className="bl-sway"
    vars={{
      "--sway": "4deg",
      "--beat": `${5 + (i % 4) * 0.8}s`,
      "--delay": `${-i * 0.7}s`,
    }}
  >
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M-3 1C-8-10-13-18-19-22-15-12-10-4-6 1ZM-3 1C-5-14-4-24-1-33 3-22 4-10 3 1ZM2 1C6-12 11-20 18-26 15-14 11-6 7 1Z"
        fill="#4a7350"
      />
      <path
        d="M-6 1C-10-6-13-10-17-12-14-6-11-2-9 1ZM4 1C7-7 11-12 15-14 13-8 10-3 8 1Z"
        fill="#325a41"
      />
    </g>
  </Piece>
);
const tufts: [number, number, number][] = [
  [22, 838, 1.3],
  [104, 828, 0.8],
  [214, 846, 0.9],
  [318, 850, 1],
  [372, 866, 0.8],
  [1220, 872, 0.9],
  [1262, 864, 1.1],
  [1456, 850, 0.75],
  [1650, 868, 1.2],
];

/** The dark under each of them, which sets them on the grass. */
const Shadows = ({ under, id }: { under: number[][]; id: string }) => (
  <Piece box={[-60, 800, 1720, 100]}>
    <defs>
      <radialGradient id={id}>
        <stop offset=".3" stopColor="#020807" stopOpacity=".62" />
        <stop offset="1" stopColor="#020807" stopOpacity="0" />
      </radialGradient>
    </defs>
    {under.map(([cx, cy, rx, ry], i) => (
      <ellipse
        key={i}
        cx={cx}
        cy={cy}
        rx={rx * 1.25}
        ry={ry * 1.3}
        fill={`url(#${id})`}
      />
    ))}
  </Piece>
);

/** In the left corner, clear of all but the longest lines. */
export const LanternBoy = () => (
  <Group from={[0, 900]} at={[-32, 900]} scale={0.68}>
    <Glow box={[70, 802, 330, 62]} className="bl-pool" />
    <Shadows
      id="bl-shadow-left"
      under={[
        [40, 824, 92, 12],
        [146, 827, 56, 9],
        [264, 843, 42, 7],
      ]}
    />
    <OliveTree />
    <Doves />
    <Boy />
    <Lamb />
    {tufts.slice(0, 5).map((t, i) => tuft(...t, i))}
  </Group>
);

/** Along the foot of the picture, under the last line of the fullest slide. */
export const FiresideShepherd = () => (
  <Group from={[1404, 838]} at={[1052, 874]} scale={0.45}>
    <Glow box={[1200, 806, 400, 84]} className="bl-pool bl-fire-pool" />
    <Shadows
      id="bl-shadow-fire"
      under={[
        [1316, 860, 58, 8],
        [1404, 848, 60, 9],
        [1504, 846, 74, 10],
        [1588, 868, 56, 8],
      ]}
    />
    <OldShepherd />
    <SleepingSheep x={1316} y={858} s={0.95} beat={4.6} />
    <Campfire />
    <SleepingSheep x={1590} y={866} s={0.9} beat={5.4} />
    {tufts.slice(5).map((t, i) => tuft(...t, i))}
  </Group>
);
