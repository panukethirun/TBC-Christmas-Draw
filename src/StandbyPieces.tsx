import type { ReactNode } from "react";

/* Pieces the standby scenes share: the hanging ornaments used by more than
   one of them, the way snow lies on an edge, and the lights a piece is seen in. */

/* Every ornament can carry snow, each in its own way: where it would settle
   on that shape, thicker on one side than the other. */
export type Snowy = { snow?: boolean };

/* A small gold ring at the top, where the thread is tied. */
export function Ring({ cx, cy = 4 }: { cx: number; cy?: number }) {
  return (
    <circle
      cx={cx}
      cy={cy}
      r="2.6"
      fill="none"
      stroke="#c9a24f"
      strokeWidth="2"
    />
  );
}

/* Snow lying along one slanted edge of a tree, from its tip (ax, ay) up
   towards (bx, by): a clean outer line, and lumps on the inner side where it
   sags between the needles. `cx` is the tree's middle, so the lumps fall
   inwards whichever side the edge is on. */
export function snowEdge(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  depth: number,
  lumps = 4,
) {
  const len = Math.hypot(bx - ax, by - ay);
  const dx = (bx - ax) / len;
  const dy = (by - ay) / len;
  let nx = -dy;
  let ny = dx;
  if (nx * (cx - ax) < 0) {
    nx = -nx;
    ny = -ny;
  }
  const r = (v: number) => Math.round(v * 10) / 10;
  const out = depth * 0.3;
  const at = (t: number, k: number) =>
    `${r(ax + dx * len * t + nx * k)} ${r(ay + dy * len * t + ny * k)}`;
  // Round over the tip, run up the outer edge, round off at the top end.
  let d =
    `M${at(0, depth)}` +
    ` Q${r(ax - dx * depth * 0.7 - nx * out)} ${r(ay - dy * depth * 0.7 - ny * out)} ${at(0, -out)}` +
    ` L${at(1, -out)}` +
    ` Q${r(bx + dx * depth * 0.5)} ${r(by + dy * depth * 0.5)} ${at(1, depth * 0.6)}`;
  // Back down the inner side in lumps.
  for (let i = lumps; i > 0; i--) {
    const t0 = i / lumps;
    const t1 = (i - 1) / lumps;
    d += ` Q${at((t0 + t1) / 2, depth * 1.55)} ${at(t1, depth)}`;
  }
  return `${d}Z`;
}

const n1 = (v: number) => Math.round(v * 10) / 10;

/** A little heap along a ledge, from x to x + w, standing on y. */
export const heap = (x: number, y: number, w: number, h: number) =>
  `M${x} ${y}Q${x} ${n1(y - h)} ${n1(x + w * 0.22)} ${n1(y - h)}Q${n1(x + w * 0.5)} ${n1(y - h * 1.35)} ${n1(x + w * 0.76)} ${n1(y - h * 0.9)}Q${x + w} ${n1(y - h * 0.9)} ${x + w} ${y}Z`;

/** Each piece of snow as a path of its own: drawn as one, pieces that overlap
    the other way round would cut holes in each other. */
export function SnowPieces({ d }: { d: string }) {
  return d
    .split("Z")
    .filter(Boolean)
    .map((piece, i) => <path key={i} className="sb-snow" d={`${piece}Z`} />);
}

/* A piece of the scene in each light it can be seen in, stacked: by day,
   after dark (dimmer, cooler, its own lights brighter), and the snow lying on
   it. Changing the time of day only fades the after-dark copy and the snow in
   or out, which the graphics card does on its own, instead of working the
   light out again on every part at every frame. */
export function Lit({
  children,
  snow = true,
}: {
  children: ReactNode;
  snow?: boolean;
}) {
  return (
    <div className="sb-lit">
      <div className="sb-day">{children}</div>
      <div className="sb-dark">{children}</div>
      {snow && <div className="sb-snowed">{children}</div>}
    </div>
  );
}
