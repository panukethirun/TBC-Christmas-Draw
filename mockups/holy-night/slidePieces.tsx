import type { CSSProperties, ReactNode } from "react";

/* What the scene behind the slides is made with (SlideBackdrop.tsx). The whole picture is
   1600 × 900, standing on the screen's foot, and every piece is drawn in the picture's own
   coordinates. A piece that moves is an svg of its own, no larger
   than it needs, so only that much is painted again. */

export const n1 = (n: number) => Math.round(n * 10) / 10;

export type Box = [x: number, y: number, w: number, h: number];

const u = (n: number) => `calc(${n1(n)} * var(--u))`;
export const place = ([x, y, w, h]: Box): CSSProperties => ({
  left: u(x),
  top: u(y),
  width: u(w),
  height: u(h),
});

/** One piece of the picture, turning about `pivot` if it moves. */
export function Piece({
  box,
  pivot,
  className = "",
  vars,
  children,
}: {
  box: Box;
  pivot?: [x: number, y: number];
  className?: string;
  vars?: Record<`--${string}`, string | number>;
  children: ReactNode;
}) {
  const [x, y, w, h] = box;
  return (
    <svg
      className={`bl-piece ${className}`}
      viewBox={box.join(" ")}
      style={
        {
          ...place(box),
          ...(pivot && {
            transformOrigin: `${n1(((pivot[0] - x) / w) * 100)}% ${n1(((pivot[1] - y) / h) * 100)}%`,
          }),
          ...vars,
        } as CSSProperties
      }
    >
      {children}
    </svg>
  );
}

/** Pieces drawn at one size and shown at another: `from` in their own coordinates comes to
    stand at `at` in the picture. */
export const Group = ({
  from,
  at,
  scale,
  children,
}: {
  from: [x: number, y: number];
  at: [x: number, y: number];
  scale: number;
  children: ReactNode;
}) => (
  <div
    className="bl-group"
    style={
      {
        left: `calc(${n1(at[0] - from[0] * scale)} * var(--unit))`,
        top: `calc(${n1(at[1] - from[1] * scale)} * var(--unit))`,
        "--u": `calc(${scale} * var(--unit))`,
      } as CSSProperties
    }
  >
    {children}
  </div>
);

/** A soft round light. */
export const Glow = ({
  box,
  className = "",
}: {
  box: Box;
  className?: string;
}) => <i className={`bl-glow ${className}`} style={place(box)} />;

/** A fleece: an ellipse with a scalloped edge. */
export function fleece(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  puffs: number,
  turn = 0,
) {
  const at = (i: number) => {
    const a = turn + (i / puffs) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  };
  const [x0, y0] = at(0);
  let d = `M${n1(x0)} ${n1(y0)}`;
  for (let i = 1; i <= puffs; i++) {
    const [ax, ay] = at(i - 1);
    const [bx, by] = at(i);
    const r = Math.hypot(bx - ax, by - ay) * 0.56;
    d += `A${n1(r)} ${n1(r)} 0 0 1 ${n1(bx)} ${n1(by)}`;
  }
  return `${d}Z`;
}
