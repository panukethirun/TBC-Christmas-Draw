import type { CSSProperties } from "react";
import "./standby.css";
import { otherStandbys, StandbyHeading } from "./StandbyVariants";
import type { StandbyVariant } from "./StandbyVariants";

/* The standby screen, shown between parts of the evening. Its pieces come from
   the event card (hanging ornaments, the nativity stable, the tree with presents,
   a lamb, the dated ribbon), drawn again in the app's green and gold. */

function Bell() {
  return (
    <svg viewBox="0 0 60 66">
      <defs>
        <linearGradient id="sb-bell" x1="0" x2="1">
          <stop offset="0" stopColor="#d9c7a2" />
          <stop offset=".45" stopColor="#fbf3dc" />
          <stop offset="1" stopColor="#c9b48a" />
        </linearGradient>
      </defs>
      <circle
        cx="30"
        cy="5"
        r="4"
        fill="none"
        stroke="#c9a24f"
        strokeWidth="2.5"
      />
      <path
        d="M30 9C18 9 15 20 15 33c0 12-4 17-9 22h48c-5-5-9-10-9-22 0-13-3-24-15-24Z"
        fill="url(#sb-bell)"
      />
      <path d="M8.5 50h43l2.5 5h-48Z" fill="#a83a50" />
      <circle cx="30" cy="60" r="5" fill="#c9a24f" />
    </svg>
  );
}

function SnowBauble() {
  const arm = (a: number) => (
    <g key={a} transform={`rotate(${a} 30 38)`}>
      <path d="M30 38V22M30 26l-4-4M30 26l4-4" />
    </g>
  );
  return (
    <svg viewBox="0 0 60 66">
      <defs>
        <radialGradient id="sb-ball" cx=".38" cy=".34" r=".75">
          <stop offset="0" stopColor="#e0727f" />
          <stop offset=".55" stopColor="#a83a50" />
          <stop offset="1" stopColor="#5a1626" />
        </radialGradient>
      </defs>
      <rect x="24" y="4" width="12" height="7" rx="1.5" fill="#c9a24f" />
      <circle cx="30" cy="38" r="26" fill="url(#sb-ball)" />
      <g stroke="#fbf3dc" strokeWidth="2.2" strokeLinecap="round" fill="none">
        {[0, 60, 120, 180, 240, 300].map(arm)}
      </g>
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <circle
          key={a}
          cx={30 + Math.sin((a + 30) * (Math.PI / 180)) * 21}
          cy={38 - Math.cos((a + 30) * (Math.PI / 180)) * 21}
          r="1.6"
          fill="#fbf3dc"
        />
      ))}
    </svg>
  );
}

function Drop() {
  return (
    <svg viewBox="0 0 40 84">
      <defs>
        <linearGradient id="sb-drop" x1="0" x2="1">
          <stop offset="0" stopColor="#8f4a22" />
          <stop offset=".4" stopColor="#e09a5c" />
          <stop offset="1" stopColor="#9c5428" />
        </linearGradient>
      </defs>
      <rect x="14" y="2" width="12" height="7" rx="1.5" fill="#c9a24f" />
      <path d="M20 9C33 24 36 46 20 82 4 46 7 24 20 9Z" fill="url(#sb-drop)" />
      <path
        d="M20 9v73M20 9C27 26 28 48 20 82M20 9C13 26 12 48 20 82"
        fill="none"
        stroke="#f5c592"
        strokeOpacity=".55"
        strokeWidth="1.2"
      />
    </svg>
  );
}

function TreeOrnament() {
  return (
    <svg viewBox="0 0 50 72">
      <rect x="20" y="2" width="10" height="6" rx="1.5" fill="#c9a24f" />
      <path
        d="M25 8 37 26H31L42 44H35L47 64H3L15 44H8L19 26H13Z"
        fill="#2f6b48"
      />
      <path d="M25 8 37 26H31L42 44H35L47 64H25Z" fill="#245a3b" />
      {[
        [25, 20],
        [19, 34],
        [31, 37],
        [15, 54],
        [26, 50],
        [37, 56],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.8" fill="#fbf3dc" />
      ))}
      <rect x="21" y="64" width="8" height="6" fill="#7a5530" />
    </svg>
  );
}

const ornaments = [
  { x: 4, len: 6, size: 10, kind: Bell },
  { x: 12, len: 15, size: 8.5, kind: TreeOrnament },
  { x: 20, len: 4, size: 11, kind: SnowBauble },
  { x: 28.5, len: 13, size: 7.5, kind: Drop },
  { x: 37, len: 2, size: 9, kind: Bell },
  { x: 44, len: 10, size: 10, kind: SnowBauble },
  { x: 52, len: 3, size: 8, kind: TreeOrnament },
  { x: 59, len: 14, size: 7.5, kind: Drop },
  { x: 66.5, len: 4, size: 9, kind: Bell },
  { x: 74, len: 12, size: 11, kind: SnowBauble },
  { x: 82, len: 2, size: 7.5, kind: Drop },
  { x: 89, len: 13, size: 8.5, kind: TreeOrnament },
  { x: 96, len: 5, size: 9.5, kind: Bell },
].map((o, i) => ({ ...o, delay: -i * 0.61 }));

