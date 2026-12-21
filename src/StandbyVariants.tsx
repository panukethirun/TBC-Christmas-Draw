import type { ComponentType, CSSProperties } from "react";
import type { StandbyStyle } from "./domain";
import "./standby-variants.css";

/* More standby screens to switch between during the evening, each from the
   Christmas story. Each draws its own sky over the stage's, and keeps the same
   three lines: the church, the greeting and the date. Sizes are in container
   units, like the first one. */

function DateStar() {
  return (
    <svg viewBox="0 0 40 40">
      <path d="M20 0 23 15 40 20 23 25 20 40 17 25 0 20 17 15Z" />
    </svg>
  );
}

/* The date stays, but quietly: it is shown on the day itself, so it is a small
   gold line between two stars rather than a banner. */
export function StandbyHeading() {
  return (
    <div className="sb-heading">
      <span className="sb-church">Thonburi Baptist Church</span>
      <strong className="sb-title">Happy Christmas</strong>
      <span className="sb-divider">
        <i />
        <DateStar />
        <i />
      </span>
      <span className="sb-date">
        <DateStar />
        26 December 2026
        <DateStar />
      </span>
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

/* The three wise men, dark against the night like their camels, told apart by
   their outlines and one small touch of colour each: Melchior, bearded under a
   gold crown, leads and points to the star; Caspar in a turban swings the
   frankincense; Balthazar in a tall cap carries the myrrh, his cape out behind.
   All three ride with their faces turned up to the star. */
type Magus = "melchior" | "caspar" | "balthazar";

const ink = "#041018";
const accent: Record<Magus, string> = {
  melchior: "#f3cf73",
  caspar: "#e8b84a",
  balthazar: "#fbf3dc",
};

/* One leg, hung from the hip: a thick upper leg to the knee, a thin lower leg
   that folds back as the foot lifts, and a broad padded foot. Each joint turns
   about its own origin, set by the translate around it. */
function CamelLeg({
  x,
  side,
  hind,
}: {
  x: number;
  side: "near" | "far";
  hind?: boolean;
}) {
  return (
    <g transform={`translate(${x} 49)`}>
      <g className={`sbn-thigh sbn-${side}`}>
        <path
          d={hind ? "M-4.2 0h7.4L1.6 18h-3.4Z" : "M-3.2 0h6L1.6 18h-3.2Z"}
        />
        <circle cx="0" cy="18" r="1.9" />
        <g transform="translate(0 18)">
          <g className={`sbn-shin sbn-${side}`}>
            <path d="M-1.6 0h3.2l-.5 16.4h-2.2Z" />
            <ellipse cx=".5" cy="17" rx="2.9" ry="1.3" />
          </g>
        </g>
      </g>
    </g>
  );
}

function Camel({ magus }: { magus: Magus }) {
  const c = accent[magus];
  return (
    <svg viewBox="0 -14 100 104">
      {/* The far legs first, a shade lighter so they read behind the near
          ones; a camel paces, so each side's legs move together. */}
      <g fill="#0b1d2a">
        <CamelLeg x={33} side="far" hind />
        <CamelLeg x={72} side="far" />
      </g>
      <g fill={ink}>
        <CamelLeg x={27} side="near" hind />
        <CamelLeg x={66} side="near" />
      </g>
      <g fill={ink}>
        <path d="M18 44c0-10 8-14 16-14 4-12 18-14 22-2 4-2 10 0 14 6 4 2 6 6 6 12s-6 8-12 8H28c-6 0-10-4-10-10Z" />
        <path d="M70 36c6-2 10-10 10-20 0-6 4-8 10-7l6 2c2 1 2 4 0 5l-6 1c-2 9-6 21-14 31Z" />
        <path
          d="M19 42c-5 2-7 8-6 14"
          fill="none"
          stroke={ink}
          strokeWidth="2"
        />
        {magus === "balthazar" && (
          <path
            className="sbn-cape"
            d="M46 6C38 8 31 16 28 27L40 27C40 18 43 12 47 8Z"
          />
        )}
        {/* the rider */}
        <path d="M38 27c2-12 6-20 8-22h4c2 2 6 10 6 22Z" />
        {/* the head, tilted back to look up at the star */}
        <g transform="rotate(-18 48 0)">
          <circle cx="48" cy="0" r="4.4" />
          <path d="M52.2-1.2 55-.4 52.2 1.2Z" />
          {magus === "melchior" && (
            <path d="M51.5 1.5C53 5 52 10 47.5 12 47 8 46 5 45.5 2.5Z" />
          )}
          {magus === "caspar" && (
            <>
              <ellipse cx="47.6" cy="-3.6" rx="6" ry="3.8" />
              <path d="M48.6-7C47.6-13 51.6-16.4 54.2-15.4 51.4-13.6 50-10.6 50.2-7Z" />
            </>
          )}
          {magus === "balthazar" && (
            <path d="M43.8-2.6C43.4-10 47.4-14.6 53.6-12.6 55.8-11.8 56.8-9.6 55-8.4 53-9.4 52-8.4 53.2-2.6Z" />
          )}
        </g>
      </g>
      <g stroke={ink} strokeLinecap="round">
        {magus === "melchior" && <path d="M52 9 64.6-11" strokeWidth="3.4" />}
        {magus === "caspar" && <path d="M53 10 62 15" strokeWidth="3.2" />}
        {magus === "balthazar" && <path d="M53 10 58 14" strokeWidth="3.2" />}
      </g>

      {/* one small touch of colour each: crown, turban jewel, cap band, and
          the gift they carry */}
      {magus === "melchior" && (
        <g fill={c} transform="rotate(-18 48 0)">
          <path d="M43.8-3.2 44.4-10.5 46.6-7 48.2-12.4 49.8-7 52-10.5 52.6-3.2Z" />
        </g>
      )}
      {magus === "melchior" && (
        <rect x="28" y="24" width="6" height="6" rx="1" fill={c} />
      )}
      {magus === "caspar" && (
        <>
          <circle
            cx="51.6"
            cy="-4.4"
            r="1.3"
            fill={c}
            transform="rotate(-18 48 0)"
          />
          <g className="sbn-censer">
            <path d="M62 15V22" stroke={ink} strokeWidth=".9" />
            <path d="M59.6 22h4.8a2.4 2.4 0 0 1-4.8 0Z" fill={c} />
          </g>
          <path
            className="sbn-smoke"
            d="M62 20C59.5 15 64.5 11 61.5 5 59.5 1 62.5-3 60.5-7"
            fill="none"
            stroke="#fbf3dc"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </>
      )}
      {magus === "balthazar" && (
        <>
          <rect
            x="43.6"
            y="-3.6"
            width="9.8"
            height="1.8"
            fill={c}
            transform="rotate(-18 48 0)"
          />
          <path
            d="M57 12.5h4l-.5 1.5c2.2 1 2.6 5 0 6.6h-3c-2.6-1.6-2.2-5.6 0-6.6Z"
            fill={c}
          />
        </>
      )}
      <path d="M36 30h22l-2 7H38Z" fill="#3b1622" />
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
        {/* left to right, so Melchior, last in the list, leads */}
        {(["balthazar", "caspar", "melchior"] as const).map((m, i) => (
          <div
            key={m}
            className="sbn-camel"
            style={vars({ "--delay": `${-i * 0.41}s` })}
          >
            <Camel magus={m} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* A palm, as a dark outline against the night. */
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

/* ── 2. The stable at night ────────────────────────────────────────────
   The first standby screen's stable, after dark: a black sky full of stars,
   the star of Bethlehem over the roof, and the only warm light in the picture
   coming from the manger and a lantern, and from the lanterns set along the
   path that winds down from the hill to the stable. */

const stableNightStars = Array.from({ length: 70 }, (_, i) => ({
  x: (i * 47.3 + 11) % 100,
  y: (i * 31.7 + 5) % 62,
  s: 0.18 + ((i * 5) % 6) * 0.08,
  delay: -((i * 1.13) % 6),
}));

/* Dust drifting up through the light in the stable. */
const stableMotes = Array.from({ length: 9 }, (_, i) => ({
  x: 34 + ((i * 37) % 36),
  s: 0.5 + ((i * 3) % 4) * 0.18,
  duration: 7 + ((i * 5) % 5),
  delay: -i * 1.4,
}));

function Ox() {
  return (
    <g>
      <path
        d="M8 8C2 4 2-2 6-4M24 6c4-5 9-6 11-3"
        fill="none"
        stroke="#cdb48a"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <ellipse
        cx="5"
        cy="12"
        rx="6"
        ry="3"
        transform="rotate(-20 5 12)"
        fill="#3e2716"
      />
      <path
        d="M8 6C16 2 26 4 30 12L36 24C38 30 34 34 28 33L18 30C10 28 6 18 8 6Z"
        fill="#57381f"
      />
      <ellipse cx="31" cy="28" rx="6" ry="4.5" fill="#86603e" />
      <circle cx="22" cy="14" r="1.4" fill="#120a05" />
      <circle cx="33" cy="28" r=".9" fill="#3a2416" />
    </g>
  );
}

function Donkey() {
  return (
    <g>
      <ellipse
        cx="18"
        cy="0"
        rx="3"
        ry="10"
        transform="rotate(-12 18 0)"
        fill="#5f544c"
      />
      <ellipse
        cx="27"
        cy="1"
        rx="3"
        ry="10"
        transform="rotate(14 27 1)"
        fill="#6b6058"
      />
      <path
        d="M16 10C24 6 32 10 32 18L26 38C24 44 14 46 10 40L6 32C4 24 8 14 16 10Z"
        fill="#74685e"
      />
      <path
        d="M27 9c4 4 7 10 7 18"
        fill="none"
        stroke="#352d28"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <ellipse cx="12" cy="38" rx="7" ry="5.5" fill="#b3a593" />
      <circle cx="20" cy="20" r="1.4" fill="#120a05" />
    </g>
  );
}

function NightStable() {
  return (
    <svg viewBox="0 0 260 190">
      <defs>
        <radialGradient id="sbs-manger-glow" cx=".5" cy=".78" r=".62">
          <stop offset="0" stopColor="#ffd98a" stopOpacity=".95" />
          <stop offset=".45" stopColor="#d58a3a" stopOpacity=".45" />
          <stop offset="1" stopColor="#3a2210" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sbs-lantern-glow">
          <stop offset="0" stopColor="#ffe3a0" stopOpacity=".85" />
          <stop offset=".5" stopColor="#f0a850" stopOpacity=".25" />
          <stop offset="1" stopColor="#f0a850" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* the back wall, dark but for the light from the manger and the lantern */}
      <path d="M36 72 130 30 224 72V188H36Z" fill="#160e08" />
      <path
        d="M60 62V188M84 51V188M108 40V188M152 40V188M176 51V188M200 62V188"
        stroke="#0c0704"
        strokeWidth="1.4"
      />
      <rect
        className="sb-manger-light"
        x="36"
        y="40"
        width="188"
        height="148"
        fill="url(#sbs-manger-glow)"
      />
      <circle
        className="sbs-lantern-glow"
        cx="66"
        cy="84"
        r="30"
        fill="url(#sbs-lantern-glow)"
      />
      {/* the ox and the donkey, looking at the child */}
      <g transform="translate(44 100) scale(.95)">
        <Ox />
      </g>
      <g transform="translate(140 86) scale(.9)">
        <Donkey />
      </g>
      {/* the first standby screen's figures, a little larger and warmer */}
      <g className="sbs-figures" transform="translate(4 -6) scale(1.15)">
        <path d="M58 168c0-30 8-54 26-58 14 3 20 22 18 58Z" fill="#2c4f86" />
        <path
          d="M70 108c2-16 24-16 26 0 2 10-4 22-13 24-9-2-15-14-13-24Z"
          fill="#3a649f"
        />
        <circle cx="83" cy="112" r="8.5" fill="#e9bf98" />
        <path d="M74 110c2-10 16-10 18 0-4-4-14-4-18 0Z" fill="#efe0bf" />
        <path d="M140 168c-2-34 2-62 18-66 16 4 20 32 18 66Z" fill="#5e3b1e" />
        <path d="M146 112h24l-2 56h-20Z" fill="#82522c" />
        <circle cx="158" cy="94" r="9" fill="#d9ae86" />
        <path
          d="M148 94c0-14 20-14 20 0l2 10c-3-6-6-8-12-8s-9 2-12 8Z"
          fill="#e4d3b2"
        />
        <path d="M151 99c2 9 12 9 14 0-2 6-12 6-14 0Z" fill="#3e2814" />
        <path
          d="M181 84v84"
          stroke="#3e2814"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M92 168l12-26M128 168l-12-26"
          stroke="#6b4524"
          strokeWidth="5"
        />
        <path d="M94 140h32l-4 12H98Z" fill="#7a4e28" />
        <path d="M90 142c6-10 34-10 40 0-8 3-32 3-40 0Z" fill="#f0c25a" />
        <ellipse
          className="sb-halo"
          cx="110"
          cy="132"
          rx="18"
          ry="13"
          fill="#ffe7a8"
          opacity=".55"
        />
        <ellipse cx="112" cy="136" rx="13" ry="6.5" fill="#fbf3dc" />
        <circle cx="101" cy="133" r="5.5" fill="#f2d2b3" />
        <path
          d="M78 168h64"
          stroke="#e0a845"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>
      {/* the lantern, hanging from a rafter */}
      <path d="M66 60V74" stroke="#6b5636" strokeWidth="1.2" />
      <path d="M60 74h12l-1 3H61Z" fill="#3a2a18" />
      <rect
        className="sbs-glass"
        x="61"
        y="77"
        width="10"
        height="13"
        rx="1.5"
        fill="#f6c46a"
        opacity=".85"
      />
      <path
        className="sbs-flame"
        d="M66 79c2.4 3 2.4 6 0 8-2.4-2-2.4-5 0-8Z"
        fill="#fff3c8"
      />
      <path d="M60 90h12l-1.5 3h-9Z" fill="#3a2a18" />
      {/* posts and the roof, caught at the top by the starlight */}
      <rect x="38" y="68" width="9" height="120" fill="#24170d" />
      <rect x="213" y="68" width="9" height="120" fill="#24170d" />
      <path d="M44 70 130 32M216 70 130 32" stroke="#2e1d10" strokeWidth="3" />
      <path d="M2 88 130 18 258 88 248 96 130 32 12 96Z" fill="#2a1a0e" />
      <path
        className="sbs-starlit"
        d="M6 86 130 20 254 86"
        fill="none"
        stroke="#5c6c92"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".8"
      />
      <path
        className="sbs-warm-edge"
        d="M14 95 130 33 246 95"
        fill="none"
        stroke="#c9893f"
        strokeWidth="1.4"
        opacity=".55"
      />
    </svg>
  );
}

/* The lanterns along the path, on both sides by turns, smaller the further up
   the hill they stand. x and b are percentages of the path's box (they sit on
   its edges); h is the lantern's height. */
const pathLanterns = [
  { x: 15, b: 3.8, h: 8 },
  { x: 27, b: 30.4, h: 6.2 },
  { x: 40, b: 19.3, h: 5.6 },
  { x: 52, b: 41.6, h: 4.4 },
  { x: 63, b: 34.1, h: 3.8 },
  { x: 73, b: 58.6, h: 3 },
  { x: 82, b: 60.9, h: 2.6 },
  { x: 89, b: 79.2, h: 2 },
  { x: 95, b: 81.9, h: 1.7 },
].map((l, i) => ({ ...l, delay: -i * 0.47 }));

function PathLantern() {
  return (
    <svg viewBox="0 0 20 44">
      <rect x="9" y="19" width="2" height="25" fill="#0a0c12" />
      <circle cx="10" cy="3" r="1.4" fill="none" stroke="#3a2a18" />
      <path d="M4 8h12l-2-4H6Z" fill="#2a1d10" />
      <rect
        className="sbs-glass"
        x="5"
        y="8"
        width="10"
        height="10"
        rx="1"
        fill="#f6c46a"
      />
      <path
        className="sbs-flame"
        d="M10 9.6c1.8 2.2 1.8 4.6 0 6.2-1.8-1.6-1.8-4 0-6.2Z"
        fill="#fff3c8"
      />
      <path d="M10 8v10" stroke="#2a1d10" strokeWidth=".8" />
      <path d="M4 18h12l-1 2H5Z" fill="#2a1d10" />
    </svg>
  );
}

function StableNightStandby() {
  return (
    <div className="perf-theme standby sbv sbv-stable-night" aria-hidden="true">
      <div className="sbv-bg" />
      {stableNightStars.map((s, i) => (
        <span
          key={i}
          className="sbn-dot sbs-dot"
          style={vars({
            left: `${s.x}%`,
            top: `${s.y}%`,
            "--s": s.s,
            "--delay": `${s.delay}s`,
          })}
        />
      ))}
      <span className="sbn-shoot sbs-shoot" />
      <div className="sbs-beam" />
      <div className="sbs-star">
        <BethlehemStar />
      </div>
      <StandbyHeading />
      <svg
        className="sbs-ground"
        viewBox="0 0 1600 300"
        preserveAspectRatio="none"
      >
        <path d="M0 200Q380 150 820 170T1600 112V300H0Z" fill="#070d1c" />
        <path d="M0 250Q400 228 800 244T1600 236V300H0Z" fill="#05080f" />
      </svg>
      <div className="sbs-floor-glow" />
      <div className="sbs-path">
        <svg viewBox="0 0 1000 200" preserveAspectRatio="none">
          <defs>
            <linearGradient id="sbs-path-fill" x1="0" x2="1">
              <stop offset="0" stopColor="#6a4a2a" />
              <stop offset=".45" stopColor="#3a2c34" />
              <stop offset="1" stopColor="#1a2036" />
            </linearGradient>
          </defs>
          <path
            d="M0 168C200 160 330 120 480 118 620 116 700 90 780 70 860 50 930 30 1000 16L1000 22C930 40 870 64 800 84 720 110 640 138 500 150 360 162 220 196 0 200Z"
            fill="url(#sbs-path-fill)"
          />
        </svg>
        {pathLanterns.map((l, i) => (
          <div
            key={i}
            className="sbs-lantern"
            style={vars({
              left: `${l.x}%`,
              bottom: `${l.b}%`,
              "--h": `${l.h}cqh`,
              "--delay": `${l.delay}s`,
            })}
          >
            <PathLantern />
          </div>
        ))}
      </div>
      <div className="sbs-palm">
        <Palm tone="#04070e" />
      </div>
      <div className="sbs-stable">
        <NightStable />
        {stableMotes.map((m, i) => (
          <span
            key={i}
            className="sbs-mote"
            style={vars({
              left: `${m.x}%`,
              "--s": m.s,
              "--duration": `${m.duration}s`,
              "--delay": `${m.delay}s`,
            })}
          />
        ))}
      </div>
    </div>
  );
}

export const standbyVariants: Record<
  StandbyStyle,
  { label: string; note: string }
> = {
  stable: { label: "คอกพระกุมาร", note: "คอกพระกุมาร ต้นคริสต์มาส และลูกแกะ" },
  stableStarry: {
    label: "คอกพระกุมาร · ยามค่ำ",
    note: "คอกพระกุมารฉากแรกทุกอย่าง แต่ท้องฟ้าเป็นกลางคืนมีดาว",
  },
  stableNight: {
    label: "คอกพระกุมาร · กลางคืน",
    note: "คอกพระกุมารยามค่ำคืน ดาวเบธเลเฮมเหนือหลังคา ทางเดินมีตะเกียงลงจากเนินมาถึงคอก",
  },
  night: { label: "คืนดาว", note: "ดาวเหนือเมืองเบธเลเฮม โหราจารย์ขี่อูฐข้ามเนิน" },
};
export type StandbyVariant = StandbyStyle;

export const otherStandbys: Record<
  Exclude<StandbyVariant, "stable" | "stableStarry">,
  ComponentType
> = {
  stableNight: StableNightStandby,
  night: NightStandby,
};
