import { useEffect, useState, type CSSProperties } from "react";
import { randomFrom } from "./DrawScene";
import { OPENING_MS } from "./drawShow/useDrawShow";
import { needles } from "./StageBackdrop";
import "./waiting-gate.css";

/* The stage before the first draw: the way in. A path between lanterns runs from
   the viewer to a fir gate with the presents waiting in its light, and the guiding
   star stands over it. The light travels up the path, lantern by lantern, towards
   the gate. When the draw begins the words go, the viewer walks in through the gate,
   its light takes the whole screen and then draws together into the guiding star over
   the stage; the show starts once that is done (OPENING_MS).

   Everything is placed on a picture 1600 by 900 (--u is one unit of it), standing
   on the foot of the screen. The path runs to (800, 742). */

const n1 = (n: number) => Math.round(n * 10) / 10;
const HORIZON = 742;

/* The gate: two posts and a round top, as points along its middle line, each with
   the direction the line runs in. `t` goes from the left foot (0) to the right (1). */
const FOOT = 776;
const SPRING = 596;
const R = 138;
/** Where the viewer walks to: the middle of the light, 77% down as in the CSS. */
const HEART = 693;
function onArch(t: number) {
  const post = FOOT - SPRING;
  const bend = Math.PI * R;
  const at = t * (post * 2 + bend);
  if (at < post) return { x: 800 - R, y: FOOT - at, a: -Math.PI / 2 };
  if (at > post + bend)
    return { x: 800 + R, y: SPRING + (at - post - bend), a: Math.PI / 2 };
  const turn = (at - post) / R;
  return {
    x: 800 - R * Math.cos(turn),
    y: SPRING - R * Math.sin(turn),
    a: turn - Math.PI / 2,
  };
}

/* The garland grows down both sides from the bow at the top, and thins out before
   the ground, where the posts show. */
const garland = (() => {
  const rnd = randomFrom("gate");
  const out = { under: "", over: "", stem: "", snow: "" };
  const count = 62;
  for (let i = 0; i < count; i++) {
    const t = 0.1 + (0.8 * (i + 0.5)) / count;
    const { x, y, a } = onArch(t);
    const down = t < 0.5 ? a + Math.PI : a;
    const thick = Math.min(1, (0.5 - Math.abs(t - 0.5) - 0.06) / 0.16);
    for (const side of [-1, 1, i % 3 ? 0 : 0.5]) {
      const dir = down + side * (0.55 + rnd() * 0.35);
      const long = (17 + rnd() * 13) * (0.55 + 0.45 * thick);
      const sx = x + (rnd() - 0.5) * 7;
      const sy = y + (rnd() - 0.5) * 7;
      const twig = needles(
        `gate${i}${side}`,
        [
          sx,
          sy,
          sx + Math.cos(dir) * long * 0.55,
          sy + Math.sin(dir) * long * 0.55 + 1,
          sx + Math.cos(dir) * long,
          sy + Math.sin(dir) * long + 4,
        ].map(n1),
        8.5,
      );
      out.under += twig.under;
      out.over += twig.over;
      out.stem += twig.stem;
      // Snow only lies on what faces the sky.
      if (Math.sin(a) ** 2 < 0.8 && side !== 0) out.snow += twig.snow;
    }
  }
  return out;
})();

/* Little lights wound through it, in three sets that breathe in turn. */
const bulbs = Array.from({ length: 27 }, (_, i) => {
  const { x, y, a } = onArch(0.115 + (0.77 * i) / 26);
  const off = i % 2 ? 6 : -6;
  return {
    x: n1(x - Math.sin(a) * off),
    y: n1(y + Math.cos(a) * off),
    set: i % 3,
  };
}).filter((b) => Math.abs(b.x - 800) > 52 || b.y > SPRING);
const berries = [0.17, 0.27, 0.36, 0.44, 0.56, 0.64, 0.73, 0.83].map((t, i) => {
  const { x, y } = onArch(t);
  return { x: n1(x + (i % 2 ? 3 : -3)), y: n1(y + 2) };
});

/* The lanterns, from the nearest pair to the farthest, on either side of the path. */
const lanterns = [888, 850, 821, 799].flatMap((y, i) =>
  [-1, 1].map((side) => ({
    x: n1(800 + side * (y - HORIZON) * 3.45),
    y,
    size: n1((y - HORIZON) * 0.0098 * 100) / 100,
    order: i,
  })),
);

