import type { CSSProperties, ReactNode } from "react";
import "./standby-redrawn.css";
import { Baby, Halo, Joseph, Manger, Mary } from "./StandbyManger";
import { heap, Ring, snowEdge, SnowPieces } from "./StandbyPieces";
import type { Snowy } from "./StandbyPieces";

/* The first standby scene drawn again: every piece keeps the place, the size
   and the picture box it has there (see StableScene in Standby), and only the
   drawing is new, with folds, shine and pattern. The parts that give light or
   move carry the first scene's class names, so they are lit and move alike. */

const n1 = (v: number) => Math.round(v * 10) / 10;
type Point = readonly [number, number];

/** Snow lying along the top of something: `top` follows it from left to
    right; the snow stands a little over it and sags in lumps below. */
function lay(top: readonly Point[], deep: number) {
  const up = deep * 0.45;
  const first = top[0]!;
  const last = top[top.length - 1]!;
  let d = `M${n1(first[0])} ${n1(first[1])}`;
  for (let i = 1; i < top.length; i++) {
    const [x, y] = top[i]!;
    const [px, py] = top[i - 1]!;
    const end = i === top.length - 1;
    d += `Q${n1(px)} ${n1(py - (i === 1 ? up * 0.8 : up))} ${n1((px + x) / 2)} ${n1((py + y) / 2 - up)}`;
    if (end) d += `Q${n1(x)} ${n1(y - up)} ${n1(last[0])} ${n1(last[1])}`;
  }
  for (let i = top.length - 1; i > 0; i--) {
    const [x, y] = top[i]!;
    const [nx, ny] = top[i - 1]!;
    const sag = deep * (1.15 + ((i * 5) % 3) * 0.35);
    d += `Q${n1((x + nx) / 2)} ${n1((y + ny) / 2 + sag)} ${n1(nx)} ${n1(ny + (i === 1 ? 0 : deep * 0.55))}`;
  }
  return `${d}Z`;
}
/** Points round an arc, for snow on something round. */
const round = (cx: number, cy: number, r: number, from: number, to: number) =>
  Array.from({ length: 7 }, (_, i): Point => {
    const a = ((from + ((to - from) * i) / 6) * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });

/** A ribbon bow tied at (x, y). */
function Bow({
  x,
  y,
  s = 1,
  color,
  shade,
  tails = true,
}: {
  x: number;
  y: number;
  s?: number;
  color: string;
  shade: string;
  tails?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {tails && (
        <path
          d="M-1 0-7 13-3.5 11.5-1 14 1.5 1ZM1 0 7 13 3.5 11.5 1 14-1.5 1Z"
          fill={shade}
        />
      )}
      <path
        d="M0 0C-5-8-14-9-14-2-14 5-5 5 0 0ZM0 0C5-8 14-9 14-2 14 5 5 5 0 0Z"
        fill={color}
      />
      <path
        d="M0 0C-4-4-9-5-10-2-9.5 1.5-4 2 0 0ZM0 0C4-4 9-5 10-2 9.5 1.5 4 2 0 0Z"
        fill={shade}
      />
      <rect x="-2.6" y="-3" width="5.2" height="5.8" rx="2" fill={color} />
    </g>
  );
}

function Holly({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M0 0C-2-3-4-2-5-4-6.5-2.5-8.5-4-9.5-2-11.5-2-12 .5-13.5 1-11 2-11 3.5-9 3.5-7.5 5-6 3.5-4.5 4-3 3-1.5 2.5 0 0Z"
        fill="#3b8059"
      />
      <path
        d="M0 0C2-3 4-2 5-4 6.5-2.5 8.5-4 9.5-2 11.5-2 12 .5 13.5 1 11 2 11 3.5 9 3.5 7.5 5 6 3.5 4.5 4 3 3 1.5 2.5 0 0Z"
        fill="#2b6446"
      />
      <path d="M-1 .5-11 1M1 .5 11 1" stroke="#7fb893" strokeWidth=".7" />
      <g fill="#c8505f">
        <circle cx="-1.8" cy="1" r="2.2" />
        <circle cx="1.9" cy="1.3" r="2.2" />
        <circle cy="-1.7" r="2.2" />
      </g>
      <g fill="#f3b6bb">
        <circle cx="-2.4" cy=".4" r=".6" />
        <circle cx="1.3" cy=".7" r=".6" />
        <circle cx="-.6" cy="-2.3" r=".6" />
      </g>
    </g>
  );
}

const starPoints = (cx: number, cy: number, R: number, r: number) =>
  Array.from({ length: 10 }, (_, k): Point => {
    const a = ((k * 36 - 90) * Math.PI) / 180;
    const d = k % 2 ? r : R;
    return [n1(cx + Math.cos(a) * d), n1(cy + Math.sin(a) * d)];
  });

/** A five-pointed star folded from gold foil: each point has a lit side and a
    shaded one. */
function FoilStar({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const p = starPoints(cx, cy, r, r * 0.45);
  return (
    <>
      {p.map(([x, y], k) => {
        const [nx, ny] = p[(k + 1) % 10]!;
        return (
          <path
            key={k}
            d={`M${cx} ${cy}L${x} ${y}L${nx} ${ny}Z`}
            fill={
              k % 2
                ? k > 2 && k < 7
                  ? "#fbe3a0"
                  : "#fff0c2"
                : k > 2 && k < 7
                  ? "#c3923a"
                  : "#e2b452"
            }
          />
        );
      })}
    </>
  );
}

/* ----- the ornaments, in the same picture boxes as the first ones ----- */

function Bell({ snow = false }: Snowy) {
  return (
    <svg viewBox="0 0 60 66">
      <defs>
        <linearGradient id="s3-bell" x1="0" x2="1">
          <stop offset="0" stopColor="#cdb684" />
          <stop offset=".34" stopColor="#fffaea" />
          <stop offset=".62" stopColor="#f0e0b8" />
          <stop offset="1" stopColor="#b3995f" />
        </linearGradient>
        <linearGradient id="s3-gold" x1="0" x2="1">
          <stop offset="0" stopColor="#b88a34" />
          <stop offset=".35" stopColor="#fbe3a0" />
          <stop offset=".65" stopColor="#e2b452" />
          <stop offset="1" stopColor="#a07428" />
        </linearGradient>
      </defs>
      <Ring cx={30} cy={4} />
      <circle cx="30" cy="59.5" r="5" fill="#c9912f" />
      <circle cx="28.5" cy="58" r="1.5" fill="#fbe3a0" />
      <path
        d="M30 10C19.5 10 17.8 21 17 32 16.3 42 12.5 47 7 52H53C47.5 47 43.7 42 43 32 42.2 21 40.5 10 30 10Z"
        fill="url(#s3-bell)"
      />
      <path
        d="M16.6 35.500Q30 39.5 43.4 35.500L44.3 41Q30 45.5 15.7 41Z"
        fill="#a83a50"
      />
      <path
        d="M20 39.300l1.5 1.300M25 40.200l1.5 1.300M30 40.500V42M35 41.500l1.5-1.300M40 40.600l1.2-1.3"
        stroke="#f3cf73"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M5 50.500Q30 55.5 55 50.500L56.5 55Q30 60.5 3.5 55Z"
        fill="url(#s3-gold)"
      />
      <path
        d="M23 15C21 21 21.5 28 20.5 33"
        fill="none"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity=".8"
      />
      <Bow x={30} y={11} s={0.85} color="#b8424f" shade="#7e2a3c" />
      {snow && (
        <SnowPieces
          d={
            lay(
              [
                [16.8, 27],
                [18.5, 18],
                [23, 11.5],
                [30, 9],
                [37, 11.5],
                [41.5, 18],
                [43, 25],
              ],
              4,
            ) +
            lay(
              [
                [4, 52],
                [9, 50.5],
                [14, 51],
              ],
              2.6,
            ) +
            lay(
              [
                [42, 51.5],
                [48, 50.5],
                [55, 52],
              ],
              2.6,
            )
          }
        />
      )}
    </svg>
  );
}

function SnowBauble({ snow = false }: Snowy) {
  return (
    <svg viewBox="0 0 60 66">
      <defs>
        <radialGradient id="s3-ball" cx=".34" cy=".28" r=".85">
          <stop offset="0" stopColor="#ef8f98" />
          <stop offset=".3" stopColor="#c24a5d" />
          <stop offset=".7" stopColor="#8f2c42" />
          <stop offset="1" stopColor="#4e1222" />
        </radialGradient>
      </defs>
      <Ring cx={30} cy={3} />
      <circle cx="30" cy="38" r="26" fill="url(#s3-ball)" />
      <path
        d="M7.2 25.500Q30 34 52.8 25.500M7.2 50.500Q30 59 52.8 50.5"
        fill="none"
        stroke="#e2b452"
        strokeWidth="2"
      />
      <path
        d="M9.5 21.500Q30 29.5 50.5 21.500M9.5 54.500Q30 62.5 50.5 54.5"
        fill="none"
        stroke="#f3cf73"
        strokeWidth="1.6"
        strokeDasharray="0 3.6"
        strokeLinecap="round"
      />
      <g stroke="#fff6df" strokeWidth="1.9" strokeLinecap="round" fill="none">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <path
            key={a}
            d="M30 42V31.500M30 35.500l-2.8-2.600M30 35.500l2.8-2.600M30 38.800l-2-1.800M30 38.800l2-1.8"
            transform={`rotate(${a} 30 42)`}
          />
        ))}
      </g>
      <path
        d="M10.5 33C11.5 24 17 17.5 24 15.2"
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
        opacity=".45"
      />
      <path
        d="M46 55C50 51 52.5 46 53 41"
        fill="none"
        stroke="#f0a0a8"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity=".5"
      />
      <path d="M23 7H37V12.500Q30 15 23 12.500Z" fill="#d9a94a" />
      <path
        d="M26 7V13.500M30 7V14M34 7V13.5"
        stroke="#a07428"
        strokeWidth="1.1"
      />
      <path d="M22 6H38V8H22Z" fill="#fbe3a0" />
      {snow && <SnowPieces d={lay(round(30, 38, 26, -152, -30), 5.5)} />}
    </svg>
  );
}

