import { memo } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { SceneTheme } from "./domain";
import { lying, Settled } from "./SlideSnow";
import "./slide-qna.css";

/* The Q&A page's own scene: a rabbit, a fawn and a hedgehog on a log ask, and a polar bear
   with a book answers, turn by turn in small speech bubbles. The page's words stand in a
   fir wreath shaped as a speech bubble.

   It lies over the scene of the other slides (SlideBackdrop.tsx) and fades in and out with
   its page. Everything is drawn here, in a 1600 × 900 picture standing on the screen's
   foot; the words are at 718–882 × 383–516 of it. Only whole elements move, by transform
   and opacity, so the graphics card does it. */

const n1 = (n: number) => +n.toFixed(1);
/** A box of the picture; --u is one unit of it. */
const place = (x: number, y: number, w: number, h: number): CSSProperties => ({
  left: `calc(${n1(x)} * var(--u))`,
  top: `calc(${n1(y)} * var(--u))`,
  width: `calc(${n1(w)} * var(--u))`,
  height: `calc(${n1(h)} * var(--u))`,
});
/** The same picture on every screen: no Math.random. */
function dice(seed: number) {
  let a = seed;
  return () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
}

/** Where a figure stands: its own 0,0 is between its feet. */
interface Spot {
  x: number;
  y: number;
  s: number;
}
/** One part of a figure that moves as a whole, turning about `pin`. */
function Part({
  on: { x, y, s },
  box: [left, top, w, h],
  pin = [0, 0],
  className = "",
  children,
}: {
  on: Spot;
  box: readonly [number, number, number, number];
  pin?: readonly [number, number];
  className?: string;
  children: ReactNode;
}) {
  return (
    <svg
      className={className}
      viewBox={`${left} ${top} ${w} ${h}`}
      style={{
        ...place(x + left * s, y + top * s, w * s, h * s),
        transformOrigin: `${n1(((pin[0] - left) / w) * 100)}% ${n1(((pin[1] - top) / h) * 100)}%`,
      }}
    >
      {children}
    </svg>
  );
}

const INK = "#33241f";
const Eye = ({ x, y, r = 5 }: { x: number; y: number; r?: number }) => (
  <>
    <circle cx={x} cy={y} r={r} fill={INK} />
    <circle cx={x + r * 0.35} cy={y - r * 0.4} r={r * 0.36} fill="#fff" />
  </>
);

/* ----- those who ask ----- */

/** The snow on them. */
const SNOW = {
  rabbit: lying([2, -150, 47, 48, -40, 34, 12]),
  ear: lying([-20, -259, 13, 15, -70, 60, 8]),
  otherEar: lying([20, -259, 13, 15, -60, 70, 8]),
  fawn: lying([12, -188, 41, 44, -44, 34, 11]),
  fawnMore: lying(
    [-55, -210, 25, 14, -52, 48, 7],
    [70, -212, 25, 16, -40, 50, 7],
  ),
  hedgehog: lying(
    [14, -132, 11, 11, -70, 62, 8],
    [12, -88, 34, 40, -66, -22, 9],
  ),
  hedgehogMore: lying(
    [12, -88, 34, 40, 22, 60, 8],
    [-6, -46, 60, 58, -80, -40, 9],
  ),
  bear: lying(
    [-14, -300, 98, 84, -36, 30, 17],
    [-82, -362, 27, 27, -58, 40, 10],
  ),
  bearMore: lying([58, -364, 27, 27, -40, 58, 10]),
};

