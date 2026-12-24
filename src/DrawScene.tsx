import { useId, type CSSProperties } from "react";
import type { SceneTheme } from "./domain";
import "./draw-scene.css";

/* The draw screen in the show's theme, the same one the standby takes: by day
   it is the green it has always been; after dark ("ยามค่ำ") the sky round the
   stage and the stage itself turn night blue with stars; under snow
   ("หิมะ") the snow falls thicker and settles on the firs and the card. Like
   the standby, it passes from one to the next rather than cutting. */
export function sceneClass({ theme }: { theme: SceneTheme }) {
  if (theme === "snow") return "scene-night scene-snow";
  return theme === "night" ? "scene-night" : "";
}

const starStyle = (x: number, y: number, s: number, delay: number) =>
  ({
    left: `${x}%`,
    top: `${y}%`,
    "--s": s,
    "--delay": `${delay}s`,
  }) as CSSProperties;

const skyStars = Array.from({ length: 70 }, (_, i) => ({
  x: (i * 41.9 + 13) % 100,
  y: (i * 27.1 + 4) % 100,
  s: 0.5 + ((i * 5) % 6) * 0.22,
  delay: -((i * 1.21) % 6),
}));

/* Behind the whole Presentation: the night sky and its stars. */
export function NightBackdrop() {
  return (
    <div className="scene-backdrop" aria-hidden="true">
      {skyStars.map((s, i) => (
        <i key={i} style={starStyle(s.x, s.y, s.s, s.delay)} />
      ))}
    </div>
  );
}

/* A small random source, seeded: a card keeps its snow while it is shown, and
   the backdrop's firs are the same every time. */
export function randomFrom(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), h | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f1 = (n: number) => n.toFixed(1);

/* Snow lying on a card's top edge: one or two drifts in a place drawn at
   random for each card, each with its own heaps and drips over the front.
   The drawing's x is a percent of the card's width; its y a percent of the
   card's height, with the card's top edge at y = 14. The left end keeps clear
   of the card's rounded corner. */
export function cardSnowPath(seed: string) {
  const r = randomFrom(seed);
  const between = (lo: number, hi: number) => lo + r() * (hi - lo);
  const drifts: [number, number][] = [];
  if (r() < 0.45) {
    const l1 = between(18, 30);
    const a1 = between(19, 52 - l1);
    const l2 = between(16, 28);
    const a2 = between(Math.max(a1 + l1 + 4, 52), 93 - l2);
    drifts.push([a1, a1 + l1], [a2, a2 + l2]);
  } else {
    const l = between(34, 58);
    const a = between(19, 93 - l);
    drifts.push([a, a + l]);
  }
  const EDGE = 14;
  const UNDER = 17.2;
  return drifts
    .map(([a, b]) => {
      const len = b - a;
      const peaks = Array.from(
        { length: 2 + Math.floor(between(0, len > 30 ? 2.99 : 1.99)) },
        () => ({
          c: between(a + len * 0.15, b - len * 0.15),
          amp: between(2.5, 7.5),
          w: len * between(0.07, 0.16),
        }),
      );
      const steps = Math.round(len / 1.6);
      const top = Array.from({ length: steps + 1 }, (_, i) => {
        const x = a + (len * i) / steps;
        // Rounding can put the last sine just below 0, which has no square root.
        const taper = Math.sqrt(Math.max(0, Math.sin((Math.PI * i) / steps)));
        const h =
          (2.2 + r() * 0.9) * taper +
          peaks.reduce(
            (s, p) => s + p.amp * Math.exp(-(((x - p.c) / p.w) ** 2)) * taper,
            0,
          );
        return [x, EDGE - h] as const;
      });
      let d = `M${f1(a)} ${UNDER}`;
      for (let i = 1; i < top.length - 1; i++) {
        const [x, y] = top[i];
        const [nx, ny] = top[i + 1];
        d += `Q${f1(x)} ${f1(y)} ${f1((x + nx) / 2)} ${f1((y + ny) / 2)}`;
      }
      d += `L${f1(b)} ${UNDER}`;
      // Back along the underside, hanging a drip or two over the card's face.
      const drips = Array.from({ length: Math.floor(between(1, 3.99)) }, () =>
        between(a + 4, b - 4),
      ).sort((p, q) => q - p);
      let last = b;
      for (const x of drips) {
        const w = between(1.2, 2.2);
        if (x + w >= last - 0.5) continue;
        const depth = between(2.5, 6.5);
        d += `L${f1(x + w)} ${UNDER}Q${f1(x)} ${f1(UNDER + depth * 2)} ${f1(x - w)} ${UNDER}`;
        last = x - w;
      }
      return `${d}L${f1(a)} ${UNDER}Z`;
    })
    .join("");
}

export function CardSnow({ seed }: { seed: string }) {
  const d = cardSnowPath(seed);
  const id = `card-snow-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      className="card-snow"
      viewBox="0 0 100 40"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".55" stopColor="#e9eff9" />
          <stop offset="1" stopColor="#c3cee3" />
        </linearGradient>
      </defs>
      <path
        d={d}
        fill="#2a1420"
        fillOpacity=".35"
        transform="translate(0 1.6)"
      />
      <path d={d} fill={`url(#${id})`} />
    </svg>
  );
}