/* The cane's stripes run slantwise round it, so each is worked out along the
   stick: up the long side, over the crook and down the short one. */
const caneAt = (s: number): { p: Point; n: Point } => {
  if (s < 48) return { p: [33, 72 - s], n: [1, 0] };
  const arc = Math.PI * 11;
  if (s < 48 + arc) {
    const a = (s - 48) / 11;
    return {
      p: [22 + Math.cos(a) * 11, 24 - Math.sin(a) * 11],
      n: [Math.cos(a), -Math.sin(a)],
    };
  }
  return { p: [11, 24 + (s - 48 - arc)], n: [-1, 0] };
};
const caneStripes = (() => {
  let d = "";
  const side = (s: number, k: number) => {
    const { p, n } = caneAt(s);
    return `${n1(p[0] + n[0] * k)} ${n1(p[1] + n[1] * k)}`;
  };
  for (let s = 1; s < 82; s += 9.2)
    d += `M${side(s, 5)}L${side(s + 2.3, 5)}L${side(s + 4.6, 5)}L${side(s + 8, -5)}L${side(s + 5.7, -5)}L${side(s + 3.4, -5)}Z`;
  return d;
})();

function CandyCane({ snow = false }: Snowy) {
  const cane = "M33 72V24A11 11 0 0 0 11 24V31";
  return (
    <svg viewBox="0 0 44 76">
      <Ring cx={22} cy={4} />
      <path d="M22 6.600V9" stroke="#c9a24f" strokeWidth="1.6" />
      <path
        d={cane}
        fill="none"
        stroke="#d8c7a0"
        strokeWidth="10.4"
        strokeLinecap="round"
      />
      <path
        d={cane}
        fill="none"
        stroke="#fffaea"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path d={caneStripes} fill="#b23b50" />
      <path
        d="M36 70V24A14 14 0 0 0 13 13.5"
        fill="none"
        stroke="#5a1626"
        strokeWidth="2.2"
        opacity=".18"
      />
      <path
        d="M30.5 70V25A8.5 8.5 0 0 0 14 22"
        fill="none"
        stroke="#fff"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity=".6"
      />
      <Bow x={33} y={44} s={0.82} color="#3b8059" shade="#245a3b" />
      <circle cx="33" cy="47" r="3" fill="#e2b452" />
      <path
        d="M30.5 47.600H35.500M33 47.600V49.6"
        stroke="#8a6220"
        strokeWidth=".9"
      />
      {snow && (
        <SnowPieces
          d={
            lay(round(22, 24, 16, -168, -22), 4) +
            lay(
              [
                [22, 41],
                [26, 38.5],
                [31, 41],
              ],
              2.2,
            )
          }
        />
      )}
    </svg>
  );
}

function SantaHat({ snow = false }: Snowy) {
  const fluff = [9, 14.5, 20, 25.5, 31, 36.5, 42, 47.5, 51.5];
  return (
    <svg viewBox="0 0 60 58">
      <defs>
        <linearGradient id="s3-hat" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#d9606f" />
          <stop offset=".45" stopColor="#b03c52" />
          <stop offset="1" stopColor="#651b2f" />
        </linearGradient>
      </defs>
      <Ring cx={31} cy={3.5} />
      <path
        d="M10 46C12 30 18 13 30 8.5 40 5 49 13 51 27 47 21 43 19 39 21 41 29 45 38 50 46Z"
        fill="url(#s3-hat)"
      />
      <path
        d="M39 21C37 27 38 38 40 46H50C45 38 41 29 39 21Z"
        fill="#651b2f"
        opacity=".55"
      />
      <path
        d="M30 10C24 20 22 33 22 45M34 12C31 22 31 34 33 45M39 21C38 16 35 12 31 10"
        fill="none"
        stroke="#651b2f"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity=".6"
      />
      <path
        d="M18 27C20 20 23 15 27 12"
        fill="none"
        stroke="#f3a3aa"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".6"
      />
      <g fill="#dccfae">
        <rect x="6" y="44" width="48" height="11.5" rx="5.7" />
        {fluff.map((x) => (
          <circle key={x} cx={x} cy="53" r="3.2" />
        ))}
      </g>
      <g fill="#fffaea">
        <rect x="6" y="42.5" width="48" height="10.5" rx="5.2" />
        {fluff.map((x, i) => (
          <circle key={x} cx={x} cy={i % 2 ? 43.5 : 51} r="3.3" />
        ))}
      </g>
      <path
        d="M13 47q2 1.5 4 0M24 49.500q2 1.5 4 0M35 47q2 1.5 4 0M44 49.500q2 1.5 4 0"
        fill="none"
        stroke="#dccfae"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <g fill="#dccfae">
        <circle cx="51" cy="30" r="6.6" />
      </g>
      <g fill="#fffaea">
        <circle cx="50" cy="28.5" r="5.6" />
        <circle cx="46" cy="27" r="2.8" />
        <circle cx="54.5" cy="28" r="2.8" />
        <circle cx="49" cy="33" r="2.8" />
        <circle cx="51.5" cy="24" r="2.8" />
      </g>
      <Holly x={19} y={46} s={0.78} />
      {snow && (
        <SnowPieces
          d={lay(
            [
              [19, 19],
              [23, 13],
              [28, 9.2],
              [34, 7.6],
              [40, 9],
              [45, 12.5],
              [48.5, 18],
            ],
            4,
          )}
        />
      )}
    </svg>
  );
}

function StarOrnament({ snow = false }: Snowy) {
  return (
    <svg viewBox="0 0 60 62">
      <Ring cx={30} cy={3.5} />
      <FoilStar cx={30} cy={34} r={27} />
      <circle cx="30" cy="34" r="5.2" fill="#c9912f" />
      <circle cx="30" cy="34" r="3.9" fill="#b03c52" />
      <circle cx="28.8" cy="32.6" r="1.2" fill="#f3b6bb" />
      {snow && (
        <SnowPieces
          d={
            lay(
              [
                [5, 26],
                [9, 25],
                [14, 24.7],
                [19, 24.5],
                [23.5, 24],
              ],
              3.4,
            ) +
            lay(
              [
                [36.5, 24],
                [42, 24.5],
                [48, 24.8],
                [55, 26],
              ],
              3,
            )
          }
        />
      )}
    </svg>
  );
}

