import type { CSSProperties } from "react";

/* What the two waiting scenes share (WaitingGate.tsx, WaitingTree.tsx): the presents
   and the lanterns. Their light is in waiting-gate.css. */

export const n1 = (n: number) => Math.round(n * 10) / 10;
export const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** A present standing on `foot`. */
export function Present({
  foot,
  x,
  w,
  h,
  box,
  ribbon,
}: {
  foot: number;
  x: number;
  w: number;
  h: number;
  box: string;
  ribbon: string;
}) {
  const top = foot - h;
  const mid = x + w / 2;
  return (
    <g>
      <rect x={x} y={top} width={w} height={h} rx="1.5" fill={box} />
      <rect
        x={x}
        y={top}
        width={w}
        height={h}
        rx="1.5"
        fill="url(#gate-shade)"
      />
      <rect x={mid - 2.4} y={top} width="4.8" height={h} fill={ribbon} />
      <rect
        x={x - 2}
        y={top - 1}
        width={w + 4}
        height={h * 0.2}
        rx="1.5"
        fill={box}
      />
      <rect
        x={x - 2}
        y={top - 1}
        width={w + 4}
        height="1.4"
        fill="#fff3d0"
        opacity=".5"
      />
      <rect
        x={mid - 2.4}
        y={top - 1}
        width="4.8"
        height={h * 0.2}
        fill={ribbon}
      />
      <path
        d={`M${mid} ${top - 1}c-3-9-14-11-14-5s8 6 14 5c6 1 14 1 14-5s-11-4-14 5Z`}
        fill="none"
        stroke={ribbon}
        strokeWidth="2.6"
      />
    </g>
  );
}

/** The shading on a present, for the <defs> of the picture. */
export function PresentShade() {
  return (
    <linearGradient id="gate-shade" x2="0" y2="1">
      <stop stopColor="#140c08" stopOpacity=".05" />
      <stop offset="1" stopColor="#140c08" stopOpacity=".5" />
    </linearGradient>
  );
}

export type Lantern = { x: number; y: number; size: number; order: number };

/** The lantern, for the <defs> of the picture. */
export function LanternArt() {
  return (
    <>
      <radialGradient id="gate-glass" cx=".5" cy=".62" r=".6">
        <stop stopColor="#fffbe8" />
        <stop offset=".5" stopColor="#f3dfae" />
        <stop offset="1" stopColor="#b8985c" />
      </radialGradient>
      <symbol id="gate-lantern" viewBox="0 0 60 100" overflow="visible">
        <ellipse cx="30" cy="98" rx="30" ry="4" fill="#010605" opacity=".55" />
        <path
          d="M22 17a8 9 0 0 1 16 0"
          fill="none"
          stroke="#8d7447"
          strokeWidth="2.4"
        />
        <path d="M27 17h6l3 7h-12Z" fill="#7a6239" />
        <path d="M24 24h12l14 14H10Z" fill="#2a2418" />
        <path d="M24 24h5L18 38h-8Z" fill="#8d7447" opacity=".7" />
        <path d="M13 38h34l-3 50H16Z" fill="url(#gate-glass)" />
        <path d="M26 88V68q4-3 8 0v20Z" fill="#fdf6df" />
        <path d="M30 68c-5-5-3-10 0-16 3 6 5 11 0 16Z" fill="#fffdf4" />
        <path
          d="M13 38h34l-3 50H16ZM30 38v14M14.500 62h31"
          fill="none"
          stroke="#2a2418"
          strokeWidth="2.6"
        />
        <path d="M10 87h40l3 10H7Z" fill="#2a2418" />
        <path d="M10 87h40l.6 2H9.400Z" fill="#a58a56" />
      </symbol>
    </>
  );
}

export function Lanterns({ list }: { list: Lantern[] }) {
  return list.map((l) => (
    <use
      key={`${l.x}`}
      className={l.order ? undefined : "is-nearest"}
      href="#gate-lantern"
      x={l.x - 30 * l.size}
      y={l.y - 98 * l.size}
      width={60 * l.size}
      height={100 * l.size}
    />
  ));
}

/** Their light, which goes from one to the next by `order`. */
export function LanternLights({ list }: { list: Lantern[] }) {
  return list.map((l) => (
    <i
      key={`${l.x}`}
      className={l.order ? "gate-lamp" : "gate-lamp is-nearest"}
      style={vars({
        "--x": l.x,
        "--y": n1(l.y - 36 * l.size),
        "--s": l.size,
        "--order": l.order,
      })}
    />
  ));
}
