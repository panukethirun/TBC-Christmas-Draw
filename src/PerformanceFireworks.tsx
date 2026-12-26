import { useEffect, useRef } from "react";

/* The fireworks of "Celebration": plain sparks, a dash with a dot at its end, in gold and
   cream. A light climbs, opens into a full flower and sinks as it fades. They open round
   the song's name, never over it, and come faster and wider when the music is loud. Small
   ones open far away behind them, and fans of comets rise from the town at both sides
   (PerformanceTown.tsx), so the sky is not empty in between. */

type Kind = "flower" | "crown" | "willow";
// x across the stage; y and r in stage heights. Taken in turn, so the two sides alternate.
const places = [
  { x: 0.18, y: 0.3, r: 0.21 },
  { x: 0.82, y: 0.27, r: 0.22 },
  { x: 0.5, y: 0.19, r: 0.15 },
  { x: 0.7, y: 0.2, r: 0.15 },
  { x: 0.31, y: 0.19, r: 0.15 },
];
const kinds: Kind[] = ["flower", "crown", "flower", "willow", "crown"];
const hues = ["#f3d690", "#fbf3dc", "#e9bd6a"];

/** Rings of sparks: how far out (of r) and how many. */
const rings: Record<Kind, [number, number][]> = {
  flower: [
    [1, 22],
    [0.72, 16],
    [0.42, 10],
  ],
  crown: [
    [1, 26],
    [0.4, 12],
  ],
  willow: [
    [0.95, 20],
    [0.6, 12],
  ],
};
/** How long the dashes are, of r. */
const DASH: Record<Kind, number> = { flower: 0.17, crown: 0.34, willow: 0.7 };
const LIFE: Record<Kind, number> = { flower: 2.1, crown: 1.9, willow: 2.8 };
const CLIMB = 0.95; // seconds from the ground to the burst

type Shell = {
  kind: Kind;
  hue: string;
  x: number;
  y: number;
  r: number;
  from: number;
  /** Seconds since it left the ground. */
  t: number;
  /** Far away: small and faint. */
  far?: boolean;
  sparks: { cos: number; sin: number; reach: number }[];
};

function makeShell(n: number, level: number): Shell {
  const place = places[n % places.length];
  // One further each round, so that a place does not always get the same kind.
  const kind = kinds[(n + Math.floor(n / places.length)) % kinds.length];
  const sparks = rings[kind].flatMap(([reach, count], ring) => {
    const turn = Math.random() * 0.3 + ring * 0.2;
    return Array.from({ length: count }, (_, i) => {
      const a = turn + (i / count) * Math.PI * 2;
      return {
        cos: Math.cos(a),
        sin: Math.sin(a),
        reach: reach * (0.96 + Math.random() * 0.07),
      };
    });
  });
  return {
    kind,
    sparks,
    hue: hues[n % hues.length],
    x: place.x + (Math.random() - 0.5) * 0.03,
    y: place.y + (Math.random() - 0.5) * 0.02,
    r: place.r * Math.min(1.08, 0.86 + level * 0.4),
    from: place.x + (place.x < 0.5 ? 0.03 : -0.03),
    t: 0,
  };
}

/** One far away. They are spread evenly over the sky, and keep off the song's name. */
function makeFar(n: number): Shell {
  const x = 0.04 + ((n * 0.618) % 1) * 0.92;
  const beside = Math.abs(x - 0.5) > 0.36;
  const y = 0.08 + ((n * 0.382 + 0.2) % 1) * (beside ? 0.52 : 0.2);
  const turn = Math.random();
  return {
    kind: "crown",
    hue: hues[(n + 1) % hues.length],
    x,
    y,
    r: 0.04 + ((n * 0.27) % 1) * 0.035,
    from: x,
    t: CLIMB,
    far: true,
    sparks: Array.from({ length: 14 }, (_, i) => {
      const a = turn + (i / 14) * Math.PI * 2;
      return { cos: Math.cos(a), sin: Math.sin(a), reach: 1 };
    }),
  };
}

/** A soft round light, painted once for each colour. */
function paintGlow(hue: string) {
  const s = document.createElement("canvas");
  s.width = s.height = 64;
  const g = s.getContext("2d");
  if (!g) return s;
  const q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  q.addColorStop(0, hue);
  q.addColorStop(0.3, `${hue}66`);
  q.addColorStop(1, `${hue}00`);
  g.fillStyle = q;
  g.fillRect(0, 0, 64, 64);
  return s;
}