function Reindeer({ snow = false }: Snowy) {
  const antler =
    "M25 25C22 19 17 16 13 10 11.5 7.5 11.5 5 12.5 2.500M16.5 14C13 14.5 10 13.5 8 11M20 18.500C16.5 19.5 13 19 11 17";
  return (
    <svg viewBox="0 0 60 72">
      <Ring cx={30} cy={3.5} />
      <path d="M30 6V22" stroke="#c9a24f" strokeWidth="1.4" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g stroke="#9a7433" strokeWidth="3.6">
          <path d={antler} />
          <path d={antler} transform="matrix(-1 0 0 1 60 0)" />
        </g>
        <g stroke="#e2b95c" strokeWidth="2">
          <path d={antler} />
          <path d={antler} transform="matrix(-1 0 0 1 60 0)" />
        </g>
      </g>
      {[-1, 1].map((side) => (
        <g
          key={side}
          transform={side < 0 ? undefined : "matrix(-1 0 0 1 60 0)"}
        >
          <path d="M21 32C15 26 8 26 6 29 8 34 15 36 21 35Z" fill="#7b4e2a" />
          <path
            d="M19 32.500C15 29 11 28.5 9 29.7 11 32.5 15 33.7 19 33.500Z"
            fill="#e0b48c"
          />
        </g>
      ))}
      <path
        d="M30 21C41 21 45 30 44 40 43 51 39 62 30 63 21 62 17 51 16 40 15 30 19 21 30 21Z"
        fill="#a06b3e"
      />
      <path
        d="M30 21C41 21 45 30 44 40 43 51 39 62 30 63 35 52 36 34 30 21Z"
        fill="#865530"
        opacity=".55"
      />
      <path
        d="M24 23Q26 29 29 24.5 30 31 32.5 24.5 35 28.5 36 23 30 19 24 23Z"
        fill="#c78f5a"
      />
      <ellipse cx="30" cy="53.5" rx="11" ry="9" fill="#e6c49c" />
      <g fill="#fffaea">
        <ellipse cx="23.5" cy="38" rx="3.8" ry="4.6" />
        <ellipse cx="36.5" cy="38" rx="3.8" ry="4.6" />
      </g>
      <g fill="#24140b">
        <ellipse cx="24.2" cy="38.7" rx="2.7" ry="3.5" />
        <ellipse cx="35.8" cy="38.7" rx="2.7" ry="3.5" />
      </g>
      <g fill="#fff">
        <circle cx="25.2" cy="37.2" r="1" />
        <circle cx="36.8" cy="37.2" r="1" />
      </g>
      <path
        d="M20 32.500Q23 30.5 26 32M34 32Q37 30.5 40 32.5"
        fill="none"
        stroke="#6b4323"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <g fill="#d9707c" opacity=".45">
        <circle cx="20.5" cy="46" r="2.6" />
        <circle cx="39.5" cy="46" r="2.6" />
      </g>
      <circle className="sb-deer-nose" cx="30" cy="49.5" r="5" fill="#cf4a5c" />
      <circle cx="28.3" cy="47.8" r="1.5" fill="#fff" opacity=".7" />
      <path
        d="M30 54.500V56.500M25.5 56.500Q27.7 59.5 30 57 32.3 59.5 34.5 56.5"
        fill="none"
        stroke="#6b4323"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M17.5 60Q30 67 42.5 60L43.5 65Q30 72.5 16.5 65Z"
        fill="#3b8059"
      />
      <path
        d="M21 62.300l-.8 4.800M27 64l-.3 5M33 64l.3 5M39 62.300l.8 4.8"
        stroke="#f3dfae"
        strokeWidth="1.8"
      />
      <circle cx="30" cy="68.5" r="3.2" fill="#e2b452" />
      <path d="M27.5 69H32.5" stroke="#8a6220" strokeWidth=".9" />
      {snow && (
        <SnowPieces
          d={
            lay(
              [
                [19, 27],
                [22, 23],
                [26, 21],
                [30, 20.5],
                [34, 21],
                [38, 23],
                [41, 27],
              ],
              3,
            ) +
            lay(
              [
                [7, 10.5],
                [11, 9],
                [15, 12.5],
              ],
              2,
            ) +
            lay(
              [
                [45, 12.5],
                [49, 9],
                [53, 10.5],
              ],
              2,
            ) +
            lay(
              [
                [6, 29],
                [10, 26.7],
                [15, 28],
              ],
              1.8,
            ) +
            lay(
              [
                [45, 28],
                [50, 26.7],
                [54, 29],
              ],
              1.8,
            )
          }
        />
      )}
    </svg>
  );
}

function SleighOrnament({ snow = false }: Snowy) {
  return (
    <svg viewBox="0 0 72 50">
      <defs>
        <linearGradient id="s3-sleigh" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#d0566a" />
          <stop offset=".5" stopColor="#a83a50" />
          <stop offset="1" stopColor="#651b2f" />
        </linearGradient>
      </defs>
      <Ring cx={36} cy={3.5} />
      <path
        d="M36 6L13 14M36 6L61 15"
        fill="none"
        stroke="#c9a24f"
        strokeWidth="1.1"
      />
      {/* what it carries */}
      <g transform="rotate(-7 28 16)">
        <rect x="22" y="9" width="12" height="14" fill="#3b8059" />
        <path
          d="M26.7 9H29.300V23H26.700ZM22 14H34V16.400H22Z"
          fill="#f3cf73"
        />
      </g>
      <rect x="34" y="12.5" width="11" height="11" fill="#fbf3dc" />
      <path
        d="M38.4 12.500H40.600V23H38.400ZM34 16.500H45V18.500H34Z"
        fill="#a83a50"
      />
      <Bow
        x={28}
        y={8.5}
        s={0.4}
        color="#fbe3a0"
        shade="#d9a94a"
        tails={false}
      />
      <Bow
        x={39.5}
        y={12}
        s={0.38}
        color="#c8505f"
        shade="#7e2a3c"
        tails={false}
      />
      {/* the body, its trim and scrollwork */}
      <path
        d="M7 18C7 11 14 9 18.5 13.5 20.5 16 20 20 23 21.500H49C54 21.5 55 15.5 59 13.5 66 11 70 18 65 22.5 61 28 57 37 46 37H18C11 37 7 30 7 18Z"
        fill="url(#s3-sleigh)"
      />
      <path
        d="M8 17.500C8.5 11.5 14 10.5 17.7 14.3 19.5 16.5 19.5 21 23 22.700H49.500C54.5 22 56 16.5 59.5 14.7 64.5 12.7 68 17.5 64.5 21.5"
        fill="none"
        stroke="#fbe3a0"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M34 31C30 25.5 24 26 24 29.5 24 32.5 28.5 32.5 28.3 29.700M34 31C38 25.5 44 26 44 29.5 44 32.5 39.5 32.5 39.7 29.700M24 29C20 25 15.5 25 14 28M44 29C48 25.5 52 26 53.5 28.5"
        fill="none"
        stroke="#f3cf73"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="34" cy="27" r="1.5" fill="#fbe3a0" />
      <path d="M13 34.500H51" stroke="#e2b452" strokeWidth="1.5" />
      <g fill="none" strokeLinecap="round">
        <path
          d="M18 37V42M31 37V42M44 37V42"
          stroke="#a07428"
          strokeWidth="2.2"
        />
        <path
          d="M6 37.500C1.5 37.5 1.5 43.5 6 43.500H56C64 43.5 69 38 66.5 32.5 65 30 61.5 32 63 34.5"
          stroke="#a07428"
          strokeWidth="3.2"
        />
        <path
          d="M6 37.200C2 37.2 2 42.8 6 42.800H56C63.5 42.8 68 37.5 66 32.8"
          stroke="#fbe3a0"
          strokeWidth="1.3"
        />
      </g>
      {snow && (
        <SnowPieces
          d={
            lay(
              [
                [20.5, 11],
                [25, 9],
                [30, 8.2],
                [34, 8.5],
              ],
              2.8,
            ) +
            lay(
              [
                [34, 12.5],
                [39.5, 11.5],
                [45.5, 12.7],
              ],
              2.6,
            ) +
            lay(
              [
                [6.5, 16],
                [9, 11.5],
                [13.5, 10],
                [18.5, 13],
              ],
              2.4,
            ) +
            lay(
              [
                [56.5, 15.5],
                [61, 12.3],
                [66, 13.5],
                [67.5, 17],
              ],
              2.2,
            )
          }
        />
      )}
    </svg>
  );
}

function PresentOrnament({ snow = false }: Snowy) {
  return (
    <svg viewBox="0 0 50 58">
      <Ring cx={25} cy={3.5} />
      <path d="M25 6v8" stroke="#c9a24f" strokeWidth="1.6" />
      <rect x="6" y="23" width="38" height="33" rx="1" fill="#b03c52" />
      <path d="M31 23H43Q44 23 44 24V55Q44 56 43 56H31Z" fill="#8f2c42" />
      <g fill="#f3dfae" opacity=".75">
        {[
          [11, 32],
          [17, 38],
          [11, 46],
          [17, 52],
          [34, 32],
          [40, 38],
          [34, 46],
          [40, 52],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.3" />
        ))}
      </g>
      <path d="M6 23H44V27H6Z" fill="#651b2f" opacity=".55" />
      <rect x="3" y="15.5" width="44" height="9.5" rx="1.2" fill="#cf5265" />
      <path
        d="M31 15.500H46Q47 15.5 47 16.500V24Q47 25 46 25H31Z"
        fill="#b03c52"
      />
      <path d="M21.5 15.500H28.500V56H21.500Z" fill="#f3cf73" />
      <path d="M26 15.500H28.500V56H26Z" fill="#c9912f" opacity=".7" />
      <Bow x={25} y={15} s={1.05} color="#fbe3a0" shade="#d9a94a" />
      {snow && (
        <SnowPieces
          d={
            lay(
              [
                [2.5, 18],
                [6, 15.5],
                [11, 15.3],
                [16, 15.5],
                [20, 16.5],
              ],
              3,
            ) +
            lay(
              [
                [31, 16.5],
                [36, 15.5],
                [42, 15.3],
                [47.5, 18],
              ],
              3,
            ) +
            lay(
              [
                [12, 9.5],
                [16, 7.6],
                [21, 9.5],
              ],
              2,
            ) +
            lay(
              [
                [29, 9.5],
                [34, 7.6],
                [38, 9.5],
              ],
              2,
            )
          }
        />
      )}
    </svg>
  );
}

