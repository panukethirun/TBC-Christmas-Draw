import { Fragment, memo } from "react";
import type { CSSProperties } from "react";
import type { SceneTheme } from "./domain";
import { FiresideShepherd, LanternBoy } from "./SlideFolk";
import type { Box } from "./slidePieces";
import { fleece, Glow, n1, Piece, place } from "./slidePieces";
import { Stable } from "./StandbyStable";
import "./slide-backdrop.css";

/* The scene behind slides that have no background of their own: the holy night, alive.
   The star stands on the right over the standby's stable, with Bethlehem on the hill
   beside it. A shepherd boy holds up his lantern in the left corner, and an old one keeps his fire
   along the foot (SlideFolk.tsx).

   All of it keeps to the side edges and the foot, where the lines of the deck do not
   reach: the words need the rest. It stays put from page to page: nothing hangs from the
   top, and nothing steps aside for the words (the user's wish).

   It is drawn once and only its colours change with the show's theme (slide-backdrop.css).
   What moves are whole pieces, by transform and opacity alone, so that the graphics card
   does it. Everything is in a 1600 × 900 picture (slidePieces.tsx). */

/** The same picture on every screen: no Math.random. */
function dice(seed: number) {
  let a = seed;
  return () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
}

/* ----- the sky ----- */

const stars = (() => {
  const roll = dice(4021);
  return Array.from({ length: 150 }, (_, i) => ({
    x: roll() * 1600,
    y: 16 + roll() ** 1.2 * 700,
    r: i % 8 === 0 ? 2 : 0.6 + roll() * 0.8,
    // One in eight twinkles, in one of four measures.
    twinkle: i % 8 === 0 ? (i / 8) % 4 : -1,
    o: 0.35 + roll() * 0.5,
  }));
})();
const WHOLE: Box = [0, 0, 1600, 900];
/** Above and beside the longest line of the deck, which ends near 1516. */
const STAR = { x: 1540, y: 96 };

function Sky() {
  return (
    <>
      {[-1, 0, 1, 2, 3].map((group) => (
        <Piece
          key={group}
          box={WHOLE}
          className={`bl-stars ${group < 0 ? "" : `bl-blink-${group}`}`}
        >
          {stars
            .filter((s) => s.twinkle === group)
            .map((s, i) => (
              <circle
                key={i}
                cx={n1(s.x)}
                cy={n1(s.y)}
                r={n1(s.r)}
                opacity={group < 0 ? n1(s.o) : undefined}
              />
            ))}
        </Piece>
      ))}
      <i className="bl-meteor" />
    </>
  );
}

function GuidingStar() {
  const { x, y } = STAR;
  return (
    <>
      <i className="bl-beam" style={place([x - 170, y, 340, 760])} />
      <Glow box={[x - 150, y - 150, 300, 300]} className="bl-halo" />
      <Piece box={[x - 40, y - 40, 80, 80]} className="bl-star-ray">
        <path
          d="M0-36 4-4 36 0 4 4 0 36-4 4-36 0-4-4Z"
          transform={`translate(${x} ${y}) rotate(45)`}
          fill="#f3d690"
        />
      </Piece>
      <Piece box={[x - 50, y - 66, 100, 190]}>
        <g transform={`translate(${x} ${y})`}>
          <path
            d="M0-62 6.5-6.5 46 0 6.5 6.5 0 118-6.5 6.5-46 0-6.5-6.5Z"
            fill="#f8e3ad"
          />
          <circle r="6" fill="#fffbea" />
        </g>
      </Piece>
    </>
  );
}

/* ----- the clouds ----- */

const CLOUDS = [
  "M8 60C-2 44 14 32 30 36 32 16 62 8 78 24 92 2 134 2 142 28 160 18 184 28 184 44 200 42 212 52 206 60Z",
  "M6 48C0 36 14 28 28 32 36 14 66 12 76 28 92 18 112 24 114 36 130 32 144 38 142 48Z",
];
/** Low over the hills, one after another, each its own height, size and pace. */
const clouds = [
  { kind: 0, y: 700, s: 1.1, time: 280, at: 0.16 },
  { kind: 1, y: 738, s: 1, time: 230, at: 0.46 },
  { kind: 0, y: 724, s: 0.8, time: 320, at: 0.7 },
  { kind: 1, y: 676, s: 1.4, time: 360, at: 0.88 },
];
const Clouds = () =>
  clouds.map(({ kind, y, s, time, at }, i) => (
    <svg
      key={i}
      className="bl-cloud"
      viewBox={kind ? "0 0 150 50" : "0 0 214 62"}
      style={
        {
          ...place([
            // Where it stands when nothing moves.
            -340 + 1960 * at,
            y,
            (kind ? 150 : 214) * s,
            (kind ? 50 : 62) * s,
          ]),
          "--at": at,
          "--time": `${time}s`,
        } as CSSProperties
      }
    >
      <path d={CLOUDS[kind]} />
    </svg>
  ));

