import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { pendingAwards, type DrawState } from "./domain";
import { randomFrom } from "./DrawScene";
import "./card-snow.css";

/* Snow and ice on the result card, under the snowy theme: six kinds, taken in turn so
   that no two cards of a round, nor of the rounds next to each other, look alike. They
   are drawn in the card's own pixels and follow its edge round the corners, so none of
   them is stretched, cuts across the card's face or comes near the number. */

interface Card {
  /** Prefix for the ids inside the drawing. */
  id: string;
  w: number;
  h: number;
  /** The radius of the card's corners. */
  r: number;
  /** The drawing's unit: 1 px on a card 400 px high. */
  u: number;
  rand: () => number;
}
interface EdgePoint {
  x: number;
  y: number;
  /** The way out of the card. */
  nx: number;
  ny: number;
  /** How far along the edge it is. */
  s: number;
}
type AlongEdge = (p: EdgePoint) => number;

const f = (n: number) => n.toFixed(2);
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Soft noise from 0 to 1 along a line, with about one bump every `step`. */
function wave(rand: () => number, step: number) {
  const v = Array.from({ length: 64 }, rand);
  return (x: number) => {
    const p = x / step;
    const i = Math.floor(p);
    const a = v[i % 64];
    return a + (v[(i + 1) % 64] - a) * smooth(0, 1, p - i);
  };
}

/** The card's top edge, from `turn` radians down one rounded corner to the other. */
function topEdge({ w, r }: Card, turn: number): EdgePoint[] {
  const n = 16;
  const corner = Array.from({ length: n + 1 }, (_, i) => {
    const a = (turn * i) / n;
    return [Math.sin(a), Math.cos(a)];
  });
  const pts = [
    ...corner.toReversed().map(([s, c]) => [r - r * s, r - r * c, -s, -c]),
  ];
  for (let x = r + 2; x < w - r; x += 2) pts.push([x, 0, 0, -1]);
  pts.push(...corner.map(([s, c]) => [w - r + r * s, r - r * c, s, -c]));
  let s = 0;
  return pts.map(([x, y, nx, ny], i) => {
    if (i) s += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]);
    return { x, y, nx, ny, s };
  });
}

/** The outline of snow on the edge: `high` above it, and `over` down over the face. */
function outline(
  edge: EdgePoint[],
  high: AlongEdge,
  over: AlongEdge = () => 0,
) {
  const top = edge.map((p) => {
    const h = high(p);
    return `${f(p.x + p.nx * h * 0.55)} ${f(p.y - h * (0.35 - p.ny * 0.65))}`;
  });
  const under = edge.map((p) => {
    const o = over(p);
    return `${f(p.x - p.nx * o)} ${f(p.y - p.ny * o)}`;
  });
  return `M${top.join("L")}L${under.reverse().join("L")}Z`;
}

/** Snow with a lit top, a blue underside and a soft shade where it meets the card. */
function Snow({ card, d, shade }: { card: Card; d: string; shade: number }) {
  const { id, w, h, r, u } = card;
  return (
    <g className="card-snow-lying">
      <clipPath id={`${id}-card`}>
        <rect width={w} height={h} rx={r} />
      </clipPath>
      <clipPath id={`${id}-snow`}>
        <path d={d} />
      </clipPath>
      <linearGradient
        id={`${id}-white`}
        gradientUnits="userSpaceOnUse"
        x1="0"
        y1={-30 * u}
        x2="0"
        y2={16 * u}
      >
        <stop offset="0" stopColor="#fff" />
        <stop offset=".5" stopColor="#f3f7fd" />
        <stop offset="1" stopColor="#cfdcee" />
      </linearGradient>
      <filter id={`${id}-soft`} x="-10%" y="-100%" width="120%" height="300%">
        <feGaussianBlur stdDeviation={3.2 * u} />
      </filter>
      <g clipPath={`url(#${id}-card)`}>
        <path
          d={d}
          transform={`translate(0 ${4 * u})`}
          fill="#3b1d10"
          opacity={shade}
          filter={`url(#${id}-soft)`}
        />
      </g>
      <path d={d} fill={`url(#${id}-white)`} />
      <g clipPath={`url(#${id}-snow)`} fill="none">
        <path
          d={d}
          stroke="#9fb4d3"
          strokeWidth={5 * u}
          opacity=".5"
          transform={`translate(0 ${2 * u})`}
          filter={`url(#${id}-soft)`}
        />
        <path
          d={d}
          stroke="#fff"
          strokeWidth={3 * u}
          transform={`translate(0 ${1.2 * u})`}
        />
      </g>
    </g>
  );
}

