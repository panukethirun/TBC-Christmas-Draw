import type { ComponentType, CSSProperties } from "react";
import type { StandbyStyle } from "./domain";
import "./standby-variants.css";

/* More standby screens to switch between during the evening, each from the
   Christmas story. Each draws its own sky over the stage's, and keeps the same
   three lines: the church, the greeting and the date. Sizes are in container
   units, like the first one. */

export function StandbyHeading() {
  return (
    <div className="sb-heading">
      <span className="sb-church">Thonburi Baptist Church</span>
      <strong className="sb-title">Happy Christmas</strong>
      <span className="sb-ribbon">26 December 2026</span>
    </div>
  );
}

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/* ── 1. Bethlehem by night ─────────────────────────────────────────────
   The star over a sleeping town, and the wise men crossing the dunes. */

const nightStars = Array.from({ length: 54 }, (_, i) => ({
  x: (i * 53.7 + 7) % 100,
  y: (i * 29.3 + 3) % 58,
  s: 0.22 + ((i * 7) % 5) * 0.09,
  delay: -((i * 1.37) % 5),
}));

function BethlehemStar() {
  return (
    <svg viewBox="-70 -70 140 150">
      <defs>
        <radialGradient id="sbn-glow">
          <stop offset="0" stopColor="#fff6d8" stopOpacity=".9" />
          <stop offset=".35" stopColor="#f3d690" stopOpacity=".35" />
          <stop offset="1" stopColor="#f3d690" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="sbn-star-glow" r="62" fill="url(#sbn-glow)" />
      <path
        d="M0-14 2-2 14 0 2 2 0 14-2 2-14 0-2-2Z"
        transform="rotate(45)"
        fill="#fbf3dc"
        opacity=".8"
      />
      <path
        d="M0-40 4.5-4.5 34 0 4.5 4.5 0 78-4.5 4.5-34 0-4.5-4.5Z"
        fill="#fff4d6"
      />
      <circle r="5" fill="#fff" />
    </svg>
  );
}

function Town({ tone = "#0c2230" }: { tone?: string }) {
  const windows = [
    [8, 72],
    [22, 82],
    [45, 58],
    [57, 72],
    [77, 40],
    [100, 66],
    [119, 76],
    [141, 52],
    [155, 64],
    [181, 72],
    [196, 82],
    [221, 62],
    [235, 76],
    [262, 78],
  ];
  return (
    <svg viewBox="0 0 300 110">
      <g fill={tone}>
        <rect x="0" y="62" width="38" height="48" />
        <rect x="34" y="46" width="34" height="64" />
        <path d="M37 47Q51 24 65 47Z" />
        <rect x="72" y="24" width="16" height="86" />
        <path d="M70 25h20l-10-13Z" />
        <rect x="92" y="56" width="44" height="54" />
        <rect x="132" y="40" width="36" height="70" />
        <rect x="129" y="36" width="42" height="5" />
        <rect x="170" y="60" width="40" height="50" />
        <rect x="206" y="50" width="42" height="60" />
        <path d="M208 51Q227 20 246 51Z" />
        <rect x="250" y="66" width="34" height="44" />
        {/* a palm by the last house */}
        <path
          d="M290 110Q286 84 292 60"
          fill="none"
          stroke={tone}
          strokeWidth="3.5"
        />
        <path d="M292 60c-8-6-18-4-24 2 8-2 16-1 24-2ZM292 60c6-8 16-9 22-4-8 0-15 1-22 4ZM292 60c-2-9-10-14-18-13 7 3 13 7 18 13ZM292 60c8-2 16 3 18 10-6-4-12-7-18-10Z" />
      </g>
      {windows.map(([x, y], i) => (
        <rect
          key={i}
          className="sbn-window"
          x={x}
          y={y}
          width="5"
          height="7"
          rx="2.5"
          fill="#ffd27a"
          style={vars({ "--i": i })}
        />
      ))}
    </svg>
  );
}