function Gingerbread({ snow = false }: Snowy) {
  return (
    <svg viewBox="0 0 56 66">
      <Ring cx={28} cy={3.5} />
      {[
        ["#8a4f28", 0],
        ["#bd7742", -0.8],
      ].map(([c, dy]) => (
        <g key={c} transform={`translate(0 ${dy})`}>
          <g stroke={c as string} strokeLinecap="round">
            <path d="M10.5 30H45.5" strokeWidth="11" />
            <path d="M28 38 18 57.500M28 38 38 57.5" strokeWidth="12" />
          </g>
          <ellipse cx="28" cy="37" rx="11.5" ry="13" fill={c as string} />
          <circle cx="28" cy="16.5" r="11" fill={c as string} />
        </g>
      ))}
      <g
        fill="none"
        stroke="#fffaea"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M10 25.500l1.8 1.8-1.8 1.8 1.8 1.8-1.8 1.800M46 25.500l-1.8 1.8 1.8 1.8-1.8 1.8 1.8 1.8" />
        <path d="M12.8 54.500l2.2 1.7 2-1.6 2.2 1.7 2-1.400M34.8 55l2.2 1.5 2-1.7 2.2 1.7 2-1.7" />
        <path d="M19.5 11.500Q21 7.5 24 9.5 26 5.5 29 8.5 32.5 6 34 9.7 37 9 36.7 12" />
        <path d="M23.5 20Q28 24 32.5 20" />
      </g>
      <g fill="#fffaea">
        <circle cx="24" cy="15.3" r="2.3" />
        <circle cx="32" cy="15.3" r="2.3" />
      </g>
      <g fill="#3a2414">
        <circle cx="24.3" cy="15.6" r="1.4" />
        <circle cx="32.3" cy="15.6" r="1.4" />
      </g>
      <g fill="#d9707c" opacity=".6">
        <circle cx="20.7" cy="19" r="1.7" />
        <circle cx="35.3" cy="19" r="1.7" />
      </g>
      <path
        d="M19 25.500Q28 30 37 25.500L37.5 29.500Q28 34 18.5 29.500ZM31.5 30L36 29.5 37 40H32.500Z"
        fill="#b03c52"
      />
      <path
        d="M23 27.700l-.4 3.800M28 28.500V32.500M33 27.700l.4 3.800M32 34.500H36.500M32.3 37.500H36.8"
        stroke="#fbf3dc"
        strokeWidth="1.3"
      />
      {[
        [37, "#3b8059"],
        [42.5, "#f3cf73"],
        [48, "#b03c52"],
      ].map(([y, c]) => (
        <g key={y}>
          <circle cx="26.5" cy={y} r="2.1" fill={c as string} />
          <circle
            cx="25.9"
            cy={(y as number) - 0.7}
            r=".6"
            fill="#fff"
            opacity=".7"
          />
        </g>
      ))}
      {snow && (
        <SnowPieces
          d={
            lay(round(28, 16, 11, -165, -18), 3.4) +
            lay(
              [
                [5, 28.5],
                [7.5, 24.5],
                [12, 23.7],
                [17, 24.5],
              ],
              2.3,
            ) +
            lay(
              [
                [39, 24.5],
                [44, 23.7],
                [48.5, 24.5],
                [51, 28.5],
              ],
              2.3,
            )
          }
        />
      )}
    </svg>
  );
}

function CrownOrnament({ snow = false }: Snowy) {
  const gem = (x: number, y: number, r: number, c: string, light: string) => (
    <g key={`${x}-${y}`}>
      <circle cx={x} cy={y} r={r + 1.2} fill="#8a6220" />
      <circle cx={x} cy={y} r={r} fill={c} />
      <circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.32} fill={light} />
    </g>
  );
  return (
    <svg viewBox="0 0 56 50">
      <defs>
        <linearGradient id="s3-crown" x1="0" x2="1">
          <stop offset="0" stopColor="#b88a34" />
          <stop offset=".3" stopColor="#fbe3a0" />
          <stop offset=".6" stopColor="#e2b452" />
          <stop offset="1" stopColor="#9a7026" />
        </linearGradient>
      </defs>
      <Ring cx={28} cy={3} />
      <path d="M8 36Q9 20 28 18 47 20 48 36Z" fill="#7e2a3c" />
      <path
        d="M18 35Q20 24 28 19 36 24 38 35"
        fill="none"
        stroke="#5a1626"
        strokeWidth="1.3"
      />
      <path
        d="M6 45 3.5 17Q10 25 16.5 29 23 22 28 10.5 33 22 39.5 29 46 25 52.5 17L50 45Q28 50 6 45Z"
        fill="url(#s3-crown)"
      />
      <path
        d="M8 34.5 6.5 22.500Q12 28.5 17 32 23.5 26 28 16.5 32.5 26 39 32 44 28.5 49.5 22.500L48 34.5"
        fill="none"
        stroke="#a07428"
        strokeWidth="1"
        opacity=".7"
      />
      <path
        d="M6 37.500Q28 42.5 50 37.500L49.8 40Q28 45 6.2 40ZM5.9 45Q28 50 50.1 45L50 47.500Q28 52 6 47.500Z"
        fill="#fbe3a0"
      />
      {gem(28, 43.3, 2.7, "#b03c52", "#f3b6bb")}
      {gem(16.5, 42.3, 2.1, "#3b8059", "#a8d8ba")}
      {gem(39.5, 42.3, 2.1, "#3b8059", "#a8d8ba")}
      {gem(28, 28, 2.5, "#416fa9", "#bcd4f0")}
      <g fill="#fffaea">
        <circle cx="3.5" cy="16" r="3" />
        <circle cx="28" cy="9" r="3.3" />
        <circle cx="52.5" cy="16" r="3" />
      </g>
      <g fill="#d8c7a0">
        <path d="M1.2 17.900A3 3 0 0 0 6.3 17Q4 18.5 1.2 17.900ZM25 10.500A3.3 3.3 0 0 0 31 10.300Q28 12 25 10.500ZM49.7 17A3 3 0 0 0 54.8 17.900Q52 18.5 49.7 17Z" />
      </g>
      {snow && (
        <SnowPieces
          d={
            lay(
              [
                [25, 7.5],
                [28, 5.4],
                [31, 7.5],
              ],
              1.9,
            ) +
            lay(
              [
                [1, 15],
                [3.5, 12.8],
                [6, 15],
              ],
              1.7,
            ) +
            lay(
              [
                [50, 15],
                [52.5, 12.8],
                [55, 15],
              ],
              1.7,
            ) +
            lay(
              [
                [9, 23.5],
                [13, 27.5],
                [17, 29.5],
                [21, 25.5],
              ],
              2.6,
            ) +
            lay(
              [
                [35.5, 26],
                [39.5, 29.5],
                [43.5, 27],
              ],
              2.2,
            )
          }
        />
      )}
    </svg>
  );
}