/* Specks of light that drift up the path and in through the gate. */
const motes = (() => {
  const rnd = randomFrom("motes");
  return Array.from({ length: 16 }, (_, i) => {
    const x = (rnd() - 0.5) * 760;
    return {
      from: `${n1(x)}`,
      rise: `${n1(150 - rnd() * 90)}`,
      s: n1(3 + rnd() * 4),
      time: n1(6 + rnd() * 3.5),
      delay: n1(-(i * 0.61)),
    };
  });
})();

const vars = (v: Record<string, string | number>) => v as CSSProperties;

function Present({
  x,
  w,
  h,
  box,
  ribbon,
}: {
  x: number;
  w: number;
  h: number;
  box: string;
  ribbon: string;
}) {
  const top = FOOT + 4 - h;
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

function Picture() {
  return (
    <>
      <svg className="gate-ground" viewBox="0 0 1600 900" aria-hidden="true">
        <defs>
          <linearGradient id="gate-knoll" x2="0" y2="1">
            <stop className="knoll-top" />
            <stop offset="1" className="knoll-foot" />
          </linearGradient>
          <radialGradient
            id="gate-path"
            gradientUnits="userSpaceOnUse"
            cx="800"
            cy="776"
            r="480"
            gradientTransform="matrix(1 0 0 .32 0 527.700)"
          >
            <stop stopColor="#f6e6bd" stopOpacity=".9" />
            <stop offset=".25" stopColor="#dcc793" stopOpacity=".5" />
            <stop offset=".62" stopColor="#b9ab80" stopOpacity=".2" />
            <stop offset="1" stopColor="#a8a07c" stopOpacity=".05" />
          </radialGradient>
        </defs>
        <path
          d="M60 900C260 868 420 806 580 780S720 762 800 762 890 766 1020 780 1340 868 1540 900Z"
          fill="url(#gate-knoll)"
        />
        {/* The path, its edges a little uneven. */}
        <path
          d="M706 775.800C684 787 652 795 622 806S566 822 520 838 440 868 340 900H1260C1168 870 1136 856 1080 838S1010 818 972 805 916 787 894 775.800Z"
          fill="url(#gate-path)"
        />
      </svg>
      <i className="gate-halo" />
      <svg className="gate-arch" viewBox="0 0 1600 900" aria-hidden="true">
        <defs>
          <radialGradient id="gate-light" cx=".5" cy=".95" r=".95">
            <stop stopColor="#fff4d4" stopOpacity=".95" />
            <stop offset=".35" stopColor="#f2dfae" stopOpacity=".62" />
            <stop offset="1" stopColor="#d9c48e" stopOpacity=".1" />
          </radialGradient>
          {/* The same light seen from the doorstep: as .gate-flood in the CSS. */}
          <radialGradient
            id="gate-full"
            gradientUnits="userSpaceOnUse"
            cx="800"
            cy={HEART}
            r="190"
          >
            <stop stopColor="#f6e8c2" />
            <stop offset=".3" stopColor="#dfce9f" />
            <stop className="full-far" offset=".72" />
            <stop className="full-edge" offset="1" />
          </radialGradient>
          <linearGradient id="gate-shade" x2="0" y2="1">
            <stop stopColor="#140c08" stopOpacity=".05" />
            <stop offset="1" stopColor="#140c08" stopOpacity=".5" />
          </linearGradient>
          <linearGradient id="gate-wood">
            <stop stopColor="#3b2a1d" />
            <stop offset=".45" stopColor="#6d5138" />
            <stop offset="1" stopColor="#2b1e15" />
          </linearGradient>
          <radialGradient id="gate-glass" cx=".5" cy=".62" r=".6">
            <stop stopColor="#fffbe8" />
            <stop offset=".5" stopColor="#f3dfae" />
            <stop offset="1" stopColor="#b8985c" />
          </radialGradient>
          <symbol id="gate-lantern" viewBox="0 0 60 100" overflow="visible">
            <ellipse
              cx="30"
              cy="98"
              rx="30"
              ry="4"
              fill="#010605"
              opacity=".55"
            />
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
        </defs>
        <path
          d={`M${800 - R} ${FOOT}V${SPRING}A${R} ${R} 0 0 1 ${800 + R} ${SPRING}V${FOOT}Z`}
          fill="url(#gate-light)"
        />
        <path
          className="gate-full"
          d={`M${800 - R} ${FOOT}V${SPRING}A${R} ${R} 0 0 1 ${800 + R} ${SPRING}V${FOOT}Z`}
          fill="url(#gate-full)"
        />
        <Present x={742} w={42} h={36} box="#6f2a33" ribbon="#d8c391" />
        <Present x={822} w={34} h={46} box="#2f5a48" ribbon="#e6d9b4" />
        <Present x={778} w={50} h={27} box="#cdbb8f" ribbon="#6f2a33" />
        {[-1, 1].map((side) => (
          <g key={side}>
            <rect
              x={800 + side * R - 6}
              y={SPRING - 6}
              width="12"
              height={FOOT - SPRING + 8}
              fill="url(#gate-wood)"
            />
            <rect
              x={800 + side * R - 11}
              y={FOOT - 6}
              width="22"
              height="10"
              rx="1.5"
              fill="#2f2219"
            />
          </g>
        ))}
        <path
          d={`M${800 - R} ${SPRING}A${R} ${R} 0 0 1 ${800 + R} ${SPRING}`}
          fill="none"
          stroke="#4a3626"
          strokeWidth="10"
        />
        <g fill="none" strokeLinecap="round">
          <path d={garland.under} stroke="#12382b" strokeWidth="2.2" />
          <path d={garland.stem} stroke="#4c3a28" strokeWidth="1.6" />
          <path d={garland.over} stroke="#34684f" strokeWidth="1.5" />
          <path className="bough-snow gate-snow" d={garland.snow} />
        </g>
        {berries.map((b) => (
          <g key={`${b.x} ${b.y}`} fill="#7d2b35">
            <circle cx={b.x - 3.4} cy={b.y} r="3.4" />
            <circle cx={b.x + 3.4} cy={b.y + 1} r="3.4" />
            <circle cx={b.x} cy={b.y - 4.6} r="3.4" fill="#93404a" />
          </g>
        ))}
        {/* The bow at the top. */}
        <g transform={`translate(800 ${SPRING - R + 1})`}>
          <path
            d="M-3 4C-10 18-20 28-30 36L-19 37-14 46C-6 34 0 20 2 6ZM3 4C10 18 20 28 30 36L19 37 14 46C6 34 0 20-2 6Z"
            fill="#64222c"
          />
          <path
            d="M0 0C-12-18-40-22-42-6S-18 14 0 3C18 14 44 10 42-6S12-18 0 0Z"
            fill="#863440"
          />
          <path
            d="M0 1C-12-7-28-10-31-4S-14 6 0 2C14 6 34 2 31-4S12-7 0 1Z"
            fill="#591d27"
          />
          <rect x="-7" y="-7" width="14" height="14" rx="5" fill="#9b4751" />
        </g>
        {lanterns.map((l) => (
          <use
            key={`${l.x}`}
            className={l.order ? undefined : "is-nearest"}
            href="#gate-lantern"
            x={l.x - 30 * l.size}
            y={l.y - 98 * l.size}
            width={60 * l.size}
            height={100 * l.size}
          />
        ))}
      </svg>
      {bulbs.map((b) => (
        <i
          key={`${b.x} ${b.y}`}
          className="gate-bulb"
          style={vars({ "--x": b.x, "--y": b.y, "--set": b.set })}
        />
      ))}
      {lanterns.map((l) => (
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
      ))}
      {motes.map((m, i) => (
        <i
          key={i}
          className="gate-mote"
          style={vars({
            "--from": m.from,
            "--rise": m.rise,
            "--s": m.s,
            "--time": `${m.time}s`,
            "--delay": `${m.delay}s`,
          })}
        />
      ))}
    </>
  );
}
const PICTURE = <Picture />;

export function WaitingGate({ waiting }: { waiting: boolean }) {
  const [shown, setShown] = useState(waiting);
  // Back at once when the only award is cancelled; gone once the stage is clear.
  if (waiting && !shown) setShown(true);
  useEffect(() => {
    if (waiting) return;
    const timer = window.setTimeout(() => setShown(false), OPENING_MS);
    return () => window.clearTimeout(timer);
  }, [waiting]);
  if (!shown) return null;
  return (
    <div
      className={`waiting-gate ${waiting ? "" : "is-leaving"}`}
      aria-hidden={!waiting || undefined}
    >
      <div className="gate-picture" aria-hidden="true">
        {PICTURE}
      </div>
      <i className="gate-flood" />
      <div className="gate-words">
        <p className="gate-title" lang="en">
          Let the giving begin
        </p>
        <p className="gate-line">ช่วงเวลาจับรางวัลกำลังจะเริ่มขึ้น</p>
        <p className="gate-hint">เตรียมหมายเลขบนสายรัดข้อมือของคุณให้พร้อม</p>
      </div>
    </div>
  );
}
