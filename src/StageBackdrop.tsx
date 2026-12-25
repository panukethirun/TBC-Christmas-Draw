import type { CSSProperties } from "react";
import { randomFrom } from "./DrawScene";
import { StarSky } from "./StarSky";
import "./stage-backdrop.css";

/* The draw screen's backdrop: a starry night. The sky is nearly all of it: the
   Milky Way crosses from the lower left to the upper right (StarSky), a few
   stars twinkle over it, and the guiding star stands on the left, as it does
   over the standby's stable. Low hills with their woods close it off below, and
   tall firs stand close by in the two lower corners.

   The land is drawn once for each theme (day, night, snow) in the same shapes,
   and the themes only fade between the copies, so nothing is painted again
   while they change. */

type Fir = { x: number; base: number; h: number; w: number };
const n1 = (n: number) => Math.round(n * 10) / 10;

/** A fir as its tiers of boughs, from the lowest up, each with the snow that
    lies on it. A tier is a skirt of drooping bough tips, long and short, the
    outermost ones turned up a little. */
function firTiers({ x, base, h, w }: Fir, seed: string, tiers: number) {
  const rnd = randomFrom(seed);
  return Array.from({ length: tiers }, (_, i) => tiers - 1 - i).map((i) => {
    // Tiers are uneven, start well under the one above, and widen downwards.
    const t = (i + 0.85 + rnd() * 0.3) / tiers;
    const step = (h * 0.94) / tiers;
    const top = base - h + step * i - (i ? step * 0.75 : 0);
    const bottom = base - h + h * 0.94 * t + step * 0.2;
    const tall = bottom - top;
    const half = (w / 2) * (0.1 + 0.9 * t ** 0.95);
    const left = x - half * (0.86 + rnd() * 0.18);
    const right = x + half * (0.86 + rnd() * 0.18);
    const tips = Math.max(4, Math.round((right - left) / Math.max(5, w * 0.075)));
    // One tip after another from left to right: [x, y of the tip, y of the
    // gap before it], hanging lowest near the trunk.
    const edge = Array.from({ length: tips + 1 }, (_, k) => {
      const at = k / tips;
      const sag = Math.sin(Math.PI * at);
      const jitter = k && k < tips ? (rnd() - 0.5) * 0.7 : 0;
      return [
        left + ((right - left) * (k + jitter)) / tips,
        bottom - tall * (0.2 - sag * 0.2 + rnd() * 0.12),
        bottom - tall * (0.36 - sag * 0.1 + rnd() * 0.1),
      ];
    });
    const [x0, y0] = edge[0];
    let boughs = `M${n1(x)} ${n1(top)}Q${n1(x - half * 0.28)} ${n1(top + tall * 0.6)} ${n1(x0)} ${n1(y0)}`;
    for (let k = 1; k <= tips; k++) {
      const [px, py, gap] = edge[k];
      const from = edge[k - 1][0];
      boughs += `Q${n1(from + (px - from) * 0.42)} ${n1(gap)} ${n1(px)} ${n1(py)}`;
    }
    boughs += `Q${n1(x + half * 0.28)} ${n1(top + tall * 0.6)} ${n1(x)} ${n1(top)}Z`;
    // Snow covers the tier from the top and thins out unevenly before the tips.
    let snow = `M${n1(x)} ${n1(top)}Q${n1(x - half * 0.28)} ${n1(top + tall * 0.6)} ${n1(x0)} ${n1(y0)}`;
    for (let k = 1; k <= tips; k++) {
      const [px, py, gap] = edge[k];
      const from = edge[k - 1][0];
      const low = k === tips ? py : py - tall * (0.1 + rnd() * 0.2);
      snow += `Q${n1(from + (px - from) * 0.5)} ${n1(gap - tall * (0.04 + rnd() * 0.12))} ${n1(px)} ${n1(low)}`;
    }
    snow += `Q${n1(x + half * 0.28)} ${n1(top + tall * 0.6)} ${n1(x)} ${n1(top)}Z`;
    return { boughs, snow };
  });
}

/** A wood along a line: firs of many sizes standing on `ground(x)`, thinner
    and lower towards the middle by `open` (0 to 1). */
