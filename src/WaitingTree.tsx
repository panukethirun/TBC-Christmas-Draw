import { randomFrom } from "./DrawScene";
import { needles } from "./StageBackdrop";
import {
  LanternArt,
  LanternLights,
  Lanterns,
  n1,
  Present,
  PresentShade,
  vars,
  type Lantern,
} from "./WaitingPieces";
import "./waiting-tree.css";

/* The waiting scene from the second round on: what lies beyond the gate. A great
   Christmas tree stands in a clearing with the presents about its foot and the lanterns
   in a ring round it, and the guiding star has come down onto its top. The light climbs
   the tree, from its foot to the star. When the draw begins it runs up once more, the
   star blazes up, and its light takes the whole screen and goes out, in the same time as
   the way in through the gate (OPENING_MS).

   On the same picture as the gate, 1600 by 900. The star stands at (800, 446), which
   waiting-tree.css repeats as --star. */

const TOP = 466;
const FOOT = 776;
/** How far the tree reaches to each side at a height. */
const reach = (y: number) => 10 + 138 * ((y - TOP) / (FOOT - TOP)) ** 0.9;

/* The boughs, a tier at a time from the lowest up, each a fan of drooping twigs over
   a dark skirt, so every tier casts its shade on the one below. */
const tiers = (() => {
  const rnd = randomFrom("great-tree");
  const count = 9;
  return Array.from({ length: count }, (_, i) => {
    const at = 1 - i / count;
    const y = TOP + (FOOT - TOP) * at ** 0.92;
    const half = reach(y);
    const tall = 34 + 46 * at;
    const twigs = Math.round(7 + 12 * at);
    const out = { under: "", over: "", stem: "", snow: "" };
    for (let k = 0; k < twigs + 3; k++) {
      // From the outside in, and last the ones that face us, which lie on top.
      const f =
        k < twigs
          ? (k % 2 ? 1 : -1) * (1 - Math.floor(k / 2) / Math.ceil(twigs / 2))
          : [-0.2, 0.17, -0.02][k - twigs];
      const long = half * f * (0.93 + rnd() * 0.14);
      const low = y + 10 * (1 - f * f) * at + (rnd() - 0.5) * 9;
      const twig = needles(
        `tree${i}-${k}`,
        [
          800 + long * 0.3,
          low - tall * (0.72 - 0.12 * Math.abs(f)),
          800 + long * 0.72,
          low - tall * 0.36,
          800 + long,
          low - 3 * Math.abs(f),
        ].map(n1),
        8 + 3 * at,
      );
      out.under += twig.under;
      out.over += twig.over;
      out.stem += twig.stem;
      out.snow += twig.snow;
    }
    const top = y - tall * 1.25;
    const skirt = `M800 ${n1(top)}Q${n1(800 - half * 0.45)} ${n1(y - tall * 0.5)} ${n1(800 - half * 0.93)} ${n1(y)}Q800 ${n1(y + 20 * at)} ${n1(800 + half * 0.93)} ${n1(y)}Q${n1(800 + half * 0.45)} ${n1(y - tall * 0.5)} 800 ${n1(top)}Z`;
    return { ...out, skirt };
  });
})();

/* The leading shoot, which carries the star. */
const shoot = needles("shoot", [800, 512, 801, 486, 800, 458], 13);

/* Strings of lights wound round it: each crosses the front from left to right, sagging,
   and the next goes on lower down. `climb` runs from the foot (0) to the top (1). */
const strings = [0.2, 0.36, 0.53, 0.71, 0.9].map((at, i) => {
  const y = TOP + (FOOT - TOP) * at;
  const w = reach(y) * 0.9;
  const tilt = (i % 2 ? -1 : 1) * 9 * at;
  const sag = 8 + 20 * at;
  const on = (f: number) => ({
    x: n1(800 + w * f),
    y: n1(y + tilt * f + sag * (1 - f * f) - 6),
  });
  return { on, count: Math.round(3 + 9 * at) };
});
const cords = strings
  .map(({ on }) => {
    const [a, m, b] = [on(-1), on(0), on(1)];
    return `M${a.x} ${a.y}Q800 ${n1(2 * m.y - (a.y + b.y) / 2)} ${b.x} ${b.y}`;
  })
  .join("");
