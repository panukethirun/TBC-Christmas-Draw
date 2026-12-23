import type { ReactNode } from "react";

/* Pieces the standby scenes share: the hanging ornaments used by more than
   one of them, the way snow lies on an edge, and the lights a piece is seen in. */

/* Every ornament can carry snow, each in its own way: where it would settle
   on that shape, thicker on one side than the other. */
export type Snowy = { snow?: boolean };

export function Bell({ snow = false }: Snowy) {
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
      {snow && (
        <>
          <path
            className="sb-snow"
            d="M16.6 22.5C17.6 13.4 22.8 8.4 30 8.4 37.2 8.4 42.4 13.4 43.4 22Q41.4 24.2 39.6 21.6 37 23.6 34.4 21.2 31.4 24.4 28.4 22 25.4 24.6 22.4 21.4 20.6 23 20.2 27.6 18.6 28.2 18.2 24.2 17.4 24.8 16.6 22.5Z"
          />
          <path
            className="sb-snow"
            d="M8.6 50.4C10.4 48.6 14 48.4 18 48.8 21 48.6 23 49.4 23.4 50.6Q21.4 51.8 19.6 50.8 17.4 51.8 15 50.6 12.6 51.8 10.6 50.8 9.4 51.6 8.6 50.4Z"
          />
        </>
      )}
    </svg>
  );
}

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

/* The star that stands over the stable, hung as a gold ornament. */
export function StarOrnament({ snow = false }: Snowy) {
  const points = Array.from({ length: 10 }, (_, k) => {
    const a = ((k * 36 - 90) * Math.PI) / 180;
    const r = k % 2 ? 11.5 : 27;
    return `${(30 + Math.cos(a) * r).toFixed(2)} ${(34 + Math.sin(a) * r).toFixed(2)}`;
  });
  return (
    <svg viewBox="0 0 60 62">
      <defs>
        <linearGradient id="sb-star-g" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fbe3a0" />
          <stop offset=".5" stopColor="#f3cf73" />
          <stop offset="1" stopColor="#c9a24f" />
        </linearGradient>
      </defs>
      <Ring cx={30} cy={3.5} />
      <path d={`M${points.join("L")}Z`} fill="url(#sb-star-g)" />
      {/* one lit half on each point, like folded gold foil */}
      <path
        d={points
          .filter((_, k) => k % 2 === 0)
          .map((p) => `M30 34L${p}`)
          .join("")}
        stroke="#b88f3e"
        strokeWidth="1"
        strokeOpacity=".6"
      />
      <circle cx="30" cy="34" r="3" fill="#fff6d8" />
      {snow && (
        <>
          <path
            className="sb-snow"
            d="M4.6 25.4C8 22.2 14 21.6 18.6 22.2 21 22.4 22.8 23.4 23.4 24.8 21.6 26.6 19.6 25.6 17.6 27.2 15 25.8 12.6 27.4 10.2 26 7.8 27.2 6 26.2 4.6 25.4Z"
          />
          <path
            className="sb-snow"
            d="M38.6 24.4Q45 22.6 53.6 24.6 52.4 25.8 50.4 25.4 48 26.4 45.6 25.6 43 26.4 40.6 25.6 39.4 26 38.6 24.4Z"
          />
        </>
      )}
    </svg>
  );
}

/* A lantern with a candle burning, the same warm light as the manger's. */
export function LanternOrnament({ snow = false }: Snowy) {
  return (
    <svg viewBox="0 0 44 76">
      <defs>
        <radialGradient id="sb-lantern-glow" cx=".5" cy=".6" r=".65">
          <stop offset="0" stopColor="#ffe4a0" />
          <stop offset=".6" stopColor="#e8a24a" stopOpacity=".7" />
          <stop offset="1" stopColor="#7a4f2a" stopOpacity=".5" />
        </radialGradient>
      </defs>
      <Ring cx={22} cy={4} />
      <path d="M22 6.5v4" stroke="#c9a24f" strokeWidth="1.6" />
      <path d="M7 23 22 10 37 23Z" fill="#c9a24f" />
      <rect x="9" y="22" width="26" height="3" fill="#b88f3e" />
      <rect
        className="sb-lantern-light"
        x="11"
        y="25"
        width="22"
        height="33"
        fill="url(#sb-lantern-glow)"
      />
      <rect x="19" y="44" width="6" height="12" rx="1" fill="#fbf3dc" />
      <path
        className="sb-lantern-flame"
        d="M22 34C25 38 26 41 22 44 18 41 19 38 22 34Z"
        fill="#fff6d8"
      />
      <g fill="#c9a24f">
        <rect x="9" y="25" width="2.5" height="33" />
        <rect x="32.5" y="25" width="2.5" height="33" />
        <rect x="20.8" y="25" width="2.4" height="8" opacity=".9" />
      </g>
      <path d="M7 58H37L33 66H11Z" fill="#c9a24f" />
      <circle cx="22" cy="70" r="3.4" fill="#b88f3e" />
      {snow && (
        <>
          <path
            className="sb-snow"
            d="M5.2 23.6Q5.6 20.8 8.8 20L20.8 9.6Q22 8.6 23.2 9.6L35.2 20Q38.4 20.8 38.8 23.6 37 25.2 35.4 24.2 33.4 25.8 31.4 24.2 29.4 25.6 27.4 24.4 25.2 26.2 22.6 24.4 20 25.8 17.6 24.2 15 25.6 13 24.2 11 25.8 9 24.4 7 25.4 5.2 23.6Z"
          />
          <path
            className="sb-snow"
            d="M31.6 24.8 32.5 29.4 33.4 24.8ZM35.2 24.2 35.8 27.2 36.5 24.2Z"
          />
        </>
      )}
    </svg>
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