function LanternOrnament({ snow = false }: Snowy) {
  return (
    <svg viewBox="0 0 44 76">
      <defs>
        <radialGradient id="s3-flame" cx=".5" cy=".5" r=".62">
          <stop offset="0" stopColor="#fff3c8" />
          <stop offset=".45" stopColor="#f3b95c" stopOpacity=".9" />
          <stop offset="1" stopColor="#8a5a2c" stopOpacity=".6" />
        </radialGradient>
        <linearGradient id="s3-brass" x1="0" x2="1">
          <stop offset="0" stopColor="#b88a34" />
          <stop offset=".35" stopColor="#fbe3a0" />
          <stop offset="1" stopColor="#a07428" />
        </linearGradient>
      </defs>
      <Ring cx={22} cy={4} />
      <path d="M18.5 13Q18.5 7.5 22 7.500T25.5 13Z" fill="#c9912f" />
      <path
        d="M5.5 25Q13 21 16.5 12H27.500Q31 21 38.5 25Z"
        fill="url(#s3-brass)"
      />
      <path
        d="M12 23Q17 19 19 12M32 23Q27 19 25 12M22 12V24"
        stroke="#a07428"
        strokeWidth="1"
        fill="none"
      />
      <path d="M6 24H38V27.500H6Z" fill="#a07428" />
      <path
        className="sb-lantern-light"
        d="M10 27.500H34L32.5 59H11.500Z"
        fill="url(#s3-flame)"
      />
      <path className="s3-candle" d="M18 46H26V59H18Z" fill="#fffaea" />
      <path
        className="s3-candle"
        d="M18 46H26V49.500Q24.5 53 23.5 49.5 22 47.5 21 50 19 54 18 50Z"
        fill="#e6d7b0"
      />
      <path d="M22 46V42.5" stroke="#3a2414" strokeWidth="1" />
      <path
        className="sb-lantern-flame"
        d="M22 32C25.5 37 26.5 40.5 22 44.5 17.5 40.5 18.5 37 22 32Z"
        fill="#fffbe9"
      />
      <path
        d="M10 27.5 11.5 59M34 27.5 32.5 59M16.5 27.500V31Q22 34.5 27.5 31V27.5"
        fill="none"
        stroke="#d9a94a"
        strokeWidth="2.2"
      />
      <path
        d="M13.5 31 14.5 52"
        stroke="#fff"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity=".5"
      />
      <path
        d="M8 58.500H36V61.500H8ZM10 65.500H34L31 69.500H13Z"
        fill="#a07428"
      />
      <path d="M7 61H37L34 66H10Z" fill="url(#s3-brass)" />
      <circle cx="22" cy="72" r="2.7" fill="#e2b452" />
      <Holly x={22} y={25} s={0.8} />
      {snow && (
        <SnowPieces
          d={
            lay(
              [
                [4.5, 25.5],
                [9, 22],
                [13, 18],
                [16.5, 12.5],
                [22, 9],
                [27.5, 12.5],
                [31, 18],
                [35, 22],
                [39.5, 25.5],
              ],
              3.6,
            ) +
            lay(
              [
                [6.5, 61.5],
                [11, 60],
                [15, 61],
              ],
              1.8,
            ) +
            lay(
              [
                [29, 61],
                [33, 60],
                [37.5, 61.5],
              ],
              1.8,
            )
          }
        />
      )}
    </svg>
  );
}

function SantaSack({ snow = false }: Snowy) {
  const fluff = [8, 13, 18, 23, 28, 33, 38, 43, 46.5];
  return (
    <svg viewBox="0 0 54 68">
      <defs>
        <radialGradient id="s3-sack" cx=".34" cy=".3" r=".9">
          <stop offset="0" stopColor="#d9606f" />
          <stop offset=".5" stopColor="#a83a50" />
          <stop offset="1" stopColor="#5a1626" />
        </radialGradient>
      </defs>
      <Ring cx={27} cy={3.5} />
      <path d="M27 6V14" stroke="#c9a24f" strokeWidth="1.4" />
      <g transform="rotate(12 36 15)">
        <rect x="29" y="8.5" width="14" height="16" fill="#3b8059" />
        <path
          d="M34.6 8.500H37.400V24H34.600ZM29 14H43V16.500H29Z"
          fill="#f3cf73"
        />
        <Bow
          x={36}
          y={8.5}
          s={0.42}
          color="#fbe3a0"
          shade="#d9a94a"
          tails={false}
        />
      </g>
      {/* a bear looking out of the top */}
      <g fill="#a06b3e">
        <circle cx="12" cy="10.5" r="3.3" />
        <circle cx="23.5" cy="10.5" r="3.3" />
        <circle cx="17.7" cy="16" r="8" />
      </g>
      <g fill="#dcae80">
        <circle cx="12" cy="10.5" r="1.6" />
        <circle cx="23.5" cy="10.5" r="1.6" />
        <ellipse cx="17.7" cy="18.5" rx="3.8" ry="3" />
      </g>
      <g fill="#24140b">
        <circle cx="14.5" cy="14.5" r="1.2" />
        <circle cx="21" cy="14.5" r="1.2" />
        <ellipse cx="17.7" cy="17.3" rx="1.4" ry="1" />
      </g>
      <path
        d="M11 28C2 36 1 52 6 59 10 64.5 18 66.5 27 66.5 36 66.5 44 64.5 48 59 53 52 52 36 43 28Z"
        fill="url(#s3-sack)"
      />
      <path
        d="M17 32C13 42 13 54 17 64M37 32C41 42 41 54 37 64M27 33V37M45 35C49 44 48 53 45 60"
        fill="none"
        stroke="#5a1626"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity=".55"
      />
      <path
        d="M8 40C6 46 6 51 8 55"
        fill="none"
        stroke="#f3a3aa"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity=".5"
      />
      <FoilStar cx={27} cy={49.5} r={8.5} />
      <g fill="#dccfae">
        <rect x="6" y="21.5" width="42" height="10.5" rx="5.2" />
        {fluff.map((x) => (
          <circle key={x} cx={x} cy="30.5" r="3" />
        ))}
      </g>
      <g fill="#fffaea">
        <rect x="6" y="20.5" width="42" height="9" rx="4.5" />
        {fluff.map((x, i) => (
          <circle key={x} cx={x} cy={i % 2 ? 21.5 : 28.5} r="3" />
        ))}
      </g>
      <path
        d="M12 25q2 1.5 4 0M22 27q2 1.5 4 0M35 25q2 1.5 4 0"
        fill="none"
        stroke="#dccfae"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <Bow x={27} y={32.5} s={0.62} color="#f3cf73" shade="#b88a34" />
      {snow && (
        <SnowPieces
          d={
            lay(round(17.7, 16, 8, -150, -35), 2.3) +
            lay(
              [
                [29.5, 8],
                [34, 6.8],
                [39, 8],
                [44, 10],
              ],
              2.6,
            ) +
            lay(
              [
                [4, 24],
                [7, 20],
                [11, 19.5],
              ],
              2,
            ) +
            lay(
              [
                [40, 19.5],
                [45, 19.5],
                [50, 24],
              ],
              2.2,
            )
          }
        />
      )}
    </svg>
  );
}

/* ----- fir trees ----- */

type TreeTier = { top: number; bottom: number; half: number; n: number };

/* One tier of boughs: sides that sweep out, and a lower edge of bough tips
   that dips towards the front, as a cone does. `tips` are where those are. */
function boughs(cx: number, { top, bottom, half, n }: TreeTier) {
  const h = bottom - top;
  const tipAt = (t: number): Point => [
    cx + half * (1 - 2 * t),
    bottom + half * 0.17 * Math.sin(Math.PI * t),
  ];
  const tips = Array.from({ length: n + 1 }, (_, i) => tipAt(i / n));
  const rise = h * 0.17;
  let d = `M${cx} ${top}C${n1(cx + half * 0.2)} ${n1(top + h * 0.42)} ${n1(cx + half * 0.55)} ${n1(bottom - h * 0.26)} ${n1(cx + half)} ${bottom}`;
  for (let i = 0; i < n; i++) {
    const [x, y] = tips[i]!;
    const [nx, ny] = tips[i + 1]!;
    const [mx, my] = tipAt((i + 0.5) / n);
    d += `Q${n1(x + (mx - x) * 0.35)} ${n1(y - rise * 0.15)} ${n1(mx)} ${n1(my - rise)}Q${n1(nx - (nx - mx) * 0.35)} ${n1(ny - rise * 0.15)} ${n1(nx)} ${n1(ny)}`;
  }
  d += `C${n1(cx - half * 0.55)} ${n1(bottom - h * 0.26)} ${n1(cx - half * 0.2)} ${n1(top + h * 0.42)} ${cx} ${top}Z`;
  // Needles: a stroke down to each tip, and shorter ones between.
  let light = "";
  let dark = "";
  for (let i = 0; i <= n * 2; i++) {
    const t = i / (n * 2);
    // The outermost would run outside the sweep of the sides.
    if (Math.abs(1 - 2 * t) > 0.74) continue;
    const [x, y] = tipAt(t);
    const lift = i % 2 ? rise * 1.25 : rise * 0.25;
    const from = i % 2 ? 0.36 : 0.52;
    const at = (k: number) =>
      `${n1(cx + (x - cx) * k)} ${n1(top + (y - lift - top) * (0.12 + 0.88 * k))}`;
    const stroke = `M${at(from)}L${at(i % 2 ? 0.74 : 0.95)}`;
    if (t > 0.42) light += stroke;
    else dark += stroke;
  }
  // The left edge is lit; the snow lies on both, and on some of the boughs.
  const edge = (side: number): Point[] =>
    [1, 0.88, 0.75, 0.62, 0.5, 0.4].map((k) => {
      const [p1, p2, p3] = [3 * (1 - k) ** 2 * k, 3 * (1 - k) * k * k, k ** 3];
      return [
        cx + side * half * (p1 * 0.2 + p2 * 0.55 + p3),
        top + h * (p1 * 0.42 + p2 * 0.74 + p3),
      ];
    });
  const deep = Math.max(1.6, half * 0.085);
  const onBoughs = [0.3, 0.56, 0.75]
    .map((t) => {
      const [x, y] = tipAt(t);
      const w = half * 0.15;
      const at = n1(y - rise * 1.5);
      return `M${n1(x - w)} ${at}Q${n1(x)} ${n1(at - deep * 1.5)} ${n1(x + w)} ${at}Q${n1(x + w * 0.6)} ${n1(at + deep)} ${n1(x + w * 0.1)} ${n1(at + deep * 0.6)}T${n1(x - w)} ${at}Z`;
    })
    .join("");
  return {
    d,
    light,
    dark,
    tipAt,
    snow: lay(edge(-1), deep) + lay(edge(1).reverse(), deep * 0.85) + onBoughs,
  };
}