function Camel({ crown }: { crown: string }) {
  return (
    <svg viewBox="0 -14 100 104">
      <g className="sbn-legs-a" fill="#041018">
        <rect x="25" y="50" width="3.6" height="36" rx="1.5" />
        <rect x="64" y="50" width="3.6" height="36" rx="1.5" />
      </g>
      <g className="sbn-legs-b" fill="#041018">
        <rect x="31" y="50" width="3.6" height="36" rx="1.5" />
        <rect x="70" y="50" width="3.6" height="36" rx="1.5" />
      </g>
      <g fill="#041018">
        <path d="M18 44c0-10 8-14 16-14 4-12 18-14 22-2 4-2 10 0 14 6 4 2 6 6 6 12s-6 8-12 8H28c-6 0-10-4-10-10Z" />
        <path d="M70 36c6-2 10-10 10-20 0-6 4-8 10-7l6 2c2 1 2 4 0 5l-6 1c-2 9-6 21-14 31Z" />
        <path
          d="M19 42c-5 2-7 8-6 14"
          fill="none"
          stroke="#041018"
          strokeWidth="2"
        />
        {/* the rider */}
        <path d="M38 27c2-12 6-20 8-22h4c2 2 6 10 6 22Z" />
        <circle cx="48" cy="0" r="4.4" />
      </g>
      <path d="M36 30h22l-2 7H38Z" fill="#3b1622" />
      <path d="M44-4l1-5 2 4 1-5 1 5 2-4 1 5Z" fill={crown} />
      <rect x="54" y="12" width="6" height="6" rx="1" fill={crown} />
    </svg>
  );
}