function drawShell(
  g: CanvasRenderingContext2D,
  s: Shell,
  W: number,
  H: number,
  glow: HTMLCanvasElement,
) {
  // On a narrow stage they open smaller, to stay off the song's name.
  const r = s.r * H * Math.min(1, W / H / 1.7);
  const cx = s.x * W;
  const cy = s.y * H;
  g.strokeStyle = g.fillStyle = s.hue;
  g.lineCap = "round";
  if (s.t < CLIMB) {
    const at = (t: number): [number, number] => {
      const k = 1 - (1 - Math.max(0, t) / CLIMB) ** 2;
      return [
        (s.from + (s.x - s.from) * k) * W,
        H * 1.03 + (cy - H * 1.03) * k,
      ];
    };
    const [x, y] = at(s.t);
    g.lineWidth = H * 0.0035;
    for (const [back, alpha] of [
      [0.16, 0.25],
      [0.08, 0.6],
    ]) {
      g.globalAlpha = alpha;
      g.beginPath();
      g.moveTo(...at(s.t - back));
      g.lineTo(x, y);
      g.stroke();
    }
    g.globalAlpha = 1;
    g.drawImage(glow, x - H * 0.012, y - H * 0.012, H * 0.024, H * 0.024);
    return;
  }
  const t = s.t - CLIMB;
  const life = LIFE[s.kind];
  const willow = s.kind === "willow";
  const fade = Math.min(1, (life - t) / (life * 0.5)) * (s.far ? 0.6 : 1);
  const thin = s.far ? 0.5 : 1;
  // The flash as it opens, and the light it leaves on the sky.
  const flash = Math.max(0, 1 - t / 0.9) ** 2;
  if (flash > 0) {
    g.globalAlpha = flash * 0.3;
    g.drawImage(glow, cx - r * 1.5, cy - r * 1.5, r * 3, r * 3);
    g.globalAlpha = flash;
    g.drawImage(glow, cx - r * 0.3, cy - r * 0.3, r * 0.6, r * 0.6);
  }
  const open = 1 - Math.exp(-3.4 * t);
  const sink = r * (willow ? 0.11 : 0.05) * t * t;
  // A point on a spark's path, k from the middle (0) to its head (1).
  const spot = (p: Shell["sparks"][number], k = 1): [number, number] => {
    const out = r * p.reach * open * k;
    return [cx + p.cos * out, cy + p.sin * out + sink * k * k];
  };
  // Each dash is brightest at its head; the willow's are long and hang in a curve.
  const parts = willow ? 10 : 6;
  g.lineCap = "butt"; // the pieces of a dash must not overlap
  g.lineWidth = H * (willow ? 0.003 : 0.0038) * thin;
  for (let i = 0; i < parts; i++) {
    g.globalAlpha = fade * ((i + 1) / parts) ** 1.7;
    g.beginPath();
    for (const p of s.sparks) {
      const from = Math.max(0, 1 - DASH[s.kind] / p.reach);
      g.moveTo(...spot(p, from + ((1 - from) * i) / parts));
      g.lineTo(...spot(p, from + ((1 - from) * (i + 1)) / parts));
    }
    g.stroke();
  }
  const dot = H * 0.0047 * thin;
  g.globalAlpha = fade * 0.55;
  for (const p of s.sparks) {
    const [x, y] = spot(p);
    g.drawImage(glow, x - dot * 3, y - dot * 3, dot * 6, dot * 6);
  }
  g.globalAlpha = fade;
  g.beginPath();
  for (const p of s.sparks) {
    const [x, y] = spot(p);
    g.moveTo(x + dot, y);
    g.arc(x, y, dot, 0, Math.PI * 2);
  }
  g.fill();
}

/** A fan of comets, let off one after another from behind the hills. */
type Fan = { side: -1 | 1; hue: string; t: number };
const COMETS = 7;
const RISE = 1.5; // seconds a comet flies
const LATE = 0.07; // seconds between one and the next