const treeTones = {
  near: ["#3c8058", "#1f5138", "#62a57d", "#17402c"],
  middle: ["#35705d", "#22513f", "#558f79", "#1b4335"],
  far: ["#478370", "#2f6455", "#659e8a", "#275446"],
} as const;

function Boughs({
  cx,
  tiers,
  tone,
  id,
  width,
}: {
  cx: number;
  tiers: readonly TreeTier[];
  tone: keyof typeof treeTones;
  id: string;
  width: number;
}) {
  const [light, dark, needle, shade] = treeTones[tone];
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2=".55">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
      </defs>
      {tiers.map((t) => {
        const b = boughs(cx, t);
        return (
          <g key={t.top} strokeWidth={width} strokeLinecap="round" fill="none">
            <path
              d={b.d}
              fill="#0c2a1c"
              opacity=".3"
              transform={`translate(${n1(cx * 0.1)} ${n1(t.half * 0.07)}) scale(.9 1)`}
            />
            <path d={b.d} fill={`url(#${id})`} />
            <path d={b.light} stroke={needle} opacity=".7" />
            <path d={b.dark} stroke={shade} opacity=".55" />
          </g>
        );
      })}
    </>
  );
}

const ornamentTiers: TreeTier[] = [
  { top: 32, bottom: 60, half: 22, n: 6 },
  { top: 20, bottom: 44, half: 17, n: 5 },
  { top: 9, bottom: 28, half: 11.5, n: 4 },
];
function TreeOrnament({ snow = false }: Snowy) {
  return (
    <svg viewBox="0 0 50 72">
      <Ring cx={25} cy={1.5} />
      <path d="M21 58H29V69H21Z" fill="#7a5230" />
      <path d="M21 58H24V69H21Z" fill="#9a6b40" />
      <Boughs
        cx={25}
        tiers={ornamentTiers}
        tone="near"
        id="s3-tree-small"
        width={1.1}
      />
      <path
        d="M19 23Q25 27 31 23M15.5 38Q25 45 34.5 38M12 53.5Q25 62 38 53.5"
        fill="none"
        stroke="#f3cf73"
        strokeWidth="1.9"
        strokeDasharray="0 2.7"
        strokeLinecap="round"
      />
      {[
        [21, 20, "#cf5265"],
        [29, 30, "#fbf3dc"],
        [17, 36, "#f3cf73"],
        [33, 45, "#cf5265"],
        [13, 52, "#fbf3dc"],
        [25, 53, "#cf5265"],
        [37, 57, "#f3cf73"],
      ].map(([x, y, c]) => (
        <circle key={`${x}`} cx={x} cy={y} r="2" fill={c as string} />
      ))}
      <FoilStar cx={25} cy={9} r={6} />
      {snow && (
        <SnowPieces d={ornamentTiers.map((t) => boughs(25, t).snow).join("")} />
      )}
    </svg>
  );
}

const bigTiers: TreeTier[] = [
  { top: 104, bottom: 166, half: 82, n: 9 },
  { top: 74, bottom: 130, half: 66, n: 8 },
  { top: 46, bottom: 96, half: 50, n: 7 },
  { top: 20, bottom: 64, half: 34, n: 5 },
];
/* A garland of gold beads across a tier, and points along it. */
const swag = (t: TreeTier, from: number, to: number, k = 0) => {
  const x0 = 100 - t.half * from;
  const x1 = 100 + t.half * to;
  const y = t.bottom - (t.bottom - t.top) * 0.24;
  const dip = t.half * 0.3 + k;
  return {
    d: `M${n1(x0)} ${n1(y)}Q100 ${n1(y + dip * 1.5)} ${n1(x1)} ${n1(y - 4)}`,
  };
};
const treeBaubles = [
  [88, 57, "#c24a5d", 4],
  [112, 60, "#e2b452", 3.8],
  [66, 90, "#e2b452", 4.6],
  [98, 99, "#fbf3dc", 4.6],
  [128, 90, "#c24a5d", 4.8],
  [55, 123, "#c24a5d", 5.2],
  [83, 134, "#416fa9", 5],
  [119, 135, "#e2b452", 5.2],
  [145, 123, "#fbf3dc", 5],
  [43, 159, "#fbf3dc", 5.4],
  [67, 172, "#e2b452", 5.6],
  [101, 176, "#c24a5d", 5.8],
  [136, 171, "#416fa9", 5.4],
  [157, 159, "#c24a5d", 5.4],
] as const;
const treeLights = [
  [97, 42, "#fff0c2"],
  [84, 74, "#ffd98a"],
  [113, 77, "#f3a3aa"],
  [70, 108, "#fff0c2"],
  [101, 114, "#ffd98a"],
  [133, 106, "#fff0c2"],
  [44, 146, "#ffd98a"],
  [74, 150, "#f3a3aa"],
  [110, 154, "#fff0c2"],
  [147, 145, "#ffd98a"],
] as const;

function Bauble({
  x,
  y,
  r,
  c,
}: {
  x: number;
  y: number;
  r: number;
  c: string;
}) {
  return (
    <>
      <rect
        x={x - r * 0.3}
        y={y - r * 1.35}
        width={r * 0.6}
        height={r * 0.6}
        fill="#d9a94a"
      />
      <circle cx={x} cy={y} r={r} fill={c} />
      <path
        d={`M${n1(x + r * 0.5)} ${n1(y - r * 0.866)}A${r} ${r} 0 0 1 ${n1(x - r * 0.5)} ${n1(y + r * 0.866)}Q${n1(x + r * 0.75)} ${n1(y + r * 0.6)} ${n1(x + r * 0.5)} ${n1(y - r * 0.866)}Z`}
        fill="#2a0c14"
        opacity=".22"
      />
      <circle
        cx={x - r * 0.35}
        cy={y - r * 0.38}
        r={r * 0.27}
        fill="#fff"
        opacity=".75"
      />
    </>
  );
}

function Tree({ snow = false }: Snowy) {
  return (
    <svg viewBox="0 0 200 210">
      <path
        d="M89 150H111V200Q112 207 117 210H83Q88 207 89 200Z"
        fill="#6b4526"
      />
      <path d="M89 150H95V200Q94 207 91 210H83Q88 207 89 200Z" fill="#8a5c36" />
      <path
        d="M101 182V203M106 178V198"
        stroke="#4e3018"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <Boughs cx={100} tiers={bigTiers} tone="near" id="s3-tree" width={2} />
      <path
        d={
          swag(bigTiers[3]!, 0.5, 0.5).d +
          swag(bigTiers[2]!, 0.58, 0.58).d +
          swag(bigTiers[1]!, 0.61, 0.61).d +
          swag(bigTiers[0]!, 0.63, 0.63).d
        }
        fill="none"
        stroke="#f3cf73"
        strokeWidth="3.2"
        strokeDasharray="0 4.7"
        strokeLinecap="round"
      />
      {treeBaubles.map(([x, y, c, r]) => (
        <g key={`${x}-${y}`}>
          <Bauble x={x} y={y} r={r} c={c} />
        </g>
      ))}
      {snow && (
        <SnowPieces d={bigTiers.map((t) => boughs(100, t).snow).join("")} />
      )}
      {snow && (
        <path
          className="sb-snow sb-snow-drift"
          d="M56 210Q62 198 80 199 100 192 118 199 138 198 144 210Z"
        />
      )}
      {treeLights.map(([x, y, c], i) => (
        <circle
          key={i}
          className="sb-light"
          cx={x}
          cy={y}
          r="2.9"
          fill={c}
          style={{ "--i": i } as CSSProperties}
        />
      ))}
      <g className="sb-tree-star">
        <FoilStar cx={100} cy={18} r={18} />
      </g>
    </svg>
  );
}