const bulbs = strings.flatMap(({ on, count }) =>
  Array.from({ length: count }, (_, k) => {
    const p = on(-0.94 + (1.88 * k) / (count - 1));
    return { ...p, climb: Math.max(0, (FOOT - p.y) / (FOOT - TOP)) };
  }),
);

/* Baubles hang between the strings, in the tones of the gate's presents. */
const TONES = ["wine", "cream", "brass", "wine", "sage"] as const;
const baubles = (
  [
    [0.29, [-0.42, 0.4]],
    [0.46, [-0.66, 0.02, 0.62]],
    [0.63, [-0.78, -0.3, 0.26, 0.74]],
    [0.82, [-0.82, -0.44, 0, 0.42, 0.8]],
  ] as [number, number[]][]
).flatMap(([at, across], row) =>
  across.map((f, k) => {
    const y = TOP + (FOOT - TOP) * at;
    return {
      x: n1(800 + reach(y) * f),
      y: n1(y + 9 * (1 - f * f) * at),
      r: n1(5 + 4 * at),
      tone: TONES[(row * 2 + k) % TONES.length],
    };
  }),
);

/* The lanterns of the path, now in a ring round the tree. The light goes round them
   from the front to the back. */
const ring: Lantern[] = [
  [262, 878],
  [398, 848],
  [492, 818],
  [330, 794],
].flatMap(([off, y], order) =>
  [-1, 1].map((side) => ({
    x: 800 + side * off,
    y,
    size: n1((y - 742) * 0.98) / 100,
    order: order + 1,
  })),
);

/* Specks of light that rise round the tree towards the star. */
const motes = (() => {
  const rnd = randomFrom("tree-motes");
  return Array.from({ length: 14 }, (_, i) => ({
    from: n1((i % 2 ? 1 : -1) * (110 + rnd() * 150)),
    s: n1(2.6 + rnd() * 3.4),
    time: n1(7 + rnd() * 4),
    delay: n1(-(i * 0.8)),
  }));
})();

