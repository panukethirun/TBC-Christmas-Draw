import type { CSSProperties } from "react";
import "./standby.css";
import type { SceneTheme } from "./domain";
import {
  Bell,
  CandyCane,
  CrownOrnament,
  Gingerbread,
  LanternOrnament,
  Present,
  PresentOrnament,
  Reindeer,
  SantaHat,
  SantaSack,
  SleighOrnament,
  SmallTree,
  SnowBauble,
  StarOrnament,
  Tree,
  TreeOrnament,
} from "./StandbyArt";
import { Lit } from "./StandbyPieces";
import { Stable, StableStar } from "./StandbyStable";
import { StandbyHeading } from "./StandbyHeading";

/* The standby screen, shown between parts of the evening: ornaments along the
   top, the nativity stable and its animals on the left, and the decorated
   trees with their presents on the right. */

/* Thirteen ornaments, no two alike, from the stable's star, the wise men's
   gifts, the tree with its presents, and Santa's hat, sleigh, reindeer and
   sack. */
const ornaments = [
  { x: 4, len: 6, size: 10, kind: Bell },
  { x: 12, len: 13, size: 9, kind: SantaSack },
  { x: 20, len: 4, size: 11, kind: SnowBauble },
  { x: 28.5, len: 11, size: 8.5, kind: CandyCane },
  { x: 37, len: 2, size: 8.5, kind: TreeOrnament },
  { x: 44, len: 10, size: 11, kind: SantaHat },
  { x: 52, len: 3, size: 10, kind: StarOrnament },
  { x: 59, len: 11, size: 10.5, kind: Reindeer },
  { x: 66.5, len: 5, size: 12.5, kind: SleighOrnament },
  { x: 74, len: 12, size: 8.5, kind: PresentOrnament },
  { x: 82, len: 3, size: 9.5, kind: Gingerbread },
  { x: 89, len: 12, size: 9.5, kind: CrownOrnament },
  { x: 96, len: 5, size: 7.5, kind: LanternOrnament },
].map((o, i) => ({ ...o, delay: -i * 0.61 }));

const sparkles = [
  { x: 14, y: 46, s: 2.2 },
  { x: 24, y: 30, s: 1.4 },
  { x: 78, y: 34, s: 1.8 },
  { x: 88, y: 50, s: 1.3 },
  { x: 33, y: 72, s: 1.2 },
  { x: 68, y: 74, s: 1.6 },
  { x: 50, y: 25, s: 1.1 },
];

/* The same screen after dark: only the sky changes, with stars in it. */
const nightStars = Array.from({ length: 64 }, (_, i) => ({
  x: (i * 41.9 + 13) % 100,
  y: (i * 27.1 + 4) % 64,
  s: 0.18 + ((i * 5) % 6) * 0.08,
  delay: -((i * 1.21) % 6),
}));

/* The night picture again, under snow: falling flakes, far ones small and
   slow, a few near ones larger and softer. Each has a resting place so the
   still thumbnail and reduced motion still show snow in the air. */
const snowflakes = Array.from({ length: 72 }, (_, i) => {
  const near = i % 7 === 0;
  return {
    x: (i * 37.3 + 11) % 100,
    y: (i * 53.7 + 7) % 96,
    s: near ? 0.9 + ((i * 3) % 4) * 0.12 : 0.34 + ((i * 5) % 6) * 0.08,
    o: near ? 0.75 : 0.42 + ((i * 7) % 5) * 0.09,
    duration: near ? 9 + (i % 4) : 15 + ((i * 3) % 9),
    sway: 1 + (i % 3),
    delay: -((i * 2.37) % 24),
    near,
  };
});