function wood(
  seed: string,
  count: number,
  height: number,
  open: number,
  ground: (x: number) => number,
) {
  const rnd = randomFrom(seed);
  let boughs = "";
  let snow = "";
  for (let i = 0; i < count; i++) {
    // Firs stand in clumps, with gaps between.
    const x = -20 + (1640 * (i + rnd() * 1.6 + Math.sin(i * 1.9) * 0.8)) / count;
    const side = Math.min(1, Math.abs(x - 800) / 800);
    const h =
      height * (0.6 + rnd() * 0.55) * (1 - open + open * side ** 1.3 * 1.25);
    const fir = { x, base: ground(x) + 6, h, w: h * (0.4 + rnd() * 0.1) };
    for (const t of firTiers(fir, `${seed}${i}`, h > 80 ? 7 : 5)) {
      boughs += t.boughs;
      snow += t.snow;
    }
  }
  return { boughs, snow };
}

/* The ground each wood stands on: a valley, low in the middle. */
const farGround = (x: number) =>
  642 + 20 * Math.cos(((x - 800) / 800) * Math.PI) - 8 * Math.sin(x / 170);
const midGround = (x: number) =>
  686 + 14 * Math.cos(((x - 800) / 800) * Math.PI) + 6 * Math.sin(x / 130 + 1);
const line = (ground: (x: number) => number) =>
  Array.from({ length: 33 }, (_, i) => i * 50)
    .map((x) => `${x} ${n1(ground(x))}`)
    .join("L");
const farWood = wood("far", 110, 40, 0.4, farGround);
const midWood = wood("mid", 74, 124, 0.76, midGround);
/* The rise the viewer stands on, in front of it all. */
const nearGround = (x: number) =>
  746 + 12 * Math.cos(((x - 800) / 800) * Math.PI) + 4 * Math.sin(x / 110);
const farLand = `M0 790L${line(farGround)}V790Z`;
const midLand = `M0 790L${line(midGround)}V790Z`;
const nearLand = `M0 790L${line(nearGround)}V790Z`;

/* The firs in the lower corners. Each corner is a picture of its own, held to its
   side of the screen, so every shape of screen shows them whole. They get lower
   towards the middle, which stays open. */
const grove = (seed: string, firs: [x: number, h: number][]) => {
  let boughs = "";
  let snow = "";
  firs.forEach(([x, h], i) => {
    const fir = { x, base: 318 + x * 0.05, h, w: h * 0.46 };
    for (const t of firTiers(fir, `${seed}${i}`, h > 150 ? 10 : 7)) {
      boughs += t.boughs;
      snow += t.snow;
    }
  });
  return { boughs, snow };
};
const groves = {
  left: grove("left", [
    [214, 92],
    [150, 168],
    [8, 262],
    [82, 226],
    [278, 56],
  ]),
  right: grove("right", [
    [236, 74],
    [66, 284],
    [176, 134],
    [-6, 218],
    [124, 204],
  ]),
};

const RIDGE_FAR =
  "M0 398L46 380 92 384 150 346 196 352 238 330 282 356 330 362 384 392 432 388 486 410 548 402 610 430 684 440 760 462 838 458 906 434 958 438 1016 404 1064 398 1112 362 1150 368 1204 328 1246 340 1290 322 1338 352 1392 356 1440 380 1494 372 1548 392 1600 384V720H0Z";
const RIDGE_NEAR =
  "M0 440C60 430 100 436 160 442S260 428 330 440 430 474 500 480 620 488 700 494 850 500 930 488 1050 452 1130 446 1240 426 1320 432 1480 452 1600 430V720H0Z";

/* Each layer runs from its own tone at the top down into the mist lying in
   front of the next. */
type Tone = "day" | "night" | "snow";
type Ramp = [from: string, to: string];
const tones: Record<
  Tone,
  {
    ridgeFar: Ramp;
    ridgeNear: Ramp;
    farWood: Ramp;
    midWood: Ramp;
    near: Ramp;
  }