const RABBIT: Spot = { x: 414, y: 846, s: 1.02 };
const Rabbit = () => (
  <>
    <Part on={RABBIT} box={[-60, -130, 120, 160]}>
      <path
        d="M-42-14C-50-78-34-120 0-122 34-120 50-78 42-14 20 2-20 2-42-14Z"
        fill="#4c7480"
      />
      <path
        d="M10-121C36-114 49-74 42-14 32-6 20-3 8-2 26-40 28-86 10-121Z"
        fill="#1c3a45"
        opacity=".28"
      />
      <path
        d="M-46-52Q0-34 46-52M-44-38Q0-20 45-38"
        fill="none"
        stroke="#eadfc8"
        strokeWidth="5"
      />
      <path
        d="M-38-92C-52-70-50-48-28-46"
        fill="none"
        stroke="#3f6470"
        strokeWidth="19"
        strokeLinecap="round"
      />
      <circle cx="-24" cy="-46" r="10" fill="#dcc7ab" />
      <g fill="#dcc7ab">
        <ellipse cx="-21" cy="-2" rx="23" ry="13" />
        <ellipse cx="22" cy="-2" rx="23" ry="13" />
      </g>
      <path
        d="M-32 6v-7M-22 8v-7M12 8v-7M22 8v-7"
        stroke="#b79d7e"
        strokeWidth="2.500"
        strokeLinecap="round"
      />
    </Part>
    <Part
      on={RABBIT}
      box={[10, -220, 90, 150]}
      pin={[34, -92]}
      className="qa-paw"
    >
      <path
        d="M34-92 62-146"
        stroke="#4c7480"
        strokeWidth="21"
        strokeLinecap="round"
      />
      <path d="M52-150 73-139" stroke="#eadfc8" strokeWidth="7" />
      <path
        d="M65-152 72-168"
        stroke="#dcc7ab"
        strokeWidth="18"
        strokeLinecap="round"
      />
    </Part>
    <Part
      on={RABBIT}
      box={[-70, -285, 140, 190]}
      pin={[0, -118]}
      className="qa-rabbit-head"
    >
      <g transform="rotate(-10-18-190)">
        <path
          d="M-32-186C-42-226-34-272-20-274-6-272-2-226-8-186Z"
          fill="#cbb393"
        />
        <path
          d="M-26-192C-32-226-27-258-20-260-13-258-10-226-14-192Z"
          fill="#d99f95"
        />
        <Settled d={SNOW.ear} />
      </g>
      <g transform="rotate(12 20-190)">
        <path
          d="M8-186C2-226 6-272 20-274 34-272 42-226 32-186Z"
          fill="#dcc7ab"
        />
        <path
          d="M14-192C10-226 13-258 20-260 27-258 32-226 26-192Z"
          fill="#e3aca1"
        />
        <Settled d={SNOW.otherEar} />
      </g>
      <path
        d="M-46-150C-46-182-26-198 2-198 30-198 48-180 48-150 48-122 28-108 2-108-26-108-46-122-46-150Z"
        fill="#dcc7ab"
      />
      <path
        d="M-46-150C-46-172-37-186-22-193-34-160-24-124 10-108-24-106-46-120-46-150Z"
        fill="#8d6f52"
        opacity=".2"
      />
      <Settled d={SNOW.rabbit} />
      <ellipse cx="16" cy="-132" rx="21" ry="15" fill="#f3e6d2" />
      <path d="M10-143h13l-6.500 7Z" fill="#a8504f" />
      <path
        d="M5-130Q16-134 28-131 27-115 16-115 7-115 5-130Z"
        fill="#7a2b30"
      />
      <path d="M12-131h9v6h-9Z" fill="#fffaf0" />
      <Eye x={-5} y={-155} r={5.5} />
      <Eye x={33} y={-155} r={5.5} />
      <g fill="#d98f83" opacity=".55">
        <circle cx="-14" cy="-138" r="8" />
        <circle cx="41" cy="-139" r="6" />
      </g>
    </Part>
  </>
);

const FAWN: Spot = { x: 280, y: 846, s: 1.1 };
const Fawn = () => (
  <>
    <Part on={FAWN} box={[-80, -160, 150, 190]}>
      <path
        d="M-48-6C-66-66-46-138 4-146 44-140 54-70 46-6Q0 8-48-6Z"
        fill="#a6724d"
      />
      <path d="M2-138C34-126 36-60 28-2H6C14-50 14-100 2-138Z" fill="#ead3af" />
      <path
        d="M-60-26C-58-58-20-66-2-42 10-22 4 0-10 2H-46C-56-2-61-12-60-26Z"
        fill="#96643f"
      />
      <g fill="#ead3af">
        <circle cx="-34" cy="-92" r="4.500" />
        <circle cx="-24" cy="-108" r="4" />
        <circle cx="-22" cy="-82" r="3.500" />
        <circle cx="-40" cy="-72" r="3.500" />
        <circle cx="-34" cy="-38" r="4" />
        <circle cx="-22" cy="-46" r="3.500" />
      </g>
      <path
        d="M12-66 14 4M38-66 38 4"
        stroke="#b27e57"
        strokeWidth="15"
        strokeLinecap="round"
      />
      <path
        d="M14 6v5M38 6v5M-26 5h18"
        stroke="#4b3226"
        strokeWidth="14"
        strokeLinecap="round"
      />
    </Part>
    <Part
      on={FAWN}
      box={[-90, -280, 190, 200]}
      pin={[4, -140]}
      className="qa-fawn-head"
    >
      <g stroke="#6d4a33" strokeWidth="7" strokeLinecap="round" fill="none">
        <path d="M-10-222Q-22-240-18-262M-19-244Q-30-250-31-258" />
        <path d="M28-224Q42-240 40-264M40-246Q51-250 54-260" />
      </g>
      <path
        d="M-22-206C-44-232-70-232-82-222-76-200-48-186-22-192Z"
        fill="#96643f"
      />
      <path
        d="M-28-204C-46-222-62-224-72-218-64-204-46-196-28-198Z"
        fill="#dba594"
      />
      <path
        d="M42-206C62-232 82-234 94-226 90-204 66-188 42-192Z"
        fill="#a6724d"
      />
      <path
        d="M50-204C64-222 76-226 86-220 78-206 66-198 50-198Z"
        fill="#e3b0a0"
      />
      <path
        d="M-30-190C-32-218-12-232 12-232 38-232 54-216 52-190 50-176 52-166 48-158 40-142-2-142-14-156-24-166-30-176-30-190Z"
        fill="#a6724d"
      />
      <path
        d="M-30-190C-31-208-22-222-8-228-20-200-14-160 8-146-22-150-29-172-30-190Z"
        fill="#5c3822"
        opacity=".22"
      />
      <Settled d={SNOW.fawn} />
      <Settled d={SNOW.fawnMore} />
      <path
        d="M-6-164C-4-180 10-186 24-186 42-186 52-176 52-163 50-146 36-140 22-140 6-140-6-148-6-164Z"
        fill="#ead3af"
      />
      <path
        d="M20-184Q31-190 42-184 41-172 31-171 21-172 20-184Z"
        fill="#4b2c26"
      />
      <ellipse cx="28" cy="-183" rx="4" ry="1.800" fill="#fff" opacity=".5" />
      <path
        d="M31-171v6M18-162Q25-155 31-163 38-155 44-161"
        fill="none"
        stroke="#4b2c26"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <Eye x={0} y={-196} r={6.5} />
      <Eye x={40} y={-198} r={6} />
      <circle cx="-9" cy="-178" r="8" fill="#d98f83" opacity=".5" />
      {/* the scarf */}
      <path
        d="M-32-146C-8-130 26-130 44-144L48-124C26-108-14-108-36-124Z"
        fill="#8f2f3a"
      />
      <path d="M-30-124-42-84-20-80-10-116Z" fill="#7c2731" />
      <path
        d="M-22-139-25-119M-6-134-7-114M12-133 13-113M29-137 32-118M-38-98-18-93"
        stroke="#e9d9bb"
        strokeWidth="3.500"
      />
    </Part>
  </>
);