const smallTiers: TreeTier[] = [
  { top: 78, bottom: 130, half: 37, n: 7 },
  { top: 46, bottom: 94, half: 29, n: 6 },
  { top: 12, bottom: 56, half: 20, n: 5 },
];
function SmallTree({ tone, snow = false }: { tone: string } & Snowy) {
  const far = tone === "#3c7f66";
  return (
    <svg viewBox="0 0 80 150">
      <path d="M35 128H45V150H35Z" fill="#5a3a1c" />
      <Boughs
        cx={40}
        tiers={smallTiers}
        tone={far ? "far" : "middle"}
        id={far ? "s3-tree-far" : "s3-tree-mid"}
        width={1.4}
      />
      {snow && (
        <SnowPieces d={smallTiers.map((t) => boughs(40, t).snow).join("")} />
      )}
      <g className="sb-far-decor">
        <path
          d="M30 45Q40 52 50 45M23 82Q40 94 57 82M18 117Q40 132 62 117"
          fill="none"
          stroke="#f3cf73"
          strokeWidth="2"
          strokeDasharray="0 3.4"
          strokeLinecap="round"
        />
        {[
          [36, 34, "#fbf3dc"],
          [47, 50, "#cf5265"],
          [30, 64, "#f3cf73"],
          [52, 72, "#fbf3dc"],
          [25, 90, "#cf5265"],
          [42, 97, "#f3cf73"],
          [22, 112, "#fbf3dc"],
          [38, 122, "#cf5265"],
          [57, 108, "#f3cf73"],
          [62, 126, "#fbf3dc"],
        ].map(([x, y, c], i) => (
          <circle
            key={i}
            className="sb-far-light"
            cx={x}
            cy={y}
            r="2.5"
            fill={c as string}
            style={{ "--i": i } as CSSProperties}
          />
        ))}
        <path
          d="M40 2 42.5 8.5 49.5 8.9 44.1 13.3 45.9 20 40 16.2 34.1 20 35.9 13.3 30.5 8.9 37.5 8.500Z"
          fill="#f3cf73"
        />
      </g>
    </svg>
  );
}

/* ----- presents under the tree, each in its own paper ----- */