function drawFan(
  g: CanvasRenderingContext2D,
  { side, hue, t }: Fan,
  W: number,
  H: number,
  glow: HTMLCanvasElement,
) {
  const far = H * 0.4 * Math.min(1, W / H / 1.7) ** 1.3;
  const x0 = W * (0.5 + side * 0.33);
  const y0 = H * 0.85;
  g.strokeStyle = g.fillStyle = hue;
  g.lineCap = "butt"; // the pieces of a tail must not overlap
  g.lineWidth = H * 0.0036;
  for (let i = 0; i < COMETS; i++) {
    const own = t - i * LATE;
    if (own <= 0 || own >= RISE) continue;
    // From the outer one to the inner one; the middle ones fly the furthest.
    const lean = (i / (COMETS - 1)) * 2 - 1;
    const a = -side * lean * 0.55;
    const reach = far * (1 - 0.14 * lean * lean);
    const at = (when: number): [number, number] => {
      const k = Math.max(0, when) / RISE;
      const out = reach * (1 - (1 - k) ** 2.4);
      return [
        x0 + Math.sin(a) * out * (1 + 0.12 * k),
        y0 - Math.cos(a) * out + H * 0.03 * k * k,
      ];
    };
    const fade = Math.min(1, (RISE - own) / (RISE * 0.45));
    const parts = 7;
    const tail = 0.34;
    for (let p = 0; p < parts; p++) {
      g.globalAlpha = fade * ((p + 1) / parts) ** 1.7;
      g.beginPath();
      g.moveTo(...at(own - tail * (1 - p / parts)));
      g.lineTo(...at(own - tail * (1 - (p + 1) / parts)));
      g.stroke();
    }
    const [x, y] = at(own);
    const dot = H * 0.0047;
    g.globalAlpha = fade * 0.55;
    g.drawImage(glow, x - dot * 3, y - dot * 3, dot * 6, dot * 6);
    g.globalAlpha = fade;
    g.beginPath();
    g.arc(x, y, dot, 0, Math.PI * 2);
    g.fill();
  }
}

export function PerformanceFireworks() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const stage = canvas.closest<HTMLElement>(".performance-stage");
    const glows = new Map(hues.map((h) => [h, paintGlow(h)]));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0;
    let H = 0;
    let shells: Shell[] = [];
    let fans: Fan[] = [];
    const draw = () => {
      g.clearRect(0, 0, W, H);
      for (const f of fans) drawFan(g, f, W, H, glows.get(f.hue)!);
      for (const s of shells) drawShell(g, s, W, H, glows.get(s.hue)!);
      g.globalAlpha = 1;
    };
    const fit = () => {
      const k = Math.min(1.5, window.devicePixelRatio || 1);
      W = canvas.width = Math.round(canvas.clientWidth * k);
      H = canvas.height = Math.round(canvas.clientHeight * k);
      draw();
    };
    // Without motion: three of them, open, and a fan at each side.
    if (still) {
      fans = ([-1, 1] as const).map((side) => ({ side, hue: hues[0], t: 1 }));
      shells = [0, 1, 2].map((n) => ({
        ...makeShell(n, 0.35),
        t: CLIMB + 0.8,
      }));
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(canvas);
    if (still) return () => observer.disconnect();

    let frame = 0;
    let last = performance.now();
    let count = 0;
    let wait = 0;
    let farCount = 0;
    let farWait = 0.4;
    let fanCount = 0;
    let fanWait = 1.2;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // The stage keeps the music's loudness in --level.
      const level = Number(stage?.style.getPropertyValue("--level") || 0.3);
      wait -= dt;
      if (wait <= 0) {
        shells.push(makeShell(count++, level));
        wait = Math.max(0.5, 1.15 - level * 1.1);
      }
      farWait -= dt;
      if (farWait <= 0) {
        // Drawn first, behind the near ones.
        shells.unshift(makeFar(farCount++));
        farWait = 0.35 + Math.random() * 0.4;
      }
      fanWait -= dt;
      if (fanWait <= 0) {
        // One side and then the other; both at once when the music is loud.
        const side = fanCount % 2 ? 1 : -1;
        const hue = hues[fanCount % hues.length];
        fans.push({ side, hue, t: 0 });
        if (level > 0.55) fans.push({ side: side === 1 ? -1 : 1, hue, t: 0 });
        fanCount++;
        fanWait = 2.3 - level;
      }
      for (const f of fans) f.t += dt;
      fans = fans.filter((f) => f.t < RISE + COMETS * LATE);
      for (const s of shells) s.t += dt;
      shells = shells.filter((s) => s.t < CLIMB + LIFE[s.kind]);
      draw();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);
  return <canvas ref={ref} className="perf-fireworks" aria-hidden="true" />;
}