const HEDGEHOG: Spot = { x: 108, y: 846, s: 1.08 };
/** Its spines, a ragged edge round the back. */
const spines = (rx: number, ry: number, count: number) => {
  let d = "";
  for (let i = 0; i <= count * 2; i++) {
    const a = Math.PI * (0.86 + (1.02 * i) / (count * 2));
    const out = i % 2 ? 1.17 : 1;
    d += `${i ? "L" : "M"}${n1(-6 + Math.cos(a) * rx * out)} ${n1(-46 + Math.sin(a) * ry * out)}`;
  }
  return `${d}L20 2-34 2Z`;
};
const SPINES = [spines(56, 54, 13), spines(43, 42, 10)];
const Hedgehog = () => (
  <>
    <Part
      on={HEDGEHOG}
      box={[-80, -150, 160, 175]}
      pin={[0, 0]}
      className="qa-hedgehog"
    >
      <path d={SPINES[0]} fill="#4d382e" />
      <path d={SPINES[1]} fill="#6b5040" />
      <path
        d="M-16-46C-14-78 10-90 32-84 48-78 54-62 58-54 72-52 78-44 74-37 68-29 58-28 52-26 50-6 34 3 14 3-8 2-18-18-16-46Z"
        fill="#ecd7b6"
      />
      <path
        d="M-16-46C-14-66-6-78 6-83-4-54 0-18 20 3-6 4-18-18-16-46Z"
        fill="#8d6f52"
        opacity=".2"
      />
      <circle cx="73" cy="-46" r="6.500" fill={INK} />
      <circle cx="75" cy="-48.500" r="2" fill="#fff" opacity=".7" />
      <Eye x={18} y={-56} />
      <Eye x={43} y={-60} r={4.6} />
      <path
        d="M36-34Q46-28 54-35"
        fill="none"
        stroke={INK}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="16" cy="-42" r="7" fill="#d98f83" opacity=".55" />
      {/* the cap */}
      <path
        d="M-22-84C-22-118 2-132 22-126 42-120 48-102 44-86 22-96 0-94-22-84Z"
        fill="#3f7a5f"
      />
      <path
        d="M-8-118-6-94M8-125 9-98M24-124 24-98M37-114 35-94"
        stroke="#2d6049"
        strokeWidth="3"
      />
      <path
        d="M-24-82Q10-100 46-84"
        fill="none"
        stroke="#efe3cb"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <circle cx="14" cy="-132" r="11" fill="#efe3cb" />
      <Settled d={SNOW.hedgehog} />
      <Settled d={SNOW.hedgehogMore} />
      <g fill="#c9a985">
        <ellipse cx="0" cy="4" rx="15" ry="8" />
        <ellipse cx="34" cy="4" rx="15" ry="8" />
      </g>
      {/* the cup */}
      <g transform="translate(6 5) scale(.82)">
        <path
          d="M50-22q13-1 11 9-2 8-13 6"
          fill="none"
          stroke="#efe3cb"
          strokeWidth="5"
        />
        <path d="M18-26H52L49-1Q35 4 21-1Z" fill="#efe3cb" />
        <path d="M18.500-18H51.500L50.500-10H19.500Z" fill="#8f2f3a" />
        <ellipse cx="35" cy="-26" rx="17" ry="3.500" fill="#cdb58f" />
        <g fill="#d9bd96">
          <ellipse cx="16" cy="-12" rx="9" ry="10" />
          <ellipse cx="53" cy="-11" rx="7" ry="9" />
        </g>
      </g>
    </Part>
  </>
);

/** What they sit on. */
const Log = () => (
  <svg
    className="qa-still"
    viewBox="40 820 470 80"
    style={place(40, 820, 470, 80)}
  >
    <ellipse cx="272" cy="886" rx="232" ry="12" fill="#0b1c2a" opacity=".2" />
    <path
      d="M66 842H462C484 842 484 888 462 888H66C46 888 46 842 66 842Z"
      fill="#6a4a37"
    />
    <path
      d="M58 872H470C468 882 466 888 462 888H66C61 888 59 880 58 872Z"
      fill="#3a251d"
      opacity=".45"
    />
    <path
      d="M84 858H168M196 866H300M330 856H402M120 876H210M352 875H428M250 852H290"
      stroke="#4d3427"
      strokeWidth="3.500"
      strokeLinecap="round"
    />
    <ellipse cx="462" cy="865" rx="17" ry="23" fill="#c89f72" />
    <ellipse
      cx="462"
      cy="865"
      rx="10.500"
      ry="14.500"
      fill="none"
      stroke="#a37a51"
      strokeWidth="2.500"
    />
    <ellipse cx="462" cy="865" rx="4" ry="6" fill="#a37a51" />
  </svg>
);