function Stable() {
  return (
    <svg viewBox="0 0 220 170">
      <defs>
        <radialGradient id="sb-hay-glow" cx=".5" cy=".75" r=".6">
          <stop offset="0" stopColor="#ffe4a0" stopOpacity=".95" />
          <stop offset=".6" stopColor="#c98a3c" stopOpacity=".35" />
          <stop offset="1" stopColor="#5a3a1c" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* back wall and the light from the manger */}
      <path d="M30 70 110 30 190 70V168H30Z" fill="#4a2f19" />
      <rect
        className="sb-manger-light"
        x="30"
        y="60"
        width="160"
        height="108"
        fill="url(#sb-hay-glow)"
      />
      {/* posts and roof */}
      <rect x="34" y="64" width="9" height="104" fill="#7a4f2a" />
      <rect x="177" y="64" width="9" height="104" fill="#7a4f2a" />
      <path d="M4 82 110 22 216 82 206 90 110 36 14 90Z" fill="#9c5a33" />
      <path
        d="M8 80 110 24 212 80"
        fill="none"
        stroke="#c47a45"
        strokeWidth="3"
      />
      <path
        d="M40 66 110 28M180 66 110 28"
        stroke="#6b3f20"
        strokeWidth="2.5"
      />
      {/* Mary, kneeling in blue */}
      <path d="M58 168c0-30 8-54 26-58 14 3 20 22 18 58Z" fill="#3d6aa8" />
      <path
        d="M70 108c2-16 24-16 26 0 2 10-4 22-13 24-9-2-15-14-13-24Z"
        fill="#4f7fc0"
      />
      <circle cx="83" cy="112" r="8.5" fill="#f2d2b3" />
      <path d="M74 110c2-10 16-10 18 0-4-4-14-4-18 0Z" fill="#fbf3dc" />
      {/* Joseph, standing with a staff */}
      <path d="M140 168c-2-34 2-62 18-66 16 4 20 32 18 66Z" fill="#7a4f2a" />
      <path d="M146 112h24l-2 56h-20Z" fill="#a0683a" />
      <circle cx="158" cy="94" r="9" fill="#e8c4a0" />
      <path
        d="M148 94c0-14 20-14 20 0l2 10c-3-6-6-8-12-8s-9 2-12 8Z"
        fill="#f4ead6"
      />
      <path d="M151 99c2 9 12 9 14 0-2 6-12 6-14 0Z" fill="#5a3a1c" />
      <path
        d="M184 84v84"
        stroke="#5a3a1c"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* the manger, the hay and the child */}
      <path d="M92 168l12-26M128 168l-12-26" stroke="#7a4f2a" strokeWidth="5" />
      <path d="M94 140h32l-4 12H98Z" fill="#8a5a30" />
      <path d="M90 142c6-10 34-10 40 0-8 3-32 3-40 0Z" fill="#e8b84a" />
      <ellipse
        className="sb-halo"
        cx="110"
        cy="132"
        rx="15"
        ry="11"
        fill="#ffe7a8"
        opacity=".45"
      />
      <ellipse cx="112" cy="136" rx="13" ry="6.5" fill="#fbf3dc" />
      <circle cx="101" cy="133" r="5.5" fill="#f2d2b3" />
      <path
        d="M78 168h64"
        stroke="#e8b84a"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Tree() {
  const lights = [
    [94, 52, "#fbf3dc"],
    [78, 78, "#f3d690"],
    [112, 84, "#e0727f"],
    [66, 112, "#fbf3dc"],
    [98, 108, "#f3d690"],
    [130, 116, "#fbf3dc"],
    [52, 146, "#f3d690"],
    [84, 140, "#e0727f"],
    [116, 148, "#f3d690"],
    [146, 150, "#fbf3dc"],
  ] as const;
  return (
    <svg viewBox="0 0 200 210">
      {/* The trunk runs from under the branches down to the ground. */}
      <rect x="89" y="150" width="22" height="60" fill="#6b4524" />
      <rect x="89" y="150" width="8" height="60" fill="#7f5430" />
      <path
        d="M100 18 140 70H122L156 108H136L176 160H24L64 108H44L78 70H60Z"
        fill="#2f6b48"
      />
      <path d="M100 18 140 70H122L156 108H136L176 160H100Z" fill="#265c3d" />
      <path
        d="M68 74Q100 92 132 70M48 112Q100 138 152 106M32 158Q100 180 170 150"
        fill="none"
        stroke="#c9a24f"
        strokeWidth="2.5"
      />
      {lights.map(([x, y, c], i) => (
        <circle
          key={i}
          className="sb-light"
          cx={x}
          cy={y}
          r="3.6"
          fill={c}
          style={{ "--i": i } as CSSProperties}
        />
      ))}
      <path
        className="sb-tree-star"
        d="M100 2 104.5 13.5 117 14 107 21.5 111 34 100 26.5 89 34 93 21.5 83 14 95.5 13.5Z"
        fill="#f3cf73"
      />
    </svg>
  );
}