function Picture() {
  return (
    <>
      <svg className="gate-ground" viewBox="0 0 1600 900" aria-hidden="true">
        <defs>
          <linearGradient id="gate-knoll" x2="0" y2="1">
            <stop className="knoll-top" />
            <stop offset="1" className="knoll-foot" />
          </linearGradient>
          <radialGradient id="tree-clearing">
            <stop stopColor="#f6e6bd" stopOpacity=".78" />
            <stop offset=".3" stopColor="#dcc793" stopOpacity=".46" />
            <stop offset=".68" stopColor="#b9ab80" stopOpacity=".17" />
            <stop offset="1" stopColor="#a8a07c" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path
          d="M60 900C260 868 400 800 580 774S720 758 800 758 890 760 1020 774 1340 868 1540 900Z"
          fill="url(#gate-knoll)"
        />
        <ellipse
          cx="800"
          cy="816"
          rx="500"
          ry="72"
          fill="url(#tree-clearing)"
        />
      </svg>
      <i className="tree-halo" />
      <svg className="gate-arch" viewBox="0 0 1600 900" aria-hidden="true">
        <defs>
          <PresentShade />
          <LanternArt />
          <radialGradient id="tree-shade">
            <stop offset=".35" stopColor="#010605" stopOpacity=".62" />
            <stop offset="1" stopColor="#010605" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="tree-trunk">
            <stop stopColor="#2b1e15" />
            <stop offset=".5" stopColor="#6d5138" />
            <stop offset="1" stopColor="#241810" />
          </linearGradient>
          {/* The light of the strings, held among the boughs. */}
          <radialGradient id="tree-within" cx=".5" cy=".6" r=".5">
            <stop stopColor="#f3dfae" stopOpacity=".34" />
            <stop offset=".55" stopColor="#e2cb93" stopOpacity=".14" />
            <stop offset="1" stopColor="#d8bc83" stopOpacity="0" />
          </radialGradient>
          {Object.entries({
            wine: ["#b2606a", "#7d2b35", "#43141c"],
            cream: ["#fff6de", "#d9c9a0", "#8b7b57"],
            brass: ["#e3cf9c", "#a58a56", "#59472a"],
            sage: ["#a9c4ae", "#5c8570", "#274a3b"],
          }).map(([name, [light, own, shade]]) => (
            <radialGradient
              key={name}
              id={`tree-${name}`}
              cx=".36"
              cy=".3"
              r=".75"
            >
              <stop stopColor={light} />
              <stop offset=".45" stopColor={own} />
              <stop offset="1" stopColor={shade} />
            </radialGradient>
          ))}
        </defs>
        <ellipse cx="800" cy="818" rx="215" ry="21" fill="url(#tree-shade)" />
        <path
          d="M786 770H814L820 818Q800 824 780 818Z"
          fill="url(#tree-trunk)"
        />
        <Lanterns list={ring.filter((l) => l.y < 800)} />
        <g fill="none" strokeLinecap="round">
          {tiers.map((t, i) => (
            <g key={i}>
              <path d={t.skirt} fill="#0b2a20" />
              <path d={t.under} stroke="#12382b" strokeWidth="2.4" />
              <path d={t.stem} stroke="#3c3325" strokeWidth="1.5" />
              <path d={t.over} stroke="#34684f" strokeWidth="1.6" />
              <path className="bough-snow gate-snow" d={t.snow} />
            </g>
          ))}
          <path d={shoot.under} stroke="#12382b" strokeWidth="2.4" />
          <path d={shoot.over} stroke="#34684f" strokeWidth="1.6" />
          <path className="bough-snow gate-snow" d={shoot.snow} />
          <path d={cords} stroke="#1d2a1f" strokeWidth="1.6" />
        </g>
        <ellipse cx="800" cy="650" rx="150" ry="170" fill="url(#tree-within)" />
        {baubles.map((b) => (
          <g key={`${b.x} ${b.y}`}>
            <rect
              x={b.x - 1.8}
              y={n1(b.y - b.r - 3)}
              width="3.6"
              height="4"
              rx="1"
              fill="#8d7447"
            />
            <circle cx={b.x} cy={b.y} r={b.r} fill={`url(#tree-${b.tone})`} />
          </g>
        ))}
        <Present
          foot={812}
          x={664}
          w={52}
          h={40}
          box="#2f5a48"
          ribbon="#e6d9b4"
        />
        <Present
          foot={810}
          x={880}
          w={46}
          h={54}
          box="#6f2a33"
          ribbon="#d8c391"
        />
        <Present
          foot={816}
          x={842}
          w={36}
          h={34}
          box="#cdbb8f"
          ribbon="#2f5a48"
        />
        <Present
          foot={820}
          x={702}
          w={42}
          h={56}
          box="#6f2a33"
          ribbon="#e6d9b4"
        />
        <Present
          foot={824}
          x={736}
          w={60}
          h={34}
          box="#cdbb8f"
          ribbon="#6f2a33"
        />
        <Present
          foot={826}
          x={806}
          w={44}
          h={42}
          box="#2f5a48"
          ribbon="#d8c391"
        />
        <Lanterns list={ring.filter((l) => l.y >= 800)} />
      </svg>
      {bulbs.map((b) => (
        <i
          key={`${b.x} ${b.y}`}
          className="gate-bulb tree-bulb"
          style={vars({
            "--x": b.x,
            "--y": b.y,
            "--climb": n1(b.climb * 10) / 10,
          })}
        />
      ))}
      <LanternLights list={ring} />
      {motes.map((m, i) => (
        <i
          key={i}
          className="gate-mote tree-mote"
          style={vars({
            "--from": m.from,
            "--s": m.s,
            "--time": `${m.time}s`,
            "--delay": `${m.delay}s`,
          })}
        />
      ))}
      <i className="tree-climb" />
    </>
  );
}
export const TREE_PICTURE = <Picture />;