/* ----- the one who answers ----- */

const BEAR: Spot = { x: 1346, y: 872, s: 1.06 };
const FUR = "#f1eade";
const Bear = () => (
  <>
    <Part on={BEAR} box={[-170, -250, 340, 275]}>
      <ellipse cx="0" cy="8" rx="160" ry="13" fill="#0b1c2a" opacity=".2" />
      <path
        d="M-126-8C-150-104-134-196-84-226-40-246 28-246 68-228 132-200 150-104 126-8Q0 16-126-8Z"
        fill={FUR}
      />
      <path
        d="M40-236C130-216 150-104 126-8 100-1 74 2 48 4 104-60 104-170 40-236Z"
        fill="#8f9fae"
        opacity=".3"
      />
      <ellipse cx="-12" cy="-88" rx="78" ry="92" fill="#fbf7ef" />
      {/* the legs, soles to the front */}
      {[-84, 84].map((x) => (
        <g key={x} transform={`translate(${x}-24)`}>
          <ellipse
            cx={x < 0 ? 14 : -14}
            cy="4"
            rx="52"
            ry="32"
            fill="#e2dacd"
          />
          <ellipse rx="38" ry="41" fill={FUR} />
          <ellipse cy="10" rx="20" ry="16" fill="#c2a79b" />
          <circle cx="-19" cy="-13" r="7" fill="#c2a79b" />
          <circle cy="-20" r="7.500" fill="#c2a79b" />
          <circle cx="19" cy="-13" r="7" fill="#c2a79b" />
        </g>
      ))}
      {/* the book */}
      <path d="M-76-126-4-112 72-128 80-62-2-44-84-60Z" fill="#7d2a34" />
      <path
        d="M-72-128Q-36-142-4-118 32-144 68-130L75-68Q34-78-2-54-40-76-79-66Z"
        fill="#f6ecd6"
      />
      <path d="M-4-118-2-54" stroke="#cbb793" strokeWidth="3" />
      <path
        d="M-60-116Q-36-122-14-108M-62-102Q-36-108-13-94M-64-88Q-38-94-12-80M8-108Q34-124 58-117M8-94Q34-110 61-103M9-80Q34-94 63-89"
        fill="none"
        stroke="#b7a27e"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* the arm that holds it */}
      <path
        d="M104-172C136-130 124-92 78-88"
        fill="none"
        stroke="#e2dacd"
        strokeWidth="50"
        strokeLinecap="round"
      />
      <path
        d="M66-98l-14-3M66-86l-16 1M69-75l-13 5"
        stroke="#b9ab9d"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </Part>
    <Part
      on={BEAR}
      box={[-220, -300, 160, 180]}
      pin={[-92, -166]}
      className="qa-bear-arm"
    >
      <path
        d="M-92-166C-126-152-152-176-164-222"
        fill="none"
        stroke="#e9e1d4"
        strokeWidth="48"
        strokeLinecap="round"
      />
      <ellipse cx="-166" cy="-234" rx="28" ry="26" fill={FUR} />
      <ellipse cx="-166" cy="-227" rx="13" ry="10" fill="#c2a79b" />
      <g fill="#c2a79b">
        <circle cx="-181" cy="-242" r="5" />
        <circle cx="-168" cy="-248" r="5" />
        <circle cx="-154" cy="-243" r="5" />
      </g>
    </Part>
    <Part
      on={BEAR}
      box={[-130, -410, 240, 290]}
      pin={[-8, -226]}
      className="qa-bear-head"
    >
      <g fill="#e2dacd">
        <circle cx="-82" cy="-362" r="27" />
        <circle cx="58" cy="-364" r="27" />
      </g>
      <g fill="#c9a79c">
        <circle cx="-80" cy="-360" r="14" />
        <circle cx="56" cy="-362" r="14" />
      </g>
      <path
        d="M-112-296C-114-350-66-384-14-384 42-384 84-350 84-298 84-244 40-218-14-218-70-218-110-242-112-296Z"
        fill={FUR}
      />
      <path
        d="M24-378C62-366 84-338 84-298 84-244 40-218-14-218 44-242 66-316 24-378Z"
        fill="#8f9fae"
        opacity=".24"
      />
      <Settled d={SNOW.bear} />
      <Settled d={SNOW.bearMore} />
      <ellipse cx="-34" cy="-266" rx="45" ry="33" fill="#fffcf5" />
      <path
        d="M-58-290Q-38-300-18-290-18-272-38-270-58-272-58-290Z"
        fill={INK}
      />
      <ellipse cx="-43" cy="-288" rx="7" ry="2.500" fill="#fff" opacity=".55" />
      <path
        d="M-38-270v9M-60-259Q-48-248-38-260-26-248-14-258"
        fill="none"
        stroke={INK}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <g fill="#dc9a8c" opacity=".5">
        <circle cx="-94" cy="-276" r="12" />
        <circle cx="36" cy="-274" r="14" />
      </g>
      {/* the spectacles */}
      <g fill="#dff0f2" fillOpacity=".2" stroke="#a9813f" strokeWidth="4.500">
        <circle cx="-74" cy="-309" r="25" />
        <circle cx="8" cy="-311" r="25" />
        <path d="M-49-312Q-34-322-17-313M33-315 72-324" fill="none" />
      </g>
      <Eye x={-74} y={-310} r={7.5} />
      <Eye x={8} y={-312} r={7.5} />
      <path
        d="M-84-345Q-74-350-64-346M-2-348Q8-353 20-347"
        fill="none"
        stroke="#b9ab9d"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* the scarf */}
      <path
        d="M-98-236C-56-204 34-204 78-238 88-226 88-210 80-200 34-170-58-170-102-200-110-212-108-226-98-236Z"
        fill="#8f2f3a"
      />
      <path d="M30-196 62-206 82-138 50-130Z" fill="#7c2731" />
      <path
        d="M-78-224-84-191M-52-214-55-181M-24-210-25-177M6-211 8-178M35-218 40-186M60-229 68-196M44-162 74-171"
        stroke="#e9d9bb"
        strokeWidth="5"
      />
      <path
        d="M54-130 57-122M64-133 67-124M75-136 78-127"
        stroke="#e9d9bb"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </Part>
  </>
);