function Present({
  box,
  ribbon,
  snow = false,
}: { box: string; ribbon: string } & Snowy) {
  const paper: Record<string, ReactNode> = {
    // wine, with gold dots
    "#a83a50": (
      <g fill="#f3cf73" opacity=".65">
        {[10, 17, 41, 48].flatMap((x, i) =>
          [28, 38, 48].map((y) => (
            <circle key={`${x}-${y}`} cx={x} cy={y + (i % 2) * 4} r="1.7" />
          )),
        )}
      </g>
    ),
    // green, with pale stripes
    "#327452": (
      <path
        d="M10 21V56M18 21V56M42 21V56M50 21V56"
        stroke="#8fc3a4"
        strokeWidth="2.4"
        opacity=".55"
      />
    ),
    // cream, with small firs
    "#fbf3dc": (
      <g fill="#3b8059" opacity=".8">
        {[
          [14, 27],
          [14, 42],
          [46, 34],
          [46, 48],
        ].map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M${x} ${y}l4 7h-8Z`} />
        ))}
      </g>
    ),
  };
  return (
    <svg viewBox="0 0 60 56">
      <rect x="4" y="18" width="52" height="38" fill={box} />
      {paper[box]}
      <path d="M38 18H56V56H38Z" fill="#1a0a10" opacity=".16" />
      <path d="M4 20H56V25H4Z" fill="#1a0a10" opacity=".22" />
      <rect x="1" y="10" width="58" height="11" rx="1.5" fill={box} />
      <path
        d="M2.5 10H57.500Q59 10 59 11.500V13H1V11.500Q1 10 2.5 10Z"
        fill="#fff"
        opacity=".22"
      />
      <path
        d="M38 10H57.500Q59 10 59 11.500V19.500Q59 21 57.5 21H38Z"
        fill="#1a0a10"
        opacity=".12"
      />
      <rect x="25.5" y="10" width="9" height="46" fill={ribbon} />
      <path d="M31.5 10H34.500V56H31.500Z" fill="#1a0a10" opacity=".16" />
      {snow && (
        <SnowPieces
          d={
            lay(
              [
                [0.5, 13],
                [4, 9.8],
                [11, 9.5],
                [18, 9.8],
                [25, 10],
              ],
              3.4,
            ) +
            lay(
              [
                [34, 10],
                [41, 9.6],
                [49, 9.5],
                [56, 9.8],
                [59.5, 13],
              ],
              3.4,
            )
          }
        />
      )}
      <g>
        <path
          d="M30 10C22-1 10-3 10 4.5 10 12 23 13 30 10ZM30 10C38-1 50-3 50 4.5 50 12 37 13 30 10Z"
          fill={ribbon}
        />
        <path
          d="M30 10C25 4 16 1.5 15 5 15 9 24 10.5 30 10ZM30 10C35 4 44 1.5 45 5 45 9 36 10.5 30 10Z"
          fill="#1a0a10"
          opacity=".22"
        />
        <path
          d="M29 10 21 21 25.5 20 27 23.5 31.5 11ZM31 10 39 21 34.5 20 33 23.5 28.5 11Z"
          fill={ribbon}
        />
        <rect x="26.5" y="6" width="7" height="7.5" rx="2.5" fill={ribbon} />
        <path
          d="M27.5 11.500Q30 13 32.5 11.5"
          stroke="#1a0a10"
          strokeOpacity=".3"
          fill="none"
        />
      </g>
    </svg>
  );
}

/* ----- the lamb, keeping watch in the same place ----- */

function Lamb() {
  return (
    <svg viewBox="0 0 100 52">
      <g fill="#54463c">
        <path d="M24 47Q24 43 32 43H46Q50 47 46 51H30Q24 51 24 47ZM60 46H80Q86 47 85 51H60Z" />
      </g>
      <g className="sb-lamb-body">
        <path
          d="M30 40C24 33 28 23 36 23 37 15 48 12 53 17 58 10 70 11 73 18 81 16 88 21 87 28 95 30 97 39 91 43 89 49 80 50 76 48 70 51 62 51 58 48 52 51 44 51 41 48 35 49 30 46 30 40Z"
          fill="#f7efdd"
        />
        <path
          d="M32 43Q42 45 48 40 56 46 64 41 74 45 80 39 88 41 92 34 95 40 91 43 89 49 80 50 76 48 70 51 62 51 58 48 52 51 44 51 41 48 35 49 32 43Z"
          fill="#d9cbad"
        />
        <path
          d="M41 29q4-5 8 0M56 25q4-5 8 0M71 28q4-5 8 0M48 37q4-5 8 0M64 35q4-5 8 0"
          fill="none"
          stroke="#d9cbad"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
      <g className="sb-lamb-head">
        <path d="M22 33Q30 40 36 34L35 39Q28 44 22 38Z" fill="#a83a50" />
        <circle cx="27" cy="41" r="2.8" fill="#e2b452" />
        <path
          className="sb-lamb-ear"
          d="M27 17C33 11 41 12 42 16 40 21 32 22 27 20Z"
          fill="#5d4d42"
        />
        <path
          d="M14 15C20 11 29 14 30 21 31 28 25 36 17 36 11 36 8 31 9 26 10 21 11 17 14 15Z"
          fill="#6f5d50"
        />
        <path
          d="M9 27C8 32 11 36 17 36 21 36 24 34 26.5 31 20 33 13 32 9 27Z"
          fill="#8a7667"
        />
        <path
          d="M15 15C13 10 18 6 22 8 25 4 32 7 31 12 34 15 31 20 28 18 25 20 21 19 20 16 18 18 15 17 15 15Z"
          fill="#f7efdd"
        />
        <ellipse
          className="sb-lamb-eye"
          cx="18"
          cy="24"
          rx="2"
          ry="2.5"
          fill="#140c07"
        />
        <circle cx="17.3" cy="23" r=".7" fill="#fff" />
        <path
          d="M10 28.500Q11 27.5 12.3 28.300M12 32Q14 33.5 16.5 32.5"
          fill="none"
          stroke="#3a2c23"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="19" cy="29" r="2.2" fill="#d9808a" opacity=".35" />
      </g>
    </svg>
  );
}

/* ----- the stable ----- */

/* A roof of wooden shingles, laid out flat along one slope from the ridge. */
const SLOPE = 247;
const roofAngle = (Math.atan2(122, 214) * 180) / Math.PI;
const shingleTones = ["#a8663c", "#97572f", "#b97749", "#8a4d29"];
function Shingles() {
  return (
    <g transform={`translate(220 40) rotate(${n1(roofAngle)})`}>
      <path d={`M-4 0H${SLOPE}V30H-4Z`} fill="#5f3519" />
      {[14, 1].map((y, row) =>
        Array.from({ length: 13 }, (_, i) => {
          const x = i * 19.5 - (row ? 9 : 2);
          const w = Math.min(18.7, SLOPE + 2 - x);
          const tall = 17 + ((i * 7 + row * 3) % 3) * 1.6;
          return (
            <path
              key={`${row}-${i}`}
              d={`M${n1(x)} ${y}H${n1(x + w)}V${n1(y + tall - 3)}Q${n1(x + w)} ${n1(y + tall)} ${n1(x + w - 3)} ${n1(y + tall)}H${n1(x + 3)}Q${n1(x)} ${n1(y + tall)} ${n1(x)} ${n1(y + tall - 3)}Z`}
              fill={shingleTones[(i * 3 + row) % 4]}
            />
          );
        }),
      )}
      <path
        d={Array.from(
          { length: 12 },
          (_, i) => `M${n1(i * 19.5 + 4)} ${7 + (i % 3)}v6`,
        ).join("")}
        stroke="#7a4424"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path d={`M-4-3H${SLOPE + 3}V3H-4Z`} fill="#c98a56" />
    </g>
  );
}

/* The figures are the second scene's, at this stable's size. */
const Figures = ({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) => (
  <g className={className} transform="translate(-49 -33.8) scale(.86)">
    {children}
  </g>
);

function Stable({ snow = false }: Snowy) {
  return (
    <svg viewBox="0 0 440 340">
      <defs>
        <radialGradient id="s3-inside" cx=".5" cy=".76" r=".62">
          <stop offset="0" stopColor="#ffe9b0" />
          <stop offset=".38" stopColor="#dd9d48" stopOpacity=".72" />
          <stop offset="1" stopColor="#4a2f19" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="s3-child">
          <stop offset="0" stopColor="#fffbe6" />
          <stop offset=".4" stopColor="#ffe7a0" stopOpacity=".6" />
          <stop offset="1" stopColor="#ffd87a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="s3-post" x1="0" x2="1">
          <stop offset="0" stopColor="#a06c40" />
          <stop offset=".5" stopColor="#7f5230" />
          <stop offset="1" stopColor="#5f3b20" />
        </linearGradient>
      </defs>
      <path d="M62 142 220 54 378 142V336H62Z" fill="#48301b" />
      <path
        d="M98 124V336M134 104V336M170 84V336M206 64V336M242 68V336M278 88V336M314 108V336M350 128V336"
        stroke="#362211"
        strokeWidth="2.6"
      />
      <path
        d="M112 170v18M152 146v14M188 190v10M262 150v16M298 176v14M332 158v18"
        stroke="#5e4026"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        className="sb-manger-light"
        d="M62 142 220 54 378 142V336H62Z"
        fill="url(#s3-inside)"
      />
      {/* the frame */}
      <path
        d="M213 56H227V138H213ZM140 138L212 88 217 95 156 138ZM300 138L228 88 223 95 284 138Z"
        fill="#7f5230"
      />
      <path d="M60 134H380V149H60Z" fill="#a06c40" />
      <path d="M60 145H380V149H60Z" fill="#6b4324" />
      <path
        d="M70 138h34M150 140h50M250 139h40M330 141h30"
        stroke="#bd8a5c"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M86 192L122 149H138L86 212ZM354 192L318 149H302L354 212Z"
        fill="#7f5230"
      />
      <path d="M68 149H88V330H68ZM352 149H372V330H352Z" fill="url(#s3-post)" />
      <path
        d="M75 170v30M81 220v40M74 270v26M359 180v40M366 236v30M360 280v24"
        stroke="#5f3b20"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M62 336V324Q62 319 68 319H88Q94 319 94 324V336ZM346 336V324Q346 319 352 319H372Q378 319 378 324V336Z"
        fill="#8d9280"
      />
      <path
        d="M66 322H82M350 322H366"
        stroke="#b5b9a6"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <Shingles />
      <g transform="matrix(-1 0 0 1 440 0)">
        <Shingles />
      </g>
      <path d="M206 47L220 32 234 47 227 55 220 48 213 55Z" fill="#d79a66" />
      {/* a lantern under the beam */}
      <path d="M112 149V163" stroke="#c9a24f" strokeWidth="1.8" />
      <path d="M102 172L112 162 122 172ZM103 193H121V198H103Z" fill="#d9a94a" />
      <path
        className="sb-manger-light"
        d="M104.5 172H119.500V193H104.500Z"
        fill="#ffdf94"
      />
      <path
        className="sb-manger-light"
        d="M112 176C115.5 181 116 185 112 188.5 108 185 108.5 181 112 176Z"
        fill="#fffbe9"
      />
      <path d="M104.5 172V193M119.5 172V193" stroke="#d9a94a" strokeWidth="2" />
      {/* the family */}
      <Figures className="sb-near s3-halo">
        <Halo cx={238} cy={296} r={29} />
        <Halo cx={404} cy={268} r={29} />
      </Figures>
      <Figures className="sb-near">
        <Mary />
      </Figures>
      <Figures className="sb-near">
        <Joseph />
      </Figures>
      <circle
        className="sb-manger-light"
        cx="214"
        cy="264"
        r="58"
        fill="url(#s3-child)"
      />
      <Figures className="sb-near">
        <Manger />
      </Figures>
      <Figures className="sb-near s3-halo">
        <circle
          cx="299"
          cy="348"
          r="18"
          fill="#fff3c8"
          fillOpacity=".55"
          stroke="#f3cf73"
          strokeWidth="2"
        />
        <Baby />
      </Figures>
      {/* straw */}
      <path
        d="M88 340Q92 330 118 332 150 325 182 331 220 325 256 331 292 325 322 332 348 330 352 340Z"
        fill="#d8a944"
      />
      <path
        d="M112 332L102 325M150 329L158 320M196 330L188 322M244 330L254 321M288 329L280 320M328 332L338 324"
        stroke="#ecca72"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {snow && (
        <SnowPieces
          d={
            snowEdge(6, 162, 215, 40, 220, 10, 9) +
            snowEdge(434, 162, 225, 40, 220, 8.5, 9) +
            "M186 56Q220-4 254 56 248 62 241 54 230 38 220 38 210 38 199 54 192 62 186 56Z" +
            heap(58, 320, 38, 6) +
            heap(344, 320, 38, 6)
          }
        />
      )}
      {snow && (
        <path
          className="sb-snow sb-snow-drift"
          d="M36 342Q42 325 66 327 84 316 102 328 118 330 124 342ZM318 342Q326 327 348 328 366 317 386 328 402 330 408 342Z"
        />
      )}
    </svg>
  );
}

function StableStar() {
  return (
    <svg className="sb-stable-star" viewBox="0 0 40 40">
      <path
        d="M20 9 21.7 16.3 28 12 23.7 18.3 31 20 23.7 21.7 28 28 21.7 23.7 20 31 18.3 23.7 12 28 16.3 21.7 9 20 16.3 18.3 12 12 18.3 16.300Z"
        fill="#e2b452"
      />
      <path
        d="M20-3 22.5 17.5 40 20 22.5 22.5 20 45 17.5 22.5 0 20 17.5 17.500Z"
        fill="#fbe3a0"
      />
      <path
        d="M20-3 22.5 17.5 20 20ZM40 20 22.5 22.5 20 20ZM20 45 17.5 22.5 20 20ZM0 20 17.5 17.5 20 20Z"
        fill="#e2b452"
      />
      <circle cx="20" cy="20" r="2.6" fill="#fffbe9" />
    </svg>
  );
}

export const redrawnArt = {
  Stable,
  StableStar,
  Lamb,
  Tree,
  SmallTree,
  Present,
};
/** In the order the first scene hangs its own. */
export const redrawnOrnaments = [
  Bell,
  SantaSack,
  SnowBauble,
  CandyCane,
  TreeOrnament,
  SantaHat,
  StarOrnament,
  Reindeer,
  SleighOrnament,
  PresentOrnament,
  Gingerbread,
  CrownOrnament,
  LanternOrnament,
];