/* ----- the hills ----- */

const hills = {
  far: "M0 792C110 758 210 764 330 780S560 800 690 778 900 756 1010 772 1230 792 1340 768 1520 752 1600 764V900H0Z",
  far2: "M0 822C140 806 260 808 400 816S640 830 780 814 1020 802 1160 816 1420 834 1600 812V900H0Z",
  ridge:
    "M0 870C160 860 300 864 460 872S760 878 900 870 1180 862 1300 868 1500 872 1600 868V900H0Z",
  town: "M1040 900C1130 866 1190 842 1262 833S1380 826 1440 830 1560 838 1600 842V900Z",
  stable: "M1220 900C1290 872 1360 852 1430 847S1550 846 1600 848V900Z",
  field: "M0 878C240 872 520 882 800 886S1360 874 1600 880V900H0Z",
  corner: "M0 836C50 832 110 838 160 846 230 856 300 874 350 900H0Z",
};
/** From the crest down; the colours are the theme's. They run on to the edges of a screen
    wider than the picture. */
const Hills = ({ show }: { show: (keyof typeof hills)[] }) => (
  <svg className="bl-hills" viewBox="0 740 1600 160" preserveAspectRatio="none">
    <defs>
      {show.map((name) => (
        <linearGradient key={name} id={`bl-${name}`} x2="0" y2="1">
          <stop className={`bl-crest-${name}`} />
          <stop offset="1" className={`bl-foot-${name}`} />
        </linearGradient>
      ))}
    </defs>
    {show.map((name) => (
      <path key={name} d={hills[name]} fill={`url(#bl-${name})`} />
    ))}
  </svg>
);

/* ----- the town ----- */

type House = [
  x: number,
  foot: number,
  w: number,
  h: number,
  top?: "dome" | "stair",
];
/* From the back row to the front. */
const houses: House[] = [
  [1330, 700, 58, 92],
  [1386, 700, 74, 118, "dome"],
  [1458, 706, 56, 84, "stair"],
  [1512, 710, 62, 104, "dome"],
  [1568, 716, 50, 72],
  [1272, 722, 60, 66, "stair"],
  [1318, 720, 66, 56],
  [1426, 716, 66, 58],
  [1486, 722, 70, 62],
  [1216, 744, 54, 42],
  [1262, 738, 62, 40],
  [1354, 728, 78, 44, "stair"],
];
/** Lit windows; every third goes dark now and then. */
const windows = houses.flatMap(([x, foot, w, h], i) => {
  const y = foot - h;
  const list = [{ x: x + w * 0.22, y: y + 15 }];
  if (w > 56) list.push({ x: x + w * 0.62, y: y + 17 + (i % 3) * 3 });
  if (h > 80) list.push({ x: x + w * 0.42, y: y + 40 });
  return list;
});
/** Drawn large, then set back on its hill, which hides the feet of the houses. */
const TOWN_AT = "translate(1330 834) scale(0.5) translate(-1400 -724)";
const TOWN_BOX: Box = [1230, 730, 220, 130];
function Town() {
  return (
    <>
      <Glow box={[1200, 730, 270, 130]} className="bl-town-glow" />
      <Piece box={TOWN_BOX}>
        <defs>
          <linearGradient id="bl-wall" x2="0" y2="1">
            <stop stopColor="#8f8672" />
            <stop offset="1" stopColor="#4c5148" />
          </linearGradient>
        </defs>
        <g transform={TOWN_AT}>
          {houses.map(([x, foot, w, h, top], i) => {
            const y = foot - h;
            return (
              <g key={i}>
                {top === "dome" && (
                  <>
                    <path
                      d={`M${x + 9} ${y + 1}a${w / 2 - 9} ${w / 2 - 7} 0 0 1 ${w - 18} 0Z`}
                      fill="#988f79"
                    />
                    <path
                      d={`M${x + w / 2} ${y - w / 2 + 8}v-9`}
                      stroke="#d2ab5c"
                      strokeWidth="1.8"
                    />
                  </>
                )}
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={h + 26}
                  fill="url(#bl-wall)"
                />
                <rect
                  x={x + w * 0.76}
                  y={y}
                  width={w * 0.24}
                  height={h + 26}
                  fill="#2b2f33"
                  opacity=".22"
                />
                <rect
                  x={x - 2}
                  y={y - 3}
                  width={w + 4}
                  height="6"
                  rx="1.5"
                  fill="#a59a82"
                />
                {top === "stair" && (
                  <path d={`M${x + 5} ${y - 3}v-15h19v15Z`} fill="#7c7562" />
                )}
              </g>
            );
          })}
        </g>
      </Piece>
      {/* the windows' light, in a few pictures that breathe on their own */}
      {[0, 1, 2, 3].map((k) => (
        <Piece
          key={k}
          box={TOWN_BOX}
          className="bl-windows"
          vars={{ "--i": k }}
        >
          <g transform={TOWN_AT}>
            {windows
              .filter((_, i) => i % 4 === k)
              .map(({ x, y }, i) => (
                <path
                  key={i}
                  d={`M${n1(x)} ${n1(y + 14)}v-9a4.500 4.500 0 0 1 9 0v9Z`}
                  fill="#ffd98a"
                />
              ))}
          </g>
        </Piece>
      ))}
      <Piece box={TOWN_BOX} className="bl-snow-lies">
        <g transform={TOWN_AT}>
          {houses.map(([x, foot, w, h, top], i) => {
            const y = foot - h;
            return (
              <path
                key={i}
                d={
                  `M${x - 4} ${y - 1}q${w / 4}-9 ${w / 2 + 4}-7t${w / 2 + 4} 7v2H${x - 4}Z` +
                  (top === "dome"
                    ? `M${x + 13} ${y - 8}a${w / 2 - 12} ${w / 2 - 11} 0 0 1 ${w - 26} 0q${-w / 4 + 6}-7 ${-w / 2 + 13}-4t${-w / 2 + 13} 4Z`
                    : "")
                }
              />
            );
          })}
        </g>
      </Piece>
    </>
  );
}