/** Its lantern, and what it reads and brings. */
const Things = () => (
  <>
    <i className="qa-glow" style={place(1020, 700, 250, 200)} />
    <svg
      className="qa-still"
      viewBox="1100 740 96 140"
      style={place(1100, 740, 96, 140)}
    >
      <ellipse cx="1146" cy="870" rx="40" ry="7" fill="#0b1c2a" opacity=".22" />
      <path
        d="M1130 772Q1146 742 1162 772"
        fill="none"
        stroke="#8b6a3b"
        strokeWidth="4.500"
      />
      <path d="M1122 790 1134 772H1158L1170 790Z" fill="#6d4c2c" />
      <path d="M1124 790H1168V858H1124Z" fill="#ffdf9a" />
      <path
        d="M1146 806C1156 820 1158 830 1146 838 1134 830 1136 820 1146 806Z"
        fill="#fff7dc"
      />
      <path d="M1138 838H1154V858H1138Z" fill="#f4ead6" />
      <path
        d="M1124 788V860M1168 788V860M1146 788V804"
        stroke="#8b6a3b"
        strokeWidth="4.500"
      />
      <path
        d="M1118 856H1174V868H1118ZM1118 786H1174V793H1118Z"
        fill="#8b6a3b"
      />
    </svg>
    <svg
      className="qa-still"
      viewBox="1470 770 130 115"
      style={place(1470, 770, 130, 115)}
    >
      <ellipse cx="1532" cy="874" rx="60" ry="8" fill="#0b1c2a" opacity=".2" />
      <path d="M1482 850H1580V873H1482Z" fill="#355f73" />
      <path d="M1487 855H1580V868H1487Z" fill="#f2e6cc" />
      <path d="M1490 828H1574V850H1490Z" fill="#8f2f3a" />
      <path d="M1490 833H1569V845H1490Z" fill="#f2e6cc" />
      <path d="M1484 808H1566V828H1484Z" fill="#3f7a5f" />
      <path d="M1489 812H1566V824H1489Z" fill="#f2e6cc" />
      {/* an apple on top */}
      <path
        d="M1526 808C1510 808 1504 794 1510 784 1515 777 1522 779 1526 782 1530 779 1538 777 1542 784 1548 794 1541 808 1526 808Z"
        fill="#a03a3f"
      />
      <path
        d="M1526 782Q1526 775 1531 771"
        fill="none"
        stroke="#5b3b26"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <ellipse cx="1517" cy="789" rx="3" ry="4.500" fill="#fff" opacity=".35" />
    </svg>
  </>
);

/* ----- what they say ----- */

const PICTURES: Record<string, ReactNode> = {
  ask: (
    <>
      <path
        d="M-13-13C-13-34 17-34 16-13 15-1 0 0 0 13"
        fill="none"
        stroke="#8f2f3a"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <circle cy="27" r="5.500" fill="#8f2f3a" />
    </>
  ),
  star: (
    <path
      d="M0-27 7.500-9 27-7.500 12 5 17 24 0 14-17 24-12 5-27-7.500-7.500-9Z"
      fill="#c8963c"
      stroke="#c8963c"
      strokeWidth="5"
      strokeLinejoin="round"
    />
  ),
  heart: (
    <path
      d="M0 24C-34 2-30-24-14-24-5-24 0-17 0-13 0-17 5-24 14-24 30-24 34 2 0 24Z"
      fill="#a5353f"
    />
  ),
  gift: (
    <>
      <path d="M-24-4H24V25H-24Z" fill="#3f7a5f" />
      <path d="M-28-13H28V-2H-28Z" fill="#4d8c6e" />
      <path d="M-5-13H5V25H-5Z" fill="#a5353f" />
      <path
        d="M0-14C-24-14-20-33-9-29-3-27 0-18 0-14 0-18 3-27 9-29 20-33 24-14 0-14Z"
        fill="none"
        stroke="#a5353f"
        strokeWidth="5"
        strokeLinejoin="round"
      />
    </>
  ),
};
/** Who speaks when: a question, and its answer 2.4 s later, three times in 15 s. `lean` is
    the way to the speaker. The first two are what a still picture shows. */