> = {
  day: {
    ridgeFar: ["#1b4b3c", "#225746"],
    ridgeNear: ["#163f33", "#1b4a3c"],
    farWood: ["#103328", "#143b2f"],
    midWood: ["#0a241c", "#061912"],
    near: ["#05160f", "#030d09"],
  },
  night: {
    ridgeFar: ["#1a2a50", "#22345c"],
    ridgeNear: ["#142244", "#1a2b50"],
    farWood: ["#0e1934", "#132242"],
    midWood: ["#081124", "#040a18"],
    near: ["#040916", "#02050d"],
  },
  snow: {
    ridgeFar: ["#2c3e68", "#203259"],
    ridgeNear: ["#22335a", "#1a2a4f"],
    farWood: ["#101c38", "#182848"],
    midWood: ["#0a142a", "#060d1d"],
    near: ["#060c1b", "#030711"],
  },
};
/* Snow on the woods, paler the nearer it is. */
const snowTones = {
  far: "#50638c",
  mid: "#5f7299",
  near: "#6e81a8",
};

function Ramps({ id, ramps }: { id: string; ramps: Record<string, Ramp> }) {
  return (
    <defs>
      {Object.entries(ramps).map(([name, [from, to]]) => (
        <linearGradient key={name} id={`${id}-${name}`} x2="0" y2="1">
          <stop stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      ))}
    </defs>
  );
}

function Land({ tone }: { tone: Tone }) {
  const id = `stage-${tone}`;
  const ramps = tones[tone];
  return (
    <div className={`stage-land land-${tone}`}>
      <svg
        className="stage-valley"
        viewBox="0 0 1600 790"
        preserveAspectRatio="xMidYMax slice"
      >
        <Ramps id={id} ramps={ramps} />
        {/* The woods' outlines are long: every copy uses the day's. */}
        {tone === "day" && (
          <defs>
            <path id="stage-far-wood" d={farWood.boughs} />
            <path id="stage-mid-wood" d={midWood.boughs} />
          </defs>
        )}
        <g transform="translate(0 172)">
          <path d={RIDGE_FAR} fill={`url(#${id}-ridgeFar)`} />
          <path d={RIDGE_NEAR} fill={`url(#${id}-ridgeNear)`} />
        </g>
        <use href="#stage-far-wood" fill={ramps.farWood[0]} />
        {tone === "snow" && (
          <path d={farWood.snow} fill={snowTones.far} opacity=".5" />
        )}
        <path d={farLand} fill={`url(#${id}-farWood)`} />
        <use href="#stage-mid-wood" fill={ramps.midWood[0]} />
        {tone === "snow" && (
          <path d={midWood.snow} fill={snowTones.mid} opacity=".55" />
        )}
        <path d={midLand} fill={`url(#${id}-midWood)`} />
        <path d={nearLand} fill={`url(#${id}-near)`} />
      </svg>
      {(["left", "right"] as const).map((side) => (
        <svg
          key={side}
          className={`stage-grove grove-${side}`}
          viewBox="0 0 340 340"
        >
          <path d={groves[side].boughs} fill={ramps.near[0]} />
          {tone === "snow" && (
            <path d={groves[side].snow} fill={snowTones.near} opacity=".5" />
          )}
        </svg>
      ))}
    </div>
  );
}

/* The stars that twinkle: more of them high up, the larger ones with rays.
   None stand in the middle, where the number comes. */
const twinkles = (() => {
  const rnd = randomFrom("twinkle");
  const list: { x: number; y: number; s: number; ray: boolean }[] = [];
  while (list.length < 46) {
    const x = 2 + rnd() * 96;
    const y = 3 + rnd() ** 1.3 * 60;
    const s = 0.5 + rnd() ** 2.4 * 1.2;
    if (Math.hypot((x - 50) / 30, (y - 52) / 27) < 1) continue;
    if (Math.hypot((x - 21) / 8, (y - 25) / 16) < 1) continue;
    if (list.some((o) => Math.hypot(o.x - x, (o.y - y) * 0.5) < 4)) continue;
    list.push({ x, y, s, ray: s > 1.12 });
  }
  return list;
})();

const RAYS =
  "M0-50Q2.2-7 9-9 7-2.200 36 0 7 2.200 9 9 2.200 7 0 50-2.200 7-9 9-7 2.200-36 0-7-2.200-9-9-2.200-7 0-50Z";