/* ----- trees on the hills ----- */

const cypress = (x: number, y: number, h: number) =>
  `M${x} ${y - h}C${n1(x + h * 0.15)} ${n1(y - h * 0.66)} ${n1(x + h * 0.17)} ${n1(y - h * 0.3)} ${n1(x + h * 0.1)} ${y} ${n1(x + h * 0.04)} ${y + 3} ${n1(x - h * 0.04)} ${y + 3} ${n1(x - h * 0.1)} ${y} ${n1(x - h * 0.17)} ${n1(y - h * 0.3)} ${n1(x - h * 0.15)} ${n1(y - h * 0.66)} ${x} ${y - h}Z`;
const cypresses = [
  [1204, 850, 34],
  [1218, 846, 50],
  [1232, 842, 38],
  [1336, 836, 32],
  [1424, 850, 60],
  [1408, 852, 42],
  [640, 876, 34],
  [653, 878, 48],
  [666, 878, 30],
] as const;
function Palm({ x, y, s, i }: { x: number; y: number; s: number; i: number }) {
  const top: [number, number] = [x + 7 * s, y - 66 * s];
  return (
    <>
      <Piece box={[x - 10, y - 74 * s, 30, 78 * s]}>
        <path
          transform={`translate(${x} ${y}) scale(${s})`}
          d="M-5 0C-1-24 0-44 5-67L10-66C6-44 6-22 6 0Z"
          fill="#6d5136"
        />
      </Piece>
      <Piece
        box={[x - 40 * s, y - 100 * s, 96 * s, 66 * s]}
        pivot={top}
        className="bl-sway"
        vars={{
          "--sway": "3deg",
          "--beat": `${7 + i}s`,
          "--delay": `${-i * 2}s`,
        }}
      >
        <g transform={`translate(${x} ${y}) scale(${s})`}>
          <path
            d="M7-66C-6-82-24-80-33-64-20-71-8-70 7-66ZM7-66C2-86-12-94-24-92-12-86-2-78 7-66ZM7-66C20-84 38-80 47-64 34-71 22-70 7-66ZM7-66C10-86 24-94 36-91 24-86 15-78 7-66Z"
            fill="#3c6650"
          />
          <path
            d="M7-66C-8-70-24-58-25-42-16-54-6-60 7-66ZM7-66C22-68 36-56 37-42 28-54 18-61 7-66Z"
            fill="#2c4f3e"
          />
        </g>
      </Piece>
    </>
  );
}

