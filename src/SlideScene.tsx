import type { CSSProperties, ReactNode } from "react";
import type { SceneTheme } from "./domain";
import { Fir } from "./SlideFir";
import "./slide-scene.css";

/* The ground under the pages with a scene of their own (SlidePrayer.tsx, SlideGift.tsx).

   Each lies over the scene of the other slides (SlideBackdrop.tsx), its trees on the same
   spots, and fades in and out with its page. Everything is drawn in code, in a 1600 × 900
   picture standing on the screen's foot. Only whole elements move, by transform and
   opacity, so the graphics card does it. */

export const n1 = (n: number) => +n.toFixed(1);
/** A box of the picture; --u is one unit of it. */
export const place = (
  x: number,
  y: number,
  w: number,
  h: number,
): CSSProperties => ({
  left: `calc(${n1(x)} * var(--u))`,
  top: `calc(${n1(y)} * var(--u))`,
  width: `calc(${n1(w)} * var(--u))`,
  height: `calc(${n1(h)} * var(--u))`,
});
/** The same picture on every screen: no Math.random. */
export function dice(seed: number) {
  let a = seed;
  return () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
}

/** Where a figure sits: its own 0,0 is between its feet. */
export interface Spot {
  x: number;
  y: number;
  s: number;
}
/** One part of a figure that moves as a whole, turning about `pin`. */
export function Part({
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
      style={
        {
          ...place(x + left * s, y + top * s, w * s, h * s),
          transformOrigin: `${n1(((pin[0] - left) / w) * 100)}% ${n1(((pin[1] - top) / h) * 100)}%`,
          "--at": `${-(x % 700) / 100}s`,
        } as CSSProperties
      }
    >
      {children}
    </svg>
  );
}

/** Small firs far off: where each stands and how tall it is. */
export const Wood = ({ trees }: { trees: readonly (readonly number[])[] }) => (
  <path
    className="sc-wood"
    d={trees
      .map(([x, y, h]) =>
        [0, 0.27, 0.52]
          .map((up, i) => {
            const w = h * (0.3 - i * 0.07);
            const foot = y - h * up;
            return `M${n1(x - w)} ${n1(foot)}L${x} ${n1(foot - h * 0.48)} ${n1(x + w)} ${n1(foot)}Q${x} ${n1(foot + h * 0.07)} ${n1(x - w)} ${n1(foot)}Z`;
          })
          .join(""),
      )
      .join("")}
  />
);

/** Snow with small firs far off, and the Christmas tree at each side. */
export const SnowField = ({ children }: { children?: ReactNode }) => (
  <>
    <svg
      className="sc-still"
      viewBox="0 700 1600 200"
      style={place(0, 700, 1600, 200)}
    >
      <path
        className="sc-hill-far"
        d="M-1700 830C-900 790-300 790 0 816 240 786 480 772 800 776 1120 772 1360 786 1600 812 2100 790 2700 800 3300 830V960H-1700Z"
      />
      <Wood
        trees={[
          [150, 824, 62],
          [196, 816, 88],
          [246, 808, 58],
          [318, 802, 76],
          [1278, 802, 78],
          [1342, 806, 56],
          [1398, 812, 92],
          [1452, 822, 60],
        ]}
      />
      <path
        className="sc-snow"
        d="M-1700 860C-900 850-200 862 60 860 300 850 520 826 800 824 1080 826 1300 850 1540 860 1900 862 2600 850 3300 860V960H-1700Z"
      />
    </svg>
    {/* a light on the snow, behind the trees */}
    {children}
    <Fir style={place(-94, 566, 214, 330)} />
    <Fir style={place(1480, 566, 214, 330)} flip />
    <svg
      className="sc-still"
      viewBox="0 840 1600 60"
      style={place(0, 840, 1600, 60)}
    >
      <path
        className="sc-drift"
        d="M-1700 886C-900 876-200 882 100 884 460 886 660 878 800 878S1100 886 1400 890C1900 886 2700 884 3300 890V960H-1700Z"
      />
    </svg>
  </>
);

const stars = (() => {
  const roll = dice(3301);
  return Array.from({ length: 80 }, () => ({
    x: n1(roll() * 1600),
    y: n1(12 + roll() ** 1.2 * 620),
    r: n1(0.7 + roll() * 1.1),
    o: n1(0.3 + roll() * 0.6),
  }));
})();
/** The first few fall in every theme; the rest only in the snow. */
const flakes = (() => {
  const roll = dice(811);
  return Array.from({ length: 40 }, (_, i) => ({
    className: i < 12 ? "" : "is-heavy",
    style: {
      left: `${n1(roll() * 100)}%`,
      "--s": n1(0.4 + roll() * 0.6),
      "--o": n1(0.3 + roll() * 0.4),
      "--duration": `${n1(15 + roll() * 10)}s`,
      "--delay": `${n1(-roll() * 25)}s`,
    } as CSSProperties,
  }));
})();

export const SlideScene = ({
  theme,
  shown,
  className,
  top,
  children,
}: {
  theme: SceneTheme;
  /** This is its page; on the others the scene fades out and rests. */
  shown: boolean;
  className: string;
  /** What keeps to the top of a taller screen, clear of the words. */
  top?: ReactNode;
  children: ReactNode;
}) => (
  <div
    className={`slide-scene ${className} sc-${theme} ${shown ? "is-shown" : ""}`}
    aria-hidden="true"
  >
    <div className="sc-sky" />
    <div className="sc-sky sc-sky-night" />
    <div className="sc-sky sc-sky-snow" />
    <div className="sc-picture">
      <svg
        className="sc-stars"
        viewBox="0 0 1600 700"
        style={place(0, 0, 1600, 700)}
      >
        {stars.map(({ x, y, r, o }, i) => (
          <circle key={i} cx={x} cy={y} r={r} opacity={o} />
        ))}
      </svg>
    </div>
    {top && <div className="sc-picture is-top">{top}</div>}
    <div className="sc-picture">{children}</div>
    <div className="sc-snowfall">
      {flakes.map(({ className, style }, i) => (
        <i key={i} className={className} style={style} />
      ))}
    </div>
  </div>
);