function NightStandby() {
  return (
    <div className="perf-theme standby sbv sbv-night" aria-hidden="true">
      <div className="sbv-bg" />
      {nightStars.map((s, i) => (
        <span
          key={i}
          className="sbn-dot"
          style={vars({
            left: `${s.x}%`,
            top: `${s.y}%`,
            "--s": s.s,
            "--delay": `${s.delay}s`,
          })}
        />
      ))}
      <span className="sbn-shoot" />
      <div className="sbn-beam" />
      <div className="sbn-star">
        <BethlehemStar />
      </div>
      <StandbyHeading />
      <svg
        className="sbn-hills sbn-hills-back"
        viewBox="0 0 1600 300"
        preserveAspectRatio="none"
      >
        <path d="M0 170Q220 110 460 150T900 140T1320 128T1600 150V300H0Z" />
      </svg>
      <div className="sbn-town">
        <Town />
      </div>
      <svg
        className="sbn-hills sbn-hills-front"
        viewBox="0 0 1600 300"
        preserveAspectRatio="none"
      >
        <path d="M0 236Q320 196 660 226T1230 214T1600 230V300H0Z" />
      </svg>
      <div className="sbn-caravan">
        {["#f3cf73", "#e8b84a", "#fbf3dc"].map((c, i) => (
          <div
            key={i}
            className="sbn-camel"
            style={vars({ "--delay": `${-i * 0.45}s` })}
          >
            <Camel crown={c} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── 2. Angels and shepherds ───────────────────────────────────────────
   The sky opens in gold over the fields; angels sing above, shepherds look up
   and the sheep go on grazing. */

/* One wing, drawn for the left side; the right one is the same with x flipped. */
const mirror = (f: (x: number) => number) =>
  `M${f(54)} 50C${f(48)} 32 ${f(32)} 16 ${f(12)} 16C${f(3)} 16 ${f(0)} 23 ${f(5)} 27C${f(1)} 31 ${f(4)} 37 ${f(10)} 38C${f(7)} 43 ${f(11)} 48 ${f(17)} 48C${f(16)} 53 ${f(21)} 57 ${f(28)} 56C${f(36)} 61 ${f(46)} 61 ${f(54)} 58Z`;
const feathers = (f: (x: number) => number) =>
  `M${f(52)} 50Q${f(30)} 30 ${f(8)} 26M${f(52)} 53Q${f(32)} 42 ${f(12)} 38M${f(52)} 56Q${f(36)} 50 ${f(19)} 48`;

function Angel({ id }: { id: string }) {
  const left = (x: number) => x;
  const right = (x: number) => 120 - x;
  return (
    <svg viewBox="0 0 120 130">
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#fff3c8" stopOpacity=".75" />
          <stop offset="1" stopColor="#f3d690" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-robe`} x1="0" x2="1">
          <stop offset="0" stopColor="#e6d7b6" />
          <stop offset=".45" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#d9c7a2" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="60" fill={`url(#${id}-glow)`} />
      <g className="sba-wing sba-wing-l">
        <path d={mirror(left)} fill="#fbf3dc" />
        <path
          d={feathers(left)}
          fill="none"
          stroke="#d9c7a2"
          strokeWidth="1.4"
        />
      </g>
      <g className="sba-wing sba-wing-r">
        <path d={mirror(right)} fill="#fbf3dc" />
        <path
          d={feathers(right)}
          fill="none"
          stroke="#d9c7a2"
          strokeWidth="1.4"
        />
      </g>
      <path
        d="M60 36C48 36 44 50 42 70 40 92 34 110 28 124H92C86 110 80 92 78 70 76 50 72 36 60 36Z"
        fill={`url(#${id}-robe)`}
      />
      <path
        d="M52 72 46 122M60 74v48M68 72l6 50"
        fill="none"
        stroke="#d8c8a4"
        strokeWidth="1.3"
      />
      <path d="M38 124h44" stroke="#e8cd8e" strokeWidth="3" />
      {/* sleeves meeting at the folded hands */}
      <path
        d="M45 50Q51 64 57 67h6Q69 64 75 50 67 59 60 59 53 59 45 50Z"
        fill="#fffaf0"
      />
      <circle cx="60" cy="65" r="3.4" fill="#f2d2b3" />
      <circle cx="60" cy="26" r="9" fill="#f2d2b3" />
      <path
        d="M50.5 26C50 14 70 14 69.5 26 67 20 53 20 50.5 26Z"
        fill="#c9a24f"
      />
      <ellipse
        className="sba-halo"
        cx="60"
        cy="13"
        rx="12"
        ry="3.6"
        fill="none"
        stroke="#f3cf73"
        strokeWidth="2.4"
      />
    </svg>
  );
}

function Sheep({ grazing }: { grazing?: boolean }) {
  return (
    <svg viewBox="0 0 60 42">
      <g fill="#3a2e28">
        <rect x="17" y="26" width="2.8" height="14" rx="1.2" />
        <rect x="24" y="27" width="2.8" height="13" rx="1.2" />
        <rect x="36" y="27" width="2.8" height="13" rx="1.2" />
        <rect x="42" y="26" width="2.8" height="14" rx="1.2" />
      </g>
      <g fill="#f4ead6">
        <ellipse cx="30" cy="21" rx="18" ry="10" />
        <circle cx="17" cy="16" r="7" />
        <circle cx="27" cy="12" r="8" />
        <circle cx="38" cy="13" r="7" />
        <circle cx="45" cy="19" r="6" />
      </g>
      <g className={grazing ? "sba-graze" : "sba-look"}>
        <ellipse
          cx={grazing ? 51 : 52}
          cy={grazing ? 30 : 17}
          rx="4.6"
          ry="7"
          transform={grazing ? "rotate(55 51 30)" : "rotate(28 52 17)"}
          fill="#3a2e28"
        />
        <ellipse
          cx={grazing ? 47 : 47}
          cy={grazing ? 24 : 12}
          rx="5"
          ry="2.2"
          transform="rotate(-20 47 18)"
          fill="#3a2e28"
        />
      </g>
    </svg>
  );
}

function Shepherd({
  robe,
  cloth,
  point,
}: {
  robe: string;
  cloth: string;
  point?: boolean;
}) {
  return (
    <svg viewBox="0 0 60 112">
      <path
        d="M46 110V26C46 16 56 16 56 24"
        fill="none"
        stroke="#6b4524"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M25 30C16 30 12 44 11 64L8 110H42L39 64C38 44 34 30 25 30Z"
        fill={robe}
      />
      <path
        d="M25 30C30 30 34 40 36 56L39 64 42 110H34C34 80 32 50 25 30Z"
        fill="#f3d690"
        opacity=".18"
      />
      <path
        d="M33 44 46 52"
        stroke={robe}
        strokeWidth="5"
        strokeLinecap="round"
      />
      {point && (
        <path
          d="M17 44 6 20"
          stroke={robe}
          strokeWidth="5"
          strokeLinecap="round"
        />
      )}
      <path d="M15 24C14 8 37 7 36 23L39 38H12Z" fill={cloth} />
      <circle cx="26" cy="22" r="6.2" fill="#d8ad88" />
      <path d="M21 26C22 31 30 31 31 26 29 29 23 29 21 26Z" fill="#5a4030" />
      <path
        d="M18.5 15.5Q26 12 33.5 15.5"
        fill="none"
        stroke="#e8cd8e"
        strokeWidth="1.8"
      />
    </svg>
  );
}

const flock = [
  { x: 30, b: 9, w: 7, grazing: true, delay: 0 },
  { x: 40, b: 5, w: 9, grazing: false, delay: -2 },
  { x: 55, b: 11, w: 6, grazing: true, delay: -4 },
  { x: 64, b: 4, w: 8.5, grazing: true, delay: -1 },
  { x: 76, b: 10, w: 6.5, grazing: false, delay: -3 },
  { x: 86, b: 3, w: 9, grazing: true, delay: -5 },
];
const motes = Array.from({ length: 22 }, (_, i) => ({
  x: 22 + ((i * 37.1) % 56),
  s: 0.5 + (i % 4) * 0.2,
  duration: 9 + (i % 6) * 1.6,
  delay: -((i * 2.3) % 14),
}));

function AngelsStandby() {
  return (
    <div className="perf-theme standby sbv sbv-angels" aria-hidden="true">
      <div className="sbv-bg" />
      <div className="sba-rays" />
      {motes.map((m, i) => (
        <span
          key={i}
          className="sba-mote"
          style={vars({
            left: `${m.x}%`,
            "--s": m.s,
            "--duration": `${m.duration}s`,
            "--delay": `${m.delay}s`,
          })}
        />
      ))}
      <div className="sba-angel sba-angel-main">
        <Angel id="sba-a1" />
      </div>
      <div className="sba-angel sba-angel-left">
        <Angel id="sba-a2" />
      </div>
      <div className="sba-angel sba-angel-right">
        <Angel id="sba-a3" />
      </div>
      <StandbyHeading />
      <svg
        className="sba-field"
        viewBox="0 0 1600 300"
        preserveAspectRatio="none"
      >
        <path d="M0 150Q300 96 700 128T1600 112V300H0Z" fill="#1f3a44" />
        <path d="M0 200Q420 150 900 186T1600 176V300H0Z" fill="#17302f" />
      </svg>
      {flock.map((s, i) => (
        <div
          key={i}
          className="sba-sheep"
          style={vars({
            left: `${s.x}%`,
            bottom: `${s.b}cqh`,
            width: `${s.w}cqh`,
            "--delay": `${s.delay}s`,
          })}
        >
          <Sheep grazing={s.grazing} />
        </div>
      ))}
      <div className="sba-shepherd sba-shepherd-1">
        <Shepherd robe="#3c3550" cloth="#5a4a6a" point />
      </div>
      <div className="sba-shepherd sba-shepherd-2">
        <Shepherd robe="#4a3a2e" cloth="#7a5a3a" />
      </div>
    </div>
  );
}

/* ── 3. Stained glass ──────────────────────────────────────────────────
   Two church windows lit from outside: the star over the manger, and the
   Christmas bells, their colours falling on the floor. */

const glassTones = [
  "#1d4f9c",
  "#2a64b6",
  "#173f80",
  "#24569e",
  "#3b3d8f",
  "#1d4f9c",
  "#8f2240",
  "#2a64b6",
  "#1f6b4e",
  "#d9a441",
  "#173f80",
];
const diamonds = Array.from({ length: 25 }, (_, r) =>
  Array.from({ length: 9 }, (_, c) => {
    const x = c * 14 - 7 + (r % 2) * 7;
    const y = r * 10 - 10;
    return {
      d: `M${x} ${y - 10}L${x + 7} ${y}L${x} ${y + 10}L${x - 7} ${y}Z`,
      fill: glassTones[(r * 7 + c * 13 + r * c) % glassTones.length],
    };
  }),
).flat();
const lead = {
  stroke: "#120f18",
  strokeWidth: 1.4,
  strokeLinejoin: "round" as const,
};

function StarMotif() {
  const rays = Array.from({ length: 8 }, (_, k) => k * 45 + 22.5);
  return (
    <g {...lead}>
      {rays.map((a) => (
        <path
          key={a}
          d="M50 78l-3.5 0L50 30l3.5 48Z"
          transform={`rotate(${a} 50 78)`}
          fill="#f3cf73"
        />
      ))}
      <path
        d="M50 58 55 71 69 66 61 78 69 90 55 85 50 98 45 85 31 90 39 78 31 66 45 71Z"
        fill="#ffe39a"
      />
      <circle cx="40" cy="168" r="7" fill="#ffe7a8" />
      <path d="M26 176Q50 160 74 176Z" fill="#e8b84a" />
      <ellipse cx="53" cy="170" rx="12" ry="5" fill="#fbf3dc" />
      <circle cx="40" cy="168" r="4" fill="#f2d2b3" />
      <path d="M28 176h44l-6 16H34Z" fill="#7a4a2a" />
      <path
        d="M34 192l-6 16M66 192l6 16"
        fill="none"
        strokeWidth="3"
        stroke="#5a3418"
      />
    </g>
  );
}

function BellsMotif() {
  const bell =
    "M0-18C-9-18-11-9-11 1c0 8-3 11-6 14h34c-3-3-6-6-6-14 0-10-2-19-11-19Z";
  return (
    <g {...lead}>
      <path
        d="M50 30 53 39 62 39 55 45 58 54 50 48 42 54 45 45 38 39 47 39Z"
        fill="#ffe39a"
      />
      <g transform="translate(38 112) rotate(-14)">
        <path d={bell} fill="#f3cf73" />
        <circle cy="20" r="4" fill="#e8b84a" />
      </g>
      <g transform="translate(62 112) rotate(14)">
        <path d={bell} fill="#f3cf73" />
        <circle cy="20" r="4" fill="#e8b84a" />
      </g>
      <path
        d="M50 86C40 74 28 76 32 86 36 94 46 90 50 86ZM50 86C60 74 72 76 68 86 64 94 54 90 50 86Z"
        fill="#b8243f"
      />
      <path d="M50 86 44 104 49 102ZM50 86 56 104 51 102Z" fill="#b8243f" />
      <circle cx="50" cy="86" r="4" fill="#d43a52" />
      <path
        d="M30 168C36 156 48 156 50 168 44 164 36 164 30 168ZM70 168C64 156 52 156 50 168 56 164 64 164 70 168Z"
        fill="#2f8a5a"
      />
      <circle cx="47" cy="170" r="3" fill="#d43a52" />
      <circle cx="53" cy="170" r="3" fill="#d43a52" />
      <circle cx="50" cy="165" r="3" fill="#d43a52" />
    </g>
  );
}

function GlassWindow({ id, motif }: { id: string; motif: "star" | "bells" }) {
  const arch = "M8 216V64A42 42 0 0 1 92 64V216Z";
  return (
    <svg viewBox="0 0 100 220">
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={arch} />
        </clipPath>
        <linearGradient id={`${id}-sweep`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".22" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 220V62A50 50 0 0 1 100 62V220Z" fill="#3a3242" />
      <g clipPath={`url(#${id}-clip)`}>
        {diamonds.map((p, i) => (
          <path
            key={i}
            d={p.d}
            fill={p.fill}
            stroke="#120f18"
            strokeWidth="1.1"
          />
        ))}
        {motif === "star" ? <StarMotif /> : <BellsMotif />}
        <rect
          className="sbg-sweep"
          x="0"
          y="-80"
          width="100"
          height="80"
          fill={`url(#${id}-sweep)`}
        />
      </g>
      <path d={arch} fill="none" stroke="#120f18" strokeWidth="3" />
      <path
        d="M50 22V216M8 120H92"
        stroke="#120f18"
        strokeWidth="2.4"
        opacity=".8"
      />
      <rect x="-2" y="212" width="104" height="8" rx="1.5" fill="#4a4152" />
    </svg>
  );
}

function RoseWindow() {
  const petals = Array.from({ length: 12 }, (_, k) => k * 30);
  return (
    <svg viewBox="-50 -50 100 100">
      <circle r="49" fill="#3a3242" />
      <circle r="44" fill="#173f80" stroke="#120f18" strokeWidth="1.5" />
      {petals.map((a, k) => (
        <ellipse
          key={a}
          cy="-26"
          rx="9"
          ry="15"
          transform={`rotate(${a})`}
          fill={k % 2 ? "#8f2240" : "#2a64b6"}
          stroke="#120f18"
          strokeWidth="1.4"
        />
      ))}
      {petals.map((a) => (
        <circle
          key={a}
          cy="-40"
          r="3.4"
          transform={`rotate(${a + 15})`}
          fill="#d9a441"
          stroke="#120f18"
          strokeWidth="1.1"
        />
      ))}
      <circle r="11" fill="#1f6b4e" stroke="#120f18" strokeWidth="1.4" />
      <path
        d="M0-9 2.6-2.6 9 0 2.6 2.6 0 9-2.6 2.6-9 0-2.6-2.6Z"
        fill="#ffe39a"
        stroke="#120f18"
        strokeWidth="1"
      />
    </svg>
  );
}

const dust = Array.from({ length: 26 }, (_, i) => ({
  x: i % 2 ? 8 + ((i * 7.3) % 22) : 70 + ((i * 7.3) % 22),
  y: 30 + ((i * 13.7) % 55),
  s: 0.25 + (i % 3) * 0.12,
  delay: -((i * 1.9) % 12),
}));

function GlassStandby() {
  return (
    <div className="perf-theme standby sbv sbv-glass" aria-hidden="true">
      <div className="sbv-bg" />
      <div className="sbg-floor" />
      <div className="sbg-window sbg-window-l">
        <GlassWindow id="sbg-l" motif="star" />
      </div>
      <div className="sbg-window sbg-window-r">
        <GlassWindow id="sbg-r" motif="bells" />
      </div>
      <div className="sbg-shaft sbg-shaft-l" />
      <div className="sbg-shaft sbg-shaft-r" />
      <div className="sbg-rose">
        <RoseWindow />
      </div>
      {dust.map((d, i) => (
        <span
          key={i}
          className="sbg-dust"
          style={vars({
            left: `${d.x}%`,
            top: `${d.y}%`,
            "--s": d.s,
            "--delay": `${d.delay}s`,
          })}
        />
      ))}
      <StandbyHeading />
    </div>
  );
}

/* ── 4. The road to Bethlehem ──────────────────────────────────────────
   Sunset; Joseph leads the donkey with Mary on it towards the town on the
   hill, where the first lights are coming on. */

function Travellers() {
  return (
    <svg viewBox="0 0 170 106">
      <ellipse cx="90" cy="101" rx="78" ry="3" fill="#0004" />
      <g fill="#1a0e1e">
        {/* the donkey */}
        <g className="sbj-legs-a">
          <rect x="28" y="58" width="4" height="42" rx="1.6" />
          <rect x="72" y="58" width="4" height="42" rx="1.6" />
        </g>
        <g className="sbj-legs-b">
          <rect x="34" y="58" width="4" height="42" rx="1.6" />
          <rect x="78" y="58" width="4" height="42" rx="1.6" />
        </g>
        <path d="M20 52C20 40 32 36 50 36 66 36 78 38 84 44 88 50 86 60 80 64H28C22 62 20 58 20 52Z" />
        <path d="M78 44C84 36 88 28 92 24 96 20 104 22 108 28L112 36C113 39 110 41 107 40L100 36C96 40 92 48 86 54Z" />
        <path d="M92 24 89 6 95 20ZM96 22 99 5 101 21Z" />
        <path
          d="M21 48C14 52 12 62 14 72"
          fill="none"
          stroke="#1a0e1e"
          strokeWidth="2.5"
        />
        {/* Joseph, walking ahead */}
        <g className="sbj-legs-a">
          <rect x="135" y="70" width="4.4" height="30" rx="1.8" />
        </g>
        <g className="sbj-legs-b">
          <rect x="142" y="70" width="4.4" height="30" rx="1.8" />
        </g>
        <path d="M140 24C132 24 129 34 128 48L126 76H154L152 48C151 34 148 24 140 24Z" />
        <circle cx="140" cy="16" r="6.5" />
        <path d="M132.5 17C132 5 148 5 147.5 17L150 26H130Z" />
        <path
          d="M150 38 158 46"
          stroke="#1a0e1e"
          strokeWidth="4.4"
          strokeLinecap="round"
        />
        <path
          d="M130 36 124 42"
          stroke="#1a0e1e"
          strokeWidth="4.4"
          strokeLinecap="round"
        />
        <path
          d="M157 100 159 8"
          stroke="#1a0e1e"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M107 36Q116 46 124 42"
        fill="none"
        stroke="#1a0e1e"
        strokeWidth="1.2"
      />
      {/* Mary, riding, in a blue veil */}
      <g fill="#24264e">
        <path d="M42 40C42 26 46 14 53 10 58 8 62 12 62 20 64 28 66 34 68 42Z" />
        <path d="M42 38C44 50 50 58 60 60 64 52 67 45 68 40Z" />
        <circle cx="56" cy="11" r="6.2" />
      </g>
    </svg>
  );
}

function Palm({ tone }: { tone: string }) {
  return (
    <svg viewBox="0 0 120 200">
      <path
        d="M62 200C58 150 56 100 66 52"
        fill="none"
        stroke={tone}
        strokeWidth="7"
      />
      <g fill={tone}>
        <path d="M66 52C46 36 18 38 2 56 24 46 44 46 66 52Z" />
        <path d="M66 52C52 26 30 16 10 20 32 26 50 36 66 52Z" />
        <path d="M66 52C70 26 86 8 108 6 90 20 76 34 66 52Z" />
        <path d="M66 52C88 38 110 42 120 60 100 50 84 48 66 52Z" />
        <path d="M66 52C78 64 84 80 82 98 76 80 70 66 66 52Z" />
        <path d="M66 52C54 62 46 78 46 96 52 78 58 66 66 52Z" />
      </g>
    </svg>
  );
}

const birds = [
  { x: 18, y: 18, s: 2.2, delay: 0 },
  { x: 22, y: 21, s: 1.7, delay: -0.4 },
  { x: 26, y: 17, s: 1.9, delay: -0.8 },
];

function JourneyStandby() {
  return (
    <div className="perf-theme standby sbv sbv-journey" aria-hidden="true">
      <div className="sbv-bg" />
      <div className="sbj-sun" />
      <span className="sbj-evening-star" />
      {birds.map((b, i) => (
        <svg
          key={i}
          className="sbj-bird"
          viewBox="0 0 20 8"
          style={vars({
            left: `${b.x}%`,
            top: `${b.y}%`,
            "--s": b.s,
            "--delay": `${b.delay}s`,
          })}
        >
          <path
            d="M0 2Q5 0 10 6 15 0 20 2"
            fill="none"
            stroke="#2a1a2e"
            strokeWidth="1.6"
          />
        </svg>
      ))}
      <StandbyHeading />
      <svg
        className="sbj-land sbj-land-far"
        viewBox="0 0 1600 300"
        preserveAspectRatio="none"
      >
        <path d="M0 120Q300 80 640 110T1200 92T1600 104V300H0Z" />
      </svg>
      <div className="sbj-town">
        <Town tone="#3b1f3d" />
      </div>
      <svg
        className="sbj-land sbj-land-near"
        viewBox="0 0 1600 300"
        preserveAspectRatio="none"
      >
        <path d="M0 196Q380 160 820 186T1600 172V300H0Z" fill="#2a1630" />
        <path d="M0 262Q500 226 980 248T1600 236V300H0Z" fill="#1d0f22" />
        <path
          d="M0 250Q520 214 1000 238T1600 226"
          fill="none"
          stroke="#5a3048"
          strokeWidth="5"
          opacity=".6"
        />
      </svg>
      <div className="sbj-palm sbj-palm-1">
        <Palm tone="#170b1b" />
      </div>
      <div className="sbj-palm sbj-palm-2">
        <Palm tone="#1d0f22" />
      </div>
      <div className="sbj-travel">
        <div className="sbj-walk">
          <Travellers />
        </div>
      </div>
    </div>
  );
}

export const standbyVariants: Record<
  StandbyStyle,
  { label: string; note: string }
> = {
  stable: { label: "คอกพระกุมาร", note: "คอกพระกุมาร ต้นคริสต์มาส และลูกแกะ" },
  night: { label: "คืนดาว", note: "ดาวเหนือเมืองเบธเลเฮม โหราจารย์ขี่อูฐข้ามเนิน" },
  angels: { label: "ทูตสวรรค์", note: "ทูตสวรรค์ปรากฏแก่คนเลี้ยงแกะกลางทุ่ง" },
  glass: { label: "กระจกสี", note: "หน้าต่างกระจกสีในโบสถ์ แสงสีตกกระทบพื้น" },
  journey: {
    label: "ทางสู่เบธเลเฮม",
    note: "โยเซฟจูงลาพามารีย์ไปเมืองเบธเลเฮมยามเย็น",
  },
};
export type StandbyVariant = StandbyStyle;

export const otherStandbys: Record<
  Exclude<StandbyVariant, "stable">,
  ComponentType
> = {
  night: NightStandby,
  angels: AngelsStandby,
  glass: GlassStandby,
  journey: JourneyStandby,
};