/* ----- the flock out on the hills ----- */

const flock = [
  { x: 520, y: 884, s: 0.42, flip: 1 },
  { x: 566, y: 889, s: 0.46, flip: -1 },
  { x: 716, y: 886, s: 0.42, flip: 1 },
  { x: 764, y: 890, s: 0.4, flip: -1 },
];
/** Small sheep grazing, their heads down in the grass and up again. */
const Flock = () =>
  flock.map(({ x, y, s, flip }, i) => {
    const at = `translate(${x} ${y}) scale(${flip * s} ${s})`;
    return (
      <Fragment key={i}>
        <Piece box={[x - 14, y - 20, 28, 22]}>
          <g transform={at}>
            <path
              d="M-14-14V1M-7-12V2M8-12V2M14-14V1"
              stroke="#5f5247"
              strokeWidth="4"
            />
            <path d={fleece(0, -24, 20, 12, 10, 0.2)} fill="#d9d2c2" />
            <path
              d="M-21-20C-8-14 10-14 21-22 20-13 12-9 0-10-12-9-20-13-21-20Z"
              fill="#aba695"
            />
          </g>
        </Piece>
        <Piece
          box={[x - 20, y - 24, 40, 28]}
          pivot={[x + 14 * flip * s, y - 28 * s]}
          className="bl-graze"
          vars={{ "--beat": `${8 + i * 1.3}s`, "--way": flip }}
        >
          <g transform={at}>
            <path
              d="M16-34C22-38 30-34 35-28 37-24 32-21 27-22 20-22 15-28 16-34Z"
              fill="#6f5f52"
            />
            <path d={fleece(19, -33, 6, 4, 6)} fill="#d9d2c2" />
          </g>
        </Piece>
      </Fragment>
    );
  });

/* ----- small lights over the grass ----- */

const motes = (() => {
  const roll = dice(77);
  return Array.from({ length: 14 }, (_, i) => {
    // Seven at each side.
    const x = i % 2 ? 1180 + roll() * 400 : 20 + roll() * 170;
    return {
      ...place([x, 800 + roll() * 80, 3.4, 3.4]),
      "--time": `${n1(9 + roll() * 8)}s`,
      "--delay": `${n1(-roll() * 17)}s`,
      "--dx": n1(-30 + roll() * 60),
      "--dy": n1(-20 - roll() * 40),
    } as CSSProperties;
  });
})();

const flakes = (() => {
  const roll = dice(913);
  return Array.from({ length: 46 }, () => ({
    left: `${n1(roll() * 100)}%`,
    "--s": n1(0.35 + roll() * 0.55),
    "--o": n1(0.35 + roll() * 0.4),
    "--duration": `${n1(13 + roll() * 10)}s`,
    "--delay": `${n1(-roll() * 23)}s`,
  }));
})();

export const SlideBackdrop = memo(function SlideBackdrop({
  theme,
}: {
  theme: SceneTheme;
}) {
  return (
    <div className={`slide-backdrop bl-${theme}`} aria-hidden="true">
      <div className="bl-air" />
      <div className="bl-air bl-air-night" />
      <div className="bl-picture">
        <Sky />
        <Clouds />
        <Hills show={["far", "far2", "ridge"]} />
        <GuidingStar />
        <Town />
        <Hills show={["town", "stable"]} />
        <Piece box={[240, 780, 1200, 100]}>
          <path
            className="bl-cypress"
            d={cypresses.map(([x, y, h]) => cypress(x, y, h)).join("")}
          />
        </Piece>
        <Palm x={1262} y={842} s={0.52} i={0} />
        <Palm x={1392} y={838} s={0.6} i={1} />
        <Glow box={[1386, 706, 280, 210]} className="bl-stable-halo" />
        <div className="bl-stable" style={place([1438, 734, 168, 119.2])}>
          <Stable />
        </div>
        <Glow box={[1390, 830, 270, 44]} className="bl-pool" />
        <Hills show={["field", "corner"]} />
        <Flock />
        <FiresideShepherd />
        <LanternBoy />
        {motes.map((style, i) => (
          <i key={i} className="bl-mote" style={style} />
        ))}
      </div>
      <div className="bl-snowfall">
        {flakes.map((style, i) => (
          <i key={i} style={style as CSSProperties} />
        ))}
      </div>
    </div>
  );
});