/* Snow lying on the ground, in soft drifts across the whole width. */
function SnowGround() {
  return (
    <svg
      className="sb-snow-ground"
      viewBox="0 0 1600 100"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="sb-snow-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c4cfe6" />
          <stop offset=".45" stopColor="#9eabc8" />
          <stop offset="1" stopColor="#7c89a8" />
        </linearGradient>
      </defs>
      <path
        d="M0 46C90 30 170 34 260 44S430 60 520 50 700 26 800 34 960 58 1060 52 1240 30 1340 36 1520 52 1600 42V100H0Z"
        fill="url(#sb-snow-ground)"
      />
      <path
        d="M0 46C90 30 170 34 260 44S430 60 520 50 700 26 800 34 960 58 1060 52 1240 30 1340 36 1520 52 1600 42"
        fill="none"
        stroke="#e4ebfa"
        strokeOpacity=".55"
        strokeWidth="2.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/* One scene through the evening. Every piece of every time of day is always
   drawn (the night sky and its stars, the snow lying and falling), and the
   picture only says how far into the night and the snow the scene is. So
   picking another picture does not cut: the scene passes into it, the sky
   darkening and the stars coming out, or the snow starting to fall and then
   settling, and back again the same way. */
export function Standby({ theme = "day" }: { theme?: SceneTheme }) {
  return (
    <div
      className={`perf-theme standby ${theme === "day" ? "" : "standby-starry"} ${theme === "snow" ? "standby-snowy" : ""}`}
      aria-hidden="true"
    >
      <div className="sb-night">
        <div className="sb-night-sky" />
        {nightStars.map((s, i) => (
          <span
            key={i}
            className="sb-night-dot"
            style={
              {
                left: `${s.x}%`,
                top: `${s.y}%`,
                "--s": s.s,
                "--delay": `${s.delay}s`,
              } as CSSProperties
            }
          />
        ))}
        <span className="sb-night-shoot" />
      </div>
      {sparkles.map((p, i) => (
        <span
          key={i}
          className="sb-sparkle"
          style={
            {
              left: `${p.x}%`,
              top: `${p.y}%`,
              "--s": p.s,
              "--delay": `${-i * 0.9}s`,
            } as CSSProperties
          }
        />
      ))}
      <Scene />
      <StandbyHeading />
      <div className="sb-snowfall">
        {snowflakes.map((f, i) => (
          <span
            key={i}
            className={`sb-flake sway-${f.sway} ${f.near ? "is-near" : ""}`}
            style={
              {
                left: `${f.x}%`,
                "--y": `${f.y}cqh`,
                "--s": f.s,
                "--o": f.o,
                "--duration": `${f.duration}s`,
                "--delay": `${f.delay}s`,
              } as CSSProperties
            }
          >
            <i />
          </span>
        ))}
      </div>
    </div>
  );
}

/* Ornaments along the top edge. */
function Ornaments() {
  return ornaments.map(({ kind: Kind, ...o }) => (
    <div
      key={o.x}
      className={`sb-ornament ${Kind === LanternOrnament ? "is-lantern" : ""}`}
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
      <Lit>
        <Kind snow />
      </Lit>
    </div>
  ));
}

/* Everything that stands or hangs in the picture. */
function Scene() {
  return (
    <div className="sb-scene">
      <Ornaments />
      <SnowGround />
      <div className="sb-stable">
        {/* a soft light round the stable, warmer after dark; drawn once, not
            worked out from the picture at every frame */}
        <span className="sb-halo-day sb-stable-halo" />
        <span className="sb-glow sb-stable-halo sb-stable-halo-night" />
        <Lit>
          <Stable />
        </Lit>
        {/* the manger's light over the figures, and the pool it throws in front */}
        <span className="sb-glow sb-stable-glow">
          <i />
        </span>
        <span className="sb-glow sb-stable-pool" />
        <StableStar />
      </div>
      <div className="sb-forest">
        {/* the trees' shadow on the ground */}
        <span className="sb-glow sb-forest-shade" />
        <div className="sb-small-tree sb-back-1">
          <Lit>
            <SmallTree tone="#3c7f66" snow />
          </Lit>
        </div>
        <div className="sb-small-tree sb-back-2">
          <Lit>
            <SmallTree tone="#2c6656" snow />
          </Lit>
        </div>
        <span className="sb-halo-day sb-tree-halo" />
        <div className="sb-tree">
          <Lit>
            <Tree snow />
          </Lit>
        </div>
        <div className="sb-present sb-present-1">
          <Lit>
            <Present box="#a83a50" ribbon="#f3cf73" snow />
          </Lit>
        </div>
        <div className="sb-present sb-present-2">
          <Lit>
            <Present box="#327452" ribbon="#fbf3dc" snow />
          </Lit>
        </div>
        <div className="sb-present sb-present-3">
          <Lit>
            <Present box="#fbf3dc" ribbon="#a83a50" snow />
          </Lit>
        </div>
        <div className="sb-present sb-present-4">
          <Lit>
            <Present box="#cf9f4a" ribbon="#327452" snow />
          </Lit>
        </div>
        {/* the glow of the trees' lights over them */}
        <span className="sb-glow sb-forest-glow">
          <i />
        </span>
      </div>
    </div>
  );
}