/** One low drift somewhere on the edge, thinning out to nothing at both ends. */
function drift(card: Card) {
  const { w, r, u, rand } = card;
  const len = w * (0.5 + rand() * 0.14);
  const from = r + (w - 2 * r - len) * (0.2 + rand() * 0.6);
  const heaps = [
    { c: 0.3 + rand() * 0.08, wide: 0.17, tall: 23 },
    { c: 0.56 + rand() * 0.1, wide: 0.15, tall: 15 },
    { c: 0.78, wide: 0.12, tall: 8 },
  ].map(({ c, wide, tall }) => ({
    c,
    wide: wide * (0.9 + rand() * 0.25),
    tall: tall * (0.85 + rand() * 0.35),
  }));
  const flip = rand() < 0.5;
  const high: AlongEdge = ({ x }) => {
    const along = (x - from) / len;
    const t = flip ? 1 - along : along;
    const sum = heaps.reduce(
      (v, p) => v + p.tall * Math.exp(-(((t - p.c) / p.wide) ** 2)),
      3,
    );
    return u * smooth(0, 0.16, t) * smooth(0, 0.16, 1 - t) * sum;
  };
  return <Snow card={card} d={outline(topEdge(card, 0), high)} shade={0.2} />;
}

/** An even blanket along the whole top, rounding the corners with the card. */
function blanket(card: Card) {
  const { u, rand } = card;
  const edge = topEdge(card, 1.1);
  const end = edge.at(-1)!.s;
  const wide = wave(rand, 130 * u);
  const fine = wave(rand, 45 * u);
  const high: AlongEdge = ({ s }) =>
    u *
    smooth(0, 44 * u, s) *
    smooth(0, 44 * u, end - s) *
    (9 + 11 * wide(s) + 3 * fine(s));
  return <Snow card={card} d={outline(edge, high)} shade={0.2} />;
}

/** A heap on each corner, one longer than the other; the middle is bare. */
function corners(card: Card) {
  const { w, u, rand } = card;
  const edge = topEdge(card, 1.25);
  const end = edge.at(-1)!.s;
  const uneven = wave(rand, 60 * u);
  const long = { len: w * (0.27 + rand() * 0.06), tall: 28 };
  const short = { len: w * (0.17 + rand() * 0.05), tall: 22 };
  const [left, right] = rand() < 0.5 ? [long, short] : [short, long];
  const heap = (s: number, { len, tall }: typeof long) =>
    u * tall * smooth(0, 40 * u, s) * (1 - smooth(len * 0.2, len, s));
  const both = (s: number) => heap(s, left) + heap(end - s, right);
  return (
    <Snow
      card={card}
      d={outline(
        edge,
        ({ s }) => both(s) * (0.82 + 0.36 * uneven(s)),
        ({ s }) => both(s) * 0.12,
      )}
      shade={0.28}
    />
  );
}