const words = [
  { x: 420, y: 498, s: 0.92, lean: -0.2, says: "ask", at: 0 },
  { x: 1212, y: 404, s: 1.08, lean: 1, says: "star", at: 2.4 },
  { x: 232, y: 474, s: 1, lean: 0.4, says: "ask", at: 5 },
  { x: 1212, y: 404, s: 1.08, lean: 1, says: "heart", at: 7.4 },
  { x: 100, y: 628, s: 0.88, lean: 0.4, says: "ask", at: 10 },
  { x: 1212, y: 404, s: 1.08, lean: 1, says: "gift", at: 12.4 },
];
const Words = () =>
  words.map(({ x, y, s, lean, says, at }, i) => (
    <svg
      key={i}
      className={`qa-words ${i < 2 ? "is-first" : ""}`}
      viewBox="-64 -56 128 128"
      style={
        {
          ...place(x - 64 * s, y - 56 * s, 128 * s, 128 * s),
          "--at": `${at - 15}s`,
          transformOrigin: `${50 + lean * 30}% 100%`,
        } as CSSProperties
      }
    >
      <path
        d={`M-58 0C-58-34-32-50 0-50S58-34 58 0C58 24 44 38 ${n1(lean * 20 + 18)} 45Q${n1(lean * 32 + 8)} 58 ${n1(lean * 52)} 67 ${n1(lean * 24)} 60 ${n1(lean * 16 - 8)} 49C-36 48-58 30-58 0Z`}
        fill="#fbf3e2"
      />
      {PICTURES[says]}
    </svg>
  ));

/* ----- the wreath round the page's words ----- */

const RING = { x: 800, y: 452, w: 276, h: 162, r: 140 };
/** Points at even steps along a speech bubble: a box with round corners, its tail at the
    lower left, towards those who ask. */
const ring = (() => {
  const { x, y, w, h, r } = RING;
  const line: [number, number][] = [];
  const corner = (cx: number, cy: number, from: number) => {
    for (let i = 0; i <= 30; i++) {
      const a = ((from + i * 3) * Math.PI) / 180;
      line.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  };
  const curve = (
    [ax, ay]: [number, number],
    [bx, by]: [number, number],
    [cx, cy]: [number, number],
  ) => {
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const u = 1 - t;
      line.push([
        u * u * ax + 2 * u * t * bx + t * t * cx,
        u * u * ay + 2 * u * t * by + t * t * cy,
      ]);
    }
  };
  corner(x - w + r, y - h + r, 180);
  corner(x + w - r, y - h + r, 270);
  corner(x + w - r, y + h - r, 0);
  curve([724, y + h], [668, y + h + 48], [588, y + h + 60]);
  curve([588, y + h + 60], [640, y + h + 26], [636, y + h - 6]);
  corner(x - w + r, y + h - r, 100);
  line.push(line[0]);
  const points: { x: number; y: number; a: number }[] = [];
  const STEP = 10;
  let left = 0;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1];
    const [bx, by] = line[i];
    const long = Math.hypot(bx - ax, by - ay);
    for (; left < long; left += STEP)
      points.push({
        x: ax + ((bx - ax) * left) / long,
        y: ay + ((by - ay) * left) / long,
        a: Math.atan2(by - ay, bx - ax),
      });
    left -= long;
  }
  return points;
})();
/** Twigs of fir laid along it, in three greens from the back to the front. */
const twigs = (() => {
  const roll = dice(77);
  const layers = ["", "", ""];
  ring.forEach(({ x, y, a }, i) => {
    for (const side of i % 3 ? [-1, 1] : [-1, 1, 0]) {
      const turn = a + side * (0.4 + roll() * 0.55) + (roll() - 0.5) * 0.5;
      const long = 24 + roll() * 17;
      const [c, s] = [Math.cos(turn), Math.sin(turn)];
      let d = `M${n1(x)} ${n1(y)}l${n1(c * long)} ${n1(s * long)}`;
      for (let k = 1; k <= 6; k++) {
        const along = (long * k) / 6.5;
        const needle = 12 - k * 0.9;
        for (const way of [-0.75, 0.75])
          d += `M${n1(x + c * along)} ${n1(y + s * along)}l${n1(Math.cos(turn + way) * needle)} ${n1(Math.sin(turn + way) * needle)}`;
      }
      layers[side ? (i + (side > 0 ? 1 : 0)) % 2 : 2] += d;
    }
  });
  return layers;
})();
/** Snow that has settled on what faces up, in heaps that thin out to their ends. */
const settled = (() => {
  const roll = dice(31);
  const up = ring.filter(({ a }) => Math.cos(a) > 0.45 && Math.sin(a) < 0.9);
  const heaps: { x: number; y: number; r: number }[] = [];
  for (let i = 1; i < up.length;) {
    const long = 5 + Math.floor(roll() * 7);
    for (let k = 0; k < long && i + k < up.length; k++) {
      const { x, y, a } = up[i + k];
      const r = 3.5 + 6.5 * Math.sin((Math.PI * (k + 0.5)) / long) + roll() * 2;
      heaps.push({
        x: n1(x + Math.sin(a) * 13),
        y: n1(y - Math.cos(a) * 13),
        r: n1(r),
      });
    }
    i += long + 2 + Math.floor(roll() * 3);
  }
  return heaps;
})();
const berries = ring.filter((_, i) => i % 17 === 6);
const lights = ring
  .filter((_, i) => i % 7 === 2)
  .map(({ x, y, a }, i) => {
    const out = i % 2 ? 9 : -9;
    return { x: n1(x + Math.sin(a) * out), y: n1(y - Math.cos(a) * out) };
  });