function SmallTree({ tone }: { tone: string }) {
  return (
    <svg viewBox="0 0 80 150">
      <path
        d="M40 4 64 52H54L76 100H62L78 136H2L18 100H4L26 52H16Z"
        fill={tone}
      />
      <rect x="35" y="136" width="10" height="14" fill="#5a3a1c" />
    </svg>
  );
}

function Present({ box, ribbon }: { box: string; ribbon: string }) {
  return (
    <svg viewBox="0 0 60 56">
      <rect x="4" y="18" width="52" height="38" fill={box} />
      <rect
        x="1"
        y="10"
        width="58"
        height="11"
        fill={box}
        style={{ filter: "brightness(1.12)" }}
      />
      <rect x="26" y="10" width="8" height="46" fill={ribbon} />
      <path d="M30 10C22 0 12 2 16 9ZM30 10C38 0 48 2 44 9Z" fill={ribbon} />
    </svg>
  );
}

/* A lamb lying by the stable to keep watch, its legs folded under it, drawn as
   plainly as the figures inside. */
function Lamb() {
  return (
    <svg viewBox="0 0 100 52">
      <g fill="#5a4a40">
        <ellipse cx="38" cy="49" rx="9" ry="3" />
        <ellipse cx="70" cy="49" rx="9" ry="3" />
      </g>
      <g className="sb-lamb-body" fill="#f4ead6">
        <ellipse cx="58" cy="36" rx="32" ry="14" />
        <circle cx="42" cy="27" r="10" />
        <circle cx="58" cy="24" r="11" />
        <circle cx="74" cy="27" r="10" />
        <circle cx="88" cy="35" r="7" />
      </g>
      <g className="sb-lamb-head">
        <ellipse
          cx="20"
          cy="24"
          rx="9"
          ry="11.5"
          transform="rotate(32 20 24)"
          fill="#6b5a4e"
        />
        <ellipse
          className="sb-lamb-ear"
          cx="29"
          cy="15"
          rx="8"
          ry="3.5"
          transform="rotate(-18 29 15)"
          fill="#6b5a4e"
        />
        <circle cx="26" cy="11" r="5.5" fill="#f4ead6" />
        <ellipse
          className="sb-lamb-eye"
          cx="17.5"
          cy="21"
          rx="1.9"
          ry="2.2"
          fill="#1d130c"
        />
      </g>
    </svg>
  );
}

const sparkles = [
  { x: 14, y: 46, s: 2.2 },
  { x: 24, y: 30, s: 1.4 },
  { x: 78, y: 34, s: 1.8 },
  { x: 88, y: 50, s: 1.3 },
  { x: 33, y: 72, s: 1.2 },
  { x: 68, y: 74, s: 1.6 },
  { x: 50, y: 25, s: 1.1 },
].map((p, i) => ({ ...p, delay: -i * 0.9 }));

export function Standby({ variant = "stable" }: { variant?: StandbyVariant }) {
  if (variant !== "stable") {
    const Other = otherStandbys[variant];
    return <Other />;
  }
  return (
    <div className="perf-theme standby" aria-hidden="true">
      {sparkles.map((p, i) => (
        <span
          key={i}
          className="sb-sparkle"
          style={
            {
              left: `${p.x}%`,
              top: `${p.y}%`,
              "--s": p.s,
              "--delay": `${p.delay}s`,
            } as CSSProperties
          }
        />
      ))}
      {ornaments.map(({ kind: Kind, ...o }, i) => (
        <div
          key={i}
          className="sb-ornament"
          style={
            {
              left: `${o.x}%`,
              "--len": `${o.len}cqh`,
              "--size": `${o.size}cqh`,
              "--delay": `${o.delay}s`,
            } as CSSProperties
          }
        >
          <i />
          <Kind />
        </div>
      ))}
      <StandbyHeading />
      <div className="sb-stable">
        <Stable />
        <svg className="sb-stable-star" viewBox="0 0 40 40">
          <path
            d="M20 0 23 15 40 20 23 25 20 40 17 25 0 20 17 15Z"
            fill="#f3cf73"
          />
        </svg>
      </div>
      <div className="sb-lamb">
        <Lamb />
      </div>
      <div className="sb-forest">
        <div className="sb-small-tree sb-back-1">
          <SmallTree tone="#3c7f66" />
        </div>
        <div className="sb-small-tree sb-back-2">
          <SmallTree tone="#2c6656" />
        </div>
        <div className="sb-tree">
          <Tree />
        </div>
        <div className="sb-present sb-present-1">
          <Present box="#a83a50" ribbon="#f3cf73" />
        </div>
        <div className="sb-present sb-present-2">
          <Present box="#327452" ribbon="#fbf3dc" />
        </div>
        <div className="sb-present sb-present-3">
          <Present box="#fbf3dc" ribbon="#a83a50" />
        </div>
      </div>
    </div>
  );
}