/** A plump cap whose rim rolls just over the edge in soft waves. */
function rolled(card: Card) {
  const { u, rand } = card;
  const edge = topEdge(card, 1.2);
  const end = edge.at(-1)!.s;
  const wide = wave(rand, 120 * u);
  const fine = wave(rand, 42 * u);
  const lobes: { from: number; len: number; deep: number }[] = [];
  for (let from = 0; from <= end;) {
    const len = u * (60 + 80 * rand());
    lobes.push({ from, len, deep: u * (rand() < 0.3 ? 3 : 8 + 10 * rand()) });
    from += len;
  }
  const ends = (s: number) => smooth(0, 36 * u, s) * smooth(0, 36 * u, end - s);
  const high: AlongEdge = ({ s }) =>
    u * ends(s) * (12 + 12 * wide(s) + 3 * fine(s));
  const over: AlongEdge = ({ s }) => {
    const { from, len, deep } = lobes.findLast((l) => l.from <= s)!;
    return (
      ends(s) * (3 * u + deep * Math.sin((Math.PI * (s - from)) / len) ** 2)
    );
  };
  return <Snow card={card} d={outline(edge, high, over)} shade={0.34} />;
}

/** Frost: a fine icy rim, with see-through crystals growing from one corner. */
function frost({ id, w, h, r, u, rand }: Card) {
  const twigs: string[][] = [[], [], []];
  const grow = (
    x: number,
    y: number,
    a: number,
    len: number,
    depth: number,
  ) => {
    const dx = Math.cos(a) * len;
    const dy = Math.sin(a) * len;
    twigs[depth].push(`M${f(x)} ${f(y)}l${f(dx)} ${f(dy)}`);
    if (depth === 2) return;
    const n = depth ? 4 : 8;
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1);
      for (const side of [-1.05, 1.05])
        grow(
          x + dx * t,
          y + dy * t,
          a + side,
          len * (1 - t) * (0.42 + rand() * 0.1),
          depth + 1,
        );
    }
  };
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    // Longest along the two edges, shortest towards the number.
    const reach = 0.5 + 0.55 * (Math.abs(t - 0.5) * 2) ** 1.5;
    grow(
      r * 0.3,
      r * 0.3,
      0.04 + (Math.PI / 2 - 0.08) * t,
      u * 125 * reach * (0.88 + rand() * 0.24),
      0,
    );
  }
  return (
    <>
      <clipPath id={`${id}-card`}>
        <rect width={w} height={h} rx={r} />
      </clipPath>
      <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation={5 * u} />
      </filter>
      <g
        clipPath={`url(#${id}-card)`}
        fill="none"
        stroke="#fff"
        strokeLinecap="round"
      >
        <rect
          width={w}
          height={h}
          rx={r}
          strokeWidth={12 * u}
          opacity=".42"
          filter={`url(#${id}-soft)`}
        />
        <path d={twigs[0].join("")} strokeWidth={1.9 * u} opacity=".8" />
        <path d={twigs[1].join("")} strokeWidth={1.3 * u} opacity=".62" />
        <path d={twigs[2].join("")} strokeWidth={0.9 * u} opacity=".5" />
      </g>
      <rect
        x={u}
        y={u}
        width={w - 2 * u}
        height={h - 2 * u}
        rx={r - u}
        fill="none"
        stroke="#f4f9ff"
        strokeWidth={2.4 * u}
        opacity=".9"
      />
    </>
  );
}