const WREATH = [440, 220, 720, 520] as const;
const Wreath = () => (
  <>
    <svg
      className="qa-still"
      viewBox={WREATH.join(" ")}
      style={place(...WREATH)}
    >
      <path
        d={`M${ring.map(({ x, y }) => `${n1(x)} ${n1(y)}`).join("L")}Z`}
        className="qa-within"
      />
      <g fill="none" strokeLinecap="round">
        <path d={twigs[0]} stroke="#1c4a37" strokeWidth="3.600" />
        <path d={twigs[1]} stroke="#2f6b4c" strokeWidth="3" />
        <path d={twigs[2]} stroke="#4f8a62" strokeWidth="2.600" />
      </g>
      <g className="qa-cap">
        {settled.map(({ x, y, r }, i) => (
          <circle key={i} cx={x} cy={y} r={r} />
        ))}
      </g>
      {berries.map(({ x, y, a }, i) => (
        <g
          key={i}
          transform={`translate(${n1(x)} ${n1(y)}) rotate(${n1((a * 180) / Math.PI)})`}
        >
          <path
            d="M-4 0C-14-16-26-14-32-6-24 0-14 4-4 0ZM4 2C16-12 28-8 32 2 22 8 12 8 4 2Z"
            fill="#6d9a63"
          />
          <g fill="#a5353f">
            <circle cx="-6" cy="4" r="7.500" />
            <circle cx="7" cy="5" r="7" />
            <circle cy="-6" r="7.500" />
          </g>
          <g fill="#fff" opacity=".5">
            <circle cx="-8" cy="1.500" r="2" />
            <circle cx="5" cy="3" r="1.800" />
            <circle cx="-2" cy="-8.500" r="2" />
          </g>
        </g>
      ))}
      {/* the bow, where the tail leaves */}
      <g transform="translate(742 616)">
        <path
          d="M-8 6-34 62-16 56-8 70 8 12ZM8 6 30 66 14 58 2 68-4 12Z"
          fill="#7c2731"
        />
        <path d="M0 0C-22-34-62-34-66-10-68 18-26 22 0 4Z" fill="#9c3440" />
        <path d="M0 0C22-34 62-34 66-10 68 18 26 22 0 4Z" fill="#9c3440" />
        <path
          d="M-8-1C-26-18-46-20-52-9-46 6-24 8-8 3ZM8-1C26-18 46-20 52-9 46 6 24 8 8 3Z"
          fill="#6e222c"
        />
        <path
          d="M-13-10Q0-17 13-10 17 2 13 13 0 19-13 13-17 2-13-10Z"
          fill="#b04450"
        />
      </g>
    </svg>
    {[0, 1, 2].map((group) => (
      <svg
        key={group}
        className="qa-lights"
        viewBox={WREATH.join(" ")}
        style={{ ...place(...WREATH), "--i": group } as CSSProperties}
      >
        {lights
          .filter((_, i) => i % 3 === group)
          .map(({ x, y }, i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle r="15" fill="#ffd27a" opacity=".16" />
              <circle r="8" fill="#ffd98f" opacity=".4" />
              <circle r="4" fill="#fff4d2" />
            </g>
          ))}
      </svg>
    ))}
  </>
);

/* ----- the wood, the village and the sky ----- */