export function StageBackdrop() {
  return (
    <div className="stage-backdrop" aria-hidden="true">
      <div className="stage-night" />
      <div className="stage-heavens">
        <StarSky />
        {twinkles.map((t, i) => (
          <i
            key={i}
            className={t.ray ? "stage-twinkle has-rays" : "stage-twinkle"}
            style={
              {
                left: `${n1(t.x)}%`,
                top: `${n1(t.y)}%`,
                "--s": n1(t.s),
                "--delay": `${-n1((i * 1.37) % 6)}s`,
                "--beat": `${3.4 + (i % 5) * 0.7}s`,
              } as CSSProperties
            }
          >
            {t.ray && (
              <svg viewBox="-50 -50 100 100">
                <path d={RAYS} fill="#f4f1e6" />
              </svg>
            )}
          </i>
        ))}
        <i className="stage-meteor" />
      </div>
      <div className="stage-star">
        <svg viewBox="-50 -50 100 100">
          <path d={RAYS} fill="#f0dfb4" />
        </svg>
      </div>
      <div className="stage-lands">
        <Land tone="day" />
        <Land tone="night" />
        <Land tone="snow" />
      </div>
    </div>
  );
}

/* A fir twig along a curve: its stem, its needles in two tones, and the snow
   caught on them. */
export function needles(
  seed: string,
  [x0, y0, cx, cy, x1, y1]: number[],
  length: number,
) {
  const rnd = randomFrom(seed);
  const steps = Math.round(Math.hypot(x1 - x0, y1 - y0) / 3.4);
  let under = "";
  let over = "";
  let snow = "";
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
    const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
    const along = Math.atan2(
      u * (cy - y0) + t * (y1 - cy),
      u * (cx - x0) + t * (x1 - cx),
    );
    const l = length * (1 - t ** 3 * 0.55) * (0.8 + rnd() * 0.4);
    for (const side of [-1, 1]) {
      const a = along + side * (0.72 - t * 0.4 + rnd() * 0.22);
      const needle = `M${n1(x)} ${n1(y)}l${n1(Math.cos(a) * l)} ${n1(Math.sin(a) * l)}`;
      const r = rnd();
      if (r < 0.5) under += needle;
      else over += needle;
      // Snow is caught on the needles of the upper side.
      if (Math.sin(a) < 0.35 && rnd() < 0.5 + 0.4 * Math.sin(i * 0.4 + x0))
        snow += `M${n1(x)} ${n1(y - 1)}l${n1(Math.cos(a) * l * 0.62)} ${n1(Math.sin(a) * l * 0.62)}`;
    }
  }
  return { stem: `M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`, under, over, snow };
}
/* The fir bough in the top right corner. Its branches are pictures of their own,
   so each can stir in the wind about the place it grows from without being
   painted again. The long one is the heaviest and moves the least. */
const bough = [
  { ...needles("b1", [330, -8, 226, 2, 92, 34], 25), sway: 0.9, beat: 12 },
  { ...needles("b2", [262, -2, 208, 26, 168, 66], 20), sway: 1.6, beat: 10 },
  { ...needles("b3", [332, 4, 300, 60, 304, 132], 22), sway: 1.8, beat: 11 },
  { ...needles("b4", [330, -6, 262, 30, 236, 84], 23), sway: 1.4, beat: 10.6 },
];
const roots = [
  [330, -8],
  [262, -2],
  [332, 4],
  [330, -6],
];
export function CornerBough() {
  return (
    <div className="stage-bough">
      {bough.map((b, i) => (
        <svg
          key={i}
          viewBox="0 0 320 170"
          fill="none"
          strokeLinecap="round"
          style={
            {
              transformOrigin: `${(roots[i][0] / 320) * 100}% ${(roots[i][1] / 170) * 100}%`,
              "--sway": `${b.sway}deg`,
              "--beat": `${b.beat}s`,
              "--delay": `${-i * 0.22}s`,
            } as CSSProperties
          }
        >
          <path d={b.under} stroke="#183d30" strokeWidth="2.6" />
          <path d={b.stem} stroke="#5a4430" strokeWidth="2.4" />
          <path d={b.over} stroke="#2d5c47" strokeWidth="2" />
          <path className="bough-snow" d={b.snow} />
        </svg>
      ))}
    </div>
  );
}