/** A thin snow on top, and clear icicles below the card, off its face altogether. */
function icicles(card: Card) {
  const { id, w, h, r, u, rand } = card;
  let ice = "";
  let shine = "";
  const hang = (x: number, len: number, half: number) => {
    const at = (dx: number, dy: number) => `${f(x + dx)} ${f(h + dy)}`;
    ice +=
      `M${at(-half, -1)}C${at(-half * 0.62, len * 0.3)} ${at(-half * 0.3, len * 0.7)} ${at(-0.9 * u, len)}` +
      `Q${at(0, len + 2.2 * u)} ${at(0.9 * u, len)}` +
      `C${at(half * 0.3, len * 0.7)} ${at(half * 0.62, len * 0.3)} ${at(half, -1)}Z`;
    shine += `M${at(-half * 0.42, 2 * u)}Q${at(-half * 0.28, len * 0.4)} ${at(-half * 0.06, len * 0.74)}`;
  };
  // In groups: a long one with shorter ones falling away beside it, then a bare stretch.
  for (let x = r + u * (10 + 26 * rand()); x < w - r - 40 * u;) {
    const n = 3 + Math.floor(rand() * 4);
    const peak = Math.floor(rand() * n);
    const longest = 30 + 32 * rand();
    for (let i = 0; i < n && x < w - r - 8 * u; i++) {
      const len = Math.max(
        8,
        longest * 0.62 ** Math.abs(i - peak) * (0.8 + 0.4 * rand()),
      );
      const half = 3.4 + 0.12 * len;
      x += half * u;
      hang(x, len * u, half * u);
      x += (half + 1 + 5 * rand()) * u;
    }
    x += u * (26 + 52 * rand());
  }
  const edge = topEdge(card, 1.1);
  const end = edge.at(-1)!.s;
  const wide = wave(rand, 140 * u);
  const high: AlongEdge = ({ s }) =>
    u * smooth(0, 60 * u, s) * smooth(0, 60 * u, end - s) * (6 + 9 * wide(s));
  return (
    <>
      <Snow card={card} d={outline(edge, high)} shade={0.18} />
      <g className="card-snow-hanging">
        <linearGradient
          id={`${id}-ice`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={h}
          x2="0"
          y2={h + 50 * u}
        >
          <stop offset="0" stopColor="#f4f9ff" stopOpacity=".95" />
          <stop offset=".45" stopColor="#bcd6f0" stopOpacity=".78" />
          <stop offset="1" stopColor="#e6f2ff" stopOpacity=".85" />
        </linearGradient>
        <path
          d={`M${f(r * 0.7)} ${f(h - 1.6 * u)}H${f(w - r * 0.7)}`}
          stroke="#f4f9ff"
          strokeWidth={3 * u}
          strokeLinecap="round"
        />
        <path d={ice} fill={`url(#${id}-ice)`} />
        <path
          d={shine}
          fill="none"
          stroke="#fff"
          strokeWidth={1.3 * u}
          strokeLinecap="round"
          opacity=".9"
        />
      </g>
    </>
  );
}

/* In this order, kinds that look alike are kept apart. */
const KINDS: ((card: Card) => ReactNode)[] = [
  drift,
  rolled,
  frost,
  blanket,
  corners,
  icicles,
];
export const CARD_SNOW_KINDS = KINDS.length;

/** Which kind a winner's card has: the next one in turn for each winner. It is worked out
    from the saved awards, so every screen agrees. The first winner's id says where the
    turns begin, so that a trial, which always starts anew, shows them all in time. */
export function cardSnowKind(state: DrawState, awardId: string): number {
  const all = [...state.awards, ...pendingAwards(state)];
  const start = Math.floor(randomFrom(all[0]?.id ?? awardId)() * KINDS.length);
  const turn = Math.max(
    0,
    all.findIndex((a) => a.id === awardId),
  );
  return (start + turn) % KINDS.length;
}

export function CardSnow({ seed, kind }: { seed: string; kind: number }) {
  const id = `card-snow-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const ref = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0, r: 0 });
  useLayoutEffect(() => {
    // The number's box is the card, before any scaling of the stage or the animation.
    const box =
      ref.current?.parentElement?.querySelector<HTMLElement>(".winning-number");
    if (!box) return;
    const measure = () => {
      const w = box.offsetWidth;
      const h = box.offsetHeight;
      const r = parseFloat(getComputedStyle(box).borderTopLeftRadius) || 0;
      setSize((s) => (s.w === w && s.h === h && s.r === r ? s : { w, h, r }));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);
  const { w, h, r } = size;
  return (
    <svg
      ref={ref}
      className="card-snow"
      data-kind={kind}
      viewBox={w ? `0 0 ${w} ${h}` : undefined}
      aria-hidden="true"
    >
      {w > 0 &&
        KINDS[kind]({ id, w, h, r, u: h / 400, rand: randomFrom(seed) })}
    </svg>
  );
}