/** A fir in tiers with snow on each: where it stands and how tall it is. */
const Fir = ({ x, y, h }: { x: number; y: number; h: number }) => (
  <g transform={`translate(${x} ${y}) scale(${n1(h / 10) / 10})`}>
    <path d="M-5-12H5V2H-5Z" fill="#4d3427" />
    {[0, 1, 2, 3].map((i) => {
      const w = 36 - i * 7.5;
      const foot = -8 - i * 20;
      const top = foot - 36 + i * 1.5;
      return (
        <g key={i}>
          <path
            d={`M0 ${top}L${w} ${foot}Q${w * 0.8} ${foot + 5} ${w * 0.55} ${foot + 1} ${w * 0.3} ${foot + 7} 0 ${foot + 3} ${-w * 0.3} ${foot + 7} ${-w * 0.55} ${foot + 1} ${-w * 0.8} ${foot + 5} ${-w} ${foot}Z`}
            className="qa-fir"
          />
          <path
            d={`M0 ${top}L${w} ${foot}Q${w * 0.8} ${foot + 5} ${w * 0.55} ${foot + 1} ${w * 0.3} ${foot + 7} 0 ${foot + 3}Z`}
            fill="#04140f"
            opacity=".16"
          />
          {/* the shade of the tier above, which parts them when no snow does */}
          {i < 3 && (
            <path
              d={`M0 ${top}L${w * 0.7} ${foot - 11}Q${w * 0.45} ${foot - 5} ${w * 0.2} ${foot - 8} 0 ${foot - 6} ${-w * 0.25} ${foot - 8} ${-w * 0.45} ${foot - 5} ${-w * 0.7} ${foot - 11}Z`}
              fill="#04140f"
              opacity=".3"
            />
          )}
          <path
            d={`M0 ${top - 1}L${w * 0.72} ${foot - 9}Q${w * 0.55} ${foot - 7} ${w * 0.44} ${foot - 12} ${w * 0.26} ${foot - 7} ${w * 0.1} ${foot - 14} ${-w * 0.12} ${foot - 9} ${-w * 0.3} ${foot - 14} ${-w * 0.5} ${foot - 8} ${-w * 0.72} ${foot - 9}Z`}
            className={`qa-cap ${i % 2 ? "is-bough" : "is-more"}`}
          />
        </g>
      );
    })}
  </g>
);
const houses = [
  { x: 640, y: 806, s: 1.15, wall: "#7d3a40" },
  { x: 700, y: 811, s: 0.85, wall: "#6d5a45" },
  { x: 868, y: 812, s: 1, wall: "#5c6b52" },
  { x: 925, y: 807, s: 1.25, wall: "#84604a" },
  { x: 985, y: 804, s: 0.85, wall: "#7d3a40" },
];
/* The snow runs on past the picture on a wider screen. */
const Ground = () => (
  <>
    <svg
      className="qa-still"
      viewBox="0 600 1600 300"
      style={place(0, 600, 1600, 300)}
    >
      <path
        className="qa-hill-far"
        d="M-1700 760C-900 700-300 700 0 742 240 772 480 806 720 796 1000 784 1240 742 1600 726 2100 706 2700 740 3300 760V900H-1700Z"
      />
      <Fir x={218} y={800} h={190} />
      <Fir x={1246} y={790} h={170} />
      <Fir x={1478} y={800} h={250} />
      <path
        className="qa-hill-near"
        d="M-1700 800C-900 770-300 780 0 790 260 800 480 822 780 818 1060 814 1300 790 1600 786 2200 780 2700 800 3300 800V900H-1700Z"
      />
      <Fir x={556} y={822} h={84} />
      <Fir x={600} y={826} h={58} />
      <Fir x={1052} y={818} h={92} />
      <Fir x={776} y={824} h={62} />
      {houses.map(({ x, y, s, wall }) => (
        <g key={x} transform={`translate(${x} ${y + 14}) scale(${s})`}>
          <path d="M6-34h6v12h-6Z" fill="#4c3a34" />
          <path d="M-15 0V-18L0-31 15-18V0Z" fill={wall} />
          <path d="M-3 0v-10h7V0Z" fill="#3b2a24" />
          <path
            d="M-19-16-1.500-33Q0-34.500 1.500-33L19-16Q17-13 13.500-15L0-27.500-13.500-15Q-17-13-19-16ZM5-36h8v3H5Z"
            className="qa-tiles"
          />
          <path
            d="M-12-13h6v7h-6ZM7.500-13h5v7h-5ZM-2-21h4v4h-4Z"
            fill="#ffd98a"
          />
        </g>
      ))}
      <Fir x={6} y={862} h={410} />
      <Fir x={1604} y={862} h={450} />
      <path
        className="qa-snow"
        d="M-1700 850C-900 830-300 830 0 836 240 842 520 862 800 860 1080 858 1300 840 1600 836 2200 830 2700 840 3300 850V960H-1700Z"
      />
      <path
        className="qa-drift"
        d="M-1700 890C-900 880-200 878 200 890 520 898 760 880 1040 886 1300 892 1500 884 1700 882 2300 878 2800 886 3300 890V960H-1700Z"
      />
    </svg>
  </>
);

const stars = (() => {
  const roll = dice(5113);
  return Array.from({ length: 80 }, () => ({
    x: n1(roll() * 1600),
    y: n1(12 + roll() ** 1.2 * 620),
    r: n1(0.7 + roll() * 1.1),
    o: n1(0.3 + roll() * 0.6),
  }));
})();
/** The first few fall in every theme; the rest only in the snow. */
const flakes = (() => {
  const roll = dice(617);
  return Array.from({ length: 46 }, (_, i) => ({
    className: i < 16 ? "" : "is-heavy",
    style: {
      left: `${n1(roll() * 100)}%`,
      "--s": n1(0.4 + roll() * 0.6),
      "--o": n1(0.35 + roll() * 0.4),
      "--duration": `${n1(13 + roll() * 10)}s`,
      "--delay": `${n1(-roll() * 23)}s`,
    } as CSSProperties,
  }));
})();

export const SlideQna = memo(function SlideQna({
  theme,
  shown,
}: {
  theme: SceneTheme;
  /** This is the Q&A page; on the others the scene fades out and rests. */
  shown: boolean;
}) {
  return (
    <div
      className={`slide-qna qa-${theme} ${shown ? "is-shown" : ""}`}
      aria-hidden="true"
    >
      <div className="qa-sky" />
      <div className="qa-sky qa-sky-night" />
      <div className="qa-picture">
        <svg
          className="qa-stars"
          viewBox="0 0 1600 700"
          style={place(0, 0, 1600, 700)}
        >
          {stars.map(({ x, y, r, o }, i) => (
            <circle key={i} cx={x} cy={y} r={r} opacity={o} />
          ))}
        </svg>
        <Ground />
      </div>
      {/* Where the slide is on a screen of another shape: in the middle. */}
      <div className="qa-picture is-middle">
        <Wreath />
      </div>
      <div className="qa-picture">
        <Log />
        <Hedgehog />
        <Fawn />
        <Rabbit />
        <Things />
        <Bear />
        <Words />
      </div>
      <div className="qa-snowfall">
        {flakes.map(({ className, style }, i) => (
          <i key={i} className={className} style={style} />
        ))}
      </div>
    </div>
  );
});
